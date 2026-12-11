window.LESSONS.push({
  id: 'structural-typing',
  title: 'Structural Typing in Depth',
  summary: 'How TypeScript decides whether one type can be used as another: compatibility by shape, extra properties and freshness, optional properties, function compatibility (parameters and return types), classes and private members, and the surprising {} type.',
  sections: [
    {
      heading: 'Assignability is about shape',
      html: `
        <p>Languages like Java and C# use <b>nominal</b> typing: a value is a <code>Point</code> only if it was declared as one. TypeScript uses <b>structural</b> typing: a value fits a type if it has <b>every property the type needs</b>, with compatible types. Names do not matter. Two unrelated interfaces with the same shape are interchangeable, and an object with more properties than needed fits too.</p>
        <p>Think of a type as a <b>set of values</b>. <code>{ x: number }</code> is the set of all values with a numeric <code>x</code>; <code>{ x: number; y: number }</code> is a smaller set inside it (more requirements, fewer values). Assigning is allowed when the source set fits inside the target set.</p>`,
      examples: [
        {
          code: ts`interface Point2D { x: number; y: number }
interface Vector { x: number; y: number }          // same shape, different name
interface Point3D { x: number; y: number; z: number }

function length(v: Vector) { return Math.hypot(v.x, v.y); }

const p: Point2D = { x: 3, y: 4 };
const q: Point3D = { x: 3, y: 4, z: 12 };
console.log(length(p), length(q));               // both fit: they have x and y`,
          expect: '5 5'
        },
        {
          caption: 'Missing a required property is the one thing that never fits:',
          code: ts`interface Point3D { x: number; y: number; z: number }
const flat = { x: 1, y: 2 };
const p: Point3D = flat;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Freshness: when extra properties are errors',
      html: `
        <p>If extra properties are fine, why does <code>const p: Point2D = { x: 1, y: 2, z: 3 }</code> fail? Because an object literal written <b>directly</b> where a type is expected is "fresh", and TypeScript applies an <b>excess property check</b> to it: an extra property there is almost always a typo (<code>colour</code> for <code>color</code>). Once the object is stored in a variable first, it is no longer fresh and only the shape rule applies.</p>`,
      examples: [
        {
          code: ts`interface Options { color?: string; size?: number }
function draw(o: Options) { return o.color ?? "black"; }

const opts = { colour: "red", size: 2 };   // stored first: not fresh
console.log(draw(opts));                     // allowed, and the typo goes unnoticed!`,
          expect: 'black'
        },
        {
          caption: 'Written inline, the typo is caught:',
          code: ts`interface Options { color?: string; size?: number }
function draw(o: Options) { return o.color ?? "black"; }
draw({ colour: "red", size: 2 });`,
          expectError: true
        }
      ],
      tip: 'An all-optional type like Options is a "weak type". TypeScript also rejects a value that shares no properties with a weak type at all, even when it is not fresh.'
    },
    {
      heading: 'Functions: fewer parameters is fine',
      html: `
        <p>For function types, the rules look backwards at first:</p>
        <ul>
          <li>A function with <b>fewer</b> parameters can be used where more are offered. That is why <code>[1, 2].forEach((n) =&gt; ...)</code> works although <code>forEach</code> passes three arguments: ignoring extra arguments is safe.</li>
          <li>The <b>return</b> type must fit the expected return type (a more specific return is fine).</li>
          <li>Each <b>parameter</b> type must accept what the caller will pass: a function that handles <code>string | number</code> can stand in for one that only gets <code>string</code>, but not the other way round. (The Variance lesson explains why.)</li>
        </ul>`,
      examples: [
        {
          code: ts`type Callback = (value: string, index: number) => void;

const short: Callback = (v) => console.log("got", v);            // fewer params: fine
const wide: Callback = (v: string | number) => console.log(typeof v); // accepts more: fine

short("a", 0);
wide("b", 1);

type MakeAnimal = () => { name: string };
const makeDog: MakeAnimal = () => ({ name: "Rex", barks: true });  // returns more: fine
console.log(makeDog().name);`,
          expect: 'got a\nstring\nRex'
        },
        {
          caption: 'A function that needs a narrower parameter cannot stand in:',
          code: ts`type Callback = (value: string | number) => void;
const onlyStrings = (v: string) => console.log(v.toUpperCase());
const cb: Callback = onlyStrings;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Classes are structural too, until private',
      html: `
        <p>A class is also just a shape: a plain object with the right properties can be passed where a class instance is expected, and two classes with the same members are interchangeable. The exception is <code>private</code> and <code>protected</code> members (and <code>#private</code> fields): a class with one is only compatible with itself and its subclasses. That gives you nominal behaviour when you need it.</p>`,
      examples: [
        {
          code: ts`class Cat { constructor(public name: string) {} }
class Robot { constructor(public name: string) {} }

function greet(c: Cat) { return "Hello " + c.name; }
console.log(greet(new Robot("R2")), greet({ name: "Plain object" }));`,
          expect: 'Hello R2 Hello Plain object'
        },
        {
          caption: 'A private member makes the class nominal:',
          code: ts`class UserId { private brand = 0; constructor(public value: string) {} }
class OrderId { private brand = 0; constructor(public value: string) {} }

function loadUser(id: UserId) { return id.value; }
loadUser(new OrderId("o-1"));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'The surprising {} and object',
      html: `
        <p>Because of structural typing, the empty type <code>{}</code> means "anything with no required properties", which is <b>every value except <code>null</code> and <code>undefined</code></b>, including numbers and strings. Use <code>object</code> for "any non-primitive", <code>Record&lt;string, unknown&gt;</code> for "an object with any keys", and <code>unknown</code> for "truly anything".</p>`,
      examples: [
        {
          code: ts`const a: {} = 42;
const b: {} = "text";
const c: object = { any: "object" };
const d: Record<string, unknown> = { x: 1, y: "two" };
console.log(a, b, c, d);`,
          expect: "42 text { any: 'object' } { x: 1, y: 'two' }"
        },
        {
          code: ts`const e: object = 42;`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Expecting two interfaces with different names but the same shape to be incompatible.',
    'Thinking extra properties are always errors: only fresh object literals get the excess property check.',
    'Being surprised that a callback with fewer parameters is accepted.',
    'Using <code>{}</code> to mean "an object": it also accepts strings and numbers. Use <code>object</code> or <code>Record&lt;string, unknown&gt;</code>.',
    'Relying on class names to keep two classes apart. Add a private member (or a brand) if they must not mix.'
  ],
  recap: [
    'A value fits a type if it has every required property with a compatible type.',
    'More properties fit, except in fresh object literals (excess property checks).',
    'Functions: fewer parameters fit; returns must fit; parameters must accept what is passed.',
    'Classes are compared by shape; private members make them nominal.',
    '<code>{}</code> is every value except null and undefined.'
  ],
  exercises: [
    {
      id: 'st-predict',
      title: 'Which assignments compile?',
      instructions: `<p>Set each entry of <code>answers</code> to <code>true</code> if that numbered line would compile, or <code>false</code> if it is a type error. The lines are only in a comment: the checks ask the real compiler.</p>
        <pre>interface Named { name: string }
const withAge = { name: "Ada", age: 36 };
1: const a: Named = withAge;
2: const b: Named = { name: "Ada", age: 36 };
3: const c: (x: string) =&gt; void = () =&gt; {};
4: const d: () =&gt; void = (x: string) =&gt; {};
5: const e: {} = 0;</pre>`,
      starter: ts`const answers: [boolean, boolean, boolean, boolean, boolean] = [false, false, false, false, false];`,
      hint: '1: not fresh, so extra age is fine. 2: fresh literal with an extra property. 3: fewer parameters is fine. 4: the function needs an argument nobody will pass. 5: {} accepts 0.',
      solution: ts`const answers: [boolean, boolean, boolean, boolean, boolean] = [true, false, true, false, true];`,
      tests: ts`
test('all five', () => assertEqual(answers, [true, false, true, false, true]));
`
    },
    {
      id: 'st-brand',
      title: 'Keep two ids apart',
      instructions: `<p><code>UserId</code> and <code>ProductId</code> are both plain strings, so TypeScript happily lets you pass a product id to <code>loadUser</code>. Make them incompatible by turning them into <b>branded</b> types: <code>type UserId = string &amp; { readonly __brand: "UserId" }</code> (and the same for products). Write <code>userId(s)</code> and <code>productId(s)</code> that make them (with a cast), and make <code>loadUser</code> return <code>"user " + id</code>.</p>`,
      starter: ts`type UserId = string;
type ProductId = string;

function userId(s: string): UserId { return s; }
function productId(s: string): ProductId { return s; }

function loadUser(id: UserId): string {
  return "";
}`,
      hint: 'function userId(s: string): UserId { return s as UserId; }',
      solution: ts`type UserId = string & { readonly __brand: "UserId" };
type ProductId = string & { readonly __brand: "ProductId" };

function userId(s: string): UserId { return s as UserId; }
function productId(s: string): ProductId { return s as ProductId; }

function loadUser(id: UserId): string {
  return "user " + id;
}`,
      tests: ts`
test('works with a user id', () => assertEqual(loadUser(userId("u1")), "user u1"));
// @check: a product id is rejected
// @ts-expect-error
() => { loadUser(productId("p1")); };
// @check: a plain string is rejected
// @ts-expect-error
() => { loadUser("u1"); };
// @end
`
    }
  ],
  quiz: [
    { q: 'Interfaces A and B have the same properties but different names. Can an A be used as a B?', options: ['No, names must match', 'Yes, TypeScript compares shapes', 'Only with a cast', 'Only for classes'], answer: 1, explain: 'Structural typing ignores names.' },
    { q: 'When does an extra property cause an error?', options: ['Always', 'Never', 'When a fresh object literal is written directly where the type is expected', 'Only in classes'], answer: 2, explain: 'Excess property checks only apply to fresh literals.' },
    { q: 'Why does <code>arr.forEach((x) =&gt; ...)</code> compile although forEach passes 3 arguments?', options: ['forEach is untyped', 'A function with fewer parameters can stand in for one with more', 'It is a special case', 'Because of any'], answer: 1, explain: 'Ignoring extra arguments is always safe.' },
    { q: 'Which value can NOT be assigned to type <code>{}</code>?', options: ['0', '""', '[]', 'null'], answer: 3, explain: '{} is every value except null and undefined.' },
    { q: 'How do you make two classes with the same members incompatible?', options: ['Give them different names', 'Add a private member', 'Use interface', 'You cannot'], answer: 1, explain: 'Private and protected members make class compatibility nominal.' }
  ],
  project: {
    id: 'st-project',
    title: 'Project: Plug-in shapes',
    instructions: `<p>A drawing program accepts any object that has the right shape, without a common base class. Write:</p>
      <ul>
        <li><code>interface Drawable { id: string; area(): number; draw(scale?: number): string }</code></li>
        <li><code>class Square</code> (constructor <code>(id, side)</code>) and <code>class Circle</code> (<code>(id, radius)</code>) that do <b>not</b> use <code>implements</code>, but still fit <code>Drawable</code>. <code>draw(scale = 1)</code> returns <code>"square ID side=S"</code> / <code>"circle ID r=R"</code> with the size multiplied by the scale.</li>
        <li><code>totalArea(shapes: Drawable[])</code>: the sum of areas, rounded to 2 decimals.</li>
        <li><code>render(shapes: Drawable[], scale?: number)</code>: the <code>draw</code> results joined with <code>"\\n"</code>.</li>
        <li>A plain object literal <code>label</code> (not a class) with <code>id: "label"</code>, an area of 0 and <code>draw()</code> returning <code>"label"</code>, that can go in the same array.</li>
      </ul>`,
    starter: ts`interface Drawable {
  id: string;
  area(): number;
  draw(scale?: number): string;
}

function totalArea(shapes: Drawable[]): number {
  return 0;
}

function render(shapes: Drawable[], scale?: number): string {
  return "";
}`,
    hint: 'class Square { constructor(public id: string, public side: number) {} area() { return this.side ** 2; } draw(scale = 1) { return "square " + this.id + " side=" + this.side * scale; } }',
    solution: ts`interface Drawable {
  id: string;
  area(): number;
  draw(scale?: number): string;
}

class Square {
  constructor(public id: string, public side: number) {}
  area() { return this.side ** 2; }
  draw(scale = 1) { return "square " + this.id + " side=" + this.side * scale; }
}

class Circle {
  constructor(public id: string, public radius: number) {}
  area() { return Math.PI * this.radius ** 2; }
  draw(scale = 1) { return "circle " + this.id + " r=" + this.radius * scale; }
}

const label = { id: "label", area: () => 0, draw: () => "label" };

function totalArea(shapes: Drawable[]): number {
  return Math.round(shapes.reduce((sum, s) => sum + s.area(), 0) * 100) / 100;
}

function render(shapes: Drawable[], scale?: number): string {
  return shapes.map((s) => s.draw(scale)).join("\n");
}`,
    tests: ts`
const shapes: Drawable[] = [new Square("a", 2), new Circle("b", 1), label];
test('total area', () => assertEqual(totalArea(shapes), 7.14));
test('render', () => assertEqual(render(shapes), "square a side=2\ncircle b r=1\nlabel"));
test('render scaled', () => assertEqual(render([new Square("a", 2), new Circle("b", 1)], 3), "square a side=6\ncircle b r=3"));
test('no implements', () => assert(!/implements/.test(source), "Let structural typing do it: no implements."));
// @check: a plain class with the shape fits
const s: Drawable = new Square("x", 1);
// @end
`
  }
});
