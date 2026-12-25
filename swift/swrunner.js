/*
 * swrunner.js: runs the learner's Swift in the browser, offline.
 *
 * 1. The Swift compiler (swift/vendor/, packed by tools/build-swift.js) runs in its own Web Worker, so the
 *    page never freezes. It is loaded on the first run: 78 MB, in nine parts.
 * 2. The compiled program runs in a second, fresh worker with a time limit, on a virtual clock
 *    (see __swRun in swengine.js).
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   (the same shape as the other courses, so app.js works unchanged)
 * window.LANG_ENGINE: isReady(), preload(), onStatus(fn), readsInput
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var COMPILE_LIMIT = 45000, RUN_LIMIT = 6000;
  var PARTS = { compiler: 5, linker: 2, libraries: 2 };
  var worker = null, workerReady = null, ready = false, pending = {}, nextId = 1, listeners = [], chain = Promise.resolve(), assets = null;

  function status(s) { listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* ignore */ } }); }
  function script(file) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = BASE + 'vendor/' + file;
      s.onload = function () { s.remove(); resolve(); };
      s.onerror = function () { reject(new Error('could not load ' + file)); };
      document.head.appendChild(s);
    });
  }
  // the parts as compressed bytes, kept for a restart. No Blobs: Safari cannot read them in a page opened from disk
  function load() {
    if (assets) return Promise.resolve(assets);
    var names = [], done = 0, out = {};
    Object.keys(PARTS).forEach(function (n) { out[n] = []; for (var i = 1; i <= PARTS[n]; i++) names.push([n, i]); });
    return names.reduce(function (p, x) {
      return p.then(function () { return script('swift-' + x[0] + '-' + x[1] + '.js'); }).then(function () {
        var A = window.SW_ASSETS, k = x[0] + '-' + x[1], bin = atob(A[k]), b = new Uint8Array(bin.length);
        delete A[k];
        for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
        out[x[0]].push(b);
        progress(++done, names.length);
      });
    }, script('swift-wasi.js')).then(function () {
      assets = { wasi: window.SW_ASSETS.wasi };
      Object.keys(PARTS).forEach(function (n) {
        var all = assets[n] = new Uint8Array(out[n].reduce(function (sum, b) { return sum + b.length; }, 0)), at = 0;
        out[n].forEach(function (b) { all.set(b, at); at += b.length; });
      });
      return assets;
    });
  }
  // the page's "Starting the Swift compiler…" line also says how far it is
  var STARTING = 'Starting the Swift compiler… the first run takes a few seconds, and longer if it still has to download (78 MB, once).';
  function progress(n, of) {
    [].forEach.call(document.querySelectorAll('.empty'), function (e) { if (e.textContent.indexOf('Starting the Swift compiler') === 0) e.textContent = STARTING + ' Loaded: ' + Math.round(n / of * 100) + '%.'; });
  }
  function blobWorker(src) { return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }
  function supported() {
    return typeof DecompressionStream === 'function' && typeof WebAssembly === 'object' && typeof BigInt === 'function' && typeof Worker === 'function';
  }
  function phone() { return /iPhone|iPad|Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 2 && /Mac/.test(navigator.platform)); }

  function ask(msg, limit) {
    return new Promise(function (resolve, reject) {
      var id = msg.id = nextId++;
      var timer = limit && setTimeout(function () { delete pending[id]; restart(); reject(new Error('it took more than ' + limit / 1000 + ' seconds to compile, so it was stopped')); }, limit);
      pending[id] = function (m) { clearTimeout(timer); delete pending[id]; if (m.error) reject(new Error(m.error)); else resolve(m.result); };
      worker.postMessage(msg);
    });
  }
  var BOOT = 'var tool;\nfunction gunzip(b) { var d = new DecompressionStream("gzip"), w = d.writable.getWriter(); w.write(b).catch(function () {}); w.close().catch(function () {}); return new Response(d.readable); }\n' +
    'function start(m) { var S = (0, eval)("(function () {" + m.assets.wasi + ";return S; })()"); return Promise.all([gunzip(m.assets.compiler).arrayBuffer().then(function (b) { return WebAssembly.compile(b); }), gunzip(m.assets.linker).arrayBuffer().then(function (b) { return WebAssembly.compile(b); }), gunzip(m.assets.libraries).arrayBuffer()])' +
    '.then(function (a) { tool = make(S, { frontend: a[0], linker: a[1], sysroot: new Uint8Array(a[2]) }); }); }\n' +
    'self.onmessage = function (e) { var m = e.data; Promise.resolve().then(function () { return m.type === "start" ? start(m) : tool.compile(m.program); })' +
    '.then(function (r) { self.postMessage({ id: m.id, result: r || true }, r && r.program ? [r.program.buffer] : []); }, function (err) { self.postMessage({ id: m.id, error: String(err && err.message || err) }); }); };';
  function startWorker() {
    if (workerReady) return workerReady;
    if (!supported()) return Promise.reject(new Error('OLD'));
    if (phone()) return Promise.reject(new Error('PHONE'));
    ready = false; status('loading');
    workerReady = load().then(function (a) {
      worker = blobWorker('var make = ' + window.__swCompiler.toString() + ';\n' + BOOT);
      worker.onmessage = function (e) { if (pending[e.data.id]) pending[e.data.id](e.data); };
      return ask({ type: 'start', assets: a }, COMPILE_LIMIT);
    }).then(function () { ready = true; status('ready'); });
    workerReady.catch(function () { workerReady = null; status('failed'); });
    return workerReady;
  }
  function restart() {
    try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
    worker = null; workerReady = null; ready = false; pending = {};
  }
  function execute(bytes, opts) {
    return new Promise(function (resolve) {
      var w = blobWorker('var run = ' + window.__swRun.toString() + ';\nself.onmessage = function (e) { WebAssembly.compile(e.data.program).then(function (m) { self.postMessage("go"); self.postMessage(run(m, e.data.opts)); }).catch(function (x) { self.postMessage({ logs: [], results: [], error: String(x && x.message || x), ranTests: false }); }); };');
      var timer, end = function (res) { clearTimeout(timer); w.terminate(); resolve(res); };
      w.onmessage = function (e) {
        if (e.data !== 'go') return end(e.data);
        timer = setTimeout(function () { end({ logs: [], results: [], error: 'Your program ran for more than ' + RUN_LIMIT / 1000 + ' seconds, so it was stopped. Is there a loop that never ends?', ranTests: false }); }, RUN_LIMIT);
      };
      w.onerror = function (e) { end({ logs: [], results: [], error: String(e.message || 'The program could not start.'), ranTests: false }); };
      w.postMessage({ program: bytes, opts: opts });
    });
  }

  function runCode(code, tests, opts) {
    opts = opts || {};
    var none = function (error) { return { logs: [], results: [], error: error, ranTests: false }; };
    var p = window.__swPrepare(code, tests || '');
    if (p.problem) return Promise.resolve(none(p.problem));
    // one program at a time: the compiler has a single work folder
    var job = chain.then(startWorker).then(function () { return ask({ type: 'compile', program: { files: p.files, order: p.order, library: p.library, modules: p.modules } }, COMPILE_LIMIT); });
    chain = job.catch(function () { /* the next program still runs */ });
    return job.then(function (r) {
      if (r.error) {
        if (/^TRAP/.test(r.error)) { restart(); return none('The Swift compiler itself gave up on this program. That is a limit of the compiler in this page, not a mistake you can see. Try a simpler form.'); }
        return none(window.__swExplain(r.error, p));
      }
      var args = /\bARGS:[ \t]*([^\n]*)/.exec(p.code);
      return execute(r.program, { tests: !!tests, inputs: opts.inputs || [], source: p.code, args: ['main'].concat(args ? (args[1].match(/"[^"]*"|\S+/g) || []).map(function (a) { return a.replace(/"/g, ''); }) : []) }).then(function (res) {
        window.__swWarnings(r.text, p).slice(0, 5).reverse().forEach(function (w) { res.logs.unshift({ type: 'warn', text: w }); });
        return res;
      });
    }).catch(function (err) {
      return none(err.message === 'OLD' ? 'The Swift compiler needs a recent browser (from about 2023 on). You can still read everything and take the quizzes.'
        : err.message === 'PHONE' ? 'The Swift compiler needs more memory than a phone or tablet gives a web page. Open this lesson on a computer to run code. Reading, labs and quizzes work here.'
          : 'Swift could not run this: ' + err.message + '.');
    });
  }
  window.runCode = runCode;
  window.LANG_ENGINE = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); },
    readsInput: /\breadLine\s*\(/,
    inputLabel: 'Input (what you would type, one line per readLine() call)',
    startingText: STARTING
  };
})();
