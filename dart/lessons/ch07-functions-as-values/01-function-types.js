window.LESSONS.push({
  id: 'function-types',
  title: 'Function Types and Anonymous Functions',
  summary: 'A function is a value. You can store it, pass it on, and write it without a name.',
  sections: [
    {
      heading: 'A function in a variable',
      html: `
        <p>In Dart a function is an object like any other. Without parentheses, <code>shout</code> is the function itself. With parentheses, <code>shout('hi')</code> runs it.</p>`,
      examples: [
        { code: dt`
String shout(String s) => '\${s.toUpperCase()}!';

void main() {
  final f = shout;        // no parentheses: nothing runs yet
  print(f('mind the gap'));
  print(identical(f, shout));
}` }
      ]
    },
    {
      heading: 'The type of a function',
      html: `
        <p>A function type tells what goes in and what comes out: <code>String Function(String)</code>. With it you can say which functions a variable or a parameter accepts.</p>`,
      examples: [
        { code: dt`
int twice(int n) => n * 2;

int apply(int value, int Function(int) change) => change(value);

void main() {
  int Function(int) f = twice;
  print(f(4));
  print(apply(10, twice));
  print(apply(10, (n) => n + 1));
}` },
        { expectError: true, code: dt`
int length(String s) => s.length;

void main() {
  int Function(int) f = length;
  print(f(3));
}` }
      ]
    },
    {
      heading: 'Functions without a name',
      html: `
        <p>The last call above passed a function that has no name: <code>(n) =&gt; n + 1</code>. It is called an <b>anonymous function</b>, or a lambda. For several lines, use braces and <code>return</code>.</p>
        <p>The type of <code>n</code> is not written. Dart reads it from the place where the function is used.</p>`,
      examples: [
        { code: dt`
void main() {
  final names = ['Myrdal', 'Voss', 'Oslo'];
  names.sort((a, b) => a.length.compareTo(b.length));
  print(names);

  final label = (String city, {int platform = 1}) {
    final short = city.substring(0, 3).toUpperCase();
    return '$short/$platform';
  };
  print(label('Bergen', platform: 4));
}` }
      ]
    },
    {
      heading: 'Functions that return functions',
      html: `
        <p>A function can also build another one. The type may look unusual at first: read it from left to right. <code>int Function(int) adder(int by)</code> is a function <code>adder</code> that returns an <code>int Function(int)</code>.</p>`,
      examples: [
        { code: dt`
int Function(int) adder(int by) => (n) => n + by;

void main() {
  final plusTen = adder(10);
  print(plusTen(5));
  print(adder(1)(5));
}` }
      ]
    },
    {
      heading: 'Callbacks',
      html: `
        <p>"Do this when something happens": such a function is called a <b>callback</b>. If it returns nothing, its type is <code>void Function()</code>. An optional one gets a question mark, and you call it with <code>?.call()</code>.</p>`,
      examples: [
        { code: dt`
void openDoors(int coach, {void Function(int)? onDone}) {
  print('opening $coach');
  onDone?.call(coach);
}

void main() {
  openDoors(1);
  openDoors(2, onDone: (c) => print('coach $c is open'));
}` }
      ],
      tip: 'A plain <code>Function</code> without parentheses is a type too, but it fits every function. The compiler can then check nothing. Always write what goes in and out.'
    }
  ],
  exercises: [
    {
      id: 'ft-repeat',
      title: 'Do it n times',
      instructions: `<p>Write <code>repeat(int times, void Function(int) action)</code>. It calls <code>action</code> with 1, 2, 3 and so on up to <code>times</code>.</p>`,
      starter: dt`
void main() {
  // repeat(3, (i) => print('stop $i'));
}`,
      hint: 'A for loop, and in it action(i);',
      solution: dt`
void repeat(int times, void Function(int) action) {
  for (var i = 1; i <= times; i++) {
    action(i);
  }
}

void main() {
  repeat(3, (i) => print('stop $i'));
}`,
      tests: dt`
test('three times', () { final seen = <int>[]; repeat(3, seen.add); expect(seen, [1, 2, 3]); });
test('zero times', () { var n = 0; repeat(0, (_) => n++); expect(n, 0); });`
    },
    {
      id: 'ft-discount',
      title: 'A discount for later',
      instructions: `<p>Write <code>discount(int percent)</code>. It returns a function that takes a price in cents and gives the reduced price, rounded down with <code>~/</code>. <code>discount(25)(400)</code> is 300.</p>`,
      starter: dt`
void main() {
  // final quarter = discount(25);
}`,
      hint: 'int Function(int) discount(int percent) => (cents) => cents * (100 - percent) ~/ 100;',
      solution: dt`
int Function(int) discount(int percent) => (cents) => cents * (100 - percent) ~/ 100;

void main() {
  final quarter = discount(25);
  print(quarter(400));
}`,
      tests: dt`
test('reduced', () { expect(discount(25)(400), 300); expect(discount(0)(99), 99); expect(discount(50)(99), 49); });
test('two at the same time', () { final a = discount(10), b = discount(50); expect([a(100), b(100), a(100)], [90, 50, 90]); });`
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>f</code> and <code>f()</code>?', options: ['None', '<code>f</code> is the function, <code>f()</code> runs it', '<code>f</code> runs it later', '<code>f</code> is only allowed in classes'], answer: 1, explain: 'Without parentheses you pass it on as a value.' },
    { q: 'What does <code>bool Function(String, int)</code> describe?', options: ['A function with the name bool', 'A function that takes a String and an int, and returns a bool', 'A class with two fields', 'A function that returns a function'], answer: 1, explain: 'What comes out stands in front, what goes in stands in parentheses.' },
    { q: 'How do you call a callback that may be null?', options: ['<code>onDone!()</code> always', '<code>onDone?.call()</code>', '<code>call onDone</code>', '<code>onDone()?</code>'], answer: 1, explain: '<code>?.call()</code> does nothing if it is null.' },
    { q: 'Why is the plain type <code>Function</code> a poor choice?', options: ['It is slow', 'The compiler cannot check arguments or result', 'It is not allowed for parameters', 'It only fits functions without parameters'], answer: 1, explain: 'With the full type, mistakes are found before the program runs.' }
  ]
});
