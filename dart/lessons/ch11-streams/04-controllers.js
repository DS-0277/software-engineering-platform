window.LESSONS.push({
  id: 'controllers',
  title: 'StreamController',
  summary: 'A stream that you feed from outside.',
  sections: [
    {
      heading: 'The two ends',
      html: `
        <p>Sometimes values come from somewhere that is not a loop: a button, a callback, another part of the program. A <code>StreamController</code> has two ends. You put values in with <code>add</code>, and they come out of <code>controller.stream</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() async {
  final box = StreamController<String>();
  box.stream.listen((s) => print('signal: $s'), onDone: () => print('closed'));
  box.add('red');
  box.add('green');
  await box.close();
}` }
      ]
    },
    {
      heading: 'In a class',
      html: `
        <p>Keep the controller private and hand out only the stream. Then everybody can listen, and only your class can send. And give the class a method that closes it.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

class SignalBox {
  final _changes = StreamController<bool>();
  bool _green = false;

  Stream<bool> get changes => _changes.stream;

  void toggle() {
    _green = !_green;
    _changes.add(_green);
  }

  Future<void> dispose() => _changes.close();
}

void main() async {
  final box = SignalBox();
  box.changes.listen((g) => print(g ? 'go' : 'stop'));
  box..toggle()..toggle();
  await box.dispose();
}` }
      ]
    },
    {
      heading: 'Close it',
      html: `
        <p><code>close</code> tells the listener: nothing more will come. Without it, an <code>await for</code> waits for ever. After <code>close</code>, no further <code>add</code> is allowed.</p>`,
      examples: [
        { expectError: true, code: dt`
import 'dart:async';

void main() async {
  final c = StreamController<int>();
  c.stream.listen(print);
  c.add(1);
  await c.close();
  c.add(2);
}` }
      ]
    },
    {
      heading: 'Values are kept until somebody comes',
      html: `
        <p>If you add something before anybody listens, the controller keeps it. As soon as somebody listens, everything is delivered. Nothing is lost, but if nobody ever comes, it piles up.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() async {
  final c = StreamController<int>();
  c..add(1)..add(2);
  print('nobody is listening yet');
  c.stream.listen(print);
}` }
      ]
    },
    {
      heading: 'Start and stop',
      html: `
        <p>With <code>onListen</code> and <code>onCancel</code> you find out when somebody listens and when they leave. So a sensor or a timer needs to run only while somebody is interested.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Stream<int> ticker() {
  Timer? timer;
  var n = 0;
  late final StreamController<int> c;
  c = StreamController<int>(
    onListen: () => timer = Timer.periodic(Duration(seconds: 1), (_) => c.add(++n)),
    onCancel: () {
      timer?.cancel();
      print('timer off');
    },
  );
  return c.stream;
}

void main() async {
  print(await ticker().take(2).toList());
}` }
      ],
      tip: 'Could an <code>async*</code> function do it? Then take it: it starts, stops, pauses and closes by itself. The last example is one of these cases.'
    }
  ],
  exercises: [
    {
      id: 'sc-bus',
      title: 'A thermometer',
      instructions: `<p>Write a class <code>Thermometer</code>. <code>set(double value)</code> sends the value to the stream <code>readings</code>, but only if it differs from the last one. <code>current</code> is the last value or <code>null</code>. <code>dispose()</code> closes the stream.</p>`,
      starter: dt`
class Thermometer {
}

void main() {
}`,
      hint: 'final _c = StreamController<double>(); double? current; void set(double v) { if (v == current) return; current = v; _c.add(v); }',
      solution: dt`
import 'dart:async';

class Thermometer {
  final _readings = StreamController<double>();
  double? _current;

  double? get current => _current;
  Stream<double> get readings => _readings.stream;

  void set(double value) {
    if (value == _current) return;
    _current = value;
    _readings.add(value);
  }

  Future<void> dispose() => _readings.close();
}

void main() async {
  final t = Thermometer();
  t.readings.listen(print);
  t..set(20.5)..set(20.5)..set(21.5);
  await t.dispose();
}`,
      tests: dt`
test('only changes', () async { final t = Thermometer(); final all = t.readings.toList(); expect(t.current, null); t..set(20.5)..set(20.5)..set(21.5)..set(20.5); expect(t.current, 20.5); t.dispose(); expect(await all.timeout(Duration(seconds: 2), onTimeout: () => []), [20.5, 21.5, 20.5]); });`
    },
    {
      id: 'sc-callback',
      title: 'From callbacks to a stream',
      instructions: `<p><code>Button</code> knows only a callback. Write <code>clicks(Button b)</code>, which returns a stream that hands out the number of the click: 1, 2, 3 …</p>`,
      starter: dt`
import 'dart:async';

class Button {
  void Function()? onClick;
  void click() => onClick?.call();
}

Stream<int> clicks(Button b) => Stream.empty();

void main() {
  final b = Button();
  clicks(b).listen(print);
  b..click()..click();
}`,
      hint: 'final c = StreamController<int>(); var n = 0; b.onClick = () => c.add(++n); return c.stream;',
      solution: dt`
import 'dart:async';

class Button {
  void Function()? onClick;
  void click() => onClick?.call();
}

Stream<int> clicks(Button b) {
  final c = StreamController<int>();
  var n = 0;
  b.onClick = () => c.add(++n);
  return c.stream;
}

void main() {
  final b = Button();
  clicks(b).listen(print);
  b..click()..click();
}`,
      tests: dt`
test('counts', () async { final b = Button(); final seen = <int>[]; final sub = clicks(b).listen(seen.add); b..click()..click()..click(); await pause(50); expect(seen, [1, 2, 3]); await sub.cancel(); });`
    }
  ],
  quiz: [
    { q: 'When do you need a <code>StreamController</code>?', options: ['For every stream', 'When values come from outside, such as from callbacks', 'To read a stream', 'To sort a stream'], answer: 1, explain: 'For everything else, <code>async*</code> is simpler.' },
    { q: 'Why does a class hand out only <code>controller.stream</code>?', options: ['To save memory', 'So that others can listen but not send', 'Because the controller is slow', 'It has to, by law of the compiler'], answer: 1, explain: 'The controller stays private.' },
    { q: 'What happens if you forget <code>close</code>?', options: ['Nothing ever', 'Anyone who waits for the end of the stream waits for ever', 'An error at once', 'The stream closes after a minute'], answer: 1, explain: '<code>await for</code> and <code>toList</code> need the end.' },
    { q: 'You <code>add</code> before anyone listens (normal controller). What happens to the value?', options: ['It is lost', 'It is kept and delivered later', 'An exception', 'It is printed'], answer: 1, explain: 'With a broadcast controller it would be lost.' }
  ]
});
