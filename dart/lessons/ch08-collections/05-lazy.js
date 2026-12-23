window.LESSONS.push({
  id: 'lazy',
  title: 'Lazy Iterables',
  summary: 'Nothing happens until somebody asks. A gift, and sometimes a trap.',
  sections: [
    {
      heading: 'Nothing has happened yet',
      html: `
        <p><code>where</code> and <code>map</code> do not do any work when you call them. They only write down what is to be done. The work starts when somebody asks for elements: with <code>for</code>, <code>toList()</code>, <code>first</code>, <code>join</code>, and so on.</p>
        <p>Look at the order. And <code>voss</code> was never touched, because nobody asked for it.</p>`,
      examples: [
        { code: dt`
void main() {
  final loud = ['oslo', 'voss'].map((s) {
    print('working on $s');
    return s.toUpperCase();
  });
  print('map is done');
  print(loud.first);
}` }
      ]
    },
    {
      heading: 'One element at a time',
      html: `
        <p>In a chain, each element travels through all steps before the next one starts. So a search can stop early, even in an endless list.</p>`,
      examples: [
        { code: dt`
void main() {
  final found = [1, 2, 3, 4, 5, 6]
      .where((n) { print('test $n'); return n.isEven; })
      .map((n) { print('  change $n'); return n * 10; })
      .take(2)
      .toList();
  print(found);
}` }
      ]
    },
    {
      heading: 'The trap: twice the work',
      html: `
        <p>An <code>Iterable</code> remembers the recipe, not the result. If you walk through it twice, all the work is done twice. If the work is expensive or has side effects, this hurts.</p>
        <p>Four calls, not three: <code>reduce</code> needed all of them, <code>last</code> needed one again. <code>length</code> was free, because a list knows its length.</p>`,
      examples: [
        { code: dt`
void main() {
  var calls = 0;
  final slow = [1, 2, 3].map((n) { calls++; return n * n; });
  print(slow.length);
  print(slow.reduce((a, b) => a + b));
  print(slow.last);
  print('calls: $calls');

  calls = 0;
  final done = slow.toList();
  print('\${done.length} \${done.last}, calls: $calls');
}` }
      ]
    },
    {
      heading: 'The trap: changes from outside',
      html: `
        <p>The recipe reads its source when it runs. So it sees changes made in between. And if a collection changes size <b>during</b> a walk, Dart stops with an error.</p>
        <p>The remedy: <code>removeWhere</code>, or walk over a copy: <code>for (final s in [...seats])</code>. (With a plain list, a compiled web page may skip this check and miss elements silently. That is worse.)</p>`,
      examples: [
        { code: dt`
void main() {
  final seats = [1, 2];
  final doubled = seats.map((n) => n * 2);
  seats.add(3);
  print(doubled.toList());
}` },
        { expectError: true, code: dt`
void main() {
  final seats = {1, 2, 3};
  for (final s in seats) {
    if (s == 1) seats.remove(s);
  }
}` }
      ]
    },
    {
      heading: 'When toList?',
      html: `
        <ul><li>You use the result more than once.</li><li>The source may change.</li><li>You return it from a function and others may keep it.</li><li>You need an index, or want to sort.</li></ul>
        <p>In a chain, one <code>toList()</code> at the end is enough. In the middle it only costs memory.</p>`,
      tip: '<code>map</code> with a side effect and without a reader does nothing at all: <code>names.map(print);</code> prints nothing. Take a <code>for</code> loop.'
    }
  ],
  exercises: [
    {
      id: 'lz-first',
      title: 'Stop early',
      instructions: `<p>Complete <code>firstMatch(Iterable&lt;int&gt; ids, bool Function(int) works)</code>. It returns the first id that works, times 100, or <code>null</code>. <code>works</code> is expensive and may not be called more often than necessary.</p>`,
      starter: dt`
int? firstMatch(Iterable<int> ids, bool Function(int) works) {
  return null;
}

void main() {
  print(firstMatch([3, 8, 9], (n) => n > 5));
}`,
      hint: 'ids.where(works).map((n) => n * 100).firstOrNull',
      solution: dt`
int? firstMatch(Iterable<int> ids, bool Function(int) works) =>
    ids.where(works).map((n) => n * 100).firstOrNull;

void main() {
  print(firstMatch([3, 8, 9], (n) => n > 5));
}`,
      tests: dt`
test('found', () { expect(firstMatch([3, 8, 9], (n) => n > 5), 800); expect(firstMatch([1], (n) => n > 5), null); });
test('no extra work', () { var calls = 0; firstMatch([3, 8, 9, 10], (n) { calls++; return n > 5; }); expect(calls, 2, 'Stop at the first match.'); });`
    },
    {
      id: 'lz-once',
      title: 'Work only once',
      instructions: `<p><code>stats</code> returns the sum and the largest fare, but it calls the expensive <code>fare</code> twice for each trip. Repair it so that each trip is asked once.</p>`,
      starter: dt`
(int, int) stats(List<int> trips, int Function(int) fare) {
  final fares = trips.map(fare);
  return (fares.fold(0, (a, b) => a + b), fares.reduce((a, b) => a > b ? a : b));
}

void main() {
  print(stats([1, 2, 3], (km) {
    print('asking for $km');
    return km * 10;
  }));
}`,
      hint: 'One word is missing: toList()',
      solution: dt`
(int, int) stats(List<int> trips, int Function(int) fare) {
  final fares = trips.map(fare).toList();
  return (fares.fold(0, (a, b) => a + b), fares.reduce((a, b) => a > b ? a : b));
}

void main() {
  print(stats([1, 2, 3], (km) {
    print('asking for $km');
    return km * 10;
  }));
}`,
      tests: dt`
test('right and only once', () { var calls = 0; expect(stats([1, 2, 3], (km) { calls++; return km * 10; }), (60, 30)); expect(calls, 3); });`
    }
  ],
  quiz: [
    { q: 'What does <code>names.map(print);</code> print?', options: ['All names', 'Nothing', 'Only the first name', 'The iterable'], answer: 1, explain: 'Nobody asks for the elements.' },
    { q: 'In <code>list.where(a).map(b)</code>, what happens first?', options: ['<code>a</code> for all elements, then <code>b</code>', '<code>a</code> for the first element, then <code>b</code> for it if it passed', '<code>b</code> for all elements', 'Both at the same time'], answer: 1, explain: 'Each element travels through the whole chain.' },
    { q: 'You walk twice over the same <code>map</code> result. What is true?', options: ['The second time is free', 'The function runs again for each element', 'It is an error', 'The second time it is empty'], answer: 1, explain: '<code>toList()</code> keeps the results.' },
    { q: 'What happens if you remove an element from a set while a <code>for</code> walks over it?', options: ['It works', 'It skips one silently', 'A <code>ConcurrentModificationError</code>', 'An endless loop'], answer: 2, explain: 'Use <code>removeWhere</code>, or a copy.' }
  ]
});
