/*
 * sqlrunner.js: runs the learner's SQL in the browser, offline, on a real engine.
 *
 *   SQLite      (sql/vendor/sqlite3.js, made by tools/build-sqlite.js)   the default
 *   PostgreSQL  (sql/vendor/pglite.js, made by tools/build-pglite.js)    when picked in the menu
 *
 * The engine runs in a Web Worker, so a query that never ends can be stopped.
 * Browsers will not let a page opened from a folder (file://) fetch .wasm
 * files, so each engine is packed into a .js file with its WebAssembly inside
 * (gzipped, as base64). sqlcore.js does the real work, in the worker.
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   opts.db: which practice database ('bookshop', 'school', 'company', 'streaming', 'empty')
 *   opts.setup: SQL that runs after the database is made, before the learner's code
 * window.LANG_ENGINE: isReady(), preload(), startingText, toolbarExtras(ex), sidebarExtra()
 * window.SQL_ENGINE: 'sqlite' or 'postgres' (saved in localStorage)
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var TIME_LIMIT = 5000;
  var ENGINE_KEY = 'sqlcourse.engine';
  var ENGINES = {
    sqlite: { label: 'SQLite', file: 'sqlite3.js', starting: 'Starting SQLite… one moment.' },
    postgres: { label: 'PostgreSQL', file: 'pglite.js', starting: 'Starting PostgreSQL… the first run takes a few seconds.' }
  };
  var engine = 'sqlite';
  // a course can ask for one engine (window.SQL_FORCE); otherwise the learner's choice counts
  try { if (!window.SQL_FORCE && localStorage.getItem(ENGINE_KEY) === 'postgres') engine = 'postgres'; } catch (e) { /* no storage */ }
  window.SQL_ENGINE = engine;
  document.documentElement.className += ' engine-' + engine;

  var worker = null, workerReady = null, ready = false, version = '';
  var pending = {}, nextId = 1, listeners = [];
  function status(s) { listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* ignore */ } }); }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  var assetsPromise = null;
  function loadAssets() {
    if (assetsPromise) return assetsPromise;
    window.SQL_ASSETS = window.SQL_ASSETS || {};
    assetsPromise = (window.SQL_ASSETS[engine] ? Promise.resolve() : loadScript(BASE + 'vendor/' + ENGINES[engine].file))
      .then(function () { return window.SQL_ASSETS[engine]; });
    assetsPromise.catch(function () { assetsPromise = null; });
    return assetsPromise;
  }

  /* ---- runs inside the worker ---- */
  function workerMain() {
    var core = __sqlCoreFactory();
    var adapter = null, datasets = null;
    function unzip(b64) {
      var bin = atob(b64), n = bin.length, bytes = new Uint8Array(n);
      for (var i = 0; i < n; i++) bytes[i] = bin.charCodeAt(i);
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    function startSqlite(a) {
      var url = URL.createObjectURL(new Blob([a.glue], { type: 'text/javascript' }));
      importScripts(url);
      return unzip(a.wasm).then(function (bytes) {
        return self.sqlite3InitModule({
          instantiateWasm: function (imports, ok) {
            WebAssembly.instantiate(bytes, imports).then(function (r) { ok(r.instance); });
            return {};
          },
          print: function () { }, printErr: function () { }
        });
      }).then(function (sqlite3) { return core.sqliteAdapter(sqlite3); });
    }
    function startPostgres(a) {
      var url = URL.createObjectURL(new Blob([a.lib], { type: 'text/javascript' }));
      importScripts(url);
      return Promise.all([unzip(a.wasm), unzip(a.initdb), unzip(a.data)]).then(function (parts) {
        return Promise.all([WebAssembly.compile(parts[0]), WebAssembly.compile(parts[1])]).then(function (mods) {
          return self.PGliteLib.PGlite.create({ pgliteWasmModule: mods[0], initdbWasmModule: mods[1], fsBundle: new Blob([parts[2]]), parsers: core.PARSERS });
        });
      }).then(function (pg) {
        return pg.query('SHOW server_version').then(function (v) {
          return core.postgresAdapter(pg, 'PostgreSQL ' + v.rows[0].server_version);
        });
      });
    }
    var queue = Promise.resolve();
    self.onmessage = function (e) {
      var m = e.data;
      if (m.type === 'init') {
        datasets = m.datasets;
        (m.engine === 'postgres' ? startPostgres(m.assets) : startSqlite(m.assets)).then(function (a) {
          adapter = a;
          return core.run(adapter, { code: 'SELECT 1', db: 'empty', datasets: datasets });
        }).then(function () {
          self.postMessage({ type: 'ready', version: adapter.version });
        }, function (err) {
          self.postMessage({ type: 'fatal', error: String(err && err.message || err) });
        });
      } else if (m.type === 'run') {
        queue = queue.then(function () {
          var p = m.payload;
          p.datasets = datasets;
          return core.run(adapter, p).then(function (res) {
            self.postMessage({ type: 'result', id: m.id, result: res });
          }, function (err) {
            self.postMessage({ type: 'result', id: m.id, result: { logs: [], results: [], error: 'The database engine stopped unexpectedly: ' + (err && err.message || err), ranTests: false } });
          });
        });
      }
    };
  }

  function startWorker() {
    if (workerReady) return workerReady;
    ready = false;
    status('loading');
    workerReady = loadAssets().then(function (assets) {
      return new Promise(function (resolve, reject) {
        var src = window.__sqlCoreFactory.toString() + '\n(' + workerMain.toString() + ')();';
        var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        var w = new Worker(url);
        w.onmessage = function (e) {
          var m = e.data;
          if (m.type === 'ready') { worker = w; ready = true; version = m.version; status('ready'); resolve(w); }
          else if (m.type === 'fatal') reject(new Error(m.error));
          else if (m.type === 'result' && pending[m.id]) pending[m.id](m.result);
        };
        w.onerror = function (e) { reject(new Error(e.message || 'the database worker failed to start')); };
        w.postMessage({ type: 'init', engine: engine, assets: assets, datasets: window.SQL_DATASETS });
      });
    });
    workerReady.catch(function () { workerReady = null; status('failed'); });
    return workerReady;
  }

  function restart() {
    try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
    worker = null; workerReady = null; ready = false;
    Object.keys(pending).forEach(function (id) { delete pending[id]; });
  }

  function runCode(code, tests, opts) {
    opts = opts || {};
    var payload = { code: code, tests: tests || '', db: opts.db || 'bookshop', setup: opts.setup || '', maxRows: opts.maxRows, timeLimit: TIME_LIMIT };
    return startWorker().then(function (w) {
      return new Promise(function (resolve) {
        var id = nextId++;
        // SQLite stops itself after TIME_LIMIT; PostgreSQL cannot, so the worker is replaced
        var timer = setTimeout(function () {
          delete pending[id];
          restart();
          resolve({ logs: [], results: [], ranTests: false, error: 'Your SQL took longer than ' + (TIME_LIMIT / 1000) + ' seconds, so it was stopped. Is there a recursive query that never ends, or a join without a condition?' });
        }, TIME_LIMIT + (tests ? 20000 : 3000));
        pending[id] = function (res) { clearTimeout(timer); delete pending[id]; resolve(res); };
        w.postMessage({ type: 'run', id: id, payload: payload });
      });
    }, function (err) {
      return { logs: [], results: [], ranTests: false, error: ENGINES[engine].label + ' could not start: ' + err.message + '. Try reloading the page.' };
    });
  }

  /* ---------------------------------------------------- the Tables panel */
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var TYPE_NAMES = {
    sqlite: { int: 'INTEGER', text: 'TEXT', money: 'NUMERIC', real: 'REAL', date: 'DATE', timestamp: 'TIMESTAMP', bool: 'BOOLEAN' },
    postgres: { int: 'integer', text: 'text', money: 'numeric', real: 'double precision', date: 'date', timestamp: 'timestamp', bool: 'boolean' }
  };
  function schemaPanel(dbName) {
    var ds = (window.SQL_DATASETS || {})[dbName] || { tables: [] };
    var box = el('div', { class: 'sql-schema' });
    box.appendChild(el('div', { class: 'sql-schema-head' }, [
      el('b', { text: (ds.title || dbName) + ' database' }), ' ', el('span', { text: ds.blurb || '' })
    ]));
    if (!ds.tables.length) box.appendChild(el('div', { class: 'sql-schema-empty', text: 'This database starts with no tables. Your CREATE TABLE statements make them.' }));
    var grid = el('div', { class: 'sql-schema-grid' });
    ds.tables.forEach(function (t) {
      var card = el('div', { class: 'sql-table-card' });
      card.appendChild(el('div', { class: 'sql-table-name' }, [t.name, el('span', { text: t.rows.length + ' rows' })]));
      t.columns.forEach(function (c) {
        var opts = c[2] || '';
        var key = /\bpk\b/.test(opts) || (t.primaryKey && t.primaryKey.indexOf(c[0]) !== -1) ? 'PK' : '';
        var ref = /ref (\w+)/.exec(opts);
        card.appendChild(el('div', { class: 'sql-col' }, [
          el('span', { class: 'sql-col-name' + (key ? ' pk' : ''), text: c[0] }),
          el('span', { class: 'sql-col-type', text: TYPE_NAMES[engine][c[1]] || c[1] }),
          key ? el('span', { class: 'sql-key', text: 'PK' }) : null,
          ref ? el('span', { class: 'sql-key fk', text: '→ ' + ref[1] }) : null
        ]));
      });
      grid.appendChild(card);
    });
    box.appendChild(grid);
    return box;
  }
  // a "Tables" button (and, in the Playground, a database picker) for the code toolbar
  function toolbarExtras(ex, ctx) {
    var panelHost = el('div', { class: 'sql-schema-host' });
    panelHost.hidden = true;
    var btn = el('button', { class: 'btn small', type: 'button', text: '▦ Tables', title: 'Show the tables and columns in this database' });
    function draw() { panelHost.innerHTML = ''; panelHost.appendChild(schemaPanel(ex.db || 'bookshop')); }
    btn.addEventListener('click', function () {
      panelHost.hidden = !panelHost.hidden;
      btn.textContent = panelHost.hidden ? '▦ Tables' : '▦ Hide tables';
      if (!panelHost.hidden) draw();
    });
    var items = [btn];
    if (ctx && ctx.playground) {
      var pick = el('select', { class: 'sql-db-pick', 'aria-label': 'Practice database' });
      Object.keys(window.SQL_DATASETS || {}).forEach(function (k) {
        var o = el('option', { value: k, text: window.SQL_DATASETS[k].title });
        if (k === ex.db) o.selected = true;
        pick.appendChild(o);
      });
      pick.addEventListener('change', function () {
        ex.db = pick.value;
        if (ctx.onDb) ctx.onDb(pick.value);
        if (!panelHost.hidden) draw();
      });
      items.unshift(pick);
    }
    return { items: items, panel: panelHost };
  }

  /* ------------------------------------------------ the engine switch */
  function sidebarExtra() {
    var wrap = el('div', { class: 'engine-switch', role: 'group', 'aria-label': 'Database engine' });
    wrap.appendChild(el('div', { class: 'engine-label', text: 'Database engine' }));
    var row = el('div', { class: 'engine-row' });
    Object.keys(ENGINES).forEach(function (k) {
      row.appendChild(el('button', {
        type: 'button', class: 'engine-btn' + (k === engine ? ' on' : ''), 'aria-pressed': k === engine ? 'true' : 'false',
        text: ENGINES[k].label,
        onclick: function () {
          if (k === engine) return;
          try { localStorage.setItem(ENGINE_KEY, k); } catch (e) { /* ignore */ }
          location.reload();
        }
      }));
    });
    wrap.appendChild(row);
    wrap.appendChild(el('div', { class: 'engine-note', text: engine === 'postgres'
      ? 'Your SQL runs on PostgreSQL, the database used by many companies. Lessons show PostgreSQL syntax where it differs.'
      : 'Your SQL runs on SQLite, the most widely used database. Switch to PostgreSQL any time.' }));
    return wrap;
  }

  window.runCode = runCode;
  window.LANG_ENGINE = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); },
    version: function () { return version; },
    startingText: ENGINES[engine].starting,
    toolbarExtras: toolbarExtras,
    sidebarExtra: window.SQL_FORCE ? null : sidebarExtra,
    schemaPanel: schemaPanel
  };
})();
