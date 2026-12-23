/*
 * flengine.js: runs real Flutter apps inside the Flutter chapter's pages, without a server or internet.
 *
 *   FLUTTER.phone(host, opts) -> { run(code), reload(code), check(code, tests), stop(), busy() }
 *       run      compiles the program and starts it on the phone from the beginning
 *       reload   hot reload: swaps the changed code into the running app and keeps its state
 *       check    runs the program, then the exercise's checks on the running app
 *       Each resolves to { logs, results, error, ranTests }, like the other courses' runners.
 *   FLUTTER.supported()          can this browser run it?
 *   FLUTTER.preload()            start loading the compiler
 *   FLUTTER.onStatus(fn)         progress texts while the files load
 *
 * How it works: the compiler (vendor/, packed by tools/build-flutter.js) runs in a Web Worker. The app runs in
 * a sandboxed frame without access to this page. One frame is alive at a time, because each holds all of Flutter.
 *
 * A program may consist of several files: a line "// === name.dart ===" starts the next one.
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = here.replace(/[^\/]*$/, '');
  var START_LIMIT = 120000, COMPILE_LIMIT = 90000, CHECK_LIMIT = 45000;
  var FAKE = 'https://flutter.course.invalid/';
  var PUBSPEC = ['name: course', 'environment:', '  sdk: ^3.11.0', 'dependencies:', '  flutter:', '    sdk: flutter', '  flutter_test:', '    sdk: flutter',
    '  material_ui: any', '  cupertino_ui: any', '  flutter_riverpod: any', '  flutter_bloc: any', '  provider: any', '  go_router: any', '  http: any', '  intl: any', ''].join('\n');
  var KNOWN = /^(flutter|flutter_test|material_ui|cupertino_ui|flutter_riverpod|riverpod|flutter_bloc|bloc|provider|go_router|http|intl|collection|meta|characters|vector_math|course|shared_preferences)$/;
  var F = window.FLUTTER = window.FLUTTER || {};
  var listeners = [], text = '';
  function status(t) { text = t; listeners.forEach(function (fn) { try { fn(t); } catch (e) { /* ignore */ } }); }
  F.onStatus = function (fn) { listeners.push(fn); if (text) fn(text); };

  F.supported = function () {
    try {
      return typeof DecompressionStream === 'function' && typeof WebAssembly === 'object' && !!(window.Intl && Intl.v8BreakIterator && Intl.Segmenter) &&
        WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0])) &&
        !WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 2, 23, 1, 14, 119, 97, 115, 109, 58, 106, 115, 45, 115, 116, 114, 105, 110, 103, 4, 99, 97, 115, 116, 0, 0]), { builtins: ['js-string'] });
    } catch (e) { return false; }
  };
  var OLD = 'Running Flutter needs a recent version of Chrome or Edge on a computer. In this browser you can read the code, see what it does in the text, and take the quizzes.';

  /* ------------------------------------------------------------- the files */
  function asset(name) {
    var A = window.FL_ASSETS = window.FL_ASSETS || {};
    return new Promise(function (resolve, reject) {
      if (A[name]) return resolve();
      var s = document.createElement('script');
      s.src = BASE + 'vendor/fl-' + name + '.js';
      s.onload = function () { s.remove(); resolve(); };
      s.onerror = function () { reject(new Error('could not load the file fl-' + name + '.js')); };
      document.head.appendChild(s);
    }).then(function () { var v = A[name]; delete A[name]; return v; });
  }
  function bytes(b64) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b64);
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function gz(b64) { return new Blob([bytes(b64)]); }
  var frameFiles = null;   // what a frame needs, still compressed
  function loadFrameFiles() {
    if (!frameFiles) {
      frameFiles = Promise.all([asset('runtime'), asset('framework'), asset('canvas')]).then(function (a) {
        var files = {}; Object.keys(a[2].files).forEach(function (n) { files[n] = gz(a[2].files[n]); });
        return { sandbox: a[0].sandbox, loader: gz(a[0].loader), sdk: gz(a[0].sdk), framework: gz(a[1]), canvasJs: a[2].js, canvasWasm: gz(a[2].wasm), files: files };
      });
      frameFiles.catch(function () { frameFiles = null; });
    }
    return frameFiles;
  }

  /* -------------------------------------------------- messages to the compiler */
  function rpc(port, notify) {
    var next = 1, waiting = {};
    port.onmessage = function (e) {
      if (!e.data || typeof e.data.payload !== 'string') return;
      var m = JSON.parse(e.data.payload);
      if (m.method) { if (notify) notify(m.method, m.params); return; }
      var w = waiting[m.id]; if (!w) return;
      delete waiting[m.id];
      if (m.error) w[1](Object.assign(new Error(m.error.message), { code: m.error.code })); else w[0](m.result);
    };
    port.start();
    return function (method, params, transfer) {
      return new Promise(function (ok, no) {
        var id = next++; waiting[id] = [ok, no];
        var msg = { payload: JSON.stringify({ jsonrpc: '2.0', id: id, method: method, params: params }) };
        if (transfer) msg.port = transfer;
        port.postMessage(msg, transfer ? [transfer] : []);
      });
    };
  }
  function limit(p, ms, what) {
    return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error(what)); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); });
  }

  // runs inside the compiler's worker
  function boot(js) {
    self.onmessage = function (e) {
      var a = e.data;
      self.fetch = function (input) {
        var name = String(input && input.url || input).split('?')[0].split('/').pop(), blob = { 'worker.wasm': a.compiler, 'sdk.tar': a.libraries }[name];
        if (!blob) return Promise.resolve(new Response('', { status: 404 }));
        return Promise.resolve(new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': name === 'worker.wasm' ? 'application/wasm' : 'application/octet-stream' } }));
      };
      var W = (0, eval)('(function () {' + js.replace(/^export /gm, '').replace(/import\.meta\.url/g, '"https://dart.invalid/worker.js"') + '\nreturn Worker; })()');
      W.create({}).then(function (w) { w.session(a.port); self.postMessage('ready'); }, function (err) { self.postMessage('failed: ' + (err && err.message || err)); });
    };
  }

  var compiler = null;   // promise of { ask, space }
  var live = null;       // the phone whose app is running
  var written = {};
  function startCompiler() {
    if (compiler) return compiler;
    if (!F.supported()) return Promise.reject(new Error('OLD'));
    status('Loading Flutter… this happens once per visit (about 40 MB).');
    var worker;
    compiler = Promise.all([asset('worker'), asset('compiler'), asset('libraries'), loadFrameFiles()]).then(function (a) {
      status('Starting the compiler…');
      F.version = a[0].version;
      worker = new Worker(URL.createObjectURL(new Blob(['(' + boot.toString() + ')(' + JSON.stringify(a[0].js) + ');'], { type: 'text/javascript' })));
      var c = new MessageChannel();
      return new Promise(function (ok, no) {
        worker.onmessage = function (e) { if (e.data === 'ready') ok(); else no(new Error(String(e.data))); };
        worker.onerror = function (e) { no(new Error(e.message || 'the compiler could not start')); };
        worker.postMessage({ compiler: gz(a[1]), libraries: gz(a[2]), port: c.port2 }, [c.port2]);
      }).then(function () {
        var ask = rpc(c.port1, function (method, p) { if (method === 'workspace/sandbox/console' && live && p.sandboxId === live.sandboxId) live.hear(p.level, p.message); });
        return ask('createWorkspace', {}).then(function (r) { return { ask: ask, space: r.workspaceId }; });
      });
    }).then(function (c) {
      return c.ask('workspace/writeFileFromText', { workspaceId: c.space, path: 'pubspec.yaml', text: PUBSPEC })
        .then(function () { return c.ask('workspace/pub', { workspaceId: c.space, path: '.', command: 'get', args: ['--offline'] }); })
        .then(function () { status('ready'); return c; });
    });
    compiler = limit(compiler, START_LIMIT, 'starting took more than two minutes');
    compiler.catch(function () { compiler = null; if (worker) worker.terminate(); status('failed'); });
    return compiler;
  }
  F.preload = startCompiler;

  /* ------------------------------------------------------------- the program */
  function split(code) {
    var parts = [{ name: 'main.dart', lines: [] }];
    code.split('\n').forEach(function (l) {
      var m = /^\/\/ === ([\w/.]+\.dart) ===\s*$/.exec(l);
      if (m) parts.push({ name: m[1], lines: [] }); else parts[parts.length - 1].lines.push(l);
    });
    if (parts.length > 1 && !parts[0].lines.join('').trim()) parts.shift();
    return parts.map(function (p) { return { name: p.name, text: p.lines.join('\n') }; });
  }
  function prepare(code, tests) {
    code = String(code).replace(/\r\n?/g, '\n');
    var parts = split(code), files = {}, problem = null;
    parts.forEach(function (p) {
      p.text.replace(/^[ \t]*(?:import|export)[ \t]+['"]package:([\w]+)\/([^'"\n]+)['"]/gm, function (all, pkg) {
        if (!KNOWN.test(pkg) && !problem) problem = 'This page works offline, so it cannot download the package "' + pkg + '". In a real project you would add it with: flutter pub add ' + pkg;
        return all;
      });
      if (/^[ \t]*import[ \t]+['"]dart:(io|ffi|isolate|html)['"]/m.test(p.text) && !problem) problem = 'The phone on this page is a browser, and dart:' + /dart:(io|ffi|isolate|html)/.exec(p.text)[1] + ' does not work in a browser.';
      // a package that needs the device is replaced by a stand-in; flutter_test runs its tests on the phone
      files['lib/' + p.name] = p.text.replace(/package:shared_preferences\/shared_preferences\.dart/g, '/_prefs.dart').replace(/(['"])\/_prefs\.dart\1/g, '$1package:course/_prefs.dart$1')
        .replace(/package:flutter_test\/flutter_test\.dart/g, 'package:course/_test.dart');
    });
    var main = parts.filter(function (p) { return /(^|\n)\s*(?:Future\s*<\s*void\s*>|Future|void)?\s*\bmain\s*\(/.test(p.text.replace(/\/\*[\s\S]*?\*\//g, '')); })[0];
    if (!main && !problem) problem = 'Nothing ran, because there is no main function. Add: void main() => runApp(const MyApp());';
    var where = main ? main.name : 'main.dart', imports = [], head = '';
    tests = String(tests || '').replace(/^[ \t]*import[ \t]+[^\n]+$/gm, function (l) { imports.push(l.trim().replace('package:shared_preferences/shared_preferences.dart', 'package:course/_prefs.dart')); return ''; });
    // helper classes of the checks, such as fakes, move out of the function around the checks
    var classes = [];
    tests = tests.replace(/^class [^\n]*\}[ \t]*$|^class [\s\S]*?^\}[ \t]*$/gm, function (c) { classes.push(c); return ''; });
    if (tests.trim()) {
      head = "import 'package:flutter/widgets.dart';\nimport 'package:material_ui/material_ui.dart';\nimport 'package:course/_test.dart' hide test, testWidgets, group, setUp, tearDown;\n" +
        parts.filter(function (p) { return !/^\s*part of\b/m.test(p.text); }).map(function (p) { return "import 'package:course/" + p.name + "';\n"; }).join('') + imports.join('\n');
      files['lib/_checks.dart'] = head + "\nconst source = r'''\n" + code.replace(/'''/g, '"""') + "\n''';\nvoid checks() {\n" + tests + '\n}\n' + classes.join('\n');
    }
    files['lib/_test.dart'] = window.FL_LIBS.test;
    files['lib/_prefs.dart'] = window.FL_LIBS.prefs;
    // files whose names end in _test.dart have a main of their own, as in a real project; it only registers the tests
    var suites = parts.filter(function (p) { return p !== main && /_test\.dart$/.test(p.name) && /^\s*(?:void\s+)?main\s*\(/m.test(p.text); });
    files['lib/_run.dart'] = suites.map(function (p, i) { return "import 'package:course/" + p.name + "' as s" + i + ";\n"; }).join('') +
      "import 'package:course/" + where + "' as user;\nimport 'package:course/_test.dart' as t;\n" + (tests.trim() ? "import 'package:course/_checks.dart' as c;\n" : '') +
      'dynamic start() { final dynamic r = (user.main as dynamic)(); ' + suites.map(function (p, i) { return 's' + i + '.main(); '; }).join('') + 'return r; }\nvoid main() => t.courseMain(' + (suites.length ? 'start' : 'user.main') + ', ' + (tests.trim() ? 'c.checks' : 'null') + ', ' + (/\btestWidgets\s*\(|^\s*test\s*\(/m.test(code) ? 'true' : 'false') + ');\n';
    return { files: files, problem: problem, names: parts.map(function (p) { return p.name; }) };
  }
  F.prepare = prepare;
  function explain(message, p) {
    var t = String(message).replace(/(?:file:\/\/)?\/workspace\/[^\/\s]+\/lib\//g, '').replace(/package:course\//g, '').replace(/org-dartlang-app:\/+(?:lib\/)?/g, '').replace(/^lib\//gm, '');
    var blocks = t.split(/\n(?=[\w/.]+\.dart:\d+:\d+: (?:Error|Warning))/), mine = [], other = [];
    blocks.forEach(function (b) {
      var m = /(?:^|\n)([\w/.]+\.dart):\d+:\d+: Error/.exec(b);
      if (!m) return;
      (p.names.indexOf(m[1]) >= 0 ? mine : other).push(b.slice(b.indexOf(m[1])).replace(/\s+$/, ''));
    });
    if (mine.length) return mine.slice(0, 4).join('\n\n') + (mine.length > 4 ? '\n\n… and ' + (mine.length - 4) + ' more. Fix the first one first: the rest often disappear.' : '');
    if (other.length) return 'The checks cannot use your code yet: ' + other[0].split('\n')[0].replace(/^[^ ]+ Error: /, '') + '\nCheck that the class names and parameters match the instructions exactly.';
    return t;
  }
  function none(error) { return { logs: [], results: [], error: error, ranTests: false }; }

  /* --------------------------------------------------------------- the frame */
  // runs inside the sandboxed frame
  function frameBoot(FAKE) {
    window.addEventListener('message', function start(e) {
      if (!e.data || !e.data.flutterFiles) return;
      window.removeEventListener('message', start);
      var a = e.data.flutterFiles, realFetch = window.fetch.bind(window);
      var text = function (blob) { return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob(); };
      var script = function (blob) {
        return new Promise(function (ok, no) {
          var s = document.createElement('script'), url = URL.createObjectURL(blob);
          s.src = url; s.onload = function () { URL.revokeObjectURL(url); ok(); }; s.onerror = function () { no(new Error('a part of Flutter did not start')); };
          document.head.appendChild(s);
        });
      };
      var manifest = JSON.stringify([
        { family: 'Roboto', fonts: [{ asset: 'fonts/Roboto-Regular.ttf' }, { asset: 'fonts/Roboto-Medium.ttf', weight: 500 }, { asset: 'fonts/Roboto-Bold.ttf', weight: 700 }] },
        { family: 'MaterialIcons', fonts: [{ asset: 'fonts/MaterialIcons-Regular.otf' }] },
        { family: 'packages/cupertino_icons/CupertinoIcons', fonts: [{ asset: 'packages/cupertino_icons/assets/CupertinoIcons.ttf' }] }
      ]);
      window.fetch = function (input, init) {
        var url = String(input && input.url || input);
        if (url.indexOf('blob:') === 0 || url.indexOf('data:') === 0) return realFetch(input, init);
        var name = url.indexOf(FAKE) === 0 ? decodeURIComponent(url.slice(FAKE.length).split('?')[0]).replace(/^assets\//, '') : '';
        if (name === 'FontManifest.json') return Promise.resolve(new Response(manifest));
        if (a.files[name]) return Promise.resolve(new Response(a.files[name].stream().pipeThrough(new DecompressionStream('gzip'))));
        return Promise.resolve(new Response('', { status: 404 }));   // no internet inside the course's phone
      };
      // CanvasKit, Flutter's drawing library, is loaded here because the frame has no web address to load it from
      window.flutterCanvasKitLoaded = import(URL.createObjectURL(new Blob([a.canvasJs], { type: 'text/javascript' }))).then(function (m) {
        return m.default({ instantiateWasm: function (imports, done) {
          WebAssembly.instantiateStreaming(new Response(a.canvasWasm.stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': 'application/wasm' } }), imports).then(function (r) { done(r.instance, r.module); });
          return {};
        } });
      }).then(function (ck) { window.flutterCanvasKit = ck; return ck; });
      window.flutterCanvasKitLoaded.then(function () { return Promise.all([a.loader, a.sdk, a.framework].map(text)); }).then(function (parts) {
        return parts.reduce(function (p, b) { return p.then(function () { return script(b); }); }, Promise.resolve());
      }).then(function () {
        var src = a.sandbox.replace(/\.\/canvaskit\//g, FAKE + 'canvaskit/').replace("new URL('./', scriptUrl).href", JSON.stringify(FAKE))
          .replace(/new URL\('([^']+)', scriptUrl\)\.href/g, "'$1'").replace(/self\.\$dartpadSandboxScripts = \[\s*'\.\/sandbox_runtime\.js',\s*'\.\/dart_sdk\.js',\s*'\.\/flutter_web\.js',\s*\];/, 'self.$dartpadSandboxScripts = [];');
        return script(new Blob([src]));
      }).catch(function (err) { parent.postMessage({ action: 'error', message: String(err && err.message || err) }, '*'); });
    });
    parent.postMessage({ action: 'frame-up' }, '*');
  }
  function openFrame(host) {
    return loadFrameFiles().then(function (files) {
      return limit(new Promise(function (ok, no) {
        var frame = document.createElement('iframe');
        frame.setAttribute('sandbox', 'allow-scripts');
        frame.setAttribute('title', 'The app, running on the phone');
        frame.className = 'fl-frame';
        frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#f3eadb}</style><script>(' + frameBoot.toString() + ')(' + JSON.stringify(FAKE) + ')<\/script></head><body></body></html>';
        function hear(e) {
          if (e.source !== frame.contentWindow || !e.data) return;
          if (e.data.action === 'frame-up') frame.contentWindow.postMessage({ flutterFiles: files }, '*');
          else if (e.data.action === 'connect') { window.removeEventListener('message', hear); ok({ el: frame, port: e.data.port }); }
          else if (e.data.action === 'error') { window.removeEventListener('message', hear); no(new Error(e.data.message)); }
        }
        window.addEventListener('message', hear);
        host.appendChild(frame);
      }), START_LIMIT, 'the phone took too long to start');
    });
  }

  /* --------------------------------------------------------------- the phone */
  var chain = Promise.resolve();   // one job at a time: the compiler has a single work folder
  F.phone = function (host, opts) {
    opts = opts || {};
    var frame = null, running = false, logs = [], results = [], done = null, busy = false;
    var self = {
      sandboxId: null,
      hear: function (level, message) {
        message = String(message);
        var m = /^@@(\w+) ([\s\S]*)$/.exec(message);
        if (m) {
          if (m[1] === 'result') results.push(JSON.parse(m[2]));
          else if (m[1] === 'done' && done) done();
          else if (m[1] === 'first' && opts.onFirstFrame) opts.onFirstFrame();
          return;
        }
        if (level === 'debug' || /^(Starting application from main|Hot restarting application|Performing hot reload|Injecting <script>|Permissions policy|Failed to load font|Transient error|Font Noto|Could not find a set of Noto|Flutter Web engine failed)/.test(message)) return;
        message = message.replace(/(?:file:\/\/)?\/workspace\/[^\/\s]+\/lib\//g, '').replace(/package:course\//g, '');
        // a framework error is long: keep the part that helps
        if (/EXCEPTION CAUGHT BY/.test(message)) message = message.split('\n').filter(function (l) { return !/^(◢|═{6,}$)/.test(l); }).join('\n').split(/\nWhen the exception was thrown, this was the stack/)[0].replace(/\nThe overflowing RenderFlex has an orientation[\s\S]*$/, '').trim();
        var entry = { type: level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log', text: message };
        if (logs.length < 200) logs.push(entry);
        if (opts.onLog) opts.onLog(entry);
      },
      busy: function () { return busy; },
      running: function () { return running; },
      stop: function () {
        if (self.sandboxId != null && compiler) { var id = self.sandboxId; compiler.then(function (c) { c.ask('workspace/sandbox/close', { workspaceId: c.space, sandboxId: id }).catch(function () {}); }); }
        if (frame) frame.el.remove();
        frame = null; self.sandboxId = null; running = false;
        if (live === self) live = null;
        if (opts.onStop) opts.onStop();
      }
    };
    function put(c, files) {
      return Object.keys(files).reduce(function (p, n) {
        return p.then(function () { if (written[n] === files[n]) return; written[n] = files[n]; return c.ask('workspace/writeFileFromText', { workspaceId: c.space, path: n, text: files[n] }); });
      }, Promise.resolve());
    }
    function job(kind, code, tests) {
      var p = prepare(code, tests);
      if (p.problem) return Promise.resolve(none(p.problem));
      if (!F.supported()) return Promise.resolve(none(OLD));
      busy = true;
      var work = chain.then(startCompiler).then(function (c) {
        logs = []; results = [];
        // another exercise's app is closed first: every phone holds all of Flutter in memory
        if (live && live !== self) live.stop();
        // checks always start on a fresh phone, so nothing is left over from an earlier run
        if (kind === 'check' && frame) self.stop();
        return put(c, p.files).then(function () {
          if (frame) return;
          status('Switching the phone on…');
          return openFrame(host).then(function (f) {
            frame = f; live = self;
            return c.ask('workspace/connectSandbox', { workspaceId: c.space }, f.port).then(function (r) { self.sandboxId = r.sandboxId; });
          });
        }).then(function () {
          status('Compiling your app…');
          var ended = new Promise(function (ok) { done = ok; });
          var ids = { workspaceId: c.space, sandboxId: self.sandboxId };
          var ask = !running ? c.ask('workspace/sandbox/run', Object.assign({ path: 'lib/_run.dart', mode: 'flutter' }, ids)) : kind === 'reload' ? c.ask('workspace/sandbox/hotReload', ids) : c.ask('workspace/sandbox/hotRestart', ids);
          return limit(ask, COMPILE_LIMIT, 'compiling took too long').then(function () {
            running = true; status('ready');
            if (opts.onStart) opts.onStart(kind);
            if (kind !== 'check') return new Promise(function (ok) { setTimeout(ok, 350); });
            return limit(ended, CHECK_LIMIT, 'the checks did not finish. Is something still loading or animating?');
          });
        });
      }).then(function () { return { logs: logs.slice(), results: results.slice(), error: null, ranTests: kind === 'check' }; }, function (err) {
        status('ready');
        var m = String(err && err.message || err);
        if (m === 'OLD') return none(OLD);
        if (/\.dart:\d+:\d+: Error/.test(m)) return Object.assign(none(explain(m, p)), { compile: true });
        if (/hot ?reload/i.test(m) && kind === 'reload') return none('This change is too big for a hot reload. Press Run to restart the app.\n' + explain(m, p));
        return Object.assign(none('Flutter could not run this: ' + explain(m, p)), { logs: logs.slice(), results: results.slice() });
      });
      chain = work.then(function () { busy = false; }, function () { busy = false; });
      return work;
    }
    self.run = function (code) { return job('run', code); };
    self.reload = function (code) { return job(running ? 'reload' : 'run', code); };
    self.check = function (code, tests) { return job('check', code, tests); };
    return self;
  };
})();
