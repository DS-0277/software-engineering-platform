window.LESSONS.push({
  id: 'stream-control',
  title: 'Pausing, Errors and Combining',
  summary: 'Slow down, survive errors, and bring several streams together.',
  sections: [
    {
      heading: 'Pause',
      html: `
        <p>A subscription can be paused. A generator then stops at its next <code>yield</code>, and a controller collects the values. With <code>await for</code> this happens by itself: while the body of the loop is waiting, the stream is paused.</p>
        <p>See how the generator waits for the slow reader. Nothing piles up.</p>`,
      examples: [
        { code: dt`
Stream<int> fast() async* {
  for (var i = 1; i <= 3; i++) {
    print('  made $i');
    yield i;
  }
}

void main() async {
  await for (final n in fast()) {
    await Future.delayed(Duration(seconds: 1));
    print('used $n');
  }
}` }
      ]
    },
    {
      heading: 'Errors on the way',
      html: `
        <p>An error in a stream is a message like any other. It can be handled with <code>onError</code> or <code>handleError</code>. A controller may even go on afterwards. A generator is over after an exception.</p>
        <p>Without a handler, the error counts as unhandled, as with a Future that nobody awaits.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

void main() async {
  final c = StreamController<int>();
  c.stream
      .handleError((e) => print('ignored: $e'), test: (e) => e is FormatException)
      .listen((n) => print('value $n'), onDone: () => print('end'));
  c.add(1);
  c.addError(FormatException('noise'));
  c.add(2);
  await c.close();
}` }
      ]
    },
    {
      heading: 'Too long without news',
      html: `
        <p><code>timeout</code> reports an error if there is silence for too long. Or it does something else, such as closing.</p>`,
      examples: [
        { code: dt`
Stream<String> quiet() async* {
  yield 'hello';
  await Future.delayed(Duration(seconds: 30));
  yield 'too late';
}

void main() async {
  final s = quiet().timeout(Duration(seconds: 5), onTimeout: (sink) {
    sink.add('no news');
    sink.close();
  });
  print(await s.toList());
}` }
      ]
    },
    {
      heading: 'Search while typing',
      html: `
        <p>The classic: do not ask the server after every letter, but only when the person stops typing for a moment. This is called <b>debounce</b>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

extension Debounce<T> on Stream<T> {
  Stream<T> debounce(Duration d) {
    Timer? timer;
    final c = StreamController<T>();
    final sub = listen((x) {
      timer?.cancel();
      timer = Timer(d, () => c.add(x));
    });
    c.onCancel = () {
      timer?.cancel();
      return sub.cancel();
    };
    return c.stream;
  }
}

void main() async {
  final typing = StreamController<String>();
  typing.stream.debounce(Duration(milliseconds: 300)).listen((q) => print('search "$q"'));
  for (final q in ['O', 'Os', 'Osl', 'Oslo']) {
    typing.add(q);
    await Future.delayed(Duration(milliseconds: 100));
  }
}` }
      ]
    },
    {
      heading: 'Several into one',
      html: `
        <p>There is no <code>merge</code> in the standard library, but it is only a few lines long. In real projects, take <code>StreamGroup.merge</code> from the package <code>async</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Stream<T> merge<T>(List<Stream<T>> all) {
  final c = StreamController<T>();
  var open = all.length;
  for (final s in all) {
    s.listen(c.add, onError: c.addError, onDone: () {
      if (--open == 0) c.close();
    });
  }
  return c.stream;
}

Stream<String> every(int s, String n) =>
    Stream.periodic(Duration(seconds: s), (i) => '$n\${i + 1}').take(2);

void main() async => print(await merge([every(2, 'a'), every(3, 'b')]).toList());` }
      ],
      tip: 'A long chain with timers and controllers is hard to test. Give each step a name, such as <code>debounce</code>, and test it on its own with <code>fake_async</code> (lesson 14.2).'
    }
  ],
  exercises: [
    {
      id: 'ct-throttle',
      title: 'Not too often',
      instructions: `<p>Write an extension method <code>throttle(Duration d)</code> on <code>Stream&lt;T&gt;</code>. It lets the first value through and then ignores everything that comes less than <code>d</code> after the last one that passed. Use a <code>Stopwatch</code> or <code>DateTime.now()</code>.</p>`,
      starter: dt`
void main() async {
}`,
      hint: 'In an async*: Stopwatch? w; await for (final x in this) { if (w == null || w.elapsed >= d) { w = Stopwatch()..start(); yield x; } }',
      solution: dt`
extension Throttle<T> on Stream<T> {
  Stream<T> throttle(Duration d) async* {
    Stopwatch? since;
    await for (final x in this) {
      if (since == null || since.elapsed >= d) {
        since = Stopwatch()..start();
        yield x;
      }
    }
  }
}

void main() async {
  final fast = Stream.periodic(Duration(milliseconds: 400), (i) => i).take(8);
  print(await fast.throttle(Duration(seconds: 1)).toList());
}`,
      tests: dt`
test('every second', () async { final fast = Stream.periodic(Duration(milliseconds: 400), (i) => i).take(8); expect(await fast.throttle(Duration(seconds: 1)).toList(), [0, 3, 6]); });
test('slow ones pass', () async { expect(await Stream.periodic(Duration(seconds: 2), (i) => i).take(3).throttle(Duration(seconds: 1)).toList(), [0, 1, 2]); });`
    },
    {
      id: 'ct-parse',
      title: 'Survive bad data',
      instructions: `<p>Complete <code>numbers(Stream&lt;String&gt; texts)</code>. It hands out the numbers. For a text that is not a number, it prints <code>skipped &lt;text&gt;</code> and goes on.</p>`,
      starter: dt`
Stream<int> numbers(Stream<String> texts) => texts.map(int.parse);

void main() async {
  print(await numbers(Stream.fromIterable(['1', 'x', '3'])).toList());
}`,
      hint: 'async* with await for: final n = int.tryParse(t); if (n == null) print(\'skipped $t\'); else yield n;',
      solution: dt`
Stream<int> numbers(Stream<String> texts) async* {
  await for (final t in texts) {
    final n = int.tryParse(t);
    if (n == null) {
      print('skipped $t');
    } else {
      yield n;
    }
  }
}

void main() async {
  print(await numbers(Stream.fromIterable(['1', 'x', '3'])).toList());
}`,
      tests: dt`
test('goes on', () async { late List<int> got; final text = await printedAsync(() async { got = await numbers(Stream.fromIterable(['1', 'x', '3', ''])).toList(); }); expect(got, [1, 3]); expectContains(text, 'skipped x'); });`
    }
  ],
  quiz: [
    { q: 'The body of an <code>await for</code> waits for a second. What does the stream do meanwhile?', options: ['It goes on, and values are lost', 'It is paused', 'It ends', 'It throws'], answer: 1, explain: 'The reader sets the pace.' },
    { q: 'What is debounce good for?', options: ['To repeat values', 'To wait until there is silence for a moment, and only then to act', 'To sort values', 'To catch errors'], answer: 1, explain: 'The search field is the best-known example.' },
    { q: 'An error arrives in a stream and there is no <code>onError</code>. What happens?', options: ['It is ignored', 'It counts as an unhandled error', 'The stream starts again', 'It becomes null'], answer: 1, explain: 'With <code>await for</code> you can catch it with <code>try</code>.' },
    { q: 'What does an <code>async*</code> generator do after an exception inside?', options: ['It goes on with the next value', 'It passes the error on and is finished', 'It starts again', 'It waits'], answer: 1, explain: 'To go on, catch the error inside the generator.' }
  ]
});
