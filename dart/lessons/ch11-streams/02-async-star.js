window.LESSONS.push({
  id: 'async-star',
  title: 'Making Streams with async*',
  summary: 'A generator that is allowed to wait.',
  sections: [
    {
      heading: 'The fourth kind of function',
      html: `
        <p>You know <code>sync*</code>: it hands out values with <code>yield</code>. <code>async*</code> does the same, and may use <code>await</code> in between. The result is a <code>Stream</code>.</p>`,
      examples: [
        { code: dt`
Stream<int> countdown(int from) async* {
  for (var i = from; i > 0; i--) {
    yield i;
    await Future.delayed(Duration(seconds: 1));
  }
}

void main() async {
  await for (final n in countdown(3)) {
    print(n);
  }
  print('go!');
}` }
      ]
    },
    {
      heading: 'Ask again and again',
      html: `
        <p>A frequent use: something can only be asked, but you want to be told. So the generator asks at regular intervals and passes on only what is new.</p>`,
      examples: [
        { code: dt`
var _n = 0;
Future<int> askPlatform() async => [4, 4, 7][_n++ % 3];

Stream<int> platformChanges() async* {
  int? last;
  for (var i = 0; i < 3; i++) {
    final now = await askPlatform();
    if (now != last) yield now;
    last = now;
    await Future.delayed(Duration(seconds: 10));
  }
}

void main() async {
  await for (final p in platformChanges()) print('platform $p');
}` }
      ]
    },
    {
      heading: 'Working on another stream',
      html: `
        <p>Read with <code>await for</code>, hand out with <code>yield</code>. This is how you build your own processing step. <code>yield*</code> passes on a whole stream.</p>`,
      examples: [
        { code: dt`
Stream<String> numbered(Stream<String> lines) async* {
  var n = 1;
  await for (final line in lines) {
    yield '\${n++}: $line';
  }
}

Stream<String> page() async* {
  yield 'Departures';
  yield* numbered(Stream.fromIterable(['Oslo', 'Voss']));
}

void main() async => print(await page().toList());` }
      ]
    },
    {
      heading: 'It stops when nobody listens',
      html: `
        <p>If the listener cancels, the generator ends at its next <code>yield</code>. <code>finally</code> blocks still run, so files and connections can be closed.</p>`,
      examples: [
        { code: dt`
Stream<int> sensor() async* {
  try {
    for (var i = 1; ; i++) {
      await Future.delayed(Duration(seconds: 1));
      yield i;
    }
  } finally {
    print('sensor off');
  }
}

void main() async {
  await for (final v in sensor()) {
    print(v);
    if (v == 2) break;
  }
  print('end');
}` }
      ]
    },
    {
      heading: 'Errors',
      html: `
        <p>If an exception is thrown inside, it travels down the stream to the listener, and the stream is over.</p>`,
      examples: [
        { code: dt`
Stream<int> shaky() async* {
  yield 1;
  throw StateError('cable broken');
}

void main() async {
  try {
    await for (final v in shaky()) print(v);
  } on StateError catch (e) {
    print('error: \${e.message}');
  }
}` }
      ],
      tip: '<code>async*</code> is the first choice for your own streams. Only when values come from outside, such as from callbacks, do you need a <code>StreamController</code> (lesson 11.4).'
    }
  ],
  exercises: [
    {
      id: 'as-ticker',
      title: 'A departure board',
      instructions: `<p>Write <code>board(List&lt;String&gt; trains, Duration gap)</code>. It hands out the first train immediately and each further one after <code>gap</code>, but without waiting after the last one.</p>`,
      starter: dt`
void main() async {
  // await for (final t in board(['a', 'b'], Duration(seconds: 1))) print(t);
}`,
      hint: 'for (final (i, t) in trains.indexed) { if (i > 0) await Future.delayed(gap); yield t; }',
      solution: dt`
Stream<String> board(List<String> trains, Duration gap) async* {
  for (final (i, t) in trains.indexed) {
    if (i > 0) await Future.delayed(gap);
    yield t;
  }
}

void main() async {
  await for (final t in board(['a', 'b'], Duration(seconds: 1))) print(t);
}`,
      tests: dt`
test('all of them', () async { expect(await board(['a', 'b', 'c'], Duration(seconds: 1)).toList(), ['a', 'b', 'c']); });
test('the timing', () async { final ms = await elapsed(() => board(['a', 'b', 'c'], Duration(seconds: 1)).toList()); expectTrue(ms >= 1900 && ms < 2500, 'Three trains need two gaps, so 2 seconds. It took $ms ms.'); });`
    },
    {
      id: 'as-pairs',
      title: 'Changes',
      instructions: `<p>Write <code>changes(Stream&lt;int&gt; values)</code>. For each value from the second on, it hands out the difference to the one before. From 5, 8, 6 come 3 and -2.</p>`,
      starter: dt`
void main() async {
  // print(await changes(Stream.fromIterable([5, 8, 6])).toList());
}`,
      hint: 'int? last; await for (final v in values) { if (last != null) yield v - last; last = v; }',
      solution: dt`
Stream<int> changes(Stream<int> values) async* {
  int? last;
  await for (final v in values) {
    if (last != null) yield v - last;
    last = v;
  }
}

void main() async {
  print(await changes(Stream.fromIterable([5, 8, 6])).toList());
}`,
      tests: dt`
test('differences', () async { expect(await changes(Stream.fromIterable([5, 8, 6])).toList(), [3, -2]); });
test('too few', () async { expect(await changes(Stream.fromIterable([5])).toList(), []); expect(await changes(Stream<int>.empty()).toList(), []); });`
    }
  ],
  quiz: [
    { q: 'What does an <code>async*</code> function return?', options: ['A <code>Future&lt;List&gt;</code>', 'A <code>Stream</code>', 'An <code>Iterable</code>', 'An <code>async</code> Iterable'], answer: 1, explain: '<code>sync*</code> gives an Iterable, <code>async*</code> a stream.' },
    { q: 'What may <code>async*</code> do that <code>sync*</code> may not?', options: ['<code>yield</code>', '<code>await</code>', '<code>return</code>', 'Loops'], answer: 1, explain: 'It can wait between two values.' },
    { q: 'The listener cancels. What happens in the generator?', options: ['It goes on to its end', 'It ends at the next <code>yield</code>, and <code>finally</code> still runs', 'It throws an exception to the listener', 'It starts again'], answer: 1, explain: 'So you can clean up safely.' },
    { q: 'What does <code>yield* other</code> do in an <code>async*</code> function?', options: ['It hands out the stream as one value', 'It passes on all values of the stream <code>other</code>', 'It waits for the last value', 'It repeats the last value'], answer: 1, explain: 'With the star, everything inside is passed on.' }
  ]
});
