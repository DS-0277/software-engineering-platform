window.LESSONS.push({
  id: 'isolate-run',
  title: 'Isolate.run',
  summary: 'One job there, one result back.',
  sections: [
    {
      heading: 'The simplest form',
      html: `
        <p><code>Isolate.run</code> starts an isolate, runs your function in it, sends the result back and cleans up. You get a <code>Future</code>. The function may also be <code>async</code>.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

List<int> primes(int max) => [
  for (var n = 2; n <= max; n++)
    if (!Iterable.generate(n - 2, (i) => i + 2).any((d) => n % d == 0)) n,
];

void main() async {
  final found = await Isolate.run(() => primes(50));
  print(found);
}` }
      ]
    },
    {
      heading: 'Errors come back',
      html: `
        <p>If the function throws, you get the exception at the <code>await</code>, as if it had happened here.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

void main() async {
  try {
    await Isolate.run(() => int.parse('twelve'));
  } on FormatException catch (e) {
    print('over there: \${e.message}');
  }
}` }
      ]
    },
    {
      heading: 'What travels along',
      html: `
        <p>The function is a closure, so everything it uses is copied and travels with it. This can go wrong in two ways: - It is <b>unexpectedly large</b>: the closure uses <code>this</code>, and with it the whole object. - It <b>cannot be sent</b>: open files, sockets, <code>ReceivePort</code>s, and some other things that belong to exactly one isolate.</p>
        <p>Copy what you need into a local variable first. Or use a function outside of the class.</p>`,
      examples: [
        { noRun: true, code: dt`
class Report {
  final List<int> data;
  final Socket socket;             // cannot be sent
  Report(this.data, this.socket);

  Future<int> bad() => Isolate.run(() => data.length);      // takes \`this\` along: error

  Future<int> good() {
    final data = this.data;        // only this list
    return Isolate.run(() => data.length);
  }
}` }
      ]
    },
    {
      heading: 'Several at the same time',
      html: `
        <p>Because each one returns a Future, you can use everything from Chapter 10. Cut the work into parts, start several, and wait for all.</p>
        <p>More isolates than processor cores bring nothing. <code>Platform.numberOfProcessors</code> from <code>dart:io</code> tells you how many there are.</p>`,
      examples: [
        { code: dt`
import 'dart:isolate';

int sum(List<int> part) => part.fold(0, (a, b) => a + b);

void main() async {
  final all = List.generate(1000, (i) => i + 1);
  final half = all.length ~/ 2;
  final a = all.sublist(0, half), b = all.sublist(half);
  final parts = await Future.wait([
    Isolate.run(() => sum(a)),
    Isolate.run(() => sum(b)),
  ]);
  print('\${parts[0]} + \${parts[1]} = \${sum(parts)}');
}` }
      ],
      tip: 'In Flutter there is <code>compute(function, value)</code>. It does the same, and it also works on the web, where it simply runs in place.'
    }
  ],
  exercises: [
    {
      id: 'ir-words',
      title: 'Count elsewhere',
      instructions: `<p>Complete <code>countWords(String text)</code>. In another isolate, it counts how often each word occurs (in lower case, separated by spaces), and returns the map.</p>`,
      starter: dt`
import 'dart:isolate';

Future<Map<String, int>> countWords(String text) async => {};

void main() async {
  print(await countWords('the train the station'));
}`,
      hint: 'Write a normal function Map<String, int> count(String text), and call Isolate.run(() => count(text)).',
      solution: dt`
import 'dart:isolate';

Map<String, int> count(String text) {
  final result = <String, int>{};
  for (final w in text.toLowerCase().split(' ')) {
    if (w.isEmpty) continue;
    result.update(w, (n) => n + 1, ifAbsent: () => 1);
  }
  return result;
}

Future<Map<String, int>> countWords(String text) => Isolate.run(() => count(text));

void main() async {
  print(await countWords('the train the station'));
}`,
      tests: dt`
test('counted', () async { expect(await countWords('The train the station'), {'the': 2, 'train': 1, 'station': 1}); });
test('elsewhere', () { uses(r'Isolate\.run\(', 'Use Isolate.run.'); });`
    },
    {
      id: 'ir-map',
      title: 'Many jobs',
      instructions: `<p>Write <code>mapInIsolates&lt;T, R&gt;(List&lt;T&gt; items, R Function(T) work)</code>. It runs <code>work</code> for each element in an isolate of its own, all at the same time, and returns the results in order.</p>`,
      starter: dt`
import 'dart:isolate';

void main() async {
  // print(await mapInIsolates([1, 2, 3], (n) => n * n));
}`,
      hint: 'Future.wait([for (final x in items) Isolate.run(() => work(x))])',
      solution: dt`
import 'dart:isolate';

Future<List<R>> mapInIsolates<T, R>(List<T> items, R Function(T) work) =>
    Future.wait([for (final x in items) Isolate.run(() => work(x))]);

void main() async {
  print(await mapInIsolates([1, 2, 3], (n) => n * n));
}`,
      tests: dt`
test('in order', () async { expect(await mapInIsolates([1, 2, 3], (n) => n * n), [1, 4, 9]); expect(await mapInIsolates(<int>[], (n) => n), []); });
test('errors arrive', () async { await expectThrowsAsync<FormatException>(() => mapInIsolates(['1', 'x'], int.parse)); });
test('isolates', () { uses(r'Isolate\.run\(', 'Use Isolate.run.'); });`
    }
  ],
  quiz: [
    { q: 'What does <code>Isolate.run</code> return?', options: ['The isolate', 'A Future with the result', 'A stream', 'Nothing'], answer: 1, explain: 'And it cleans up the isolate afterwards.' },
    { q: 'The function in the isolate throws. Where does the exception arrive?', options: ['Nowhere', 'At the <code>await</code> of the caller', 'In the terminal only', 'In the other isolate only'], answer: 1, explain: 'As if the function had run here.' },
    { q: 'Why copy a field into a local variable before <code>Isolate.run</code>?', options: ['Fields are slow', 'Otherwise the closure takes <code>this</code>, the whole object, along', 'Fields are private', 'Because of null safety'], answer: 1, explain: 'The object could be huge, or not sendable at all.' },
    { q: 'How many isolates at the same time make sense for pure calculation?', options: ['As many as there are elements', 'About as many as the processor has cores', 'Always exactly two', 'One hundred'], answer: 1, explain: 'More of them only get in each other\'s way.' }
  ]
});
