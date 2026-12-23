window.LESSONS.push({
  id: 'generators',
  title: 'Generators with sync*',
  summary: 'Functions that hand out one value after the other.',
  sections: [
    {
      heading: 'yield',
      html: `
        <p>With <code>sync*</code> after the parentheses, a function becomes a generator. It returns an <code>Iterable</code>, and <code>yield</code> hands out one value. Then the function <b>pauses</b> right there until somebody asks for the next one.</p>`,
      examples: [
        { code: dt`
Iterable<int> countdown(int from) sync* {
  print('start');
  for (var i = from; i > 0; i--) {
    yield i;
  }
  print('go!');
}

void main() {
  final c = countdown(3);
  print('nothing yet');
  print(c.toList());
}` }
      ]
    },
    {
      heading: 'Endless is fine',
      html: `
        <p>Since a generator works only on request, it may run for ever. The reader decides how much is taken.</p>
        <p>Without <code>take</code> or <code>firstWhere</code>, a <code>toList()</code> here would never end.</p>`,
      examples: [
        { code: dt`
Iterable<int> everyTwentyMinutes(int start) sync* {
  var t = start;
  while (true) {
    yield t;
    t += 20;
  }
}

void main() {
  String clock(int m) => '\${m ~/ 60}:\${(m % 60).toString().padLeft(2, '0')}';
  print(everyTwentyMinutes(480).take(4).map(clock).toList());
  print(clock(everyTwentyMinutes(480).firstWhere((t) => t > 600)));
}` }
      ]
    },
    {
      heading: 'yield*',
      html: `
        <p><code>yield*</code> hands out all elements of another iterable. This is how generators call each other, or themselves. That makes it short to walk through a tree.</p>`,
      examples: [
        { code: dt`
class Station(final String name, [final List<Station> branches = const []]);

Iterable<String> all(Station s) sync* {
  yield s.name;
  for (final b in s.branches) {
    yield* all(b);
  }
}

void main() {
  final net = Station('Oslo', [Station('Voss', [Station('Flåm')]), Station('Bodø')]);
  print(all(net).toList());
}` }
      ]
    },
    {
      heading: 'return and restart',
      html: `
        <p><code>return</code> without a value ends the sequence early. And remember: it is lazy, and every walk starts the function again from the top.</p>`,
      examples: [
        { code: dt`
Iterable<String> readUntilEnd(List<String> lines) sync* {
  for (final line in lines) {
    if (line == 'end') return;
    yield line;
  }
}

void main() {
  print(readUntilEnd(['a', 'b', 'end', 'c']).toList());
}` }
      ]
    },
    {
      heading: 'When is it worth it?',
      html: `
        <p>If you know all elements at once, a list with <code>for</code> inside is simpler. A generator is right when there are very many or endless values, when the reader often stops early, or when the logic between the values is more than one line.</p>`,
      tip: 'Its brother <code>async*</code> returns a <code>Stream</code> and may wait between values. You will meet it in lesson 11.2.'
    }
  ],
  exercises: [
    {
      id: 'ge-fib',
      title: 'A famous sequence',
      instructions: `<p>Write the generator <code>fibonacci()</code>. It starts with 0 and 1, and each further number is the sum of the two before it. It never ends.</p>`,
      starter: dt`
void main() {
  // print(fibonacci().take(8).toList());
}`,
      hint: 'var (a, b) = (0, 1); while (true) { yield a; (a, b) = (b, a + b); }',
      solution: dt`
Iterable<int> fibonacci() sync* {
  var (a, b) = (0, 1);
  while (true) {
    yield a;
    (a, b) = (b, a + b);
  }
}

void main() {
  print(fibonacci().take(8).toList());
}`,
      tests: dt`
test('the first eight', () { expect(fibonacci().take(8).toList(), [0, 1, 1, 2, 3, 5, 8, 13]); });
test('a generator', () { uses(r'sync\*', 'Write sync* after the parentheses.'); });`
    },
    {
      id: 'ge-pairs',
      title: 'Neighbours',
      instructions: `<p>Write <code>pairs&lt;T&gt;(Iterable&lt;T&gt; items)</code>. It hands out each element together with the next one, as a record. From <code>[1, 2, 3]</code> come <code>(1, 2)</code> and <code>(2, 3)</code>. With fewer than two elements, nothing comes.</p>`,
      starter: dt`
void main() {
  // print(pairs(['Oslo', 'Voss', 'Bergen']).toList());
}`,
      hint: 'Walk with an iterator: final it = items.iterator; if (!it.moveNext()) return; var last = it.current; while (it.moveNext()) …',
      solution: dt`
Iterable<(T, T)> pairs<T>(Iterable<T> items) sync* {
  final it = items.iterator;
  if (!it.moveNext()) return;
  var last = it.current;
  while (it.moveNext()) {
    yield (last, it.current);
    last = it.current;
  }
}

void main() {
  print(pairs(['Oslo', 'Voss', 'Bergen']).toList());
}`,
      tests: dt`
test('neighbours', () { expect(pairs([1, 2, 3]).toList(), [(1, 2), (2, 3)]); });
test('too few', () { expect(pairs([1]).toList(), []); expect(pairs(<int>[]).toList(), []); });
test('lazy', () { Iterable<int> endless() sync* { var i = 0; while (true) yield i++; } expect(pairs(endless()).first, (0, 1)); });`
    }
  ],
  quiz: [
    { q: 'What does <code>yield</code> do?', options: ['It ends the function', 'It hands out a value and pauses until the next one is wanted', 'It returns a list', 'It waits for a Future'], answer: 1, explain: '<code>return</code> ends it.' },
    { q: 'When does the body of a <code>sync*</code> function start to run?', options: ['When it is called', 'When somebody asks for the first element', 'When the program starts', 'When <code>yield</code> is reached'], answer: 1, explain: 'It is lazy, like <code>map</code>.' },
    { q: 'What does <code>yield* other</code> do?', options: ['It hands out the iterable as one element', 'It hands out all elements of <code>other</code>, one by one', 'It multiplies', 'It repeats the last value'], answer: 1, explain: 'Without the star, you would get an iterable inside an iterable.' },
    { q: 'What happens with <code>endless().toList()</code>?', options: ['An empty list', 'An error at once', 'It never comes to an end', 'Only the first value'], answer: 2, explain: 'Take only what you need: <code>take</code>, <code>first</code>, <code>firstWhere</code>.' }
  ]
});
