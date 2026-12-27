/*
 * kernel.js: real Python and real R in the page, each in a worker of its own, so that a cell that never ends can be stopped.
 *
 *   KERNEL.run({ lang: 'py' | 'r', nb, cells: [{ i, code }], checks: [code], setup, fresh }) -> Promise<{ cells: [{ i, n, ok, out: [{ k: text | warn | html | img | err, v }] }], checks: [{ ok, msg }] }>
 *   KERNEL.warm(lang)  starts early        KERNEL.stop(lang)  ends what is running        KERNEL.on(fn)  status texts        KERNEL.file(name)  one data file as text
 *
 * The packs in vendor/ hold Pyodide, the libraries and webR as text (tools/build-datascience.py). Only what a cell imports is loaded.
 */
(function () {
  'use strict';
  var BASE = typeof document === 'undefined' ? '' : ((document.currentScript && document.currentScript.src) || '').replace(/engine\/[^\/]*$/, ''), LIMIT = 60000;
  var NEEDS = { sklearn: ['scipy', 'sk'], statsmodels: ['scipy', 'mpl', 'stats'], scipy: ['scipy'], matplotlib: ['mpl'], seaborn: ['mpl', 'scipy', 'sns'] };
  var TITLES = { core: 'Python', base: 'pandas', mpl: 'Matplotlib', scipy: 'SciPy', stats: 'statsmodels', sk: 'scikit-learn', sns: 'seaborn', xl: 'openpyxl', tz: 'time zones', r: 'R' };
  var listeners = [], packs = {}, K = { py: make('py'), r: make('r') };
  function say(s) { listeners.forEach(function (f) { f(s); }); }
  function script(n) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + 'vendor/' + n + '.js'; s.onload = ok; s.onerror = function () { no(new Error('Could not load ' + TITLES[n] + '. Check that the folder data-science/vendor is complete.')); }; document.head.appendChild(s); }); }
  function unpack(e) { var b = atob(e[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return e[0] ? new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (a) { return new Uint8Array(a); }) : Promise.resolve(u); }
  function pack(n) { return packs[n] || (packs[n] = script(n).then(function () { var P = window.DS_PACK[n], F = {}; delete window.DS_PACK[n]; return Promise.all(Object.keys(P).map(function (k) { return unpack(P[k]).then(function (u) { F[k] = u; }); })).then(function () { return F; }); }).catch(function (e) { packs[n] = null; throw e; })); }
  function make(lang) { return { lang: lang, worker: null, ready: null, has: {}, jobs: {}, id: 0, files: {} }; }

  /* ---- these two run inside a worker */
  function pyWorker() {
    var F = {}, py, dec = new TextDecoder(); function name(u) { return String(u && u.url || u).split('?')[0].split('/').pop(); }
    self.onmessage = function (e) {
      var m = e.data, end = function (v) { self.postMessage({ id: m.id, v: v }); }, bad = function (x) { self.postMessage({ id: m.id, error: String(x && x.message || x) }); };
      try {
        if (m.t === 'start') {
          Object.assign(F, m.files); var im = self.importScripts.bind(self), real = self.fetch.bind(self), url = function (n) { return URL.createObjectURL(new Blob([F[n]], { type: 'text/javascript' })); }, a = url('pyodide.js'), b = url('asm.js');
          self.importScripts = undefined;     // Pyodide refuses to start where it sees this function
          self.fetch = function (u, o) { var n = name(u); return F[n] ? Promise.resolve(new Response(F[n], { headers: { 'Content-Type': /wasm$/.test(n) ? 'application/wasm' : 'application/octet-stream' } })) : real(u, o); };
          im(a); im(b); self.loadPyodide({ indexURL: 'https://pyodide.local/', createPyodideModule: self.__pyodideModule, lockFileContents: dec.decode(F['lock.json']), stdout: function () {}, stderr: function () {} }).then(function (p) { py = p; return true; }).then(end, bad);
        } else if (m.t === 'pack') { Object.assign(F, m.files); var W = Object.keys(m.files); py.loadPackage(W.map(function (n) { return 'https://pyodide.local/' + n; }), { checkIntegrity: false, messageCallback: function () {}, errorCallback: function () {} }).then(function () { W.forEach(function (n) { delete F[n]; }); if (m.kernel) { py.runPython(m.garden); py.runPython(m.kernel); } end(true); }).catch(bad); }
        else if (m.t === 'call') end(py.globals.get(m.f)(m.a));
      } catch (x) { bad(x); }
    };
  }
  function rWorker() {
    var Q = [], F; self.onmessage = function (e) {
      if (!e.data.F) return Q.push(e); F = e.data.F; function rel(u) { return String(u && u.url || u).replace('https://r.local/', ''); }
      self.XMLHttpRequest = function () {}; self.XMLHttpRequest.prototype = { open: function (m, u) { this.u = u; }, setRequestHeader: function () {}, getAllResponseHeaders: function () { return ''; }, getResponseHeader: function () { return null; }, send: function () { var f = F[rel(this.u)]; this.status = f ? 200 : 404; this.response = f ? f.slice().buffer : new ArrayBuffer(0); this.readyState = 4; if (this.onload) this.onload(); } };
      self.fetch = function (u) { var f = F[rel(u)]; return Promise.resolve(f ? new Response(f, { headers: { 'Content-Type': /wasm$/.test(rel(u)) ? 'application/wasm' : 'application/octet-stream' } }) : new Response('', { status: 404 })); };
      var im = self.importScripts.bind(self), log = console.log; console.log = console.warn = function (s) { if (!/LazyFiles|PostMessage/.test(s)) log(s); };
      self.importScripts = function (u) { im(F[rel(u)] ? URL.createObjectURL(new Blob([F[rel(u)]], { type: 'text/javascript' })) : u); };
      im(URL.createObjectURL(new Blob([F['webr-worker.js']], { type: 'text/javascript' }))); Q.forEach(function (q) { self.onmessage(q); });
    };
  }
  function spawn(fn) { return new Worker(URL.createObjectURL(new Blob(['(' + fn + ')();'], { type: 'text/javascript' }))); }

  function ask(k, m) { return new Promise(function (ok, no) { m.id = ++k.id; k.jobs[m.id] = [ok, no]; k.worker.postMessage(m); }); }
  function startPy() {
    var k = K.py; if (k.ready) return k.ready; say('Opening Python\u2026');
    return (k.ready = Promise.all([pack('core'), pack('base')]).then(function (P) {
      k.worker = spawn(pyWorker); k.has = {}; k.files = {}; k.worker.onmessage = function (e) { var j = k.jobs[e.data.id]; if (!j) return; delete k.jobs[e.data.id]; if (e.data.error !== undefined) j[1](new Error(e.data.error)); else j[0](e.data.v); };
      say('Starting Python\u2026'); return ask(k, { t: 'start', files: P[0] }).then(function () { say('Loading pandas\u2026'); return ask(k, { t: 'pack', files: P[1], kernel: window.DS_KERNEL, garden: window.DS_GARDEN }); });
    }).then(function () { say(''); }).catch(function (e) { k.ready = null; throw e; }));
  }
  function want(code) { var L = []; Object.keys(NEEDS).forEach(function (n) { if (new RegExp('(^|\\n)\\s*(import|from)\\s[^\\n]*\\b' + n + '\\b').test(code)) NEEDS[n].forEach(function (p) { if (L.indexOf(p) < 0) L.push(p); }); }); if (/openpyxl|_excel\(|\.xlsx|ExcelFile/.test(code)) L.push('xl'); if (/tz_(localize|convert)|zoneinfo|\btz=/.test(code)) L.push('tz'); if (/\.plot\b|\.hist\(|\.boxplot\(/.test(code) && L.indexOf('mpl') < 0) L.unshift('mpl'); return L; }
  // the company's tables come from the Data Analytics course, as text files
  function company(k, code) {
    var F = {}, m, re = /data\/(\w+)\.csv/g, T; while ((m = re.exec(code))) { if (k.files[m[1]] || F[m[1]]) continue; T = T || (window.FERN && window.FERN.tables()); if (T && T[m[1]]) F[m[1]] = csv(T[m[1]]); } Object.keys(F).forEach(function (n) { k.files[n] = 1; }); return F;
  }
  function csv(R) { var c = Object.keys(R[0]); return c.join(',') + '\n' + R.map(function (r) { return c.map(function (k) { var v = r[k]; return v === null || v === undefined ? '' : /[",\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v); }).join(','); }).join('\n') + '\n'; }
  function runPy(job) {
    var k = K.py, all = job.cells.map(function (c) { return c.code; }).concat(job.checks || [], job.setup || '').join('\n'), p = startPy();
    want(all).forEach(function (n) { p = p.then(function () { if (k.has[n]) return; say('Loading ' + TITLES[n] + '\u2026'); return pack(n).then(function (f) { return ask(k, { t: 'pack', files: f }); }).then(function () { k.has[n] = 1; }); }); });
    return p.then(function () { var F = company(k, all), o = {}; Object.keys(F).forEach(function (n) { o['data/' + n + '.csv'] = F[n]; }); return Object.keys(o).length ? ask(k, { t: 'call', f: '_put', a: JSON.stringify(o) }) : 0; }).then(function () { say('Running\u2026'); return ask(k, { t: 'call', f: '_run', a: JSON.stringify(job) }); }).then(JSON.parse);
  }

  /* ---- R */
  function startR() {
    var k = K.r; if (k.ready) return k.ready; say('Opening R\u2026');
    return (k.ready = pack('r').then(function (F) {
      if (!window.__WEBR) { var src = new TextDecoder().decode(F['webr.js']).replace(/import\.meta\.url/g, '"https://r.local/webr.js"').replace(/new XMLHttpRequest/g, 'new window.__RX').replace(/new Worker\(/g, 'new window.__RW(').replace(/export\{(.*?)\};/, function (_, l) { return 'window.__WEBR={' + l.split(',').map(function (p) { var m = p.split(' as '); return (m[1] || m[0]) + ':' + m[0]; }).join(',') + '};'; }); window.__RX = function () {}; window.__RX.prototype = { open: function () {}, send: function () { var s = this; s.status = 200; s.responseText = ''; setTimeout(function () { s.onload(); }); } }; window.__RW = function () { var w = K.r.worker = spawn(rWorker); w.postMessage({ F: F }); return w; }; new Function(src)(); }
      say('Starting R\u2026'); k.r = new window.__WEBR.WebR({ baseUrl: 'https://r.local/', channelType: 3 }); return k.r.init();
    }).then(function () { return k.r.evalRVoid(window.DS_RKERNEL); }).then(function () { say(''); k.files = {}; }).catch(function (e) { k.ready = null; throw e; }));
  }
  function rcall(job) { var q = JSON.stringify, c = function (L) { return 'c(' + L.map(q).join(',') + ')'; }; return '.ds_run(' + [q(job.nb), job.cells.length ? c(job.cells.map(function (x) { return x.code; })) : 'character(0)', job.cells.length ? 'c(' + job.cells.map(function (x) { return x.i; }).join(',') + ')' : 'integer(0)', (job.checks || []).length ? c(job.checks.map(function (x) { return x || ''; })) : 'character(0)', q(job.setup || ''), job.fresh ? 'TRUE' : 'FALSE'].join(',') + ')'; }
  function runR(job) {
    var k = K.r, all = job.cells.map(function (c) { return c.code; }).concat(job.checks || [], job.setup || '').join('\n'), names = (all.match(/data\/(\w+)\.csv/g) || []).map(function (x) { return x.slice(5, -4); }).filter(function (n) { return !k.files[n]; });
    return startR().then(function () { return names.reduce(function (p, n) { return p.then(function () { return file(n); }).then(function (t) { k.files[n] = 1; return k.r.FS.writeFile('/home/web_user/data/' + n + '.csv', new TextEncoder().encode(t)); }); }, Promise.resolve()); })
      .then(function () { say('Running\u2026'); return k.r.evalRString(rcall(job)); }).then(JSON.parse);
  }
  // data files made in Python are needed by R as well
  function file(n) { var T = window.FERN && window.FERN.tables(); if (T && T[n]) return Promise.resolve(csv(T[n])); return startPy().then(function () { return ask(K.py, { t: 'call', f: '_get', a: n }); }); }

  function stop(lang) { var k = K[lang], J = k.jobs; k.jobs = {}; if (k.worker) k.worker.terminate(); k.worker = k.ready = null; Object.keys(J).forEach(function (i) { J[i][1](new Error('stopped')); }); if (k.no) k.no(new Error('stopped')); say(''); }
  var line = { py: Promise.resolve(), r: Promise.resolve() }, gen = { py: 1, r: 1 };
  window.KERNEL = { rcall: rcall,
    run: function (job) { var L = job.lang || 'py', k = K[L], p = line[L].then(function () { return new Promise(function (ok, no) { var t = 0; k.no = no; (L === 'r' ? startR() : startPy()).then(function () { t = setTimeout(function () { gen[L]++; stop(L); }, job.limit || LIMIT); return L === 'r' ? runR(job) : runPy(job); }).then(function (r) { r.gen = gen[L]; ok(r); }, no).finally(function () { clearTimeout(t); k.no = null; say(''); }); }); }); line[L] = p.catch(function () {}); return p; },
    warm: function (L) { if (window.DS_COLD) return; (L === 'r' ? startR() : startPy()).catch(function () {}); }, stop: function (L) { gen[L]++; stop(L); }, gen: function (L) { return gen[L]; }, on: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; }, file: file, csv: csv, want: want
  };
})();
