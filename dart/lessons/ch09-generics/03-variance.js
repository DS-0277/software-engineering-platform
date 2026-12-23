window.LESSONS.push({
  id: 'variance',
  title: 'Variance and covariant',
  summary: 'Is a list of integers a list of numbers? Yes, until you write to it.',
  sections: [
    {
      heading: 'More general is allowed',
      html: `
        <p>An <code>int</code> is a <code>num</code>. So Dart also accepts a <code>List&lt;int&gt;</code> where a <code>List&lt;num&gt;</code> is wanted. That is practical: a function that adds numbers can take both.</p>`,
      examples: [
        { code: dt`
num total(List<num> numbers) => numbers.fold(0, (a, b) => a + b);

void main() {
  final List<int> seats = [12, 14];
  print(total(seats));
  print(seats is List<num>);
}` }
      ]
    },
    {
      heading: 'And here is the catch',
      html: `
        <p>Reading is safe: every <code>int</code> is a <code>num</code>. Writing is not. Behind the general name there is still a list that wants only whole numbers. The compiler cannot see it, so Dart checks each write while the program runs.</p>
        <p>The mistake does not go unnoticed, but you only learn about it when it happens. If you want to add to the list, make a new one: <code>&lt;num&gt;[...seats]</code>.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  final List<int> seats = [12, 14];
  final List<num> numbers = seats;
  numbers.add(2.5);
}` }
      ]
    },
    {
      heading: 'Functions: the other way round',
      html: `
        <p>For function types, Dart is strict and correct. If a <code>void Function(int)</code> is wanted, a function that takes any <code>num</code> will do: it can handle more than it needs. The other direction is refused by the compiler.</p>
        <p>So a function may accept more and return something more special than required. The same is true when you override a method.</p>`,
      examples: [
        { code: dt`
void show(num n) => print('number $n');

void main() {
  final void Function(int) f = show;
  f(3);
}` },
        { expectError: true, code: dt`
void showInt(int n) => print(n);

void main() {
  final void Function(num) f = showInt;
  f(2.5);
}` }
      ]
    },
    {
      heading: 'covariant',
      html: `
        <p>Sometimes a child class wants to accept <b>less</b> than its parent. A <code>CatHotel</code> takes only cats. The compiler forbids it, with good reason. With the word <code>covariant</code> you say: I know, check it while running.</p>`,
      examples: [
        { code: dt`
class Animal {}
class Cat extends Animal {}
class Dog extends Animal {}

class Hotel {
  void checkIn(covariant Animal guest) => print('welcome');
}

class CatHotel extends Hotel {
  @override
  void checkIn(Cat guest) => print('meow');
}

void main() {
  CatHotel().checkIn(Cat());
  final Hotel h = CatHotel();
  try {
    h.checkIn(Dog());
  } on TypeError {
    print('not here');
  }
}` }
      ]
    },
    {
      heading: 'A cleaner way',
      html: `
        <p>Often a type parameter is better: <code>abstract class Hotel&lt;T extends Animal&gt;</code> with <code>checkIn(T guest)</code>. Then <code>CatHotel extends Hotel&lt;Cat&gt;</code> is checked while compiling, and nobody needs <code>covariant</code>.</p>`,
      tip: 'If a function only reads, take <code>Iterable&lt;num&gt;</code> as the type of the parameter. It cannot be written to, so the trap does not exist.'
    }
  ],
  exercises: [
    {
      id: 'va-hotel',
      title: 'Without covariant',
      instructions: `<p>Rebuild this so that no <code>covariant</code> is needed: <code>Hotel&lt;T extends Animal&gt;</code> has a method <code>checkIn(T guest)</code> that adds the guest to <code>guests</code> (a <code>List&lt;T&gt;</code>). <code>CatHotel</code> is a hotel for cats only.</p>`,
      starter: dt`
class Animal(final String name);
class Cat(super.name) extends Animal;
class Dog(super.name) extends Animal;

class Hotel {
  final guests = <Animal>[];
  void checkIn(covariant Animal guest) => guests.add(guest);
}

class CatHotel extends Hotel {
  @override
  void checkIn(Cat guest) => super.checkIn(guest);
}

void main() {
  final h = CatHotel()..checkIn(Cat('Mia'));
  print(h.guests.length);
}`,
      hint: 'class Hotel<T extends Animal> { … } and class CatHotel extends Hotel<Cat> {}',
      solution: dt`
class Animal(final String name);
class Cat(super.name) extends Animal;
class Dog(super.name) extends Animal;

class Hotel<T extends Animal> {
  final guests = <T>[];
  void checkIn(T guest) => guests.add(guest);
}

class CatHotel extends Hotel<Cat> {}

void main() {
  final h = CatHotel()..checkIn(Cat('Mia'));
  print(h.guests.length);
}`,
      tests: dt`
test('cats', () { final h = CatHotel()..checkIn(Cat('Mia')); final List<Cat> g = h.guests; expect(g.single.name, 'Mia'); });
test('for all', () { final h = Hotel<Animal>()..checkIn(Dog('Rex'))..checkIn(Cat('Mia')); expect(h.guests.length, 2); });
test('no covariant', () { avoids(r'\bcovariant\b', 'The type parameter does the job.'); uses(r'Hotel<T extends Animal>', 'Give Hotel a bounded type parameter.'); });`
    },
    {
      id: 'va-add',
      title: 'A list that takes both',
      instructions: `<p><code>withHalf</code> should return the numbers with 0.5 added at the end. It crashes when it gets a <code>List&lt;int&gt;</code>. Repair it without changing the list you were given.</p>`,
      starter: dt`
List<num> withHalf(List<num> numbers) {
  numbers.add(0.5);
  return numbers;
}

void main() {
  print(withHalf(<num>[1, 2]));
}`,
      hint: '<num>[...numbers, 0.5]',
      solution: dt`
List<num> withHalf(List<num> numbers) => <num>[...numbers, 0.5];

void main() {
  print(withHalf(<int>[1, 2]));
}`,
      tests: dt`
test('with whole numbers', () { expect(withHalf(<int>[1, 2]), [1, 2, 0.5]); });
test('the original stays', () { final a = <num>[1]; withHalf(a); expect(a, [1]); });`
    }
  ],
  quiz: [
    { q: 'Can a <code>List&lt;int&gt;</code> be used where a <code>List&lt;num&gt;</code> is wanted?', options: ['Yes', 'No, never', 'Only with a cast', 'Only if it is empty'], answer: 0, explain: 'That is called covariance.' },
    { q: 'What happens if you add 2.5 to it through that name?', options: ['It becomes a <code>List&lt;num&gt;</code>', '2.5 is rounded', 'A <code>TypeError</code> while the program runs', 'A compile error'], answer: 2, explain: 'The list still knows that it holds only <code>int</code>.' },
    { q: 'Which function fits <code>void Function(int)</code>?', options: ['<code>void f(String s)</code>', '<code>void f(num n)</code>', '<code>void f()</code>', 'None but <code>void f(int n)</code>'], answer: 1, explain: 'It may accept more than it is asked for.' },
    { q: 'What does <code>covariant</code> do?', options: ['It makes the program faster', 'It allows a stricter parameter type in a child class, checked while running', 'It makes a class generic', 'It forbids overriding'], answer: 1, explain: 'A type parameter is often the safer way.' }
  ]
});
