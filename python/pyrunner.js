/*
 * pyrunner.js: runs the learner's Python code in the browser, offline.
 *
 * Python is real CPython 3.13 (Pyodide, compiled to WebAssembly). It runs in a
 * Web Worker so a loop that never ends can be stopped. Browsers will not let a
 * page opened from a folder (file://) fetch .wasm or .zip files, so Pyodide is
 * packed into ordinary .js files (python/vendor/pyodide/, made by
 * tools/build-pyodide.js). This file loads them, hands them to the worker, and
 * answers the worker's requests for them from memory.
 *
 * window.runCode(code, tests, opts) -> Promise<{ logs, results, error, ranTests }>
 *   opts.inputs: lines for input()      opts.files: { name: text } put in the folder
 * The same shape as the JavaScript course's runner, so app.js works unchanged.
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var PARTS = [
    ['pyodide.js', 'py-loader.js'],
    ['pyodide.asm.js', 'py-asm.js'],
    ['pyodide-lock.json', 'py-lock.js'],
    ['pyodide.asm.wasm', 'py-wasm.js'],
    ['python_stdlib.zip', 'py-stdlib.js']
  ];
  var TIME_LIMIT = 5000;

  var filesPromise = null;   // name -> string | Uint8Array
  var worker = null, workerReady = null, ready = false;
  var pending = {}, nextId = 1;
  var listeners = [];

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

  function decode(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function loadFiles() {
    if (filesPromise) return filesPromise;
    window.PY_ASSETS = window.PY_ASSETS || {};
    filesPromise = Promise.all(PARTS.map(function (p) {
      return window.PY_ASSETS[p[0]] ? null : loadScript(BASE + 'vendor/pyodide/' + p[1]);
    })).then(function () {
      var files = {};
      PARTS.forEach(function (p) {
        var a = window.PY_ASSETS[p[0]];
        files[p[0]] = a.kind === 'base64' ? decode(a.data) : a.data;
        delete window.PY_ASSETS[p[0]];   // free the big strings
      });
      return files;
    });
    filesPromise.catch(function () { filesPromise = null; });
    return filesPromise;
  }

  /* ---- everything below this function runs inside the worker ---- */
  function workerMain() {
    var sandbox = null, SAFE_CALLS = 1200;
    self.onmessage = function (e) {
      var m = e.data;
      if (m.type === 'init') {
        init(m).then(function () { self.postMessage({ type: 'ready' }); },
          function (err) { self.postMessage({ type: 'fatal', error: String(err && err.message || err) }); });
      } else if (m.type === 'run') {
        var out;
        try {
          out = JSON.parse(sandbox(m.code, m.tests || '', JSON.stringify(m.inputs || []), JSON.stringify(m.files || {})));
        } catch (err) {
          out = { logs: [], results: [], ranTests: false, error: 'Python stopped unexpectedly: ' + (err && err.message || err) };
        }
        self.postMessage({ type: 'result', id: m.id, result: out });
      }
    };
    // CPython frees long chains of objects (a linked list with thousands of nodes) step by step only after
    // 10,000 nested calls, but a browser's stack is full long before that. Python keeps the calls that are
    // left in a number right behind its recursion limit; a smaller number there makes it switch in time.
    function guardStack(py) {
      var MARK = 98765, limit = py.runPython('import sys; _l = sys.getrecursionlimit(); sys.setrecursionlimit(' + MARK + '); _l');
      var h = py._module.HEAP32, found = [];
      for (var i = h.indexOf(MARK); i >= 0; i = h.indexOf(MARK, i + 1)) {
        if (h[i - 1] > MARK - 100 && h[i - 1] <= MARK && h[i + 1] > SAFE_CALLS && h[i + 1] <= 20000) found.push(i + 1);
      }
      if (found.length === 1) h[found[0]] = SAFE_CALLS;
      py.runPython('sys.setrecursionlimit(' + limit + '); del _l, sys');
      return found;
    }
    function init(m) {
      var files = m.files, urls = {};
      function nameOf(u) { return String(u).split('?')[0].split('/').pop(); }
      function blobUrl(n) {
        if (!urls[n]) urls[n] = URL.createObjectURL(new Blob([files[n]], { type: 'text/javascript' }));
        return urls[n];
      }
      var realImport = self.importScripts.bind(self);
      self.importScripts = function () {
        var args = Array.prototype.map.call(arguments, function (u) {
          var n = nameOf(u);
          return typeof files[n] === 'string' ? blobUrl(n) : u;
        });
        return realImport.apply(self, args);
      };
      var realFetch = self.fetch ? self.fetch.bind(self) : null;
      self.fetch = function (u, o) {
        var n = nameOf(u && u.url ? u.url : u);
        if (files[n] != null) {
          var type = /\.wasm$/.test(n) ? 'application/wasm' : /\.json$/.test(n) ? 'application/json' : 'application/octet-stream';
          return Promise.resolve(new Response(files[n], { status: 200, headers: { 'Content-Type': type } }));
        }
        return realFetch ? realFetch(u, o) : Promise.reject(new TypeError('Failed to fetch'));
      };
      realImport(blobUrl('pyodide.js'));
      return self.loadPyodide({ indexURL: 'https://pyodide.local/', stdout: function () {}, stderr: function () {} })
        .then(function (py) {
          guardStack(py);
          py.runPython(m.sandbox);
          sandbox = py.globals.get('_sandbox_run');
        });
    }
  }

  function startWorker() {
    if (workerReady) return workerReady;
    ready = false;
    status('loading');
    workerReady = loadFiles().then(function (files) {
      return new Promise(function (resolve, reject) {
        var src = '(' + workerMain.toString() + ')();';
        var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        var w = new Worker(url);
        w.onmessage = function (e) {
          var m = e.data;
          if (m.type === 'ready') { worker = w; ready = true; status('ready'); resolve(w); }
          else if (m.type === 'fatal') { reject(new Error(m.error)); }
          else if (m.type === 'result' && pending[m.id]) { var broken = /^Python stopped unexpectedly/.test(m.result.error || ''); pending[m.id](m.result); if (broken) restart(); }   // a crashed Python cannot run anything more
        };
        w.onerror = function (e) { reject(new Error(e.message || 'the Python worker failed to start')); };
        w.postMessage({ type: 'init', files: files, sandbox: window.PY_SANDBOX });
      });
    });
    workerReady.catch(function () { workerReady = null; status('failed'); });
    return workerReady;
  }

  function restart() {
    try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
    worker = null;
    workerReady = null;
    ready = false;
    Object.keys(pending).forEach(function (id) { delete pending[id]; });
    startWorker();
  }

  function runCode(code, tests, opts) {
    opts = opts || {};
    return startWorker().then(function (w) {
      return new Promise(function (resolve) {
        var id = nextId++;
        var timer = setTimeout(function () {
          delete pending[id];
          restart();
          resolve({
            logs: [], results: [], ranTests: false, timedOut: true,
            error: 'Your code ran for more than ' + (TIME_LIMIT / 1000) + ' seconds, so it was stopped. Do you have a loop that never ends?'
          });
        }, TIME_LIMIT);
        pending[id] = function (res) { clearTimeout(timer); delete pending[id]; resolve(res); };
        w.postMessage({ type: 'run', id: id, code: code, tests: tests || '', inputs: opts.inputs || [], files: opts.files || {} });
      });
    }, function (err) {
      return { logs: [], results: [], ranTests: false, error: 'Python could not start: ' + err.message + '. Try reloading the page.' };
    });
  }

  window.runCode = runCode;
  window.PY = {
    isReady: function () { return ready; },
    preload: startWorker,
    onStatus: function (fn) { listeners.push(fn); }
  };
})();
