window.LESSONS.push({
  id: 'cap-dashboard',
  title: 'Live Sensor Dashboard',
  summary: 'Sensors that report, fall silent and come back. Streams all the way, and tidy at the end.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>In a signal box, sensors measure temperature and voltage. Each one sends a line of text every now and then. Your dashboard listens to all of them, remembers the last values and reports only what is <b>important</b>: too hot, back to normal, a sensor that has fallen silent.</p>`,
      examples: [
        { caption: 'What the dashboard says', noRun: true, lang: 'text', code: dt`
temp high 31.5
temp normal 24.0
volt silent
volt back
bad line "te%p=?"` }
      ]
    },
    {
      heading: 'Not every shake is an alarm',
      html: `
        <p>The limit is 30 degrees, and the value dances around it: 29.9, 30.1, 29.8, 30.2. With a simple comparison, the alarm would go on and off all the time. So there are <b>two</b> limits: on at 30, off only at 25. In between, everything stays as it is. Engineers call this hysteresis.</p>`,
      examples: [
        { code: dt`
void main() {
  var high = false;
  for (final v in [24, 30, 28, 31, 26, 25, 29]) {
    final before = high;
    if (v >= 30) high = true;
    if (v <= 25) high = false;
    if (high != before) print('$v: \${high ? 'high' : 'normal'}');
  }
}` }
      ]
    },
    {
      heading: 'Hearing silence',
      html: `
        <p>A stream tells you when something comes. Nobody tells you when nothing comes. For this you need a <code>Timer</code>: with each value, you stop the old one and start a new one. If it ever runs out, it has been quiet for too long.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Future<void> main() async {
  final sensor = StreamController<int>();
  Timer? silence;
  sensor.stream.listen((v) {
    print('value $v');
    silence?.cancel();
    silence = Timer(Duration(seconds: 3), () => print('silent!'));
  });
  sensor.add(1);
  await Future.delayed(Duration(seconds: 2));
  sensor.add(2);
  await Future.delayed(Duration(seconds: 4));
  await sensor.close();
}` }
      ]
    },
    {
      heading: 'One mouth, many ears',
      html: `
        <p>The screen, the log and the alarm bell all want to listen. So the messages go out through a <b>broadcast</b> controller. It keeps nothing: whoever wants to know the current values later has to ask for them, and for this there is a getter.</p>`
    },
    {
      heading: 'Clean up',
      html: `
        <p>The dashboard holds subscriptions, timers and a controller. Whoever opens these must close them again: cancel every subscription, stop every timer, close the controller. Afterwards nothing may happen any more. That is what <code>close()</code> is for.</p>`,
      tip: 'Put everything that belongs to <b>one</b> sensor into one small class: the last values, the alarm, the timer. Then the dashboard is only a map of them.'
    }
  ],
  exercises: [
    {
      id: 'db-readings',
      title: 'Milestone 1: readable lines',
      instructions: `<p>Write <code>Stream&lt;(String, double)&gt; readings(Stream&lt;String&gt; lines, void Function(String) onBad)</code>. A line such as <code>temp=21.5</code> becomes <code>('temp', 21.5)</code>. Spaces at the edges and around the <code>=</code> do no harm. Names consist of lower case letters. For other lines, call <code>onBad</code> with the original line, and go on.</p>`,
      starter: dt`
Stream<(String, double)> readings(Stream<String> lines, void Function(String) onBad) async* {
}

Future<void> main() async {
  final lines = Stream.fromIterable(['temp=21.5', 'oops', 'volt = 12']);
  await for (final (name, value) in readings(lines, (l) => print('bad: $l'))) {
    print('$name is $value');
  }
}`,
      hint: 'await for (final line in lines) { final m = RegExp(r\'^\\s*([a-z]+)\\s*=\\s*(-?\\d+(?:\\.\\d+)?)\\s*$\').firstMatch(line); if (m == null) … else yield (m[1]!, double.parse(m[2]!)); }',
      solution: dt`
final _line = RegExp(r'^\s*([a-z]+)\s*=\s*(-?\d+(?:\.\d+)?)\s*$');

Stream<(String, double)> readings(Stream<String> lines, void Function(String) onBad) async* {
  await for (final line in lines) {
    if (_line.firstMatch(line) case final m?) {
      yield (m[1]!, double.parse(m[2]!));
    } else {
      onBad(line);
    }
  }
}

Future<void> main() async {
  final lines = Stream.fromIterable(['temp=21.5', 'oops', 'volt = 12']);
  await for (final (name, value) in readings(lines, (l) => print('bad: $l'))) {
    print('$name is $value');
  }
}`,
      tests: dt`
test('good and bad lines', () async { final bad = <String>[]; final good = await readings(Stream.fromIterable(['temp=21.5', 'temp=', ' volt = -3 ', 'Temp=1', 'a=1.2.3', 'x=NaN', 'temp=7']), bad.add).toList(); expect(good, [('temp', 21.5), ('volt', -3.0), ('temp', 7.0)]); expect(bad, ['temp=', 'Temp=1', 'a=1.2.3', 'x=NaN']); });
test('empty', () async { expect(await readings(Stream.empty(), (_) {}).toList(), []); });`
    },
    {
      id: 'db-alarm',
      title: 'Milestone 2: an alarm that keeps calm',
      instructions: `<p>Write <code>Stream&lt;(bool high, double value)&gt; alarm(Stream&lt;double&gt; values, {required double on, required double off})</code>. It begins with "not high". From <code>on</code> upwards it becomes high, from <code>off</code> downwards normal again. Something comes out only when this <b>changes</b>, together with the value that caused it.</p>`,
      starter: dt`
Stream<(bool high, double value)> alarm(Stream<double> values, {required double on, required double off}) async* {
}

Future<void> main() async {
  print(await alarm(Stream.fromIterable([24, 30, 28, 31, 25]), on: 30, off: 25).toList());
}`,
      hint: 'var high = false; await for (final v in values) { final next = v >= on || (high && v > off); if (next != high) { high = next; yield (high, v); } }',
      solution: dt`
Stream<(bool high, double value)> alarm(Stream<double> values, {required double on, required double off}) async* {
  var high = false;
  await for (final v in values) {
    final next = v >= on || (high && v > off);
    if (next != high) {
      high = next;
      yield (high, v);
    }
  }
}

Future<void> main() async {
  print(await alarm(Stream.fromIterable([24, 30, 28, 31, 25]), on: 30, off: 25).toList());
}`,
      tests: dt`
Future<List<(bool, double)>> run(List<double> v) => alarm(Stream.fromIterable(v), on: 30, off: 25).toList();
test('only changes', () async { expect(await run([24, 30, 28, 31, 25, 24, 29]), [(true, 30.0), (false, 25.0)]); });
test('dancing around the limit', () async { expect(await run([29.9, 30.1, 29.8, 30.2, 29.9]), [(true, 30.1)]); });
test('never high', () async { expect(await run([1, 2, 3]), []); });`
    }
  ],
  quiz: [
    { q: 'Why does the alarm have two limits?', options: ['For two sensors', 'So that a value dancing around the limit does not cause a new alarm each time', 'Because of rounding', 'To be faster'], answer: 1, explain: 'Between the limits, the state stays as it is.' },
    { q: 'How does the program notice that a sensor is silent?', options: ['The stream sends an error', 'A timer that is started again with each value runs out', '<code>onDone</code> is called', 'With an isolate'], answer: 1, explain: 'Silence is not an event. You have to make one out of it.' },
    { q: 'Why is <code>events</code> a broadcast stream?', options: ['It is faster', 'Several parts of the program want to listen', 'Because it has to store values', 'Otherwise <code>add</code> does not work'], answer: 1, explain: 'For the current values, there is the getter <code>latest</code>.' },
    { q: 'What belongs into <code>close()</code>?', options: ['Only <code>print(\'bye\')</code>', 'Cancelling subscriptions, stopping timers, closing the controller', 'Deleting the values', 'Nothing, Dart tidies up'], answer: 1, explain: 'An active timer or subscription keeps the object alive.' }
  ],
  project: {
    id: 'db-project',
    title: 'Capstone: The live dashboard',
    instructions: `<p>Write the class <code>Dashboard({Map&lt;String, Limits&gt; limits, Duration silentAfter})</code> with <code>typedef Limits = ({double on, double off});</code> and 3 seconds as the default for <code>silentAfter</code>.</p>
      <ol><li><code>void attach(Stream&lt;String&gt; lines)</code> listens to one more source. Any number of sources, and one source may send several sensors.</li><li><code>Stream&lt;String&gt; get events</code>: a broadcast stream with the messages <code>temp high 31.5</code>, <code>temp normal 24.0</code> (with one decimal, only for sensors with limits), <code>temp silent</code>, <code>temp back</code> and <code>bad line "…"</code>.</li><li>A sensor is silent if no value has come from it for <code>silentAfter</code>. This is reported once. With the next value comes <code>temp back</code>, and after that possibly a message about the value.</li><li><code>Map&lt;String, double&gt; get latest</code> gives the last value of each sensor, and <code>double? average(String name)</code> the mean of its last <b>five</b> values, or <code>null</code> for an unknown one.</li><li><code>Future&lt;void&gt; close()</code> ends everything: no more messages, no timer keeps running, the stream <code>events</code> ends. Values that come later are ignored. If <code>close</code> is called twice, that does no harm.</li></ol>`,
    starter: dt`
typedef Limits = ({double on, double off});

class Dashboard {
}

void main() {
}`,
    hint: 'class _Sensor { final last = <double>[]; bool high = false, silent = false; Timer? timer; }. In the dashboard: a Map<String, _Sensor>, a list of subscriptions, and StreamController<String>.broadcast(). In close: cancel all, then close the controller.',
    solution: dt`
import 'dart:async';

typedef Limits = ({double on, double off});

class _Sensor {
  final last = <double>[];
  bool high = false, silent = false;
  Timer? timer;
}

class Dashboard {
  final Map<String, Limits> limits;
  final Duration silentAfter;
  final _sensors = <String, _Sensor>{};
  final _sources = <StreamSubscription<String>>[];
  final _events = StreamController<String>.broadcast();
  static final _line = RegExp(r'^\s*([a-z]+)\s*=\s*(-?\d+(?:\.\d+)?)\s*$');

  Dashboard({this.limits = const {}, this.silentAfter = const Duration(seconds: 3)});

  Stream<String> get events => _events.stream;

  Map<String, double> get latest => {
    for (final MapEntry(:key, :value) in _sensors.entries) key: value.last.last,
  };

  double? average(String name) => switch (_sensors[name]?.last) {
    null => null,
    final last => last.reduce((a, b) => a + b) / last.length,
  };

  void attach(Stream<String> lines) => _sources.add(lines.listen(_read));

  void _read(String line) {
    if (_events.isClosed) return;
    if (_line.firstMatch(line) case final m?) {
      _take(m[1]!, double.parse(m[2]!));
    } else {
      _events.add('bad line "$line"');
    }
  }

  void _take(String name, double value) {
    final sensor = _sensors.putIfAbsent(name, _Sensor.new);
    sensor.last.add(value);
    if (sensor.last.length > 5) sensor.last.removeAt(0);

    sensor.timer?.cancel();
    sensor.timer = Timer(silentAfter, () {
      sensor.silent = true;
      _events.add('$name silent');
    });
    if (sensor.silent) {
      sensor.silent = false;
      _events.add('$name back');
    }

    if (limits[name] case (:final on, :final off)) {
      final high = value >= on || (sensor.high && value > off);
      if (high != sensor.high) {
        sensor.high = high;
        _events.add('$name \${high ? 'high' : 'normal'} \${value.toStringAsFixed(1)}');
      }
    }
  }

  Future<void> close() async {
    for (final sensor in _sensors.values) {
      sensor.timer?.cancel();
    }
    await [for (final s in _sources) s.cancel()].wait;
    await _events.close();
  }
}

Future<void> main() async {
  final board = Dashboard(limits: {'temp': (on: 30, off: 25)});
  board.events.listen(print);
  final box = StreamController<String>();
  board.attach(box.stream);
  for (final line in ['temp=24', 'temp=31.5', 'te%p=?', 'temp=28', 'temp=24']) {
    box.add(line);
    await Future.delayed(Duration(seconds: 1));
  }
  await Future.delayed(Duration(seconds: 4));
  print(board.latest);
  await board.close();
}`,
    tests: dt`
import 'dart:async';
Future<void> s(num seconds) => pause((seconds * 1000).round());
(Dashboard, StreamController<String>, List<String>) make() { final d = Dashboard(limits: {'temp': (on: 30, off: 25)}); final c = StreamController<String>(); final log = <String>[]; d.events.listen(log.add, onDone: () => log.add('done')); d.attach(c.stream); return (d, c, log); }
test('high and normal', () async { final (d, c, log) = make(); for (final v in [24, 31.5, 29, 31, 24, 99]) c.add('temp=$v'); c..add('volt=999')..add('what?'); await s(0.1); expect(log, ['temp high 31.5', 'temp normal 24.0', 'temp high 99.0', 'bad line "what?"']); await d.close(); });
test('silent and back', () async { final (d, c, log) = make(); c.add('volt=1'); await s(2); c.add('volt=2'); await s(2); expect(log, []); await s(6); expect(log, ['volt silent']); c.add('volt=3'); await s(0.1); expect(log, ['volt silent', 'volt back']); await d.close(); });
test('values and mean', () async { final (d, c, _) = make(); final second = StreamController<String>(); d.attach(second.stream); for (var i = 1; i <= 7; i++) c.add('temp=$i'); second.add('volt=12.5'); await s(0.1); expect(d.latest, {'temp': 7.0, 'volt': 12.5}); expect((d.average('temp'), d.average('volt'), d.average('x')), (5.0, 12.5, null)); await d.close(); });
test('close ends everything', () async { final (d, c, log) = make(); c.add('temp=1'); await s(0.1); await d.close(); c.add('temp=99'); await s(5); expect(log, ['done']); await d.close(); });
test('several listeners', () async { final (d, c, log) = make(); final more = <String>[]; d.events.listen(more.add); c.add('temp=40'); await s(0.1); expect(more, log); await d.close(); });`
  }
});
