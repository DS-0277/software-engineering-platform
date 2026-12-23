/*
 * dtengine.js: how the Dart course prepares, compiles and runs a program.
 *
 *   __dtPrepare(code, tests)      the files to compile: the learner's code, the stand-in libraries, the checks
 *   __dtExplain(error, prepared)  a compiler report with short file names
 *   __dtRun(program, opts)        runs a compiled program on a virtual clock (inside a worker)
 *
 * The compiler is the Dart team's own (see vendor/README.md). It produces JavaScript, so numbers behave as
 * they do for Dart on the web: 3.0 prints as 3.
 *
 * A program may consist of several files: a line "// === name.dart ===" starts the next one.
 */
(function (global) {
  'use strict';
  var SWAPS = {
    'dart:io': '_io.dart', 'dart:isolate': '_isolate.dart', 'package:test/test.dart': '_test.dart', 'package:fake_async/fake_async.dart': '_fake_async.dart',
    'package:http/http.dart': '_http.dart', 'package:http/testing.dart': '_http.dart'
  };
  var NEEDS = { '_test.dart': ['_matchers.dart'] };
  var PUBSPEC = "name: course\nenvironment:\n  sdk: '>=3.13.0-0 <4.0.0'\n";

  function split(code) {
    var parts = [{ name: 'main.dart', lines: [] }], at = 0;
    code.split('\n').forEach(function (l) {
      var m = /^\/\/ === ([\w/.]+\.dart) ===\s*$/.exec(l);
      if (m) { parts.push({ name: m[1], lines: [] }); return; }
      parts[parts.length - 1].lines.push(l); at++;
    });
    if (parts.length > 1 && !parts[0].lines.join('').trim()) parts.shift();
    return parts.map(function (p) { return { name: p.name, text: p.lines.join('\n') }; });
  }
  function __dtPrepare(code, tests) {
    code = String(code).replace(/\r\n?/g, '\n');
    tests = tests || '';
    var files = {}, used = {}, problem = null, parts = split(code);
    function swap(text) {
      return text.replace(/^([ \t]*(?:import|export)[ \t]+)(['"])((?:dart|package):[^'"\n]+)\2/gm, function (all, head, q, uri) {
        if (SWAPS[uri]) { used[SWAPS[uri]] = 1; (NEEDS[SWAPS[uri]] || []).forEach(function (n) { used[n] = 1; }); return head + q + SWAPS[uri] + q; }
        if (/^package:/.test(uri) && !problem) problem = 'This page works offline, so it cannot download ' + uri.replace(/^package:/, '').split('/')[0] + '. In a real project you would add it with: dart pub add ' + uri.replace(/^package:/, '').split('/')[0];
        return all;
      });
    }
    parts.forEach(function (p) { files[p.name] = swap(p.text); });
    var main = parts.filter(function (p) { return /(^|\n)\s*(?:@\w+[^\n]*\n\s*)*(?:Future\s*<\s*void\s*>|FutureOr\s*<\s*void\s*>|Future|void|int|dynamic)?\s*\bmain\s*\(/.test(p.text.replace(/\/\*[\s\S]*?\*\//g, '')); })[0];
    if (!main && !problem) problem = 'Nothing ran, because there is no main function. Add "void main() { ... }".';
    var where = main ? main.name : 'main.dart';
    used['_bridge.dart'] = 1;
    if (tests) {
      var imports = [];
      tests = tests.replace(/^[ \t]*import[ \t]+[^\n]+$/gm, function (l) { imports.push(l.trim()); return ''; });
      files['_checks.dart'] = swap(["import 'dart:async';", "import '_bridge.dart';"].concat(parts.filter(function (p) { return !/^\s*part of\b/m.test(p.text); }).map(function (p) { return "import '" + p.name + "';"; }), imports).join('\n')) +
        '\n' + global.DT_CHECKS + '\nvoid _tests() {\n' + tests + '\n}\n';
    }
    files['_run.dart'] = "import '" + where + "' as user;\nimport 'dart:js_interop';\nimport '_bridge.dart';\n" + (tests ? "import '_checks.dart' as checks;\n" : '') +
      'void main() {\n' + (tests ? '  dtChecks = checks.runChecks.toJS;\n' : '') +
      '  final Function m = user.main;\n  if (m is dynamic Function()) { m(); } else { (m as dynamic Function(List<String>))(<String>[' + (/\bARGS:\s*([^\n]*)/.test(code) ? (/\bARGS:\s*([^\n]*)/.exec(code)[1].match(/"[^"]*"|\S+/g) || []).map(function (a) { return JSON.stringify(a.replace(/"/g, '')).replace(/\$/g, '\\$'); }).join(', ') : '') + ']); }\n}\n';
    Object.keys(used).forEach(function (n) { files[n] = global.DT_LIBS[n]; });
    return { files: files, entry: '_run.dart', pubspec: PUBSPEC, code: code, problem: problem, names: parts.map(function (p) { return p.name; }) };
  }

  function __dtExplain(text, p) {
    text = String(text).replace(/file:\/\/\/workspace\/[^\/\s]+\//g, '').replace(/org-dartlang-app:\/+/g, '');
    // one block per message: "main.dart:3:9: Error: ..."
    var blocks = text.split(/\n(?=[\w/.]+\.dart:\d+:\d+: (?:Error|Warning))/), mine = [], other = [];
    blocks.forEach(function (b) {
      var m = /^([\w/.]+\.dart):\d+:\d+: Error/.exec(b);
      if (!m) return;
      (p.names.indexOf(m[1]) >= 0 ? mine : other).push(b.replace(/\s+$/, ''));
    });
    if (mine.length) return mine.slice(0, 5).join('\n\n') + (mine.length > 5 ? '\n\n… and ' + (mine.length - 5) + ' more. Fix the first one first: the rest often disappear.' : '');
    if (other.length) return 'The checks cannot use your code yet: ' + other[0].split('\n')[0].replace(/^[^ ]+ Error: /, '') + '\nCheck that the names, parameters and types match the instructions exactly.';
    return text;
  }

  /* ------------------------------ runs inside a fresh worker for every program */
  // Time is virtual: a delay moves the clock instead of waiting, so a program that "waits" ten seconds
  // finishes at once and always in the same order.
  function __dtRun(runtime) {
    var MAX_LOGS = 500, MAX_EVENTS = 100000, MAX_VIRTUAL = 26 * 3600000;
    var EXIT = { exit: true }, realNow = Date.now(), clock = 0, seq = 0, queue = [], micro = [], opts = {};
    var logs = [], results = [], partial = { log: '', error: '' }, mainOutput = '', captures = [], events = 0, stopped = null, ended = false;
    function push(type, text) {
      if (logs.length === MAX_LOGS) logs.push({ type: 'warn', text: '… too much output: the rest is hidden.' });
      if (logs.length > MAX_LOGS) return;
      logs.push({ type: type, text: text });
    }
    function write(text, type) {
      text = String(text); type = type || 'log';
      if (type === 'log') { if (captures.length) { captures[captures.length - 1].text += text; return; } mainOutput += text; }
      partial[type] += text;
      var lines = partial[type].split('\n');
      partial[type] = lines.pop();
      lines.forEach(function (l) { push(type, l); });
    }
    function flush() { ['log', 'error'].forEach(function (t) { if (partial[t]) { push(t, partial[t]); partial[t] = ''; } }); }
    function later(fn, ms, every) { var id = ++seq; ms = Math.max(0, +ms || 0); queue.push({ id: id, at: clock + ms, fn: fn, every: every ? Math.max(1, ms) : 0 }); return id; }
    function cancel(id) { queue = queue.filter(function (t) { return t.id !== id; }); }
    function drain() { var n = 0; while (micro.length) { if (++n > 2e6) throw new Error('The microtask queue never became empty, so nothing else could run.'); micro.shift()(); } }
    function step() {
      if (!queue.length) return false;
      var best = 0;
      for (var i = 1; i < queue.length; i++) if (queue[i].at < queue[best].at || (queue[i].at === queue[best].at && queue[i].id < queue[best].id)) best = i;
      var t = queue[best];
      clock = Math.max(clock, t.at);
      if (++events > MAX_EVENTS || clock > MAX_VIRTUAL) { stopped = 'The program was still running after a long time, so it was stopped. Is there a timer or a stream that is never cancelled?'; queue = []; throw EXIT; }
      if (t.every) { t.at = clock + t.every; t.id = t.id; } else queue.splice(best, 1);
      t.fn(); drain();
      return true;
    }
    self.__dt = {
      write: function (s) { write(s); }, writeError: function (s) { write(s, 'error'); },
      readLine: function () { var c = captures[captures.length - 1], from = c && c.input ? c.input : opts.inputs; return from.length ? from.shift() : null; },
      exit: function (code) { if (code) push('warn', 'The program ended with exit code ' + code + '.'); ended = true; throw EXIT; },
      sleep: function (ms) { clock += ms; }, now: function () { return clock; },
      result: function (name, ok, message) { results.push({ name: name, pass: ok, message: message }); },
      output: function () { return mainOutput.replace(/\n$/, ''); }, source: function () { return opts.source; },
      captureStart: function (input) { captures.push({ text: '', input: input ? input.split('\n') : null }); },
      captureEnd: function () { return captures.pop().text.replace(/\n$/, ''); }
    };
    // the parts of a browser page that the module loader looks for
    self.window = self;
    self.document = { head: { appendChild: function () {} }, currentScript: { src: 'dart/' }, getElementsByTagName: function () { return []; }, createElement: function () { return {}; } };
    self.dartPrint = function (s) { write(s + '\n'); };
    self.scheduleImmediate = function (fn) { micro.push(fn); };
    self.setTimeout = function (fn, ms) { return later(fn, ms); };
    self.setInterval = function (fn, ms) { return later(fn, ms, true); };
    self.clearTimeout = self.clearInterval = cancel;
    Date.now = function () { return realNow + Math.floor(clock); };
    self.performance.now = function () { return clock; };
    self.console = { log: function () { write([].map.call(arguments, String).join(' ') + '\n'); }, warn: function (m) { write(m + '\n', 'error'); }, error: function (m) { write(m + '\n', 'error'); }, info: function (m) { write(m + '\n'); }, debug: function () {}, dir: function () {} };
    (0, eval)(runtime.loader);
    // on a phone or computer two errors have another text than on the web; the course shows the usual one
    (0, eval)(runtime.sdk.replace('"Unexpected null value."', '"Null check operator used on a null value"')
      .replace('return objectDescription + ":" + " type \'"', 'return "type \'"').replace('"TypeError: " + message', 'message'));

    function describe(e) {
      if (e === EXIT || ended) return null;
      var m = String(e && e.message !== undefined ? e.message : e);
      if (e instanceof RangeError && /call stack/i.test(m)) m = 'Stack Overflow';
      m = m.replace(/file:\/\/\/workspace\/pad_\w+\//g, '');
      return 'Unhandled exception:\n' + m;
    }
    return function (program, options) {
      opts = options; opts.inputs = (opts.inputs || []).slice();
      var error = null, ran = false;
      try {
        program.modules.forEach(function (m) { (0, eval)(m.code); });
        var log = self.console.log;
        self.console.log = function () {};
        var lib = program.libraryUri;
        try { self.dartDevEmbedder.runMain(lib, {}); } finally { self.console.log = log; }
        drain();
        while (step()) { /* until nothing is left to do */ }
      } catch (e) { error = describe(e); }
      flush();
      if (stopped) push('warn', stopped);
      if (!error && opts.tests && self.__dt.checks) {
        ran = true; queue = []; micro = []; events = 0; stopped = null; captures = []; clock = Math.ceil(clock); MAX_VIRTUAL = clock + 1e9;
        try { self.__dt.checks(); drain(); while (step()) { /* checks */ } } catch (e) { error = 'The checks stopped early: ' + (describe(e) || 'the program ended').replace('Unhandled exception:\n', ''); }
      }
      return { logs: logs, results: results, error: error, ranTests: ran, virtualMs: clock };
    };
  }

  /* ------------------------------ runs inside the compiler's worker */
  function __dtCompiler(assets) {
    function bytes(b64) { var bin = atob(b64), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
    self.fetch = function (input) {
      var name = String(input && input.url || input).split('?')[0].split('/').pop(), data = { 'worker.wasm': 'compiler', 'sdk.tar': 'libraries' }[name];
      if (!data || !assets[data]) return Promise.resolve(new Response('', { status: 404 }));
      var body = new Blob([bytes(assets[data])]).stream().pipeThrough(new DecompressionStream('gzip'));
      assets[data] = null;
      return Promise.resolve(new Response(body, { headers: { 'content-type': name === 'worker.wasm' ? 'application/wasm' : 'application/octet-stream' } }));
    };
    var strip = function (t) { return t.replace(/^export /gm, '').replace(/^import .*worker\.mjs.*$/m, '').replace(/import\.meta\.url/g, '"https://dart.invalid/worker.js"'); };
    var Compiler = (0, eval)('(function () {' + strip(assets.worker.mjs) + '\n' + strip(assets.worker.js) + '\nreturn Worker; })()');
    assets.worker = null;

    function rpc(port, answer) {
      var next = 1, waiting = {};
      port.onmessage = function (e) {
        if (!e.data || typeof e.data.payload !== 'string') return;
        var m = JSON.parse(e.data.payload);
        if (m.method) { if (m.id !== undefined) port.postMessage({ payload: JSON.stringify({ jsonrpc: '2.0', id: m.id, result: (answer && answer(m.method, m.params)) || {} }) }); return; }
        var w = waiting[m.id]; if (!w) return;
        delete waiting[m.id];
        if (m.error) w[1](new Error(m.error.message)); else w[0](m.result);
      };
      port.start();
      return function (method, params, transfer) {
        return new Promise(function (ok, no) { var id = next++; waiting[id] = [ok, no]; var msg = { payload: JSON.stringify({ jsonrpc: '2.0', id: id, method: method, params: params }) }; if (transfer) msg.port = transfer; port.postMessage(msg, transfer ? [transfer] : []); });
      };
    }
    var ask, space, written = {}, captured;
    function sandbox() {
      var c = new MessageChannel();
      rpc(c.port1, function (method, p) {
        if (method === 'loadModule') captured.modules.push({ name: p.moduleName, code: p.code });
        else if (method === 'run') { captured.libraryUri = p.libraryUri; return { status: 'running' }; }
        return /Generation|hotRe/.test(method) ? { generation: 0 } : {};
      });
      return ask('workspace/connectSandbox', { workspaceId: space }, c.port2).then(function (r) { return r.sandboxId; });
    }
    function put(name, text) { if (written[name] === text) return Promise.resolve(); written[name] = text; return ask('workspace/writeFileFromText', { workspaceId: space, uri: name, text: text }); }
    return {
      start: function (pubspec) {
        return Compiler.create({}).then(function (w) {
          var c = new MessageChannel(); w.session(c.port2); ask = rpc(c.port1);
          return ask('createWorkspace', {});
        }).then(function (r) { space = r.workspaceId; return put('pubspec.yaml', pubspec); })
          .then(function () { return ask('workspace/pub', { workspaceId: space, uri: '.', command: 'get', args: [] }); });
      },
      compile: function (files, entry) {
        captured = { modules: [], libraryUri: null };
        return Object.keys(files).reduce(function (p, n) { return p.then(function () { return put(n, files[n]); }); }, Promise.resolve())
          .then(sandbox).then(function (id) {
            var close = function () { ask('workspace/sandbox/close', { workspaceId: space, sandboxId: id }).catch(function () {}); };
            return ask('workspace/sandbox/run', { workspaceId: space, sandboxId: id, path: entry, mode: 'console' })
              .then(function (r) { close(); return { modules: captured.modules, libraryUri: captured.libraryUri, log: r.log || '' }; }, function (e) { close(); return { error: e.message }; });
          });
      }
    };
  }
  global.__dtPrepare = __dtPrepare; global.__dtExplain = __dtExplain; global.__dtRun = __dtRun; global.__dtCompiler = __dtCompiler;
})(typeof window !== 'undefined' ? window : globalThis);
