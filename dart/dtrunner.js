/*
 * dtrunner.js: runs the learner's Dart in the browser, offline.
 *
 * 1. The Dart compiler (dart/vendor/, packed by tools/build-dart.js) runs in its own Web Worker, so the
 *    page never freezes. It starts on the first run.
 * 2. The compiled program runs in a second, fresh worker with a time limit, on a virtual clock
 *    (see __dtRun in dtengine.js). The next one of these is prepared in advance.
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   (the same shape as the other courses, so app.js works unchanged)
 * window.LANG_ENGINE: isReady(), preload(), onStatus(fn), readsInput
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var COMPILE_LIMIT = 40000, RUN_LIMIT = 6000;
  var worker = null, workerReady = null, ready = false, runtime = null, pending = {}, nextId = 1, listeners = [], chain = Promise.resolve(), spare = null;

  function status(s) { listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* ignore */ } }); }
  function asset(name) {
    var A = window.DT_ASSETS = window.DT_ASSETS || {};
    return new Promise(function (resolve, reject) {
      if (A[name]) return resolve();
      var s = document.createElement('script');
      s.src = BASE + 'vendor/dart-' + name + '.js';
      s.onload = function () { s.remove(); resolve(); };
      s.onerror = function () { reject(new Error('Could not load dart-' + name + '.js')); };
      document.head.appendChild(s);
    }).then(function () { var v = A[name]; delete A[name]; return v; });
  }
  function gunzipText(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  function blobWorker(src) { return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }
  // the three newer WebAssembly features the compiler is built with (checked by its makers in the same way)
  function supported() {
    try {
      return typeof DecompressionStream === 'function' && typeof WebAssembly === 'object' &&
        WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0])) &&
        !WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 2, 23, 1, 14, 119, 97, 115, 109, 58, 106, 115, 45, 115, 116, 114, 105, 110, 103, 4, 99, 97, 115, 116, 0, 0]), { builtins: ['js-string'] }) &&
        WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 13, 1, 11, 0, 2, 64, 31, 64, 1, 2, 0, 11, 11, 11]));
    } catch (e) { return false; }
  }

  function ask(msg, limit) {
    return new Promise(function (resolve, reject) {
      var id = msg.id = nextId++;
      var timer = limit && setTimeout(function () { delete pending[id]; restart(); reject(new Error('it took more than ' + limit / 1000 + ' seconds to compile, so it was stopped')); }, limit);
      pending[id] = function (m) { clearTimeout(timer); delete pending[id]; if (m.error) reject(new Error(m.error)); else resolve(m.result); };
      worker.postMessage(msg);
    });
  }
  function startWorker() {
    if (workerReady) return workerReady;
    if (!supported()) return Promise.reject(new Error('OLD'));
    ready = false; status('loading');
    workerReady = Promise.all([asset('worker'), asset('compiler'), asset('libraries'), runtime || asset('runtime')]).then(function (a) {
      if (runtime) return a;
      return gunzipText(a[3].sdk).then(function (sdk) { runtime = { loader: a[3].loader, sdk: sdk }; return a; });
    }).then(function (a) {
      worker = blobWorker('var make = ' + window.__dtCompiler.toString() + ', c;\nself.onmessage = function (e) { var m = e.data; Promise.resolve().then(function () {' +
        ' if (m.type === "start") { c = make(m.assets); return c.start(m.pubspec); } return c.compile(m.files, m.entry); })' +
        '.then(function (r) { self.postMessage({ id: m.id, result: r }); }, function (err) { self.postMessage({ id: m.id, error: String(err && err.message || err) }); }); };');
      worker.onmessage = function (e) { if (pending[e.data.id]) pending[e.data.id](e.data); };
      prepare();
      return ask({ type: 'start', assets: { worker: a[0], compiler: a[1], libraries: a[2] }, pubspec: window.__dtPrepare('void main() {}').pubspec }, COMPILE_LIMIT);
    }).then(function () { ready = true; status('ready'); });
    workerReady.catch(function () { workerReady = null; status('failed'); });
    return workerReady;
  }
  function restart() {
    try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
    worker = null; workerReady = null; ready = false; pending = {};
  }

  /* ---- the program's own worker ---- */
  function prepare() {
    if (spare || !runtime) return;
    var w = blobWorker('var make = ' + window.__dtRun.toString() + ', run, real = self.postMessage.bind(self);\nself.onmessage = function (e) { if (!run) { run = make(e.data); real("up"); return; } real(run(e.data.program, e.data.opts)); };');
    spare = { w: w, up: new Promise(function (ok, no) { w.onmessage = ok; w.onerror = function (e) { no(new Error(e.message || 'the program could not start')); }; }) };
    spare.up.catch(function () {});
    w.postMessage(runtime);
  }
  function execute(program, opts) {
    prepare();
    var s = spare; spare = null;
    return s.up.then(function () {
      return new Promise(function (resolve) {
        var end = function (res) { clearTimeout(timer); s.w.terminate(); resolve(res); prepare(); };
        var bad = function (text) { end({ logs: [], results: [], error: text, ranTests: false }); };
        var timer = setTimeout(function () { bad('Your program ran for more than ' + RUN_LIMIT / 1000 + ' seconds, so it was stopped. Is there a loop that never ends?'); }, RUN_LIMIT);
        s.w.onmessage = function (e) { end(e.data); };
        s.w.onerror = function (e) { bad(String(e.message || 'The program could not start.')); };
        s.w.postMessage({ program: program, opts: opts });
      });
    });
  }

  function runCode(code, tests, opts) {
    opts = opts || {};
    var none = function (error) { return { logs: [], results: [], error: error, ranTests: false }; };
    var p = window.__dtPrepare(code, tests || '');
    if (p.problem) return Promise.resolve(none(p.problem));
    // one program at a time: the compiler has a single work folder
    var job = chain.then(startWorker).then(function () { return ask({ type: 'compile', files: p.files, entry: p.entry }, COMPILE_LIMIT); });
    chain = job.catch(function () { /* the next program still runs */ });
    return job.then(function (answer) {
      if (answer.error) return none(window.__dtExplain(answer.error, p));
      return execute(answer, { tests: !!tests, inputs: opts.inputs || [], source: p.code });
    }).catch(function (err) {
      return none(err.message === 'OLD' ? 'The Dart compiler needs a recent version of Chrome or Edge on a computer. This browser cannot run it yet, but you can read everything and take the quizzes.' : 'Dart could not run this: ' + err.message + '.');
    });
  }
  window.runCode = runCode;
  window.LANG_ENGINE = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); },
    readsInput: /\breadLineSync\s*\(|\bstdin\s*\./,
    inputLabel: 'Input (what you would type, one line per readLineSync() call)',
    startingText: 'Starting the Dart compiler… the first run takes a few seconds, and longer if it still has to download (9 MB, once).'
  };
})();
