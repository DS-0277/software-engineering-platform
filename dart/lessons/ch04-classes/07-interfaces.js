window.LESSONS.push({
  id: 'interfaces',
  title: 'Implicit Interfaces',
  summary: 'Every class is also an interface: what implements means and how it differs from extends.',
  sections: [
    {
      heading: 'A promise without code',
      html: `
        <p>In Dart you do not have to declare interfaces separately. Every class defines one: the list of its public members. With <code>implements</code> another class promises to offer the same, but it takes over <b>no code</b>. It has to write everything itself.</p>`,
      examples: [
        { code: dt`
class Printer {
  void show(String text) => print(text);
}

class LoudPrinter implements Printer {
  @override
  void show(String text) => print('\${text.toUpperCase()}!');
}

void announce(Printer p) => p.show('doors closing');

void main() {
  announce(Printer());
  announce(LoudPrinter());
}` },
        { caption: 'A promise that is not kept:', expectError: true, code: dt`
abstract class Payment {
  bool pay(int cents);
  String get name;
}

class Cash implements Payment {
  @override
  bool pay(int cents) => true;
}

void main() {
  print(Cash().pay(100));
}` }
      ]
    },
    {
      heading: 'Usually an abstract class',
      html: `
        <p>For a pure promise, most people write an <code>abstract</code> class whose methods have no body. Since Dart 3 you can say it even more clearly with <code>abstract interface class</code>: this one is only meant to be implemented (Chapter 5).</p>`,
      examples: [
        { code: dt`
abstract interface class Payment {
  bool pay(int cents);
}

class Cash implements Payment {
  @override
  bool pay(int cents) => true;
}

class GiftCard implements Payment {
  int cents;
  GiftCard(this.cents);
  @override
  bool pay(int amount) {
    if (amount > cents) return false;
    cents -= amount;
    return true;
  }
}

String checkout(Payment p, int cents) => p.pay(cents) ? 'paid' : 'not enough';

void main() {
  print(checkout(Cash(), 500));
  print(checkout(GiftCard(300), 500));
}` }
      ]
    },
    {
      heading: 'Several at once',
      html: `
        <p>You can extend only one class, but implement as many as you like. The order is always: <code>extends</code>, <code>with</code>, <code>implements</code>.</p>`,
      examples: [
        { code: dt`
abstract class Opens { void open(); }
abstract class Locks { void lock(); }

class Door implements Opens, Locks {
  @override
  void open() => print('open');
  @override
  void lock() => print('locked');
}

void main() {
  Door()..open()..lock();
}` }
      ]
    },
    {
      heading: 'extends or implements?',
      html: `
        <ul><li><code>extends</code>: I am a special kind of this, and I want its code.</li><li><code>implements</code>: I can do the same, but in my own way.</li></ul>
        <p>Interfaces make code easy to test. If <code>checkout</code> only wants "something that can pay", a test can hand over a small imitation that never touches a real bank (Chapter 14).</p>`
    },
    {
      heading: 'Comparable: an interface you know',
      html: `
        <p>Many parts of Dart rest on small interfaces. If your class implements <code>Comparable</code>, <code>sort</code> works without any help. <code>compareTo</code> gives a negative number if this one comes first, 0 if both are equal, a positive one otherwise.</p>`,
      examples: [
        { code: dt`
class Train implements Comparable<Train> {
  final String name;
  final int minute;
  Train(this.name, this.minute);

  @override
  int compareTo(Train other) => minute.compareTo(other.minute);
  @override
  String toString() => name;
}

void main() {
  final trains = [Train('Voss', 580), Train('Oslo', 495)]..sort();
  print(trains);
}` }
      ],
      tip: 'If you implement a class with twenty methods and need only two of them, the interface is too wide. Small promises are easier to keep.'
    }
  ],
  exercises: [
    {
      id: 'if-alarm',
      title: 'Three kinds of alarm',
      instructions: `<p>Make <code>Alarm</code> an abstract class with one method <code>String ring()</code>. Write <code>Bell</code> (<code>ding</code>), <code>Phone</code> (<code>buzz</code>) and <code>Repeat</code>, which takes another alarm and a number, and rings it that many times: <code>Repeat(Bell(), 3).ring()</code> gives <code>ding ding ding</code>. All three implement <code>Alarm</code>.</p>`,
      starter: dt`
class Bell {
  String ring() => 'ding';
}

void main() {
  print(Bell().ring());
}`,
      hint: 'class Repeat implements Alarm { final Alarm alarm; final int times; ... } and List.filled(times, alarm.ring()).join(\' \')',
      solution: dt`
abstract class Alarm {
  String ring();
}

class Bell implements Alarm {
  @override
  String ring() => 'ding';
}

class Phone implements Alarm {
  @override
  String ring() => 'buzz';
}

class Repeat implements Alarm {
  final Alarm alarm;
  final int times;
  Repeat(this.alarm, this.times);

  @override
  String ring() => List.filled(times, alarm.ring()).join(' ');
}

void main() {
  print(Repeat(Bell(), 3).ring());
}`,
      tests: dt`
test('all are alarms', () { final List<Alarm> all = [Bell(), Phone()]; expect(all.map((a) => a.ring()).join(','), 'ding,buzz'); });
test('repeat', () { expect(Repeat(Bell(), 3).ring(), 'ding ding ding'); });
test('repeat a repeat', () { expect(Repeat(Repeat(Phone(), 2), 2).ring(), 'buzz buzz buzz buzz'); });`
    },
    {
      id: 'if-sort',
      title: 'Sort the passengers',
      instructions: `<p>Let <code>Passenger</code> implement <code>Comparable&lt;Passenger&gt;</code>. Those with priority come first. Within each group, sort by name.</p>`,
      starter: dt`
class Passenger {
  final String name;
  final bool priority;
  Passenger(this.name, {this.priority = false});
  @override
  String toString() => name;
}

void main() {
  final queue = [Passenger('Cleo'), Passenger('Ben', priority: true), Passenger('Ada')];
  print(queue);
}`,
      hint: 'if (priority != other.priority) return priority ? -1 : 1; and then name.compareTo(other.name)',
      solution: dt`
class Passenger implements Comparable<Passenger> {
  final String name;
  final bool priority;
  Passenger(this.name, {this.priority = false});

  @override
  int compareTo(Passenger other) {
    if (priority != other.priority) return priority ? -1 : 1;
    return name.compareTo(other.name);
  }

  @override
  String toString() => name;
}

void main() {
  final queue = [Passenger('Cleo'), Passenger('Ben', priority: true), Passenger('Ada')]..sort();
  print(queue);
}`,
      tests: dt`
test('priority first, then names', () { final q = [Passenger('Cleo'), Passenger('Ben', priority: true), Passenger('Ada'), Passenger('Abe', priority: true)]..sort(); expect('$q', '[Abe, Ben, Ada, Cleo]'); });`
    }
  ],
  quiz: [
    { q: 'What does a class take over with <code>implements</code>?', options: ['All the code', 'Only the fields', 'Nothing but the duty to offer the same members', 'The constructor'], answer: 2, explain: 'The code comes with <code>extends</code> or a mixin.' },
    { q: 'Which classes can be implemented in Dart?', options: ['Only abstract ones', 'Only those marked <code>interface</code>', 'In principle every class, unless a modifier forbids it', 'None from other files'], answer: 2, explain: 'Each class defines an interface automatically.' },
    { q: 'Which order is right?', options: ['<code>class A extends B with C implements D</code>', '<code>class A implements D extends B with C</code>', '<code>class A with C extends B implements D</code>', 'Any order'], answer: 0, explain: 'extends, with, implements.' },
    { q: '<code>compareTo</code> returns -1. What does that mean?', options: ['An error', 'This object comes before the other one', 'This object comes after the other one', 'They are not equal, nothing more'], answer: 1, explain: 'Negative: first. Zero: equal. Positive: after.' }
  ]
});
