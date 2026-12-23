window.LESSONS.push({
  id: 'when-isolates',
  title: 'When to Use Which?',
  summary: 'Async, small pieces, one isolate, or a worker who stays.',
  sections: [
    {
      heading: 'First measure',
      html: `
        <p>"It feels slow" is not a measurement. Take a <code>Stopwatch</code> and find out <b>where</b> the time goes: waiting or calculating? With real data, not with three entries.</p>`,
      examples: [
        { noRun: true, code: dt`
void main() async {
  final watch = Stopwatch()..start();
  final text = await File('trains.json').readAsString();
  print('waiting: \${watch.elapsedMilliseconds} ms');       // 3 ms

  watch.reset();
  final trains = jsonDecode(text);
  print('calculating: \${watch.elapsedMilliseconds} ms');   // 410 ms
}` }
      ]
    },
    {
      heading: 'Waiting: async is enough',
      html: `
        <p>Network, files, databases, timers. The work happens elsewhere, your program only waits. An isolate would wait just as long.</p>`
    },
    {
      heading: 'Calculating, but it can be divided',
      html: `
        <p>Can the work be cut into small pieces, and is it all right if it takes a little longer? Then let others through in between. This also works on the web.</p>`,
      examples: [
        { code: dt`
Future<int> sumInPieces(List<int> numbers, {int piece = 1000}) async {
  var sum = 0;
  for (var i = 0; i < numbers.length; i += piece) {
    for (final n in numbers.skip(i).take(piece)) sum += n;
    await Future.delayed(Duration.zero);
  }
  return sum;
}

void main() async {
  final f = sumInPieces(List.filled(5000, 2));
  print('others can work');
  print(await f);
}` }
      ]
    },
    {
      heading: 'Calculating, once',
      html: `
        <p>Parsing one large file, one picture: <code>Isolate.run</code>. It is the right answer in most cases where an isolate is needed at all.</p>`
    },
    {
      heading: 'Calculating, again and again',
      html: `
        <p>Many jobs in a row, or a large preparation that should not be repeated each time, such as loading a dictionary: a worker with ports who stays.</p>`
    },
    {
      heading: 'Think first, then parallel',
      html: `
        <p>A better method often beats a second isolate. If a loop searches a list a thousand times, a <code>Set</code> or <code>Map</code> helps more than all the cores together.</p>`,
      examples: [
        { code: dt`
void main() {
  final all = List.generate(2000, (i) => i * 3);
  final wanted = List.generate(2000, (i) => i * 2);

  var steps = 0;
  for (final w in wanted.take(100)) {
    for (final a in all) {
      steps++;
      if (a == w) break;
    }
  }
  final set = all.toSet();
  final hits = wanted.take(100).where(set.contains).length;
  print('$hits hits: list $steps steps, set 100 steps');
}` }
      ],
      tip: 'If you use isolates, keep the messages small and the jobs large. Copying ten megabytes to save two milliseconds is a bad bargain.'
    }
  ],
  exercises: [
    {
      id: 'wh-pieces',
      title: 'Work in pieces',
      instructions: `<p>Write <code>mapInPieces&lt;T, R&gt;(List&lt;T&gt; items, R Function(T) work, {int piece = 10})</code>. It works through all elements in order, and after every <code>piece</code> elements lets others through with <code>await Future.delayed(Duration.zero)</code>.</p>`,
      starter: dt`
void main() async {
  // print(await mapInPieces([1, 2, 3], (n) => n * 2, piece: 2));
}`,
      hint: 'final result = <R>[]; for (final x in items) { result.add(work(x)); if (result.length % piece == 0) await Future.delayed(Duration.zero); }',
      solution: dt`
Future<List<R>> mapInPieces<T, R>(List<T> items, R Function(T) work, {int piece = 10}) async {
  final result = <R>[];
  for (final x in items) {
    result.add(work(x));
    if (result.length % piece == 0) await Future.delayed(Duration.zero);
  }
  return result;
}

void main() async {
  print(await mapInPieces([1, 2, 3], (n) => n * 2, piece: 2));
}`,
      tests: dt`
test('all in order', () async { expect(await mapInPieces([1, 2, 3], (n) => n * 2, piece: 2), [2, 4, 6]); });
test('others get through', () async { var other = 0, seen = <int>[]; void tick() { other++; if (other < 50) Future.delayed(Duration.zero, tick); } tick(); await mapInPieces(List.generate(40, (i) => i), (n) { seen.add(other); return n; }); expectTrue(seen.toSet().length >= 3, 'Nobody got through in between.'); });`
    },
    {
      id: 'wh-faster',
      title: 'Think first',
      instructions: `<p><code>missing</code> returns all wanted numbers that are not in stock. It is slow because <code>contains</code> searches the list again and again. Make it fast, without isolates.</p>`,
      starter: dt`
List<int> missing(List<int> wanted, List<int> stock) =>
    wanted.where((w) => !stock.contains(w)).toList();

void main() {
  print(missing([1, 2, 3], [2]));
}`,
      hint: 'final inStock = stock.toSet(); outside of the where',
      solution: dt`
List<int> missing(List<int> wanted, List<int> stock) {
  final inStock = stock.toSet();
  return wanted.where((w) => !inStock.contains(w)).toList();
}

void main() {
  print(missing([1, 2, 3], [2]));
}`,
      tests: dt`
test('right', () { expect(missing([1, 2, 3], [2]), [1, 3]); expect(missing([], [1]), []); });
test('with a set', () { uses(r'toSet\(\)|Set\.of|Set\.from|\{\s*\.\.\.\s*stock', 'Make a set out of the stock.'); avoids('Isolate', 'It works without isolates.'); });`
    }
  ],
  quiz: [
    { q: 'A request to a server takes three seconds. What do you take?', options: ['<code>await</code>', '<code>Isolate.run</code>', 'A worker with ports', 'A faster computer'], answer: 0, explain: 'Your program only waits.' },
    { q: 'One large picture has to be made smaller. What fits best?', options: ['<code>scheduleMicrotask</code>', '<code>Isolate.run</code>', 'A stream', '<code>Future.wait</code>'], answer: 1, explain: 'One job, one result.' },
    { q: 'When is a worker that stays worth it?', options: ['Always', 'With many jobs in a row, or an expensive preparation', 'With a single job', 'When the network is slow'], answer: 1, explain: 'Then you save the start each time.' },
    { q: 'What should come before any isolate?', options: ['More memory', 'Measuring, and a look at the method itself', 'A <code>Completer</code>', 'A package'], answer: 1, explain: 'A <code>Set</code> instead of a <code>List</code> often gains more than all the cores.' }
  ]
});
