/* Chapter 4: Classes and Objects */
(function () {
  'use strict';
  /* 4.1 */
  KT3D.lab('carriage-works-3d', {
    set: 'hall', view: { dist: 12.5, y: 1.25, z: 0.4, pitch: 0.28 },
    actors: {
      plan: ['board', { x: -4.6, z: -0.6, s: 1.05, tag: 'class Coach', tone: 'plum', info: ['The class', 'A plan: which fields there are, and what can be done. Nobody can sit in a plan.'] }],
      sheet: ['paper', { x: -4.6, y: 1.05, z: -0.42, s: 0.9 }],
      a1: ['track', { x: -1, z: -0.4 }], a2: ['track', { x: 1, z: -0.4 }], a3: ['track', { x: 3, z: -0.4 }], a4: ['track', { x: 5, z: -0.4 }],
      b1: ['track', { x: -1, z: 1.9 }], b2: ['track', { x: 1, z: 1.9 }], b3: ['track', { x: 3, z: 1.9 }], b4: ['track', { x: 5, z: 1.9 }],
      a: ['t_coach', { x: -1.2, z: -0.4, s: 1.1, tint: 'teal', vis: 0, info: ['An object', 'Built from the plan, with fields of its own.'] }],
      b: ['t_coach', { x: -1.2, z: 1.9, s: 1.1, tint: 'mustard', vis: 0, info: ['Another object', 'The same plan, other values.'] }],
      n1: ['t_card', { x: 1.8, y: 0, z: 0.9, s: 0.8, tint: 'cream', vis: 0 }], n2: ['t_card', { x: 3.2, y: 0, z: 0.9, s: 0.8, tint: 'cream', vis: 0 }],
      l1: ['link', { a: 'n1', b: 'a', tint: 'plum', vis: 0 }], l2: ['link', { a: 'n2', b: 'a', tint: 'plum', vis: 0 }],
      bot: ['bot', { x: -3.0, z: 0.9, s: 0.85, ry: -0.3 }]
    },
    scenes: [
      { tab: 'One plan, two coaches', code: dt`
class Coach {
  int number;
  int seats;
  Coach(this.number, this.seats);

  void sell(int n) => seats -= n;
}

void main() {
  final a = Coach(1, 60);
  final b = Coach(2, 24);
  a.sell(5);
  print('\${a.seats} \${b.seats}');
}`, start: ['Only a plan', 'The class is written. There is no coach yet.'], steps: [
        { t: 'Build the first one', p: 'Calling the constructor builds an object. 1 and 60 go straight into its fields.', line: [4, 10], do: { a: { vis: 1, x: 0.6, tag: 'a: number 1, seats 60', tone: 'teal' }, bot: { arm: [0, 1.6] } } },
        { t: 'Build the second one', p: 'The same plan, other values. The plan is not used up.', line: [11], do: { b: { vis: 1, x: 3.2, tag: 'b: number 2, seats 24', tone: 'mustard' }, sheet: { idle: 'glow' } } },
        { t: 'Work with one of them', p: '<code>a.sell(5)</code> runs the method for <code>a</code>. Inside it, <code>seats</code> means the seats of this coach.', line: [6, 12], do: { a: { idle: 'bob', tag: 'a: number 1, seats 55' }, bot: { x: -1.2, z: 1.0, arm: [1.4, 0] } } },
        { t: 'The other one noticed nothing', p: 'Each object has its own fields.', line: [13], out: '55 24', do: { a: { idle: '' }, b: { idle: 'nod' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'Two names, one coach', code: dt`
class Coach {
  int seats;
  Coach(this.seats);
}

void main() {
  final a = Coach(60);
  final b = a;
  b.seats = 0;
  print(a.seats);
}`, start: ['Names point at objects', 'What does <code>final b = a;</code> do?'], steps: [
        { t: 'A coach with a name', p: '<code>a</code> does not contain the coach. It points at it.', line: [7], do: { a: { vis: 1, x: 2.4, tag: 'seats 60', tone: 'teal' }, n1: { vis: 1, tag: 'a', tone: 'plum' }, l1: { vis: 1 } } },
        { t: 'A second name', p: 'Nothing was copied. There is still only one coach.', line: [8], do: { n2: { vis: 1, tag: 'b', tone: 'plum' }, l2: { vis: 1 } } },
        { t: 'A change through one name', p: 'We change the coach that <code>b</code> points at.', line: [9], do: { a: { tag: 'seats 0', tone: 'persimmon', idle: 'shake' }, n2: { idle: 'bob' } } },
        { t: 'Seen through the other', p: 'It is the same coach, so of course <code>a</code> sees it too.', line: [10], out: '0', do: { a: { idle: '' }, n1: { idle: 'bob' }, n2: { idle: '' } } }
      ] }
    ]
  });

  KTINFO.sheet('constructor-forms', {
    title: 'The long and the short form', c: 'moss', sub: 'Both classes are exactly the same. The primary constructor says everything once.',
    blocks: [
      { cols: [
        { code: 'class Ticket {\n  final String city;\n  final int seats;\n  bool paid;\n\n  Ticket(\n    this.city, {\n    this.seats = 1,\n    this.paid = false,\n  });\n}', title: 'The long form', marks: [[2, 'Each name appears once as a field…'], [7, '…and once more in the constructor.']], c: 'persimmon' },
        { code: 'class Ticket(\n  final String city, {\n  final int seats = 1,\n  var bool paid = false,\n});', title: 'With a primary constructor', marks: [[2, '`final` makes it a field that never changes.'], [4, '`var` makes it a field that may change.'], [5, 'Nothing more to say? A semicolon ends the class.']], c: 'teal' }
      ] },
      { title: 'What stands where', cards: [
        { op: 'final / var', c: 'teal', title: 'A field', text: 'The parameter stays in the object.', code: 'class Seat(final int row);' },
        { op: 'neither', c: 'mustard', title: 'Only a helper', text: 'Used while creating, then gone.', code: 'class Route(String text) {\n  final stops = text.split(\',\');\n}' },
        { op: 'const', c: 'plum', title: 'Constant objects', text: 'It stands behind the word `class`.', code: 'class const Seat(final int row);' },
        { op: 'this { }', c: 'lake', title: 'A first action', text: 'Runs when the object is created.', code: 'class Tank(final int litres) {\n  this { print(litres); }\n}' },
        { op: 'super.x', c: 'rose', title: 'For the parent', text: 'Passed on to the class above.', code: 'class Dog(super.name)\n    extends Animal;' },
        { op: '{required}', c: 'moss', title: 'By name', text: 'All kinds of parameters work here too.', code: 'class Seat({\n  required final int row,\n});' }
      ] },
      { path: [['A few fields, little else?', 'Primary constructor', 'one line is enough', 'teal'], ['Several constructors with equal rights?', 'Long form', 'see the next lesson', 'plum'], ['Older Dart than 3.13?', 'Long form', 'it works in every version', 'mustard']], title: 'Which form?' },
      { note: 'Read both, write the shorter one.' }
    ]
  });

  KTLAB.trace('constructor-stepper', {
    code: "class Vehicle {\n  final String name;\n  Vehicle(this.name) {\n    print('built $name');\n  }\n}\n\nclass Train extends Vehicle {\n  final int coaches;\n  late final int seats = coaches * 60;\n  Train(super.name, int n) : coaches = n + 1 {\n    print('$name has $seats seats');\n  }\n  Train.short(String name) : this(name, 1);\n}\n\nvoid main() {\n  Train.short('Comet');\n}",
    steps: [
      { line: 18, vars: { name: 'none', coaches: 'none' }, note: 'We ask for the named constructor <code>Train.short</code>.' },
      { line: 14, vars: { name: 'none', coaches: 'none' }, note: 'It does nothing itself. <code>: this(name, 1)</code> hands the work to the main constructor.' },
      { line: 11, vars: { n: '1', coaches: '2', name: 'none' }, note: 'The initializer list of <code>Train</code> runs first. <code>coaches</code> is final and gets its only value here.' },
      { line: 3, vars: { coaches: '2', name: "'Comet'" }, note: 'Now the parent. <code>super.name</code> has passed the name up, and <code>this.name</code> stores it.' },
      { line: 4, vars: { coaches: '2', name: "'Comet'" }, out: 'built Comet', note: 'The body of the parent. The parent part of the object is finished.' },
      { line: 12, vars: { coaches: '2', name: "'Comet'", seats: '120' }, out: 'Comet has 120 seats', note: 'Last of all, the body of <code>Train</code>. Reading <code>seats</code> for the first time calculates it.' }
    ]
  });

  /* 4.4 */
  KT3D.lab('one-mould-3d', {
    set: 'hall', view: { dist: 11.5, y: 1.25, z: 0.4, pitch: 0.3 },
    actors: {
      press: ['press', { x: -3.4, z: -0.2, s: 0.95, info: ['The mould', 'Used while compiling. For equal content, only once.'] }], mould: ['t_mould', { x: -3.4, y: 0.57, z: -0.1, s: 0.8, tint: 'plum' }],
      table: ['bench', { x: 1.6, z: -0.3, s: 1.05 }],
      e1: ['t_engine', { x: -3.4, y: 0.9, z: -0.1, s: 1.3, tint: 'plum', vis: 0, info: ['The constant object', 'There is only this one.'] }], e2: ['t_engine', { x: -3.4, y: 0.9, z: -0.1, s: 1.3, tint: 'mustard', vis: 0 }],
      n1: ['t_card', { x: 0.2, z: 2.2, s: 0.85, tint: 'cream', vis: 0 }], n2: ['t_card', { x: 1.9, z: 2.2, s: 0.85, tint: 'cream', vis: 0 }], n3: ['t_card', { x: 3.6, z: 2.2, s: 0.85, tint: 'cream', vis: 0 }],
      l1: ['link', { a: 'n1', b: 'e1', tint: 'plum', vis: 0 }], l2: ['link', { a: 'n2', b: 'e1', tint: 'plum', vis: 0 }], l3: ['link', { a: 'n3', b: 'e2', tint: 'mustard', vis: 0 }],
      bot: ['bot', { x: 5.0, z: 0.6, s: 0.85, ry: -0.5, info: ['A factory', 'It decides what you get: something new, or something that exists already.'] }],
      shelf: ['cabinet', { x: 4.6, z: -1.6, s: 0.85, vis: 0, tag: 'known stations', tone: 'teal' }]
    },
    scenes: [
      { tab: 'const and new', code: dt`
class Sign {
  final String text;
  const Sign(this.text);
}

void main() {
  const a = Sign('Exit');
  const b = Sign('Exit');
  final c = Sign('Exit');
  print(identical(a, b));
  print(identical(a, c));
}`, set: { bot: { vis: 0 } }, start: ['The mould is ready', 'Three times the same text. How many objects?'], steps: [
        { t: 'The compiler casts one', p: '<code>const Sign(\'Exit\')</code> is made before the program starts.', line: [3, 7], do: { press: { idle: 'shake' }, e1: { vis: 1, x: 1.0, y: 1.03, z: -0.2, hop: 1 }, n1: { vis: 1, tag: 'a', tone: 'plum' }, l1: { vis: 1 } } },
        { t: 'The second const', p: 'The compiler sees that this one exists already. <code>b</code> simply points at the same object.', line: [8], do: { press: { idle: '' }, n2: { vis: 1, tag: 'b', tone: 'plum' }, l2: { vis: 1 }, e1: { idle: 'glow' } } },
        { t: 'Without const', p: '<code>final</code> fixes only the name. The constructor is called while the program runs and makes a new object.', line: [9], do: { e1: { idle: '' }, e2: { vis: 1, x: 2.9, y: 1.03, z: -0.2, hop: 1 }, n3: { vis: 1, tag: 'c', tone: 'mustard' }, l3: { vis: 1 } } },
        { t: 'The proof', p: 'a and b are one object. c looks the same, but is another one.', line: [10, 11], out: 'true\nfalse', do: { e1: { idle: 'bob' }, e2: { idle: 'nod' } } }
      ] },
      { tab: 'A factory', code: dt`
class Station {
  final String name;
  Station._(this.name);
  static final _known = <String, Station>{};
  factory Station(String name) =>
      _known[name] ??= Station._(name);
}

void main() {
  final a = Station('Oslo');
  final b = Station('Oslo');
  print(identical(a, b));
}`, set: { press: { vis: 0 }, mould: { vis: 0 }, shelf: { vis: 1 }, bot: { x: 3.0, z: 0.9, ry: -0.2 }, table: { x: -1.4 }, e1: { x: 4.6, y: 1.2, z: -0.9, s: 0.9 }, n1: { x: -2.4 }, n2: { x: -0.4 } }, start: ['Somebody at the counter', 'Outside, a factory looks like any constructor. Inside, somebody thinks first.'], steps: [
        { t: 'The first request', p: 'Oslo is not known yet. The factory builds it with the private constructor and puts it into the map.', line: [5, 6, 10], do: { e1: { vis: 1, x: -1.4, y: 1.03, z: -0.2, s: 1.3, hop: 1.4 }, n1: { vis: 1, tag: 'a', tone: 'plum' }, l1: { vis: 1 }, bot: { arm: [1.6, 0] } } },
        { t: 'The second request', p: 'The factory looks at the map and hands over the same object. Nothing is built.', line: [6, 11], do: { bot: { arm: [0, 1.4], look: 0.6 }, shelf: { idle: 'nod' }, n2: { vis: 1, tag: 'b', tone: 'plum' }, l2: { vis: 1 } } },
        { t: 'One object, two names', p: 'A normal constructor could not do this. It always builds something new.', line: [12], out: 'true', do: { shelf: { idle: '' }, e1: { idle: 'bob' }, bot: { arm: [2.2, 2.2], look: 0, eye: 'green' } } }
      ] }
    ]
  });

  KTINFO.sheet('getter-doors', {
    title: 'Fields, getters and setters', c: 'lake', sub: 'From outside they all look the same: `coach.seats`. Inside, there is a difference.',
    blocks: [
      { cards: [
        { op: 'a field', c: 'teal', title: 'An open shelf', text: 'Read and write, no questions asked. Start with this.', code: 'int seats = 60;', res: '`c.seats = 55;` works' },
        { op: 'final', c: 'moss', title: 'Behind glass', text: 'Set once, then only readable.', code: 'final int seats;', res: '`c.seats = 55;` does not compile' },
        { op: 'get', c: 'lake', title: 'A calculator', text: 'Worked out at every reading, so it is never out of date.', code: 'int get free => seats - taken;', res: 'no storage at all' },
        { op: 'set', c: 'mustard', title: 'A guard at the door', text: 'Runs with every assignment and may refuse.', code: 'set seats(int n) {\n  if (n < 0) throw …;\n  _seats = n;\n}', res: '`c.seats = -1;` is refused' },
        { op: '_x + get', c: 'plum', title: 'A shop window', text: 'Everybody can look, only the object itself changes it.', code: 'int _count = 0;\nint get count => _count;', res: '`c.count = 5;` does not compile' },
        { op: 'late final', c: 'persimmon', title: 'Calculated once', text: 'At the first reading, then kept.', code: 'late final total = _sum();', res: 'good for slow things' }
      ] },
      { cols: [
        { path: [['Does it follow from other fields?', 'a getter', 'free = seats − taken', 'lake'], ['Are some values not allowed?', 'a setter with a check', 'or a method with a good name', 'mustard'], ['May only the object change it?', 'private field, public getter', '_count and count', 'plum'], ['None of these?', 'a plain field', 'you can change it later', 'teal']], title: 'What do I need?' },
        { strip: [['`List get songs => _songs;`', 'hands out the real list'], ['Someone calls `songs.clear()`', 'and your object is empty'], ['Better', '`List.unmodifiable(_songs)`']], title: 'The list trap', bad: true }
      ] },
      { note: 'A field can become a getter later, and nobody who uses it has to change a line.' }
    ]
  });

  /* 4.6 */
  KT3D.lab('rolling-stock-3d', {
    set: 'yard', view: { dist: 14, y: 1.25, z: 0.4, pitch: 0.28 },
    actors: {
      t1: ['track', { x: -4.6, z: 0.7 }], t2: ['track', { x: -2.6, z: 0.7 }], t3: ['track', { x: -0.6, z: 0.7 }], t4: ['track', { x: 1.4, z: 0.7 }], t5: ['track', { x: 3.4, z: 0.7 }], t6: ['track', { x: 5.4, z: 0.7 }],
      base: ['t_bogie', { x: -4.2, z: 0.7, s: 1.1, tint: 'grey', info: ['Coach: the parent', 'What all coaches have: wheels, a number and describe().'] }], bk: ['hopper_kit', { x: -4.2, z: 0.7, s: 1.1 }],
      seat: ['t_coach', { x: -0.4, z: 0.7, s: 1.1, tint: 'teal', vis: 0, info: ['SeatCoach extends Coach', 'Everything of the parent, plus seats.'] }],
      bed: ['t_coach', { x: 3.6, z: 0.7, s: 1.1, tint: 'plum', vis: 0, info: ['SleepingCoach extends Coach', 'Everything of the parent, plus beds.'] }],
      guard: ['guard', { x: -5.2, z: 2.6, s: 1.1, ry: 0.4, info: ['The loop', 'It knows only one thing: these are coaches.'] }],
      moon: ['t_star', { x: 3.6, y: 2.0, z: 0.7, s: 0.7, tint: 'gold', vis: 0 }]
    },
    scenes: [
      { tab: 'A family', code: dt`
abstract class Coach {
  final int number;
  Coach(this.number);
  String get inside;
  String describe() => 'Coach $number: $inside';
}

class SeatCoach extends Coach {
  SeatCoach(super.number);
  String get inside => '60 seats';
}

class SleepingCoach extends Coach {
  SleepingCoach(super.number);
  String get inside => '20 beds';
}

void main() {
  final List<Coach> train = [SeatCoach(1), SleepingCoach(2)];
  for (final c in train) {
    print(c.describe());
  }
}`, start: ['The parent', 'Wheels, a number, and a gap where the inside should be.'], steps: [
        { t: 'Half a plan', p: '<code>Coach</code> is abstract. It uses <code>inside</code> without knowing what it will be.', line: [1, 4, 5], do: { base: { tag: 'abstract Coach', tone: 'dark', idle: 'bob' }, bk: { idle: 'bob' } } },
        { t: 'A child fills the gap', p: '<code>extends</code> brings the wheels, the number and <code>describe</code> along. Only <code>inside</code> is new.', line: [8, 10], do: { base: { idle: '' }, bk: { idle: '' }, seat: { vis: 1, tag: 'SeatCoach', tone: 'teal' } } },
        { t: 'And another', p: 'The same parent, another inside.', line: [13, 15], do: { bed: { vis: 1, tag: 'SleepingCoach', tone: 'plum' }, moon: { vis: 1 } } },
        { t: 'The guard walks along the train', p: 'The loop only knows <code>Coach</code>. The object itself decides what <code>inside</code> says.', line: [20, 21], out: 'Coach 1: 60 seats', do: { guard: { x: -0.4, z: 2.4 }, seat: { idle: 'bob' } } },
        { t: 'Nobody asked which kind', p: 'If a dining car comes tomorrow, this loop stays as it is.', line: [21], out: 'Coach 2: 20 beds', do: { guard: { x: 3.6 }, seat: { idle: '' }, bed: { idle: 'bob' } } }
      ] },
      { tab: 'Building the parent', code: dt`
final c = Coach(3);
print(c.describe());`, start: ['Just a Coach', 'Can the parent roll out by itself?'], steps: [
        { t: 'There is a gap in it', p: 'What should <code>inside</code> answer? Nobody knows, so an abstract class cannot be built.', line: [1], do: { base: { x: -1.5, idle: 'shake', tag: 'Coach(3)', tone: 'red' }, bk: { x: -1.5, idle: 'shake' }, guard: { x: -2.6, z: 2.4 } }, pop: ['red', "The class 'Coach' is abstract and can't be instantiated", 'Build one of its children. Each of them has filled the gap.', 0, 'Show the family'] }
      ] },
      { tab: 'A child with a gap', code: dt`
class Balloon extends Coach {
  Balloon(super.number);
}`, set: { bed: { tint: 'rose' } }, start: ['Something was forgotten', 'Balloon extends Coach, but says nothing about its inside.'], steps: [
        { t: 'The compiler lists what is missing', p: 'A child that is not abstract itself has to fill every gap.', line: [1], do: { seat: { vis: 1, x: 0.4, tint: 'rose', idle: 'shake', tag: 'Balloon', tone: 'red' }, guard: { x: -1.6, z: 2.4 } }, pop: ['red', "'Balloon' is missing implementations for these members: Coach.inside", 'Write <code>String get inside =&gt; …</code> and it compiles.', 0, 'Show the family'] }
      ] }
    ]
  });

  KTINFO.sheet('extends-or-implements', {
    title: 'extends or implements?', c: 'rose', sub: 'Every class offers both. One hands over its code, the other only its promise.',
    blocks: [
      { pair: [
        { title: '`extends`: a special kind', c: 'teal', text: 'You get the code of the parent and may replace parts of it.', rows: [['class Dog extends Animal', 'fields and methods come along'], ['super.describe()', 'the version of the parent'], ['class A extends B, C', 'only one parent', true]] },
        { title: '`implements`: the same promise', c: 'plum', text: 'You get nothing. You write every member yourself.', rows: [['class Fake implements Animal', 'no code comes along'], ['class A implements B, C', 'as many as you like'], ['super.describe()', 'there is nothing above', true]] }
      ] },
      { table: [['Takes over code', '✓ yes', '✕ no', '✓ yes'], ['How many', 'one', 'many', 'many'], ['Counts as that type', '✓ yes', '✓ yes', '✓ yes'], ['You must write', 'only the abstract parts', 'everything', 'what it asks for'], ['Constructor of the other', 'is called', 'is not called', 'has none']], head: ['', '`extends`', '`implements`', '`with` (Chapter 5)'], title: 'Side by side', c: 'lake' },
      { cols: [
        { path: [['Is it a special kind of that thing?', '`extends`', 'SleepingCoach, Coach', 'teal'], ['Can it only do the same?', '`implements`', 'GiftCard, Payment', 'plum'], ['Is it an imitation for a test?', '`implements`', 'FakePayment', 'mustard'], ['Does it need the other thing?', 'a field', 'Train has an Engine', 'moss']], title: 'Ask yourself' },
        { list: [['`Comparable`', '`compareTo`, and `sort()` works'], ['`Iterable`', '`iterator`, and `for`-`in` works'], ['`Exception`', 'marks something that can be thrown and caught'], ['`Function`', 'not implemented: use `call()` (Chapter 7)']], title: 'Interfaces you will meet', c: 'moss' }
      ] },
      { note: 'Ask for the promise, not for the class. Then the caller decides what fits.' }
    ]
  });

  /* 4.8 */
  KTLAB.custom('same-or-equal', function (box) {
    var CLS = {
      'nothing': '', '==': '  bool operator ==(Object o) =>\n      o is Seat && o.row == row;\n', '== and hashCode': '  bool operator ==(Object o) =>\n      o is Seat && o.row == row;\n  int get hashCode => row.hashCode;\n', 'const objects': ''
    };
    var kind = 'nothing', pair = 0, PAIRS = [['two seats, row 4', 0], ['one seat, two names', 1], ['row 4 and row 7', 2]];
    var pre = el('pre', { class: 'kl-code' }), table = el('div', { style: 'display:grid;gap:8px' }), note = el('div', { class: 'kl-card' });
    var s1 = KTLAB.seg(Object.keys(CLS), function (i, o) { kind = o; run(); }, true), s2 = KTLAB.seg(PAIRS.map(function (p) { return p[0]; }), function (i) { pair = i; run(); });
    var goals = KTLAB.goals(['Two equal seats, and a set that keeps both', 'Two equal seats, and a set that keeps one', 'Make two equal seats one and the same object']);
    function row(q, yes, why) { return el('div', { class: 'kl-card' }, [el('code', { text: q }), el('b', { text: '  ' + yes, style: 'margin-left:6px;color:' + (yes === 'true' || yes === '1' ? '#48691f' : '#95492a') }), el('p', { text: why, style: 'margin:4px 0 0' })]); }
    function run() {
      s1.set(Object.keys(CLS).indexOf(kind)); s2.set(pair);
      var c = kind === 'const objects', same = pair === 1 || (c && pair === 0), content = pair !== 2, eq = same || (content && /==/.test(kind)), hash = same || (content && kind === '== and hashCode');
      var make = c ? 'const ' : '';
      pre.innerHTML = window.highlightCode('class Seat {\n  final int row;\n  ' + make + 'Seat(this.row);\n' + CLS[kind] + '}\n\nfinal a = ' + make + 'Seat(4);\nfinal b = ' + (pair === 1 ? 'a' : make + 'Seat(' + (pair === 2 ? 7 : 4) + ')') + ';', 'dart');
      table.innerHTML = '';
      table.appendChild(row('identical(a, b)', String(same), same ? (pair === 1 ? 'Two names for one object.' : 'Equal constants are one object.') : 'Two objects.'));
      table.appendChild(row('a == b', String(eq), same ? 'One object always equals itself.' : eq ? 'Your == compares the rows.' : /==/.test(kind) ? 'The rows differ.' : 'Without your own ==, only the same object counts as equal.'));
      table.appendChild(row('{a, b}.length', eq && hash ? '1' : '2', eq && !hash ? 'Equal, but with different hash codes. The set never even compares them.' : eq ? 'The set recognises them as the same.' : 'Two different things.'));
      note.innerHTML = '<p>' + (eq && !hash ? '<b>Something is wrong here.</b> <code>==</code> and <code>hashCode</code> must agree. Always write both.' : kind === '== and hashCode' ? 'This is how a class for values should look.' : c ? 'Constants need no <code>==</code> at all, as long as every one of them is really <code>const</code>.' : 'Fine for things that are unique, such as an open door. Not for values.') + '</p>';
      if (pair === 0 && eq && !hash) goals.done(0); if (pair === 0 && eq && hash) goals.done(1); if (pair === 0 && same) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-row' }, [el('b', { text: 'The class has:' }), s1])); box.appendChild(el('div', { class: 'kl-row' }, [el('b', { text: 'We compare:' }), s2]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, note, goals]), table]));
    run();
  });
})();
