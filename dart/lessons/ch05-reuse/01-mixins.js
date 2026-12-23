window.LESSONS.push({
  id: 'mixins',
  title: 'Mixins',
  summary: 'Clip-on equipment for classes: share code without a common parent.',
  sections: [
    {
      heading: 'The trouble with one parent',
      html: `
        <p>A class can only extend one other. But some abilities do not follow the family tree. Dining cars and sleeping cars have heating, and so does the ticket office, which is no coach at all.</p>
        <p>A <b>mixin</b> is a bundle of fields and methods that you can clip onto any class with the word <code>with</code>.</p>`,
      examples: [
        { code: dt`
mixin Heating {
  int degrees = 18;
  void warmer() => degrees++;
}

class DiningCar with Heating {}
class TicketOffice with Heating {}

void main() {
  final car = DiningCar()..warmer()..warmer();
  print(car.degrees);
  print(TicketOffice().degrees);
}` }
      ]
    },
    {
      heading: 'It really belongs to the object',
      html: `
        <p>Everything from the mixin becomes part of the class. Each object has its own fields, and <code>is</code> says yes to the mixin as well. You can clip on several, separated by commas. A mixin itself cannot be created, and it has no constructor.</p>`,
      examples: [
        { code: dt`
mixin Heating {
  int degrees = 18;
}
mixin Radio {
  String play(String song) => 'playing $song';
}

class Coach(final int number);
class PartyCar extends Coach with Heating, Radio {
  PartyCar(super.number);
}

void main() {
  final p = PartyCar(7);
  print('\${p.number} \${p.degrees} \${p.play('jazz')}');
  print(p is Radio);
}` }
      ]
    },
    {
      heading: 'Asking for something',
      html: `
        <p>Sometimes a mixin needs something from the class it is clipped onto. There are two ways to say so:</p>
        <ul><li>An <b>abstract member</b> in the mixin: whoever uses it has to supply it.</li><li><code>on SomeClass</code>: only children of that class may use it. In return, the mixin can use everything that class has, even <code>super</code>.</li></ul>`,
      examples: [
        { code: dt`
mixin Announcing {
  String get name;                                 // you must bring this
  void announce() => print('Now arriving: $name');
}

class Train with Announcing {
  @override
  final String name;
  Train(this.name);
}

void main() {
  Train('Night Owl').announce();
}` },
        { caption: 'A mixin with on, clipped to the wrong class:', expectError: true, code: dt`
class Coach {
  final seats = 60;
}

mixin Reservations on Coach {
  int taken = 0;
  int get free => seats - taken;
}

class Bench with Reservations {}

void main() {
  print(Bench().free);
}` }
      ]
    },
    {
      heading: 'mixin class',
      html: `
        <p>A normal class cannot be used after <code>with</code>. If you want something that works both ways, as a parent and as a mixin, write <code>mixin class</code>. You will need it rarely.</p>`,
      examples: [
        { code: dt`
mixin class Counter {
  int count = 0;
  void push() => count++;
}

class Door extends Counter {}
class Bell with Counter {}

void main() {
  print((Door()..push()).count);
  print((Bell()..push()..push()).count);
}` }
      ],
      tip: 'Name mixins after what they can do, not after what they are: <code>Heating</code>, <code>Announcing</code>, <code>Comparing</code>. If it sounds like a thing, it is probably a class.'
    }
  ],
  exercises: [
    {
      id: 'mx-lock',
      title: 'Something with a lock',
      instructions: `<p>Write a mixin <code>Lockable</code>. It has a field <code>locked</code>, <code>false</code> at the start, and the methods <code>lock()</code> and <code>unlock()</code>. Clip it to <code>Door</code> and to <code>Suitcase</code>. A suitcase that is locked refuses <code>pack</code> with a <code>StateError</code>.</p>`,
      starter: dt`
class Door {}

class Suitcase {
  final things = <String>[];
  void pack(String thing) => things.add(thing);
}

void main() {
  final s = Suitcase()..pack('books');
  print(s.things);
}`,
      hint: 'mixin Lockable { bool locked = false; ... } In pack you can use locked as if it were your own field, because it is.',
      solution: dt`
mixin Lockable {
  bool locked = false;
  void lock() => locked = true;
  void unlock() => locked = false;
}

class Door with Lockable {}

class Suitcase with Lockable {
  final things = <String>[];
  void pack(String thing) {
    if (locked) throw StateError('locked');
    things.add(thing);
  }
}

void main() {
  final s = Suitcase()..pack('books')..lock();
  print('\${s.things} \${s.locked}');
}`,
      tests: dt`
test('a door', () { final d = Door(); expect(d.locked, false); d.lock(); expect(d.locked, true); d.unlock(); expect(d.locked, false); });
test('a locked suitcase refuses', () { final s = Suitcase()..pack('a')..lock(); expectThrows<StateError>(() => s.pack('b')); s.unlock(); s.pack('c'); expect(s.things, ['a', 'c']); });
test('both are Lockable', () { final List<Lockable> all = [Door(), Suitcase()]; expect(all.length, 2); });`
    },
    {
      id: 'mx-compare',
      title: 'More or less for free',
      instructions: `<p>Complete the mixin <code>Ordered</code>. The class brings one number, <code>rank</code>. The mixin offers <code>isBefore(other)</code>, <code>isAfter(other)</code> and <code>sameAs(other)</code>.</p>`,
      starter: dt`
mixin Ordered {
}

class Platform with Ordered {
  final int number;
  Platform(this.number);
  int get rank => number;
}

void main() {
  print(Platform(1).rank);
}`,
      hint: 'Ask for int get rank; without a body. Then bool isBefore(Ordered other) => rank < other.rank;',
      solution: dt`
mixin Ordered {
  int get rank;
  bool isBefore(Ordered other) => rank < other.rank;
  bool isAfter(Ordered other) => rank > other.rank;
  bool sameAs(Ordered other) => rank == other.rank;
}

class Platform with Ordered {
  final int number;
  Platform(this.number);
  @override
  int get rank => number;
}

void main() {
  print(Platform(1).isBefore(Platform(4)));
}`,
      tests: dt`
test('platforms', () { expect([Platform(1).isBefore(Platform(4)), Platform(1).isAfter(Platform(4)), Platform(3).sameAs(Platform(3))], [true, false, true]); });
test('only rank is asked for', () { uses(r'mixin Ordered \{\s*(?:///?.*\s*)*(?:int get rank;|[\s\S]*int get rank;)', 'Declare int get rank; in the mixin, without a body.'); });`
    }
  ],
  quiz: [
    { q: 'What is a mixin for?', options: ['To create objects faster', 'To give several unrelated classes the same ability', 'To hide fields', 'To replace constructors'], answer: 1, explain: 'It is clipped on with <code>with</code>, whatever the parent is.' },
    { q: '<code>class A with M</code>. What does <code>A() is M</code> give?', options: ['<code>true</code>', '<code>false</code>', 'An error', 'It depends on the fields'], answer: 0, explain: 'The mixin counts as a type of the object.' },
    { q: 'What does <code>mixin M on Coach</code> mean?', options: ['M extends Coach', 'Only Coach and its children can use M, and M may use what Coach has', 'M is clipped onto every Coach automatically', 'M belongs to the file of Coach'], answer: 1, explain: '<code>on</code> is a condition, and in return it opens up the members of <code>Coach</code>.' },
    { q: 'How do two objects of <code>class Door with Counter</code> share the field <code>count</code>?', options: ['They share one count', 'They do not, each has its own', 'Only if it is <code>final</code>', 'Mixins cannot have fields'], answer: 1, explain: 'It is as if the field were written in the class itself.' }
  ]
});
