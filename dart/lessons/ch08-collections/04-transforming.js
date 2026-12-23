window.LESSONS.push({
  id: 'transforming',
  title: 'Transforming Collections',
  summary: 'where, map, fold and their friends.',
  sections: [
    {
      heading: 'Pick and change',
      html: `
        <p><code>where</code> picks the elements that pass a test. <code>map</code> makes something new from each element. Both leave the original alone. Put them one after the other and you have a line of machines.</p>
        <p>Both return an <code>Iterable</code>, not a list. That is why <code>toList()</code> stands at the end. The next lesson explains what is behind this.</p>`,
      examples: [
        { code: dt`
class Trip(final String city, final int cents);

void main() {
  final trips = [Trip('Oslo', 4000), Trip('Voss', 2500), Trip('Bergen', 6000)];
  final names = trips
      .where((t) => t.cents > 3000)
      .map((t) => t.city.toUpperCase())
      .toList();
  print(names);
}` }
      ]
    },
    {
      heading: 'Down to one value',
      html: `
        <p><code>fold</code> starts with a value and brings in one element after the other. <code>reduce</code> does the same without a start value, so it fails on an empty list. For texts there is <code>join</code>.</p>
        <p>Directly inside <code>print(…)</code>, write <code>fold&lt;int&gt;(…)</code>: there Dart cannot guess the type of the sum.</p>`,
      examples: [
        { code: dt`
void main() {
  final cents = [4000, 2500, 6000];
  final sum = cents.fold(0, (sum, c) => sum + c);
  print(sum);
  print(cents.reduce((a, b) => a > b ? a : b));
  print(cents.map((c) => c ~/ 100).join(' + '));
}` },
        { expectError: true, code: dt`
void main() {
  print(<int>[].reduce((a, b) => a + b));
}` }
      ]
    },
    {
      heading: 'Questions',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
void main() {
  final seats = [12, 4, 30];
  print(seats.any((n) => n > 20));
  print(seats.every((n) => n > 20));
  print(seats.firstWhere((n) => n < 10));
  print(seats.where((n) => n > 99).firstOrNull);
  print(seats.firstWhere((n) => n > 99, orElse: () => -1));
}` }
      ]
    },
    {
      heading: 'One to many, and parts',
      html: `
        <p><code>expand</code> makes several elements from one, or none. <code>take</code>, <code>skip</code>, <code>takeWhile</code> and <code>skipWhile</code> cut pieces off. <code>indexed</code> adds the position.</p>`,
      examples: [
        { code: dt`
void main() {
  final trains = {'Comet': ['Oslo', 'Voss'], 'Owl': ['Voss']};
  print(trains.values.expand((stops) => stops).toSet());
  final n = [1, 2, 3, 4, 5];
  print('\${n.take(2)} \${n.skip(3)} \${n.takeWhile((x) => x < 4)}');
  for (final (i, name) in trains.keys.indexed) print('\${i + 1}. $name');
}` }
      ]
    },
    {
      heading: 'Mixed types',
      html: `
        <p><code>whereType&lt;T&gt;()</code> picks by type and gives you the right type back. <code>nonNulls</code> is the same for null. A <code>where((x) =&gt; x != null)</code> would keep the question mark.</p>`,
      examples: [
        { code: dt`
void main() {
  final mixed = [1, 'a', null, 2];
  final Iterable<int> numbers = mixed.whereType<int>();
  print(numbers.toList());
  final List<int?> seats = [4, null, 6];
  final List<int> known = seats.nonNulls.toList();
  print(known);
}` }
      ],
      tip: 'For a simple action on each element, take a <code>for</code> loop instead of <code>forEach</code>. It is easier to read, and <code>break</code>, <code>return</code> and <code>await</code> work in it.'
    }
  ],
  exercises: [
    {
      id: 'tr-report',
      title: 'A report',
      instructions: `<p>Complete <code>report(List&lt;Trip&gt; trips)</code>. From all trips with more than 0 km it makes one text: <code>Oslo 120 km, Voss 80 km</code>, sorted by kilometres, the longest first.</p>`,
      starter: dt`
class Trip(final String city, final int km);

String report(List<Trip> trips) {
  return '';
}

void main() {
  print(report([Trip('Voss', 80), Trip('Home', 0), Trip('Oslo', 120)]));
}`,
      hint: 'where, then toList()..sort((a, b) => b.km.compareTo(a.km)), then map and join(\', \')',
      solution: dt`
class Trip(final String city, final int km);

String report(List<Trip> trips) {
  final real = trips.where((t) => t.km > 0).toList()..sort((a, b) => b.km.compareTo(a.km));
  return real.map((t) => '\${t.city} \${t.km} km').join(', ');
}

void main() {
  print(report([Trip('Voss', 80), Trip('Home', 0), Trip('Oslo', 120)]));
}`,
      tests: dt`
test('sorted and joined', () { expect(report([Trip('Voss', 80), Trip('Home', 0), Trip('Oslo', 120)]), 'Oslo 120 km, Voss 80 km'); expect(report([]), ''); });
test('the list stays', () { final l = [Trip('a', 1), Trip('b', 2)]; report(l); expect(l.first.city, 'a'); });`
    },
    {
      id: 'tr-group',
      title: 'Write groupBy',
      instructions: `<p>Write <code>groupBy&lt;T, K&gt;(Iterable&lt;T&gt; items, K Function(T) key)</code>. It returns a <code>Map&lt;K, List&lt;T&gt;&gt;</code>. Use <code>fold</code> or a loop. (The package <code>collection</code> contains this function too.)</p>`,
      starter: dt`
void main() {
  // print(groupBy(['Oslo', 'Voss', 'Rome!'], (s) => s.length));
}`,
      hint: 'for (final item in items) result.putIfAbsent(key(item), () => []).add(item);',
      solution: dt`
Map<K, List<T>> groupBy<T, K>(Iterable<T> items, K Function(T) key) {
  final result = <K, List<T>>{};
  for (final item in items) {
    result.putIfAbsent(key(item), () => []).add(item);
  }
  return result;
}

void main() {
  print(groupBy(['Oslo', 'Voss', 'Rome!'], (s) => s.length));
}`,
      tests: dt`
test('by length', () { expect(groupBy(['Oslo', 'Voss', 'Rome!'], (s) => s.length), {4: ['Oslo', 'Voss'], 5: ['Rome!']}); });
test('even and odd', () { expect(groupBy([1, 2, 3], (n) => n.isEven), {false: [1, 3], true: [2]}); });`
    }
  ],
  quiz: [
    { q: 'What does <code>where</code> return?', options: ['A <code>List</code>', 'An <code>Iterable</code> with the elements that pass', '<code>true</code> or <code>false</code>', 'The first match'], answer: 1, explain: 'Add <code>toList()</code> if you need a list.' },
    { q: 'When does <code>reduce</code> fail?', options: ['With one element', 'With an empty collection', 'With texts', 'Never'], answer: 1, explain: '<code>fold</code> has a start value, so it always works.' },
    { q: 'How do you get a <code>List&lt;int&gt;</code> from a <code>List&lt;int?&gt;</code>?', options: ['<code>where((x) =&gt; x != null)</code>', '<code>nonNulls.toList()</code>', '<code>cast&lt;int&gt;()</code> always works', '<code>list!</code>'], answer: 1, explain: '<code>where</code> does not change the element type.' },
    { q: 'What does <code>expand</code> do?', options: ['It makes the list longer with nulls', 'It makes several elements, or none, out of each one', 'It copies the list', 'It sorts the list'], answer: 1, explain: 'Often used to flatten a list of lists.' }
  ]
});
