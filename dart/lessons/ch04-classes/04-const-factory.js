window.LESSONS.push({
  id: 'const-factory',
  title: 'const and factory Constructors',
  summary: 'Objects made while compiling, and constructors that decide what they give you.',
  sections: [
    {
      heading: 'Constant objects',
      html: `
        <p>If all fields of a class are <code>final</code>, its constructor can be <code>const</code>. Then you may create objects at compile time. And here comes the special part: two constant objects with the same content are <b>one and the same object</b>. The mould is used once, however often you ask.</p>`,
      examples: [
        { code: dt`
class Sign {
  final String text;
  const Sign(this.text);
}

void main() {
  const a = Sign('Exit');
  const b = Sign('Exit');
  final c = Sign('Exit');           // without const: a new one
  print(identical(a, b));
  print(identical(a, c));
}` },
        { caption: 'const only works if everything inside is constant too:', expectError: true, code: dt`
class Sign {
  String text;
  const Sign(this.text);
}

void main() {
  print(const Sign('Exit').text);
}` }
      ],
      tip: 'This is why Flutter code is full of <code>const</code>: a constant widget is made once, and Flutter knows that it cannot have changed.'
    },
    {
      heading: 'const spreads inwards',
      html: `
        <p>Inside a constant expression you do not repeat the word. <code>const [Sign('A'), Sign('B')]</code> makes the list and the signs constant.</p>`,
      examples: [
        { code: dt`
class const Stop(final String name);

void main() {
  const line = [Stop('Oslo'), Stop('Voss')];
  print(line.length);
  print(identical(line[0], const Stop('Oslo')));
}` }
      ]
    },
    {
      heading: 'factory: a constructor that chooses',
      html: `
        <p>A normal constructor always makes a new object of exactly this class. A <b>factory</b> constructor looks the same from outside, but it is more like a function: it has a body with <code>return</code>, and it may give you an existing object, or one of a subclass.</p>`,
      examples: [
        { code: dt`
class Station {
  final String name;
  Station._(this.name);

  static final _known = <String, Station>{};

  factory Station(String name) {
    return _known.putIfAbsent(name, () => Station._(name));
  }
}

void main() {
  final a = Station('Oslo');
  final b = Station('Oslo');
  print(identical(a, b));
}` }
      ]
    },
    {
      heading: 'Private constructors',
      html: `
        <p><code>Station._</code> begins with an underscore, so only this file can use it. Everybody else has to go through the factory. With only a private constructor and one constant, you get a class with a single object, a <b>singleton</b>.</p>`,
      examples: [
        { code: dt`
class Settings {
  Settings._();
  static final instance = Settings._();
  bool darkMode = false;
}

void main() {
  Settings.instance.darkMode = true;
  print(Settings.instance.darkMode);
}` }
      ]
    },
    {
      heading: 'Choosing a subclass',
      html: `
        <p>A factory can also hide which class it uses. The caller asks for a <code>Coach</code> and gets the right kind. A very common factory is <code>fromJson</code>, which reads an object from a map (Chapter 13).</p>`,
      examples: [
        { code: dt`
abstract class Coach {
  factory Coach(String kind) => switch (kind) {
        'sleep' => SleepingCoach(),
        _ => SeatCoach(),
      };
  String describe();
}

class SeatCoach implements Coach {
  String describe() => '60 seats';
}

class SleepingCoach implements Coach {
  String describe() => '20 beds';
}

void main() {
  print(Coach('sleep').describe());
  print(Coach('day').describe());
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cf-colour',
      title: 'The same red',
      instructions: `<p>Make <code>Colour</code> ready for constants, and give it three constant colours as static fields: <code>red</code> (255, 0, 0), <code>green</code> (0, 255, 0) and <code>black</code> (0, 0, 0).</p>`,
      starter: dt`
class Colour {
  int r, g, b;
  Colour(this.r, this.g, this.b);
}

void main() {
  print(identical(Colour(255, 0, 0), Colour(255, 0, 0)));
}`,
      hint: 'final int r, g, b; const Colour(...); static const red = Colour(255, 0, 0);',
      solution: dt`
class Colour {
  final int r, g, b;
  const Colour(this.r, this.g, this.b);

  static const red = Colour(255, 0, 0);
  static const green = Colour(0, 255, 0);
  static const black = Colour(0, 0, 0);
}

void main() {
  print(identical(const Colour(255, 0, 0), Colour.red));
}`,
      tests: dt`
test('constant colours are one object', () { expectTrue(identical(const Colour(255, 0, 0), Colour.red)); });
test('green and black', () { expect([Colour.green.g, Colour.black.r], [255, 0]); });`
    },
    {
      id: 'cf-pool',
      title: 'Reuse the numbers',
      instructions: `<p>Complete the factory <code>Ticket(number)</code>. For the same number it gives the same object. For a number below 1 it throws an <code>ArgumentError</code>. <code>Ticket.made</code> counts how many tickets were really created.</p>`,
      starter: dt`
class Ticket {
  final int number;
  static int made = 0;
  Ticket(this.number) {
    made++;
  }
}

void main() {
  Ticket(1);
  Ticket(1);
  print(Ticket.made);
}`,
      hint: 'A private constructor Ticket._(this.number) { made++; }, a static map, and factory Ticket(int number) { ... return _all[number] ??= Ticket._(number); }',
      solution: dt`
class Ticket {
  final int number;
  static int made = 0;
  static final _all = <int, Ticket>{};

  Ticket._(this.number) {
    made++;
  }

  factory Ticket(int number) {
    if (number < 1) throw ArgumentError('no ticket $number');
    return _all[number] ??= Ticket._(number);
  }
}

void main() {
  Ticket(1);
  Ticket(1);
  print(Ticket.made);
}`,
      tests: dt`
test('same number, same ticket', () { expectTrue(identical(Ticket(5), Ticket(5))); expectFalse(identical(Ticket(5), Ticket(6))); });
test('counted once', () { final before = Ticket.made; Ticket(77); Ticket(77); Ticket(77); expect(Ticket.made - before, 1); });
test('no ticket 0', () { expectThrows<ArgumentError>(() => Ticket(0)); });`
    }
  ],
  quiz: [
    { q: '<code>const Sign(\'A\')</code> appears three times in a program. How many objects are there?', options: ['Three', 'One', 'None', 'It depends on the computer'], answer: 1, explain: 'Equal constants are the same object.' },
    { q: 'What does a class need for a <code>const</code> constructor?', options: ['No methods', 'All fields must be <code>final</code>', 'Exactly one field', 'A name in capitals'], answer: 1, explain: 'A constant object may never change.' },
    { q: 'What can a <code>factory</code> do that a normal constructor cannot?', options: ['Take parameters', 'Return an existing object, or one of a subclass', 'Be called without <code>new</code>', 'Set final fields'], answer: 1, explain: 'It has a body with <code>return</code>, like a function.' },
    { q: 'What does the constructor <code>Settings._()</code> prevent?', options: ['Reading the settings', 'That other files create further objects', 'Changes to the fields', 'Subclasses in the same file'], answer: 1, explain: 'The underscore makes it private to its file.' }
  ]
});
