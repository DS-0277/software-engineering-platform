/*
 * ktrunner.js: runs the learner's Kotlin in the browser, offline.
 *
 * 1. The real Kotlin compiler (kotlin/vendor/, packed by tools/build-kotlin.js) runs
 *    in its own Web Worker, so the page never freezes. It starts on the first run.
 * 2. The compiled program runs in a second, fresh worker with a time limit, on a
 *    virtual clock (see __ktRun in ktengine.js).
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   (the same shape as the other courses, so app.js works unchanged)
 * window.LANG_ENGINE: isReady(), preload(), onStatus(fn), readsInput
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var COMPILE_LIMIT = 60000, RUN_LIMIT = 6000;

  var worker = null, workerReady = null, ready = false, installed = {};
  var pending = {}, nextId = 1, listeners = [], chain = Promise.resolve();

  function status(s) { listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* ignore */ } }); }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { s.remove(); resolve(); };
      s.onerror = function () { reject(new Error('Could not load ' + src.replace(/^.*\//, ''))); };
      document.head.appendChild(s);
    });
  }
  function asset(name, file) {
    var A = window.KT_ASSETS = window.KT_ASSETS || {};
    return (A[name] ? Promise.resolve() : loadScript(BASE + 'vendor/' + file)).then(function () {
      var v = A[name];
      delete A[name];             // the worker keeps its own copy
      return v;
    });
  }

  /* ---- runs inside the compiler worker ---- */
  function compilerMain() {
    var host = null;
    function bytes(b64) {
      var bin = atob(b64), out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    function gunzip(parts) {
      return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    }
    function base64(data) {
      var s = '';
      for (var i = 0; i < data.length; i += 0x8000) s += String.fromCharCode.apply(null, data.subarray(i, i + 0x8000));
      return btoa(s);
    }
    var libs = {}, on = {};
    function init(b64) {
      var answer = JSON.parse(host.call('init', b64, ''));
      if (answer.error) throw new Error(String(answer.error).split('\n')[0]);
    }
    function install(b64) { return gunzip([bytes(b64)]).then(function (data) { init(base64(data)); }); }
    function library(name, wanted) {
      if (!!on[name] === wanted) return Promise.resolve();
      on[name] = wanted;
      if (!wanted) { init(__ktSwitchOff(name)); return Promise.resolve(); }
      return install(libs[name]);
    }
    function start(m) {
      if (typeof DecompressionStream !== 'function' || !WebAssembly.Tag) return Promise.reject(new Error('this browser is too old for the Kotlin compiler. A current version of Chrome, Edge, Firefox or Safari can run it'));
      return gunzip(m.parts.map(bytes)).then(function (wasm) {
        m.parts = null;
        __ktInstall(wasm, m.meta.libOffset);
        self.fetch = function () { return Promise.resolve(new Response(wasm, { headers: { 'content-type': 'application/wasm' } })); };
        var failed = null;
        self.__ktFailed = function (e) { failed = e; };
        // the loader ends by starting itself; its own message loop is not used
        var src = m.loader.replace('GraalVM.run(load_cmd_args(),config).catch(console.error)', "GraalVM.run([],Object.assign(config,{wasm_path:'compiler.wasm'})).catch(self.__ktFailed)");
        src = src.slice(0, src.indexOf('// Appended by the build'));
        (0, eval)(src);
        return new Promise(function (resolve, reject) {
          (function wait() {
            if (self.kotlinCompilerHost) { host = self.kotlinCompilerHost; wasm = null; resolve(); }
            else if (failed) reject(failed);
            else setTimeout(wait, 20);
          })();
        });
      }).then(function () { return install(m.stdlib); })
        .then(function () { JSON.parse(host.call('compile', 'fun main() { println(1) }', '')); });   // warm up
    }
    self.onmessage = function (e) {
      var m = e.data, id = m.id;
      var done = function (result) { self.postMessage({ id: id, result: result }); };
      var fail = function (err) { self.postMessage({ id: id, error: String(err && err.message || err) }); };
      if (m.type === 'start') start(m).then(done, fail);
      else if (m.type === 'library') { libs[m.name] = m.data; done(true); }
      else if (m.type === 'compile') {
        library('coroutines', m.coroutines).then(function () { return library('test', m.kotlinTest); })
          .then(function () { return JSON.parse(host.call('compile', m.source, '')); }).then(done, fail);
      }
    };
  }
  function blobWorker(src) { return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }

  function ask(w, msg, limit) {
    return new Promise(function (resolve, reject) {
      var id = msg.id = nextId++;
      var timer = limit && setTimeout(function () {
        delete pending[id];
        restart();
        reject(new Error('Kotlin took more than ' + limit / 1000 + ' seconds to compile this code, so it was stopped'));
      }, limit);
      pending[id] = function (m) { clearTimeout(timer); delete pending[id]; if (m.error) reject(new Error(m.error)); else resolve(m.result); };
      w.postMessage(msg);
    });
  }
  function startWorker() {
    if (workerReady) return workerReady;
    ready = false; installed = {};
    status('loading');
    var meta;
    workerReady = asset('meta', 'kotlin-meta.js').then(function (m) {
      meta = m;
      var parts = [];
      for (var i = 1; i <= m.parts; i++) parts.push(asset('compiler' + i, 'kotlin-compiler-' + i + '.js'));
      return Promise.all([Promise.all(parts), asset('loader', 'kotlin-loader.js'), asset('lib-stdlib', 'kotlin-lib-stdlib.js')]);
    }).then(function (a) {
      var w = blobWorker('var __ktInstall = ' + window.__ktInstall.toString() + ';\nvar __ktSwitchOff = ' + window.__ktSwitchOff.toString() + ';\n(' + compilerMain.toString() + ')();');
      return new Promise(function (resolve, reject) {
        w.onmessage = function (e) { if (pending[e.data.id]) pending[e.data.id](e.data); };
        w.onerror = function (e) { reject(new Error(e.message || 'the compiler could not start')); };
        ask(w, { type: 'start', parts: a[0], loader: a[1], stdlib: a[2], meta: meta }).then(function () { worker = w; ready = true; status('ready'); resolve(w); }, reject);
      });
    });
    workerReady.catch(function () { workerReady = null; status('failed'); });
    return workerReady;
  }
  function restart() {
    try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
    worker = null; workerReady = null; ready = false; pending = {};
  }
  function library(w, name) {
    if (installed[name]) return installed[name];
    installed[name] = asset('lib-' + name, 'kotlin-lib-' + name + '.js').then(function (data) { return ask(w, { type: 'library', name: name, data: data }); });
    installed[name].catch(function () { delete installed[name]; });
    return installed[name];
  }

  /* ---- the program's own worker ---- */
  function execute(files, opts) {
    return new Promise(function (resolve) {
      var w = blobWorker('var __ktRun = ' + window.__ktRun.toString() + ';\nself.onmessage = function (e) { self.postMessage(__ktRun(e.data.files, e.data.opts)); };');
      var timer = setTimeout(function () {
        w.terminate();
        resolve({ logs: [], results: [], error: 'Your program ran for more than ' + RUN_LIMIT / 1000 + ' seconds, so it was stopped. Is there a loop that never ends?', ranTests: false });
      }, RUN_LIMIT);
      var end = function (res) { clearTimeout(timer); w.terminate(); resolve(res); };
      w.onmessage = function (e) { end(e.data); };
      w.onerror = function (e) { end({ logs: [], results: [], error: String(e.message || 'The program could not start.'), ranTests: false }); };
      w.postMessage({ files: files, opts: opts });
    });
  }

  function compile(p) {
    // one program at a time: the compiler has a single work folder
    var job = chain.then(startWorker).then(function (w) {
      return (p.coroutines ? library(w, 'coroutines') : Promise.resolve())
        .then(function () { return p.kotlinTest ? library(w, 'test') : null; })
        .then(function () { return ask(w, { type: 'compile', source: p.source, coroutines: p.coroutines, kotlinTest: p.kotlinTest }, COMPILE_LIMIT); });
    });
    chain = job.catch(function () { /* the next program still runs */ });
    return job;
  }

  function runCode(code, tests, opts) {
    opts = opts || {};
    var p = window.__ktPrepare(code, tests || '', opts);
    return compile(p).then(function (answer) {
      var info = window.__ktExplain(answer, p);
      var warn = info.warnings.slice(0, 5).map(function (w) { return { type: 'warn', text: 'warning: line ' + w.line + ': ' + w.message }; });
      if (info.error) return { logs: warn, results: [], error: info.error, ranTests: false };
      return execute(answer.files, { tests: !!tests, inputs: opts.inputs || [], source: p.code }).then(function (res) {
        res.logs = warn.concat(res.logs);
        return res;
      });
    }).catch(function (err) {
      return { logs: [], results: [], error: 'Kotlin could not run this: ' + err.message + '.', ranTests: false };
    });
  }

  window.runCode = runCode;
  window.LANG_ENGINE = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); },
    // the box for typed input appears under code that reads a line
    readsInput: /\b(readln|readlnOrNull|readLine)\s*\(/,
    inputLabel: 'Input (what you would type, one line per readln() call)',
    startingText: 'Starting the Kotlin compiler… the first run takes about 10 seconds, and longer if it still has to download (35 MB, once).'
  };
})();
