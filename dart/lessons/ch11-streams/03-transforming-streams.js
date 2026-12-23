window.LESSONS.push({
  id: 'transforming-streams',
  title: 'Transforming Streams',
  summary: 'The methods you know from lists, spread out over time.',
  sections: [
    {
      heading: 'Old friends',
      html: `
        <p><code>where</code>, <code>map</code>, <code>take</code>, <code>skip</code>, <code>takeWhile</code>, <code>expand</code>: they all exist for streams too. Each returns a new stream. The difference is only that the values come when they come.</p>`,
      examples: [
        { code: dt`
void main() async {
  final temperatures = Stream.fromIterable([18, 25, 31, 22, 35]);
  await for (final t in temperatures.where((t) => t > 24).map((t) => '$t degrees').take(2)) {
    print(t);
  }
}` }
      ]
    },
    {
      heading: 'Only what is new',
      html: `
        <p><code>distinct</code> leaves out a value that is equal to the one directly before it. Useful for everything that keeps reporting the same.</p>`,
      examples: [
        { code: dt`
void main() async {
  final platform = Stream.fromIterable([4, 4, 4, 7, 7, 4]);
  print(await platform.distinct().toList());
}` }
      ]
    },
    {
      heading: 'Steps that take time',
      html: `
        <p><code>asyncMap</code> waits for a Future for each value. The order is kept, and the next value has its turn only when this one is finished. <code>asyncExpand</code> turns each value into a stream of its own.</p>`,
      examples: [
        { code: dt`
Future<String> lookUp(int id) => Future.delayed(Duration(seconds: 1), () => 'train $id');

void main() async {
  final watch = Stopwatch()..start();
  await for (final t in Stream.fromIterable([7, 8]).asyncMap(lookUp)) {
    print('$t after \${watch.elapsed.inSeconds} s');
  }
}` }
      ]
    },
    {
      heading: 'transform',
      html: `
        <p>For larger steps there is <code>transform</code>, with a <code>StreamTransformer</code>. The best-known ones are in <code>dart:convert</code>: bytes to text, text to lines, JSON to objects. This is the usual way to read a file line by line without loading all of it.</p>
        <p>See how the pieces were cut in the middle of the lines, and how whole lines come out.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

void main() async {
  final pieces = Stream.fromIterable(['Oslo;4', '95\nVos', 's;25\n']);
  await for (final line in pieces.transform(LineSplitter())) {
    print(line.split(';'));
  }
}` }
      ]
    },
    {
      heading: 'Your own methods',
      html: `
        <p>An extension makes your own step look like all the others.</p>`,
      examples: [
        { code: dt`
extension Pairs<T> on Stream<T> {
  Stream<(T, T)> pairwise() async* {
    T? last;
    var first = true;
    await for (final x in this) {
      if (!first) yield (last as T, x);
      last = x;
      first = false;
    }
  }
}

void main() async {
  print(await Stream.fromIterable([1, 5, 9]).pairwise().toList());
}` }
      ],
      tip: 'The package <code>stream_transform</code> has many more: <code>debounce</code>, <code>throttle</code>, <code>merge</code>, <code>combineLatest</code>. Look there before you write your own.'
    }
  ],
  exercises: [
    {
      id: 'ts-alarm',
      title: 'An alarm',
      instructions: `<p>Complete <code>alarms(Stream&lt;double&gt; temperatures)</code>. It reports only values above 30, never the same value twice in a row, as text such as <code>31.5 is too hot</code>, and stops after three alarms.</p>`,
      starter: dt`
Stream<String> alarms(Stream<double> temperatures) {
  return temperatures.map((t) => '$t');
}

void main() async {
  print(await alarms(Stream.fromIterable([20.5, 31.5, 31.5, 40.5])).toList());
}`,
      hint: 'where, distinct, map, take, in this order',
      solution: dt`
Stream<String> alarms(Stream<double> temperatures) =>
    temperatures.where((t) => t > 30).distinct().map((t) => '$t is too hot').take(3);

void main() async {
  print(await alarms(Stream.fromIterable([20.5, 31.5, 31.5, 40.5])).toList());
}`,
      tests: dt`
test('only new and hot', () async { expect(await alarms(Stream.fromIterable([20.5, 31.5, 31.5, 40.5])).toList(), ['31.5 is too hot', '40.5 is too hot']); });
test('three at most', () async { expect((await alarms(Stream.fromIterable([31.5, 32.5, 33.5, 34.5])).toList()).length, 3); });`
    },
    {
      id: 'ts-csv',
      title: 'Lines into records',
      instructions: `<p>Complete <code>read(Stream&lt;String&gt; pieces)</code>. The pieces are parts of a text with lines such as <code>Oslo;495</code>. Hand out records <code>(String, int)</code>. Skip lines that do not fit.</p>`,
      starter: dt`
import 'dart:convert';

Stream<(String, int)> read(Stream<String> pieces) async* {
}

void main() async {
  print(await read(Stream.fromIterable(['Oslo;4', '95\nrubbish\nVoss;605\n'])).toList());
}`,
      hint: 'await for (final line in pieces.transform(LineSplitter())) { if (line.split(\';\') case [final city, final m]) { final n = int.tryParse(m); if (n != null) yield (city, n); } }',
      solution: dt`
import 'dart:convert';

Stream<(String, int)> read(Stream<String> pieces) async* {
  await for (final line in pieces.transform(LineSplitter())) {
    if (line.split(';') case [final city, final minute]) {
      if (int.tryParse(minute) case final m?) yield (city, m);
    }
  }
}

void main() async {
  print(await read(Stream.fromIterable(['Oslo;4', '95\nrubbish\nVoss;605\n'])).toList());
}`,
      tests: dt`
test('cut anywhere', () async { expect(await read(Stream.fromIterable(['Oslo;4', '95\nrubbish\nVoss;605\n'])).toList(), [('Oslo', 495), ('Voss', 605)]); });
test('bad lines', () async { expect(await read(Stream.fromIterable(['a;b\n;;\nx;1'])).toList(), [('x', 1)]); });`
    }
  ],
  quiz: [
    { q: 'What does <code>[4, 4, 7, 4]</code> become after <code>distinct()</code>?', options: ['<code>[4, 7]</code>', '<code>[4, 7, 4]</code>', '<code>[7]</code>', '<code>[4, 4, 7, 4]</code>'], answer: 1, explain: 'It compares only with the value directly before.' },
    { q: '<code>stream.asyncMap(slow)</code> with three values of 1 second each: how long does it take?', options: ['1 second', '3 seconds', 'No time', 'It never ends'], answer: 1, explain: 'One after the other, in order.' },
    { q: 'What is <code>transform(LineSplitter())</code> for?', options: ['It splits lists', 'It makes whole lines out of pieces of text', 'It sorts lines', 'It counts lines'], answer: 1, explain: 'The pieces may be cut anywhere.' },
    { q: 'What does <code>where</code> return for a stream?', options: ['A list', 'A Future', 'A new stream', '<code>true</code> or <code>false</code>'], answer: 2, explain: 'So steps can be put one after the other.' }
  ]
});
