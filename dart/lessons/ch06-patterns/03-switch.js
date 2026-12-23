window.LESSONS.push({
  id: 'switch',
  title: 'Switch Statements and Expressions',
  summary: 'One value, many cases: as a series of steps or as a value.',
  sections: [
    {
      heading: 'The statement',
      html: `
        <p><code>switch</code> compares a value with one case after the other. The first that fits runs, and then the switch is done. No <code>break</code> is needed. Several cases with one body are written one below the other or joined with <code>||</code>.</p>`,
      examples: [
        { code: dt`
void open(String day) {
  switch (day) {
    case 'saturday' || 'sunday':
      print('open from 10');
    case 'monday':
      print('closed');
    default:
      print('open from 7');
  }
}

void main() {
  open('sunday');
  open('monday');
  open('friday');
}` }
      ]
    },
    {
      heading: 'The expression',
      html: `
        <p>Most of the time you want a value. Then <code>switch</code> can stand on the right side. Each line is <code>pattern =&gt; value</code>, with commas between them, and <code>_</code> stands for all the rest.</p>`,
      examples: [
        { code: dt`
String season(int month) => switch (month) {
  12 || 1 || 2 => 'winter',
  >= 3 && <= 5 => 'spring',
  >= 6 && <= 8 => 'summer',
  >= 9 && <= 11 => 'autumn',
  _ => throw ArgumentError('no month $month'),
};

void main() {
  print([1, 4, 11].map(season).toList());
}` },
        { caption: 'An expression must always give a value, so it has to be complete:', expectError: true, code: dt`
String size(int n) => switch (n) {
  0 => 'none',
  1 => 'one',
};

void main() {
  print(size(5));
}` }
      ]
    },
    {
      heading: 'The first match wins',
      html: `
        <p>Cases are tried from top to bottom. A wide case at the top swallows everything below it. Put the special ones first.</p>`,
      examples: [
        { code: dt`
String grade(int points) => switch (points) {
  >= 90 => 'excellent',
  >= 50 => 'passed',
  _ => 'try again',
};

void main() {
  print(grade(95));
  print(grade(50));
}` }
      ]
    },
    {
      heading: 'Two values at a time',
      html: `
        <p>Put two values into a record and you can switch over both. A decision table in code, and much easier to check than nested <code>if</code>s.</p>`,
      examples: [
        { code: dt`
String signal(bool trackFree, bool doorsClosed) => switch ((trackFree, doorsClosed)) {
  (true, true) => 'go',
  (true, false) => 'close the doors',
  (false, _) => 'wait',
};

void main() {
  print(signal(true, false));
  print(signal(false, true));
}` }
      ]
    },
    {
      heading: 'Which form?',
      html: `
        <p>Do you need a value? Take the expression. Does each case do several things? Take the statement. For a yes-or-no question, <code>if</code> or <code>? :</code> is still the shortest.</p>`,
      tip: 'The statement writes <code>case … :</code>, the expression writes <code>… =&gt;</code>. The expression ends with <code>};</code> when it stands on the right side of <code>=</code> or <code>=&gt;</code>.'
    }
  ],
  exercises: [
    {
      id: 'sw-price',
      title: 'Fares by age',
      instructions: `<p>Complete <code>fare</code> with a <code>switch</code> expression: negative ages throw an <code>ArgumentError</code>, under 6 costs 0, under 16 costs 20, 67 and over costs 25, everybody else 40.</p>`,
      starter: dt`
int fare(int age) {
  if (age < 6) return 0;
  return 40;
}

void main() {
  print(fare(10));
}`,
      hint: '< 0 => throw ArgumentError(\'...\'), then < 6 => 0, < 16 => 20, >= 67 => 25, _ => 40',
      solution: dt`
int fare(int age) => switch (age) {
  < 0 => throw ArgumentError('age $age'),
  < 6 => 0,
  < 16 => 20,
  >= 67 => 25,
  _ => 40,
};

void main() {
  print(fare(10));
}`,
      tests: dt`
test('all groups', () { expect([fare(0), fare(5), fare(6), fare(15), fare(16), fare(66), fare(67)], [0, 0, 20, 20, 40, 40, 25]); });
test('negative', () { expectThrows<ArgumentError>(() => fare(-1)); });
test('a switch expression', () { uses(r'=>\s*switch|return\s+switch|=\s*switch', 'Use switch as a value.'); });`
    },
    {
      id: 'sw-table',
      title: 'Rock, paper, scissors',
      instructions: `<p>Complete <code>winner</code>. It gets two of <code>rock</code>, <code>paper</code>, <code>scissors</code> and returns <code>first</code>, <code>second</code> or <code>draw</code>. Switch over a record of both.</p>`,
      starter: dt`
enum Hand { rock, paper, scissors }

String winner(Hand a, Hand b) {
  return 'draw';
}

void main() {
  print(winner(Hand.rock, Hand.scissors));
}`,
      hint: 'switch ((a, b)) with three pairs in which the first wins, joined with ||. Before it: _ when a == b, or an if.',
      solution: dt`
enum Hand { rock, paper, scissors }

String winner(Hand a, Hand b) {
  if (a == b) return 'draw';
  return switch ((a, b)) {
    (.rock, .scissors) || (.scissors, .paper) || (.paper, .rock) => 'first',
    _ => 'second',
  };
}

void main() {
  print(winner(Hand.rock, Hand.scissors));
}`,
      tests: dt`
test('draws', () { for (final h in Hand.values) expect(winner(h, h), 'draw'); });
test('first wins', () { expect([winner(Hand.rock, Hand.scissors), winner(Hand.scissors, Hand.paper), winner(Hand.paper, Hand.rock)], ['first', 'first', 'first']); });
test('second wins', () { expect([winner(Hand.scissors, Hand.rock), winner(Hand.paper, Hand.scissors), winner(Hand.rock, Hand.paper)], ['second', 'second', 'second']); });`
    }
  ],
  quiz: [
    { q: 'What happens after a case of a Dart <code>switch</code> has run?', options: ['It falls through to the next one', 'The switch is done', '<code>default</code> runs as well', 'An error without <code>break</code>'], answer: 1, explain: 'Unlike in C or Java, there is no falling through.' },
    { q: 'What does <code>_ =&gt; \'other\'</code> mean in a switch expression?', options: ['The value is called <code>_</code>', 'All cases that did not fit so far', 'Only <code>null</code>', 'An error'], answer: 1, explain: 'In the statement the word is <code>default</code>, or <code>case _</code>.' },
    { q: '<code>&gt;= 50 =&gt; \'passed\'</code> stands above <code>&gt;= 90 =&gt; \'excellent\'</code>. What does 95 give?', options: ['<code>excellent</code>', '<code>passed</code>', 'Both', 'An error'], answer: 1, explain: 'The first match wins. Special cases go first.' },
    { q: 'How do you switch over two values at once?', options: ['With two switches', 'With a record: <code>switch ((a, b))</code>', 'With <code>switch (a, b)</code>', 'Not at all'], answer: 1, explain: 'Note the double parentheses.' }
  ]
});
