/*
 * fllibs.js: small Dart libraries the Flutter chapter adds to every program (see flengine.js).
 *
 *   test    courseMain, which starts the learner's app and then the checks, and flutter_test's tools for a
 *           running app: find, expect, tester.tap, tester.enterText, testWidgets...
 *   prefs   a stand-in for package:shared_preferences that keeps its values in memory
 */
(function () {
  window.FL_LIBS = {
    test: String.raw`
import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'package:flutter/foundation.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart' as ft;
export 'package:flutter_test/flutter_test.dart' hide test, testWidgets, group, setUp, tearDown, setUpAll, tearDownAll, WidgetTester, expect, addTearDown;

@JS('console.log')
external void _log(JSString s);
void _send(String kind, Object? data) => _log('@@$kind \${jsonEncode(data)}'.toJS);

/// The tester that checks and testWidgets receive. It drives the app on the phone, as a finger would.
class WidgetTester extends ft.LiveWidgetController {
  WidgetTester() : super(WidgetsBinding.instance);
  Future<void> pumpWidget(Widget widget, {Duration? duration}) async {
    runApp(KeyedSubtree(key: UniqueKey(), child: widget));
    await pump(const Duration(milliseconds: 60));
  }
  @override
  Future<void> pump([Duration? duration]) async {
    if (duration != null && duration > Duration.zero) await Future<void>.delayed(duration);
    SchedulerBinding.instance.scheduleFrame();
    await SchedulerBinding.instance.endOfFrame;
  }
  @override
  Future<int> pumpAndSettle([Duration step = const Duration(milliseconds: 50), ft.EnginePhase phase = ft.EnginePhase.sendSemanticsUpdate, Duration timeout = const Duration(seconds: 8)]) async {
    final end = DateTime.now().add(timeout);
    var n = 0;
    do {
      if (DateTime.now().isAfter(end)) throw FlutterError('pumpAndSettle timed out: something on the screen never stops moving.');
      await pump(step);
      n++;
    } while (SchedulerBinding.instance.hasScheduledFrame || SchedulerBinding.instance.transientCallbackCount > 0);
    return n;
  }
  @override
  Future<void> tap(ft.FinderBase<Element> finder, {int? pointer, int buttons = 1, bool warnIfMissed = true, dynamic kind}) async {
    _one(finder, 'tap');
    await super.tap(finder, buttons: buttons, warnIfMissed: false);
    await pump(const Duration(milliseconds: 40));
  }
  Future<void> enterText(ft.FinderBase<Element> finder, String text) async {
    _one(finder, 'type into');
    final Element e = finder.evaluate().first;
    EditableTextState? s;
    void look(Element x) { if (s != null) return; if (x is StatefulElement && x.state is EditableTextState) { s = x.state as EditableTextState; return; } x.visitChildren(look); }
    look(e);
    if (s == null) throw ft.TestFailure('There is no text field in $finder');
    s!.updateEditingValue(TextEditingValue(text: text, selection: TextSelection.collapsed(offset: text.length)));
    await pump(const Duration(milliseconds: 40));
  }
  void _one(ft.FinderBase<Element> f, String what) {
    final int n = f.evaluate().length;
    if (n == 0) throw ft.TestFailure('Could not $what it: found no widget with \${f.describeMatch(ft.Plurality.one)}');
  }
}

void expect(dynamic actual, dynamic matcher, {String? reason, dynamic skip}) {
  if (actual is ft.FinderBase<Element> && matcher is ft.Matcher) {
    final Map<dynamic, dynamic> state = <dynamic, dynamic>{};
    if (!matcher.matches(actual, state)) {
      final int n = actual.evaluate().length;
      throw ft.TestFailure(reason ?? 'Expected \${matcher.describe(ft.StringDescription())}, but found \${n == 0 ? 'none' : '$n'}: \${actual.describeMatch(ft.Plurality.many)}');
    }
    return;
  }
  final ft.Matcher m = ft.wrapMatcher(matcher);
  final Map<dynamic, dynamic> state = <dynamic, dynamic>{};
  if (m.matches(actual, state)) return;
  if (reason != null) throw ft.TestFailure(reason);
  final ft.Description more = m.describeMismatch(actual, ft.StringDescription(), state, false);
  final String extra = more.toString();
  throw ft.TestFailure('Expected: \${m.describe(ft.StringDescription())}\nActual: \${ft.StringDescription().addDescriptionOf(actual)}\${extra.isEmpty ? '' : '\n$extra'}');
}

class _Case { _Case(this.name, this.body, this.user); final String name; final FutureOr<void> Function(WidgetTester) body; final bool user; }
final List<_Case> _cases = <_Case>[];
final List<_Case> _own = <_Case>[];
String _group = '';
final List<FutureOr<void> Function()> _setUps = [], _tearDowns = [];

/// One check of an exercise.
void check(String name, FutureOr<void> Function(WidgetTester tester) body) => _cases.add(_Case(name, body, false));
/// The learner's own tests (names and results), for exercises about testing.
List<({String name, bool passed, String message})> ownTests = [];

void testWidgets(String description, Future<void> Function(WidgetTester tester) callback, {dynamic skip, dynamic timeout, bool semanticsEnabled = true, dynamic variant, dynamic tags}) => _own.add(_Case(_group + description, callback, true));
void test(Object description, dynamic Function() body, {dynamic skip, dynamic timeout, dynamic tags}) => _own.add(_Case('$_group$description', (_) async { await body(); }, true));
void group(Object description, void Function() body, {dynamic skip}) { final String old = _group; _group = '$old$description '; body(); _group = old; }
void setUp(FutureOr<void> Function() body) => _setUps.add(body);
void tearDown(FutureOr<void> Function() body) => _tearDowns.add(body);
void setUpAll(FutureOr<void> Function() body) => _setUps.insert(0, body);
void tearDownAll(FutureOr<void> Function() body) {}

final List<String> frameworkErrors = <String>[];
/// The first message of a framework error seen so far, such as an overflow, or null.
String? get firstError => frameworkErrors.isEmpty ? null : frameworkErrors.first;

String _clean(Object e) => (e is ft.TestFailure ? (e.message ?? 'failed') : e.toString()).replaceAll('package:course/', '').trim();

Future<void> _runOwn(WidgetTester tester, {bool report = true}) async {
  ownTests = [];
  for (final _Case c in List<_Case>.of(_own)) {
    var ok = true, message = '';
    try {
      for (final f in _setUps) { await f(); }
      await Future<void>.sync(() => c.body(tester)).timeout(const Duration(seconds: 12));
      for (final f in _tearDowns) { await f(); }
    } catch (e) { ok = false; message = _clean(e); }
    ownTests.add((name: c.name, passed: ok, message: message));
    if (report) print('\${ok ? 'PASS' : 'FAIL'}  \${c.name}\${ok ? '' : '\n$message'}');
  }
}
/// Runs the learner's tests again, for example against a broken version of the app.
Future<void> runOwnTests(WidgetTester tester) => _runOwn(tester, report: false);

void courseMain(Function user, void Function()? checks, bool hasTests) {
  WidgetsApp.debugAllowBannerOverride = false;   // no DEBUG ribbon on the small screens
  final old = FlutterError.onError;
  FlutterError.onError = (details) { frameworkErrors.add(details.exceptionAsString()); old?.call(details); };
  // the page around the phone hears about the first picture
  SchedulerBinding.instance.addPostFrameCallback((_) => _send('first', true));
  final Object? r = (user as dynamic)();
  if (hasTests && checks == null) {
    unawaited(Future<void>(() async { if (r is Future) await r; await _runOwn(WidgetTester()); print('\${ownTests.where((t) => t.passed).length} of \${ownTests.length} tests passed.'); }));
  }
  if (checks == null) return;
  unawaited(Future<void>(() async {
    if (r is Future) await r;
    final WidgetTester tester = WidgetTester();
    if (hasTests) { await _runOwn(tester); } else { await tester.pump(const Duration(milliseconds: 250)); }
    checks();
    for (final _Case c in _cases) {
      try {
        await Future<void>.sync(() => c.body(tester)).timeout(const Duration(seconds: 20));
        _send('result', {'name': c.name, 'pass': true, 'message': ''});
      } catch (e) { _send('result', {'name': c.name, 'pass': false, 'message': _clean(e)}); }
    }
    _send('done', true);
  }));
}
`.replace(/\\\$/g, '$').replace(/^\n/, ''),

    prefs: String.raw`
/// A stand-in for package:shared_preferences: the same calls, kept in this page's memory.
final Map<String, Object> _store = <String, Object>{};
class SharedPreferencesAsync {
  SharedPreferencesAsync({Object? options});
  Future<T?> _get<T>(String k) async => _store[k] as T?;
  Future<void> _set(String k, Object v) async { _store[k] = v; }
  Future<int?> getInt(String key) => _get<int>(key);
  Future<bool?> getBool(String key) => _get<bool>(key);
  Future<double?> getDouble(String key) => _get<double>(key);
  Future<String?> getString(String key) => _get<String>(key);
  Future<List<String>?> getStringList(String key) => _get<List<String>>(key);
  Future<void> setInt(String key, int value) => _set(key, value);
  Future<void> setBool(String key, bool value) => _set(key, value);
  Future<void> setDouble(String key, double value) => _set(key, value);
  Future<void> setString(String key, String value) => _set(key, value);
  Future<void> setStringList(String key, List<String> value) => _set(key, value);
  Future<bool> containsKey(String key) async => _store.containsKey(key);
  Future<void> remove(String key) async { _store.remove(key); }
  Future<void> clear({Set<String>? allowList}) async { if (allowList == null) { _store.clear(); } else { _store.removeWhere((k, _) => allowList.contains(k)); } }
  Future<Set<String>> getKeys({Set<String>? allowList}) async => _store.keys.where((k) => allowList == null || allowList.contains(k)).toSet();
}
`.replace(/^\n/, '')
  };
})();
