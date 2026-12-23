window.LESSONS.push({
  id: 'inheritance',
  title: 'Inheritance',
  summary: 'extends, super, abstract classes, and when it is better not to inherit.',
  sections: [
    {
      heading: 'Everything the parent has',
      html: `
        <p>With <code>extends</code> a class takes over all fields and methods of another and can add its own. A <code>SleepingCoach</code> <b>is a</b> <code>Coach</code>, so it fits everywhere a <code>Coach</code> is wanted. A class can only extend one other.</p>`,
      examples: [
        { code: dt`
class Coach {
  final int number;
  Coach(this.number);
  String describe() => 'Coach $number';
}

class SleepingCoach extends Coach {
  final int beds;
  SleepingCoach(super.number, this.beds);

  @override
  String describe() => '\${super.describe()} with $beds beds';
}

void main() {
  final List<Coach> train = [Coach(1), SleepingCoach(2, 20)];
  for (final c in train) {
    print(c.describe());
  }
}` }
      ]
    },
    {
      heading: 'The object decides',
      html: `
        <p>The variable <code>c</code> has the type <code>Coach</code>. Still, the sleeping coach answers with its own <code>describe</code>. What counts is what the object <b>is</b>, not what the variable is called. This is the heart of the matter: the loop does not need to know which kinds of coaches there are.</p>
        <p><code>super.describe()</code> reaches the version of the parent. <code>super.number</code> in the constructor passes a value straight on.</p>`
    },
    {
      heading: 'abstract: only half a plan',
      html: `
        <p>An <b>abstract</b> class cannot be built itself. It may contain methods without a body, and every real subclass has to supply them. That way the parent can use something it does not know yet.</p>`,
      examples: [
        { code: dt`
abstract class Vehicle {
  double get speed;                       // km/h, unknown here

  double hoursFor(double km) => km / speed;
}

class Train extends Vehicle {
  @override
  double get speed => 200;
}

class Bicycle extends Vehicle {
  @override
  double get speed => 16;
}

void main() {
  print(Train().hoursFor(100));
  print(Bicycle().hoursFor(100));
}` },
        { expectError: true, code: dt`
abstract class Vehicle {
  double get speed;
}

class Balloon extends Vehicle {}

void main() {
  print(Balloon().speed);
}` }
      ]
    },
    {
      heading: 'Everything is an Object',
      html: `
        <p>A class without <code>extends</code> has the parent <code>Object</code>. That is where <code>toString</code>, <code>==</code>, <code>hashCode</code> and <code>runtimeType</code> come from. With <code>is</code> you ask what something is, and after that you can use what it has.</p>`,
      examples: [
        { code: dt`
class Coach {}

class DiningCar extends Coach {
  final tables = 12;
}

void main() {
  final Coach c = DiningCar();
  print(c is Coach);
  print(c is Object);
  if (c is DiningCar) print(c.tables);
}` }
      ]
    },
    {
      heading: 'Is a, or has a?',
      html: `
        <p>Inheritance ties two classes together for good. Use it only if every child really <b>is</b> a parent, in every respect. If you only want to use something, make it a field: a train <b>has</b> an engine, it is no engine. With fields you can exchange the parts later, and test them one by one.</p>`,
      examples: [
        { code: dt`
class Engine {
  final int kw;
  Engine(this.kw);
}

class Train {
  final Engine engine;                    // has a
  Train(this.engine);
  bool get isStrong => engine.kw > 2000;
}

void main() {
  print(Train(Engine(3000)).isStrong);
}` }
      ],
      tip: 'If a child would have to switch off a method of its parent ("this one cannot do that"), it is no real child.'
    }
  ],
  exercises: [
    {
      id: 'in-shapes',
      title: 'Areas',
      instructions: `<p>Make <code>Shape</code> abstract with a getter <code>area</code>. Write <code>Circle</code> (with a <code>radius</code>, use 3.14) and <code>Square</code> (with a <code>side</code>). <code>Shape</code> already has the method <code>isLarge()</code>, which is true for areas above 100, and it should work for both without any change.</p>`,
      starter: dt`
class Shape {
  double get area => 0;
  bool isLarge() => area > 100;
}

void main() {
  print(Shape().isLarge());
}`,
      hint: 'abstract class Shape { double get area; ... } and class Circle extends Shape { final double radius; Circle(this.radius); ... }',
      solution: dt`
abstract class Shape {
  double get area;
  bool isLarge() => area > 100;
}

class Circle extends Shape {
  final double radius;
  Circle(this.radius);
  @override
  double get area => 3.14 * radius * radius;
}

class Square extends Shape {
  final double side;
  Square(this.side);
  @override
  double get area => side * side;
}

void main() {
  print(Circle(10).isLarge());
  print(Square(4).isLarge());
}`,
      tests: dt`
test('circle', () { expectClose(Circle(10).area, 314); expect(Circle(10).isLarge(), true); });
test('square', () { expect(Square(4).area, 16); expect(Square(4).isLarge(), false); });
test('both are shapes', () { final List<Shape> all = [Circle(1), Square(1)]; expect(all.length, 2); });
test('Shape is abstract', () { uses(r'abstract\s+class\s+Shape', 'Nobody should build a plain Shape.'); });`
    },
    {
      id: 'in-discount',
      title: 'A child ticket',
      instructions: `<p><code>Ticket</code> has a <code>price</code> and a <code>describe</code>. Write <code>ChildTicket</code>, which extends it. It costs half (whole euros, <code>~/</code>), and its <code>describe</code> puts <code>child: </code> in front of what the parent says. Do not repeat the parent's text.</p>`,
      starter: dt`
class Ticket {
  final String city;
  final int price;
  Ticket(this.city, this.price);
  String describe() => '$city for $price euros';
}

void main() {
  print(Ticket('Oslo', 40).describe());
}`,
      hint: 'ChildTicket(String city, int fullPrice) : super(city, fullPrice ~/ 2); and \'child: ${super.describe()}\'',
      solution: dt`
class Ticket {
  final String city;
  final int price;
  Ticket(this.city, this.price);
  String describe() => '$city for $price euros';
}

class ChildTicket extends Ticket {
  ChildTicket(String city, int fullPrice) : super(city, fullPrice ~/ 2);

  @override
  String describe() => 'child: \${super.describe()}';
}

void main() {
  print(Ticket('Oslo', 40).describe());
  print(ChildTicket('Oslo', 40).describe());
}`,
      tests: dt`
test('half price', () { expect(ChildTicket('Oslo', 40).price, 20); });
test('describe', () { expect(ChildTicket('Voss', 25).describe(), 'child: Voss for 12 euros'); });
test('is a Ticket', () { expectTrue((ChildTicket('A', 2) as Object) is Ticket); });
test('uses the parent', () { uses(r'super\.describe\(\)', 'Call super.describe().'); });`
    }
  ],
  quiz: [
    { q: '<code>Coach c = SleepingCoach(2, 20); c.describe();</code> Which version runs?', options: ['The one of <code>Coach</code>, because of the variable\'s type', 'The one of <code>SleepingCoach</code>, because of the object', 'Both', 'Neither, it does not compile'], answer: 1, explain: 'The object decides, not the variable.' },
    { q: 'What is an abstract class for?', options: ['For classes without fields', 'To share code and demand the missing parts from its children', 'To save memory', 'To hide code'], answer: 1, explain: 'Nobody can build it directly.' },
    { q: 'How many classes can a Dart class extend?', options: ['One', 'Two', 'As many as you like', 'None'], answer: 0, explain: 'For more there are interfaces (next lesson) and mixins (Chapter 5).' },
    { q: 'A <code>Car</code> needs an <code>Engine</code>. What fits best?', options: ['<code>class Car extends Engine</code>', '<code>class Engine extends Car</code>', 'A field <code>final Engine engine;</code> in <code>Car</code>', 'One class for both'], answer: 2, explain: 'A car has an engine. It is no engine.' }
  ]
});
