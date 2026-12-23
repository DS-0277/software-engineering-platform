window.LESSONS.push({
  id: 'strings',
  title: 'Strings',
  summary: 'Quotes, values inside text, several lines at once, and the tools every string brings along.',
  sections: [
    {
      heading: 'Values inside text',
      html: `
        <p>A dollar sign puts a value into the text: <code>$name</code>. For anything longer than a name, use braces: <code>\${price * 2}</code>. This is called <b>interpolation</b>, and it is almost always nicer than joining pieces with <code>+</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  final city = 'Bergen';
  final tickets = 3;
  print('To $city');
  print('$tickets tickets cost \${tickets * 45} euros');
  print('$city has \${city.length} letters');
  print('\${city}sbanen');       // braces also end the name early
}` },
        { caption: 'Dart does not turn numbers into text for you when you use +:', expectError: true, code: dt`
void main() {
  print('Platform ' + 4);
}` }
      ]
    },
    {
      heading: 'Special characters and raw text',
      html: `
        <p>A backslash gives a character a special meaning: <code>\\n</code> is a new line, <code>\\'</code> a quote, <code>\\$</code> a plain dollar sign. With an <code>r</code> in front, the text is <b>raw</b>: nothing is special, which helps with patterns and Windows paths.</p>`,
      examples: [
        { code: dt`
void main() {
  print('It\'s \$5\nNext line');
  print(r'C:\new\table costs $5');
}` }
      ]
    },
    {
      heading: 'Text over several lines',
      html: `
        <p>Three quotes start a text that may run over many lines. And two strings next to each other are joined, without a <code>+</code>. That is handy when a line of code gets too long.</p>`,
      examples: [
        { code: dt`
void main() {
  print('''
DEPARTURES
  Oslo    08:15
  Bergen  09:40''');
  print('Please keep your luggage with you '
      'at all times.');
}` }
      ]
    },
    {
      heading: 'The tools of a string',
      html: `
        <p>A string never changes. Every tool below gives you a <b>new</b> string and leaves the old one alone. Forgetting to keep the result is the classic mistake.</p>`,
      examples: [
        { code: dt`
void main() {
  final raw = '  Oslo Central  ';
  raw.trim();                       // the result is thrown away
  print('[$raw]');
  final name = raw.trim();
  print('[$name]');
  print(name.toUpperCase());
  print(name.contains('Cen'));
  print(name.replaceAll('o', '0'));
  print(name.substring(0, 4));
  print(name.split(' '));
  print('7'.padLeft(2, '0'));       // good for clocks
}` }
      ]
    },
    {
      heading: 'Joining many pieces',
      html: `
        <p>For a list there is <code>join</code>. When you build a long text in a loop, use a <code>StringBuffer</code>: you write into it, and it makes one string at the end.</p>`,
      examples: [
        { code: dt`
void main() {
  print(['Oslo', 'Voss', 'Bergen'].join(' - '));
  final line = StringBuffer();
  for (var i = 1; i <= 4; i++) {
    line.write('=$i');
  }
  print(line);
  print('-' * 12);                  // a string times a number
}` }
      ],
      tip: 'An emoji can be longer than 1: <code>\'👍\'.length</code> is 2, because Dart counts UTF-16 units. If you cut text that people typed, use the <code>characters</code> package, which counts what people see.'
    }
  ],
  exercises: [
    {
      id: 'st-label',
      title: 'A luggage label',
      instructions: `<p>Complete <code>label</code>. For <code>'ada'</code> and <code>7</code> it returns <code>ADA #007</code>: capitals, and the number with three digits.</p>`,
      starter: dt`
String label(String name, int number) {
  return '$name $number';
}

void main() {
  print(label('ada', 7));
}`,
      hint: 'name.toUpperCase(), and a number becomes text with toString(). Then padLeft(3, \'0\').',
      solution: dt`
String label(String name, int number) {
  return '\${name.toUpperCase()} #\${number.toString().padLeft(3, '0')}';
}

void main() {
  print(label('ada', 7));
}`,
      tests: dt`
test('ada 7', () { expect(label('ada', 7), 'ADA #007'); });
test('ben 120', () { expect(label('ben', 120), 'BEN #120'); });`
    },
    {
      id: 'st-tidy',
      title: 'Tidy up a name',
      instructions: `<p>People type names with spaces around them and in odd capitals. Complete <code>tidy</code>: remove the spaces at the ends, make the first letter a capital and the rest small. <code>'  oSLO '</code> becomes <code>'Oslo'</code>. For empty text return empty text.</p>`,
      starter: dt`
String tidy(String text) {
  return text;
}

void main() {
  print(tidy('  oSLO '));
}`,
      hint: 'First final t = text.trim(); if t.isEmpty, return it. Then t[0].toUpperCase() + t.substring(1).toLowerCase().',
      solution: dt`
String tidy(String text) {
  final t = text.trim();
  if (t.isEmpty) return t;
  return t[0].toUpperCase() + t.substring(1).toLowerCase();
}

void main() {
  print(tidy('  oSLO '));
}`,
      tests: dt`
test('odd capitals', () { expect(tidy('  oSLO '), 'Oslo'); });
test('one letter', () { expect(tidy('a'), 'A'); });
test('empty', () { expect(tidy('   '), ''); });`
    },
    {
      id: 'st-route',
      title: 'Write the route',
      instructions: `<p>Complete <code>route</code>. For <code>['Oslo', 'Voss', 'Bergen']</code> it returns <code>Oslo &gt; Voss &gt; Bergen (3 stops)</code>.</p>`,
      starter: dt`
String route(List<String> stops) {
  return '$stops';
}

void main() {
  print(route(['Oslo', 'Voss', 'Bergen']));
}`,
      hint: 'stops.join(\' > \') and stops.length, both in ${ }.',
      solution: dt`
String route(List<String> stops) {
  return '\${stops.join(' > ')} (\${stops.length} stops)';
}

void main() {
  print(route(['Oslo', 'Voss', 'Bergen']));
}`,
      tests: dt`
test('three stops', () { expect(route(['Oslo', 'Voss', 'Bergen']), 'Oslo > Voss > Bergen (3 stops)'); });
test('two stops', () { expect(route(['A', 'B']), 'A > B (2 stops)'); });`
    }
  ],
  quiz: [
    { q: 'What does <code>\'${2 + 3}\'</code> give?', options: ['<code>2 + 3</code>', '<code>${2 + 3}</code>', '<code>5</code>, as text', 'An error'], answer: 2, explain: 'Inside <code>${ }</code> stands Dart code. Its result becomes text.' },
    { q: '<code>final s = \' hi \'; s.trim(); print(s.length);</code> What is printed?', options: ['2', '3', '4', 'An error'], answer: 2, explain: '<code>trim</code> gives a new string, and nobody kept it.' },
    { q: 'How do you write a text in which <code>\\n</code> stays as it is?', options: ['<code>\'\\n\'</code>', '<code>r\'\\n\'</code>', '<code>\'\'\'\\n\'\'\'</code>', '<code>"\\n"</code>'], answer: 1, explain: 'The <code>r</code> makes the string raw. Triple quotes only allow several lines.' },
    { q: 'What is wrong with <code>\'Seat \' + 12</code>?', options: ['Nothing', 'The space', '12 is not a string. Write <code>\'Seat $12\'</code> with a value, or <code>\'Seat ${12}\'</code>', '<code>+</code> does not exist for strings'], answer: 2, explain: '<code>+</code> joins two strings. Interpolation converts for you.' }
  ]
});
