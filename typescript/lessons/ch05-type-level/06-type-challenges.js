window.LESSONS.push({
  id: 'type-challenges',
  title: 'Type Puzzles: Putting It Together',
  summary: 'Practise type-level thinking on classic puzzles, learn how the Equal helper works, and get a feel for when advanced types are worth it in real code.',
  sections: [
    {
      heading: 'How to think in types',
      html: `
        <p>Type-level programming is a small functional language inside TypeScript:</p>
        <table class="ty-table">
          <tr><th>Programming idea</th><th>At the type level</th></tr>
          <tr><td>function</td><td>generic type <code>type F&lt;A&gt; = ...</code></td></tr>
          <tr><td>if / else</td><td>conditional type <code>A extends B ? X : Y</code></td></tr>
          <tr><td>pattern matching, destructuring</td><td><code>infer</code></td></tr>
          <tr><td>loop over object keys</td><td>mapped type <code>[K in keyof T]</code></td></tr>
          <tr><td>loop over a list or string</td><td>recursion on the tail</td></tr>
          <tr><td>variables / accumulators</td><td>extra type parameters with defaults</td></tr>
          <tr><td>numbers</td><td>tuple lengths</td></tr>
        </table>
        <p>To solve a puzzle: write the test cases first (as the exercises do), solve the simplest case, then handle unions, optional properties and empty inputs.</p>`
    },
    {
      heading: 'How Equal works',
      html: `
        <p>Every check in this course uses <code>Equal&lt;A, B&gt;</code>. A naive version, <code>A extends B ? (B extends A ? true : false) : false</code>, is fooled by <code>any</code> and distributes over unions. The well-known exact version compares two generic function types, which TypeScript can only treat as identical if A and B are identical:</p>
        <pre>type Equal&lt;X, Y&gt; =
  (&lt;T&gt;() =&gt; T extends X ? 1 : 2) extends (&lt;T&gt;() =&gt; T extends Y ? 1 : 2) ? true : false;</pre>
        <p>You do not need to understand every detail; it is a trick that relies on how the checker compares deferred conditional types.</p>`,
      examples: [
        {
          code: ts`type NaiveEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type ExactEqual<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;

type N1 = NaiveEqual<any, string>;            // true  (fooled by any)
type E1 = ExactEqual<any, string>;            // false
type N2 = NaiveEqual<{ a: 1 }, { readonly a: 1 }>;   // true
type E2 = ExactEqual<{ a: 1 }, { readonly a: 1 }>;   // false

const results: [N1, E1, N2, E2] = [true, false, true, false];
console.log(results);`,
          expect: '[ true, false, true, false ]'
        }
      ]
    },
    {
      heading: 'Worked puzzle: Awaited from scratch',
      html: `
        <p>Goal: unwrap promises at every level, <code>MyAwaited&lt;Promise&lt;Promise&lt;number&gt;&gt;&gt;</code> is <code>number</code>.</p>
        <ol>
          <li>Simplest case: <code>T extends Promise&lt;infer V&gt; ? V : T</code>.</li>
          <li>Nested promises: recurse on V: <code>? MyAwaited&lt;V&gt;</code>.</li>
          <li>Real code also awaits "thenables" (any object with a <code>then</code> method), so match <code>{ then(onfulfilled: (value: infer V) =&gt; any): any }</code>.</li>
        </ol>`,
      examples: [
        {
          code: ts`type MyAwaited<T> =
  T extends { then(onfulfilled: (value: infer V) => any): any } ? MyAwaited<V> : T;

type A = MyAwaited<Promise<string>>;                 // string
type B = MyAwaited<Promise<Promise<number[]>>>;      // number[]
type C = MyAwaited<boolean>;                          // boolean

const a: A = "x", b: B = [1], c: C = true;
console.log(a, b, c);`,
          expect: "x [ 1 ] true"
        }
      ]
    },
    {
      heading: 'Worked puzzle: union to intersection',
      html: `
        <p>A famous trick: turn <code>A | B</code> into <code>A &amp; B</code>. It uses a rule you have not met yet: when inferring from a <b>parameter</b> position with several candidates, TypeScript combines them as an <b>intersection</b> (function parameters are "contravariant").</p>
        <pre>type UnionToIntersection&lt;U&gt; =
  (U extends any ? (x: U) =&gt; void : never) extends (x: infer I) =&gt; void ? I : never;</pre>
        <p>Step 1 distributes the union into a union of functions. Step 2 infers the parameter of "all of them at once", which must be an intersection.</p>`,
      examples: [
        {
          code: ts`type UnionToIntersection<U> =
  (U extends any ? (x: U) => void : never) extends (x: infer I) => void ? I : never;

type Mixins = { fly(): string } | { swim(): string };
type Both = UnionToIntersection<Mixins>;     // { fly(): string } & { swim(): string }

const duck: Both = { fly: () => "flap", swim: () => "paddle" };
console.log(duck.fly(), duck.swim());`,
          expect: 'flap paddle'
        }
      ]
    },
    {
      heading: 'When is it worth it?',
      html: `
        <p>Advanced types are a tool, not a goal. A rough guide:</p>
        <ul>
          <li><b>Worth it</b> in library code and shared helpers that many people call (a router, a form library, an API client): one clever type protects thousands of call sites.</li>
          <li><b>Worth it</b> when it removes duplication: deriving types from one source of truth beats keeping two lists in sync.</li>
          <li><b>Not worth it</b> in everyday app code where a plain interface is clear. Your teammates must read and change it too.</li>
          <li>Always write type tests (like the <code>@check</code> blocks here) for any non-trivial type, and give helpers good names.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Trying to solve everything at once. Start from the simplest case and add test cases.',
    'Checking types with a naive equality that any or readonly can fool.',
    'Shipping clever types without type tests; they break silently when changed.',
    'Using type puzzles where a plain interface would be clearer.'
  ],
  recap: [
    'Types are a small language: generics are functions, conditionals are ifs, infer destructures, recursion loops.',
    'Equal&lt;A, B&gt; compares exactly using a deferred conditional trick.',
    'Build puzzles test-first, from simple to edge cases.',
    'Use advanced types where they protect many call sites or remove duplication.'
  ],
  exercises: [
    {
      id: 'tc-first',
      title: 'First of a tuple',
      instructions: `<p>Write <code>type First&lt;T extends readonly unknown[]&gt;</code>: the first item type, or <code>never</code> for an empty tuple.</p>`,
      starter: ts`type First<T extends readonly unknown[]> = T;`,
      hint: 'T extends readonly [infer F, ...unknown[]] ? F : never',
      solution: ts`type First<T extends readonly unknown[]> = T extends readonly [infer F, ...unknown[]] ? F : never;`,
      tests: ts`
// @check: First
typeIs<Equal<First<[3, 2, 1]>, 3>>();
typeIs<Equal<First<[() => 123, { a: string }]>, () => 123>>();
typeIs<Equal<First<[]>, never>>();
typeIs<Equal<First<readonly ["x"]>, "x">>();
// @end
`
    },
    {
      id: 'tc-tuple-object',
      title: 'Tuple to object',
      instructions: `<p>Write <code>type TupleToObject&lt;T extends readonly (string | number)[]&gt;</code>: an object whose keys and values are the tuple's items. <code>TupleToObject&lt;readonly ["a", "b"]&gt;</code> is <code>{ a: "a"; b: "b" }</code>.</p>`,
      starter: ts`type TupleToObject<T extends readonly (string | number)[]> = {};`,
      hint: '{ [K in T[number]]: K }',
      solution: ts`type TupleToObject<T extends readonly (string | number)[]> = { [K in T[number]]: K };`,
      tests: ts`
const models = ["tesla", "model 3", 42] as const;
// @check: TupleToObject
typeIs<Equal<TupleToObject<typeof models>, { tesla: "tesla"; "model 3": "model 3"; 42: 42 }>>();
// @end
`
    },
    {
      id: 'tc-readonly-some',
      title: 'Readonly some keys',
      instructions: `<p>Write <code>type ReadonlySome&lt;T, K extends keyof T&gt;</code>: only the keys in K become readonly, the rest stay as they are. Flatten the result into one object type (an intersection is not equal in the check).</p>`,
      starter: ts`type ReadonlySome<T, K extends keyof T> = T;`,
      hint: 'Make a helper: type Flat<O> = { [P in keyof O]: O[P] }; then Flat<{ readonly [P in K]: T[P] } & Omit<T, K>>',
      solution: ts`type Flat<O> = { [P in keyof O]: O[P] };
type ReadonlySome<T, K extends keyof T> = Flat<{ readonly [P in K]: T[P] } & Omit<T, K>>;`,
      tests: ts`
type Todo = { title: string; done: boolean; notes: string };
// @check: only the chosen keys are readonly
typeIs<Equal<ReadonlySome<Todo, "title">, { readonly title: string; done: boolean; notes: string }>>();
typeIs<Equal<ReadonlySome<Todo, "title" | "done">, { readonly title: string; readonly done: boolean; notes: string }>>();
// @end
`
    },
    {
      id: 'tc-capitalize-words',
      title: 'Camel case',
      instructions: `<p>Write <code>type CamelCase&lt;S extends string&gt;</code> that turns <code>"hello_big_world"</code> into <code>"helloBigWorld"</code> (underscores removed, the next letter capitalized).</p>`,
      starter: ts`type CamelCase<S extends string> = S;`,
      hint: 'S extends `${infer Head}_${infer Tail}` ? `${Head}${CamelCase<Capitalize<Tail>>}` : S',
      solution: ts`type CamelCase<S extends string> = S extends \`\${infer Head}_\${infer Tail}\` ? \`\${Head}\${CamelCase<Capitalize<Tail>>}\` : S;`,
      tests: ts`
// @check: CamelCase
typeIs<Equal<CamelCase<"hello_big_world">, "helloBigWorld">>();
typeIs<Equal<CamelCase<"user_id">, "userId">>();
typeIs<Equal<CamelCase<"plain">, "plain">>();
// @end
`
    },
    {
      id: 'tc-chainable',
      title: 'Chainable options',
      instructions: `<p>Type the <code>config</code> builder so every <code>option(key, value)</code> call adds <code>{ [key]: typeof value }</code> to the type, and <code>get()</code> returns the collected object type.</p>
        <pre>const r = config().option("name", "app").option("port", 8080).get();
// r: { name: string; port: number }</pre>
        <p>Write <code>type Chainable&lt;T = {}&gt;</code> with <code>option&lt;K extends string, V&gt;(key: K, value: V): Chainable&lt;T &amp; Record&lt;K, V&gt;&gt;</code> and <code>get(): T</code>, then the <code>config</code> function.</p>`,
      starter: ts`function config(): any {
  return {};
}`,
      hint: 'Keep a plain object at run time: function config(): Chainable { const data: Record<string, unknown> = {}; const api = { option(k: string, v: unknown) { data[k] = v; return api; }, get() { return data; } }; return api as Chainable; }',
      solution: ts`type Chainable<T = {}> = {
  option<K extends string, V>(key: K, value: V): Chainable<T & Record<K, V>>;
  get(): T;
};

function config(): Chainable {
  const data: Record<string, unknown> = {};
  const api = {
    option(key: string, value: unknown) {
      data[key] = value;
      return api;
    },
    get() {
      return data;
    }
  };
  return api as Chainable;
}`,
      tests: ts`
const r = config().option("name", "app").option("port", 8080).get();
// @check: the type collects options
typeIs<Equal<typeof r.name, string>>();
typeIs<Equal<typeof r.port, number>>();
() => {
  // @ts-expect-error
  r.missing;
};
// @end
test('runtime', () => assertEqual(r, { name: "app", port: 8080 }));
`
    }
  ],
  quiz: [
    {
      q: 'What plays the role of a loop over a tuple at the type level?',
      options: ['A mapped type over keyof', 'A conditional type that recurses on the rest of the tuple', 'typeof', 'An enum'],
      answer: 1,
      explain: 'Recursion on the tail is a loop.'
    },
    {
      q: 'Why is the naive Equal (extends both ways) not reliable?',
      options: ['It is slow', 'any and readonly differences can fool it', 'It does not compile', 'It only works on strings'],
      answer: 1,
      explain: 'Assignability is not identity.'
    },
    {
      q: 'When are advanced types most worth it?',
      options: ['Everywhere', 'In shared helpers and libraries used from many places, or to remove duplication', 'Never', 'Only in tests'],
      answer: 1,
      explain: 'One clever type should protect many call sites.'
    },
    {
      q: 'How do type puzzles represent numbers?',
      options: ['With the number type', 'With tuple lengths', 'With strings', 'They cannot'],
      answer: 1,
      explain: 'A tuple\'s ["length"] is a number literal type.'
    }
  ],
  project: {
    id: 'tc-query',
    title: 'Project: A typed query builder',
    instructions: `<p>Build a tiny query builder over an array of rows whose result type follows the chosen columns.</p>
      <ol>
        <li><code>from&lt;Row extends object&gt;(rows: Row[])</code> returns a <code>Query&lt;Row, Row&gt;</code>.</li>
        <li><code>Query&lt;Row, Out&gt;</code> has:
          <ul>
            <li><code>where(fn: (row: Row) =&gt; boolean): Query&lt;Row, Out&gt;</code></li>
            <li><code>select&lt;K extends keyof Row&gt;(...keys: K[]): Query&lt;Row, Pick&lt;Row, K&gt;&gt;</code></li>
            <li><code>orderBy(key: keyof Row, dir?: "asc" | "desc"): Query&lt;Row, Out&gt;</code></li>
            <li><code>run(): Out[]</code></li>
          </ul>
        </li>
      </ol>
      <p>Each call returns a new query (do not change the old one). Without <code>select</code>, run returns whole rows.</p>`,
    starter: ts`function from(rows: any[]): any {
  return {};
}`,
    hint: 'Store state: { rows, filters: ((r: Row) => boolean)[], keys: (keyof Row)[] | null, order: [keyof Row, "asc" | "desc"] | null } and make a function build<Out>(state) that returns the methods. run: filter, copy + sort, then pick keys.',
    solution: ts`type Query<Row, Out> = {
  where(fn: (row: Row) => boolean): Query<Row, Out>;
  select<K extends keyof Row>(...keys: K[]): Query<Row, Pick<Row, K>>;
  orderBy(key: keyof Row, dir?: "asc" | "desc"): Query<Row, Out>;
  run(): Out[];
};

type State<Row> = {
  rows: Row[];
  filters: ((row: Row) => boolean)[];
  keys: (keyof Row)[] | null;
  order: [keyof Row, "asc" | "desc"] | null;
};

function build<Row, Out>(state: State<Row>): Query<Row, Out> {
  return {
    where: (fn) => build<Row, Out>({ ...state, filters: [...state.filters, fn] }),
    select: (...keys) => build({ ...state, keys }),
    orderBy: (key, dir = "asc") => build<Row, Out>({ ...state, order: [key, dir] }),
    run: () => {
      let rows = state.rows.filter((r) => state.filters.every((f) => f(r)));
      if (state.order) {
        const [key, dir] = state.order;
        const sign = dir === "asc" ? 1 : -1;
        rows = [...rows].sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
      }
      const keys = state.keys;
      if (!keys) return rows as unknown as Out[];
      return rows.map((r) => {
        const out: Partial<Row> = {};
        for (const k of keys) out[k] = r[k];
        return out as unknown as Out;
      });
    }
  };
}

function from<Row extends object>(rows: Row[]): Query<Row, Row> {
  return build<Row, Row>({ rows, filters: [], keys: null, order: null });
}`,
    tests: ts`
const people = [
  { name: "Ada", age: 36, city: "London" },
  { name: "Alan", age: 41, city: "Wilmslow" },
  { name: "Grace", age: 85, city: "Arlington" }
];
const q = from(people).where((p) => p.age > 40).select("name", "age").orderBy("age", "desc");
// @check: select changes the result type
const res = q.run();
typeIs<Equal<typeof res, Pick<{ name: string; age: number; city: string }, "name" | "age">[]>>();
// @check: unknown columns are rejected
() => {
  // @ts-expect-error
  from(people).select("email");
};
// @end
test('query', () => assertEqual(res, [{ name: "Grace", age: 85 }, { name: "Alan", age: 41 }]));
test('whole rows', () => assertEqual(from(people).orderBy("name").run().map((p) => p.city), ["London", "Wilmslow", "Arlington"]));
test('immutable', () => { const base = from(people); base.where(() => false); assertEqual(base.run().length, 3); });
`,
    stretch: [
      'Add <code>limit(n)</code> and <code>first(): Out | undefined</code>.',
      'Add <code>groupBy&lt;K extends keyof Row&gt;(key: K)</code> returning <code>Record&lt;string, Out[]&gt;</code>.'
    ]
  }
});
