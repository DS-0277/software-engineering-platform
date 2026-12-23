window.LESSONS.push({
  id: 'broadcast',
  title: 'Single or Broadcast',
  summary: 'One listener who misses nothing, or many who hear what is being said right now.',
  sections: [
    {
      heading: 'Two kinds',
      html: `
        <p>A normal stream is a <b>letter</b>: for exactly one recipient, and nothing is lost. A broadcast stream is a <b>radio station</b>: anybody may tune in and out, and whoever tunes in late has missed the beginning.</p>
        <p>The phone came later, so it never hears of the Comet.</p>`,
      examples: [
        { expectError: true, code: dt`
import 'dart:async';

void main() {
  final c = StreamController<String>();
  c.stream.listen((s) => print('board: $s'));
  c.stream.listen((s) => print('phone: $s'));
}` },
        { code: dt`
import 'dart:async';

void main() async {
  final c = StreamController<String>.broadcast();
  c.stream.listen((s) => print('board: $s'));
  c.add('Comet, platform 4');
  await Future.delayed(Duration(seconds: 1));
  c.stream.listen((s) => print('phone: $s'));
  c.add('Owl, platform 7');
}` }
      ]
    },
    {
      heading: 'Nobody there, nothing kept',
      html: `
        <p>If nobody listens to a broadcast stream, the values are simply gone. There is no storage.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() async {
  final c = StreamController<int>.broadcast();
  c.add(1);
  c.stream.listen(print);
  c.add(2);
  print(c.hasListener);
}` }
      ]
    },
    {
      heading: 'From one to many',
      html: `
        <p><code>asBroadcastStream()</code> makes a broadcast stream out of a normal one. The source is started with the first listener.</p>`,
      examples: [
        { code: dt`
void main() async {
  final ticks = Stream.periodic(Duration(seconds: 1), (i) => i).take(3).asBroadcastStream();
  ticks.listen((n) => print('a $n'));
  ticks.where((n) => n.isEven).listen((n) => print('b $n'));
}` }
      ]
    },
    {
      heading: 'The last value for latecomers',
      html: `
        <p>Often a newcomer wants to know how things stand <b>right now</b>, and then every change. A broadcast stream alone does not do that. So keep the last value beside it, or hand it out first.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

class Status<T> {
  T _value;
  final _c = StreamController<T>.broadcast();
  Status(this._value);

  T get value => _value;
  set value(T v) {
    _value = v;
    _c.add(v);
  }

  Stream<T> get stream async* {
    yield _value;
    yield* _c.stream;
  }
}

void main() async {
  final platform = Status(4);
  platform.value = 7;
  platform.stream.listen((p) => print('platform $p'));
  await Future.delayed(Duration(seconds: 1));
  platform.value = 9;
}` }
      ]
    },
    {
      heading: 'How do I decide?',
      html: `
        <ul><li>Work that belongs together, such as the content of a file or the answer of a server: <b>single</b>.</li><li>Events that several parts of the program care about, such as clicks or a change of the user: <b>broadcast</b>.</li></ul>`,
      tip: 'The error message "Stream has already been listened to" does not mean that you must switch to broadcast. Often the better answer is: create a new stream for each listener.'
    }
  ],
  exercises: [
    {
      id: 'br-news',
      title: 'Many listeners',
      instructions: `<p>Write a class <code>News</code> with <code>publish(String)</code>, a stream <code>headlines</code> that several can listen to, and a getter <code>latest</code> (the last headline or <code>null</code>), so that latecomers can catch up.</p>`,
      starter: dt`
class News {
}

void main() {
}`,
      hint: 'final _c = StreamController<String>.broadcast(); String? latest; publish sets latest and adds.',
      solution: dt`
import 'dart:async';

class News {
  final _c = StreamController<String>.broadcast();
  String? _latest;

  String? get latest => _latest;
  Stream<String> get headlines => _c.stream;

  void publish(String text) {
    _latest = text;
    _c.add(text);
  }
}

void main() async {
  final news = News();
  news.headlines.listen((h) => print('a: $h'));
  news.publish('Snow in Oslo');
  await Future.delayed(Duration(seconds: 1));
  news.headlines.listen((h) => print('b: $h'));
  print(news.latest);
  news.publish('Sun in Voss');
}`,
      tests: dt`
test('two listeners', () async { final n = News(); final a = <String>[], b = <String>[]; expect(n.latest, null); final s1 = n.headlines.listen(a.add); n.publish('x'); await pause(10); final s2 = n.headlines.listen(b.add); expect(n.latest, 'x'); n.publish('y'); await pause(10); expect(a, ['x', 'y']); expect(b, ['y']); await s1.cancel(); await s2.cancel(); });`
    },
    {
      id: 'br-single',
      title: 'Without broadcast',
      instructions: `<p><code>report</code> listens twice to the same stream and crashes. Repair it <b>without</b> broadcast: read the stream once into a list, and calculate from that.</p>`,
      starter: dt`
Future<String> report(Stream<int> values) async {
  final count = await values.length;
  final sum = await values.fold<int>(0, (a, b) => a + b);
  return '$count values, sum $sum';
}

Stream<int> three() async* {
  yield* Stream.fromIterable([1, 2, 3]);
}

void main() async {
  print(await report(three()));
}`,
      hint: 'final all = await values.toList();',
      solution: dt`
Future<String> report(Stream<int> values) async {
  final all = await values.toList();
  final sum = all.fold(0, (a, b) => a + b);
  return '\${all.length} values, sum $sum';
}

Stream<int> three() async* {
  yield* Stream.fromIterable([1, 2, 3]);
}

void main() async {
  print(await report(three()));
}`,
      tests: dt`
test('once is enough', () async { Stream<int> gen(List<int> l) async* { for (final x in l) yield x; } expect(await report(gen([1, 2, 3])), '3 values, sum 6'); expect(await report(gen([])), '0 values, sum 0'); });
test('no broadcast', () { avoids(r'[Bb]roadcast', 'It works without.'); });`
    }
  ],
  quiz: [
    { q: 'How many listeners may a normal stream have?', options: ['As many as you like', 'One', 'Two', 'None'], answer: 1, explain: 'At the second <code>listen</code>, a <code>StateError</code> is thrown.' },
    { q: 'What does somebody hear who tunes in late to a broadcast stream?', options: ['Everything from the beginning', 'Only what comes from now on', 'Only the last value', 'Nothing'], answer: 1, explain: 'There is no storage.' },
    { q: 'What happens to values of a broadcast controller without a listener?', options: ['They are kept', 'They are lost', 'An exception', 'They are sent twice'], answer: 1, explain: 'A radio station does not wait either.' },
    { q: 'Content of a file, read line by line: which kind?', options: ['Single', 'Broadcast', 'Both', 'Neither'], answer: 0, explain: 'It belongs together, and nothing may be missing.' }
  ]
});
