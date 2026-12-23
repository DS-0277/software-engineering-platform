window.LESSONS.push({
  id: 'records',
  title: 'Records',
  summary: 'Several values in one bundle, without writing a class.',
  sections: [
    {
      heading: 'Two answers at once',
      html: `
        <p>A function gives back one value. What if you need two, such as the smallest and the largest number? A list would lose the types, and a class for one use is a lot of writing. A <b>record</b> bundles values in parentheses, and each keeps its own type.</p>`,
      examples: [
        { code: dt`
(int, int) range(List<int> numbers) {
  var low = numbers.first, high = numbers.first;
  for (final n in numbers) {
    if (n < low) low = n;
    if (n > high) high = n;
  }
  return (low, high);
}

void main() {
  final r = range([40, 12, 77]);
  print(r);
  print(r.$1);          // the first
  print(r.$2);          // the second
}` }
      ]
    },
    {
      heading: 'Fields with names',
      html: `
        <p><code>$1</code> and <code>$2</code> do not say much. You can give fields names instead, in the type and in the value. Both kinds can be mixed.</p>`,
      examples: [
        { code: dt`
({String city, int minute}) nextTrain() => (city: 'Oslo', minute: 495);

void main() {
  final t = nextTrain();
  print('\${t.city} at \${t.minute}');
  final (String, {int seats}) mixed = ('Voss', seats: 3);
  print('\${mixed.$1} \${mixed.seats}');
}` }
      ]
    },
    {
      heading: 'Equal content, equal record',
      html: `
        <p>Records compare their content by themselves. Two with the same shape and equal values are equal, and they work in sets and as keys of a map. This saves you the <code>==</code> and <code>hashCode</code> of lesson 4.8.</p>`,
      examples: [
        { code: dt`
void main() {
  print((1, 2) == (1, 2));
  print((x: 1, y: 2) == (y: 2, x: 1));      // the order of names does not matter
  final seats = {(4, 'A'): 'Ada', (4, 'B'): 'Ben'};
  print(seats[(4, 'B')]);
}` },
        { caption: 'A record never changes. To change something, make a new one:', expectError: true, code: dt`
void main() {
  final p = (x: 1, y: 2);
  p.x = 5;
  print(p);
}` }
      ]
    },
    {
      heading: 'A name for the shape',
      html: `
        <p>If the same shape appears in several places, give it a name with <code>typedef</code>. It is only a second name. Every record of this shape fits, wherever it comes from.</p>`,
      examples: [
        { code: dt`
typedef Seat = ({int row, String side});

String label(Seat s) => '\${s.row}\${s.side}';

void main() {
  print(label((row: 12, side: 'A')));
}` }
      ]
    },
    {
      heading: 'Record or class?',
      html: `
        <ul><li><b>Record</b>: a few values that travel together for a short way. The result of a function, a key of a map.</li><li><b>Class</b>: something with a name in your program, with rules or methods, or something that may grow.</li></ul>`,
      tip: 'One value in a record needs a comma: <code>(5,)</code>. Without it, <code>(5)</code> is simply the number 5 in parentheses.'
    }
  ],
  exercises: [
    {
      id: 're-split',
      title: 'Name and domain',
      instructions: `<p>Complete <code>splitEmail</code>. For <code>'ada@example.com'</code> it returns the record <code>(user: 'ada', domain: 'example.com')</code>. Choose the right return type.</p>`,
      starter: dt`
String splitEmail(String email) {
  return email;
}

void main() {
  print(splitEmail('ada@example.com'));
}`,
      hint: '({String user, String domain}) splitEmail(String email) { final parts = email.split(\'@\'); return (user: parts[0], domain: parts[1]); }',
      solution: dt`
({String user, String domain}) splitEmail(String email) {
  final parts = email.split('@');
  return (user: parts[0], domain: parts[1]);
}

void main() {
  print(splitEmail('ada@example.com'));
}`,
      tests: dt`
test('two named fields', () { final r = splitEmail('ada@example.com'); expect(r == (user: 'ada', domain: 'example.com'), true, 'Return a record with the names user and domain.'); });`
    },
    {
      id: 're-stats',
      title: 'Three numbers at once',
      instructions: `<p>Complete <code>stats</code>: for a list of numbers it returns <code>(count, sum, average)</code> as a record without names. For an empty list the average is 0.</p>`,
      starter: dt`
(int, int, double) stats(List<int> numbers) {
  return (0, 0, 0);
}

void main() {
  print(stats([2, 4, 9]));
}`,
      hint: 'Add up in a loop. At the end: return (numbers.length, sum, numbers.isEmpty ? 0 : sum / numbers.length);',
      solution: dt`
(int, int, double) stats(List<int> numbers) {
  var sum = 0;
  for (final n in numbers) {
    sum += n;
  }
  return (numbers.length, sum, numbers.isEmpty ? 0 : sum / numbers.length);
}

void main() {
  print(stats([2, 4, 9]));
}`,
      tests: dt`
test('three numbers', () { expect(stats([2, 4, 9]), (3, 15, 5.0)); });
test('empty', () { expect(stats([]), (0, 0, 0.0)); });`
    }
  ],
  quiz: [
    { q: 'How do you read the first field of <code>(3, \'a\')</code> in <code>r</code>?', options: ['<code>r[0]</code>', '<code>r.first</code>', '<code>r.$1</code>', '<code>r.0</code>'], answer: 2, explain: 'The positions start at 1.' },
    { q: 'What does <code>(1, 2) == (1, 2)</code> give?', options: ['<code>true</code>', '<code>false</code>', 'An error', 'It depends'], answer: 0, explain: 'Records compare their content.' },
    { q: 'How do you change a field of a record?', options: ['<code>r.x = 5</code>', 'With a setter', 'Not at all, you make a new record', 'With <code>late</code>'], answer: 2, explain: 'Records are immutable.' },
    { q: 'When is a class the better choice?', options: ['For the result of one function', 'When the thing has rules, methods or a future', 'For keys of a map', 'For two numbers'], answer: 1, explain: 'A record is a bundle, a class is a concept.' }
  ]
});
