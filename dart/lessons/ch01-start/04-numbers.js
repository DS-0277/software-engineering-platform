window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers and Booleans',
  summary: 'int, double and num, the two kinds of division, true and false, and why the web counts differently.',
  sections: [
    {
      heading: 'int, double and num',
      html: `
        <p>Dart has two number types. <code>int</code> holds whole numbers, <code>double</code> holds numbers with a decimal point. Both are kinds of <code>num</code>, so a <code>num</code> can hold either.</p>
        <p>You may put a whole number where a <code>double</code> is asked for. The other direction needs a decision from you: round, or cut off.</p>`,
      examples: [
        { code: dt`
void main() {
  int stops = 9;
  double price = 12;          // 12 becomes a double
  num either = 3.5;
  print(stops * price);
  print(either.round());      // 4
  print(either.toInt());      // 3, cut off
  print(1_000_000);           // underscores only help you read
}` },
        { caption: 'A double does not slip into an int by itself:', expectError: true, code: dt`
void main() {
  int half = 7 / 2;
  print(half);
}` }
      ]
    },
    {
      heading: 'Two ways to divide',
      html: `
        <p>That error surprises many people. In Dart, <code>/</code> <b>always</b> gives a <code>double</code>, even for 8 / 2. For whole numbers there is <code>~/</code>, which divides and drops the rest. The rest itself comes from <code>%</code>.</p>`,
      examples: [
        { code: dt`
void main() {
  const minutes = 135;
  print(minutes / 60);        // 2.25
  print(minutes ~/ 60);       // 2 whole hours
  print(minutes % 60);        // and 15 minutes
  print(-7 % 3);              // never negative: 2
}` }
      ],
      tip: 'Think of <code>~/</code> as "divide, roughly". Hours and minutes, pages and rows, coaches and seats: they all need <code>~/</code> and <code>%</code> together.'
    },
    {
      heading: 'Text to number, number to text',
      html: `
        <p><code>int.parse</code> reads a number from text and throws an error if there is none. <code>int.tryParse</code> gives <code>null</code> instead, which you can answer with a default (Chapter 3). The other way round, <code>toStringAsFixed</code> picks the number of decimals.</p>`,
      examples: [
        { code: dt`
void main() {
  print(int.parse('42') + 1);
  print(int.tryParse('forty') ?? 0);
  print(double.parse('3.14'));
  print((10 / 3).toStringAsFixed(2));
  print(255.toRadixString(16));
}` }
      ]
    },
    {
      heading: 'true and false',
      html: `
        <p>A <code>bool</code> is <code>true</code> or <code>false</code>, nothing else. Dart does not treat 0, empty text or <code>null</code> as false. A condition has to be a real <code>bool</code>, so you write the question you mean.</p>`,
      examples: [
        { code: dt`
void main() {
  final seats = 0;
  final soldOut = seats == 0;
  print(soldOut);
  print(!soldOut);
  print(seats > 0 || soldOut);
}` },
        { caption: 'In JavaScript this would work. Dart asks: which question did you mean?', expectError: true, code: dt`
void main() {
  final seats = 3;
  if (seats) {
    print('Seats left');
  }
}` }
      ]
    },
    {
      heading: 'Same number, two platforms',
      html: `
        <p>Compiled to machine code, an <code>int</code> has 64 bits. Compiled to JavaScript, all numbers are JavaScript numbers, and those are <code>double</code>s. They count whole numbers exactly up to about 9 quadrillion (2 to the power of 53). Beyond that they start to skip.</p>
        <p>This course runs in your browser, so you see the web side. Two small differences are worth knowing: <code>print(3.0)</code> writes <code>3</code> here and <code>3.0</code> on your computer, and very large numbers lose their last digits.</p>`,
      examples: [
        { code: dt`
void main() {
  print(3.0);                          // web: 3      computer: 3.0
  final big = 9007199254740992;        // 2 to the power of 53
  print(big + 1 == big);               // web: true   computer: false
  print(0.1 + 0.2);                    // everywhere the same
}` }
      ],
      tip: 'Need huge whole numbers? <code>BigInt</code> has no upper limit and works the same on every platform: <code>BigInt.two.pow(100)</code>.'
    }
  ],
  exercises: [
    {
      id: 'nu-time',
      title: 'Hours and minutes',
      instructions: `<p>Complete <code>duration</code>. It gets minutes and returns text such as <code>2 h 15 min</code>.</p>`,
      starter: dt`
String duration(int minutes) {
  return '$minutes min';
}

void main() {
  print(duration(135));
}`,
      hint: 'Whole hours: minutes ~/ 60. What is left: minutes % 60. In a text, a calculation goes into ${ }.',
      solution: dt`
String duration(int minutes) {
  return '\${minutes ~/ 60} h \${minutes % 60} min';
}

void main() {
  print(duration(135));
}`,
      tests: dt`
test('135 minutes', () { expect(duration(135), '2 h 15 min'); });
test('less than an hour', () { expect(duration(45), '0 h 45 min'); });
test('exactly three hours', () { expect(duration(180), '3 h 0 min'); });`
    },
    {
      id: 'nu-coaches',
      title: 'How many coaches?',
      instructions: `<p>A coach has 60 seats. Complete <code>coachesFor</code> so that everyone gets a seat: 60 people need 1 coach, 61 need 2, and nobody needs none.</p>`,
      starter: dt`
int coachesFor(int people) {
  return people ~/ 60;
}

void main() {
  print(coachesFor(61));
}`,
      hint: '(people / 60).ceil() rounds up. Another way: (people + 59) ~/ 60.',
      solution: dt`
int coachesFor(int people) {
  return (people / 60).ceil();
}

void main() {
  print(coachesFor(61));
}`,
      tests: dt`
test('full coaches', () { expect(coachesFor(60), 1); expect(coachesFor(120), 2); });
test('one more person', () { expect(coachesFor(61), 2); });
test('nobody', () { expect(coachesFor(0), 0); });`
    },
    {
      id: 'nu-price',
      title: 'Read a price',
      instructions: `<p>Complete <code>readPrice</code>. The text may be a number like <code>'12.5'</code>, or nonsense. Return the number, or <code>-1</code> when there is none.</p>`,
      starter: dt`
double readPrice(String text) {
  return double.parse(text);
}

void main() {
  print(readPrice('12.5'));
}`,
      hint: 'double.tryParse gives null for nonsense, and ?? puts something in its place.',
      solution: dt`
double readPrice(String text) {
  return double.tryParse(text) ?? -1;
}

void main() {
  print(readPrice('12.5'));
}`,
      tests: dt`
test('a number', () { expect(readPrice('12.5'), 12.5); expect(readPrice('8'), 8); });
test('nonsense', () { expect(readPrice('free'), -1); expect(readPrice(''), -1); });`
    }
  ],
  quiz: [
    { q: 'What does <code>7 ~/ 2</code> give?', options: ['3.5', '3', '4', '1'], answer: 1, explain: '<code>~/</code> divides and drops the rest. <code>7 / 2</code> would be 3.5.' },
    { q: 'What is the type of <code>8 / 2</code>?', options: ['<code>int</code>', '<code>double</code>', '<code>num</code>', 'It depends on the platform'], answer: 1, explain: '<code>/</code> always gives a <code>double</code>, even when the division works out evenly.' },
    { q: '<code>if (count)</code> with <code>var count = 1;</code>. What happens?', options: ['The branch runs, 1 counts as true', 'The branch is skipped', 'A compile error: the condition must be a <code>bool</code>', 'It runs only on the web'], answer: 2, explain: 'Write the question: <code>if (count &gt; 0)</code>.' },
    { q: 'Why can very large whole numbers be wrong on the web?', options: ['Browsers are slow', 'JavaScript stores all numbers as doubles, which are exact only up to 2 to the power of 53', 'Dart rounds them on purpose', 'The web has no <code>int</code> type for text'], answer: 1, explain: 'If you need more digits everywhere, use <code>BigInt</code>.' }
  ]
});
