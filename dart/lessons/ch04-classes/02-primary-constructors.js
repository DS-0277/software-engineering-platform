window.LESSONS.push({
  id: 'primary-constructors',
  title: 'Primary Constructors',
  summary: 'The newest way to write a class: fields and constructor in its first line.',
  sections: [
    {
      heading: 'Saying everything three times',
      html: `
        <p>Look at a normal small class. Each name appears again and again: once as a field, once in the constructor. For a class with six fields that is a lot of typing, and a place to make mistakes.</p>`,
      examples: [
        { code: dt`
class Ticket {
  final String city;
  final int seats;
  Ticket(this.city, this.seats);
}

void main() {
  final t = Ticket('Oslo', 2);
  print('\${t.seats} to \${t.city}');
}` }
      ]
    },
    {
      heading: 'Once is enough',
      html: `
        <p>With a <b>primary constructor</b> you write the parameters right behind the class name. A parameter with <code>final</code> or <code>var</code> in front becomes a field too. If there is nothing else to say, a semicolon ends the class.</p>`,
      examples: [
        { code: dt`
class Ticket(final String city, final int seats);

void main() {
  final t = Ticket('Oslo', 2);
  print('\${t.seats} to \${t.city}');
}` }
      ],
      tip: 'This is a young feature: it needs Dart 3.13 or newer, and <code>sdk: ^3.13.0</code> in your <code>pubspec.yaml</code>. In older code, and there is a lot of it, you will meet the long form. Both mean the same.'
    },
    {
      heading: 'Everything you know still works',
      html: `
        <p>Named parameters, defaults, <code>required</code>: all as before. The class can have a body with methods. Write <code>const</code> behind <code>class</code> if constant objects should be possible.</p>`,
      examples: [
        { code: dt`
class const Seat(final int row, {final String side = 'window', final bool quiet = false}) {
  String get label => '$row $side\${quiet ? ', quiet' : ''}';
}

void main() {
  print(const Seat(4).label);
  print(const Seat(7, side: 'aisle', quiet: true).label);
}` }
      ]
    },
    {
      heading: 'Parameters without final or var',
      html: `
        <p>A parameter without <code>final</code> or <code>var</code> is no field. It only exists while the object is being created. You can use it to work out other fields.</p>`,
      examples: [
        { code: dt`
class Route(String text) {
  final List<String> stops = text.split(' - ');
}

void main() {
  final r = Route('Oslo - Voss - Bergen');
  print(r.stops.length);
}` }
      ]
    },
    {
      heading: 'Checks and first actions',
      html: `
        <p>If something should happen when an object is created, write a block that begins with <code>this</code>. After the colon you can check with <code>assert</code>.</p>`,
      examples: [
        { code: dt`
class Tank(final int litres) {
  this : assert(litres > 0, 'a tank needs a size') {
    print('built a tank of $litres litres');
  }
}

void main() {
  Tank(80);
}` }
      ]
    },
    {
      heading: 'When the long form is better',
      html: `
        <p>The primary constructor is made for small classes that mostly hold data. If the constructor does a lot of work, if there are many fields with explanations, or if several constructors have equal rights, the long form reads better. In this course you will see both, as in real projects.</p>`
    }
  ],
  exercises: [
    {
      id: 'pc-short',
      title: 'Shorten it',
      instructions: `<p>Rewrite the class with a primary constructor. It must behave exactly as before. The method stays.</p>`,
      starter: dt`
class Train {
  final String name;
  final int coaches;
  int delay;
  Train(this.name, this.coaches, {this.delay = 0});

  String status() => delay == 0 ? '$name is on time' : '$name is $delay min late';
}

void main() {
  print(Train('Night Owl', 7).status());
  print(Train('Comet', 4, delay: 12).status());
}`,
      hint: 'class Train(final String name, final int coaches, {var int delay = 0}) { ... }',
      solution: dt`
class Train(final String name, final int coaches, {var int delay = 0}) {
  String status() => delay == 0 ? '$name is on time' : '$name is $delay min late';
}

void main() {
  print(Train('Night Owl', 7).status());
  print(Train('Comet', 4, delay: 12).status());
}`,
      tests: dt`
test('works as before', () { final t = Train('X', 3, delay: 5); expect([t.name, t.coaches, t.delay], ['X', 3, 5]); expect(Train('Y', 1).status(), 'Y is on time'); });
test('the delay can change', () { final t = Train('X', 3); t.delay = 9; expect(t.status(), 'X is 9 min late'); });
test('short form', () { uses(r'class\s+(const\s+)?Train\s*\(', 'Put the parameters behind the class name.'); avoids(r'this\.name', 'The long constructor can go.'); });`
    },
    {
      id: 'pc-box',
      title: 'A box and its volume',
      instructions: `<p>Write <code>Box</code> with a primary constructor: three whole numbers <code>width</code>, <code>height</code> and <code>depth</code> that never change. Add a method <code>volume()</code>, and <code>isCube()</code>, which tells whether all three are equal. Constant boxes should be possible.</p>`,
      starter: dt`
// write Box here

void main() {
  const b = Box(2, 3, 4);
  print(b.volume());
  print(b.isCube());
}`,
      hint: 'class const Box(final int width, final int height, final int depth) { ... }',
      solution: dt`
class const Box(final int width, final int height, final int depth) {
  int volume() => width * height * depth;
  bool isCube() => width == height && height == depth;
}

void main() {
  const b = Box(2, 3, 4);
  print(b.volume());
  print(b.isCube());
}`,
      tests: dt`
test('volume', () { expect(Box(2, 3, 4).volume(), 24); });
test('cube or not', () { expectFalse(Box(2, 3, 4).isCube()); expectTrue(Box(5, 5, 5).isCube()); });
test('can be const', () { expectTrue(identical(const Box(1, 1, 1), const Box(1, 1, 1))); });`
    }
  ],
  quiz: [
    { q: 'What makes a parameter of a primary constructor a field?', options: ['Its position', '<code>final</code> or <code>var</code> in front of it', 'A type', 'Nothing, all of them are fields'], answer: 1, explain: 'Without one of these words it only lives while the object is created.' },
    { q: 'What does <code>class P(final int x);</code> leave out?', options: ['The type of <code>x</code>', 'The field, the constructor and the body, all written in one line', 'The possibility to create objects', '<code>toString</code>, which it writes for you'], answer: 1, explain: 'It is the short form of a class with one final field and one constructor.' },
    { q: 'You read <code>class A { final int x; A(this.x); }</code> in a project. What does that tell you?', options: ['The code is broken', '<code>x</code> is private', 'It is the long form of the same thing, which works in every version', 'It must be rewritten'], answer: 2, explain: 'Both forms are fine, and you will meet both.' },
    { q: 'Where does <code>const</code> go so that constant objects are possible?', options: ['<code>const class P(final int x);</code>', '<code>class const P(final int x);</code>', '<code>class P(const int x);</code>', '<code>class P(final int x) const;</code>'], answer: 1, explain: 'It belongs to the constructor, which stands behind the word <code>class</code> here.' }
  ]
});
