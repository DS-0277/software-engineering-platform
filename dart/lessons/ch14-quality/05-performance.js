window.LESSONS.push({
  id: 'performance',
  title: 'Performance and DevTools',
  summary: 'Measure, find the one slow place, and repair only that.',
  sections: [
    {
      heading: 'First measure',
      html: `
        <p>We are bad at guessing what is slow. So measure, and measure the program as your users get it: with <code>dart run</code> it warms up first and the first rounds are slow, a program from <code>dart compile exe</code> is fast at once. Repeat the work many times.</p>`,
      examples: [
        { noRun: true, code: dt`
void main() {
  final watch = Stopwatch()..start();
  for (var i = 0; i < 1000; i++) {
    work();
  }
  print('\${watch.elapsedMicroseconds / 1000} us per call');
}` }
      ]
    },
    {
      heading: 'DevTools',
      html: `
        <p><code>dart run --observe bin/main.dart</code> starts your program with a window into its inside: <b>DevTools</b>, a page in the browser. - <b>CPU Profiler</b>: in which functions does the time go? The widest bar wins. - <b>Memory</b>: what is lying around, and who holds on to it? - <b>Debugger</b>: stop, step on, look at variables. - <b>Timeline</b> and <b>Network</b>: what happened when?</p>`
    },
    {
      heading: 'How the work grows',
      html: `
        <p>With ten entries, everything is fast. The question is what happens with a hundred times as many. A search in a list inside a loop is a hundred times a hundred times as much. Here we count the steps, because they are the same on every computer.</p>`,
      examples: [
        { code: dt`
int slowSteps(int n) {
  final list = List.generate(n, (i) => i);
  var steps = 0;
  for (var x = 0; x < n; x++) {
    for (final y in list) {        // this is what list.contains does
      steps++;
      if (y == x) break;
    }
  }
  return steps;
}

void main() {
  for (final n in [10, 100, 1000]) {
    print('n = $n: list \${slowSteps(n)} steps, set $n steps');
  }
}` }
      ]
    },
    {
      heading: 'Usual suspects in Dart',
      html: `
        <ul><li><code>list.contains</code> or <code>indexWhere</code> in a loop: take a <code>Set</code> or a <code>Map</code>.</li><li><code>text = text + more</code> in a long loop: take a <code>StringBuffer</code>. Each <code>+</code> copies everything so far.</li><li>A lazy <code>map</code> or <code>where</code> walked through several times: <code>toList()</code>.</li><li><code>list.insert(0, x)</code> or <code>removeAt(0)</code>: everything has to move up. <code>Queue</code> from <code>dart:collection</code> can do this at both ends.</li><li><code>await</code> one after the other instead of together (lesson 10.5).</li><li><code>RegExp</code> created again in each round: create it once outside.</li></ul>`,
      examples: [
        { code: dt`
import 'dart:collection';

void main() {
  final buffer = StringBuffer();
  for (var i = 1; i <= 5; i++) buffer.write('$i ');
  print(buffer.toString().trim());

  final waiting = Queue<String>()..addAll(['Ada', 'Ben']);
  waiting.addFirst('Kim');
  print('\${waiting.removeFirst()} $waiting');
}` }
      ]
    },
    {
      heading: 'Memory',
      html: `
        <p>Dart frees memory by itself, as soon as nobody refers to an object any more. A "leak" therefore means: somebody still does. The usual ones are streams that were never cancelled, timers that keep running, and caches that only ever grow.</p>`,
      tip: 'Readable first, then fast. Most lines run so rarely that their speed does not matter. Make the one slow place fast, and write next to it why it looks unusual.'
    }
  ],
  exercises: [
    {
      id: 'pf-dup',
      title: 'A thousand times faster',
      instructions: `<p><code>firstDouble</code> returns the first number that occurs for the second time, or <code>null</code>. It compares everything with everything. Rewrite it so that it walks through the list only once.</p>`,
      starter: dt`
int? firstDouble(List<int> numbers) {
  for (var i = 0; i < numbers.length; i++) {
    for (var j = 0; j < i; j++) {
      if (numbers[i] == numbers[j]) return numbers[i];
    }
  }
  return null;
}

void main() {
  print(firstDouble([3, 5, 7, 5, 3]));
}`,
      hint: 'final seen = <int>{}; for (final n in numbers) { if (!seen.add(n)) return n; }',
      solution: dt`
int? firstDouble(List<int> numbers) {
  final seen = <int>{};
  for (final n in numbers) {
    if (!seen.add(n)) return n;
  }
  return null;
}

void main() {
  print(firstDouble([3, 5, 7, 5, 3]));
}`,
      tests: dt`
test('right', () { expect(firstDouble([3, 5, 7, 5, 3]), 5); expect(firstDouble([1, 2]), null); expect(firstDouble([]), null); });
test('one loop', () { expect(RegExp(r'\bfor\s*\(').allMatches(source).length, 1, 'One loop is enough. Remember in a Set what you have seen.'); });`
    },
    {
      id: 'pf-cache',
      title: 'A cache with a limit',
      instructions: `<p>Write a class <code>Cache&lt;K, V&gt;(int limit)</code> with <code>get(K key, V Function() load)</code>. It loads only what it does not know. If there are more than <code>limit</code> entries, the one that was <b>not used for the longest time</b> goes. Use the fact that a map keeps its order.</p>`,
      starter: dt`
void main() {
}`,
      hint: 'In get: if the key is there, remove it and put it in again (now it is the newest). After adding: if (_map.length > limit) _map.remove(_map.keys.first);',
      solution: dt`
class Cache<K, V>(final int limit) {
  final _map = <K, V>{};

  V get(K key, V Function() load) {
    final value = _map.containsKey(key) ? _map.remove(key) as V : load();
    _map[key] = value;
    if (_map.length > limit) _map.remove(_map.keys.first);
    return value;
  }
}

void main() {
  final cache = Cache<int, String>(2);
  for (final n in [1, 2, 1, 3, 2]) {
    cache.get(n, () {
      print('load $n');
      return '$n';
    });
  }
}`,
      tests: dt`
test('loads only once', () { var n = 0; final c = Cache<int, String>(2); String load() { n++; return 'x'; } c.get(1, load); c.get(1, load); expect(n, 1); });
test('the longest unused one goes', () { final log = <int>[]; final c = Cache<int, int>(2); for (final k in [1, 2, 1, 3, 1, 2]) c.get(k, () { log.add(k); return k; }); expect(log, [1, 2, 3, 2]); });`
    }
  ],
  quiz: [
    { q: 'What comes first if a program is slow?', options: ['Rewrite everything', 'Measure where the time goes', 'Start isolates', 'Buy a faster computer'], answer: 1, explain: 'Our guesses are usually wrong.' },
    { q: 'Why is <code>text += x</code> slow in a long loop?', options: ['Strings are private', 'Each time, a new string is created and everything so far is copied', '<code>+</code> is forbidden', 'It is not'], answer: 1, explain: '<code>StringBuffer</code> collects the pieces.' },
    { q: 'Memory keeps growing. What is a usual reason in Dart?', options: ['A missing <code>free</code>', 'Subscriptions, timers or caches that still hold on to objects', 'Too many <code>final</code>s', 'Records'], answer: 1, explain: 'As long as somebody refers to it, it stays.' },
    { q: 'What does the CPU Profiler show?', options: ['Compile errors', 'In which functions the time is spent', 'The network traffic', 'The size of the files'], answer: 1, explain: 'Look for the widest bar.' }
  ]
});
