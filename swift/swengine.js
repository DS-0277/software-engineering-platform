/*
 * swengine.js: how the Swift course prepares, compiles and runs a program.
 *
 *   __swPrepare(code, tests)      the files to compile: the learner's code, and the checks after it
 *   __swExplain(text, prepared)   a compiler report with short file names and only what matters
 *   __swCompiler(WASI, assets)    compiles and links, all in memory (inside the compiler's worker)
 *   __swRun(module, opts)         runs a compiled program on a virtual clock (inside a fresh worker)
 *
 * The compiler is Swift's own, built for WebAssembly (see vendor/README.md). A program may consist of
 * several files: a line "// === Name.swift ===" starts the next one.
 *
 * The compiler has no plugins, so `import Testing` works through a small stand-in: @Test functions are
 * found here and called by name, #expect(...) becomes an ordinary function call. See testing() below.
 */
(function (global) {
  'use strict';

  function split(code) {
    var parts = [{ name: 'main.swift', lines: [] }];
    code.split('\n').forEach(function (l) {
      var m = /^\/\/ === ([\w/+]+\.swift) ===\s*$/.exec(l);
      if (m) { parts.push({ name: m[1], lines: [] }); return; }
      parts[parts.length - 1].lines.push(l);
    });
    if (parts.length > 1 && !parts[0].lines.join('').trim()) parts.shift();
    return parts.map(function (p) { return { name: p.name, text: p.lines.join('\n') }; });
  }

  // the text without comments and strings, every character still in its place
  function blank(text) {
    return text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); });
  }
  function closing(text, at) {                       // index of the bracket that closes the one at `at`
    var open = text[at], close = { '(': ')', '{': '}', '[': ']' }[open], n = 0;
    for (var i = at; i < text.length; i++) { if (text[i] === open) n++; else if (text[i] === close && !--n) return i; }
    return -1;
  }
  function quote(s) { return JSON.stringify(s.replace(/\s+/g, ' ')).replace(/\\u00/g, '\\u{00').replace(/\\\(/g, '\\\\('); }

  // "a == b, comment" as the arguments of the __expect that shows both values, or null
  function comparison(text) {
    var bare = blank(text), depth = 0, op = null, comma = -1;
    for (var i = 0; i < bare.length; i++) {
      var c = bare[i];
      if ('([{'.indexOf(c) >= 0) depth++; else if (')]}'.indexOf(c) >= 0) depth--;
      if (depth) continue;
      if (c === ',') { comma = i; break; }
      var m = /^\s(==|!=|<=|>=|<|>)\s/.exec(bare.slice(i, i + 4));
      if (m) { if (op) return null; op = { at: i, sign: m[1] }; i += m[1].length; }
      else if (/^\s(&&|\|\||\?|is|as[?!]?)\s/.test(bare.slice(i, i + 5))) return null;
    }
    if (!op) return null;
    var end = comma < 0 ? text.length : comma, a = text.slice(0, op.at).trim(), b = text.slice(op.at + op.sign.length + 2, end).trim();
    if (/^(try|await|!)/.test(b)) return null;
    var clean = function (x) { return quote(x.replace(/^(try[?!]?|await)\s+/, '').replace(/^await\s+/, '')); };
    return a + ', ' + b + ', { $0 ' + op.sign + ' $1 }' + (comma < 0 ? '' : ', ' + text.slice(comma + 1).trim()) + ', parts: (' + clean(a) + ', "' + op.sign + '", ' + clean(b) + ')';
  }

  /* Swift Testing without macros: rewrites one file and returns the calls that run its tests */
  function testing(text) {
    var calls = [], bare = blank(text), out = text, m, edits = [];
    // #expect(...) and #require(...)
    var re = /#(expect|require)\s*\(/g;
    while ((m = re.exec(bare))) {
      var from = m.index + m[0].length - 1, to = closing(bare, from), inner = text.slice(from + 1, to), throwing = /^\s*throws\s*:/.test(inner);
      edits.push([m.index, 1, '__']);
      var both = m[1] === 'expect' && !throwing && comparison(inner);
      if (both) { edits.push([from + 1, to - from - 1, both]); continue; }
      edits.push([to, 0, throwing ? '' : ', source: ' + quote(inner.replace(/,\s*"(?:\\.|[^"\\])*"\s*$/, '').trim())]);
    }
    // which type is each position in?
    var types = [], tr = /\b(struct|final\s+class|class|actor|enum)\s+(\w+)[^{\n]*\{/g;
    while ((m = tr.exec(bare))) types.push({ name: m[2], from: m.index, to: closing(bare, m.index + m[0].length - 1), actor: m[1] === 'actor' });
    var at = /@(Test|Suite)\b/g;
    while ((m = at.exec(bare))) {
      var end = m.index + m[0].length, args = '';
      if (bare[end] === '(') { var c = closing(bare, end); args = text.slice(end + 1, c); end = c + 1; }
      edits.push([m.index, end - m.index, text.slice(m.index, end).replace(/[^\n]/g, ' ')]);
      if (m[1] === 'Suite') continue;
      var fn = /func\s+(\w+)\s*\(([^)]*)\)([^{]*)\{/g; fn.lastIndex = end;
      var f = fn.exec(bare); if (!f) continue;
      var title = (/^\s*"((?:\\.|[^"\\])*)"/.exec(args) || [])[1], list = (/\barguments\s*:\s*([\s\S]*)$/.exec(args) || [])[1], off = /\.disabled\s*\(/.test(args), only = /\.enabled\(if:\s*([^)]*)\)/.exec(args);
      var inside = types.filter(function (t) { return t.from < m.index && m.index < t.to; }), owner = inside.map(function (t) { return t.name; }).join('.');
      var isStatic = /static\s+$/.test(bare.slice(0, f.index)), call = function (arg) {
        return (/\bthrows\b/.test(f[3]) ? 'try ' : '') + (/\basync\b/.test(f[3]) || (inside.length && inside[inside.length - 1].actor) ? 'await ' : '') + (owner ? (isStatic ? owner : '__make { try ' + owner + '() }') + '.' : '') + f[1] + '(' + arg + ')';
      };
      // one parameter gets the whole element, several share the parts of a tuple
      var params = function (list) {
        var names = list.split(/,(?=\s*\w+(?:\s+\w+)?\s*:)/).map(function (p) { return (/^\s*(\w+)/.exec(p) || [])[1]; });
        var tuple = /^\s*(\w+\s+)?\w+\s*:\s*\(/.test(list);
        return names.length < 2 || tuple ? (names[0] !== '_' ? names[0] + ': ' : '') + '__a' : names.map(function (n, i) { return (n !== '_' ? n + ': ' : '') + '__a.' + i; }).join(', ');
      };
      var name = title ? '"' + title + '"' : '"' + f[1] + '()"', suite = owner ? '"' + owner + '"' : 'nil';
      if (owner && !isStatic) call = (function (c0, o) { return function (arg) { return c0(arg).replace('__make { try ' + o + '() }', '(try ' + o + '())'); }; })(call, owner);
      var mutating = /\bmutating\s+$/.test(bare.slice(0, f.index));
      if (mutating) call = (function (c0) { return function (arg) { return 'var __s = try ' + owner + '(); ' + c0(arg).replace(/\(try [\w.]+\(\)\)/, '__s'); }; })(call);
      var wrap = function (body) { if (mutating) return body; return owner && !isStatic && !/^try /.test(body) ? 'try ' + body : body; };
      if (off) calls.push('__Testing.skip(' + name + ', suite: ' + suite + ')');
      else if (list) calls.push('for __a in ' + list.trim() + ' { await __Testing.run(' + name + ', suite: ' + suite + ', argument: String(describing: __a)) { ' + wrap(call(params(f[2]))) + ' } }');
      else calls.push((only ? 'if ' + only[1] + ' { ' : '') + 'await __Testing.run(' + name + ', suite: ' + suite + ') { ' + wrap(call('')) + ' }' + (only ? ' }' : ''));
    }
    edits.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (e) { out = out.slice(0, e[0]) + e[2] + out.slice(e[0] + e[1]); });
    return { text: out, calls: calls };
  }

  var KNOWN = ['Swift', '_Concurrency', '_StringProcessing', 'RegexBuilder', 'Synchronization', 'Observation', 'Foundation', 'Testing', 'WASILibc'];
  function __swPrepare(code, tests) {
    code = String(code).replace(/\r\n?/g, '\n');
    var problem = null, parts = split(code), all = parts.map(function (p) { return p.text; }).join('\n'), bare = blank(all), m;
    var re = /^[ \t]*(?:@\w+[ \t]+)?(?:(?:public|internal|private|package)[ \t]+)?import[ \t]+(?:(?:struct|class|enum|func|protocol)[ \t]+)?(\w+)/gm, uses = {};
    while ((m = re.exec(bare))) {
      uses[m[1]] = 1;
      if (KNOWN.indexOf(m[1]) < 0 && !problem) problem = /^(SwiftUI|UIKit|AppKit|Combine|SwiftData|CoreData|MapKit|Charts|Playgrounds?|XCTest)$/.test(m[1])
        ? m[1] + ' belongs to Apple’s platforms (or to Xcode), so this page does not have it. This course is about the language itself.'
        : 'This page works offline, so it has no module called ' + m[1] + '. In a real project you would add it in Package.swift.';
    }
    var needle = /@(Observable|Model|Macro|attached|freestanding|Entry)\b|#(Predicate|Preview|externalMacro)\b/.exec(bare);
    if (needle && !problem) problem = 'Macros such as ' + needle[0] + ' cannot run in this page: its Swift compiler has no plugins. In Xcode this works.';
    var library = /@main\b/.test(bare), files = {}, order = [];
    var entry = parts.filter(function (p) { return p.name === 'main.swift'; })[0];
    if (!entry && !library) { entry = parts[parts.length - 1]; if (parts.length === 1) entry.name = 'main.swift'; else { entry = { name: 'main.swift', text: '' }; parts.push(entry); } }
    var calls = [];
    parts.forEach(function (p) {
      var text = p.text;
      if (uses.Testing) { var r = testing(text); text = r.text; calls = calls.concat(r.calls); }
      if (p === entry) {
        if (calls.length) text += '\n#sourceLocation(file: "_checks.swift", line: 1)\nawait __Testing.begin()\n' + calls.join('\n') + '\n__Testing.end()';
        if (tests) text += '\n#sourceLocation(file: "_checks.swift", line: 1)\n__mainEnded()\n' + tests + '\nawait __runChecks()';
      }
      files[p.name] = text + '\n'; order.push(p.name);
    });
    return { files: files, order: order, library: library, modules: ['Foundation', 'Testing'].filter(function (n) { return uses[n]; }), code: code, problem: problem, names: parts.map(function (p) { return p.name; }) };
  }

  function __swExplain(text, p) {
    var lines = String(text).replace(/\/build\//g, '').split('\n'), blocks = [], cur = null;
    lines.forEach(function (l) {
      var m = /^([\w/+.<>-]+):(\d+):(\d+): (error|warning|note|remark): (.*)$/.exec(l);
      if (m) { cur = { file: m[1], line: +m[2], kind: m[4], head: l, rest: [] }; blocks.push(cur); }
      else if (/^(<unknown>:0: )?error: /.test(l)) { cur = { file: '', line: 0, kind: 'error', head: l.replace('<unknown>:0: ', ''), rest: [] }; blocks.push(cur); }
      else if (cur && cur.rest.length < 3) cur.rest.push(l);
    });
    var known = function (f) { return p.names.indexOf(f) >= 0; }, seen = {}, take = [], other = null, errors = 0;
    blocks.forEach(function (b, i) {
      if (b.kind === 'warning' || b.kind === 'remark') { take.skip = true; return; }
      if (b.kind === 'error') {
        take.skip = !known(b.file) || seen[b.head];
        if (!known(b.file)) { other = other || b; return; }
        if (seen[b.head]) return;
        seen[b.head] = 1; errors++;
        if (errors > 4) { take.skip = true; return; }
      } else if (take.skip || !known(b.file) || seen[b.head]) return;
      else seen[b.head] = 1;
      take.push(b.head + (b.rest.length ? '\n' + b.rest.join('\n') : '').replace(/\s+$/, ''));
    });
    if (take.length) return take.join('\n') + (errors > 4 ? '\n\n… and ' + (errors - 4) + ' more. Fix the first one first: the rest often disappear.' : '');
    if (other) return 'The checks cannot use your code yet: ' + other.head.replace(/^.*?error: /, '') + '\nCheck that the names, labels and types match the instructions exactly.';
    return String(text).trim();
  }
  function __swWarnings(text, p) {
    var out = [];
    String(text).replace(/\/build\//g, '').split('\n').forEach(function (l) { var m = /^([\w/+]+\.swift):(\d+):(\d+): warning: (.*)$/.exec(l); if (m && p.names.indexOf(m[1]) >= 0 && out.indexOf(l) < 0) out.push(l); });
    return out;
  }

  /* ------------------------------ runs inside the compiler's worker */
  function __swCompiler(S, assets) {
    var ROOT = '/sysroot', LIB = ROOT + '/swift/lib/swift_static', SDK = ROOT + '/wasi-sysroot', WL = SDK + '/lib/wasm32-wasip1';
    var root = new S.Directory(new Map()), frontend = assets.frontend, linker = assets.linker;
    function dir(path) { var d = root; path.split('/').filter(Boolean).forEach(function (s) { var n = d.contents.get(s); if (!n) { n = new S.Directory(new Map()); d.contents.set(s, n); } d = n; }); return d; }
    function put(path, data) { var i = path.lastIndexOf('/'); dir(path.slice(0, i)).contents.set(path.slice(i + 1), new S.File(typeof data === 'string' ? new TextEncoder().encode(data) : data)); }
    function get(path) { var i = path.lastIndexOf('/'), f = dir(path.slice(0, i)).contents.get(path.slice(i + 1)); return f && f.data; }
    (function untar(tar) {
      var dec = new TextDecoder(), at = 0, long = null;
      function str(a, n) { var e = a; while (e < a + n && tar[e]) e++; return dec.decode(tar.subarray(a, e)); }
      while (at + 512 <= tar.length && tar[at]) {
        var name = str(at, 100), size = parseInt(str(at + 124, 12), 8) || 0, type = String.fromCharCode(tar[at + 156]), pre = str(at + 345, 155), body = tar.subarray(at + 512, at + 512 + size);
        if (type === 'L') long = dec.decode(body).replace(/\0+$/, '');
        else { if (type === '0' || type === '\0') put(ROOT + '/' + (long || (pre ? pre + '/' : '') + name), body); long = null; }
        at += 512 + Math.ceil(size / 512) * 512;
      }
    })(assets.sysroot);
    assets.sysroot = null;
    function tool(module, args) {
      var err = '', dec = new TextDecoder(), sink = function () { return new S.ConsoleStdout(function (b) { err += dec.decode(b, { stream: true }); }); };
      var wasi = new S.WASI(args, ['PWD=/', 'HOME=/', 'TMPDIR=/tmp'], [new S.OpenFile(new S.File(new Uint8Array(0))), sink(), sink(), new S.PreopenDirectory('/', root.contents)], { debug: false }), code;
      var inst = new WebAssembly.Instance(module, { wasi_snapshot_preview1: wasi.wasiImport });
      try { code = wasi.start(inst); } catch (e) { return { code: 134, text: err, trap: String(e && e.message || e) }; }
      return { code: code, text: err };
    }
    function frontendArgs(o) {
      return ['swift-frontend', '-frontend', '-c'].concat(o.files, ['-target', 'wasm32-unknown-wasip1', '-disable-objc-interop', '-sdk', SDK, '-resource-dir', LIB, '-use-static-resource-dir',
        '-module-cache-path', '/cache', '-no-color-diagnostics', '-empty-abi-descriptor', '-swift-version', '6', '-diagnostic-style', 'llvm', '-I', ROOT + '/course'], o.library ? ['-parse-as-library'] : [], o.extra || [], ['-module-name', o.name, '-o', o.out]);
    }
    return {
      put: put, get: get, dir: dir, tool: tool,
      frontend: function (o) { return tool(frontend, frontendArgs(o)); },
      /* -> { program: bytes } or { error: text }; warnings in text */
      compile: function (p) {
        root.contents.set('build', new S.Directory(new Map())); root.contents.set('tmp', new S.Directory(new Map()));
        // a fresh copy of the ready-made cache: a failed run must not leave half a file behind
        var cache = dir('/sysroot/cache'), copy = new Map();
        cache.contents.forEach(function (d, k) { copy.set(k, d.contents ? new S.Directory(new Map(d.contents)) : d); });
        root.contents.set('cache', new S.Directory(copy));
        p.order.forEach(function (n) { put('/build/' + n, p.files[n]); });
        var r = tool(frontend, frontendArgs({ files: p.order.map(function (n) { return '/build/' + n; }), library: p.library, extra: ['-import-module', 'CourseKit'], name: 'main', out: '/build/main.o' }));
        if (r.trap) return { error: 'TRAP ' + r.trap, text: r.text };
        if (r.code !== 0) return { error: r.text || 'the compiler stopped with code ' + r.code };
        var l = tool(linker, ['wasm-ld', '-m', 'wasm32', '-L' + LIB + '/wasi', '-L' + WL, WL + '/crt1-command.o', LIB + '/wasi/wasm32/swiftrt.o', '/build/main.o', ROOT + '/course/CourseKit.o'].concat(
          p.modules.map(function (m) { return ROOT + '/course/' + m + '.o'; }),
          ['-lswiftSwiftOnoneSupport', '-lswiftRegexBuilder', '-lswiftObservation', '-lswiftSynchronization', '-lswiftCore', '-lswift_Concurrency', '-lswift_StringProcessing', '-lswift_RegexParser', '-lswiftWASILibc', '-ldl', '-lc++', '-lc++abi', '-lm', '-lwasi-emulated-mman', '-lwasi-emulated-signal', '-lwasi-emulated-process-clocks',
            '--error-limit=0', '--threads=1', '--global-base=4096', '--table-base=4096', '--strip-debug', '-z', 'stack-size=1048576', '-lc', LIB + '/clang/lib/wasip1/libclang_rt.builtins-wasm32.a', '-o', '/build/program.wasm']));
        if (l.code !== 0) return { error: l.text || l.trap || 'the linker failed' };
        return { program: get('/build/program.wasm').slice(), text: r.text };
      }
    };
  }

  /* ------------------------------ runs inside a fresh worker for every program */
  // Time is virtual: a sleep moves the clock instead of waiting, so a program that "waits" ten seconds
  // finishes at once, and always in the same order.
  function __swRun(module, opts) {
    var MAX_LOGS = 500, MAX_WAITS = 200000, MAX_VIRTUAL = 26 * 3600e9;
    var EXIT = { exit: true }, base = BigInt(Date.now()) * 1000000n, clock = 0n, waits = 0, target = -1n, early = 0;
    var logs = [], results = [], partial = { log: '', error: '' }, mainOutput = '', captures = [], ended = null, stopped = null, mainDone = !opts.tests, checked = false, reply = new Uint8Array(0), errText = '';
    var input = new TextEncoder().encode((opts.inputs || []).map(function (l) { return l + '\n'; }).join('')), read = 0;
    var dec = { 1: new TextDecoder(), 2: new TextDecoder(), 3: new TextDecoder() }, enc = new TextEncoder(), control = '', mem;
    function push(type, text) {
      if (logs.length === MAX_LOGS) logs.push({ type: 'warn', text: '… too much output: the rest is hidden.' });
      if (logs.length > MAX_LOGS) return;
      logs.push({ type: type, text: text });
    }
    function write(text, type) {
      if (type === 'log') { if (captures.length) { captures[captures.length - 1] += text; return; } if (mainDone && opts.tests) return; mainOutput += text; }
      else { errText += text; if (/Fatal error|Precondition failed|Assertion failed|Could not cast value|Simultaneous accesses/.test(errText)) return; }
      partial[type] += text;
      var lines = partial[type].split('\n');
      partial[type] = lines.pop();
      lines.forEach(function (l) { push(type, l); });
    }
    function flush() { ['log', 'error'].forEach(function (t) { if (partial[t]) { push(t, partial[t]); partial[t] = ''; } }); }
    // messages from CourseKit: fields separated by \u0001, ended by \u0002
    function message(f) {
      switch (f[0]) {
        case 'mainEnded': flush(); mainDone = true; break;
        case 'output': reply = enc.encode(mainOutput.replace(/\n$/, '')); break;
        case 'capture': captures.push(''); break;
        case 'captured': reply = enc.encode((captures.pop() || '').replace(/\n$/, '')); break;
        case 'result': results.push({ name: f[1], pass: f[2] === '1', message: f[3] || '' }); break;
        case 'matches': var ok = false; try { ok = new RegExp(f[1], 'm').test(opts.source); } catch (e) { reply = enc.encode('bad pattern ' + f[1]); break; } reply = enc.encode(ok ? '1' : '0'); break;
        case 'input': input = enc.encode(f[1]); read = 0; break;
        case 'checked': checked = true; break;
      }
    }
    function view() { return new DataView(mem.buffer); }
    function bytes(p, n) { return new Uint8Array(mem.buffer, p, n); }
    var wasi = {
      args_sizes_get: function (c, b) { var a = opts.args; view().setUint32(c, a.length, true); view().setUint32(b, a.reduce(function (s, x) { return s + enc.encode(x).length + 1; }, 0), true); return 0; },
      args_get: function (v, b) { opts.args.forEach(function (x, i) { view().setUint32(v + 4 * i, b, true); var e = enc.encode(x); bytes(b, e.length + 1).set(e); bytes(b, e.length + 1)[e.length] = 0; b += e.length + 1; }); return 0; },
      environ_sizes_get: function (c, b) { view().setUint32(c, 0, true); view().setUint32(b, 0, true); return 0; },
      environ_get: function () { return 0; },
      clock_res_get: function (id, p) { view().setBigUint64(p, 1n, true); return 0; },
      clock_time_get: function (id, prec, p) { view().setBigUint64(p, id === 0 ? base + clock : 1000000000n + clock, true); return 0; },
      random_get: function (p, n) { for (var i = 0; i < n; i += 65536) crypto.getRandomValues(bytes(p + i, Math.min(65536, n - i))); return 0; },
      sched_yield: function () { return 0; },
      proc_exit: function (code) { ended = code; throw EXIT; },
      poll_oneoff: function (subs, events, n, count) {
        var v = view(), best = -1, when = 0n;
        for (var i = 0; i < n; i++) {
          var s = subs + 48 * i;
          if (v.getUint8(s + 8) !== 0) continue;
          var id = v.getUint32(s + 16, true), t = v.getBigUint64(s + 24, true), abs = v.getUint16(s + 40, true) & 1;
          var at = abs ? t - (id === 0 ? base : 1000000000n) : clock + t;
          if (best < 0 || at < when) { best = i; when = at; }
        }
        if (best < 0) return 58;
        // Swift's executor goes to sleep until the next timer even if other jobs have just become ready.
        // So wake it up a few times without moving the clock: whatever is ready runs first.
        if (when !== target) { target = when; early = 0; }
        if (when > clock && early++ < 100) return wake();
        target = -1n; clock = when > clock + 1000n ? when : clock + 1000n;
        if (++waits > MAX_WAITS || Number(clock) > MAX_VIRTUAL) { stopped = 'The program was still waiting after a very long time, so it was stopped. Is there a task that never ends?'; throw EXIT; }
        return wake();
        function wake() {
          v.setBigUint64(events, v.getBigUint64(subs + 48 * best, true), true); v.setUint16(events + 8, 0, true); v.setUint8(events + 10, 0);
          v.setUint32(count, 1, true); return 0;
        }
      },
      fd_write: function (fd, iov, n, out) {
        if (fd < 1 || fd > 3) return 8;
        var v = view(), total = 0, text = '';
        for (var i = 0; i < n; i++) { var p = v.getUint32(iov + 8 * i, true), l = v.getUint32(iov + 8 * i + 4, true); text += dec[fd].decode(bytes(p, l).slice(), { stream: true }); total += l; }
        v.setUint32(out, total, true);
        if (fd < 3) write(text, fd === 1 ? 'log' : 'error');
        else { control += text; var all = control.split('\u0002'); control = all.pop(); all.forEach(function (m) { message(m.split('\u0001')); }); }
        return 0;
      },
      fd_read: function (fd, iov, n, out) {
        if (fd !== 0 && fd !== 4) return 8;
        var v = view(), src = fd ? reply : input, at = fd ? 0 : read, total = 0;
        for (var i = 0; i < n; i++) { var p = v.getUint32(iov + 8 * i, true), l = Math.min(v.getUint32(iov + 8 * i + 4, true), src.length - at); bytes(p, l).set(src.subarray(at, at + l)); at += l; total += l; }
        if (fd) reply = reply.slice(at); else read = at;
        v.setUint32(out, total, true); return 0;
      },
      fd_fdstat_get: function (fd, p) { if (fd > 4) return 8; var v = view(); bytes(p, 24).fill(0); v.setUint8(p, 2); v.setBigUint64(p + 8, 0xffffffffffffn, true); return 0; },
      fd_prestat_get: function () { return 8; }, fd_close: function () { return 0; }, fd_seek: function () { return 70; }
    };
    var imports = { wasi_snapshot_preview1: {} };
    WebAssembly.Module.imports(module).forEach(function (i) { (imports[i.module] = imports[i.module] || {})[i.name] = wasi[i.name] || function () { return 52; }; });
    var error = null;
    try {
      var inst = new WebAssembly.Instance(module, imports);
      mem = inst.exports.memory;
      inst.exports._start();
    } catch (e) {
      if (e !== EXIT) {
        var fatal = /(?:^|\n)(?:error: )?((?:[\w/.+<>-]+:\d+: )?(?:Fatal error|Precondition failed|Assertion failed|Could not cast value|Simultaneous accesses)[\s\S]*)$/.exec(errText);
        var m = String(e && e.message || e);
        error = fatal ? fatal[1].trim().replace(/^main\//, '').replace(/ \(0x[0-9a-f]+\)| (?:to )?0x[0-9a-f]+/g, '').replace(/\n(?:Previous|Current) access[\s\S]*$/, '') : e instanceof RangeError || /out of bounds|call stack/i.test(m) ? 'Fatal error: stack overflow. A function keeps calling itself and never stops.'
          : /unreachable/.test(m) ? 'Fatal error: Swift runtime failure. The usual reason is arithmetic overflow: a number became too big or too small for its type.' : m;
      }
    }
    flush();
    if (stopped) push('warn', stopped);
    if (ended && !error) push('warn', 'The program ended with exit code ' + ended + '.');
    if (opts.tests && !checked && !error) error = 'The checks could not run, because the program ended early (did it call exit?).';
    else if (opts.tests && error && mainDone) error = 'The checks stopped early: ' + error;
    return { logs: logs, results: results, error: error, ranTests: !!opts.tests && (checked || results.length > 0), virtualMs: Number(clock / 1000000n) };
  }
  global.__swPrepare = __swPrepare; global.__swExplain = __swExplain; global.__swWarnings = __swWarnings; global.__swCompiler = __swCompiler; global.__swRun = __swRun;
})(typeof window !== 'undefined' ? window : globalThis);
