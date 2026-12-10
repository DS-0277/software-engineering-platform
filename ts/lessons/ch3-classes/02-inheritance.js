window.LESSONS.push({
  id: 'inheritance',
  title: 'Inheritance and Abstract Classes',
  summary: 'Extend classes, call super, override methods safely with the override keyword, use protected members, and design base classes with abstract.',
  sections: [
    {
      heading: 'extends and super',
      html: `
        <p>A class can <b>extend</b> another class. The new class (the <i>subclass</i> or <i>child</i>) gets every field and method of the parent and can add its own. If the child has a constructor, it must call <code>super(...)</code> (the parent's constructor) before it uses <code>this</code>.</p>`,
      examples: [
        {
          code: ts`class Animal {
  constructor(public name: string) {}
  describe(): string {
    return this.name + " is an animal";
  }
}

class Dog extends Animal {
  constructor(name: string, public breed: string) {
    super(name);              // must come first
  }
  bark(): string {
    return this.name + " says woof";
  }
}

const rex = new Dog("Rex", "collie");
console.log(rex.describe());   // inherited from Animal
console.log(rex.bark(), rex.breed);`,
          expect: 'Rex is an animal\nRex says woof collie'
        }
      ]
    },
    {
      heading: 'Overriding methods',
      html: `
        <p>A subclass can <b>override</b> a method by defining one with the same name. Its type must be compatible with the parent's (same parameters, a compatible return type), because code that expects an <code>Animal</code> must still work when it gets a <code>Dog</code>.</p>
        <p>Mark overriding methods with the <code>override</code> keyword. With the <code>noImplicitOverride</code> setting (on in this course), it is required, and TypeScript will tell you if you write <code>override</code> on a method that does not exist in the parent (for example after the parent's method is renamed).</p>`,
      examples: [
        {
          code: ts`class Animal {
  constructor(public name: string) {}
  speak(): string { return "..."; }
}

class Cat extends Animal {
  override speak(): string {
    return "Meow (" + super.speak() + ")";   // super.method() calls the parent's version
  }
}

const animals: Animal[] = [new Animal("Generic"), new Cat("Tom")];
for (const a of animals) console.log(a.name + ": " + a.speak());`,
          expect: 'Generic: ...\nTom: Meow (...)'
        },
        {
          caption: 'override on a method that is not in the parent is an error (here a typo: speek):',
          code: ts`class Animal { speak(): string { return "..."; } }
class Cow extends Animal {
  override speek(): string { return "Moo"; }
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Polymorphism',
      html: `
        <p>In the loop above, each animal ran its <b>own</b> version of <code>speak</code>, even though the array's type was just <code>Animal[]</code>. This is <b>polymorphism</b> ("many shapes"): code written for the parent type works with every subclass, and each object behaves in its own way. It lets you add new kinds of objects without changing the code that uses them.</p>`
    },
    {
      heading: 'protected members',
      html: `
        <p>A <code>protected</code> member is hidden from the outside world but visible to subclasses. Use it for details that subclasses need but users of the class should not touch.</p>`,
      examples: [
        {
          code: ts`class Employee {
  constructor(public name: string, protected salary: number) {}
  monthly(): number { return Math.round(this.salary / 12); }
}

class Manager extends Employee {
  constructor(name: string, salary: number, private bonus: number) {
    super(name, salary);
  }
  override monthly(): number {
    return Math.round((this.salary + this.bonus) / 12);   // salary is visible here
  }
}

const m = new Manager("Sam", 60000, 12000);
console.log(m.monthly());
console.log(m.salary);     // error: protected`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Abstract classes',
      html: `
        <p>An <b>abstract class</b> is a base class that is meant only to be extended, never created directly with <code>new</code>. It can contain normal methods and also <b>abstract methods</b>: signatures without a body that every (non-abstract) subclass <b>must</b> implement.</p>
        <p>This is the classic <b>template method</b> pattern: the base class writes the shared logic and leaves the specific steps to the subclasses.</p>`,
      examples: [
        {
          code: ts`abstract class Shape {
  abstract area(): number;            // no body: subclasses must provide it
  abstract readonly name: string;

  describe(): string {                // shared logic that uses the abstract parts
    return this.name + " with area " + this.area().toFixed(2);
  }
}

class Circle extends Shape {
  readonly name = "circle";
  constructor(private r: number) { super(); }
  area(): number { return Math.PI * this.r ** 2; }
}

class Square extends Shape {
  readonly name = "square";
  constructor(private side: number) { super(); }
  area(): number { return this.side ** 2; }
}

const shapes: Shape[] = [new Circle(1), new Square(2)];
shapes.forEach((s) => console.log(s.describe()));`,
          expect: 'circle with area 3.14\nsquare with area 4.00'
        },
        {
          caption: 'You cannot create an abstract class, and a subclass that forgets an abstract method is an error:',
          code: ts`abstract class Shape { abstract area(): number; }
class Blob extends Shape {}
const s = new Shape();`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Prefer composition when it fits',
      html: `
        <p>Inheritance is powerful but rigid: a class can only extend <b>one</b> parent, and deep hierarchies get hard to change. A common piece of advice is "favour composition over inheritance": instead of <i>being</i> something, an object <i>has</i> helpers it delegates to.</p>
        <p>Use inheritance for real "is a" relationships with shared behaviour (a <code>Circle</code> is a <code>Shape</code>). Use interfaces (next lesson) for "can do" contracts, and composition for "has a".</p>`,
      examples: [
        {
          code: ts`class Engine {
  start(): string { return "vroom"; }
}
class Radio {
  play(station: string): string { return "playing " + station; }
}

class Car {                         // a Car HAS an engine and a radio
  private engine = new Engine();
  private radio = new Radio();
  drive(): string {
    return this.engine.start() + ", " + this.radio.play("Jazz FM");
  }
}
console.log(new Car().drive());`,
          expect: 'vroom, playing Jazz FM'
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>this</code> in a subclass constructor before calling <code>super()</code>.',
    'Overriding a method with incompatible parameter or return types.',
    'Forgetting <code>override</code> (required by <code>noImplicitOverride</code>), or keeping it after the parent method was renamed. TypeScript catches both.',
    'Building deep inheritance trees for code reuse. Prefer small classes, interfaces and composition.'
  ],
  recap: [
    '<code>class Child extends Parent</code> inherits everything; call <code>super(...)</code> first in the constructor.',
    'Mark replaced methods with <code>override</code>; call the parent version with <code>super.method()</code>.',
    'Polymorphism: code written for the parent type works with every subclass.',
    '<code>protected</code> members are visible to subclasses only.',
    '<code>abstract</code> classes cannot be created; their abstract methods must be implemented by subclasses.'
  ],
  exercises: [
    {
      id: 'in-vehicle',
      title: 'Extend a class',
      instructions: `<p><code>Vehicle</code> is given. Write <code>class Truck extends Vehicle</code> with an extra <code>capacityTons: number</code> (from the constructor, after <code>name</code>), and override <code>describe()</code> so it returns the parent's text plus <code>", carries 12t"</code>.</p>`,
      starter: ts`class Vehicle {
  constructor(public name: string) {}
  describe(): string {
    return this.name + " on wheels";
  }
}

// class Truck ...`,
      hint: 'override describe(): string { return super.describe() + ", carries " + this.capacityTons + "t"; }',
      solution: ts`class Vehicle {
  constructor(public name: string) {}
  describe(): string {
    return this.name + " on wheels";
  }
}

class Truck extends Vehicle {
  constructor(name: string, public capacityTons: number) {
    super(name);
  }
  override describe(): string {
    return super.describe() + ", carries " + this.capacityTons + "t";
  }
}`,
      tests: ts`
// @check: a Truck is a Vehicle
const v: Vehicle = new Truck("x", 1);
// @end
test('describe', () => assertEqual(new Truck("Volvo", 12).describe(), "Volvo on wheels, carries 12t"));
test('is a Vehicle at run time', () => assert(new Truck("a", 1) instanceof Vehicle, 'Truck should extend Vehicle.'));
test('uses super.describe()', () => assert(/super\.describe\(\)/.test(source), 'Call super.describe() instead of repeating the text.'));
`
    },
    {
      id: 'in-abstract',
      title: 'An abstract base class',
      instructions: `<p>Write <code>abstract class Employee</code> with a public <code>name</code> (constructor) and an abstract method <code>pay(): number</code>, plus a normal method <code>payslip(): string</code> returning <code>"Ana: 3000"</code>. Then two subclasses:</p>
        <ul><li><code>Salaried</code> with a yearly salary: pays salary / 12, rounded.</li><li><code>Hourly</code> with a rate and hours: pays rate × hours.</li></ul>`,
      starter: ts`class Employee {
}`,
      hint: 'abstract class Employee { constructor(public name: string) {} abstract pay(): number; payslip(): string { return this.name + ": " + this.pay(); } }',
      solution: ts`abstract class Employee {
  constructor(public name: string) {}
  abstract pay(): number;
  payslip(): string {
    return this.name + ": " + this.pay();
  }
}

class Salaried extends Employee {
  constructor(name: string, private salary: number) { super(name); }
  pay(): number { return Math.round(this.salary / 12); }
}

class Hourly extends Employee {
  constructor(name: string, private rate: number, private hours: number) { super(name); }
  pay(): number { return this.rate * this.hours; }
}`,
      tests: ts`
// @check: Employee is abstract
// @ts-expect-error
new Employee("x");
// @end
test('salaried', () => assertEqual(new Salaried("Ana", 36000).payslip(), "Ana: 3000"));
test('hourly', () => assertEqual(new Hourly("Ben", 20, 15).payslip(), "Ben: 300"));
test('polymorphism', () => { const staff: Employee[] = [new Salaried("a", 1200), new Hourly("b", 10, 1)]; assertEqual(staff.map((e) => e.pay()), [100, 10]); });
`
    }
  ],
  quiz: [
    {
      q: 'In a subclass constructor, what must happen before using <code>this</code>?',
      options: ['Nothing', 'Call super(...)', 'Call this.init()', 'Declare all fields'],
      answer: 1,
      explain: 'The parent part of the object is built by super() first.'
    },
    {
      q: 'What does the <code>override</code> keyword check?',
      options: ['That the method is faster', 'That a method with this name really exists in the parent class', 'That the method is private', 'Nothing'],
      answer: 1,
      explain: 'It catches typos and renamed parent methods.'
    },
    {
      q: 'Can you write <code>new Shape()</code> if Shape is abstract?',
      options: ['Yes', 'No: abstract classes can only be extended', 'Only once', 'Only with any'],
      answer: 1,
      explain: 'Abstract classes are templates for subclasses.'
    },
    {
      q: 'What is polymorphism?',
      options: ['A class with many fields', 'Code written for a parent type working with every subclass, each behaving its own way', 'Having many constructors', 'Copying classes'],
      answer: 1,
      explain: 'One interface, many implementations.'
    },
    {
      q: 'Which relationship suits composition best?',
      options: ['A Circle is a Shape', 'A Car has an Engine', 'A Dog is an Animal', 'A Manager is an Employee'],
      answer: 1,
      explain: '"Has a" relationships are composition; "is a" can be inheritance.'
    }
  ],
  project: {
    id: 'in-shapes',
    title: 'Project: A drawing app\'s shapes',
    instructions: `<p>Build a small shape hierarchy for a drawing app.</p>
      <ol>
        <li><code>abstract class Shape</code> with <code>constructor(public x: number, public y: number)</code>, abstract <code>area(): number</code>, abstract <code>readonly kind: string</code>, a normal <code>moveBy(dx: number, dy: number): void</code>, and <code>toString(): string</code> returning <code>"circle at (1, 2), area 3.14"</code> (area with 2 decimals).</li>
        <li><code>Circle</code> (radius), <code>Rect</code> (width, height) and <code>Square extends Rect</code> (one side: it calls <code>super(x, y, side, side)</code> and overrides <code>kind</code> to <code>"square"</code>).</li>
        <li><code>totalArea(shapes: Shape[]): number</code> and <code>largest(shapes: Shape[]): Shape | undefined</code>.</li>
      </ol>`,
    starter: ts`abstract class Shape {
}`,
    hint: 'In Rect: readonly kind: string = "rect"; In Square: override readonly kind = "square";  (an override can narrow the type)',
    solution: ts`abstract class Shape {
  abstract readonly kind: string;
  constructor(public x: number, public y: number) {}
  abstract area(): number;
  moveBy(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }
  toString(): string {
    return this.kind + " at (" + this.x + ", " + this.y + "), area " + this.area().toFixed(2);
  }
}

class Circle extends Shape {
  readonly kind: string = "circle";
  constructor(x: number, y: number, public radius: number) { super(x, y); }
  area(): number { return Math.PI * this.radius ** 2; }
}

class Rect extends Shape {
  readonly kind: string = "rect";
  constructor(x: number, y: number, public width: number, public height: number) { super(x, y); }
  area(): number { return this.width * this.height; }
}

class Square extends Rect {
  override readonly kind = "square";
  constructor(x: number, y: number, side: number) { super(x, y, side, side); }
}

function totalArea(shapes: Shape[]): number {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

function largest(shapes: Shape[]): Shape | undefined {
  let best: Shape | undefined;
  for (const s of shapes) if (!best || s.area() > best.area()) best = s;
  return best;
}`,
    tests: ts`
// @check: Shape is abstract and Square is a Rect
// @ts-expect-error
new Shape(0, 0);
const r: Rect = new Square(0, 0, 1);
// @end
const shapes: Shape[] = [new Circle(1, 2, 1), new Rect(0, 0, 2, 3), new Square(5, 5, 3)];
test('toString', () => assertEqual(shapes.map(String), ["circle at (1, 2), area 3.14", "rect at (0, 0), area 6.00", "square at (5, 5), area 9.00"]));
test('moveBy', () => { const c = new Circle(0, 0, 1); c.moveBy(2, -1); assertEqual([c.x, c.y], [2, -1]); });
test('totalArea', () => assertEqual(Math.round(totalArea(shapes) * 100) / 100, 18.14));
test('largest', () => { assertEqual(largest(shapes)?.kind, "square"); assertEqual(largest([]), undefined); });
`,
    stretch: [
      'Add a <code>Triangle</code> and check that nothing else needs to change.',
      'Add <code>abstract perimeter(): number</code> and implement it everywhere.'
    ]
  }
});
