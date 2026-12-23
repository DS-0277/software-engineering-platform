/*
 * ktengine.js: the parts of the Kotlin engine that the browser (ktrunner.js) and
 * the tests (tests/verify-kotlin.js) share. Every function here is self-contained,
 * so it can be copied into a Web Worker with toString().
 *
 *   __ktPrepare(code, tests, opts)  the learner's code plus the small helpers it needs
 *   __ktExplain(answer, prepared)   turns compiler messages into a readable report
 *   __ktRun(files, opts)            runs a compiled program on a virtual clock
 *   __ktUnpack / __ktInstall        start the compiler from the packed files in vendor/
 *
 * The compiler is the real K2 Kotlin compiler (see vendor/README.md). It compiles to
 * Kotlin/Wasm, which prints numbers, divides and fails the way Kotlin on the JVM does.
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------ the learner's source */
  function __ktPrepare(code, tests, opts) {
    opts = opts || {};
    tests = tests || '';
    code = String(code).replace(/\r\n?/g, '\n');
    var all = code + '\n' + tests;
    // comments and strings must not switch helpers on
    var bare = all.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"])\/\/[^\n]*/g, '$1');
    var has = function (re) { return re.test(bare); };
    var declares = function (name) { return new RegExp('\\b(fun|class|object|interface|val|var)\\s+(<[^>]*>\\s*)?' + name + '\\b').test(code); };
    var testImports = [];
    tests = tests.replace(/^[ \t]*import[ \t]+([^\n]+)$/gm, function (_, what) { testImports.push('import ' + what.trim()); return ''; });

    // imports that only exist on the JVM and are supplied by the helpers below
    var source = code.replace(/^([ \t]*)import[ \t]+(kotlinx\.coroutines\.(?:runBlocking|test\.[\w*]+)|kotlin\.system\.[\w*]+|kotlin\.jvm\.[\w*]+|kotlin\.concurrent\.(?:thread|Volatile))[ \t]*$/gm,
      function (line) { return line.replace(/[^\s]/g, ' '); });
    var coroutines = has(/\bkotlinx\.coroutines\b/);
    var aliases = [];
    var extra = [];
    var add = function (text) { extra.push(text); };

    if (has(/\b(readln|readlnOrNull|readLine)\s*\(/) || tests) {
      add('@JsFun("() => __kt.readLine()") private external fun __ktReadLine(): String?');
      if (!declares('readlnOrNull')) add('fun readlnOrNull(): String? = __ktReadLine()');
      if (!declares('readLine')) add('fun readLine(): String? = __ktReadLine()');
      if (!declares('readln')) add('fun readln(): String = __ktReadLine() ?: throw IllegalStateException("There is no more input. Add a line to the Input box under the code.")');
    }
    var needsClock = has(/\bThread\s*\./) || has(/\bSystem\s*\./) || has(/\bmeasure(Time|Nano)/) || has(/\brunTest\b/) || coroutines;
    if (needsClock) {
      add('@JsFun("() => __kt.now()") private external fun __ktNow(): Double');
      add('@JsFun("(ms) => __kt.sleep(ms)") private external fun __ktSleep(ms: Double)');
    }
    if (has(/\bThread\s*\./) && !declares('Thread')) {
      add('class Thread private constructor(val name: String) { companion object { private val main = Thread("main"); fun sleep(millis: Long) { __ktSleep(millis.toDouble()) }; fun currentThread(): Thread = main } }');
    }
    if (has(/\bSystem\s*\./) && !declares('System')) {
      add('object System { fun currentTimeMillis(): Long = __ktNow().toLong(); fun nanoTime(): Long = (__ktNow() * 1_000_000.0).toLong(); fun identityHashCode(x: Any?): Int = x.hashCode() }');
    }
    if (has(/\bmeasureTimeMillis\b/) && !declares('measureTimeMillis')) {
      add('inline fun measureTimeMillis(block: () -> Unit): Long { val start = __ktClock(); block(); return __ktClock() - start }');
      add('fun __ktClock(): Long = __ktNow().toLong()');
    }
    if (has(/\bexitProcess\b/) && !declares('exitProcess')) {
      add('@JsFun("(code) => __kt.exit(code)") private external fun __ktExit(code: Int)');
      add('fun exitProcess(status: Int): Nothing { __ktExit(status); throw IllegalStateException("exit") }');
    }
    // JVM-only annotations: harmless markers here
    var marks = { JvmInline: '', JvmStatic: '', JvmField: '', JvmOverloads: '', Synchronized: '', Volatile: '', Transient: '', Throws: '(vararg val exceptionClasses: kotlin.reflect.KClass<out Throwable>)', JvmName: '(val name: String)' };
    Object.keys(marks).forEach(function (m) {
      if (new RegExp('@(?:[a-z]+:)?' + m + '\\b').test(bare) && !declares(m)) add('annotation class ' + m + marks[m]);
    });
    if (has(/\.format\s*\(/) && !/\bfun\s+String\.format\b/.test(code)) {
      add('@JsFun("(v, d) => __kt.fixed(v, d)") private external fun __ktFixed(v: Double, d: Int): String');
      add([
        'private fun __ktGroup(s: String): String { val neg = s.startsWith("-"); val body = s.removePrefix("-"); val whole = body.substringBefore("."); val rest = body.removePrefix(whole); return (if (neg) "-" else "") + whole.reversed().chunked(3).joinToString(",").reversed() + rest }',
        'fun String.Companion.format(format: String, vararg args: Any?): String = format.format(*args)',
        'fun String.format(vararg args: Any?): String { var next = 0; return Regex("%([-0,+ ]*)(\\\\d+)?(?:\\\\.(\\\\d+))?([a-zA-Z%])").replace(this) { m -> val flags = m.groupValues[1]; val width = m.groupValues[2].toIntOrNull() ?: 0; val digits = m.groupValues[3].toIntOrNull(); val kind = m.groupValues[4]',
        '  if (kind == "%") "%" else if (kind == "n") "\\n" else { val arg = args.getOrNull(next++); var text = when (kind) { "d" -> { if (arg is Double || arg is Float || arg !is Number) throw IllegalArgumentException("Format %d needs a whole number, but got $arg"); arg.toString() }; "f" -> { if (arg !is Double && arg !is Float) throw IllegalArgumentException("Format %f needs a Double, but got $arg"); __ktFixed((arg as Number).toDouble(), digits ?: 6) }; "x" -> (arg as Number).toLong().toString(16); "X" -> (arg as Number).toLong().toString(16).uppercase(); "s" -> arg.toString().let { if (digits != null) it.take(digits) else it }; "S" -> arg.toString().uppercase(); "c", "b" -> arg.toString(); else -> throw IllegalArgumentException("Unknown format: ${m.value}") }',
        '  if (\',\' in flags) text = __ktGroup(text); if (\'+\' in flags && !text.startsWith("-")) text = "+" + text; if (\'-\' in flags) text.padEnd(width) else if (\'0\' in flags) { if (text.startsWith("-")) "-" + text.drop(1).padStart(width - 1, \'0\') else text.padStart(width, \'0\') } else text.padStart(width) } } }'
      ].join('\n'));
    }
    if (coroutines) {
      if (has(/\brunBlocking\b/) || has(/\brunTest\b/)) {
        aliases.push('import kotlin.coroutines.startCoroutine as __ktStart');
        add('@JsFun("(done) => __kt.pump(done)") private external fun __ktPump(done: () -> Boolean)');
        add('fun <T> runBlocking(context: kotlin.coroutines.CoroutineContext = kotlin.coroutines.EmptyCoroutineContext, block: suspend kotlinx.coroutines.CoroutineScope.() -> T): T {\n' +
          '  var result: Result<T>? = null; val __done: (Result<T>) -> Unit = { result = it }; val start = kotlinx.coroutines.Dispatchers.Default + context\n' +
          '  val body: suspend () -> T = { kotlinx.coroutines.withContext(kotlinx.coroutines.Job()) { block() } }\n' +
          '  body.__ktStart(object : kotlin.coroutines.Continuation<T> { override val context = start; override fun resumeWith(result: Result<T>) { __done(result) } })\n' +
          '  __ktPump { result != null }\n  return result!!.getOrThrow()\n}');
      }
      if (has(/\brunTest\b/)) {
        // every task is an event of its own, so that runCurrent() can run the others while the test itself is running
        add('@JsFun("(f) => __kt.later(f)") private external fun __ktLater(f: () -> Unit)');
        add('object __KtTestDispatcher : kotlinx.coroutines.CoroutineDispatcher() { override fun dispatch(context: kotlin.coroutines.CoroutineContext, block: kotlinx.coroutines.Runnable) { __ktLater { block.run() } } }');
        add('@JsFun("(ms) => __kt.advance(ms)") private external fun __ktAdvance(ms: Double)');
        add('class TestScope(scope: kotlinx.coroutines.CoroutineScope) : kotlinx.coroutines.CoroutineScope by scope { private val start = __ktNow(); val currentTime: Long get() = (__ktNow() - start).toLong(); val testScheduler: TestScope get() = this; fun runCurrent() { __ktAdvance(0.0) }; fun advanceTimeBy(delayTimeMillis: Long) { __ktAdvance(delayTimeMillis.toDouble()) }; fun advanceUntilIdle() { __ktAdvance(-1.0) }; val backgroundScope: kotlinx.coroutines.CoroutineScope get() = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + __KtTestDispatcher) }');
        if (has(/\bStandardTestDispatcher\b/)) add('fun StandardTestDispatcher(scheduler: TestScope? = null, name: String? = null): kotlinx.coroutines.CoroutineDispatcher = __KtTestDispatcher');
        if (has(/\bUnconfinedTestDispatcher\b/)) add('fun UnconfinedTestDispatcher(scheduler: TestScope? = null, name: String? = null): kotlinx.coroutines.CoroutineDispatcher = kotlinx.coroutines.Dispatchers.Unconfined');
        add('fun runTest(testBody: suspend TestScope.() -> Unit) { runBlocking(__KtTestDispatcher) { TestScope(this).testBody() } }');
      }
      if (has(/\bDispatchers\.IO\b/)) add('val kotlinx.coroutines.Dispatchers.IO: kotlinx.coroutines.CoroutineDispatcher get() = kotlinx.coroutines.Dispatchers.Default');
    }

    // classes with @Test functions: run them like a test runner would (only when there is no main)
    if (/^\s*@Test\b/m.test(code) && !/\bfun\s+main\s*\(/.test(code)) {
      var calls = [], at = 0, cls = null, re = /\bclass\s+(\w+)|((?:@\w+(?:\([^)]*\))?\s+)*)fun\s+(`[^`]+`|\w+)/g, m, hooks = {}, hook;
      while ((m = re.exec(code))) {
        if (m[1]) cls = m[1];
        else if ((hook = /@(BeforeTest|AfterTest)\b/.exec(m[2]))) { hooks[cls] = hooks[cls] || {}; hooks[cls][hook[1]] = m[3]; }
        else if (/@Test\b/.test(m[2])) calls.push([cls, m[3], /@Ignore\b/.test(m[2])]);
      }
      add('private fun __ktTest(name: String, body: () -> Unit): Boolean = try { body(); println("PASSED  " + name); true } catch (e: Throwable) { println("FAILED  " + name); println("        " + (e.message ?: e.toString())); false }');
      add('fun main() { var ok = 0; var bad = 0\n' + calls.map(function (c) {
        var h = hooks[c[0]] || {};
        var name = JSON.stringify(c[0] + ' > ' + c[1].replace(/`/g, '')).replace(/\$/g, '\\$');
        if (c[2]) return '  println("SKIPPED " + ' + name + ')';
        return '  if (__ktTest(' + name + ') { val t = ' + c[0] + '(); ' + (h.BeforeTest ? 't.' + h.BeforeTest + '(); ' : '') + 'try { t.' + c[1] + '() } finally { ' + (h.AfterTest ? 't.' + h.AfterTest + '()' : '') + ' } }) ok++ else bad++';
      }).join('\n') + '\n  println("$ok passed, $bad failed") }');
    }

    var checksFrom = null, testsAt = null;
    if (tests) {
      add('@JsFun("(name, ok, message) => __kt.result(name, ok, message)") private external fun __ktResult(name: String, ok: Boolean, message: String)');
      add('@JsFun("() => __kt.output()") private external fun __ktOutput(): String');
      add('@JsFun("() => __kt.source()") private external fun __ktSource(): String');
      add('@JsFun("(lines) => __kt.captureStart(lines)") private external fun __ktCaptureStart(lines: String)');
      add('@JsFun("() => __kt.captureEnd()") private external fun __ktCaptureEnd(): String');
      add('class __KtFail(message: String) : Throwable(message)');
      add([
        'private class __KtChecks {',
        '  /** everything main() printed */ val output: String get() = __ktOutput()',
        '  /** the learner\'s own code */ val source: String get() = __ktSource()',
        '  fun test(name: String, body: () -> Unit) { try { body(); __ktResult(name, true, "") } catch (e: __KtFail) { __ktResult(name, false, e.message ?: "") } catch (e: Throwable) { __ktResult(name, false, "Your code threw " + e.toString().replace("kotlin.", "")) } }',
        '  fun printed(vararg input: String, block: () -> Unit): String { __ktCaptureStart(input.joinToString("\\n")); try { block() } finally { return __ktCaptureEnd() } }',
        '  fun __ktShow(v: Any?): String = when (v) { is String -> "\\"" + v + "\\""; is Char -> "\'" + v + "\'"; is Array<*> -> v.contentDeepToString(); is IntArray -> v.contentToString(); else -> v.toString() }',
        '  fun assertTrue(actual: Boolean, message: String = "This check did not pass.") { if (!actual) throw __KtFail(message) }',
        '  fun assertFalse(actual: Boolean, message: String = "This check did not pass.") { if (actual) throw __KtFail(message) }',
        '  fun <T> assertEquals(expected: T, actual: T, message: String = "") { val same = if (expected is Array<*> && actual is Array<*>) expected.contentDeepEquals(actual) else if (expected is IntArray && actual is IntArray) expected.contentEquals(actual) else expected == actual; if (!same) throw __KtFail((if (message == "") "" else message + " ") + "Expected " + __ktShow(expected) + " but got " + __ktShow(actual) + ".") }',
        '  fun assertClose(expected: Double, actual: Double, message: String = "") { if (kotlin.math.abs(expected - actual) > 0.0001) throw __KtFail((if (message == "") "" else message + " ") + "Expected " + expected + " but got " + actual + ".") }',
        '  fun assertContains(text: String, part: String, message: String = "") { if (part !in text) throw __KtFail(if (message != "") message else "Expected the text to contain " + __ktShow(part) + " but got " + __ktShow(text) + ".") }',
        '  inline fun <reified E : Throwable> assertThrows(message: String = "", block: () -> Unit): E { try { block() } catch (e: Throwable) { if (e is E) return e; throw __KtFail("Expected " + E::class.simpleName + " but got " + e.toString().replace("kotlin.", "") + ".") }; throw __KtFail(if (message != "") message else "Expected " + E::class.simpleName + ", but nothing was thrown.") }',
        '}'
      ].join('\n'));
      checksFrom = '@OptIn(kotlin.js.ExperimentalJsExport::class, kotlin.js.ExperimentalWasmJsInterop::class) @JsExport fun __ktChecks() { __KtChecks().run {\n';
    }

    // helper imports go in front of the first import (or first line), on the same line, so line numbers stay right
    var insertAt = 0, inserted = '';
    var need = aliases.concat(testImports);
    if (need.length) {
      var pkg = /^[ \t]*package[ \t]+[\w.]+[ \t]*;?/m.exec(source);
      var firstImport = /^[ \t]*import\b/m.exec(source);
      var ann = /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|@file:[^\n]*\n)*/.exec(source)[0].length;
      insertAt = firstImport ? firstImport.index : pkg ? pkg.index + pkg[0].length : ann;
      inserted = (pkg && !firstImport ? '; ' : '') + need.join('; ') + '; ';
      source = source.slice(0, insertAt) + inserted + source.slice(insertAt);
    }
    var userEnd = source.length;
    var tail = extra.length ? '\n\n' + extra.map(function (t) { return t.replace(/^@JsFun\(/, '@OptIn(kotlin.js.ExperimentalWasmJsInterop::class) @JsFun('); }).join('\n') + '\n' : '';
    source += tail;
    if (checksFrom) {
      source += checksFrom;
      testsAt = source.length;
      source += tests + '\n} }\n';
    }
    return { source: source, code: code, tests: tests, insertAt: insertAt, inserted: inserted.length, userEnd: userEnd, testsAt: testsAt, coroutines: coroutines, kotlinTest: /\bkotlin\.test\b/.test(bare) };
  }

  /* --------------------------------------------- compiler messages */
  function __ktExplain(answer, p) {
    if (answer.error) return { error: 'The Kotlin compiler stopped unexpectedly. Press Run to try again.\n' + String(answer.error).split('\n')[0].slice(0, 300), warnings: [] };
    function place(offset) {
      if (p.testsAt !== null && offset >= p.testsAt) return { where: 'tests' };
      if (offset > p.userEnd) return { where: 'helpers' };
      if (offset >= p.insertAt + p.inserted) offset -= p.inserted;
      else if (offset > p.insertAt) offset = p.insertAt;
      offset = Math.min(offset, p.code.length);
      var before = p.code.slice(0, offset).split('\n');
      return { where: 'code', line: before.length, column: before[before.length - 1].length + 1, text: p.code.split('\n')[before.length - 1] || '' };
    }
    var errors = [], warnings = [], fromTests = [], seen = {};
    (answer.diagnostics || []).forEach(function (d) {
      var message = String(d.message).replace(/\.$/, '') + '.';
      var at = place(d.from);
      if (d.severity !== 'ERROR') {
        if (at.where === 'code' && !/^KLIB loader|experimental|opt-in|language version/i.test(message)) warnings.push({ line: at.line, column: at.column, message: message });
        return;
      }
      if (at.where !== 'code') { fromTests.push(message); return; }
      var key = at.line + ':' + at.column + message;
      if (seen[key]) return;
      seen[key] = 1;
      errors.push('Main.kt:' + at.line + ':' + at.column + ': error: ' + message + '\n' + at.text.replace(/\t/g, ' ') + '\n' + new Array(at.column).join(' ') + '^');
    });
    var error = null;
    if (!answer.ok) {
      if (errors.length) error = errors.slice(0, 6).join('\n\n') + (errors.length > 6 ? '\n\n… and ' + (errors.length - 6) + ' more. Fix the first one first: the rest often disappear.' : '');
      else if (fromTests.length) error = 'The checks cannot use your code yet: ' + fromTests[0] + '\nCheck that the names, parameters and types match the instructions exactly.';
      else error = 'Kotlin could not compile this program.';
    }
    return { error: error, warnings: warnings };
  }

  /* ------------------------------------- run a compiled program */
  // Everything is synchronous: delays move a virtual clock instead of waiting,
  // so a program that "waits" ten seconds finishes at once, in the right order.
  function __ktRun(files, opts) {
    opts = opts || {};
    var MAX_LOGS = 500, MAX_EVENTS = 200000, MAX_VIRTUAL = 30 * 86400000;
    var logs = [], results = [], error = null, partial = '';
    var input = (opts.inputs || []).slice(), captures = [];
    var clock = 0, seq = 0, queue = [], events = 0, stopped = null, asyncErrors = [];
    var mainOutput = '';
    var EXIT = { exit: true };

    function push(type, text) {
      if (logs.length === MAX_LOGS) logs.push({ type: 'warn', text: '… too much output: the rest is hidden.' });
      if (logs.length > MAX_LOGS) return;
      logs.push({ type: type, text: text });
    }
    function print(text) {
      text = String(text);
      if (captures.length) { captures[captures.length - 1].text += text; return; }
      mainOutput += text;
      partial += text;
      var lines = partial.split('\n');
      partial = lines.pop();
      lines.forEach(function (l) { push('log', l); });
    }
    function flush() { if (partial) { push('log', partial); partial = ''; } }
    function later(fn, ms) {
      var id = ++seq;
      queue.push({ id: id, at: clock + Math.max(0, +ms || 0), fn: fn });
      return id;
    }
    function cancel(id) { queue = queue.filter(function (t) { return t.id !== id; }); }
    function step(limit) {
      if (!queue.length) return false;
      var best = 0;
      for (var i = 1; i < queue.length; i++) if (queue[i].at < queue[best].at || (queue[i].at === queue[best].at && queue[i].id < queue[best].id)) best = i;
      if (limit !== undefined && queue[best].at > limit) return false;
      var t = queue.splice(best, 1)[0];
      clock = Math.max(clock, t.at);
      if (++events > MAX_EVENTS || clock > MAX_VIRTUAL) { stopped = 'The program was still running after a long time, so it was stopped.'; queue = []; throw EXIT; }
      t.fn();
      return true;
    }
    var kt = {
      later: function (fn) { later(fn, 0); },
      now: function () { return clock; },
      sleep: function (ms) { clock += ms; },
      readLine: function () {
        var from = captures.length && captures[captures.length - 1].input ? captures[captures.length - 1].input : input;
        return from.length ? from.shift() : null;
      },
      exit: function () { throw EXIT; },
      pump: function (done) {
        while (!done()) if (!step()) throw new Error('runBlocking is waiting for something that never happens, so the program would hang here forever.');
      },
      advance: function (ms) {
        if (ms < 0) { while (step()) { /* until idle */ } return; }
        var target = clock + ms;
        while (step(ms === 0 ? clock : target - 0.5)) { /* everything due before then */ }
        clock = Math.max(clock, target);
      },
      fixed: function (v, d) {
        if (!isFinite(v)) return isNaN(v) ? 'NaN' : v > 0 ? 'Infinity' : '-Infinity';
        // round half up on the decimal digits, like the JVM does
        var s = String(Math.abs(v));
        if (/e/.test(s)) return v.toFixed(d);
        var parts = s.split('.'), frac = (parts[1] || '') + new Array(d + 2).join('0');
        var digits = BigInt(parts[0] + frac.slice(0, d)) + (frac.charAt(d) >= '5' ? BigInt(1) : BigInt(0));
        var out = digits.toString();
        while (out.length <= d) out = '0' + out;
        if (d) out = out.slice(0, -d) + '.' + out.slice(-d);
        return (v < 0 && /[1-9]/.test(out) ? '-' : '') + out;
      },
      result: function (name, ok, message) { results.push({ name: name, pass: ok, message: message }); },
      output: function () { return mainOutput.replace(/\n$/, ''); },
      source: function () { return opts.source || ''; },
      captureStart: function (lines) { captures.push({ text: '', input: lines ? lines.split('\n') : null }); },
      captureEnd: function () { return captures.pop().text.replace(/\n$/, ''); }
    };

    function text(name) {
      var f = files.filter(function (x) { return x.name === name; })[0];
      var bin = atob(f.content), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    var decode = function (b) { return new TextDecoder().decode(b); };
    function describe(e) {
      if (e === EXIT) return null;
      if (e instanceof RangeError && /call stack/i.test(e.message)) return 'Exception in thread "main" StackOverflowError: a function kept calling itself';
      if (e && e.name && /^kotlin/.test(e.name)) return 'Exception in thread "main" ' + e.name.replace(/^kotlin(x\.coroutines)?\./, '') + (e.message ? ': ' + e.message : '');
      var m = String(e && e.message || e);
      if (/divide by zero/.test(m)) return 'Exception in thread "main" ArithmeticException: / by zero';
      return m;
    }
    var instance;
    try {
      var builtins = {};
      var bt = decode(text('main.js-builtins.mjs')).replace(/export const (\w+)/g, 'builtins.$1');
      new Function('builtins', bt)(builtins);
      var io = decode(text('main.import-object.mjs'))
        .replace(/^import \* as (\w+) from [^\n]*$/m, 'var $1 = __builtins;')
        .replace(/^export \{ wasmTag as __TAG \};?$/m, '')
        .replace(/export const importObject =/, 'return');
      var fakeConsole = {};
      ['log', 'info', 'debug'].forEach(function (k) { fakeConsole[k] = function (m) { print(m + '\n'); }; });
      ['warn', 'error'].forEach(function (k) { fakeConsole[k] = function (m) { flush(); push('error', String(m)); }; });
      var fakeGlobal = { reportError: function (e) { asyncErrors.push(e); }, console: fakeConsole };
      var clear = function (id) { cancel(id); };
      var importObject = new Function('__builtins', '__kt', 'console', 'setTimeout', 'clearTimeout', 'performance', 'process', 'window', 'globalThis', 'write', io)(
        builtins, kt, fakeConsole, later, clear, { now: function () { return clock; } }, undefined, undefined, fakeGlobal, print);
      // print() (without a new line) looks for a write function
      var module = new WebAssembly.Module(text('main.wasm'), { builtins: ['js-string'], importedStringConstants: "'" });
      instance = new WebAssembly.Instance(module, importObject);
    } catch (e) {
      return { logs: [], results: [], error: 'This browser cannot run the compiled program: ' + (e && e.message || e), ranTests: false };
    }
    try {
      if (instance.exports._start) instance.exports._start();
      else if (!opts.tests) push('warn', /\bfun\s+main\s*\([^)]*\)\s*=/.test(opts.source || '') ?
        'Nothing ran: this main is not a start function, because it returns a value. After "fun main() =" the last line of the block decides. Write "fun main(): Unit = ..." to make it clear.' :
        'Nothing ran, because there is no main function. Add "fun main() { ... }".');
      while (step()) { if (asyncErrors.length) break; }
      if (asyncErrors.length) error = describe(asyncErrors[0]);
    } catch (e) { error = describe(e); }
    flush();
    if (stopped) push('warn', stopped);
    var ran = false;
    if (!error && opts.tests && instance.exports.__ktChecks) {
      ran = true;
      queue = []; asyncErrors = []; events = 0;
      try { instance.exports.__ktChecks(); } catch (e) { error = 'The checks stopped early: ' + (describe(e) || 'the program ended'); }
    }
    return { logs: logs, results: results, error: error, ranTests: ran, virtualMs: clock };
  }

  /* ------------------------------------------- starting the compiler */
  // The compiler looks for its library in one folder, "lib/stdlib". Naming that
  // folder a:/b:/c:/d (same length) makes it a list of four, which leaves room for
  // coroutines, atomicfu and kotlin.test. This is done in memory: vendor/ holds the
  // compiler exactly as it was built.
  function __ktInstall(wasmBytes, offset) {
    var from = 'lib/stdlib', to = 'a:/b:/c:/d';
    for (var i = 0; i < from.length; i++) if (wasmBytes[offset + i] !== from.charCodeAt(i)) throw new Error('The packed Kotlin compiler does not match its description.');
    for (i = 0; i < to.length; i++) wasmBytes[offset + i] = to.charCodeAt(i);
    return wasmBytes;
  }

  // Every library makes each compile slower, so one that a program does not use is
  // switched off by emptying its manifest: the archive for that, as base64.
  function __ktSwitchOff(name) {
    var folders = { coroutines: ['b', 'c'], test: ['d'] }[name];
    var out = String.fromCharCode(0, 0, 0, folders.length);
    folders.forEach(function (f) {
      var file = '../../../../../../../../../../../../../../' + f + '/default/manifest';
      out += String.fromCharCode(0, file.length) + file + '\0\0\0\0';
    });
    return btoa(out);
  }

  global.__ktSwitchOff = __ktSwitchOff;
  global.__ktPrepare = __ktPrepare;
  global.__ktExplain = __ktExplain;
  global.__ktRun = __ktRun;
  global.__ktInstall = __ktInstall;
})(typeof window !== 'undefined' ? window : globalThis);
