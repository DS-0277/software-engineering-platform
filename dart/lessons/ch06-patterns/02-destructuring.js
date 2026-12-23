window.LESSONS.push({
  id: 'destructuring',
  title: 'Destructuring',
  summary: 'Unpack several values in one line.',
  sections: [
    {
      heading: 'Unpacking a record',
      html: `
        <p>On the left side of <code>=</code> you can write a <b>pattern</b> that looks like the value on the right. Each name in it receives its part. This is called <b>destructuring</b>.</p>`,
      examples: [
        { code: dt`
(String, int) nextTrain() => ('Oslo', 495);

void main() {
  final (city, minute) = nextTrain();
  print('$city at minute $minute');
}` }
      ]
    },
    {
      heading: 'Named fields',
      html: `
        <p>For a named field, write <code>name: variable</code>. If both have the same name, a colon in front is enough: <code>:city</code>.</p>`,
      examples: [
        { code: dt`
({String city, int minute}) nextTrain() => (city: 'Oslo', minute: 495);

void main() {
  final (:city, :minute) = nextTrain();
  print('$city $minute');
  final (city: where, minute: time) = nextTrain();
  print('$where $time');
}` }
      ]
    },
    {
      heading: 'Swapping, and ignoring',
      html: `
        <p>A pattern can also assign to variables that exist already. That is how you swap two values without a third. With <code>_</code> you ignore a part.</p>`,
      examples: [
        { code: dt`
void main() {
  var (left, right) = ('A', 'B');
  (left, right) = (right, left);
  print('$left $right');

  final (_, second, _) = (1, 2, 3);
  print(second);
}` }
      ]
    },
    {
      heading: 'Lists, maps and objects',
      html: `
        <p>The same works for lists (all elements, or the rest with <code>...</code>), for maps by key, and for objects by getter. But a list may have the wrong length. If the pattern does not fit, you get a <code>StateError</code> while the program runs. For uncertain cases, <code>if</code>-<code>case</code> in lesson 6.7 is better.</p>`,
      examples: [
        { code: dt`
class Train(final String name, final int coaches);

void main() {
  final [first, ...middle, last] = ['Oslo', 'Voss', 'Myrdal', 'Bergen'];
  print('$first to $last via $middle');

  final {'name': name} = {'name': 'Ada', 'age': 36};
  print(name);

  final Train(:coaches) = Train('Comet', 4);
  print(coaches);
}` },
        { expectError: true, code: dt`
void main() {
  final [a, b] = [1, 2, 3];
  print(a + b);
}` }
      ]
    },
    {
      heading: 'In loops',
      html: `
        <p>Patterns are at their best in a <code>for</code>. Entries of a map, positions of a list: name the parts right where they arrive.</p>`,
      examples: [
        { code: dt`
void main() {
  final prices = {'Oslo': 40, 'Voss': 25};
  for (final MapEntry(key: city, value: price) in prices.entries) {
    print('$city costs $price');
  }
  for (final (i, city) in prices.keys.indexed) {
    print('$i $city');
  }
}` }
      ],
      tip: 'Do not unpack more than you need. If you only use one field, <code>train.coaches</code> is shorter than a pattern.'
    }
  ],
  exercises: [
    {
      id: 'de-swap',
      title: 'Sort two values',
      instructions: `<p>Complete <code>ordered</code>. It returns the two numbers as a record, the smaller one first. Swap with a pattern, without a third variable.</p>`,
      starter: dt`
(int, int) ordered(int a, int b) {
  return (a, b);
}

void main() {
  print(ordered(7, 3));
}`,
      hint: 'if (a > b) (a, b) = (b, a);',
      solution: dt`
(int, int) ordered(int a, int b) {
  if (a > b) (a, b) = (b, a);
  return (a, b);
}

void main() {
  print(ordered(7, 3));
}`,
      tests: dt`
test('swapped', () { expect(ordered(7, 3), (3, 7)); });
test('already in order', () { expect(ordered(1, 2), (1, 2)); expect(ordered(5, 5), (5, 5)); });`
    },
    {
      id: 'de-timetable',
      title: 'Unpack in the loop',
      instructions: `<p>Complete <code>lines</code>. Each entry of <code>trains</code> is a record <code>(city: …, minute: …)</code>. Return texts like <code>Oslo 08:15</code>. Unpack the record in the head of the loop.</p>`,
      starter: dt`
List<String> lines(List<({String city, int minute})> trains) {
  final result = <String>[];
  for (final t in trains) {
    result.add('$t');
  }
  return result;
}

void main() {
  print(lines([(city: 'Oslo', minute: 495)]));
}`,
      hint: 'for (final (:city, :minute) in trains) and two digits with toString().padLeft(2, \'0\')',
      solution: dt`
List<String> lines(List<({String city, int minute})> trains) {
  String two(int n) => n.toString().padLeft(2, '0');
  final result = <String>[];
  for (final (:city, :minute) in trains) {
    result.add('$city \${two(minute ~/ 60)}:\${two(minute % 60)}');
  }
  return result;
}

void main() {
  print(lines([(city: 'Oslo', minute: 495)]));
}`,
      tests: dt`
test('two trains', () { expect(lines([(city: 'Oslo', minute: 495), (city: 'Voss', minute: 605)]), ['Oslo 08:15', 'Voss 10:05']); });
test('unpacked in the head', () { uses(r'for \(final \(.*\) in', 'Write a pattern after for (final'); });`
    }
  ],
  quiz: [
    { q: 'What does <code>final (:city, :minute) = train;</code> do?', options: ['It creates a record', 'It reads two named fields into variables with the same names', 'It compares two values', 'It renames the fields'], answer: 1, explain: '<code>:city</code> is short for <code>city: city</code>.' },
    { q: '<code>final [a, b] = [1, 2, 3];</code> What happens?', options: ['a is 1, b is 2', 'A <code>StateError</code> while running, because the length does not fit', 'A compile error', 'b is <code>[2, 3]</code>'], answer: 1, explain: 'With <code>[a, b, ...]</code> it would work.' },
    { q: 'How do you swap <code>a</code> and <code>b</code>?', options: ['<code>a = b; b = a;</code>', '<code>(a, b) = (b, a);</code>', '<code>swap(a, b);</code>', '<code>a &lt;-&gt; b;</code>'], answer: 1, explain: 'The right side is completed first, then both get their new value.' },
    { q: 'What does <code>_</code> mean in a pattern?', options: ['A private variable', 'Something is here, but I do not need it', 'The rest of the list', 'An error'], answer: 1, explain: 'You can use it several times in one pattern.' }
  ]
});
