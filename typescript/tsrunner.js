/*
 * tsrunner.js: runs the learner's TypeScript in the browser, offline.
 *
 * 1. The TypeScript compiler (typescript/vendor/ts-compiler.js, packed by
 *    tools/build-typescript.js) runs in its own Web Worker, so the page never
 *    freezes. It type-checks the code (and the exercise's tests) with
 *    __tsEngine from tsengine.js, and turns it into JavaScript.
 * 2. The JavaScript then runs in the JavaScript course's sandbox (../runner.js):
 *    a fresh worker with a 3 second limit, a virtual clock and a pretend fetch().
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   (the same shape as the other courses, so app.js works unchanged)
 * window.LANG_ENGINE: isReady(), preload(), onStatus(fn), toJs(code) for browser previews
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var jsRun = window.runCode;            // ../runner.js
  var CHECK_LIMIT = 20000;

  var assetsPromise = null, worker = null, workerReady = null, ready = false;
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
  function loadAssets() {
    if (assetsPromise) return assetsPromise;
    window.TS_ASSETS = window.TS_ASSETS || {};
    assetsPromise = Promise.all([
      window.TS_ASSETS.compiler ? null : loadScript(BASE + 'vendor/ts-compiler.js'),
      window.TS_ASSETS.libs ? null : loadScript(BASE + 'vendor/ts-libs.js')
    ]).then(function () {
      var a = { compiler: window.TS_ASSETS.compiler, libs: window.TS_ASSETS.libs };
      delete window.TS_ASSETS.compiler;   // the worker keeps its own copy
      return a;
    });
    assetsPromise.catch(function () { assetsPromise = null; });
    return assetsPromise;
  }

  /* ---- runs inside the worker ---- */
  function workerMain() {
    var engine = null;
    self.onmessage = function (e) {
      var m = e.data;
      if (m.type === 'init') {
        try {
          var url = URL.createObjectURL(new Blob([m.compiler], { type: 'text/javascript' }));
          importScripts(url);
          engine = __tsEngine(self.ts, m.libs);
          engine.compile({ code: 'const warmUp: number = 1;' });   // parse the built-in types now
          self.postMessage({ type: 'ready', version: engine.version });
        } catch (err) {
          self.postMessage({ type: 'fatal', error: String(err && err.message || err) });
        }
      } else if (m.type === 'compile') {
        var out;
        try { out = engine.compile(m.payload); }
        catch (err) { out = { error: 'TypeScript stopped unexpectedly: ' + (err && err.message || err), checks: [], js: '', testsJs: '' }; }
        self.postMessage({ type: 'result', id: m.id, result: out });
      } else if (m.type === 'inspect') {
        var info;
        try { info = engine.inspect(m.code); } catch (err) { info = { error: String(err && err.message || err), items: [] }; }
        self.postMessage({ type: 'result', id: m.id, result: info });
      } else if (m.type === 'transpile') {
        self.postMessage({ type: 'result', id: m.id, result: engine.transpile(m.code) });
      }
    };
  }

  function startWorker() {
    if (workerReady) return workerReady;
    ready = false;
    status('loading');
    workerReady = loadAssets().then(function (assets) {
      return new Promise(function (resolve, reject) {
        var src = 'var __tsEngine = ' + window.__tsEngine.toString() + ';\n(' + workerMain.toString() + ')();';
        var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        var w = new Worker(url);
        w.onmessage = function (e) {
          var m = e.data;
          if (m.type === 'ready') { worker = w; ready = true; status('ready'); resolve(w); }
          else if (m.type === 'fatal') reject(new Error(m.error));
          else if (m.type === 'result' && pending[m.id]) pending[m.id](m.result);
        };
        w.onerror = function (e) { reject(new Error(e.message || 'the TypeScript worker failed to start')); };
        w.postMessage({ type: 'init', compiler: assets.compiler, libs: assets.libs });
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

  function ask(msg) {
    return startWorker().then(function (w) {
      return new Promise(function (resolve) {
        var id = nextId++;
        var timer = setTimeout(function () {
          delete pending[id];
          restart();
          resolve({ error: 'TypeScript took more than ' + (CHECK_LIMIT / 1000) + ' seconds to check this code, so it was stopped. Is there a type that refers to itself forever?', checks: [], js: '', testsJs: '' });
        }, CHECK_LIMIT);
        pending[id] = function (res) { clearTimeout(timer); delete pending[id]; resolve(res); };
        msg.id = id;
        w.postMessage(msg);
      });
    }, function (err) {
      return { error: 'TypeScript could not start: ' + err.message + '. Try reloading the page.', checks: [], js: '', testsJs: '' };
    });
  }

  var finish = window.__tsFinish;
  function runCode(code, tests, opts) {
    opts = opts || {};
    return ask({ type: 'compile', payload: { code: code, tests: tests || '', files: opts.files || {} } }).then(function (compiled) {
      if (compiled.error) return finish(compiled, null);
      return jsRun(compiled.js, compiled.testsJs, 3000).then(function (res) { return finish(compiled, res); });
    });
  }

  // for browser previews: check the code, then hand back JavaScript
  function toJs(code) {
    return ask({ type: 'compile', payload: { code: code, tests: '', files: {} } }).then(function (c) {
      return { js: c.js, error: c.error };
    });
  }

  window.runCode = runCode;
  window.LANG_ENGINE = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); },
    startingText: 'Starting TypeScript… the first check takes a few seconds.',
    toJs: toJs,
    transpile: function (code) { return ask({ type: 'transpile', code: code }); },
    inspect: function (code) { return ask({ type: 'inspect', code: code }); }
  };
})();
