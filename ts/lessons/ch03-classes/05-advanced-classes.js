window.LESSONS.push({
  id: 'advanced-classes',
  title: 'Mixins and Advanced Class Patterns',
  summary: 'Go further with classes in TypeScript: constrained mixins and their types, this-based type guards, auto-accessors, definite assignment and declare fields, and abstract construct signatures.',
  sections: [
    {
      heading: 'Mixins that need something from the base',
      html: `
        <p>In the last lesson you built mixins that accept <i>any</i> class. Often a mixin needs the base class to have certain members. Constrain the constructor type: <code>Base extends Constructor&lt;{ name: string }&gt;</code> means "any class whose instances have a <code>name</code>". Inside the mixin you can then use <code>this.name</code> safely, and passing a class without <code>name</code> is an error.</p>`,
      examples: [
        {
          code: ts`type Constructor<T = {}> = new (...args: any[]) => T;

function Greets<Base extends Constructor<{ name: string }>>(B: Base) {
  return class extends B {
    greet() { return "Hello, " + this.name; }
  };
}

class Person { constructor(public name: string) {} }
class Robot { name = "R2"; serial = 42; }

const GreetingPerson = Greets(Person);
const GreetingRobot = Greets(Robot);
console.log(new GreetingPerson("Ada").greet(), new GreetingRobot().greet(), new GreetingRobot().serial);`,
          expect: 'Hello, Ada Hello, R2 42'
        },
        {
          caption: 'A class with no name property does not fit the constraint:',
          code: ts`type Constructor<T = {}> = new (...args: any[]) => T;
function Greets<Base extends Constructor<{ name: string }>>(B: Base) {
  return class extends B { greet() { return "Hello, " + this.name; } };
}
class Box { size = 3; }
const GreetingBox = Greets(Box);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Naming the type a mixin makes',
      html: `
        <p>A mixin returns an anonymous class, so how do you write the type of its instances? Use <code>InstanceType&lt;typeof X&gt;</code> on the result. You can also describe what a mixin adds with an interface and declare the function's return type as <code>Base &amp; Constructor&lt;Added&gt;</code>.</p>`,
      examples: [
        {
          code: ts`type Constructor<T = {}> = new (...args: any[]) => T;

interface Timestamped { createdAt: number; age(now: number): number }

function WithTimestamp<Base extends Constructor>(B: Base): Base & Constructor<Timestamped> {
  return class extends B {
    createdAt = 1000;
    age(now: number) { return now - this.createdAt; }
  };
}

class Doc { constructor(public title: string) {} }
const StampedDoc = WithTimestamp(Doc);
type StampedDoc = InstanceType<typeof StampedDoc>;   // Doc & Timestamped

function describe(d: StampedDoc): string {
  return d.title + " is " + d.age(1500) + "ms old";
}
console.log(describe(new StampedDoc("Plan")));`,
          expect: 'Plan is 500ms old'
        }
      ]
    },
    {
      heading: 'this-based type guards',
      html: `
        <p>A method can return <code>this is Subclass</code>. When it returns true, TypeScript narrows the object. This is handy for trees of nodes (files and folders, AST nodes) where the base class offers checks like <code>isFolder()</code>.</p>`,
      examples: [
        {
          code: ts`class FsNode {
  constructor(public name: string) {}
  isFolder(): this is Folder { return this instanceof Folder; }
}
class Folder extends FsNode {
  children: FsNode[] = [];
  add(n: FsNode): this { this.children.push(n); return this; }
}

function count(node: FsNode): number {
  if (node.isFolder()) {                       // node is Folder here
    return node.children.reduce((sum, c) => sum + count(c), 0);
  }
  return 1;
}

const root = new Folder("src").add(new FsNode("a.ts")).add(new Folder("lib").add(new FsNode("b.ts")).add(new FsNode("c.ts")));
console.log(count(root));`,
          expect: '3'
        }
      ]
    },
    {
      heading: 'Auto-accessors with accessor',
      html: `
        <p>The <code>accessor</code> keyword (from the JavaScript decorators proposal) turns a field into a hidden private value with a generated getter and setter. It reads like a normal field, but it is a real accessor, so decorators can wrap it (Chapter 7) and it does not show up as an own property.</p>`,
      examples: [
        {
          code: ts`class Thermostat {
  accessor target = 20;
}
const t = new Thermostat();
t.target = 22;
console.log(t.target, Object.keys(t));   // the value lives in a private slot`,
          expect: '22 []'
        }
      ]
    },
    {
      heading: 'Definite assignment and declare fields',
      html: `
        <p>With <code>strictPropertyInitialization</code>, every field must be set in the constructor. Two escape hatches exist, and both should be rare:</p>
        <ul>
          <li><code>value!: number</code>, the <b>definite assignment assertion</b>: "trust me, it is set before use" (for example by an <code>init()</code> method a framework calls).</li>
          <li><code>declare value: string</code>: a type-only field. No JavaScript is emitted for it, so it will not overwrite a value set by a parent class.</li>
        </ul>`,
      examples: [
        {
          code: ts`class Component {
  el!: { id: string };          // set by mount(), not the constructor
  mount(id: string) { this.el = { id }; return this; }
}
console.log(new Component().mount("app").el.id);`,
          expect: 'app'
        },
        {
          caption: 'Without the ! the field is an error, because it is never set in the constructor:',
          code: ts`class Component {
  el: { id: string };
  mount(id: string) { this.el = { id }; }
}`,
          expectError: true
        },
        {
          code: ts`class Base {
  kind: string = "base";
  constructor() { this.kind = "set by base"; }
}
class Child extends Base {
  declare kind: "set by base";      // narrows the type, emits nothing
}
console.log(new Child().kind);`,
          expect: 'set by base'
        }
      ]
    },
    {
      heading: 'Abstract construct signatures',
      html: `
        <p><code>new () =&gt; T</code> does not accept an abstract class, because you cannot call <code>new</code> on one. When you only want to <b>refer</b> to a class (to extend it in a mixin, or to check <code>instanceof</code>), use <code>abstract new () =&gt; T</code>, which accepts both.</p>`,
      examples: [
        {
          code: ts`abstract class Shape { abstract area(): number }
class Square extends Shape { constructor(public s: number) { super(); } area() { return this.s ** 2; } }
class Circle extends Shape { constructor(public r: number) { super(); } area() { return 3 * this.r ** 2; } }

function only<T>(items: unknown[], cls: abstract new (...args: any[]) => T): T[] {
  return items.filter((x): x is T => x instanceof cls);
}
const things: unknown[] = [new Square(2), "hi", new Circle(1), 7];
console.log(only(things, Shape).map((s) => s.area()));`,
          expect: '[ 4, 3 ]'
        }
      ]
    }
  ],
  mistakes: [
    'Writing a mixin for "any class" and then using members the base might not have.',
    'Trying to write the type of a mixin result by hand instead of using InstanceType.',
    'Using <code>!</code> on fields to silence errors when the value really can be missing.',
    'Using <code>new () =&gt; T</code> where an abstract class should also be accepted.'
  ],
  recap: [
    'Constrain mixins with <code>Base extends Constructor&lt;{ ... }&gt;</code>.',
    '<code>InstanceType&lt;typeof Mixed&gt;</code> names the type a mixin produces.',
    '<code>isX(): this is X</code> narrows objects in class hierarchies.',
    '<code>accessor</code> makes an auto-accessor; <code>!</code> and <code>declare</code> are escape hatches for fields.',
    '<code>abstract new (...) =&gt; T</code> refers to any class, abstract or not.'
  ],
  exercises: [
    {
      id: 'ac-mixin',
      title: 'A Disposable mixin',
      instructions: `<p>Write <code>Disposable(Base)</code>, a mixin for classes whose instances have <code>name: string</code>. It adds <code>disposed = false</code> and <code>dispose(): string</code>, which sets <code>disposed</code> and returns <code>"disposed NAME"</code>. Calling <code>dispose()</code> twice throws <code>Error("already disposed")</code>.</p>`,
      starter: ts`type Constructor<T = {}> = new (...args: any[]) => T;

function Disposable<Base extends Constructor<{ name: string }>>(B: Base) {
  return class extends B {
  };
}`,
      hint: 'disposed = false; dispose() { if (this.disposed) throw new Error("already disposed"); this.disposed = true; return "disposed " + this.name; }',
      solution: ts`type Constructor<T = {}> = new (...args: any[]) => T;

function Disposable<Base extends Constructor<{ name: string }>>(B: Base) {
  return class extends B {
    disposed = false;
    dispose(): string {
      if (this.disposed) throw new Error("already disposed");
      this.disposed = true;
      return "disposed " + this.name;
    }
  };
}`,
      tests: ts`
class Conn { constructor(public name: string, public port: number) {} }
const DConn = Disposable(Conn);
const c = new DConn("db", 5432);
test('dispose', () => assertEqual([c.disposed, c.dispose(), c.disposed, c.port], [false, "disposed db", true, 5432]));
test('twice', () => assertThrows(() => c.dispose(), "already disposed"));
// @check: classes without a name are rejected
class Nameless { id = 1 }
// @ts-expect-error
Disposable(Nameless);
// @end
`
    },
    {
      id: 'ac-guards',
      title: 'Shape guards on a base class',
      instructions: `<p>Give the base class <code>Token</code> two type-guard methods: <code>isNumber(): this is NumberToken</code> and <code>isWord(): this is WordToken</code>. Then write <code>sumNumbers(tokens: Token[]): number</code> which adds up the <code>value</code> of every number token, and <code>words(tokens: Token[]): string[]</code> which returns the <code>text</code> of every word token.</p>`,
      starter: ts`class Token {
}
class NumberToken extends Token { constructor(public value: number) { super(); } }
class WordToken extends Token { constructor(public text: string) { super(); } }

function sumNumbers(tokens: Token[]): number {
  return 0;
}
function words(tokens: Token[]): string[] {
  return [];
}`,
      hint: 'isNumber(): this is NumberToken { return this instanceof NumberToken; }. Classes are hoisted as types, and the check runs later, so using NumberToken inside Token is fine.',
      solution: ts`class Token {
  isNumber(): this is NumberToken { return this instanceof NumberToken; }
  isWord(): this is WordToken { return this instanceof WordToken; }
}
class NumberToken extends Token { constructor(public value: number) { super(); } }
class WordToken extends Token { constructor(public text: string) { super(); } }

function sumNumbers(tokens: Token[]): number {
  let total = 0;
  for (const t of tokens) if (t.isNumber()) total += t.value;
  return total;
}
function words(tokens: Token[]): string[] {
  return tokens.filter((t): t is WordToken => t.isWord()).map((t) => t.text);
}`,
      tests: ts`
const toks = [new NumberToken(2), new WordToken("plus"), new NumberToken(40), new WordToken("is")];
test('sum', () => assertEqual(sumNumbers(toks), 42));
test('words', () => assertEqual(words(toks), ["plus", "is"]));
test('guards', () => assertEqual([toks[0].isNumber(), toks[0].isWord(), toks[1].isWord()], [true, false, true]));
`
    }
  ],
  quiz: [
    { q: 'What does <code>Base extends Constructor&lt;{ name: string }&gt;</code> allow inside a mixin?', options: ['Nothing extra', 'Using this.name safely', 'Calling super.name()', 'Making name private'], answer: 1, explain: 'Every base class passed in must make instances with a name.' },
    { q: 'How do you name the instance type of a class made by a mixin?', options: ['typeof Mixed', 'InstanceType&lt;typeof Mixed&gt;', 'ReturnType&lt;Mixed&gt;', 'You cannot'], answer: 1, explain: 'InstanceType extracts what new produces.' },
    { q: 'What does <code>declare kind: string</code> in a class emit?', options: ['A field set to undefined', 'Nothing: it is type-only', 'A getter', 'An error'], answer: 1, explain: 'declare fields exist only for the type checker.' },
    { q: 'Which type accepts an abstract class?', options: ['new () =&gt; T', 'abstract new () =&gt; T', 'typeof T', 'Function'], answer: 1, explain: 'abstract new accepts abstract and concrete classes.' }
  ],
  project: {
    id: 'ac-project',
    title: 'Project: Composable game entities',
    instructions: `<p>Build entities out of mixins:</p>
      <ul>
        <li><code>class Entity { constructor(public name: string) {} }</code> (given).</li>
        <li><code>Positioned(Base)</code>: adds <code>x = 0</code>, <code>y = 0</code> and <code>moveBy(dx, dy): this</code>.</li>
        <li><code>Healthy(Base)</code>: adds <code>hp = 100</code>, <code>hit(n): this</code> (hp never below 0) and <code>alive(): boolean</code>.</li>
        <li><code>Describable(Base)</code>: only for bases whose instances have <code>name</code>, <code>x</code>, <code>y</code> and <code>hp</code>; adds <code>describe()</code> returning <code>"NAME at (X, Y) with HP hp"</code>.</li>
        <li><code>Hero = Describable(Healthy(Positioned(Entity)))</code> and <code>type Hero = InstanceType&lt;typeof Hero&gt;</code>.</li>
      </ul>`,
    starter: ts`type Constructor<T = {}> = new (...args: any[]) => T;

class Entity { constructor(public name: string) {} }
`,
    hint: 'Describable<Base extends Constructor<{ name: string; x: number; y: number; hp: number }>>(B: Base). Methods that return this let calls chain across mixins.',
    solution: ts`type Constructor<T = {}> = new (...args: any[]) => T;

class Entity { constructor(public name: string) {} }

function Positioned<Base extends Constructor>(B: Base) {
  return class extends B {
    x = 0;
    y = 0;
    moveBy(dx: number, dy: number): this { this.x += dx; this.y += dy; return this; }
  };
}

function Healthy<Base extends Constructor>(B: Base) {
  return class extends B {
    hp = 100;
    hit(n: number): this { this.hp = Math.max(0, this.hp - n); return this; }
    alive(): boolean { return this.hp > 0; }
  };
}

function Describable<Base extends Constructor<{ name: string; x: number; y: number; hp: number }>>(B: Base) {
  return class extends B {
    describe(): string { return this.name + " at (" + this.x + ", " + this.y + ") with " + this.hp + " hp"; }
  };
}

const Hero = Describable(Healthy(Positioned(Entity)));
type Hero = InstanceType<typeof Hero>;`,
    tests: ts`
const h: Hero = new Hero("Zed");
test('chain', () => assertEqual(h.moveBy(2, 3).hit(30).moveBy(1, 0).describe(), "Zed at (3, 3) with 70 hp"));
test('alive', () => { h.hit(500); assertEqual([h.hp, h.alive()], [0, false]); });
// @check: Describable needs position and health
// @ts-expect-error
Describable(Entity);
// @check: Hero has everything
typeIs<Equal<ReturnType<Hero["describe"]>, string>>();
typeIs<Equal<Hero["hp"], number>>();
// @end
`
  }
});
