window.LESSONS.push({
  id: 'sealed',
  title: 'Sealed Classes and Exhaustive Switches',
  summary: 'A closed family of types, and a compiler that counts whether you have thought of everyone.',
  sections: [
    {
      heading: 'One thing, several forms',
      html: `
        <p>A payment is a card, cash or a voucher. Each form has data of its own: the card has a number, the voucher a value. An enum cannot do this, because every value of an enum has the same fields.</p>
        <p>A <code>sealed</code> class with one child for each form can. <code>sealed</code> says: all children are in this file, there are no others.</p>`,
      examples: [
        { code: dt`
sealed class Payment {}
class Card(final String number) extends Payment;
class Cash extends Payment {}
class Voucher(final int cents) extends Payment;

String describe(Payment p) => switch (p) {
  Card(:final number) => 'card ending in \${number.substring(number.length - 2)}',
  Cash() => 'cash',
  Voucher(:final cents) => 'voucher over \${cents ~/ 100} euros',
};

void main() {
  print(describe(Card('4711')));
  print(describe(Voucher(2500)));
}` }
      ]
    },
    {
      heading: 'The missing case',
      html: `
        <p>Notice that the <code>switch</code> has no <code>_</code>. The compiler knows the family and checks whether every member is covered. This is called <b>exhaustive</b>. If a new form comes along next year, every such switch stops compiling, and the message says who is missing. The compiler writes your to-do list.</p>`,
      examples: [
        { expectError: true, code: dt`
sealed class Payment {}
class Card(final String number) extends Payment;
class Cash extends Payment {}
class Voucher(final int cents) extends Payment;

String describe(Payment p) => switch (p) {
  Card() => 'card',
  Cash() => 'cash',
};

void main() {
  print(describe(Cash()));
}` }
      ],
      tip: 'So do not write <code>_</code> in a switch over a sealed type. It would silence exactly the message that you want to get later.'
    },
    {
      heading: 'Result: it worked, or it did not',
      html: `
        <p>The most popular use: a function that can fail says so in its type. The caller cannot overlook the bad case, as can happen with an exception.</p>`,
      examples: [
        { code: dt`
sealed class Result<T> {}
class Ok<T>(final T value) extends Result<T>;
class Failed<T>(final String reason) extends Result<T>;

Result<int> readSeats(String text) {
  final n = int.tryParse(text);
  return n == null ? Failed('"$text" is no number') : Ok(n);
}

void main() {
  for (final text in ['12', 'many']) {
    print(switch (readSeats(text)) {
      Ok(:final value) => 'seats: $value',
      Failed(:final reason) => 'sorry, $reason',
    });
  }
}` }
      ]
    },
    {
      heading: 'States of a screen',
      html: `
        <p>Loading, loaded, failed: apps are full of such families. With a sealed class, impossible states cannot even be written down, such as "loading, with an error, and with data".</p>`,
      examples: [
        { code: dt`
sealed class Screen {}
class Loading extends Screen {}
class Loaded(final List<String> trains) extends Screen;
class Broken(final String message) extends Screen;

String draw(Screen s) => switch (s) {
  Loading() => '...',
  Loaded(trains: []) => 'no trains today',
  Loaded(:final trains) => trains.join(', '),
  Broken(:final message) => 'Oh no: $message',
};

void main() {
  print(draw(Loading()));
  print(draw(Loaded([])));
  print(draw(Loaded(['Comet', 'Owl'])));
}` }
      ]
    },
    {
      heading: 'Methods or switch?',
      html: `
        <p>With an abstract method, each child brings its own answer (lesson 4.6). Adding a new kind is easy, adding a new action means touching all children. With <code>sealed</code> and <code>switch</code> it is the other way round. Many kinds: methods. A fixed set of kinds and many actions: sealed.</p>`
    }
  ],
  exercises: [
    {
      id: 'sl-shape',
      title: 'Three shapes',
      instructions: `<p>Write a sealed class <code>Shape</code> with <code>Circle(radius)</code>, <code>Rect(width, height)</code> and <code>Dot</code>, which has no data. All sizes are <code>double</code>. Complete <code>area</code> with an exhaustive switch (use 3.14, a dot has 0). No <code>_</code> allowed.</p>`,
      starter: dt`
double area(Object shape) => 0;

void main() {
}`,
      hint: 'sealed class Shape {} and class Circle(final double radius) extends Shape;',
      solution: dt`
sealed class Shape {}
class Circle(final double radius) extends Shape;
class Rect(final double width, final double height) extends Shape;
class Dot extends Shape {}

double area(Shape shape) => switch (shape) {
  Circle(:final radius) => 3.14 * radius * radius,
  Rect(:final width, :final height) => width * height,
  Dot() => 0,
};

void main() {
  print(area(Circle(1)));
}`,
      tests: dt`
test('areas', () { expectClose(area(Circle(10)), 314); expect(area(Rect(2, 3)), 6); expect(area(Dot()), 0); });
test('sealed, and without a catch-all', () { uses(r'sealed\s+class\s+Shape', 'Make Shape sealed.'); avoids(r'\b_\s*=>', 'The compiler should do the counting, so leave out _.'); });`
    },
    {
      id: 'sl-calc',
      title: 'A tiny calculator',
      instructions: `<p>An expression is a <code>Num(value)</code>, an <code>Add(left, right)</code> or a <code>Mul(left, right)</code>. The family is there. Complete <code>eval</code>, which calculates, and <code>show</code>, which writes <code>(2 + 3) * 4</code> with parentheses around every sum.</p>`,
      starter: dt`
sealed class Expr {}
class Num(final int value) extends Expr;
class Add(final Expr left, final Expr right) extends Expr;
class Mul(final Expr left, final Expr right) extends Expr;

int eval(Expr e) => 0;

String show(Expr e) => '';

void main() {
  final e = Mul(Add(Num(2), Num(3)), Num(4));
  print('\${show(e)} = \${eval(e)}');
}`,
      hint: 'Both functions call themselves: Add(:final left, :final right) => eval(left) + eval(right)',
      solution: dt`
sealed class Expr {}
class Num(final int value) extends Expr;
class Add(final Expr left, final Expr right) extends Expr;
class Mul(final Expr left, final Expr right) extends Expr;

int eval(Expr e) => switch (e) {
  Num(:final value) => value,
  Add(:final left, :final right) => eval(left) + eval(right),
  Mul(:final left, :final right) => eval(left) * eval(right),
};

String show(Expr e) => switch (e) {
  Num(:final value) => '$value',
  Add(:final left, :final right) => '(\${show(left)} + \${show(right)})',
  Mul(:final left, :final right) => '\${show(left)} * \${show(right)}',
};

void main() {
  final e = Mul(Add(Num(2), Num(3)), Num(4));
  print('\${show(e)} = \${eval(e)}');
}`,
      tests: dt`
test('the example', () { final e = Mul(Add(Num(2), Num(3)), Num(4)); expect(eval(e), 20); expect(show(e), '(2 + 3) * 4'); });
test('only a number', () { expect(eval(Num(7)), 7); expect(show(Num(7)), '7'); });
test('deeper', () { final e = Add(Num(1), Mul(Num(2), Add(Num(3), Num(4)))); expect(eval(e), 15); expect(show(e), '(1 + 2 * (3 + 4))'); });`
    }
  ],
  quiz: [
    { q: 'What does <code>sealed</code> promise the compiler?', options: ['The class never changes', 'All direct children are in this file', 'There is only one object', 'Nobody can read its fields'], answer: 1, explain: 'So it can count whether a switch is complete.' },
    { q: 'Why should you avoid <code>_</code> in a switch over a sealed type?', options: ['It is slower', 'A new child would be swallowed silently instead of being reported', 'It is not allowed', 'It must stand at the top'], answer: 1, explain: 'You would lose the best part of <code>sealed</code>.' },
    { q: 'When does a sealed class fit better than an enum?', options: ['When there are more than ten values', 'When the forms carry different data', 'When the values need names', 'Never'], answer: 1, explain: 'Each child has its own fields.' },
    { q: 'What is good about a <code>Result</code> type?', options: ['It is faster than an exception', 'The caller sees in the type that it can fail, and has to handle it', 'It catches all exceptions', 'It works without a switch'], answer: 1, explain: 'An exception can be overlooked, a missing case cannot.' }
  ]
});
