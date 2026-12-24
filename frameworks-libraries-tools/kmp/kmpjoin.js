/*
 * kmpjoin.js: turns a small Kotlin Multiplatform project, written in one text with "// === commonMain/Price.kt ===" lines,
 * into the single program that the Kotlin compiler of this platform (kotlin/ktengine.js) can compile. Used by the page
 * (kmprun.js) and by the tests (tests/verify-kmp.js).
 *
 *   KMPJOIN.split(code)          [{ name: 'commonMain/Price.kt', set: 'commonMain', text }]
 *   KMPJOIN.join(code, target)   target 'android' or 'ios'; { source, where(line), error }
 *   KMPJOIN.explain(text, built) puts the learner's file names into the compiler's messages
 *
 * A real build compiles commonMain together with one platform folder at a time, and so does this: for Android it takes
 * commonMain + androidMain, for iPhone commonMain + iosMain. What the single-file compiler can't check, the page checks here,
 * with the wording of the real compiler: expect without actual, actual without expect, two that don't match, and shared code that uses
 * something only one platform has. Then `expect` declarations and the word `actual` are taken out.
 * STAND holds small stand-ins for libraries and phone parts that the browser doesn't have. They are switched on by their import.
 */
(function (global) {
  'use strict';
  var FOLDER = { android: 'androidMain', ios: 'iosMain' };
  var coroutineBits = 'kotlinx.coroutines.';
  /* import -> the declarations it needs. Written with full names, because the learner's imports are the learner's. */
  var STAND = {
    // what only Android has
    'android.os.Build': 'object Build { const val MODEL: String = "Pixel 10"; const val MANUFACTURER: String = "Google"; object VERSION { const val SDK_INT: Int = 37 } }',
    'android.util.Log': 'object Log { fun d(tag: String, message: String): Int { println("D/$tag: $message"); return 0 }; fun e(tag: String, message: String): Int { println("E/$tag: $message"); return 0 } }',
    'java.util.UUID': 'class UUID private constructor(private val text: String) { override fun toString(): String = text; companion object { private var n = 0; fun randomUUID(): UUID { n++; return UUID("9f1c2b7e-0000-4000-8000-" + n.toString().padStart(12, \'0\')) } } }',
    'java.util.Locale': 'class Locale(val language: String, val country: String) { companion object { fun getDefault(): Locale = Locale("en", "GB") } }',
    // what only the iPhone has
    'platform.UIKit.UIDevice': 'class UIDevice private constructor() { val name: String = "iPhone"; val model: String = "iPhone"; fun systemName(): String = "iOS"; val systemVersion: String = "27.2"; companion object { val currentDevice: UIDevice = UIDevice() } }',
    'platform.Foundation.NSUUID': 'class NSUUID { private val text = "7A3D51E0-0000-4000-8000-" + (++count).toString().padStart(12, \'0\'); fun UUIDString(): String = text; companion object { private var count = 0 } }',
    'platform.Foundation.NSLog': 'fun NSLog(format: String, vararg args: Any?) { var text = format; args.forEach { text = text.replaceFirst("%@", it.toString()) }; println("bakery[412]: $text") }',
    // libraries, much smaller than the real ones
    'androidx.lifecycle.ViewModel': 'abstract class ViewModel { val __scope = ' + coroutineBits + 'CoroutineScope(' + coroutineBits + 'SupervisorJob() + ' + coroutineBits + 'Dispatchers.Default); protected open fun onCleared() {}; fun __clear() { __scope.coroutineContext[' + coroutineBits + 'Job]?.cancel(); onCleared() } }',
    'androidx.lifecycle.viewModelScope': 'val ViewModel.viewModelScope: ' + coroutineBits + 'CoroutineScope get() = __scope',
    'androidx.datastore.core.DataStore': 'interface DataStore<T> { val data: ' + coroutineBits + 'flow.Flow<T>; suspend fun updateData(transform: suspend (T) -> T): T }',
    'androidx.datastore.preferences.core.Preferences': 'open class Preferences(val __map: Map<String, Any?>) { class Key<T>(val name: String); @Suppress("UNCHECKED_CAST") operator fun <T> get(key: Key<T>): T? = __map[key.name] as T? }',
    'androidx.datastore.preferences.core.edit': 'class MutablePreferences(val __now: MutableMap<String, Any?>) : Preferences(__now) { operator fun <T> set(key: Preferences.Key<T>, value: T) { __now[key.name] = value } }\nsuspend fun DataStore<Preferences>.edit(transform: suspend (MutablePreferences) -> Unit): Preferences = updateData { old -> val m = MutablePreferences(old.__map.toMutableMap()); transform(m); Preferences(m.__now.toMap()) }',
    'androidx.datastore.preferences.core.booleanPreferencesKey': 'fun booleanPreferencesKey(name: String): Preferences.Key<Boolean> = Preferences.Key(name)',
    'androidx.datastore.preferences.core.intPreferencesKey': 'fun intPreferencesKey(name: String): Preferences.Key<Int> = Preferences.Key(name)',
    'androidx.datastore.preferences.core.stringPreferencesKey': 'fun stringPreferencesKey(name: String): Preferences.Key<String> = Preferences.Key(name)',
    'kotlinx.datetime.LocalTime': 'data class LocalTime(val hour: Int, val minute: Int) : Comparable<LocalTime> { init { require(hour in 0..23 && minute in 0..59) { "Invalid time: $hour:$minute" } }; override fun compareTo(other: LocalTime): Int = (hour * 60 + minute).compareTo(other.hour * 60 + other.minute); override fun toString(): String = hour.toString().padStart(2, \'0\') + ":" + minute.toString().padStart(2, \'0\') }',
    'kotlinx.datetime.DayOfWeek': 'enum class DayOfWeek { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }',
    'kotlinx.datetime.LocalDate': 'class LocalDate(val year: Int, val month: Int, val day: Int) : Comparable<LocalDate> { private fun days(): Int { val y = if (month <= 2) year - 1 else year; val m = (month + 9) % 12; return 365 * y + y / 4 - y / 100 + y / 400 + (m * 306 + 5) / 10 + day }; val dayOfWeek: DayOfWeek get() = DayOfWeek.entries[(days() + 1) % 7]; override fun compareTo(other: LocalDate): Int = days().compareTo(other.days()); override fun equals(other: Any?): Boolean = other is LocalDate && other.days() == days(); override fun hashCode(): Int = days(); override fun toString(): String = "$year-" + month.toString().padStart(2, \'0\') + "-" + day.toString().padStart(2, \'0\') }',
    'org.koin.dsl.module': 'class Module { val __makers = mutableMapOf<kotlin.reflect.KClass<*>, Koin.() -> Any>(); inline fun <reified T : Any> single(noinline make: Koin.() -> T) { var kept: T? = null; __makers[T::class] = { kept ?: make().also { kept = it } } }; inline fun <reified T : Any> factory(noinline make: Koin.() -> T) { __makers[T::class] = make } }\nfun module(block: Module.() -> Unit): Module = Module().apply(block)',
    'org.koin.core.Koin': 'class Koin(modules: List<Module>) { val __all = mutableMapOf<kotlin.reflect.KClass<*>, Koin.() -> Any>().also { m -> modules.forEach { m.putAll(it.__makers) } }; inline fun <reified T : Any> get(): T { val make = __all[T::class] ?: throw NoDefinitionFoundException("No definition found for type \'${T::class.simpleName}\'"); return make() as T } }\nclass NoDefinitionFoundException(message: String) : Exception(message)',
    'org.koin.core.context.startKoin': 'class KoinApplication { val __list = mutableListOf<Module>(); fun modules(vararg m: Module) { __list += m }; val koin: Koin by lazy { Koin(__list) } }\nfun startKoin(block: KoinApplication.() -> Unit): KoinApplication = KoinApplication().apply(block)',
    'app.cash.turbine.test': 'class TurbineTestContext<T>(private val box: ' + coroutineBits + 'channels.Channel<T>) { suspend fun awaitItem(): T { val r = next(); if (r.isClosed) throw AssertionError("Expected item but found Complete"); return r.getOrThrow() }; suspend fun awaitComplete() { val r = next(); if (!r.isClosed) throw AssertionError("Expected complete but found Item(${r.getOrNull()})") }; private suspend fun next() = ' + coroutineBits + 'withTimeoutOrNull(86400000L) { box.receiveCatching() } ?: throw AssertionError("No value produced in 3s"); fun expectNoEvents() { val r = box.tryReceive(); if (r.isSuccess) throw AssertionError("Expected no events but found Item(${r.getOrNull()})") }; private var ignore = false; fun cancelAndIgnoreRemainingEvents() { ignore = true }; fun __rest() { if (ignore) return; val r = box.tryReceive(); if (r.isSuccess) throw AssertionError("Unconsumed events found:\\n - Item(${r.getOrNull()})") } }\nsuspend fun <T> ' + coroutineBits + 'flow.Flow<T>.test(validate: suspend TurbineTestContext<T>.() -> Unit) { val source = this; ' + coroutineBits + 'coroutineScope { val box = ' + coroutineBits + 'channels.Channel<T>(' + coroutineBits + 'channels.Channel.UNLIMITED); val job = ' + coroutineBits + 'CoroutineScope(coroutineContext).__go { source.collect { box.send(it) }; box.close() }; try { TurbineTestContext(box).also { it.validate() }.__rest() } finally { job.cancel() } } }\nprivate fun ' + coroutineBits + 'CoroutineScope.__go(block: suspend () -> Unit): ' + coroutineBits + 'Job { val job = ' + coroutineBits + 'Job(coroutineContext[' + coroutineBits + 'Job]); val done = kotlin.coroutines.Continuation<Unit>(coroutineContext + job) { job.complete() }; __ktBegin(block, done); return job }\nprivate fun __ktBegin(block: suspend () -> Unit, done: kotlin.coroutines.Continuation<Unit>) { block.__kmpStart(done) }'
  };
  var NEEDS = {
    'androidx.lifecycle.viewModelScope': ['androidx.lifecycle.ViewModel'],
    'androidx.datastore.preferences.core.edit': ['androidx.datastore.core.DataStore', 'androidx.datastore.preferences.core.Preferences'],
    'androidx.datastore.preferences.core.booleanPreferencesKey': ['androidx.datastore.preferences.core.Preferences'],
    'androidx.datastore.preferences.core.intPreferencesKey': ['androidx.datastore.preferences.core.Preferences'],
    'androidx.datastore.preferences.core.stringPreferencesKey': ['androidx.datastore.preferences.core.Preferences'],
    'kotlinx.datetime.LocalDate': ['kotlinx.datetime.DayOfWeek'],
    'org.koin.dsl.module': ['org.koin.core.Koin'],
    'org.koin.core.context.startKoin': ['org.koin.dsl.module', 'org.koin.core.Koin'],
    'org.koin.core.module.Module': ['org.koin.dsl.module', 'org.koin.core.Koin']
  };
  var LIBRARY = /^(androidx\.(lifecycle|datastore)|kotlinx\.datetime|org\.koin|app\.cash\.turbine)\./;   // these work in shared code; the rest is for one platform

  function bare(t) { // the code without comments and texts, same length
    return t.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, function (m) { return m.replace(/[^\n]/g, ' '); });
  }
  function split(code) {
    var out = [], re = /^\/\/ === (.+?) ===[ \t]*$/gm, m, last = null;
    while ((m = re.exec(code))) { if (last) last.text = code.slice(last.from, m.index); last = { name: m[1], from: m.index + m[0].length + 1 }; out.push(last); }
    if (last) last.text = code.slice(last.from); else out.push({ name: 'commonMain/App.kt', text: code });
    return out.map(function (f) { return { name: f.name, set: f.name.split('/')[0], text: f.text.replace(/\s*$/, '\n') }; });
  }
  // where a declaration that starts at `from` ends: after its { } block, or at the end of the line
  function endOf(b, from) {
    var i = from, round = 0;
    for (; i < b.length; i++) {
      var c = b[i];
      if (c === '(') round++; else if (c === ')') round--;
      else if (c === '\n' && round <= 0) return i;
      else if (c === '{' && round <= 0) { for (var d = 0; i < b.length; i++) { if (b[i] === '{') d++; else if (b[i] === '}' && --d === 0) return i + 1; } return i; }
    }
    return i;
  }
  function declarations(file, word) {
    var b = bare(file.text), re = new RegExp('^((?:@\\w+(?:\\([^)]*\\))?\\s+)*(?:(?:public|internal|private)\\s+)?)' + word + '\\s+((?:(?:suspend|sealed|abstract|open|data|value|enum|inline|const)\\s+)*)(fun|class|object|interface|val|var|typealias)\\s+(?:<[^>]*>\\s*)?((?:[\\w<>?]+\\.)?\\w+)', 'gm'), m, out = [];
    while ((m = re.exec(b))) {
      var end = endOf(b, m.index + m[0].length), head = b.slice(m.index + m[1].length, end).replace(new RegExp('^' + word + '\\s+'), '');
      out.push({ file: file.name, kind: m[3], name: m[4], at: m.index, end: end, line: b.slice(0, m.index).split('\n').length, col: m[1].length + 1, head: head, suspend: /suspend/.test(m[2]) });
    }
    return out;
  }
  function shape(d) { // the part of a function or value that must be the same on both sides
    var h = d.head.replace(/\s+/g, ' '), p = /\(([^)]*)\)/.exec(h);
    if (d.kind === 'fun') {
      var after = h.slice(h.indexOf(p[0]) + p[0].length), r = /^\s*:\s*([\w<>?,. ]+?)\s*(=|\{|$)/.exec(after);
      return { args: p[1].split(',').map(function (a) { return a.replace(/=.*$/, '').split(':').slice(1).join(':').trim(); }).join(','), type: r ? r[1].trim() : /=/.test(after) ? null : 'Unit' };
    }
    if (d.kind === 'val' || d.kind === 'var') { var t = /:\s*([\w<>?,. ]+?)\s*(=|get|by|$)/.exec(h); return { args: '', type: t ? t[1].trim() : null }; }
    return { args: '', type: null };
  }
  function pointer(file, line, col, text) {
    var l = file.text.split('\n')[line - 1] || '';
    return file.name + ':' + line + ':' + col + ': error: ' + text + '\n' + l + '\n' + new Array(col).join(' ') + '^';
  }

  // the @Test functions that a learner wrote, as calls: ['BagTest().sixPieces()']
  function testNames(files) {
    var out = [];
    files.forEach(function (f) {
      var cls = '', re = /^\s*(?:internal\s+)?class\s+(\w+)|@Test\s+fun\s+(\w+|`[^`\n]+`)\s*\(/gm, m, b = f.text.replace(/\/\/.*$/gm, '');
      while ((m = re.exec(b))) { if (m[1]) cls = m[1] + '().'; else out.push(cls + m[2] + '()'); }
    });
    return out;
  }

  function join(code, target, extra) {
    var files = split(code), mine = FOLDER[target], errors = [];
    var common = files.filter(function (f) { return f.set === 'commonMain'; }), own = files.filter(function (f) { return f.set === mine; }), tests = files.filter(function (f) { return f.set === 'commonTest'; });
    var expects = [], actuals = [];
    common.forEach(function (f) { declarations(f, 'expect').forEach(function (d) { d.f = f; expects.push(d); }); });
    own.forEach(function (f) { declarations(f, 'actual').forEach(function (d) { d.f = f; actuals.push(d); }); });
    var platform = target === 'ios' ? 'iosMain' : 'androidMain';
    expects.forEach(function (x) {
      var a = actuals.filter(function (y) { return y.name === x.name; })[0];
      if (!a) { errors.push(pointer(x.f, x.line, x.col, "The 'expect' declaration '" + x.name + "' has no 'actual' declaration in " + platform + '.')); return; }
      var s = shape(x), t = shape(a);
      if ((x.kind !== a.kind && a.kind !== 'typealias') || s.args !== t.args || (t.type !== null && s.type !== t.type) || x.suspend !== a.suspend) errors.push(pointer(a.f, a.line, a.col, "The 'expect' and the 'actual' declarations are incompatible."));
    });
    actuals.forEach(function (a) { if (!expects.some(function (x) { return x.name === a.name; })) errors.push(pointer(a.f, a.line, a.col, "The 'actual' declaration '" + a.name + "' has no 'expect' declaration in common code.")); });

    // shared code can't see what only one platform has
    var onlyThere = {}, declared = bare(common.concat(tests).map(function (f) { return f.text; }).join('\n'));
    own.forEach(function (f) {
      var b = bare(f.text), re = /^(?:(?:internal|open|abstract|data|sealed|enum|suspend|const)\s+)*(?:fun|class|object|interface|val|var)\s+(?:<[^>]*>\s*)?(\w+)\b(?!\.)/gm, m;
      while ((m = re.exec(b))) onlyThere[m[1]] = 1;
      (b.match(/^import\s+[\w.]+/gm) || []).forEach(function (i) { i = i.replace(/^import\s+/, ''); if (!LIBRARY.test(i) && !/^kotlin/.test(i)) onlyThere[i.split('.').pop()] = 1; });
    });
    Object.keys(onlyThere).forEach(function (n) {
      if (new RegExp('\\b(fun|class|object|interface|val|var|typealias)\\s+(<[^>]*>\\s*)?' + n + '\\b|import\\s+[\\w.]+\\.' + n + '\\b|\\b' + n + '\\s*:').test(declared)) return;
      common.concat(tests).some(function (f) {
        var m = new RegExp('(^|[^.\\w])' + n + '\\b(?!\\s*=[^=])').exec(bare(f.text)); if (!m) return false;
        var at = m.index + m[1].length, before = f.text.slice(0, at).split('\n');
        errors.push(pointer(f, before.length, before[before.length - 1].length + 1, "Unresolved reference '" + n + "'.")); return true;
      });
    });

    // one program: the imports first, then every file; each line remembers where it came from
    var checks = extra && extra.tests, hasMain = /\bfun\s+main\s*\(/.test(bare(common.concat(own).map(function (f) { return f.text; }).join('\n')));
    var use = common.concat(own, checks || !hasMain ? tests : []), packages = {}, stand = {}, imports = [], body = [], map = [];
    use.forEach(function (f) { var p = /^\s*package\s+([\w.]+)/m.exec(f.text); if (p) packages[p[1]] = 1; });
    function need(i) { if (stand[i]) return; (NEEDS[i] || []).forEach(need); stand[i] = 1; }
    use.forEach(function (f) {
      var t = f.text, cut = f.set === 'commonMain' ? expects.filter(function (d) { return d.f === f; }) : [];
      cut.slice().reverse().forEach(function (d) { t = t.slice(0, d.at) + t.slice(d.at, d.end).replace(/[^\n]/g, ' ') + t.slice(d.end); });
      if (f.set === mine) { var b = bare(t); t = t.replace(/\bactual(\s+)/g, function (m, s, at) { return /\bactual/.test(b.slice(at, at + 6)) ? '      ' + s : m; }); }
      t.split('\n').forEach(function (l, i) {
        var p = /^\s*package\s/.test(l), im = /^\s*import\s+([\w.*]+)(\s+as\s+\w+)?\s*$/.exec(l), keep = l;
        if (p) keep = '';
        else if (im) {
          var from = im[1].replace(/\.[\w*]+$/, ''), ok = LIBRARY.test(im[1]) || f.set === mine;
          if (packages[from]) keep = '';
          else if ((STAND[im[1]] || NEEDS[im[1]]) && ok) { need(im[1]); keep = ''; }
          else if (ok && /\*$/.test(im[1]) && Object.keys(STAND).some(function (k) { return k.indexOf(from + '.') === 0; })) { Object.keys(STAND).forEach(function (k) { if (k.indexOf(from + '.') === 0) need(k); }); keep = ''; }
          else { imports.push({ text: l, f: f, line: i + 1 }); keep = ''; }
        }
        body.push(keep); map.push({ file: f, line: i + 1 });
      });
    });
    if (stand['app.cash.turbine.test']) imports.unshift({ text: 'import kotlin.coroutines.startCoroutine as __kmpStart', f: null });
    var seen = {}; imports = imports.filter(function (i) { var k = i.text.trim(); if (seen[k]) return false; seen[k] = 1; return true; });
    var tail = Object.keys(stand).map(function (k) { return STAND[k] || ''; });
    if (extra && extra.tests) tail.push('val thisPhone: String = "' + target + '"');
    if (extra && extra.tests && tests.length) tail.push('fun allTests(): List<() -> Unit> = listOf(' + testNames(tests).map(function (n) { return '{ ' + n + '; Unit }'; }).join(', ') + ')');
    var lines = imports.map(function (i) { return i.text; }).concat(body, tail.length ? [''].concat(tail) : []);
    var where = function (n) { return n <= imports.length ? imports[n - 1].f && { file: imports[n - 1].f, line: imports[n - 1].line } : map[n - 1 - imports.length] || null; };
    return { source: lines.join('\n'), where: where, error: errors.length ? errors.slice(0, 5).join('\n\n') : null, files: files };
  }
  function explain(text, built) {
    return String(text).replace(/^(?:Main\.kt:)(\d+)(:\d+: error)/gm, function (m, n, rest) { var w = built.where(+n); return w ? w.file.name + ':' + w.line + rest : m; })
      .replace(/^warning: line (\d+)/gm, function (m, n) { var w = built.where(+n); return w ? 'warning: ' + w.file.name + ', line ' + w.line : m; });
  }
  // does the program differ between the phones? Then it has to be compiled twice.
  function split2(code) { return split(code).some(function (f) { return f.set === 'androidMain' || f.set === 'iosMain'; }) || /\bexpect\s+(fun|class|object|val|interface)\b/.test(bare(code)); }

  global.KMPJOIN = { split: split, join: join, explain: explain, differs: split2, STAND: STAND };
})(typeof window !== 'undefined' ? window : globalThis);
