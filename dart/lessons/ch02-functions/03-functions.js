window.LESSONS.push({
  id: 'functions',
  title: 'Functions',
  summary: 'Values in, one value out: parameters, return, arrow functions and functions inside functions.',
  sections: [
    {
      heading: 'Anatomy of a function',
      html: `
        <p>A function has a name, takes parameters and gives back a value. The type in front of the name says what comes out. <code>void</code> means: nothing you could use.</p>`,
      examples: [
        { code: dt`
double tripPrice(int distance, double perKm) {
  final price = distance * perKm;
  return price;
}

void main() {
  print(tripPrice(500, 0.12));
}` },
        { caption: 'A function that promises a value has to give one on every path:', expectError: true, code: dt`
int platformFor(String city) {
  if (city == 'Oslo') {
    return 1;
  }
}

void main() {
  print(platformFor('Voss'));
}` }
      ]
    },
    {
      heading: 'Arrow functions',
      html: `
        <p>When the whole body is one expression, write <code>=&gt;</code> and the expression. No braces, no <code>return</code>. It means exactly the same.</p>`,
      examples: [
        { code: dt`
int seats(int coaches) => coaches * 60;
bool isLate(int minutes) => minutes > 3;

void main() {
  print(seats(4));
  print(isLate(2));
}` }
      ],
      tip: 'After <code>=&gt;</code> comes one <b>expression</b>, not a statement. <code>=&gt; if (x) …</code> does not work, but <code>=&gt; x ? a : b</code> and a <code>switch</code> expression do.'
    },
    {
      heading: 'Always write the types',
      html: `
        <p>Dart works out types inside a function. At its border you should write them yourself. If you leave out a parameter type, it becomes <code>dynamic</code>: anything goes, and nothing is checked until the program runs.</p>`,
      examples: [
        { caption: 'Without a type the mistake is only found at run time:', expectError: true, code: dt`
double half(value) => value / 2;

void main() {
  print(half(9));
  print(half('nine'));
}` }
      ]
    },
    {
      heading: 'Functions inside functions',
      html: `
        <p>A function can stand inside another one. It is visible only there, and it sees the names around it. Good for a small helper that nobody else needs.</p>`,
      examples: [
        { code: dt`
String timetable(List<int> minutes) {
  String two(int n) => n.toString().padLeft(2, '0');
  final lines = <String>[];
  for (final m in minutes) {
    lines.add('\${two(m ~/ 60)}:\${two(m % 60)}');
  }
  return lines.join(' ');
}

void main() {
  print(timetable([495, 580, 665]));
}` }
      ]
    },
    {
      heading: 'Calling itself',
      html: `
        <p>A function may call itself. That needs two things: a case that ends it, and a step that comes closer to that case. If it never ends, the program runs out of room and stops with a stack overflow.</p>`,
      examples: [
        { code: dt`
int factorial(int n) => n <= 1 ? 1 : n * factorial(n - 1);

void main() {
  print(factorial(5));
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fu-celsius',
      title: 'Celsius to Fahrenheit',
      instructions: `<p>Write <code>toFahrenheit</code> as an arrow function. The formula: times 9, divided by 5, plus 32.</p>`,
      starter: dt`
double toFahrenheit(double celsius) {
  return celsius;
}

void main() {
  print(toFahrenheit(20));
}`,
      hint: 'double toFahrenheit(double celsius) => celsius * 9 / 5 + 32;',
      solution: dt`
double toFahrenheit(double celsius) => celsius * 9 / 5 + 32;

void main() {
  print(toFahrenheit(20));
}`,
      tests: dt`
test('20 degrees', () { expect(toFahrenheit(20), 68); });
test('0 degrees', () { expect(toFahrenheit(0), 32); });
test('-40 is the same on both', () { expect(toFahrenheit(-40), -40); });
test('an arrow function', () { uses(r'toFahrenheit\s*\([^)]*\)\s*=>', 'Use => for the body.'); });`
    },
    {
      id: 'fu-clamp',
      title: 'Keep it between',
      instructions: `<p>Write <code>limit(value, low, high)</code>. It returns <code>low</code> when the value is too small, <code>high</code> when it is too large, and otherwise the value itself. All are <code>int</code>.</p>`,
      starter: dt`
// write limit here

void main() {
  print(limit(120, 0, 100));
}`,
      hint: 'int limit(int value, int low, int high) { if (value < low) return low; ... }',
      solution: dt`
int limit(int value, int low, int high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

void main() {
  print(limit(120, 0, 100));
}`,
      tests: dt`
test('too large', () { expect(limit(120, 0, 100), 100); });
test('too small', () { expect(limit(-5, 0, 100), 0); });
test('just right', () { expect(limit(42, 0, 100), 42); });
test('the parameters have types', () { uses(r'limit\s*\(\s*int', 'Write the types of the parameters.'); });`
    },
    {
      id: 'fu-digits',
      title: 'Sum of the digits',
      instructions: `<p>Write <code>digitSum</code> so that it calls itself: the sum of the digits of 482 is 2 plus the digit sum of 48. A number with one digit is its own digit sum.</p>`,
      starter: dt`
int digitSum(int n) {
  return n;
}

void main() {
  print(digitSum(482));
}`,
      hint: 'The last digit is n % 10, the rest is n ~/ 10. Stop when n < 10.',
      solution: dt`
int digitSum(int n) => n < 10 ? n : n % 10 + digitSum(n ~/ 10);

void main() {
  print(digitSum(482));
}`,
      tests: dt`
test('482', () { expect(digitSum(482), 14); });
test('one digit', () { expect(digitSum(7), 7); });
test('a long one', () { expect(digitSum(99999), 45); });`
    }
  ],
  quiz: [
    { q: 'What does <code>void</code> in front of a function say?', options: ['It takes no parameters', 'It gives back nothing you could use', 'It is private', 'It may return anything'], answer: 1, explain: 'The parameters stand between the parentheses.' },
    { q: 'Which arrow function is correct?', options: ['<code>int twice(int n) =&gt; { return n * 2; };</code>', '<code>int twice(int n) =&gt; n * 2;</code>', '<code>int twice(int n) =&gt; return n * 2;</code>', '<code>int twice(int n) { =&gt; n * 2; }</code>'], answer: 1, explain: 'After the arrow comes one expression, without <code>return</code> or braces.' },
    { q: 'You write <code>f(x)</code> without a type for <code>x</code>. What is its type?', options: ['<code>Object</code>', '<code>int</code>', '<code>dynamic</code>, so mistakes are only found when the program runs', 'The compiler refuses it'], answer: 2, explain: 'Write parameter types. The analyzer can be told to insist on them.' },
    { q: 'What does a function that calls itself always need?', options: ['A case in which it does not call itself', 'A loop', 'A <code>void</code> type', 'A list'], answer: 0, explain: 'Without an end it runs until the stack is full.' }
  ]
});
