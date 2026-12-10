window.LESSONS.push({
  id: 'intersections',
  title: 'Intersection Types',
  summary: 'Combine types with &: an object that has everything from several types. Why an intersection of objects has more properties but fewer values, and when an intersection becomes never.',
  sections: [
    {
      heading: 'A & B: everything from both',
      html: `
        <p>An <b>intersection type</b> <code>A &amp; B</code> describes values that are an <code>A</code> <b>and</b> a <code>B</code> at the same time. For object types this means: it has all the properties of A <b>plus</b> all the properties of B.</p>
        <p>Intersections let you build types from small reusable pieces, a bit like mixing ingredients.</p>`,
      examples: [
        {
          code: ts`type Named = { name: string };
type Aged = { age: number };
type Contact = { email: string };

type Person = Named & Aged & Contact;

const p: Person = { name: "Lena", age: 29, email: "lena@example.com" };
console.log(p.name, p.age, p.email);

const partial: Person = { name: "Max", age: 40 };   // error: email is missing`,
          expectError: true
        }
      ]
    },
    {
      heading: 'More properties, fewer values',
      html: `
        <p>This trips up almost everyone at first. Think of types as sets of values again:</p>
        <ul>
          <li><code>Named</code> is the set of all objects that have a <code>name</code>. That is a <b>huge</b> set.</li>
          <li><code>Aged</code> is the set of all objects that have an <code>age</code>.</li>
          <li><code>Named &amp; Aged</code> is the <b>overlap</b> of the two sets: only objects that have both. A smaller set, but each member has <b>more</b> properties.</li>
          <li><code>Named | Aged</code> is both sets together: a bigger set, but you can only rely on <b>fewer</b> properties (none in common here!).</li>
        </ul>
        <p>So the symbols match set maths: <code>&amp;</code> is the intersection, <code>|</code> is the union. Explore it in 3D below.</p>`
    },
    {
      heading: 'Intersections with functions: adding abilities',
      html: `
        <p>A common use is a function that takes an object and returns it with extra properties. The return type is the input type <code>&amp;</code> the new part.</p>`,
      examples: [
        {
          code: ts`type Timestamped = { createdAt: string };

function stamp<T extends object>(obj: T): T & Timestamped {
  return { ...obj, createdAt: "2025-01-01" };
}

const note = stamp({ title: "Buy milk", done: false });
console.log(note.title, note.done, note.createdAt);   // all three are known`,
          expect: 'Buy milk false 2025-01-01'
        }
      ],
      tip: 'The <code>&lt;T extends object&gt;</code> part makes the function <b>generic</b>: it works for any object type and remembers which one. Chapter 4 is all about generics.'
    },
    {
      heading: 'Conflicts become never',
      html: `
        <p>What if both sides have the same property with types that cannot overlap? <code>{ id: string } &amp; { id: number }</code> needs an <code>id</code> that is a string <b>and</b> a number, and no value is both. The property becomes <code>never</code>, and in many cases TypeScript reduces the whole object type to <code>never</code>.</p>
        <p>The same goes for primitives: <code>string &amp; number</code> is <code>never</code>. An intersection of two literal types is <code>never</code> unless they are equal.</p>`,
      examples: [
        {
          code: ts`type A = { id: string; shared: boolean };
type B = { id: number; extra: string };
type AB = A & B;

const x: AB = { id: 1, shared: true, extra: "?" };   // error: id would have to be string & number = never`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Intersection or extends?',
      html: `
        <p><code>interface C extends A, B {}</code> and <code>type C = A &amp; B</code> are very similar. Two differences:</p>
        <ul>
          <li>When properties conflict, <code>extends</code> gives a clear error right away, while <code>&amp;</code> quietly produces <code>never</code> and you only find out when you try to make a value.</li>
          <li>For very large object types, interfaces that extend are a little faster for the compiler.</li>
        </ul>
        <p>For object types you control, <code>extends</code> is often the clearer choice. Intersections are great for quick combinations, generic code, and mixing a type with a small extra part.</p>`
    }
  ],
  mistakes: [
    'Thinking <code>A &amp; B</code> means "either A or B". That is <code>A | B</code>. <code>&amp;</code> means both at once.',
    'Expecting <code>{ id: string } &amp; { id: number }</code> to give <code>id: string | number</code>. It gives <code>never</code>.',
    'Using intersections to "merge" two objects with spread and forgetting that the spread overwrites properties, while the type intersects them.',
    'Writing <code>string &amp; number</code> and wondering why nothing fits: it is never.'
  ],
  recap: [
    '<code>A &amp; B</code>: values that are both A and B. For objects: all properties of both.',
    'An intersection has more properties but fewer possible values; a union the opposite.',
    'Incompatible properties become <code>never</code>.',
    '<code>T &amp; Extra</code> is the usual return type for "the input, plus something".',
    'Prefer <code>interface ... extends</code> for big object hierarchies (clearer errors).'
  ],
  exercises: [
    {
      id: 'ix-compose',
      title: 'Build a type from pieces',
      instructions: `<p>Create <code>type HasId = { id: number }</code>, <code>type HasTitle = { title: string }</code>, <code>type HasDue = { due: string }</code>, then <code>type Task = HasId &amp; HasTitle &amp; HasDue</code>. Create <code>const task: Task</code> with id 1, title "Write tests", due "Friday".</p>`,
      starter: ts`// the pieces

// type Task = ...
`,
      hint: 'type Task = HasId & HasTitle & HasDue;',
      solution: ts`type HasId = { id: number };
type HasTitle = { title: string };
type HasDue = { due: string };
type Task = HasId & HasTitle & HasDue;

const task: Task = { id: 1, title: "Write tests", due: "Friday" };`,
      tests: ts`
// @check: Task needs all three properties
// @ts-expect-error
const t1: Task = { id: 1, title: "x" };
const t2: Task = { id: 1, title: "x", due: "y" };
// @check: Task is built from the pieces
const piece: HasDue = t2;
// @end
test('task', () => assertEqual(task, { id: 1, title: "Write tests", due: "Friday" }));
test('uses &', () => assert(/HasId\s*&\s*HasTitle\s*&\s*HasDue/.test(source.replace(/\s+/g, ' ')), 'Combine the pieces with &.'));
`
    },
    {
      id: 'ix-with-id',
      title: 'Give anything an id',
      instructions: `<p>Write <code>withId(obj, id)</code> that returns a copy of any object with an <code>id: string</code> added. Its type must remember the original properties: use <code>function withId&lt;T extends object&gt;(obj: T, id: string): T &amp; { id: string }</code>.</p>`,
      starter: ts`function withId(obj: object, id: string): object {
  return { ...obj, id };
}`,
      hint: 'Copy the signature from the instructions; the body stays the same.',
      solution: ts`function withId<T extends object>(obj: T, id: string): T & { id: string } {
  return { ...obj, id };
}`,
      tests: ts`
// @check: the result keeps the original properties and gains id
const city = withId({ name: "Oslo", pop: 700000 }, "c1");
expectType<string>(city.name);
expectType<number>(city.pop);
expectType<string>(city.id);
// @end
test('adds the id', () => assertEqual(withId({ a: 1 }, "x"), { a: 1, id: "x" }));
test('does not change the original', () => { const o = { a: 1 }; withId(o, "x"); assertEqual(o, { a: 1 }); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>{ a: string } &amp; { b: number }</code> require?',
      options: ['a or b', 'both a and b', 'neither', 'only a'],
      answer: 1,
      explain: 'An intersection of object types has all the properties of both.'
    },
    {
      q: 'Which type has FEWER possible values: <code>A | B</code> or <code>A &amp; B</code>?',
      options: ['<code>A | B</code>', '<code>A &amp; B</code>', 'They are the same', 'It depends on the names'],
      answer: 1,
      explain: 'The intersection is the overlap, so it is a smaller set (with more properties per value).'
    },
    {
      q: 'What is <code>string &amp; number</code>?',
      options: ['<code>string | number</code>', '<code>never</code>', '<code>any</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'No value is both a string and a number.'
    },
    {
      q: 'What happens with <code>{ id: string } &amp; { id: number }</code>?',
      options: ['id becomes string | number', 'id becomes never, so no value can be created', 'An error on the type itself', 'The second one wins'],
      answer: 1,
      explain: 'Conflicting property types intersect to never.'
    },
    {
      q: 'Which is usually clearer for big object type hierarchies?',
      options: ['<code>interface ... extends</code>', '<code>&amp;</code> everywhere', 'any', 'enums'],
      answer: 0,
      explain: 'extends reports conflicts immediately with a clear error.'
    }
  ],
  project: {
    id: 'ix-entities',
    title: 'Project: Database records',
    instructions: `<p>A small in-memory database adds bookkeeping fields to every record.</p>
      <ol>
        <li><code>type Meta = { id: number; createdAt: number; version: number }</code></li>
        <li><code>type Stored&lt;T&gt; = T &amp; Meta</code> (a generic alias: <code>Stored&lt;User&gt;</code> is a User plus Meta).</li>
        <li><code>type User = { name: string; email: string }</code></li>
        <li><code>createRecord&lt;T extends object&gt;(data: T, id: number, now: number): Stored&lt;T&gt;</code>: version starts at 1.</li>
        <li><code>updateRecord&lt;T extends object&gt;(rec: Stored&lt;T&gt;, changes: Partial&lt;T&gt;): Stored&lt;T&gt;</code>: returns a new record with the changes applied and version + 1. (<code>Partial&lt;T&gt;</code> makes every property of T optional. Chapter 4 explains it.)</li>
      </ol>`,
    starter: ts`type Meta = { id: number; createdAt: number; version: number };
`,
    hint: 'return { ...data, id, createdAt: now, version: 1 }; and for update: return { ...rec, ...changes, version: rec.version + 1 };',
    solution: ts`type Meta = { id: number; createdAt: number; version: number };
type Stored<T> = T & Meta;
type User = { name: string; email: string };

function createRecord<T extends object>(data: T, id: number, now: number): Stored<T> {
  return { ...data, id, createdAt: now, version: 1 };
}

function updateRecord<T extends object>(rec: Stored<T>, changes: Partial<T>): Stored<T> {
  return { ...rec, ...changes, version: rec.version + 1 };
}`,
    tests: ts`
// @check: Stored<User> has user fields and meta fields
const r: Stored<User> = { name: "a", email: "b", id: 1, createdAt: 0, version: 1 };
// @ts-expect-error
const bad: Stored<User> = { name: "a", email: "b" };
// @end
const u = createRecord<User>({ name: "Ada", email: "ada@x.io" }, 7, 1000);
test('create', () => assertEqual(u, { name: "Ada", email: "ada@x.io", id: 7, createdAt: 1000, version: 1 }));
const u2 = updateRecord(u, { email: "ada@y.io" });
test('update', () => assertEqual(u2, { name: "Ada", email: "ada@y.io", id: 7, createdAt: 1000, version: 2 }));
test('old record unchanged', () => assertEqual(u.version, 1));
`,
    stretch: [
      'Stop <code>updateRecord</code> from changing <code>id</code> by typing changes as <code>Partial&lt;T&gt;</code> only (try passing <code>{ id: 9 }</code>).',
      'Add <code>deletedAt?: number</code> to Meta and a <code>softDelete</code> function.'
    ]
  }
});
