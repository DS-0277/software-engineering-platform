window.LESSONS.push({
  id: 'advanced-functions',
  title: 'Advanced Function Types',
  summary: 'Typing functions precisely: how overloads are resolved, call and construct signatures, functions with properties, void versus undefined in callbacks, assertion signatures, and typing higher-order functions like compose.',
  sections: [
    {
      heading: 'Overloads: order matters, the implementation is hidden',
      html: `
        <p>You met overloads in Chapter 1. Two rules make them work as intended:</p>
        <ul>
          <li>TypeScript tries the overload signatures <b>top to bottom</b> and uses the first one that fits, so put the most specific first.</li>
          <li>The <b>implementation signature</b> (the one with the body) is invisible to callers. If a call only matches the implementation, it is an error.</li>
        </ul>
        <p>Prefer a union or a generic when the return type does not depend on the input. Use overloads when it does, and when the combinations are few.</p>`,
      examples: [
        {
          code: ts`function getItem(id: number): { id: number; name: string };
function getItem(ids: number[]): { id: number; name: string }[];
function getItem(arg: number | number[]) {
  const one = (id: number) => ({ id, name: "item " + id });
  return Array.isArray(arg) ? arg.map(one) : one(arg);
}

const single = getItem(1);        // { id; name }
const many = getItem([2, 3]);     // { id; name }[]
console.log(single.name, many.length);`,
          expect: 'item 1 2'
        },
        {
          caption: 'A call that only fits the hidden implementation signature is rejected:',
          code: ts`function getItem(id: number): string;
function getItem(ids: number[]): string[];
function getItem(arg: number | number[]): string | string[] {
  return Array.isArray(arg) ? arg.map(String) : String(arg);
}
const x: number | number[] = Math.random() > 0.5 ? 1 : [1];
getItem(x);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Call signatures and functions with properties',
      html: `
        <p>In JavaScript, functions are objects and can carry properties (<code>fn.cache</code>, <code>fn.displayName</code>). An object type with a <b>call signature</b> describes such a thing: <code>{ (x: number): string; calls: number }</code>. TypeScript also understands properties you add to a function declared with <code>const</code> right after it.</p>`,
      examples: [
        {
          code: ts`type Counted = {
  (text: string): string;     // call signature: it can be called
  calls: number;              // and it has a property
};

const shout: Counted = Object.assign(
  (text: string) => { shout.calls++; return text.toUpperCase() + "!"; },
  { calls: 0 }
);

function greet(name: string) { greet.count++; return "Hi " + name; }
greet.count = 0;               // TypeScript adds count to greet's type

console.log(shout("hey"), shout("you"), shout.calls, greet("Ada"), greet.count);`,
          expect: 'HEY! YOU! 2 Hi Ada 1'
        }
      ]
    },
    {
      heading: 'Construct signatures: typing "a class"',
      html: `
        <p>To accept a <b>class itself</b> (not an instance), use a <b>construct signature</b>: <code>new (...args) =&gt; T</code>. Factories, dependency-injection containers and mixins all need it. <code>abstract new (...)</code> also accepts abstract classes.</p>`,
      examples: [
        {
          code: ts`interface Animal { speak(): string }
class Dog implements Animal { constructor(public name: string) {} speak() { return this.name + ": woof"; } }
class Cat implements Animal { constructor(public name: string) {} speak() { return this.name + ": meow"; } }

type AnimalClass = new (name: string) => Animal;

function makeAll(classes: AnimalClass[], name: string): string[] {
  return classes.map((C) => new C(name).speak());
}
console.log(makeAll([Dog, Cat], "Pip").join(" | "));`,
          expect: 'Pip: woof | Pip: meow'
        }
      ]
    },
    {
      heading: 'void is not undefined',
      html: `
        <p>A function type that returns <code>void</code> means "the caller will ignore the result", not "must return nothing". So a callback that returns something is still accepted: <code>[1, 2].forEach((n) =&gt; list.push(n))</code> is fine, although <code>push</code> returns a number. But a function <b>declaration</b> with <code>: void</code> may not return a value, and <code>undefined</code> as a return type means "returns exactly undefined".</p>`,
      examples: [
        {
          code: ts`const seen: number[] = [];
type Listener = (n: number) => void;
const add: Listener = (n) => seen.push(n);      // returns a number, but that is ignored: OK
[3, 1, 2].forEach(add);
console.log(seen);`,
          expect: '[ 3, 1, 2 ]'
        },
        {
          code: ts`function log(msg: string): void {
  return msg.length;          // a declared void function cannot return a value
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Assertion signatures',
      html: `
        <p>A function whose return type is <code>asserts value is T</code> throws if the value is not a <code>T</code>; after a successful call, TypeScript narrows the value for the rest of the scope. <code>asserts condition</code> does the same for any boolean condition. They are perfect for validating input at the edge of your program.</p>`,
      examples: [
        {
          code: ts`function assertIsString(v: unknown, name: string): asserts v is string {
  if (typeof v !== "string") throw new TypeError(name + " must be a string");
}
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

function register(input: { email?: unknown; age?: number }) {
  assertIsString(input.email, "email");
  assert(input.age !== undefined && input.age >= 13, "too young");
  return input.email.toLowerCase() + " (" + input.age.toFixed(0) + ")";   // both narrowed
}
console.log(register({ email: "Ada@X.COM", age: 36 }));
try { register({ email: 42, age: 20 }); } catch (e) { console.log((e as Error).message); }`,
          expect: 'ada@x.com (36)\nemail must be a string'
        }
      ]
    },
    {
      heading: 'Typing higher-order functions',
      html: `
        <p>Functions that take or return functions need generics to keep the link between types. A typed <code>compose</code> checks that each function's output fits the next one's input, and the result type is inferred from the ends.</p>`,
      examples: [
        {
          code: ts`function compose<A, B, C>(f: (a: A) => B, g: (b: B) => C): (a: A) => C {
  return (a) => g(f(a));
}

const length = (s: string) => s.length;
const isEven = (n: number) => n % 2 === 0;
const hasEvenLength = compose(length, isEven);     // (a: string) => boolean
console.log(hasEvenLength("four"), hasEvenLength("three"));`,
          expect: 'true false'
        },
        {
          caption: 'Functions that do not fit together are rejected:',
          code: ts`function compose<A, B, C>(f: (a: A) => B, g: (b: B) => C): (a: A) => C {
  return (a) => g(f(a));
}
const bad = compose((s: string) => s.length, (t: string) => t.trim());`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Putting a general overload above a specific one, so the specific one is never chosen.',
    'Expecting callers to see the implementation signature of an overloaded function.',
    'Writing <code>Function</code> or <code>(...args: any[]) =&gt; any</code> instead of a precise signature.',
    'Using <code>undefined</code> as a callback return type when you mean <code>void</code>.',
    'Writing an assertion function that does not actually throw when the check fails.'
  ],
  recap: [
    'Overloads are tried top to bottom; the implementation signature is hidden.',
    'Call signatures type callable objects; construct signatures (<code>new (...) =&gt; T</code>) type classes.',
    '<code>void</code> in a function type means "result ignored".',
    '<code>asserts v is T</code> and <code>asserts cond</code> narrow after the call.',
    'Generics keep higher-order functions like compose type-safe.'
  ],
  exercises: [
    {
      id: 'af-format',
      title: 'Overloads for a formatter',
      instructions: `<p>Write <code>format</code> with two overloads: <code>format(value: number, decimals?: number): string</code> returns the number with that many decimals (default 2), and <code>format(value: Date): string</code> returns <code>YYYY-MM-DD</code> (use <code>toISOString().slice(0, 10)</code>). Passing a string must be a type error.</p>`,
      starter: ts`function format(value: number | Date, decimals = 2): string {
  return "";
}`,
      hint: 'function format(value: number, decimals?: number): string;\nfunction format(value: Date): string;\nfunction format(value: number | Date, decimals = 2): string { ... }',
      solution: ts`function format(value: number, decimals?: number): string;
function format(value: Date): string;
function format(value: number | Date, decimals = 2): string {
  return typeof value === "number" ? value.toFixed(decimals) : value.toISOString().slice(0, 10);
}`,
      tests: ts`
test('numbers', () => assertEqual([format(3.14159), format(2, 0)], ["3.14", "2"]));
test('dates', () => assertEqual(format(new Date(Date.UTC(2025, 2, 9))), "2025-03-09"));
// @check: a date with decimals is not allowed
// @ts-expect-error
() => { format(new Date(), 2); };
// @check: strings are not allowed
// @ts-expect-error
() => { format("3"); };
// @end
`
    },
    {
      id: 'af-registry',
      title: 'A registry of classes',
      instructions: `<p>Write <code>class Registry&lt;T&gt;</code> that stores classes by name: <code>register(name: string, ctor: new () =&gt; T)</code> and <code>create(name: string): T</code> (throws <code>Error("unknown: NAME")</code> for unknown names). Then <code>names()</code> returns the registered names in order.</p>`,
      starter: ts`class Registry<T> {
}`,
      hint: 'private ctors = new Map<string, new () => T>(); create: const C = this.ctors.get(name); if (!C) throw ...; return new C();',
      solution: ts`class Registry<T> {
  private ctors = new Map<string, new () => T>();

  register(name: string, ctor: new () => T): void {
    this.ctors.set(name, ctor);
  }

  create(name: string): T {
    const C = this.ctors.get(name);
    if (!C) throw new Error("unknown: " + name);
    return new C();
  }

  names(): string[] {
    return [...this.ctors.keys()];
  }
}`,
      tests: ts`
interface Shape { area(): number }
class Unit implements Shape { area() { return 1; } }
class Big implements Shape { area() { return 100; } }
const r = new Registry<Shape>();
r.register("unit", Unit);
r.register("big", Big);
test('create', () => assertEqual(r.create("big").area() + r.create("unit").area(), 101));
test('names', () => assertEqual(r.names(), ["unit", "big"]));
test('unknown', () => assertThrows(() => r.create("huge"), "unknown: huge"));
// @check: the class must make the right kind of object
// @ts-expect-error
() => { r.register("date", Date); };
// @end
`
    }
  ],
  quiz: [
    { q: 'How does TypeScript pick an overload?', options: ['The last one that fits', 'The first one, top to bottom, that fits', 'The implementation signature', 'Randomly'], answer: 1, explain: 'So list the most specific overloads first.' },
    { q: 'What does <code>new (name: string) =&gt; Animal</code> describe?', options: ['An Animal instance', 'A class (or constructor) that makes Animals', 'A method', 'A generic'], answer: 1, explain: 'It is a construct signature.' },
    { q: 'Can <code>(n) =&gt; list.push(n)</code> be used as a <code>(n: number) =&gt; void</code>?', options: ['No, push returns a number', 'Yes: void means the result is ignored', 'Only with a cast', 'Only in loose mode'], answer: 1, explain: 'void in a function type allows any return value.' },
    { q: 'After <code>assertIsString(x)</code> returns (declared <code>asserts x is string</code>), x is...', options: ['unknown', 'string', 'never', 'any'], answer: 1, explain: 'An assertion signature narrows for the rest of the scope.' }
  ],
  project: {
    id: 'af-project',
    title: 'Project: A typed validator kit',
    instructions: `<p>Build small validators that both check values at runtime and narrow types:</p>
      <ul>
        <li><code>type Validator&lt;T&gt; = { (value: unknown): value is T; label: string }</code>: a type guard function with a <code>label</code> property.</li>
        <li><code>isString</code> and <code>isNumber</code> (finite numbers only): validators with labels <code>"string"</code> and <code>"number"</code>.</li>
        <li><code>arrayOf(v)</code>: a <code>Validator&lt;T[]&gt;</code> labelled <code>"LABEL[]"</code>.</li>
        <li><code>shape(fields)</code>: takes an object of validators and returns a validator for an object with those fields, labelled like <code>"{ name: string, tags: string[] }"</code>.</li>
        <li><code>assertValid(v, value)</code>: an <b>assertion function</b> (<code>asserts value is T</code>) that throws <code>TypeError("expected LABEL")</code>.</li>
      </ul>`,
    starter: ts`type Validator<T> = { (value: unknown): value is T; label: string };

function make<T>(label: string, check: (value: unknown) => boolean): Validator<T> {
  return Object.assign((value: unknown): value is T => check(value), { label });
}`,
    hint: 'const isString = make<string>("string", (v) => typeof v === "string"). shape: function shape<F extends Record<string, Validator<any>>>(fields: F): Validator<{ [K in keyof F]: F[K] extends Validator<infer U> ? U : never }>.',
    solution: ts`type Validator<T> = { (value: unknown): value is T; label: string };

function make<T>(label: string, check: (value: unknown) => boolean): Validator<T> {
  return Object.assign((value: unknown): value is T => check(value), { label });
}

const isString = make<string>("string", (v) => typeof v === "string");
const isNumber = make<number>("number", (v) => typeof v === "number" && Number.isFinite(v));

function arrayOf<T>(item: Validator<T>): Validator<T[]> {
  return make<T[]>(item.label + "[]", (v) => Array.isArray(v) && v.every((x) => item(x)));
}

type Shape<F> = { [K in keyof F]: F[K] extends Validator<infer U> ? U : never };

function shape<F extends Record<string, Validator<any>>>(fields: F): Validator<Shape<F>> {
  const label = "{ " + Object.entries(fields).map(([k, v]) => k + ": " + v.label).join(", ") + " }";
  return make<Shape<F>>(label, (v) =>
    typeof v === "object" && v !== null && Object.entries(fields).every(([k, check]) => check((v as Record<string, unknown>)[k])));
}

function assertValid<T>(v: Validator<T>, value: unknown): asserts value is T {
  if (!v(value)) throw new TypeError("expected " + v.label);
}`,
    tests: ts`
const isUser = shape({ name: isString, age: isNumber, tags: arrayOf(isString) });
test('labels', () => assertEqual(isUser.label, "{ name: string, age: number, tags: string[] }"));
test('accepts', () => assert(isUser({ name: "Ada", age: 36, tags: ["math"] })));
test('rejects', () => assertEqual([isUser({ name: "Ada", age: "36", tags: [] }), isUser(null), isNumber(NaN), arrayOf(isNumber)([1, "2"])], [false, false, false, false]));
test('assertValid throws', () => assertThrows(() => assertValid(isUser, { name: 1 }), "expected { name: string, age: number, tags: string[] }"));
test('assertValid narrows', () => {
  const data: unknown = JSON.parse('{"name":"Bo","age":20,"tags":["x","y"]}');
  assertValid(isUser, data);
  assertEqual(data.tags.length + data.age, 22);
});
// @check: shape infers the object type
const u: unknown = null;
if (isUser(u)) { typeIs<Equal<typeof u, { name: string; age: number; tags: string[] }>>(); }
// @end
`
  }
});
