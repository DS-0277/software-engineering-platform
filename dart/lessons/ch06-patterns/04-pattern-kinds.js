window.LESSONS.push({
  id: 'pattern-kinds',
  title: 'A Field Guide to Patterns',
  summary: 'All kinds of patterns, with a small example of each.',
  sections: [
    {
      heading: 'What is a pattern?',
      html: `
        <p>A <b>pattern</b> describes how a value looks. It can do two things, often at the same time: <b>check</b> whether the value fits, and <b>unpack</b> it into names. You have seen patterns in declarations and in <code>switch</code>. Here are the kinds you can combine.</p>`
    },
    {
      heading: 'Constants, comparisons, logic',
      html: `
        <p>A constant fits only itself. A comparison such as <code>&gt; 5</code> fits a range. <code>&amp;&amp;</code> wants both sides, <code>||</code> at least one.</p>`,
      examples: [
        { code: dt`
String size(int n) => switch (n) {
  0 => 'empty',
  1 || 2 || 3 => 'a few',
  > 3 && < 10 => 'some',
  _ => 'many',
};

void main() {
  print([0, 2, 7, 50].map(size).toList());
}` }
      ]
    },
    {
      heading: 'Variables, types, wildcards',
      html: `
        <p><code>final x</code> or <code>var x</code> fits anything and gives it a name. <code>int n</code> fits only an <code>int</code>, and names it. <code>_</code> fits anything without a name, <code>String _</code> any text.</p>`,
      examples: [
        { code: dt`
String kind(Object? value) => switch (value) {
  null => 'nothing',
  int n when n.isNegative => 'negative $n',
  int n => 'number $n',
  String _ => 'some text',
  final other => 'something: $other',
};

void main() {
  print([null, -3, 4, 'hi', true].map(kind).toList());
}` }
      ]
    },
    {
      heading: 'Null checks and casts',
      html: `
        <p><code>final x?</code> fits everything except null, and gives the name a type without a question mark. <code>x!</code> insists that it is not null, <code>x as int</code> insists on a type. The last two throw if they are wrong, so they are for unpacking, not for asking.</p>`,
      examples: [
        { code: dt`
String show(String? note) => switch (note) {
  final n? => 'note: $n',
  null => 'no note',
};

void main() {
  print(show('window'));
  print(show(null));
  final (name as String, age!) = ('Ada' as Object, 36 as int?);
  print('$name \${age + 1}');
}` }
      ]
    },
    {
      heading: 'Containers',
      html: `
        <p>Records, lists, maps and objects have patterns that contain other patterns. You can nest them as deep as the value goes. The next lesson is about these.</p>`,
      examples: [
        { code: dt`
void main() {
  final data = {'trip': ('Oslo', [495, 605])};
  final {'trip': (city, [first, _])} = data;
  print('$city $first');
}` }
      ]
    },
    {
      heading: 'Two surroundings',
      html: `
        <p>In a declaration, a pattern must always fit: <code>final (a, b) = pair;</code>. In a <code>switch</code> or <code>if</code>-<code>case</code> it may fail. So <code>if (x case 5)</code> is fine, but <code>final 5 = x;</code> makes no sense and does not compile.</p>`,
      tip: 'A plain name in a <code>case</code> is not a new variable but a constant. <code>case limit:</code> compares with the constant <code>limit</code>. To bind, write <code>final limit</code>.'
    }
  ],
  exercises: [
    {
      id: 'pk-sort',
      title: 'Which kind of ticket?',
      instructions: `<p>Complete <code>classify(Object? code)</code> with one <code>switch</code> expression: <code>null</code> gives <code>none</code>, an <code>int</code> from 1 to 99 gives <code>platform</code>, any other <code>int</code> gives <code>number</code>, empty text gives <code>blank</code>, other text gives <code>code X</code> with the text, everything else gives <code>unknown</code>.</p>`,
      starter: dt`
String classify(Object? code) {
  return 'unknown';
}

void main() {
  print(classify(12));
}`,
      hint: '>= 1 && <= 99 only works on numbers, so ask for the type first: int n when n >= 1 && n <= 99 => \'platform\'',
      solution: dt`
String classify(Object? code) => switch (code) {
  null => 'none',
  int n when n >= 1 && n <= 99 => 'platform',
  int _ => 'number',
  '' => 'blank',
  String s => 'code $s',
  _ => 'unknown',
};

void main() {
  print(classify(12));
}`,
      tests: dt`
test('all six', () { expect([null, 12, 500, 0, '', 'AB', 2.5].map(classify).toList(), ['none', 'platform', 'number', 'number', 'blank', 'code AB', 'unknown']); });`
    },
    {
      id: 'pk-nest',
      title: 'Reach inside',
      instructions: `<p><code>data</code> has the shape <code>('Ada', {'seats': [12, 14]})</code>. With <b>one</b> pattern in a declaration, get the name and the two seats, and return <code>Ada: 12 and 14</code>.</p>`,
      starter: dt`
String read((String, Map<String, List<int>>) data) {
  return '$data';
}

void main() {
  print(read(('Ada', {'seats': [12, 14]})));
}`,
      hint: 'final (name, {\'seats\': [a, b]}) = data;',
      solution: dt`
String read((String, Map<String, List<int>>) data) {
  final (name, {'seats': [a, b]}) = data;
  return '$name: $a and $b';
}

void main() {
  print(read(('Ada', {'seats': [12, 14]})));
}`,
      tests: dt`
test('reads it', () { expect(read(('Ada', {'seats': [12, 14]})), 'Ada: 12 and 14'); expect(read(('Ben', {'seats': [1, 2]})), 'Ben: 1 and 2'); });
test('with a pattern', () { uses(r"final \(.*\{\s*'seats'", 'Unpack it in one declaration.'); });`
    }
  ],
  quiz: [
    { q: 'Which pattern fits every value except null and gives it a name?', options: ['<code>final x</code>', '<code>final x?</code>', '<code>_</code>', '<code>x!</code>'], answer: 1, explain: '<code>final x</code> also takes null. <code>x!</code> would throw.' },
    { q: 'What does <code>case limit:</code> do if <code>limit</code> is a constant?', options: ['It binds the value to a new name <code>limit</code>', 'It compares with the constant', 'It is always true', 'It is an error'], answer: 1, explain: 'To bind, write <code>case final limit:</code>.' },
    { q: 'Where may a pattern fail without an exception?', options: ['In <code>final (a, b) = pair;</code>', 'In <code>switch</code> and <code>if</code>-<code>case</code>', 'Everywhere', 'Nowhere'], answer: 1, explain: 'In a declaration it has to fit.' },
    { q: 'What does <code>&gt; 3 &amp;&amp; &lt; 10</code> fit?', options: ['3 and 10', 'Numbers between 3 and 10, without the ends', 'Everything', 'It is no pattern'], answer: 1, explain: 'Two comparison patterns, joined.' }
  ]
});
