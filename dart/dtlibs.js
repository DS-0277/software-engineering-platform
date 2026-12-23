/*
 * dtlibs.js: small Dart libraries the course adds to the compiler's own ones.
 *
 * A browser has no files, no terminal and no second isolate, and the course works offline, so
 * packages cannot be downloaded. These stand-ins let the lessons about them run anyway:
 *
 *   dart:io                         files in memory, a terminal, exit codes
 *   dart:isolate                    isolates that take turns instead of running side by side
 *   package:test, package:fake_async, package:http
 *
 * dtengine.js swaps the import when a program asks for one of them. DT_CHECKS holds the functions
 * that the checks of the exercises use.
 */
(function (global) {
  'use strict';
  var L = {}, raw = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '$' + '{'); };   // \${ stands for a Dart ${

  L['_bridge.dart'] = raw`
@JS()
library;
import 'dart:js_interop';
@JS('__dt.write') external void dtWrite(String text);
@JS('__dt.writeError') external void dtWriteError(String text);
@JS('__dt.readLine') external String? dtReadLine();
@JS('__dt.exit') external void dtExit(int code);
@JS('__dt.sleep') external void dtSleep(double ms);
@JS('__dt.now') external double dtNow();
@JS('__dt.advance') external void dtAdvance(double ms);
@JS('__dt.result') external void dtResult(String name, bool ok, String message);
@JS('__dt.output') external String dtOutput();
@JS('__dt.source') external String dtSource();
@JS('__dt.captureStart') external void dtCaptureStart(String input);
@JS('__dt.captureEnd') external String dtCaptureEnd();
@JS('__dt.checks') external set dtChecks(JSFunction f);
`;

  L['_io.dart'] = raw`
import 'dart:async';
import 'dart:convert';
import '_bridge.dart';
export 'dart:convert' show Encoding, SystemEncoding;

int exitCode = 0;
Never exit(int code) { dtExit(code); throw StateError('exit'); }
void sleep(Duration d) => dtSleep(d.inMicroseconds / 1000);

class IOSink implements StringSink {
  final void Function(String) _put; final void Function()? _done;
  IOSink._(this._put, [this._done]);
  @override void write(Object? o) => _put('$o');
  @override void writeln([Object? o = '']) => _put('$o\n');
  @override void writeAll(Iterable<dynamic> all, [String separator = '']) => _put(all.join(separator));
  @override void writeCharCode(int c) => _put(String.fromCharCode(c));
  void add(List<int> data) => _put(utf8.decode(data));
  Future<void> addStream(Stream<List<int>> s) async { await for (final d in s) add(d); }
  Future<void> flush() async {}
  Future<void> close() async { _done?.call(); }
}
typedef Stdout = IOSink;
final Stdout stdout = IOSink._((s) => dtWrite(s));
final IOSink stderr = IOSink._((s) => dtWriteError(s));
class Stdin extends Stream<List<int>> {
  String? readLineSync({Encoding encoding = utf8, bool retainNewlines = false}) => dtReadLine();
  Stream<List<int>> _all() async* { for (String? l = dtReadLine(); l != null; l = dtReadLine()) yield utf8.encode('$l\n'); }
  @override StreamSubscription<List<int>> listen(void Function(List<int>)? onData, {Function? onError, void Function()? onDone, bool? cancelOnError}) =>
      _all().listen(onData, onError: onError, onDone: onDone, cancelOnError: cancelOnError);
}
final Stdin stdin = Stdin();

class OSError { final String message; final int errorCode; const OSError([this.message = '', this.errorCode = -1]); @override String toString() => 'OS Error: $message, errno = $errorCode'; }
class IOException implements Exception {}
class FileSystemException implements IOException {
  final String message; final String? path; final OSError? osError;
  const FileSystemException([this.message = '', this.path = '', this.osError]);
  @override String toString() => '$_name: $message' + (path == '' ? '' : ", path = '$path'") + (osError == null ? '' : ' ($osError)');
  String get _name => 'FileSystemException';
}
class PathNotFoundException extends FileSystemException {
  const PathNotFoundException(String path, OSError e, [String message = '']) : super(message, path, e);
  @override String get _name => 'PathNotFoundException';
}
const _missing = OSError('No such file or directory', 2);
final Map<String, List<int>> _files = {};
final Map<String, DateTime> _times = {};
final Set<String> _dirs = {'.', '/', '/tmp'};
String _norm(String p) { var s = p.replaceAll(RegExp(r'/+'), '/'); if (s.startsWith('./')) s = s.substring(2); if (s.length > 1 && s.endsWith('/')) s = s.substring(0, s.length - 1); return s == '' ? '.' : s; }
String _parent(String p) { final i = p.lastIndexOf('/'); return i < 0 ? '.' : i == 0 ? '/' : p.substring(0, i); }

class FileMode { final int _m; const FileMode._(this._m); static const read = FileMode._(0), write = FileMode._(1), append = FileMode._(2), writeOnly = write, writeOnlyAppend = append; }
abstract class FileSystemEntity {
  String get path; String get _p => _norm(path);
  bool existsSync(); Future<bool> exists() async => existsSync();
  Directory get parent => Directory(_parent(_p));
  static bool isFileSync(String p) => _files.containsKey(_norm(p));
  static bool isDirectorySync(String p) => _dirs.contains(_norm(p));
}
class FileStat { final int size; final DateTime modified; FileStat._(this.size, this.modified); }
class File extends FileSystemEntity {
  @override final String path; File(this.path);
  Uri get uri => Uri.file(path);
  File get absolute => File(path.startsWith('/') ? path : '/home/dart/$path');
  @override bool existsSync() => _files.containsKey(_p);
  List<int> _get() => _files[_p] ?? (throw PathNotFoundException(path, _missing, 'Cannot open file'));
  void _put(List<int> d, FileMode mode) {
    if (!_dirs.contains(_parent(_p))) throw PathNotFoundException(path, _missing, 'Cannot open file');
    _files[_p] = mode._m == 2 ? [...?_files[_p], ...d] : [...d]; _times[_p] = DateTime.now();
  }
  void createSync({bool recursive = false, bool exclusive = false}) { if (recursive) parent.createSync(recursive: true); if (!existsSync()) _put([], FileMode.write); }
  Future<File> create({bool recursive = false, bool exclusive = false}) async { createSync(recursive: recursive); return this; }
  String readAsStringSync({Encoding encoding = utf8}) => encoding.decode(_get());
  Future<String> readAsString({Encoding encoding = utf8}) async => readAsStringSync(encoding: encoding);
  List<String> readAsLinesSync({Encoding encoding = utf8}) => const LineSplitter().convert(readAsStringSync(encoding: encoding));
  Future<List<String>> readAsLines({Encoding encoding = utf8}) async => readAsLinesSync(encoding: encoding);
  List<int> readAsBytesSync() => [..._get()];
  Future<List<int>> readAsBytes() async => readAsBytesSync();
  void writeAsStringSync(String s, {FileMode mode = FileMode.write, Encoding encoding = utf8, bool flush = false}) => _put(encoding.encode(s), mode);
  Future<File> writeAsString(String s, {FileMode mode = FileMode.write, Encoding encoding = utf8, bool flush = false}) async { writeAsStringSync(s, mode: mode, encoding: encoding); return this; }
  void writeAsBytesSync(List<int> d, {FileMode mode = FileMode.write, bool flush = false}) => _put(d, mode);
  Future<File> writeAsBytes(List<int> d, {FileMode mode = FileMode.write, bool flush = false}) async { _put(d, mode); return this; }
  Stream<List<int>> openRead([int? start, int? end]) async* { final d = _get().sublist(start ?? 0, end); for (var i = 0; i < d.length; i += 16) yield d.sublist(i, i + 16 > d.length ? d.length : i + 16); }
  IOSink openWrite({FileMode mode = FileMode.write, Encoding encoding = utf8}) { if (mode._m != 2) _put([], mode); return IOSink._((s) => _put(encoding.encode(s), FileMode.append)); }
  int lengthSync() => _get().length; Future<int> length() async => lengthSync();
  DateTime lastModifiedSync() { _get(); return _times[_p]!; }
  FileStat statSync() => FileStat._(lengthSync(), lastModifiedSync());
  void deleteSync({bool recursive = false}) { if (_files.remove(_p) == null) throw PathNotFoundException(path, _missing, 'Cannot delete file'); }
  Future<File> delete({bool recursive = false}) async { deleteSync(); return this; }
  File copySync(String to) { final f = File(to).._put(_get(), FileMode.write); return f; }
  Future<File> copy(String to) async => copySync(to);
  File renameSync(String to) { final f = copySync(to); deleteSync(); return f; }
  Future<File> rename(String to) async => renameSync(to);
  @override String toString() => "File: '$path'";
}
class Directory extends FileSystemEntity {
  @override final String path; Directory(this.path);
  static Directory get current => Directory('/home/dart');
  static Directory get systemTemp => Directory('/tmp');
  @override bool existsSync() => _dirs.contains(_p);
  void createSync({bool recursive = false}) {
    if (existsSync()) return;
    if (!_dirs.contains(_parent(_p))) { if (!recursive) throw PathNotFoundException(path, _missing, 'Creation failed'); parent.createSync(recursive: true); }
    _dirs.add(_p);
  }
  Future<Directory> create({bool recursive = false}) async { createSync(recursive: recursive); return this; }
  List<FileSystemEntity> listSync({bool recursive = false}) {
    if (!existsSync()) throw PathNotFoundException(path, _missing, 'Directory listing failed');
    bool inside(String q) => q != _p && (recursive ? (_p == '.' || q.startsWith('$_p/')) : _parent(q) == _p) && q != '/' && q != '/tmp' && q != '.';
    String show(String q) => _p == '.' && path != '.' ? '$path/$q' : _p == '.' ? './$q' : q;
    final all = [for (final d in _dirs) if (inside(d)) d, for (final f in _files.keys) if (inside(f)) f]..sort();
    return [for (final q in all) _files.containsKey(q) ? File(show(q)) : Directory(show(q))];
  }
  Stream<FileSystemEntity> list({bool recursive = false}) => Stream.fromIterable(listSync(recursive: recursive));
  void deleteSync({bool recursive = false}) {
    if (!existsSync()) throw PathNotFoundException(path, _missing, 'Deletion failed');
    if (listSync().isNotEmpty && !recursive) throw FileSystemException('Deletion failed', path, const OSError('Directory not empty', 39));
    _files.removeWhere((k, _) => k.startsWith('$_p/')); _dirs.removeWhere((k) => k == _p || k.startsWith('$_p/'));
  }
  Future<Directory> delete({bool recursive = false}) async { deleteSync(recursive: recursive); return this; }
  @override String toString() => "Directory: '$path'";
}
class Platform {
  static const operatingSystem = 'browser', pathSeparator = '/', numberOfProcessors = 1, version = '3.14.0 (in your browser)', localeName = 'en_US';
  static const isLinux = false, isMacOS = false, isWindows = false, isAndroid = false, isIOS = false;
  static const Map<String, String> environment = {'HOME': '/home/dart', 'USER': 'dart'};
  static final Uri script = Uri.parse('file:///home/dart/main.dart');
  static const executable = 'dart'; static const List<String> executableArguments = [];
}
`;

  L['_isolate.dart'] = raw`
import 'dart:async';
Object? _copy(Object? v) {
  if (v is List<int>) return <int>[...v];
  if (v is List<double>) return <double>[...v];
  if (v is List<String>) return <String>[...v];
  if (v is List) return [for (final x in v) _copy(x)];
  if (v is Map<String, int>) return <String, int>{...v};
  if (v is Map) return {for (final e in v.entries) _copy(e.key): _copy(e.value)};
  if (v is Set<String>) return <String>{...v};
  if (v is Set) return {for (final x in v) _copy(x)};
  return v;
}
class SendPort {
  final ReceivePort _to; SendPort._(this._to);
  void send(Object? message) { final m = _copy(message); Timer.run(() { if (!_to._closed) _to._in.add(m); }); }
}
class ReceivePort extends Stream<dynamic> {
  final _in = StreamController<dynamic>(); bool _closed = false;
  ReceivePort([String debugName = '']);
  late final SendPort sendPort = SendPort._(this);
  void close() { _closed = true; _in.close(); }
  @override StreamSubscription<dynamic> listen(void Function(dynamic)? onData, {Function? onError, void Function()? onDone, bool? cancelOnError}) =>
      _in.stream.listen(onData, onError: onError, onDone: onDone, cancelOnError: cancelOnError);
}
class RemoteError extends Error { final String _m; final StackTrace stackTrace; RemoteError(this._m, String stack) : stackTrace = StackTrace.fromString(stack); @override String toString() => _m; }
class Isolate {
  final String? debugName; bool _dead = false; Isolate._([this.debugName]);
  static const int immediate = 0, beforeNextEvent = 1;
  static final Isolate current = Isolate._('main');
  static Future<R> run<R>(FutureOr<R> Function() computation, {String? debugName}) =>
      Future<R>(() async { final r = await computation(); final c = _copy(r); return c is R ? c : r; });
  static Future<Isolate> spawn<T>(void Function(T message) entryPoint, T message, {bool paused = false, bool errorsAreFatal = true, SendPort? onExit, SendPort? onError, String? debugName}) async {
    final i = Isolate._(debugName), copy = _copy(message);
    Timer.run(() {
      if (i._dead) return;
      runZonedGuarded(() async { await Future<void>.sync(() => (entryPoint as dynamic)(copy is T ? copy : message)); onExit?.send(null); }, (e, s) { onError?.send(['$e', '$s']); onExit?.send(null); });
    });
    return i;
  }
  void kill({int priority = beforeNextEvent}) { _dead = true; }
  static Never exit([SendPort? port, Object? message]) { port?.send(message); throw _Exit(); }
}
class _Exit {}
Future<R> compute<M, R>(FutureOr<R> Function(M) f, M m) => Isolate.run(() => f(m));
`;

  L['_matchers.dart'] = raw`
import 'dart:async';
abstract class Matcher {
  const Matcher();
  bool matches(dynamic item, Map<dynamic, dynamic> matchState);
  String describe();
  String? mismatch(dynamic item) => null;
}
class _M extends Matcher {
  final String text; final bool Function(dynamic) f; final String? Function(dynamic)? why; const _M(this.text, this.f, [this.why]);
  @override bool matches(dynamic item, Map<dynamic, dynamic> s) { try { return f(item); } on TypeError { return false; } on NoSuchMethodError { return false; } }
  @override String describe() => text; @override String? mismatch(dynamic item) => why?.call(item);
}
class AsyncMatcher extends Matcher {
  final String text; final Future<String?> Function(dynamic) check; const AsyncMatcher(this.text, this.check);
  @override bool matches(dynamic item, Map<dynamic, dynamic> s) => true; @override String describe() => text;
}
bool same(Object? a, Object? b) {
  if (a is List && b is List) { if (a.length != b.length) return false; for (var i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false; return true; }
  if (a is Set && b is Set) return a.length == b.length && a.every((x) => b.any((y) => same(x, y)));
  if (a is Map && b is Map) return a.length == b.length && a.keys.every((k) => b.containsKey(k) && same(a[k], b[k]));
  if (a is Iterable && b is Iterable && a is! Set && b is! Set) return same(a.toList(), b.toList());
  return a == b;
}
String show(Object? v) {
  if (v is Matcher) return v.describe();
  if (v is String) return "'$v'";
  if (v is Set) return 'Set:[\${v.map(show).join(', ')}]';
  if (v is List) return '[\${v.map(show).join(', ')}]';
  if (v is Iterable) return '(\${v.map(show).join(', ')})';
  if (v is Map) return '{\${v.entries.map((e) => '\${show(e.key)}: \${show(e.value)}').join(', ')}}';
  return '<$v>';
}
Matcher wrap(Object? m) => m is Matcher ? m : m is bool Function(dynamic) ? _M('satisfies function', m) : equals(m);
bool _ok(Object? m, Object? v) => wrap(m).matches(v, {});
Matcher equals(Object? e, [int limit = 100]) => _M(show(e), (v) => same(v, e), (v) {
  if (v is String && e is String) { var i = 0; while (i < v.length && i < e.length && v[i] == e[i]) i++; return 'is different. Both strings start the same, but they differ at offset $i'; }
  if (v is List && e is List) { for (var i = 0; i < v.length && i < e.length; i++) if (!same(v[i], e[i])) return 'at location [$i] is \${show(v[i])} instead of \${show(e[i])}'; return v.length < e.length ? 'at location [\${v.length}] is [..] which shorter than expected' : 'at location [\${e.length}] is [..] which longer than expected'; }
  return null; });
Matcher isNot(Object? m) => _M('not \${wrap(m).describe()}', (v) => !_ok(m, v));
Matcher anyOf(Object? a, [Object? b, Object? c, Object? d]) { final l = a is List ? a : [a, b, if (c != null) c, if (d != null) d]; return _M('(\${l.map((m) => wrap(m).describe()).join(' or ')})', (v) => l.any((m) => _ok(m, v))); }
Matcher allOf(Object? a, [Object? b, Object? c, Object? d]) { final l = a is List ? a : [a, b, if (c != null) c, if (d != null) d]; return _M('(\${l.map((m) => wrap(m).describe()).join(' and ')})', (v) => l.every((m) => _ok(m, v))); }
final Matcher isTrue = _M('true', (v) => v == true), isFalse = _M('false', (v) => v == false), isNull = _M('null', (v) => v == null), isNotNull = _M('not null', (v) => v != null);
final Matcher isEmpty = _M('empty', (v) => v.isEmpty as bool), isNotEmpty = _M('non-empty', (v) => v.isNotEmpty as bool), anything = _M('anything', (v) => true), isPositive = _M('a positive value', (v) => (v as num) > 0), isNegative = _M('a negative value', (v) => (v as num) < 0), isZero = _M('a value equal to <0>', (v) => v == 0), isNaN = _M('NaN', (v) => (v as double).isNaN);
Matcher contains(Object? e) => _M('contains \${show(e)}', (v) => v is String ? v.contains(e as Pattern) : v is Map ? v.containsKey(e) : (v as Iterable).any((x) => _ok(e, x)));
Matcher startsWith(String p) => _M("a string starting with '$p'", (v) => (v as String).startsWith(p));
Matcher endsWith(String p) => _M("a string ending with '$p'", (v) => (v as String).endsWith(p));
Matcher matches(Object p) => _M("match '\${p is RegExp ? p.pattern : p}'", (v) => (p is RegExp ? p : RegExp('$p')).hasMatch(v as String));
Matcher hasLength(Object? m) => _M('an object with length of \${show(m)}', (v) => _ok(m, v.length), (v) => 'has length of <\${v.length}>');
Matcher closeTo(num e, num d) => _M('a numeric value within <$d> of <$e>', (v) => ((v as num) - e).abs() <= d, (v) => 'differs by <\${((v as num) - e).abs()}>');
Matcher greaterThan(num n) => _M('a value greater than <$n>', (v) => (v as num) > n);
Matcher lessThan(num n) => _M('a value less than <$n>', (v) => (v as num) < n);
Matcher greaterThanOrEqualTo(num n) => _M('a value greater than or equal to <$n>', (v) => (v as num) >= n);
Matcher lessThanOrEqualTo(num n) => _M('a value less than or equal to <$n>', (v) => (v as num) <= n);
Matcher inInclusiveRange(num a, num b) => _M('be in range from $a (inclusive) to $b (inclusive)', (v) => (v as num) >= a && v <= b);
Matcher everyElement(Object? m) => _M('every element(\${wrap(m).describe()})', (v) => (v as Iterable).every((x) => _ok(m, x)));
Matcher unorderedEquals(Iterable e) => _M('equals \${show(e.toList())} unordered', (v) { final l = (v as Iterable).toList(); if (l.length != e.length) return false; for (final x in e) { final i = l.indexWhere((y) => same(x, y)); if (i < 0) return false; l.removeAt(i); } return true; });
Matcher containsAll(Iterable e) => _M('contains all of \${show(e.toList())}', (v) => e.every((x) => (v as Iterable).any((y) => _ok(x, y))));
Matcher containsPair(Object? k, Object? m) => _M('contains pair \${show(k)} => \${show(m)}', (v) => (v as Map).containsKey(k) && _ok(m, v[k]));
Matcher predicate<T>(bool Function(T) f, [String d = 'satisfies function']) => _M(d, (v) => f(v as T));
Matcher same_(Object? e) => _M('same instance as \${show(e)}', (v) => identical(v, e));
class isA<T> extends Matcher {
  final List<(String, Object? Function(T), Object?)> _having; const isA([this._having = const []]);
  @override bool matches(dynamic item, Map<dynamic, dynamic> s) => item is T && _having.every((h) => _ok(h.$3, h.$2(item)));
  @override String describe() => "<Instance of '$T'>" + _having.map((h) => ' with ' + '\x60\${h.$1}\x60: \${show(h.$3)}').join(' and');
  isA<T> having(Object? Function(T) feature, String name, Object? matcher) => isA<T>([..._having, (name, feature, matcher)]);
  @override String? mismatch(dynamic item) => item is T ? null : "is not an instance of '$T'";
}
Matcher _throws(Object? m, String text) => AsyncMatcher(text, (v) async {
  try { final r = v is Future ? v : (v as dynamic)(); if (r is Future) await r; else { return v is Future ? 'did not throw' : 'returned \${show(r)}'; } return 'completed to a value instead of throwing'; }
  catch (e) { return m == null || _ok(m, e) ? null : 'threw \${show(e)}'; }
});
final Matcher throwsException = throwsA(isA<Exception>()), throwsArgumentError = throwsA(isA<ArgumentError>()), throwsStateError = throwsA(isA<StateError>()), throwsFormatException = throwsA(isA<FormatException>()), throwsRangeError = throwsA(isA<RangeError>()), throwsUnsupportedError = throwsA(isA<UnsupportedError>()), returnsNormally = AsyncMatcher('return normally', (v) async { try { (v as dynamic)(); return null; } catch (e) { return 'threw \${show(e)}'; } });
Matcher throwsA(Object? m) => _ThrowsA(m);
class _ThrowsA extends AsyncMatcher {
  final Object? m; _ThrowsA(this.m) : super('throws \${wrap(m).describe()}', _throws(m, '').check0);
}
extension on Matcher { Future<String?> Function(dynamic) get check0 => (this as AsyncMatcher).check; }
Matcher completion(Object? m) => AsyncMatcher('completes to a value that \${wrap(m).describe()}', (v) async { final r = await (v as Future); return _ok(m, r) ? null : 'emitted \${show(r)}'; });
final Matcher completes = AsyncMatcher('completes successfully', (v) async { await (v as Future); return null; });
class _End { const _End(); } class _Err { final Object? m; const _Err(this.m); }
const emitsDone = _End(); Object emitsError(Object? m) => _Err(m); Object? emits(Object? m) => m;
Matcher emitsInOrder(Iterable<Object?> all) => AsyncMatcher('should do the following in order:\n\${all.map((m) => '          • \${m is _End ? 'be done' : m is _Err ? 'emit an error that \${wrap(m.m).describe()}' : 'emit an event that \${wrap(m).describe()}'}').join('\n')}', (v) async {
  final seen = <String>[], it = StreamIterator<Object?>(v as Stream);
  for (final m in all) {
    Object? err; bool more = false; try { more = await it.moveNext(); } catch (e) { err = e; }
    if (err != null) { seen.add('! \${show(err)}'); if (m is _Err && _ok(m.m, err)) continue; await it.cancel(); return 'emitted \${seen.join(', ')}'; }
    if (!more) { seen.add('x Stream closed.'); if (m is _End) continue; return 'emitted \${seen.join(', ')}'; }
    seen.add('• \${show(it.current)}');
    if (m is _End || m is _Err || !_ok(m, it.current)) { await it.cancel(); return 'emitted \${seen.join(', ')}'; }
  }
  await it.cancel(); return null;
});
class TestFailure { final String? message; TestFailure(this.message); @override String toString() => message ?? ''; }
String _pad(String s) => s.split('\n').join('\n          ');
String failText(Object? actual, Matcher m, String? which, [String? reason]) => 'Expected: \${m.describe()}\n  Actual: \${_pad(actual is Function ? '<Closure>' : show(actual))}' + (which == null ? '' : '\n   Which: $which') + (reason == null ? '' : '\n$reason');
final List<Future<void>> pendingChecks = [];
void expect(dynamic actual, dynamic matcher, {String? reason, Object? skip}) {
  final m = wrap(matcher);
  if (m is AsyncMatcher) {
    if (actual is Function) {
      // a function that throws at once fails at once, like the real package
      Object? r;
      try { r = (actual as dynamic)(); } catch (e) { if (m is _ThrowsA) { if (_ok(m.m, e)) return; throw TestFailure(failText(actual, m, 'threw \${show(e)}', reason)); } throw TestFailure(failText(actual, m, 'threw \${show(e)}', reason)); }
      if (r is! Future) { if (m is _ThrowsA) throw TestFailure(failText(actual, m, 'returned \${show(r)}', reason)); return; }
      actual = r;
    }
    pendingChecks.add(expectLater(actual, m, reason: reason)); return;
  }
  if (!m.matches(actual, {})) throw TestFailure(failText(actual, m, m.mismatch(actual), reason));
}
Future<void> expectLater(dynamic actual, dynamic matcher, {String? reason}) async {
  final m = wrap(matcher);
  if (m is! AsyncMatcher) return expect(actual, m, reason: reason);
  final why = await m.check(actual); if (why != null) throw TestFailure(failText(actual, m, why, reason));
}
Never fail([String message = 'should not be reached']) => throw TestFailure(message);
`;

  L['_test.dart'] = raw`
import 'dart:async';
import '_matchers.dart';
export '_matchers.dart' hide show, same, wrap, failText, pendingChecks, same_, AsyncMatcher;
class _Group { final String name; final _Group? up; final List<dynamic Function()> before = [], after = [], first = [], last = []; bool started = false; _Group(this.name, this.up); }
class _Case { final _Group g; final String name; final dynamic Function() body; final Object? skip; final Timeout? timeout; _Case(this.g, this.name, this.body, this.skip, this.timeout); }
class Timeout { final Duration? duration; const Timeout(this.duration); static const none = Timeout(null); }
_Group _now = _Group('', null); final List<_Case> _all = []; bool _planned = false; List<dynamic Function()>? _tearDowns;
void _plan() { if (_planned) return; _planned = true; Timer.run(_runAll); }
void test(Object name, dynamic Function() body, {Object? skip, Timeout? timeout, Object? tags, int? retry}) { _all.add(_Case(_now, _now.name == '' ? '$name' : '\${_now.name} $name', body, skip, timeout)); _plan(); }
void group(Object name, void Function() body, {Object? skip, Object? tags}) { final up = _now; _now = _Group(up.name == '' ? '$name' : '\${up.name} $name', up); body(); _now = up; }
void setUp(dynamic Function() f) => _now.before.add(f);
void tearDown(dynamic Function() f) => _now.after.add(f);
void setUpAll(dynamic Function() f) => _now.first.add(f);
void tearDownAll(dynamic Function() f) => _now.last.add(f);
void addTearDown(dynamic Function() f) => _tearDowns?.add(f);
Future<void> _runAll() async {
  var ok = 0, bad = 0, skipped = 0;
  String line(String s) => '00:00 +$ok\${skipped > 0 ? ' ~$skipped' : ''}\${bad > 0 ? ' -$bad' : ''}: $s';
  for (final (n, c) in _all.indexed) {
    print(line(c.name));
    if (c.skip == true || c.skip is String) { skipped++; if (c.skip is String) print('  Skip: \${c.skip}'); continue; }
    final chain = <_Group>[for (_Group? g = c.g; g != null; g = g.up) g].reversed.toList();
    final done = Completer<Object?>(); _tearDowns = []; pendingChecks.clear();
    runZonedGuarded(() async {
      Object? e;
      try {
        for (final g in chain) { if (!g.started) { g.started = true; for (final f in g.first) await f(); } }
        for (final g in chain) for (final f in g.before) await f();
        await c.body(); while (pendingChecks.isNotEmpty) await pendingChecks.removeAt(0);
      } catch (x) { e = x; }
      try { for (final f in _tearDowns!.reversed) await f(); for (final g in chain.reversed) for (final f in g.after) await f(); } catch (x) { e ??= x; }
      if (!done.isCompleted) done.complete(e);
    }, (e, s) { if (!done.isCompleted) done.complete(e); });
    final wait = c.timeout == null ? const Duration(seconds: 30) : c.timeout!.duration;
    final e = await (wait == null ? done.future : done.future.timeout(wait, onTimeout: () => 'TimeoutException after \${wait.toString().split('.').first}.\${wait.toString().split('.').last}: Test timed out after \${wait.inSeconds} seconds.'));
    if (e == null) { ok++; } else { bad++; print(line('\${c.name} [E]')); print('  ' + '$e'.split('\n').join('\n  ')); if (e is! TestFailure && e is! String) print('  \${e.runtimeType} was thrown'); }
    for (final g in chain.reversed) if (!_all.skip(n + 1).any((o) { for (_Group? x = o.g; x != null; x = x.up) if (x == g) return true; return false; })) for (final f in g.last) await f();
  }
  print(line(bad > 0 ? 'Some tests failed.' : skipped > 0 ? 'All other tests passed!' : 'All tests passed!'));
  _all.clear(); _planned = false; _now = _Group('', null);   // so that main() can be run once more, against another version of the code
}
`;

  L['_fake_async.dart'] = raw`
import 'dart:async';
import 'dart:collection';
class _T implements Timer { final FakeAsync _o; final void Function() f; Duration at; final Duration? every; bool _on = true; int _n = 0; _T(this._o, this.at, this.every, this.f); @override void cancel() { _on = false; _o._timers.remove(this); } @override bool get isActive => _on; @override int get tick => _n; }
T fakeAsync<T>(T Function(FakeAsync async) callback) => FakeAsync().run(callback);
class FakeAsync {
  final List<_T> _timers = []; final Queue<void Function()> _micro = Queue(); Duration _now = Duration.zero;
  Duration get elapsed => _now; int get microtaskCount => _micro.length; int get periodicTimerCount => _timers.where((t) => t.every != null).length; int get nonPeriodicTimerCount => _timers.where((t) => t.every == null).length;
  T run<T>(T Function(FakeAsync self) callback) => runZoned(() => callback(this), zoneSpecification: ZoneSpecification(
    createTimer: (_, _, zone, d, f) { final t = _T(this, _now + (d.isNegative ? Duration.zero : d), null, () => zone.runGuarded(f)); _timers.add(t); return t; },
    createPeriodicTimer: (_, _, zone, d, f) { late _T t; t = _T(this, _now + d, d, () => zone.runUnaryGuarded(f, t)); _timers.add(t); return t; },
    scheduleMicrotask: (_, _, zone, f) => _micro.add(() => zone.runGuarded(f))));
  void flushMicrotasks() { while (_micro.isNotEmpty) _micro.removeFirst()(); }
  bool _next(Duration limit) {
    _T? t; for (final x in _timers) if (x.at <= limit && (t == null || x.at < t.at)) t = x;
    if (t == null) return false;
    if (t.at > _now) _now = t.at; t._n++;
    if (t.every == null) { t._on = false; _timers.remove(t); } else { t.at += t.every!; }
    t.f(); flushMicrotasks(); return true;
  }
  void elapse(Duration d) { final to = _now + d; flushMicrotasks(); while (_next(to)) {} _now = to; }
  void elapseBlocking(Duration d) { _now += d; }
  void flushTimers({Duration timeout = const Duration(hours: 1), bool flushPeriodicTimers = true}) { final to = _now + timeout; flushMicrotasks(); while (_timers.any((t) => flushPeriodicTimers || t.every == null)) { if (!_next(to)) throw StateError('Exceeded timeout $timeout while flushing timers'); } }
}
`;

  L['_http.dart'] = raw`
import 'dart:async';
import 'dart:convert';
class ClientException implements Exception { final String message; final Uri? uri; ClientException(this.message, [this.uri]); @override String toString() => uri == null ? 'ClientException: $message' : 'ClientException: $message, uri=$uri'; }
class Request { final String method; final Uri url; final Map<String, String> headers; final String body; Request(this.method, this.url, [this.headers = const {}, this.body = '']); }
class Response {
  final String body; final int statusCode; final Map<String, String> headers; final Request? request; final String? reasonPhrase;
  Response(this.body, this.statusCode, {this.headers = const {}, this.request, this.reasonPhrase});
  List<int> get bodyBytes => utf8.encode(body); int get contentLength => bodyBytes.length;
}
String _text(Object? b) => b == null ? '' : b is Map ? b.entries.map((e) => '\${Uri.encodeQueryComponent('\${e.key}')}=\${Uri.encodeQueryComponent('\${e.value}')}').join('&') : '$b';
abstract class BaseClient implements Client {
  Future<Response> _do(Request r);
  @override Future<Response> get(Uri u, {Map<String, String>? headers}) => _do(Request('GET', u, headers ?? {}));
  @override Future<Response> post(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _do(Request('POST', u, headers ?? {}, _text(body)));
  @override Future<Response> put(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _do(Request('PUT', u, headers ?? {}, _text(body)));
  @override Future<Response> delete(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _do(Request('DELETE', u, headers ?? {}, _text(body)));
  @override Future<String> read(Uri u, {Map<String, String>? headers}) async { final r = await get(u, headers: headers); if (r.statusCode >= 400) throw ClientException('Request to $u failed with status \${r.statusCode}', u); return r.body; }
  @override void close() {}
}
abstract interface class Client {
  factory Client() = _Practice;
  Future<Response> get(Uri u, {Map<String, String>? headers});
  Future<Response> post(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding});
  Future<Response> put(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding});
  Future<Response> delete(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding});
  Future<String> read(Uri u, {Map<String, String>? headers});
  void close();
}
class MockClient extends BaseClient { final Future<Response> Function(Request) _f; MockClient(this._f); @override Future<Response> _do(Request r) => _f(r); }
/// The practice server of the course: https://station.example
int _flaky = 0; final List<Map<String, Object?>> _trains = [{'id': 1, 'to': 'Oslo', 'platform': 3, 'late': 0}, {'id': 2, 'to': 'Bergen', 'platform': 1, 'late': 12}, {'id': 3, 'to': 'Malmö', 'platform': null, 'late': 5}];
class _Practice extends BaseClient {
  @override Future<Response> _do(Request r) async {
    await Future<void>.delayed(const Duration(milliseconds: 120));
    const json = {'content-type': 'application/json; charset=utf-8'};
    Response say(int s, Object? b) => Response(b is String ? b : jsonEncode(b), s, headers: json, request: r);
    if (r.url.host != 'station.example') throw ClientException('Failed host lookup: \'\${r.url.host}\'', r.url);
    final p = r.url.path, id = int.tryParse(p.split('/').last);
    if (p == '/trains' && r.method == 'GET') { final to = r.url.queryParameters['to']; return say(200, [for (final t in _trains) if (to == null || t['to'] == to) t]); }
    if (p == '/trains' && r.method == 'POST') { final Object? b; try { b = jsonDecode(r.body); } on FormatException { return say(400, {'error': 'The body is not JSON'}); } if (b is! Map || b['to'] is! String) return say(422, {'error': 'to is required'}); final t = <String, Object?>{'id': _trains.length + 1, 'to': b['to'], 'platform': b['platform'], 'late': 0}; _trains.add(t); return say(201, t); }
    if (p.startsWith('/trains/')) { for (final t in _trains) if (t['id'] == id) return say(200, t); return say(404, {'error': 'No such train'}); }
    if (p == '/slow') { await Future<void>.delayed(const Duration(seconds: 20)); return say(200, 'finally'); }
    if (p == '/flaky') return ++_flaky % 3 == 0 ? say(200, {'ok': true}) : say(503, {'error': 'Try again later'});
    if (p == '/html') return Response('<h1>Hello</h1>', 200, headers: {'content-type': 'text/html'}, request: r);
    return say(404, {'error': 'Not found'});
  }
}
Future<T> _with<T>(Future<T> Function(Client) f) { final c = Client(); return f(c).whenComplete(c.close); }
Future<Response> get(Uri u, {Map<String, String>? headers}) => _with((c) => c.get(u, headers: headers));
Future<Response> post(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _with((c) => c.post(u, headers: headers, body: body));
Future<Response> put(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _with((c) => c.put(u, headers: headers, body: body));
Future<Response> delete(Uri u, {Map<String, String>? headers, Object? body, Encoding? encoding}) => _with((c) => c.delete(u, headers: headers, body: body));
Future<String> read(Uri u, {Map<String, String>? headers}) => _with((c) => c.read(u, headers: headers));
`;

  // declared in the same file as the checks, so a learner's function with the same name never gets in the way
  var CHECKS = raw`
/** everything main() printed */ String get output => dtOutput();
/** the learner's own code */ String get source => dtSource();
class _Fail { final String m; _Fail(this.m); }
final List<(String, dynamic Function())> _cases = [];
void test(String name, dynamic Function() body) => _cases.add((name, body));
bool _same(Object? a, Object? b) {
  if (a is List && b is List) { if (a.length != b.length) return false; for (var i = 0; i < a.length; i++) if (!_same(a[i], b[i])) return false; return true; }
  if (a is Set && b is Set) return a.length == b.length && a.every((x) => b.any((y) => _same(x, y)));
  if (a is Map && b is Map) return a.length == b.length && a.keys.every((k) => b.containsKey(k) && _same(a[k], b[k]));
  if (a is Iterable && b is Iterable && a is! Set && b is! Set) return _same(a.toList(), b.toList());
  return a == b;
}
String _show(Object? v) => v is String ? '"$v"' : v is Set ? '{\${v.map(_show).join(', ')}}' : v is Iterable ? '[\${v.map(_show).join(', ')}]' : v is Map ? '{\${v.entries.map((e) => '\${_show(e.key)}: \${_show(e.value)}').join(', ')}}' : '$v';
void expect(Object? actual, Object? expected, [String message = '']) { if (!_same(actual, expected)) throw _Fail('\${message == '' ? '' : '$message '}Expected \${_show(expected)} but got \${_show(actual)}.'); }
void expectTrue(bool ok, [String message = 'This check did not pass.']) { if (!ok) throw _Fail(message); }
void expectFalse(bool ok, [String message = 'This check did not pass.']) { if (ok) throw _Fail(message); }
void expectClose(num actual, num expected, [String message = '']) { if ((actual - expected).abs() > 0.0001) throw _Fail('\${message == '' ? '' : '$message '}Expected $expected but got $actual.'); }
void expectContains(String text, String part, [String message = '']) { if (!text.contains(part)) throw _Fail(message != '' ? message : 'Expected the text to contain \${_show(part)} but got \${_show(text)}.'); }
/** the code (without comments) must, or must not, match */
String get _bare => source.replaceAll(RegExp(r'/\*[\s\S]*?\*/|//[^\n]*'), ' ');
void uses(String pattern, String message) { if (!RegExp(pattern).hasMatch(_bare)) throw _Fail(message); }
void avoids(String pattern, String message) { if (RegExp(pattern).hasMatch(_bare)) throw _Fail(message); }
E expectThrows<E extends Object>(dynamic Function() f, [String message = '']) { try { f(); } on _Fail { rethrow; } catch (e) { if (e is E) return e; throw _Fail('Expected $E but got \${e.runtimeType}: $e.'); } throw _Fail(message != '' ? message : 'Expected $E, but nothing was thrown.'); }
Future<E> expectThrowsAsync<E extends Object>(dynamic Function() f, [String message = '']) async { try { await f(); } on _Fail { rethrow; } catch (e) { if (e is E) return e; throw _Fail('Expected $E but got \${e.runtimeType}: $e.'); } throw _Fail(message != '' ? message : 'Expected $E, but nothing was thrown.'); }
String printed(dynamic Function() f, [String input = '']) { dtCaptureStart(input); try { f(); } finally { return dtCaptureEnd(); } }
Future<String> printedAsync(dynamic Function() f, [String input = '']) async { dtCaptureStart(input); try { await f(); } finally { return dtCaptureEnd(); } }
/** milliseconds on the program's own clock */
Future<int> elapsed(dynamic Function() f) async { final t = dtNow(); await f(); return (dtNow() - t).round(); }
Future<void> pause(int ms) => Future<void>.delayed(Duration(milliseconds: ms));
void runChecks() {
  _tests();
  () async {
    for (final (name, body) in _cases) {
      final done = Completer<String?>();
      runZonedGuarded(() async { await body(); if (!done.isCompleted) done.complete(null); }, (e, s) { if (!done.isCompleted) done.complete(e is _Fail ? e.m : 'Your code threw \${e is Error || e is Exception ? '' : '\${e.runtimeType}: '}$e'); });
      final m = await done.future.timeout(const Duration(hours: 2), onTimeout: () => 'This check never finished. Is a Future or Stream left open?');
      dtResult(name, m == null, m ?? '');
    }
  }();
}
`;
  global.DT_LIBS = L;
  global.DT_CHECKS = CHECKS;
})(typeof window !== 'undefined' ? window : globalThis);
