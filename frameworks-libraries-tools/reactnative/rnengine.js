/*
 * rnengine.js: runs real React Native code inside the React Native chapter, without a server or internet.
 *
 *   RNPHONE.phone(host, opts) -> { run(code), check(code, tests), send(message), stop(), running() }
 *       run     starts the app from the beginning; storage is kept, like closing and opening an app
 *       check   starts the app on a hidden, fresh phone and runs the checks
 *       Each resolves to { logs, results, error, ranTests }, like the other courses' runners.
 *   opts: { env: { os, scheme, text, net, lang, ai }, size: [w, h], keyboard, start, onLog, onRed, onBuzz }
 *
 * How it works: Sucrase turns TypeScript and JSX into JavaScript; the app runs in a sandboxed frame with the libraries
 * (vendor/rn-src.js) and the phone (rnframe.js). It is React Native's web version, so it draws HTML and not native views.
 *
 * A program may consist of several files: a line "// === app/index.tsx ===" starts the next one. With files in app/,
 * Expo Router shows them as screens; otherwise the default export of App.tsx is the app.
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href, BASE = here.replace(/[^\/]*$/, '');
  var P = window.RNPHONE = {}, count = 0, live = [], loading = null;

  function script(name) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = BASE + name; s.onload = ok; s.onerror = function () { no(new Error('could not load the file ' + name)); };
      document.head.appendChild(s);
    });
  }
  P.preload = function (code) {
    if (!loading) { loading = Promise.all([window.RN_SRC || script('vendor/rn-src.js'), window.RN_FRAME || script('rnframe.js'), window.RN_DEVICE || script('rndevice.js')]); loading.catch(function () { loading = null; }); }
    // programs with expo-sqlite get the real SQLite, the same file that the SQL course uses
    return !code || code.indexOf('expo-sqlite') < 0 ? loading : loading.then(function () { return (window.SQL_ASSETS && window.SQL_ASSETS.sqlite) || script('../../sql/vendor/sqlite3.js'); });
  };
  function sqlFor(code) { return code.indexOf('expo-sqlite') < 0 ? null : window.SQL_ASSETS.sqlite; }

  P.split = function (code) {
    var parts = [], cur = null;
    String(code).replace(/\r\n?/g, '\n').split('\n').forEach(function (l) {
      var m = /^\/\/ === (\S+\.[jt]sx?) ===\s*$/.exec(l);
      if (m) { cur = { name: m[1], lines: [] }; parts.push(cur); return; }
      if (!cur) { if (!l.trim()) return; cur = { name: 'App.tsx', lines: [] }; parts.push(cur); }
      cur.lines.push(l);
    });
    return parts.map(function (p) { return { name: p.name, text: p.lines.join('\n') }; });
  };
  // -> { files } or { error }
  P.compile = function (code) {
    var files = {}, bad = null;
    P.split(code).forEach(function (p) {
      if (bad) return;
      try {
        files[p.name] = window.Sucrase.transform(p.text, { transforms: ['typescript', 'jsx', 'imports'], production: true, jsxPragma: '__jsx', jsxFragmentPragma: '__Fragment', filePath: p.name }).code;
      } catch (e) {
        bad = 'SyntaxError in ' + p.name + (e.loc ? ', line ' + e.loc.line : '') + ': ' + String(e.message || e).replace(/^Error transforming [^:]*: /, '').replace(/\s*\(\d+:\d+\)$/, '');
      }
    });
    if (!bad && !Object.keys(files).length) bad = 'There is no code to run yet.';
    return bad ? { error: bad } : { files: files };
  };

  var CSS = 'html,body{margin:0;height:100%;overflow:hidden;background:#f7f0e4;font-family:-apple-system,system-ui,"Segoe UI",Roboto,sans-serif}html[data-scheme=dark] body{background:#15110d}#root{position:absolute;inset:0;display:flex;flex-direction:column;isolation:isolate}' +
    'input,textarea{outline:none}#bar{position:absolute;z-index:50;left:0;right:0;top:0;height:50px;display:grid;grid-template-columns:1fr 92px 1fr;align-items:center;text-align:center;font:600 14px system-ui;color:#111;pointer-events:none}#bar i{height:27px;border-radius:20px;background:#0b0b0b}#bar em{font-style:normal;font-size:10px}' +
    '#bar.and{height:30px;font-weight:500;font-size:12.5px}#bar.and i{width:14px;height:14px;margin:auto}#bar.and span:first-child{text-align:left;padding-left:18px}#bar.and span:last-child{text-align:right;padding-right:18px}#bar.wide{height:24px;font-size:12px}#bar.wide i{visibility:hidden}' +
    'html[data-scheme=dark] #bar,[data-bar=light] #bar{color:#fff}html[data-scheme=dark] [data-bar=dark] #bar{color:#111}[data-bar=hidden] #bar{display:none}' +
    '#pill{position:absolute;z-index:50;left:50%;bottom:8px;width:120px;height:4px;margin-left:-60px;border-radius:3px;background:#111a;pointer-events:none}html[data-scheme=dark] #pill{background:#fffa}' +
    '.dlg{position:absolute;inset:0;z-index:60;background:#0006;display:grid;place-items:center;color:#1c1712}.dlg>div{width:270px;border-radius:16px;background:#f4eee6;text-align:center;overflow:hidden;padding-top:18px;font-size:14px}.dlg b{display:block;font-size:16.5px;padding:0 16px}.dlg p{margin:5px 16px 0;line-height:1.35;font-size:13.5px}.dlg .bs{display:flex;margin-top:17px;border-top:1px solid #0002}.dlg .col{flex-direction:column}.dlg button{flex:1;border:0;background:none;padding:12px 6px;font:500 16px system-ui;color:#0a66c2;cursor:pointer;border-left:1px solid #0001}.dlg .cancel{font-weight:700}.dlg .destructive{color:#c4281b}' +
    '.dlg.and>div{border-radius:26px;text-align:left;padding:22px 8px 10px;width:290px}.dlg.and b{font-weight:500;font-size:20px}.dlg.and .bs{border:0;justify-content:flex-end}.dlg.and button{flex:none;border:0;font-size:14px;padding:9px 13px;color:#17695f}.dlg.and .destructive{color:#17695f}' +
    '#kb{position:absolute;z-index:55;left:0;right:0;bottom:0;height:236px;box-sizing:border-box;padding:9px 4px 26px;background:#d5cbbd;display:grid;gap:7px;color:#1c1712;font:500 16px system-ui;user-select:none}#kb div{display:flex;justify-content:center;gap:5px;padding:0 3px}#kb span{flex:1;max-width:34px;display:grid;place-items:center;background:#fbf6ee;border-radius:6px;box-shadow:0 1px #0004}#kb .sp{max-width:190px;flex:5;font-size:13px}#kb .wd{max-width:80px;flex:2;background:#b9ad9c;font-size:13px}#kb.num span{max-width:none;font-size:21px}' +
    '#home{position:absolute;inset:0;z-index:58;background:linear-gradient(160deg,#c9b08a,#8a9a78 60%,#5f7f78)}#home>div:first-child{position:absolute;left:22px;right:22px;bottom:70px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}#home i{height:58px;width:58px;margin:auto;border-radius:15px;background:#f6eee280}#home button{border:0;background:none;font-size:31px;cursor:pointer;display:grid;justify-items:center;gap:3px}#home small{font:500 11px system-ui;color:#fff}' +
    '#red{position:absolute;inset:0;z-index:70;background:#2a1412;color:#ffe9e4;padding:58px 16px 20px;display:flex;flex-direction:column;gap:12px;font:13.5px/1.45 ui-monospace,Menlo,monospace;overflow:auto}#red .rt{font:700 19px system-ui;color:#ff8d7e}#red .rm{white-space:pre-wrap;overflow-wrap:anywhere}#red .rw{color:#ffc9a8}#red button{margin-top:auto;border:0;border-radius:10px;padding:11px;background:#7e2a20;color:#fff;font:600 14px system-ui;cursor:pointer}';

  // a frame without an address has no browser history, so Expo Router gets one in memory
  function memory() {
    var list = [null], at = 0, H = {
      get state() { return list[at]; }, get length() { return list.length; }, scrollRestoration: 'auto',
      pushState: function (s) { list = list.slice(0, ++at); list[at] = s; }, replaceState: function (s) { list[at] = s; },
      go: function (n) { var to = at + (n || 0); if (to < 0 || to >= list.length || to === at) return; at = to; setTimeout(function () { window.dispatchEvent(new PopStateEvent('popstate', { state: list[at] })); }, 0); },
      back: function () { H.go(-1); }, forward: function () { H.go(1); }
    };
    try { Object.defineProperty(window, 'history', { value: H, configurable: true }); } catch (e) { /* then without */ }
  }
  function open(host, cfg, hear) {
    var frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.setAttribute('title', 'The app, running on the phone');
    frame.className = 'fl-frame';
    function on(e) { if (e.source === frame.contentWindow && e.data && e.data.rn === cfg.id) hear(e.data); }
    window.addEventListener('message', on);
    var safe = function (s) { return s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); };
    frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + CSS + '</style></head><body><div id="root"></div><div id="bar"></div><script>window.onerror=function(m){parent.postMessage({rn:' + JSON.stringify(cfg.id) + ',type:"dead",text:String(m)},"*")};window.process={env:{NODE_ENV:"production"}};(' + memory.toString() + ')()<\/script><script>' + safe(window.RN_SRC) + '\n//# sourceURL=rn-src.js<\/script><script>(' + safe(window.RN_FRAME.toString()) + ')(' + safe(JSON.stringify(cfg)) + ',' + safe(window.RN_DEVICE.toString()) + ')\n//# sourceURL=rn-src-phone.js<\/script></body></html>';
    host.appendChild(frame);
    return { el: frame, close: function () { window.removeEventListener('message', on); frame.remove(); } };
  }
  function none(error) { return { logs: [], results: [], error: error, ranTests: false }; }

  P.phone = function (host, opts) {
    var frame = null, id = null, saved = {}, secret = {};
    var self = {
      env: Object.assign({ os: 'ios', scheme: 'light', text: 1, net: 'good' }, opts.env),
      running: function () { return !!frame; },
      stop: function () { if (frame) frame.close(); frame = null; live = live.filter(function (x) { return x !== self; }); if (opts.onStop) opts.onStop(); },
      send: function (m) { if (frame) frame.el.contentWindow.postMessage(Object.assign({ rn: id }, m), '*'); },
      forget: function () { saved = {}; secret = secret.__store ? { __store: secret.__store } : {}; }, // the store remembers what somebody bought
      publish: function (code) { var c = P.compile(code); if (!c.error) self.send({ do: 'publish', files: c.files }); return c.error; },
      set: function (k, v) { self.env[k] = v; self.send({ do: 'set', key: k, value: v }); },
      run: function (code) {
        return P.preload(code).then(function () {
          var c = P.compile(code); if (c.error) return none(c.error);
          if (frame) frame.close();
          var logs = [];
          live = live.filter(function (x) { return x !== self; }); live.push(self);
          while (live.length > 3) live[0].stop();
          return new Promise(function (ok) {
            var t = setTimeout(function () { done('The app did not start. Is there a loop that never ends?'); if (frame) self.stop(); }, 12000), red = null;
            function done(e) { clearTimeout(t); ok({ logs: logs, results: [], error: e || null, ranTests: false }); }
            id = 'rn' + (++count);
            frame = open(host, { id: id, files: c.files, source: code, env: Object.assign({}, self.env), keyboard: opts.keyboard, start: opts.start, saved: saved, secret: secret, sql: sqlFor(code) }, function (d) {
              if (d.type === 'log') { var e = { type: d.level, text: d.text }; logs.push(e); if (opts.onLog) opts.onLog(e); }
              else if (d.type === 'red') { red = d.text; if (opts.onLog) opts.onLog({ type: 'error', text: d.title + ': ' + d.text }); }
              else if (d.type === 'save') { saved = d.saved; secret = d.secret; }
              else if (d.type === 'buzz' && opts.onBuzz) opts.onBuzz(d.text);
              else if (d.type === 'up') done(red); else if (d.type === 'dead') done('This browser could not start the phone: ' + d.text);
            });
          });
        }, function (e) { return none(String(e.message || e)); });
      },
      check: function (code, tests) {
        return P.preload(code).then(function () {
          var c = P.compile(code); if (c.error) return none(c.error);
          var box = document.createElement('div'); box.className = 'rn-hidden'; box.style.width = opts.size()[0] + 'px'; box.style.height = opts.size()[1] + 'px'; document.body.appendChild(box);
          return new Promise(function (ok) {
            var logs = [], f, cid = 'rn' + (++count), env = Object.assign({ os: 'ios', scheme: 'light', text: 1, net: 'good' }, opts.env);
            function done(r) { clearTimeout(t); f.close(); box.remove(); ok(r); }
            var t = setTimeout(function () { done({ logs: logs, results: [], error: 'The checks did not finish. Is there a loop that never ends?', ranTests: false }); }, 60000);
            f = open(box, { id: cid, files: c.files, source: code, env: env, env0: Object.assign({}, env), keyboard: opts.keyboard, start: opts.start, tests: tests, sql: sqlFor(code) }, function (d) {
              if (d.type === 'log') logs.push({ type: d.level, text: d.text });
              else if (d.type === 'size') { box.style.width = d.w + 'px'; box.style.height = d.h + 'px'; }
              else if (d.type === 'dead') done({ logs: logs, results: [], error: 'This browser could not start the phone: ' + d.text, ranTests: false });
              else if (d.type === 'results') done({ logs: logs, results: d.results, error: d.error || null, ranTests: true });
            });
          });
        }, function (e) { return none(String(e.message || e)); });
      }
    };
    return self;
  };
})();
