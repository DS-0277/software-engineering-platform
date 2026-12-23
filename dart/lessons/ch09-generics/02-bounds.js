window.LESSONS.push({
  id: 'bounds',
  title: 'Bounds',
  summary: 'Not every type will do: say what T must be able to do.',
  sections: [
    {
      heading: 'T knows nothing',
      html: `
        <p>Inside a generic function, <code>T</code> could be anything. So you may only do what every object can. If you need more, limit <code>T</code> with <code>extends</code>. Then only fitting types are allowed, and you may use what they can do.</p>`,
      examples: [
        { expectError: true, code: dt`
T largest<T>(List<T> list) {
  var best = list.first;
  for (final x in list) {
    if (x > best) best = x;
  }
  return best;
}

void main() {
  print(largest([3, 9, 4]));
}` },
        { code: dt`
T largest<T extends num>(List<T> list) {
  var best = list.first;
  for (final x in list) {
    if (x > best) best = x;
  }
  return best;
}

void main() {
  print(largest([3, 9, 4]) + 1);      // an int comes out, not just a num
  print(largest([2.5, 1.5]));
}` },
        { caption: 'And whoever calls it with a wrong type hears about it at once:', expectError: true, code: dt`
T largest<T extends num>(List<T> list) => list.first;

void main() {
  print(largest(['a', 'b']));
}` }
      ]
    },
    {
      heading: 'Your own types as a bound',
      html: `
        <p></p>`,
      examples: [
        { code: dt`
abstract class Named {
  String get name;
}

class Train(@override final String name) implements Named;

class Register<T extends Named> {
  final _all = <String, T>{};
  void add(T item) => _all[item.name] = item;
  T? find(String name) => _all[name];
}

void main() {
  final trains = Register<Train>()..add(Train('Comet'));
  print(trains.find('Comet')?.name);
}` }
      ]
    },
    {
      heading: 'Comparable',
      html: `
        <p>Things that have an order implement <code>Comparable</code>: texts, dates, durations, and your own classes if you want. The bound <code>T extends Comparable&lt;T&gt;</code> reads: a T that can be compared with other Ts.</p>
        <p>For numbers it does not quite fit: <code>int</code> implements <code>Comparable&lt;num&gt;</code>, not <code>Comparable&lt;int&gt;</code>. For them, write <code>T extends num</code>.</p>`,
      examples: [
        { code: dt`
T first<T extends Comparable<T>>(List<T> list) =>
    list.reduce((a, b) => a.compareTo(b) <= 0 ? a : b);

class Version(final int major, final int minor) implements Comparable<Version> {
  int compareTo(Version o) => major != o.major ? major.compareTo(o.major) : minor.compareTo(o.minor);
  String toString() => '$major.$minor';
}

void main() {
  print(first(['Voss', 'Oslo']));
  print(first([Version(3, 14), Version(3, 9)]));
}` }
      ]
    },
    {
      heading: 'With or without null',
      html: `
        <p>Without a bound, <code>T</code> may also be a type with a question mark: <code>Box&lt;int?&gt;</code>. If you do not want that, write <code>&lt;T extends Object&gt;</code>. Then null stays outside.</p>`,
      examples: [
        { expectError: true, code: dt`
class Box<T extends Object>(final T content);

void main() {
  print(Box<int?>(null).content);
}` }
      ],
      tip: 'Choose the weakest bound that is enough. If you only need <code>name</code>, ask for <code>Named</code> and not for <code>Train</code>.'
    }
  ],
  exercises: [
    {
      id: 'bo-clamp',
      title: 'Within limits',
      instructions: `<p>Write <code>clamped&lt;T extends num&gt;(T value, T low, T high)</code>. It returns the value, but never less than <code>low</code> and never more than <code>high</code>. An <code>int</code> must come back as an <code>int</code>.</p>`,
      starter: dt`
void main() {
  // final int n = clamped(120, 0, 100);
}`,
      hint: 'value < low ? low : value > high ? high : value',
      solution: dt`
T clamped<T extends num>(T value, T low, T high) =>
    value < low ? low : value > high ? high : value;

void main() {
  final int n = clamped(120, 0, 100);
  print(n);
}`,
      tests: dt`
test('three cases', () { expect([clamped(120, 0, 100), clamped(-5, 0, 100), clamped(50, 0, 100)], [100, 0, 50]); });
test('keeps the type', () { final int n = clamped(5, 0, 3); expect(n, 3); final double d = clamped(0.5, 1.5, 2.5); expect(d, 1.5); });`
    },
    {
      id: 'bo-sorted',
      title: 'A list that is always sorted',
      instructions: `<p>Write <code>SortedList&lt;T extends Comparable&lt;T&gt;&gt;</code> with <code>add(T)</code>, which puts the element in the right place, and the getter <code>items</code>, which returns the content as a list.</p>`,
      starter: dt`
void main() {
  // final s = SortedList<String>()..add('b')..add('a');
}`,
      hint: 'Find the first element that is larger: _items.indexWhere((x) => x.compareTo(item) > 0). If there is none it gives -1, so add at the end.',
      solution: dt`
class SortedList<T extends Comparable<T>> {
  final _items = <T>[];
  List<T> get items => List.unmodifiable(_items);

  void add(T item) {
    final at = _items.indexWhere((x) => x.compareTo(item) > 0);
    if (at < 0) {
      _items.add(item);
    } else {
      _items.insert(at, item);
    }
  }
}

void main() {
  final s = SortedList<String>()..add('b')..add('a');
  print(s.items);
}`,
      tests: dt`
test('texts', () { final s = SortedList<String>(); for (final x in ['m', 'b', 'z', 'b', 'a']) s.add(x); expect(s.items, ['a', 'b', 'b', 'm', 'z']); });
test('durations', () { final s = SortedList<Duration>()..add(Duration(hours: 1))..add(Duration(minutes: 5)); expect(s.items.first.inMinutes, 5); });`
    }
  ],
  quiz: [
    { q: 'What does <code>&lt;T extends num&gt;</code> allow inside the function?', options: ['Nothing new', 'Everything that a <code>num</code> can do, such as <code>&gt;</code> and <code>+</code>', 'Only <code>int</code>', 'Texts, too'], answer: 1, explain: 'The bound tells the compiler what to expect.' },
    { q: 'What may <code>T</code> be without a bound?', options: ['Any type except null', 'Any type, also one with a question mark', 'Only classes', 'Only <code>Object</code>'], answer: 1, explain: '<code>&lt;T extends Object&gt;</code> keeps null out.' },
    { q: 'Why return <code>T</code> instead of <code>num</code> in <code>largest</code>?', options: ['It is shorter', 'An <code>int</code> that goes in comes back as an <code>int</code>', '<code>num</code> is not allowed', 'It is faster'], answer: 1, explain: 'With <code>num</code>, the caller would lose the exact type.' },
    { q: 'What does <code>T extends Comparable&lt;T&gt;</code> mean?', options: ['T is the class <code>Comparable</code>', 'T can be compared with other values of T', 'T has to be a number', 'T must be sorted already'], answer: 1, explain: '<code>String</code> and <code>Duration</code> fit, and so can your own classes.' }
  ]
});
