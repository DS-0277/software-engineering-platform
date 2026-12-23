window.LESSONS.push({
  id: 'reading-streams',
  title: 'Reading Streams',
  summary: 'Many values, one after the other, over time.',
  sections: [
    {
      heading: 'A Future with many answers',
      html: `
        <p>A Future brings one value. But some things keep coming: clicks, lines of a file, positions, messages. For these there is the <b>stream</b>. Compare the four: <table class="tbl"><tr><th></th><th>one value</th><th>many values</th></tr><tr><td>now</td><td><code>int</code></td><td><code>Iterable&lt;int&gt;</code></td></tr><tr><td>later</td><td><code>Future&lt;int&gt;</code></td><td><code>Stream&lt;int&gt;</code></td></tr></table></p>`
    },
    {
      heading: 'await for',
      html: `
        <p><code>await for</code> is a loop that waits for each value. It ends when the stream ends. Like <code>await</code>, it needs an <code>async</code> function.</p>
        <p>How <code>async*</code> works is the subject of the next lesson.</p>`,
      examples: [
        { code: dt`
Stream<String> arrivals() async* {
  for (final train in ['Comet', 'Owl', 'Swift']) {
    await Future.delayed(Duration(seconds: 1));
    yield train;
  }
}

void main() async {
  await for (final train in arrivals()) {
    print('$train arrives');
  }
  print('no more trains');
}` }
      ]
    },
    {
      heading: 'listen',
      html: `
        <p>With <code>listen</code> you register functions instead: for each value, for an error, and for the end. The code goes on at once. You get back a <b>subscription</b>, with which you can stop listening.</p>`,
      examples: [
        { code: dt`
void main() async {
  final clock = Stream.periodic(Duration(seconds: 1), (i) => i + 1);
  final sub = clock.listen((n) => print('tick $n'));
  print('listening');
  await Future.delayed(Duration(milliseconds: 3500));
  await sub.cancel();
  print('stopped');
}` }
      ],
      tip: 'Whoever calls <code>listen</code> must also call <code>cancel</code> at some point. A forgotten subscription keeps running and holds on to everything it refers to. <code>await for</code> cleans up by itself, also at <code>break</code> and <code>return</code>.'
    },
    {
      heading: 'Nothing flows without a listener',
      html: `
        <p>An ordinary stream starts only when somebody listens, similar to a lazy iterable. And it can be listened to <b>only once</b>.</p>
        <p>Call <code>numbers()</code> again to get a new stream. More about this in lesson 11.5.</p>`,
      examples: [
        { expectError: true, code: dt`
Stream<int> numbers() async* {
  print('start');
  yield 1;
}

void main() async {
  final s = numbers();
  print('nothing yet');
  await for (final n in s) print(n);
  await for (final n in s) print(n);
}` }
      ]
    },
    {
      heading: 'All at once',
      html: `
        <p>Methods such as <code>toList</code>, <code>first</code>, <code>last</code>, <code>length</code>, <code>fold</code> and <code>join</code> collect the stream into a Future. Careful with streams that never end: <code>toList</code> would wait for ever.</p>`,
      examples: [
        { code: dt`
void main() async {
  final s = Stream.fromIterable([4, 8, 15]);
  print(await s.toList());
  print(await Stream.fromIterable([4, 8, 15]).fold<int>(0, (a, b) => a + b));
  print(await Stream.periodic(Duration(seconds: 1), (i) => i * i).take(4).toList());
}` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <p>Do you want to work through the values and then go on? Take <code>await for</code>. Should something run beside it, for as long as a page is open? Take <code>listen</code>.</p>`
    }
  ],
  exercises: [
    {
      id: 'rs-until',
      title: 'Listen until it comes',
      instructions: `<p>Complete <code>waitFor(Stream&lt;String&gt; trains, String name)</code>. It returns how many trains came <b>before</b> the one you are looking for. If it never comes, return -1. Use <code>await for</code>.</p>`,
      starter: dt`
Future<int> waitFor(Stream<String> trains, String name) async {
  return -1;
}

void main() async {
  print(await waitFor(Stream.fromIterable(['Comet', 'Owl', 'Swift']), 'Swift'));
}`,
      hint: 'var n = 0; await for (final t in trains) { if (t == name) return n; n++; } return -1;',
      solution: dt`
Future<int> waitFor(Stream<String> trains, String name) async {
  var before = 0;
  await for (final train in trains) {
    if (train == name) return before;
    before++;
  }
  return -1;
}

void main() async {
  print(await waitFor(Stream.fromIterable(['Comet', 'Owl', 'Swift']), 'Swift'));
}`,
      tests: dt`
test('found and not found', () async { expect(await waitFor(Stream.fromIterable(['a', 'b', 'c']), 'c'), 2); expect(await waitFor(Stream.fromIterable(['a']), 'z'), -1); });
test('stops at the train', () async { final f = waitFor(Stream.periodic(Duration(seconds: 1), (i) => 't$i'), 't2'); expect(await f.timeout(Duration(seconds: 10), onTimeout: () => -99), 2); });`
    },
    {
      id: 'rs-average',
      title: 'An average, live',
      instructions: `<p>Complete <code>averages(Stream&lt;int&gt; values)</code>. With <code>listen</code>, print after each value the average so far with one decimal. At the end of the stream print <code>done</code>. The function returns nothing.</p>`,
      starter: dt`
void averages(Stream<int> values) {
}

void main() {
  averages(Stream.fromIterable([10, 20, 60]));
}`,
      hint: 'values.listen((v) { sum += v; n++; print((sum / n).toStringAsFixed(1)); }, onDone: () => print(\'done\'));',
      solution: dt`
void averages(Stream<int> values) {
  var sum = 0, n = 0;
  values.listen((v) {
    sum += v;
    n++;
    print((sum / n).toStringAsFixed(1));
  }, onDone: () => print('done'));
}

void main() {
  averages(Stream.fromIterable([10, 20, 60]));
}`,
      tests: dt`
test('live', () async { expect((await printedAsync(() async { averages(Stream.fromIterable([10, 20, 60])); await pause(100); })).trim().split('\n'), ['10.0', '15.0', '30.0', 'done']); });`
    }
  ],
  quiz: [
    { q: 'What is the difference between a Future and a Stream?', options: ['A stream is faster', 'A Future brings one value, a stream any number of them', 'A stream cannot fail', 'None'], answer: 1, explain: 'Both bring their values later.' },
    { q: 'When does an ordinary stream begin to deliver?', options: ['When it is created', 'When somebody listens', 'After one second', 'When the program ends'], answer: 1, explain: 'Without a listener, nothing flows.' },
    { q: 'What do you do with the subscription from <code>listen</code>?', options: ['Nothing', 'Cancel it when you no longer need the values', 'Return it to the stream', 'Print it'], answer: 1, explain: 'Otherwise it goes on for ever.' },
    { q: 'What does <code>await for</code> do at <code>break</code>?', options: ['The stream goes on in the background', 'It leaves the loop and cancels the subscription', 'An error', 'It waits for the end of the stream'], answer: 1, explain: 'It cleans up by itself.' }
  ]
});
