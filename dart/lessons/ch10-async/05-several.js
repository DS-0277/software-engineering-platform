window.LESSONS.push({
  id: 'several-futures',
  title: 'Several Futures',
  summary: 'All together, the first one, or one after the other.',
  sections: [
    {
      heading: 'Do they need each other?',
      html: `
        <p>If the second step needs the result of the first, they have to run one after the other. If not, start them together. The mistake is easily made: two <code>await</code>s in a row look tidy, but the second only starts when the first is finished.</p>
        <p><code>Future.wait</code> takes a list and gives back a list, in the order of the input, no matter who was finished first.</p>`,
      examples: [
        { code: dt`
Future<int> price(String city) => Future.delayed(Duration(seconds: 2), () => city.length * 100);

void main() async {
  final watch = Stopwatch()..start();
  final a = await price('Oslo');
  final b = await price('Bergen');
  print('\${a + b} after \${watch.elapsed.inSeconds} s');

  watch.reset();
  final both = await Future.wait([price('Oslo'), price('Bergen')]);
  print('\${both[0] + both[1]} after \${watch.elapsed.inSeconds} s');
}` }
      ]
    },
    {
      heading: 'With different types',
      html: `
        <p>A record of Futures has a getter <code>wait</code>. The result is a record, and each part keeps its type. For two or three things, this is the nicest form.</p>`,
      examples: [
        { code: dt`
Future<int> seats() => Future.delayed(Duration(seconds: 1), () => 12);
Future<String> weather() => Future.delayed(Duration(seconds: 2), () => 'snow');

void main() async {
  final (n, w) = await (seats(), weather()).wait;
  print('\${n + 1} seats, $w');
}` }
      ]
    },
    {
      heading: 'When one of them fails',
      html: `
        <p><code>Future.wait</code> throws the <b>first</b> error. The others go on, but their results are lost. The getter <code>.wait</code> waits for all and then throws a <code>ParallelWaitError</code> with all <code>values</code> and all <code>errors</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

Future<int> load(int n) async {
  await Future.delayed(Duration(seconds: n));
  return n.isEven ? throw FormatException('bad $n') : n;
}

void main() async {
  try {
    await Future.wait([load(1), load(2), load(3)]);
  } on FormatException catch (e) {
    print('one failed: \${e.message}');
  }
  try {
    await [load(1), load(2), load(3)].wait;
  } on ParallelWaitError catch (e) {
    print(e.values);
  }
}` }
      ]
    },
    {
      heading: 'The first one wins',
      html: `
        <p><code>Future.any</code> gives the result of whoever is finished first, also if that is an error. The others are not stopped.</p>`,
      examples: [
        { code: dt`
Future<String> server(String name, int ms) =>
    Future.delayed(Duration(milliseconds: ms), () => 'answer from $name');

void main() async {
  print(await Future.any([server('Oslo', 300), server('Voss', 120)]));
}` }
      ]
    },
    {
      heading: 'Not all at once',
      html: `
        <p>1,000 requests at the same time are rude to every server. Work in groups: take ten, wait for them, take the next ten. The method <code>slices</code> from the package <code>collection</code> cuts a list like this. By hand it looks like this:</p>`,
      examples: [
        { code: dt`
Future<int> load(int id) => Future.delayed(Duration(seconds: 1), () => id * 10);

void main() async {
  final ids = [1, 2, 3, 4, 5], results = <int>[];
  for (var i = 0; i < ids.length; i += 2) {
    final group = ids.skip(i).take(2);
    results.addAll(await Future.wait(group.map(load)));
    print(results);
  }
}` }
      ],
      tip: '<code>list.map(load)</code> is lazy! The requests start only when <code>Future.wait</code> walks through it. If you use such an iterable twice, everything is loaded twice.'
    }
  ],
  exercises: [
    {
      id: 'sf-parallel',
      title: 'Faster',
      instructions: `<p><code>page</code> needs 3 seconds, because it loads everything one after the other. Make it finish in about 1 second. The result stays the same.</p>`,
      starter: dt`
Future<String> user() => Future.delayed(Duration(seconds: 1), () => 'Ada');
Future<int> points() => Future.delayed(Duration(seconds: 1), () => 40);
Future<List<String>> trips() => Future.delayed(Duration(seconds: 1), () => ['Oslo', 'Voss']);

Future<String> page() async {
  final u = await user();
  final p = await points();
  final t = await trips();
  return '$u has $p points and \${t.length} trips';
}

void main() async {
  print(await page());
}`,
      hint: 'final (u, p, t) = await (user(), points(), trips()).wait;',
      solution: dt`
Future<String> user() => Future.delayed(Duration(seconds: 1), () => 'Ada');
Future<int> points() => Future.delayed(Duration(seconds: 1), () => 40);
Future<List<String>> trips() => Future.delayed(Duration(seconds: 1), () => ['Oslo', 'Voss']);

Future<String> page() async {
  final (u, p, t) = await (user(), points(), trips()).wait;
  return '$u has $p points and \${t.length} trips';
}

void main() async {
  print(await page());
}`,
      tests: dt`
test('right and fast', () async { late String text; final ms = await elapsed(() async { text = await page(); }); expect(text, 'Ada has 40 points and 2 trips'); expectTrue(ms < 1500, 'It still takes $ms ms. Start all three together.'); });`
    },
    {
      id: 'sf-settle',
      title: 'What worked, worked',
      instructions: `<p>Write <code>successes&lt;T extends Object&gt;(List&lt;Future&lt;T&gt;&gt; all)</code>. It waits for all of them and returns a list with the values of those that worked, in order. Errors are ignored.</p>`,
      starter: dt`
void main() async {
}`,
      hint: 'Turn each Future into one that cannot fail: f.then<T?>((v) => v, onError: (_) => null). Then Future.wait and nonNulls. Or loop with try and await.',
      solution: dt`
Future<List<T>> successes<T extends Object>(List<Future<T>> all) async {
  final safe = all.map((f) => f.then<T?>((v) => v, onError: (_) => null));
  return (await Future.wait(safe)).nonNulls.toList();
}

void main() async {
  print(await successes([Future.value(1), Future<int>.error('no'), Future.value(3)]));
}`,
      tests: dt`
Future<int> later(int n, int ms, {bool bad = false}) => Future.delayed(Duration(milliseconds: ms), () => bad ? throw StateError('$n') : n);
test('only the good ones', () async { expect(await successes([later(1, 50), later(2, 10, bad: true), later(3, 20)]), [1, 3]); });
test('nothing works', () async { expect(await successes([later(1, 5, bad: true)]), []); expect(await successes(<Future<int>>[]), []); });`
    }
  ],
  quiz: [
    { q: 'Two independent requests of 2 seconds each, with two <code>await</code>s in a row. How long does it take?', options: ['2 seconds', '4 seconds', '1 second', 'It depends on the processor'], answer: 1, explain: 'The second one starts only after the first.' },
    { q: 'In what order are the results of <code>Future.wait</code>?', options: ['In the order of the input', 'The fastest first', 'Random', 'Sorted by value'], answer: 0, explain: 'It does not matter who was finished first.' },
    { q: 'What does <code>(a(), b()).wait</code> have that <code>Future.wait</code> does not?', options: ['It is faster', 'Each result keeps its own type', 'It never fails', 'It cancels the slow one'], answer: 1, explain: 'A record instead of a list.' },
    { q: 'What does <code>Future.any</code> do with the slower Futures?', options: ['It cancels them', 'Nothing, they go on and their results are ignored', 'It waits for them', 'It throws an error'], answer: 1, explain: 'A Future cannot be cancelled.' }
  ]
});
