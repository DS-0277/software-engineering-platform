// Dart final exam: 60 questions, four from each of the Chapters 1 to 15.
// prints(...) questions carry their program in `run`; tests/verify-dart.js runs it and compares the output.
(function () {
  var all = [], ch = 0;
  function chapter(n) { ch = n; }
  function ask(q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: ch }); }
  function prints(code, options, answer, explain) {
    code = code.replace(/^\n/, '');
    var html = window.highlightCode ? window.highlightCode(code, 'dart') : code.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    all.push({ q: 'What does this print?<pre class="kl-code">' + html + '</pre>', options: options.map(function (o) { return o.replace(/\n/g, '<br>'); }), answer: answer, explain: explain, chapter: ch, run: code });
  }

  chapter(1);
  prints(dt`
void main() {
  print(7 ~/ 2);
  print(-7 % 3);
}`, ['3\n-1', '3\n2', '3.5\n2', '4\n1'], 1, '<code>~/</code> divides whole numbers. The result of <code>%</code> is never negative in Dart.');
  ask('What is the difference between <code>final</code> and <code>const</code>?', ['None', '<code>const</code> is known when compiling, <code>final</code> is set once while the program runs', '<code>final</code> is only for numbers', '<code>const</code> can be changed'], 1, '<code>final now = DateTime.now()</code> works, with <code>const</code> it does not.');
  prints(dt`
void main() {
  final city = 'Oslo';
  print('$city.length \${city.length}');
}`, ['4 4', 'Oslo.length 4', '4 Oslo.length', 'Oslo 4'], 1, 'Without braces, only the name belongs to the value.');
  ask('What does <code>dart run</code> do that a finished program from <code>dart compile exe</code> does not?', ['Nothing', 'It compiles while the program runs, which is handy for developing', 'It uploads the program', 'It removes types'], 1, 'JIT for developing, AOT for giving away.');

  chapter(2);
  prints(dt`
String greet(String name, {String hi = 'Hello'}) => '$hi $name';
void main() {
  print(greet('Ada', hi: 'Hi'));
  print(greet('Ben'));
}`, ['Hi Ada\nBen', 'Hi Ada\nHello Ben', 'Hello Ada\nHello Ben', 'It does not compile'], 1, 'A named parameter with a default value may be left out.');
  prints(dt`
void main() {
  try {
    int.parse('x');
    print('a');
  } on FormatException {
    print('b');
  } finally {
    print('c');
  }
}`, ['a\nb\nc', 'b\nc', 'b', 'a\nc'], 1, 'The line after the error is skipped. <code>finally</code> always runs.');
  ask('What does the cascade <code>list..add(1)..sort()</code> give back?', ['The result of <code>sort</code>', 'The list itself', 'Nothing', 'A new list'], 1, 'All calls go to the same object, and the object is the result.');
  ask('What does an underscore at the beginning of a name mean?', ['The class alone may use it', 'It is visible only in its own library, usually its file', 'It is constant', 'It is unused'], 1, 'Privacy belongs to the library, not to the class.');

  chapter(3);
  prints(dt`
void main() {
  String? name;
  print(name?.length ?? -1);
  name ??= 'tea';
  print(name.length);
}`, ['0\n3', '-1\n3', 'null\n3', 'It does not compile'], 1, 'After <code>??=</code>, the compiler knows that <code>name</code> is no longer null.');
  ask('Why is a public field of the type <code>String?</code> not promoted to <code>String</code> after a check?', ['The compiler forgot it', 'It could have another value the next time it is read', 'Fields are always null', 'Only numbers are promoted'], 1, 'Copy it into a local variable, or use a pattern: <code>if (x.name case final name?)</code>.');
  ask('What does <code>late</code> promise?', ['That the value is null', 'That there will be a value before the first reading', 'That it is calculated twice', 'That it is private'], 1, 'If the promise is broken, a LateInitializationError is thrown.');
  ask('What does <code>x!</code> do if <code>x</code> is null?', ['It gives 0', 'It throws an error', 'It gives null', 'It skips the line'], 1, 'So use it only if you know something that the compiler cannot know.');

  chapter(4);
  prints(dt`
class P {
  final int x;
  P(this.x);
}
void main() {
  print({P(1), P(1)}.length);
}`, ['1', '2', '0', 'It does not compile'], 1, 'Without <code>==</code> and <code>hashCode</code> of your own, two objects are always different.');
  prints(dt`
class A { void hi() => print('A'); }
class B extends A {
  @override
  void hi() { super.hi(); print('B'); }
}
void main() {
  A a = B();
  a.hi();
}`, ['A', 'A\nB', 'B', 'B\nA'], 1, 'The object decides, not the type of the variable.');
  ask('What can a <code>factory</code> constructor do that an ordinary one cannot?', ['Have parameters', 'Return an existing object or one of a subclass', 'Be named', 'Be const'], 1, 'An ordinary constructor always makes a new object of exactly this class.');
  ask('What do you get from <code>implements</code>?', ['Fields and methods with their code', 'Only the duty to have the same members yourself', 'A copy of the object', 'Private members'], 1, 'Every class can be used as an interface, but the code stays where it is.');

  chapter(5);
  prints(dt`
mixin A { String hi() => 'A'; }
mixin B { String hi() => 'B'; }
class C with A, B {}
void main() => print(C().hi());`, ['A', 'B', 'AB', 'It does not compile'], 1, 'The last mixin lies on top.');
  prints(dt`
enum Size {
  s(1), m(2), l(3);
  const Size(this.cups);
  final int cups;
}
void main() {
  print(Size.values.where((x) => x.cups > 1).map((x) => x.name).join('-'));
}`, ['s-m-l', 'm-l', '2-3', 'Size.m-Size.l'], 1, 'Enums can carry data, and <code>name</code> is the plain name.');
  ask('What may others do with an <code>interface class</code> from your package?', ['Nothing', 'Implement it, but not extend it', 'Extend it, but not implement it', 'Only read its fields'], 1, 'With <code>base</code> it is the other way round, with <code>final</code> neither.');
  ask('What is an extension type?', ['A subclass', 'A new face for an existing value that costs nothing at run time', 'A mixin with fields', 'An enum'], 1, 'At run time, only the value inside is left.');

  chapter(6);
  prints(dt`
void main() {
  var (a, b) = (1, 2);
  (a, b) = (b, a + b);
  print('$a $b');
}`, ['2 2', '2 3', '1 3', '3 2'], 1, 'The right side is completely calculated before anything is assigned.');
  prints(dt`
String f(Object x) => switch (x) {
  [_, _, ...] => 'long',
  [final a] => 'one $a',
  int n when n > 9 => 'big',
  _ => 'other',
};
void main() => print('\${f([5])} \${f(9)} \${f([1, 2, 3])}');`, ['one 5 big long', 'one 5 other long', 'long other long', 'one 5 other other'], 1, '9 is not greater than 9, and the three dots allow any number of further elements.');
  ask('When must a <code>switch</code> be exhaustive?', ['Never', 'Always as an expression, and also as a statement for enums and sealed types', 'Only for numbers', 'Only with <code>default</code>'], 1, 'An expression needs a value in each case.');
  ask('When are two records equal?', ['If they are the same object', 'If they have the same shape and equal fields', 'Never', 'If they have the same length'], 1, 'This is why they are such good keys for a map.');

  chapter(7);
  prints(dt`
int Function() counter() {
  var n = 0;
  return () => ++n;
}
void main() {
  final a = counter(), b = counter();
  a();
  a();
  print('\${a()} \${b()}');
}`, ['3 3', '3 1', '1 1', '3 4'], 1, 'Each call of <code>counter</code> makes a variable of its own.');
  prints(dt`
void main() {
  print(['1', '2'].map(int.parse).reduce((a, b) => a + b));
}`, ['12', '3', '(1, 2)', 'It does not compile'], 1, 'The tear-off <code>int.parse</code> is a function like any other.');
  ask('What makes objects of a class callable like a function?', ['The keyword <code>callable</code>', 'A method with the name <code>call</code>', 'Implementing <code>Function</code>', 'A static method'], 1, 'Then <code>shout("hi")</code> works for an object <code>shout</code>.');
  ask('What is the type of <code>(int a) => a > 0</code>?', ['<code>Function</code> only', '<code>bool Function(int)</code>', '<code>int Function(bool)</code>', '<code>bool</code>'], 1, 'First what comes out, then what goes in.');

  chapter(8);
  prints(dt`
void main() {
  final extra = false;
  print([1, if (extra) 2, for (final n in [3, 4]) n * n]);
}`, ['[1, 2, 9, 16]', '[1, 9, 16]', '[1, null, 9, 16]', '[1, [9, 16]]'], 1, 'If the condition is false, nothing at all is put in.');
  prints(dt`
void main() {
  final numbers = [1, 2, 3];
  final big = numbers.where((n) => n > 1);
  numbers.add(4);
  print(big.length);
}`, ['2', '3', '4', '1'], 1, '<code>where</code> is lazy: it looks at the list only when somebody asks.');
  ask('What is the difference between <code>List.unmodifiable(x)</code> and <code>UnmodifiableListView(x)</code>?', ['None', 'The first is a copy, the second only a window onto <code>x</code>', 'The first can be changed', 'The second is a stream'], 1, 'If <code>x</code> changes, you see it through the window.');
  ask('In which order does an ordinary Dart map give its entries?', ['Sorted by key', 'In the order in which the keys were added', 'By chance', 'Backwards'], 1, 'For sorted keys there is <code>SplayTreeMap</code>.');

  chapter(9);
  prints(dt`
void main() {
  List<Object> things = <int>[1];
  try {
    things.add('tea');
  } on TypeError {
    print('no');
  }
  print(things.length);
}`, ['2', 'no\n1', 'no\n2', 'It does not compile'], 1, 'The list still knows that it is a list of <code>int</code>, and checks at run time.');
  ask('What does <code>T extends Comparable&lt;T&gt;</code> allow inside of the function?', ['Creating a <code>T</code>', 'Calling <code>compareTo</code> on a <code>T</code>', 'Setting <code>T</code> to null', 'Nothing'], 1, 'Without a bound, you know only that it is an <code>Object?</code>.');
  prints(dt`
String kind<T>(List<T> l) => '$T';
void main() {
  print(kind([1, 2]));
  print(<int>[] is List<String>);
}`, ['T\ntrue', 'int\nfalse', 'Object\nfalse', 'int\ntrue'], 1, 'In Dart, type arguments survive until run time.');
  ask('What does the return type <code>Never</code> say?', ['It may return null', 'The function never returns: it always throws or runs for ever', 'It should not be called', 'It returns nothing useful'], 1, 'Therefore <code>x ?? (throw …)</code> fits everywhere.');

  chapter(10);
  prints(dt`
Future<void> f() async {
  print('1');
  await null;
  print('2');
}
void main() {
  f();
  print('3');
}`, ['1\n2\n3', '1\n3\n2', '3\n1\n2', '1\n3'], 1, 'The function runs at once up to its first <code>await</code>.');
  prints(dt`
Future<int> w(int s) => Future.delayed(Duration(seconds: s), () => s);
Future<void> main() async {
  final watch = Stopwatch()..start();
  await [w(1), w(3), w(2)].wait;
  print(watch.elapsed.inSeconds);
}`, ['6', '3', '1', '2'], 1, 'All wait at the same time. The slowest one decides.');
  ask('Why does <code>try { return load(); } catch …</code> not catch an error of the Future?', ['Futures have no errors', 'Without <code>await</code>, the function has already left the <code>try</code>', '<code>return</code> is forbidden there', 'It does catch it'], 1, 'Write <code>return await load();</code>.');
  ask('What does <code>timeout</code> do with the work it stops waiting for?', ['It cancels it', 'Nothing: the work goes on, only nobody waits any more', 'It starts it again', 'It makes it faster'], 1, 'A Future cannot be cancelled.');

  chapter(11);
  prints(dt`
Stream<int> s() async* {
  yield 1;
  yield 2;
  yield 3;
}
Future<void> main() async {
  print(await s().map((n) => n * 10).where((n) => n > 10).first);
}`, ['10', '20', '30', '[20, 30]'], 1, '<code>first</code> takes the first that comes through all steps, and cancels.');
  ask('What happens when you listen to an ordinary stream for the second time?', ['It starts again', 'A StateError: it has already been listened to', 'Both share the values', 'Nothing'], 1, 'For several listeners you need a broadcast stream.');
  ask('What do you have to do with a <code>StreamController</code> when you are finished?', ['Nothing', 'Close it, so that listeners get to know the end', 'Set it to null', 'Call <code>stop</code>'], 1, 'Otherwise an <code>await for</code> on the other side waits for ever.');
  ask('A listener comes late to a broadcast stream. What does it get?', ['All earlier values', 'Only what comes from now on', 'The last value', 'An error'], 1, 'It is like the radio.');

  chapter(12);
  ask('What do two isolates share?', ['All variables', 'No changeable memory: they send messages', 'Only static fields', 'Their event loop'], 1, 'So there are no locks in Dart.');
  ask('For which work is <code>Isolate.run</code> worth it?', ['For waiting for a server', 'For a long calculation that would block the event loop', 'For each function', 'For <code>print</code>'], 1, 'Waiting costs nothing, <code>await</code> is enough for it.');
  ask('What happens to a list that you send to another isolate?', ['Both can change it', 'It is copied, so changes on one side do not show on the other', 'It becomes a stream', 'It is not allowed'], 1, 'Only unchangeable things such as strings may be shared.');
  ask('What does <code>Isolate.run</code> do with an exception in its function?', ['It loses it', 'It hands it on: <code>await</code> throws it on your side', 'It ends the program', 'It prints it'], 1, 'So you can catch it like any other.');

  chapter(13);
  ask('Which versions does <code>^1.4.0</code> allow?', ['Exactly 1.4.0', 'From 1.4.0 on, but below 2.0.0', 'All from 1.4.0 on', 'Only 1.4.x'], 1, 'The next major version may break something.');
  prints(dt`
import 'dart:convert';
void main() {
  final data = jsonDecode('{"n": [1, 2]}');
  if (data case {'n': [_, int x]}) print(x);
  print(jsonEncode({'ok': true}));
}`, ['1\n{ok: true}', '2\n{"ok":true}', '2\n{ok: true}', '1\n{"ok":true}'], 1, 'The pattern skips the first element. JSON has quotes around its keys.');
  ask('A server answers 404. What does <code>http.get</code> do?', ['It throws', 'It returns a response with <code>statusCode</code> 404', 'It tries again', 'It returns null'], 1, 'Exceptions come only if there is no answer at all.');
  prints(dt`
void main() {
  print(DateTime(2026, 1, 31).add(Duration(days: 1)).month);
  print(RegExp(r'\d+').allMatches('a1b22').map((m) => m[0]).join('+'));
}`, ['1\n1+22', '2\n1+22', '2\n1+2+2', '2\n122'], 1, 'The day after 31 January is in February. <code>\\d+</code> takes as many digits as possible.');

  chapter(14);
  prints(dt`
import 'package:test/test.dart';
void main() {
  test('a', () => expect(1 + 1, 2));
  test('b', () => expect([1], [1]));
}`, ['All tests passed!', '00:00 +0: a\n00:00 +1: b\n00:00 +2: All tests passed!', '00:00 +0: a\n00:00 +1 -1: Some tests failed.', 'a\nb'], 1, '<code>expect</code> compares the contents of lists, unlike <code>==</code>.');
  ask('How do you test that something happens after one hour?', ['Wait for an hour', 'With <code>fakeAsync</code> and <code>elapse</code>', 'With <code>sleep</code>', 'Not at all'], 1, 'The test winds its own clock forward.');
  ask('What do you hand over to <code>expect</code> to check for an exception?', ['The result of the call', 'A function that makes the call', 'The name of the function', 'A try block'], 1, 'Otherwise the exception comes before <code>expect</code> begins.');
  ask('Looking things up in a loop is slow. What helps most often?', ['A longer list', 'A <code>Set</code> or a <code>Map</code> instead of the list', 'An isolate for each step', '<code>dynamic</code>'], 1, 'A list has to be searched from the front each time.');

  chapter(15);
  ask('What is a <code>Handler</code> in shelf?', ['A class for errors', 'A function that makes a response out of a request', 'A port', 'A database'], 1, 'Middleware wraps such a function and gives back a new one.');
  ask('A command-line tool was called in the wrong way. What should it do?', ['Print to <code>stdout</code> and end with 0', 'Write to <code>stderr</code> and set <code>exitCode</code> to something other than 0', 'Say nothing', 'Start again'], 1, 'Scripts look only at the exit code.');
  ask('How does Dart call a function from JavaScript today?', ['With <code>dart:html</code>', 'With <code>dart:js_interop</code> and an <code>external</code> declaration', 'Not at all', 'With <code>dart:io</code>'], 1, 'This also works with WebAssembly.');
  ask('Who gives back memory that you asked for with <code>malloc</code> through FFI?', ['The garbage collector', 'You, or an arena that does it for you', 'The C compiler', 'Nobody has to'], 1, 'Dart looks after its own objects only.');

  // The right answer was often written second. Before the app starts, the options of every question
  // are rotated, always in the same way, so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Dart Final Exam', summary: all.length + ' questions about the whole course, four from each chapter. Pass with 70% or more.', questions: all };
})();
