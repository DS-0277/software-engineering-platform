window.LESSONS.push({
  id: 'class-features',
  title: 'Static Members, Accessors and Fluent APIs',
  summary: 'Members that belong to the class itself, getters and setters that validate, private constructors and factory methods, this-typed fluent APIs, and mixins.',
  sections: [
    {
      heading: 'static members',
      html: `
        <p>A <code>static</code> member belongs to the <b>class itself</b>, not to each object. You use it through the class name: <code>MathUtils.round2(x)</code>, <code>User.count</code>. Static members are good for constants, counters shared by all objects, and helper or factory functions.</p>`,
      examples: [
        {
          code: ts`class Ticket {
  static nextNumber = 1;                      // shared by all tickets
  static readonly PREFIX = "TK";

  readonly code: string;
  constructor(public event: string) {
    this.code = Ticket.PREFIX + "-" + Ticket.nextNumber++;
  }

  static reset(): void {
    Ticket.nextNumber = 1;
  }
}

const a = new Ticket("Concert");
const b = new Ticket("Concert");
console.log(a.code, b.code, Ticket.nextNumber);`,
          expect: 'TK-1 TK-2 3'
        }
      ]
    },
    {
      heading: 'Getters and setters',
      html: `
        <p><b>Accessors</b> look like properties from the outside but run code. A <code>get</code>ter computes a value each time it is read; a <code>set</code>ter runs when you assign, which makes it a good place for validation. A property with only a getter is read-only.</p>`,
      examples: [
        {
          code: ts`class Temperature {
  #celsius = 0;

  get celsius(): number { return this.#celsius; }
  set celsius(value: number) {
    if (value < -273.15) throw new RangeError("Below absolute zero!");
    this.#celsius = value;
  }

  get fahrenheit(): number {               // computed, read-only
    return this.#celsius * 9 / 5 + 32;
  }
}

const t = new Temperature();
t.celsius = 25;                             // runs the setter
console.log(t.celsius, t.fahrenheit);
try { t.celsius = -300; } catch (e) { console.log((e as Error).message); }`,
          expect: '25 77\nBelow absolute zero!'
        },
        {
          caption: 'A getter without a setter cannot be assigned:',
          code: ts`class Circle {
  constructor(public r: number) {}
  get area() { return Math.PI * this.r ** 2; }
}
new Circle(1).area = 5;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Private constructors and factory methods',
      html: `
        <p>Making the constructor <code>private</code> stops anyone outside the class from calling <code>new</code>. Objects can then only be made through <code>static</code> methods you control. This is useful for <b>validated creation</b> (the factory can refuse bad input) and for the <b>singleton</b> pattern (exactly one instance).</p>`,
      examples: [
        {
          code: ts`class Email {
  private constructor(public readonly address: string) {}

  static parse(text: string): Email | null {
    const t = text.trim().toLowerCase();
    return /^[^@\s]+@[^@\s]+\.[a-z]+$/.test(t) ? new Email(t) : null;
  }
}

console.log(Email.parse("  Ada@Example.COM ")?.address);
console.log(Email.parse("not an email"));
// new Email("x")   // error: the constructor is private`,
          expect: 'ada@example.com\nnull'
        }
      ],
      tip: 'Because an <code>Email</code> can only come from <code>Email.parse</code>, any function that takes an <code>Email</code> knows it holds a valid address. This "parse, don\'t validate" idea returns in Chapter 7.'
    },
    {
      heading: 'Fluent APIs with this types',
      html: `
        <p>A <b>fluent API</b> lets you chain calls: <code>query.where(...).orderBy(...).limit(10)</code>. Each method returns the object itself. Give such methods the return type <code>this</code> (not the class name): then subclasses keep their own type through the chain.</p>`,
      examples: [
        {
          code: ts`class QueryBuilder {
  protected parts: string[] = [];
  select(...cols: string[]): this { this.parts.push("SELECT " + cols.join(", ")); return this; }
  from(table: string): this { this.parts.push("FROM " + table); return this; }
  where(cond: string): this { this.parts.push("WHERE " + cond); return this; }
  build(): string { return this.parts.join(" "); }
}

class PagedQuery extends QueryBuilder {
  page(n: number, size = 10): this { this.parts.push("LIMIT " + size + " OFFSET " + n * size); return this; }
}

const sql = new PagedQuery()
  .select("id", "name")
  .from("users")          // returns this: still a PagedQuery...
  .where("active = 1")
  .page(2)                // ...so page() is still available
  .build();
console.log(sql);`,
          expect: 'SELECT id, name FROM users WHERE active = 1 LIMIT 10 OFFSET 20'
        }
      ]
    },
    {
      heading: 'Classes are values: mixins',
      html: `
        <p>Classes are ordinary values, so a function can take a class and return a <b>new class</b> that extends it. This pattern, a <b>mixin</b>, adds the same ability to many unrelated classes without a shared parent. The type <code>new (...args: any[]) =&gt; {}</code> means "any class".</p>`,
      examples: [
        {
          code: ts`type Constructor<T = {}> = new (...args: any[]) => T;

function Timestamped<Base extends Constructor>(B: Base) {
  return class extends B {
    created = "2025-01-01";
  };
}

function Tagged<Base extends Constructor>(B: Base) {
  return class extends B {
    tags: string[] = [];
    tag(t: string): this { this.tags.push(t); return this; }
  };
}

class Note { constructor(public text: string) {} }

const SuperNote = Tagged(Timestamped(Note));
const n = new SuperNote("Buy bread").tag("shopping").tag("today");
console.log(n.text, n.created, n.tags);`,
          expect: "Buy bread 2025-01-01 [ 'shopping', 'today' ]"
        }
      ]
    },
    {
      heading: 'Index signatures and static blocks',
      html: `
        <p>Two smaller features you will meet in real code:</p>
        <ul>
          <li>A class can have an <b>index signature</b> (<code>[key: string]: unknown</code>) when its instances act like dictionaries. It is rare; a <code>Map</code> field is usually better.</li>
          <li>A <code>static { ... }</code> <b>block</b> runs once when the class is defined, for setting up complicated static data.</li>
        </ul>`,
      examples: [
        {
          code: ts`class Units {
  static readonly toMeters: Record<string, number> = {};
  static {
    // runs once, when the class is created
    const table: [string, number][] = [["km", 1000], ["m", 1], ["cm", 0.01]];
    for (const [unit, factor] of table) Units.toMeters[unit] = factor;
  }
  static convert(value: number, from: string, to: string): number {
    return value * Units.toMeters[from] / Units.toMeters[to];
  }
}
console.log(Units.convert(2.5, "km", "m"), Units.convert(30, "cm", "m"));`,
          expect: '2500 0.3'
        }
      ]
    }
  ],
  mistakes: [
    'Calling a static method on an object (<code>ticket.reset()</code>). Static members are used through the class: <code>Ticket.reset()</code>.',
    'Doing slow work in a getter that is read in a loop. Getters run every time.',
    'Returning the class name instead of <code>this</code> from fluent methods, which breaks chaining in subclasses.',
    'Using mixins for everything. They are powerful but harder to read; reach for them only when several unrelated classes need the same ability.'
  ],
  recap: [
    '<code>static</code> members belong to the class, not to each object.',
    '<code>get</code>/<code>set</code> accessors run code when a property is read or written; a getter alone is read-only.',
    'A <code>private constructor</code> plus <code>static</code> factory methods controls how objects are made.',
    'Fluent methods return <code>this</code> (type <code>this</code>) so chains keep the most specific type.',
    'Mixins are functions that take a class and return an extended class.'
  ],
  exercises: [
    {
      id: 'cf-static',
      title: 'Count the instances',
      instructions: `<p>Give <code>Robot</code> a <b>private static</b> counter. Each new robot gets a serial number <code>"RB-001"</code>, <code>"RB-002"</code>… (3 digits) in a public readonly <code>serial</code> field. Add <code>static count(): number</code> that returns how many robots have been made.</p>`,
      starter: ts`class Robot {
  constructor(public name: string) {}
}`,
      hint: 'private static made = 0; in the constructor: Robot.made++; this.serial = "RB-" + String(Robot.made).padStart(3, "0");',
      solution: ts`class Robot {
  private static made = 0;
  readonly serial: string;

  constructor(public name: string) {
    Robot.made++;
    this.serial = "RB-" + String(Robot.made).padStart(3, "0");
  }

  static count(): number {
    return Robot.made;
  }
}`,
      tests: ts`
// @check: the counter is private and static
// @ts-expect-error
Robot.made;
// @end
test('serials and count', () => {
  const before = Robot.count();
  const a = new Robot("A"), b = new Robot("B");
  assertEqual(Robot.count(), before + 2);
  assertEqual(b.serial, "RB-" + String(before + 2).padStart(3, "0"));
  assertEqual(a.serial.length, 6);
});
`
    },
    {
      id: 'cf-accessor',
      title: 'Validate with a setter',
      instructions: `<p>Write <code>class Volume</code> with a private <code>#level</code> starting at 50. A <code>level</code> getter returns it; the <code>level</code> setter <b>clamps</b> values to 0–100 (so 120 becomes 100 and -5 becomes 0) and rounds to a whole number. Add a read-only getter <code>muted</code> that is <code>true</code> when the level is 0.</p>`,
      starter: ts`class Volume {
  level = 50;
}`,
      hint: 'set level(v: number) { this.#level = Math.round(Math.min(100, Math.max(0, v))); }',
      solution: ts`class Volume {
  #level = 50;
  get level(): number { return this.#level; }
  set level(v: number) { this.#level = Math.round(Math.min(100, Math.max(0, v))); }
  get muted(): boolean { return this.#level === 0; }
}`,
      tests: ts`
// @check: muted is read-only
// @ts-expect-error
() => { new Volume().muted = true; };
// @end
test('starts at 50', () => assertEqual(new Volume().level, 50));
test('clamps and rounds', () => { const v = new Volume(); v.level = 120; assertEqual(v.level, 100); v.level = -5; assertEqual(v.level, 0); v.level = 33.6; assertEqual(v.level, 34); });
test('muted', () => { const v = new Volume(); assertEqual(v.muted, false); v.level = 0; assertEqual(v.muted, true); });
`
    },
    {
      id: 'cf-fluent',
      title: 'A fluent string builder',
      instructions: `<p>Write <code>class TextBuilder</code> with methods <code>add(text: string)</code>, <code>space()</code>, <code>line()</code> (adds a newline) and <code>upper()</code> (upper-cases everything so far), all returning <code>this</code>, and <code>toString()</code> returning the text.</p>`,
      starter: ts`class TextBuilder {
}`,
      hint: 'Keep a private text = "". Each method changes it and ends with return this;',
      solution: ts`class TextBuilder {
  private text = "";
  add(t: string): this { this.text += t; return this; }
  space(): this { this.text += " "; return this; }
  line(): this { this.text += "\n"; return this; }
  upper(): this { this.text = this.text.toUpperCase(); return this; }
  toString(): string { return this.text; }
}`,
      tests: ts`
// @check: methods return this
typeIs<Equal<ReturnType<TextBuilder["add"]>, TextBuilder>>();
// @end
test('builds text', () => assertEqual(new TextBuilder().add("hello").space().add("world").upper().line().add("bye").toString(), "HELLO WORLD\nbye"));
`
    }
  ],
  quiz: [
    {
      q: 'How do you call a static method <code>create</code> on class <code>User</code>?',
      options: ['<code>new User().create()</code>', '<code>User.create()</code>', '<code>this.create()</code> anywhere', '<code>static.create()</code>'],
      answer: 1,
      explain: 'Static members live on the class itself.'
    },
    {
      q: 'What does a class with only a <code>get total()</code> (no setter) allow?',
      options: ['Reading and writing total', 'Reading total only', 'Writing only', 'Nothing'],
      answer: 1,
      explain: 'A getter without a setter makes a read-only property.'
    },
    {
      q: 'Why make a constructor private?',
      options: ['To make the class faster', 'So objects can only be created through the class\'s own static methods', 'To hide the class', 'It is not allowed'],
      answer: 1,
      explain: 'Factories can validate input or enforce a single instance.'
    },
    {
      q: 'Why should fluent methods return the type <code>this</code>?',
      options: ['It is shorter', 'So that in subclasses the chain keeps the subclass type', 'It is required', 'So they return void'],
      answer: 1,
      explain: 'this is the type of whatever object the method was called on.'
    },
    {
      q: 'What is a mixin?',
      options: ['A CSS feature', 'A function that takes a class and returns a new class extending it', 'A private field', 'An enum'],
      answer: 1,
      explain: 'Mixins add reusable abilities to classes.'
    }
  ],
  project: {
    id: 'cf-money',
    title: 'Project: A Money class',
    instructions: `<p>Floating-point maths is bad with money (0.1 + 0.2!). Build an immutable <code>Money</code> class that stores whole <b>cents</b>.</p>
      <ol>
        <li><code>private constructor(readonly cents: number, readonly currency: "EUR" | "USD" | "GBP")</code></li>
        <li><code>static of(amount: number, currency)</code>: from a decimal amount (<code>Money.of(12.34, "EUR")</code> → 1234 cents; round to the nearest cent). <code>static zero(currency)</code>.</li>
        <li><code>plus(other: Money): Money</code> and <code>minus(other: Money): Money</code> return new Money objects; mixing currencies throws <code>Error("Currency mismatch: EUR vs USD")</code>.</li>
        <li><code>times(factor: number): Money</code> (rounds to the nearest cent).</li>
        <li><code>get amount(): number</code>: the decimal amount (1234 → 12.34).</li>
        <li><code>toString()</code>: <code>"12.34 EUR"</code> (always 2 decimals).</li>
        <li><code>static sum(items: Money[], currency): Money</code>.</li>
      </ol>`,
    starter: ts`type Currency = "EUR" | "USD" | "GBP";

class Money {
}`,
    hint: 'static of(amount: number, currency: Currency): Money { return new Money(Math.round(amount * 100), currency); }  — inside the class you may call the private constructor.',
    solution: ts`type Currency = "EUR" | "USD" | "GBP";

class Money {
  private constructor(readonly cents: number, readonly currency: Currency) {}

  static of(amount: number, currency: Currency): Money {
    return new Money(Math.round(amount * 100), currency);
  }
  static zero(currency: Currency): Money {
    return new Money(0, currency);
  }
  static sum(items: Money[], currency: Currency): Money {
    return items.reduce((acc, m) => acc.plus(m), Money.zero(currency));
  }

  private check(other: Money): void {
    if (other.currency !== this.currency) throw new Error("Currency mismatch: " + this.currency + " vs " + other.currency);
  }
  plus(other: Money): Money {
    this.check(other);
    return new Money(this.cents + other.cents, this.currency);
  }
  minus(other: Money): Money {
    this.check(other);
    return new Money(this.cents - other.cents, this.currency);
  }
  times(factor: number): Money {
    return new Money(Math.round(this.cents * factor), this.currency);
  }
  get amount(): number {
    return this.cents / 100;
  }
  toString(): string {
    return this.amount.toFixed(2) + " " + this.currency;
  }
}`,
    tests: ts`
// @check: the constructor is private and cents is readonly
// @ts-expect-error
new Money(1, "EUR");
// @ts-expect-error
() => { Money.zero("EUR").cents = 5; };
// @end
test('of and toString', () => { assertEqual(Money.of(12.34, "EUR").cents, 1234); assertEqual(String(Money.of(5, "USD")), "5.00 USD"); });
test('0.1 + 0.2 is exactly 0.30', () => assertEqual(String(Money.of(0.1, "EUR").plus(Money.of(0.2, "EUR"))), "0.30 EUR"));
test('minus and times', () => { assertEqual(Money.of(10, "GBP").minus(Money.of(2.5, "GBP")).amount, 7.5); assertEqual(Money.of(19.99, "EUR").times(3).toString(), "59.97 EUR"); });
test('currency mismatch', () => assertThrows(() => Money.of(1, "EUR").plus(Money.of(1, "USD")), "Currency mismatch: EUR vs USD"));
test('sum', () => assertEqual(Money.sum([Money.of(1.1, "EUR"), Money.of(2.2, "EUR"), Money.of(3.3, "EUR")], "EUR").toString(), "6.60 EUR"));
test('immutable', () => { const a = Money.of(1, "EUR"); a.plus(Money.of(1, "EUR")); assertEqual(a.cents, 100); });
`,
    stretch: [
      'Add <code>split(parts: number): Money[]</code> that shares the cents fairly (the first parts get the leftover cents).',
      'Add <code>compare(other)</code> returning -1, 0 or 1, and use it to sort prices.'
    ]
  }
});
