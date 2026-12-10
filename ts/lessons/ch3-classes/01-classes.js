window.LESSONS.push({
  id: 'classes',
  title: 'Classes with Types',
  summary: 'Typed fields and constructors, access modifiers (public, private, protected), readonly, parameter properties, and the difference between private and JavaScript\'s #private.',
  sections: [
    {
      heading: 'Fields and constructors',
      html: `
        <p>A <b>class</b> is a blueprint for making objects. In TypeScript you <b>declare</b> each field with its type at the top of the class, then set it in the <code>constructor</code> (the function that runs when you write <code>new</code>).</p>
        <p>With strict mode on, TypeScript checks that every field gets a value: either a default where it is declared, or an assignment in the constructor. This is called <b>strict property initialization</b>.</p>`,
      examples: [
        {
          code: ts`class BankAccount {
  owner: string;
  balance: number = 0;          // a default value

  constructor(owner: string) {
    this.owner = owner;
  }

  deposit(amount: number): void {
    this.balance += amount;
  }
}

const acc = new BankAccount("Rosa");
acc.deposit(50);
console.log(acc.owner, acc.balance);`,
          expect: 'Rosa 50'
        },
        {
          caption: 'A field that never gets a value is an error:',
          code: ts`class Timer {
  seconds: number;
  label: string;
  constructor(seconds: number) {
    this.seconds = seconds;
  }
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'A class is also a type',
      html: `
        <p>Writing <code>class BankAccount</code> creates two things: a <b>value</b> (the constructor function you call with <code>new</code>) and a <b>type</b> with the same name (the shape of the objects it makes). You can use <code>BankAccount</code> as a type annotation anywhere.</p>
        <p>Because TypeScript is structural, any object with the same shape fits that type, even one not made with <code>new</code>, unless the class has private members (see below).</p>`,
      examples: [
        {
          code: ts`class Point {
  x: number;
  y: number;
  constructor(x: number, y: number) { this.x = x; this.y = y; }
}

function show(p: Point): string {
  return "(" + p.x + ", " + p.y + ")";
}

console.log(show(new Point(1, 2)));
console.log(show({ x: 5, y: 6 }));   // same shape: also fine`,
          expect: '(1, 2)\n(5, 6)'
        }
      ]
    },
    {
      heading: 'public, private and protected',
      html: `
        <p><b>Access modifiers</b> control who can use a member:</p>
        <ul>
          <li><code>public</code> (the default): anyone.</li>
          <li><code>private</code>: only code inside this class.</li>
          <li><code>protected</code>: this class and classes that extend it (next lesson).</li>
        </ul>
        <p>They let a class keep its internal details to itself, so the rest of the program can only use the safe methods you offer. This idea is called <b>encapsulation</b>.</p>`,
      examples: [
        {
          code: ts`class Counter {
  private count = 0;

  increment(): number {
    this.count++;
    return this.count;
  }
  get value(): number {
    return this.count;
  }
}

const c = new Counter();
c.increment();
c.increment();
console.log(c.value);
c.count = 100;        // error: count is private`,
          expectError: true
        }
      ]
    },
    {
      heading: 'private versus #private',
      html: `
        <p>TypeScript's <code>private</code> is checked at compile time only: in the JavaScript that runs, the field is a normal property anyone could read. JavaScript itself has truly private fields, written with a <code>#</code>: <code>#count</code>. They are enforced at run time, even from plain JavaScript code.</p>
        <p>Both are fine. <code>#private</code> is the stronger guarantee and is common in modern code; <code>private</code> is shorter and familiar from other languages.</p>`,
      examples: [
        {
          code: ts`class Secret {
  private soft = "visible at run time";
  #hard = "really hidden";

  reveal(): string {
    return this.#hard;
  }
}

const s = new Secret();
console.log(Object.keys(s));          // only 'soft' shows up
console.log((s as any).soft);         // escapes the checker: works at run time
console.log(s.reveal());`,
          expect: "[ 'soft' ]\nvisible at run time\nreally hidden"
        }
      ]
    },
    {
      heading: 'readonly fields',
      html: `
        <p>A <code>readonly</code> field can be set where it is declared or in the constructor, and never again. Perfect for ids and settings that define an object.</p>`,
      examples: [
        {
          code: ts`class Order {
  readonly id: string;
  readonly createdAt = "2025-03-01";
  items: string[] = [];

  constructor(id: string) {
    this.id = id;           // allowed: inside the constructor
  }
}

const o = new Order("A-1");
o.items.push("book");       // the array itself can still change
console.log(o.id, o.items);
o.id = "B-2";               // error: readonly`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Parameter properties: a shortcut',
      html: `
        <p>Declaring a field, taking a parameter, and copying one into the other is so common that TypeScript has a shortcut: put an access modifier (or <code>readonly</code>) in front of a constructor parameter, and it becomes a field automatically.</p>
        <pre>class User {
  constructor(public name: string, private readonly id: number) {}
}</pre>
        <p>is the same as declaring <code>name</code> and <code>id</code> as fields and assigning them. It is popular in frameworks like Angular and NestJS. Note: like enums, parameter properties generate code, so they are not allowed with <code>erasableSyntaxOnly</code>.</p>`,
      examples: [
        {
          code: ts`class Product {
  constructor(
    public readonly sku: string,
    public name: string,
    private price: number
  ) {}

  priceWithTax(rate: number): number {
    return Math.round(this.price * (1 + rate) * 100) / 100;
  }
}

const p = new Product("X1", "Lamp", 20);
console.log(p.sku, p.name, p.priceWithTax(0.2));`,
          expect: 'X1 Lamp 24'
        }
      ]
    },
    {
      heading: 'this in methods and arrow fields',
      html: `
        <p>Inside a method, <code>this</code> is the object, <b>if</b> the method is called on the object (<code>c.increment()</code>). If you pull the method out and call it on its own (for example as a callback), <code>this</code> is lost. A field holding an arrow function keeps <code>this</code> forever, at the cost of one function per object.</p>`,
      examples: [
        {
          code: ts`class Clicker {
  clicks = 0;
  handle = () => {           // arrow function field: this is always the Clicker
    this.clicks++;
    return this.clicks;
  };
}

const k = new Clicker();
const callback = k.handle;   // detached from k
callback();
callback();
console.log(k.clicks);`,
          expect: '2'
        }
      ]
    }
  ],
  mistakes: [
    'Declaring a field but never giving it a value (strict property initialization error). Give it a default or set it in the constructor.',
    'Thinking <code>private</code> hides data at run time. Use <code>#field</code> for real privacy.',
    'Passing <code>obj.method</code> as a callback and losing <code>this</code>. Use an arrow function field or <code>() =&gt; obj.method()</code>.',
    'Writing both a field declaration and a parameter property for the same name.'
  ],
  recap: [
    'Declare fields with types; initialise them with a default or in the constructor.',
    'A class creates a value (the constructor) and a type (the instance shape).',
    '<code>public</code>, <code>private</code>, <code>protected</code> control access at compile time; <code>#field</code> is private at run time too.',
    '<code>readonly</code> fields can only be set at creation.',
    'Parameter properties (<code>constructor(private x: number)</code>) declare and assign in one go.'
  ],
  exercises: [
    {
      id: 'cl-rect',
      title: 'A Rectangle class',
      instructions: `<p>Write a class <code>Rectangle</code> with <code>width</code> and <code>height</code> number fields set by the constructor, and methods <code>area(): number</code> and <code>scale(factor: number): Rectangle</code> (returns a <b>new</b>, scaled rectangle).</p>`,
      starter: ts`class Rectangle {
}`,
      hint: 'constructor(width: number, height: number) { this.width = width; this.height = height; } — or use parameter properties.',
      solution: ts`class Rectangle {
  constructor(public width: number, public height: number) {}

  area(): number {
    return this.width * this.height;
  }

  scale(factor: number): Rectangle {
    return new Rectangle(this.width * factor, this.height * factor);
  }
}`,
      tests: ts`
const r = new Rectangle(3, 4);
test('area', () => assertEqual(r.area(), 12));
test('scale makes a new rectangle', () => { const big = r.scale(2); assertEqual([big.width, big.height, big.area()], [6, 8, 48]); assertEqual(r.width, 3); });
`
    },
    {
      id: 'cl-private',
      title: 'Protect the balance',
      instructions: `<p>Make <code>balance</code> <b>private</b> so it can only change through <code>deposit</code> and <code>withdraw</code>. Add a <code>getBalance(): number</code> method. <code>withdraw</code> must throw <code>Error("Insufficient funds")</code> when there is not enough money, and both methods throw <code>Error("Amount must be positive")</code> for amounts of 0 or less.</p>`,
      starter: ts`class Wallet {
  balance = 0;

  deposit(amount: number) {
    this.balance += amount;
  }

  withdraw(amount: number) {
    this.balance -= amount;
  }
}`,
      hint: 'private balance = 0; and at the start of each method: if (amount <= 0) throw new Error("Amount must be positive");',
      solution: ts`class Wallet {
  private balance = 0;

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.balance += amount;
  }

  withdraw(amount: number): void {
    if (amount <= 0) throw new Error("Amount must be positive");
    if (amount > this.balance) throw new Error("Insufficient funds");
    this.balance -= amount;
  }

  getBalance(): number {
    return this.balance;
  }
}`,
      tests: ts`
// @check: balance is private
// @ts-expect-error
new Wallet().balance;
// @end
test('deposit and withdraw', () => { const w = new Wallet(); w.deposit(30); w.withdraw(10); assertEqual(w.getBalance(), 20); });
test('insufficient funds', () => { const w = new Wallet(); w.deposit(5); assertThrows(() => w.withdraw(6), "Insufficient funds"); assertEqual(w.getBalance(), 5); });
test('positive amounts only', () => { const w = new Wallet(); assertThrows(() => w.deposit(0), "Amount must be positive"); assertThrows(() => w.withdraw(-1), "Amount must be positive"); });
`
    },
    {
      id: 'cl-param-props',
      title: 'Use parameter properties',
      instructions: `<p>Shorten this class with parameter properties: <code>title</code> public, <code>isbn</code> public readonly, <code>copies</code> private. Keep the <code>available()</code> method.</p>`,
      starter: ts`class Book {
  title: string;
  isbn: string;
  copies: number;

  constructor(title: string, isbn: string, copies: number) {
    this.title = title;
    this.isbn = isbn;
    this.copies = copies;
  }

  available(): boolean {
    return this.copies > 0;
  }
}`,
      hint: 'constructor(public title: string, public readonly isbn: string, private copies: number) {}',
      solution: ts`class Book {
  constructor(public title: string, public readonly isbn: string, private copies: number) {}

  available(): boolean {
    return this.copies > 0;
  }
}`,
      tests: ts`
// @check: isbn is readonly and copies is private
// @ts-expect-error
() => { new Book("a", "b", 1).isbn = "x"; };
// @ts-expect-error
new Book("a", "b", 1).copies;
// @end
test('works', () => { const b = new Book("Dune", "978", 2); assertEqual([b.title, b.isbn, b.available()], ["Dune", "978", true]); assertEqual(new Book("x", "y", 0).available(), false); });
`
    }
  ],
  quiz: [
    {
      q: 'In strict mode, what happens if a class field is declared but never given a value?',
      options: ['It is undefined, no error', 'A compile error: it has no initializer and is not set in the constructor', 'It becomes 0', 'It becomes any'],
      answer: 1,
      explain: 'Strict property initialization makes sure every field gets a value.'
    },
    {
      q: 'Who can access a <code>protected</code> member?',
      options: ['Anyone', 'Only the class itself', 'The class and its subclasses', 'Only static methods'],
      answer: 2,
      explain: 'protected = this class plus classes that extend it.'
    },
    {
      q: 'What is the difference between <code>private x</code> and <code>#x</code>?',
      options: ['None', 'private is checked by TypeScript only; #x is private at run time too', '#x is a comment', 'private is faster'],
      answer: 1,
      explain: '#fields are a JavaScript feature enforced by the engine.'
    },
    {
      q: 'What does <code>constructor(private name: string) {}</code> do?',
      options: ['Nothing', 'Declares a private field name and assigns the argument to it', 'Makes the constructor private', 'Is an error'],
      answer: 1,
      explain: 'That is a parameter property.'
    },
    {
      q: 'What two things does <code>class Dog {}</code> create?',
      options: ['A variable and a function', 'A value (the constructor) and a type (the instance shape)', 'Two types', 'An interface and an enum'],
      answer: 1,
      explain: 'You can call new Dog() and also write : Dog as a type.'
    }
  ],
  project: {
    id: 'cl-playlist',
    title: 'Project: A music playlist',
    instructions: `<p>Build a <code>Playlist</code> class.</p>
      <ol>
        <li><code>type Song = { title: string; seconds: number }</code></li>
        <li><code>class Playlist</code> with a public readonly <code>name</code> (from the constructor), a <b>private</b> array of songs, and a <b>private</b> <code>current</code> index starting at 0.</li>
        <li><code>add(song: Song): this</code> adds a song and returns <code>this</code>, so calls can be chained: <code>list.add(a).add(b)</code>.</li>
        <li><code>next(): Song | undefined</code> moves to the next song and returns it; after the last song it wraps around to the first. Returns <code>undefined</code> when the list is empty.</li>
        <li><code>nowPlaying(): Song | undefined</code></li>
        <li><code>totalTime(): string</code> in <code>"m:ss"</code> form, e.g. 245 seconds → <code>"4:05"</code>.</li>
        <li><code>get length(): number</code> (a getter) gives the number of songs.</li>
      </ol>`,
    starter: ts`type Song = { title: string; seconds: number };

class Playlist {
}`,
    hint: 'For m:ss: const m = Math.floor(total / 60); const s = total % 60; return m + ":" + String(s).padStart(2, "0");',
    solution: ts`type Song = { title: string; seconds: number };

class Playlist {
  private songs: Song[] = [];
  private current = 0;

  constructor(public readonly name: string) {}

  add(song: Song): this {
    this.songs.push(song);
    return this;
  }

  nowPlaying(): Song | undefined {
    return this.songs[this.current];
  }

  next(): Song | undefined {
    if (this.songs.length === 0) return undefined;
    this.current = (this.current + 1) % this.songs.length;
    return this.songs[this.current];
  }

  totalTime(): string {
    const total = this.songs.reduce((sum, s) => sum + s.seconds, 0);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  get length(): number {
    return this.songs.length;
  }
}`,
    tests: ts`
// @check: songs and current are private, name is readonly
// @ts-expect-error
new Playlist("x").songs;
// @ts-expect-error
new Playlist("x").current;
// @ts-expect-error
() => { new Playlist("x").name = "y"; };
// @end
const list = new Playlist("Road trip").add({ title: "A", seconds: 100 }).add({ title: "B", seconds: 145 });
test('chaining and length', () => { assertEqual(list.length, 2); assertEqual(list.name, "Road trip"); });
test('nowPlaying and next wrap around', () => {
  const l = new Playlist("x").add({ title: "A", seconds: 1 }).add({ title: "B", seconds: 1 });
  assertEqual(l.nowPlaying()?.title, "A");
  assertEqual(l.next()?.title, "B");
  assertEqual(l.next()?.title, "A");
});
test('empty list', () => { const e = new Playlist("e"); assertEqual(e.next(), undefined); assertEqual(e.nowPlaying(), undefined); assertEqual(e.totalTime(), "0:00"); });
test('totalTime', () => assertEqual(list.totalTime(), "4:05"));
`,
    stretch: [
      'Add <code>shuffle()</code> that returns a new Playlist with the songs in random order.',
      'Add <code>remove(title: string): boolean</code>.'
    ]
  }
});
