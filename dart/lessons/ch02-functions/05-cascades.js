window.LESSONS.push({
  id: 'cascades',
  title: 'Cascades',
  summary: 'Several calls on the same object without repeating its name, and the difference between . and ..',
  sections: [
    {
      heading: 'Again and again the same name',
      html: `
        <p>Often you create an object and then call one method after another on it. The name appears on every line, although nothing new is said.</p>
        <p>With a <b>cascade</b> you write <code>..</code> instead of <code>.</code>. It calls the method and then gives you the <b>object</b> again, not the result of the call.</p>`,
      examples: [
        { code: dt`
void main() {
  final a = StringBuffer();
  a.write('Oslo');
  a.write(' > ');
  a.write('Voss');
  print(a);

  final b = StringBuffer()
    ..write('Oslo')
    ..write(' > ')
    ..write('Voss');
  print(b);
}` }
      ]
    },
    {
      heading: 'What you get back',
      html: `
        <p>This is the whole trick. <code>list.add(4)</code> gives back nothing. <code>list..add(4)</code> gives back the list. That is why a cascade can stand to the right of <code>=</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Voss', 'Oslo', 'Bergen']
    ..sort()
    ..add('Flåm');
  print(stops);
}` },
        { caption: 'With a single dot you get the result of sort, and sort gives nothing back:', expectError: true, code: dt`
void main() {
  final stops = ['Voss', 'Oslo', 'Bergen'].sort();
  print(stops);
}` }
      ]
    },
    {
      heading: 'Properties too',
      html: `
        <p>A cascade can also set fields, and use <code>[]</code>. This is common with objects that are created first and filled in afterwards.</p>`,
      examples: [
        { code: dt`
class Coach {
  String name = '?';
  int seats = 0;
  final extras = <String>[];
}

void main() {
  final coach = Coach()
    ..name = 'Dining car'
    ..seats = 24
    ..extras.add('piano')
    ..extras.add('lamps');
  print('\${coach.name}: \${coach.seats} seats, \${coach.extras}');

  final signs = <String, int>{}
    ..['exit'] = 2
    ..['quiet'] = 1;
  print(signs);
}` }
      ]
    },
    {
      heading: 'A question mark in front',
      html: `
        <p>If the object may be <code>null</code>, start the cascade with <code>?..</code>. Then the whole cascade is skipped when there is nothing.</p>`,
      examples: [
        { code: dt`
void main() {
  final List<int>? none = null;
  none
    ?..add(1)
    ..add(2);
  print(none);
}` }
      ]
    },
    {
      heading: 'When not to',
      html: `
        <p>A cascade is for <b>setting things up</b>. If you need the result of a call, use a normal dot. And if you mix <code>.</code> and <code>..</code> in one long chain, readers get lost. Parentheses help, two statements help more.</p>`,
      examples: [
        { code: dt`
void main() {
  final numbers = [3, 1, 2];
  final biggest = (numbers..sort()).last;    // sort, then ask the list
  print(biggest);
}` }
      ],
      tip: '<code>forEach(print)</code> after a cascade is a handy way to look into the middle of something: <code>list..forEach(print)</code> prints everything and still gives you the list.'
    }
  ],
  exercises: [
    {
      id: 'ca-board',
      title: 'Build the board',
      instructions: `<p>Rewrite the body with one cascade. <code>board</code> should create a <code>StringBuffer</code>, write the three pieces and return it as text. The name <code>b</code> should not appear any more.</p>`,
      starter: dt`
String board(String city, String time) {
  final b = StringBuffer();
  b.write(time);
  b.write('  ');
  b.write(city);
  return b.toString();
}

void main() {
  print(board('Oslo', '08:15'));
}`,
      hint: '(StringBuffer()..write(time)..write(\'  \')..write(city)).toString(). The parentheses are needed, or toString belongs to the last write.',
      solution: dt`
String board(String city, String time) {
  return (StringBuffer()
        ..write(time)
        ..write('  ')
        ..write(city))
      .toString();
}

void main() {
  print(board('Oslo', '08:15'));
}`,
      tests: dt`
test('still the same text', () { expect(board('Oslo', '08:15'), '08:15  Oslo'); });
test('one cascade', () { uses(r'\.\.write', 'Use ..write'); avoids(r'\bb\s*\.', 'The name b is not needed any more.'); });`
    },
    {
      id: 'ca-sorted',
      title: 'A sorted copy',
      instructions: `<p>Complete <code>sorted</code>. It returns a sorted <b>copy</b> of the list in one expression. The original must stay as it is.</p>`,
      starter: dt`
List<int> sorted(List<int> numbers) => numbers;

void main() {
  final n = [3, 1, 2];
  print(sorted(n));
  print(n);
}`,
      hint: 'numbers.toList() makes a copy. sort() on it gives nothing back, ..sort() gives the copy.',
      solution: dt`
List<int> sorted(List<int> numbers) => numbers.toList()..sort();

void main() {
  final n = [3, 1, 2];
  print(sorted(n));
  print(n);
}`,
      tests: dt`
test('sorted', () { expect(sorted([3, 1, 2]), [1, 2, 3]); });
test('the original stays', () { final n = [3, 1, 2]; sorted(n); expect(n, [3, 1, 2]); });`
    }
  ],
  quiz: [
    { q: 'What does <code>list..add(4)</code> give you?', options: ['Nothing', '4', 'The list', '<code>true</code>'], answer: 2, explain: '<code>..</code> calls the method and hands you the object again.' },
    { q: '<code>final x = [2, 1].sort();</code> does not work as hoped. Why?', options: ['<code>sort</code> needs an argument', '<code>sort</code> gives nothing back. Write <code>[2, 1]..sort()</code>', 'Lists cannot be sorted', '<code>final</code> lists cannot change'], answer: 1, explain: 'It sorts the list in place, and its result is <code>void</code>.' },
    { q: 'What does <code>?..</code> do?', options: ['It asks whether the method exists', 'It skips the whole cascade if the object is <code>null</code>', 'It catches errors', 'It is the same as <code>..</code>'], answer: 1, explain: 'It only has to stand in front of the first call.' },
    { q: 'When is a cascade the wrong tool?', options: ['When creating an object', 'When setting three properties', 'When you need the result of one of the calls', 'With a <code>StringBuffer</code>'], answer: 2, explain: 'The result of each call in a cascade is thrown away.' }
  ]
});
