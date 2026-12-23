window.LESSONS.push({
  id: 'constructors',
  title: 'Named Constructors and Initializer Lists',
  summary: 'Several ways to build the same thing, and what happens in which order.',
  sections: [
    {
      heading: 'More than one way in',
      html: `
        <p>Dart has no overloading: a class cannot have two constructors that differ only in their parameters. Instead, further constructors get a <b>name</b>. That reads better anyway: <code>Clock.midnight()</code> explains itself.</p>`,
      examples: [
        { code: dt`
class Clock {
  final int hour, minute;
  Clock(this.hour, this.minute);
  Clock.midnight() : hour = 0, minute = 0;
  Clock.fromMinutes(int m) : hour = m ~/ 60, minute = m % 60;

  @override
  String toString() => '$hour:\${minute.toString().padLeft(2, '0')}';
}

void main() {
  print(Clock(8, 15));
  print(Clock.midnight());
  print(Clock.fromMinutes(545));
}` }
      ]
    },
    {
      heading: 'The initializer list',
      html: `
        <p>What stands between the colon and the body is the <b>initializer list</b>. It runs before the body, and it is the only place where <code>final</code> fields can get a calculated value. You can also check the arguments with <code>assert</code> here.</p>
        <p>In the list you cannot use <code>this</code>, because the object is not finished yet. You work with the parameters.</p>`,
      examples: [
        { code: dt`
class Trip {
  final int km;
  final int minutes;
  final double speed;

  Trip(this.km, this.minutes)
      : assert(minutes > 0),
        speed = km / (minutes / 60) {
    print('trip created');
  }
}

void main() {
  print(Trip(300, 120).speed);
}` }
      ]
    },
    {
      heading: 'Passing the work on',
      html: `
        <p>A constructor can call another one of the same class with <code>: this(...)</code>. Then all roads lead through one place, and a check has to be written only once.</p>`,
      examples: [
        { code: dt`
class Seat {
  final int row;
  final String side;
  Seat(this.row, this.side);
  Seat.window(int row) : this(row, 'window');
  Seat.aisle(int row) : this(row, 'aisle');
}

void main() {
  final s = Seat.window(12);
  print('\${s.row} \${s.side}');
}` }
      ]
    },
    {
      heading: 'Parents first, but not quite',
      html: `
        <p>With inheritance (lesson 4.6), a class passes values to its parent: <code>: super(...)</code>, or shorter, <code>super.name</code> as a parameter. The order is worth knowing:</p>
        <ol><li>start values of the fields and the initializer list of the child,</li><li>then the same in the parent, and the parent's body,</li><li>last, the body of the child.</li></ol>`,
      examples: [
        { code: dt`
class Vehicle {
  final String name;
  Vehicle(this.name) {
    print('2. body of Vehicle');
  }
}

class Train extends Vehicle {
  final int coaches;
  Train(super.name, int n) : coaches = check(n) {
    print('3. body of Train');
  }
}

int check(int n) {
  print('1. initializer list of Train');
  return n;
}

void main() {
  print(Train('Comet', 4).name);
}` }
      ],
      tip: 'Do as much as you can with <code>this.x</code>, start values and the initializer list. A constructor body is only for things that need the finished object.'
    },
    {
      heading: 'Constructors as functions',
      html: `
        <p>Every constructor can be used like a function. <code>Clock.fromMinutes</code> without parentheses is the function itself, and the unnamed one is called <code>Clock.new</code>. Very useful with <code>map</code>.</p>`,
      examples: [
        { code: dt`
class Seat(final int number);

void main() {
  final seats = [1, 2, 3].map(Seat.new).toList();
  print(seats.last.number);
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cn-temp',
      title: 'Two scales',
      instructions: `<p>A <code>Temperature</code> stores <code>celsius</code>. Add a named constructor <code>Temperature.fahrenheit(f)</code>, which converts: subtract 32, times 5, divided by 9. And <code>Temperature.freezing()</code>, which is 0 degrees Celsius.</p>`,
      starter: dt`
class Temperature {
  final double celsius;
  Temperature(this.celsius);
}

void main() {
  print(Temperature(20).celsius);
}`,
      hint: 'Temperature.fahrenheit(double f) : celsius = (f - 32) * 5 / 9;',
      solution: dt`
class Temperature {
  final double celsius;
  Temperature(this.celsius);
  Temperature.fahrenheit(double f) : celsius = (f - 32) * 5 / 9;
  Temperature.freezing() : this(0);
}

void main() {
  print(Temperature(20).celsius);
  print(Temperature.fahrenheit(212).celsius);
}`,
      tests: dt`
test('from Fahrenheit', () { expectClose(Temperature.fahrenheit(212).celsius, 100); expectClose(Temperature.fahrenheit(32).celsius, 0); });
test('freezing', () { expect(Temperature.freezing().celsius, 0); });`
    },
    {
      id: 'cn-money',
      title: 'Always in cents',
      instructions: `<p><code>Money</code> stores whole <code>cents</code>. Write three constructors: <code>Money(cents)</code>, <code>Money.euros(double e)</code>, which rounds to the nearest cent, and <code>Money.parse(String text)</code>, which reads <code>'12.50'</code> and passes the work on to <code>Money.euros</code>. Negative amounts are not allowed: check this with an <code>assert</code> in <b>one</b> place only.</p>`,
      starter: dt`
class Money {
  final int cents;
  Money(this.cents);
}

void main() {
  print(Money(250).cents);
}`,
      hint: 'Money.euros(double e) : this((e * 100).round()); and Money.parse(String t) : this.euros(double.parse(t));',
      solution: dt`
class Money {
  final int cents;
  Money(this.cents) : assert(cents >= 0);
  Money.euros(double e) : this((e * 100).round());
  Money.parse(String text) : this.euros(double.parse(text));
}

void main() {
  print(Money(250).cents);
  print(Money.parse('12.50').cents);
}`,
      tests: dt`
test('euros', () { expect(Money.euros(12.5).cents, 1250); expect(Money.euros(0.1 + 0.2).cents, 30); });
test('parse', () { expect(Money.parse('12.50').cents, 1250); });
test('no negative money, on any road', () { expectThrows<AssertionError>(() => Money(-1)); expectThrows<AssertionError>(() => Money.euros(-1)); expectThrows<AssertionError>(() => Money.parse('-1')); });
test('checked once', () { expect(RegExp(r'\bassert\b').allMatches(source).length, 1, 'One assert is enough if the others pass their work on.'); });`
    }
  ],
  quiz: [
    { q: 'Why do further constructors have names in Dart?', options: ['It is faster', 'Dart has no overloading, and a name says what the constructor does', 'They are private', 'Only named ones can be <code>const</code>'], answer: 1, explain: '<code>Clock.midnight()</code> needs no comment.' },
    { q: 'Where can a <code>final</code> field get a value that has to be calculated from the parameters?', options: ['In the constructor body', 'In the initializer list', 'Anywhere', 'Nowhere'], answer: 1, explain: 'The body runs too late: by then all final fields must have a value. (The other way is <code>late final</code>.)' },
    { q: 'In what order do things run for <code>class Train extends Vehicle</code>?', options: ['Body of Train, then body of Vehicle', 'Initializer list of Train, body of Vehicle, body of Train', 'Everything of Vehicle, then everything of Train', 'It is random'], answer: 1, explain: 'The child prepares its own fields first, then the parent is completed.' },
    { q: 'What is <code>Seat.new</code>?', options: ['A new keyword', 'An object', 'The unnamed constructor as a function', 'A copy of a seat'], answer: 2, explain: '<code>numbers.map(Seat.new)</code> makes one seat for each number.' }
  ]
});
