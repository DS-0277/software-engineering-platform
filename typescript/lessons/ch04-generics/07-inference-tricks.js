window.LESSONS.push({
  id: 'inference-tricks',
  title: 'Steering Generic Inference',
  summary: 'Make generic APIs that infer exactly what you want: how TypeScript picks T from several arguments, NoInfer, const type parameters, defaults, the "curried generic" trick for partial inference, and builders that grow their type with each call.',
  sections: [
    {
      heading: 'Where T comes from',
      html: `
        <p>When you call a generic function, TypeScript collects <b>candidates</b> for T from every argument whose parameter mentions T, then picks one type that fits them all. Two consequences surprise people:</p>
        <ul>
          <li>Literals stay narrow when T is used directly: <code>same(1, 2)</code> gives <code>1 | 2</code>.</li>
          <li>Every position that mentions T <b>votes</b>. A default value or fallback can widen T when you meant it only to be checked.</li>
        </ul>`,
      examples: [
        {
          code: ts`function same<T>(a: T, b: T): T { return Math.random() > 2 ? b : a; }
const n = same(1, 2);            // 1 | 2
const words = same("a", "b");    // "a" | "b"

function first<T>(items: T[], fallback: T): T { return items[0] ?? fallback; }
const sizes: ("s" | "m")[] = [];
const size = first(sizes, "xl");  // T became "s" | "m" | "xl": the fallback voted!
console.log(n, words, size);`,
          expect: '1 a xl'
        }
      ]
    },
    {
      heading: 'NoInfer: check here, but do not vote',
      html: `
        <p>Wrap a parameter in <code>NoInfer&lt;T&gt;</code> to say "do not use this argument to work out T". It is still <b>checked</b> against T once T is known from the other arguments. It is perfect for fallbacks, defaults and "initial" values.</p>`,
      examples: [
        {
          code: ts`function first<T>(items: T[], fallback: NoInfer<T>): T { return items[0] ?? fallback; }
const sizes: ("s" | "m")[] = [];
console.log(first(sizes, "m"));`,
          expect: 'm'
        },
        {
          code: ts`function first<T>(items: T[], fallback: NoInfer<T>): T { return items[0] ?? fallback; }
const sizes: ("s" | "m")[] = [];
first(sizes, "xl");       // now an error: "xl" is not "s" | "m"`,
          expectError: true
        }
      ]
    },
    {
      heading: 'const type parameters and defaults',
      html: `
        <p>A <code>const</code> type parameter (<code>&lt;const T&gt;</code>) asks TypeScript to infer as if the caller wrote <code>as const</code>: tuples instead of arrays, literals instead of string. A <b>default</b> (<code>&lt;T = string&gt;</code>) is used when nothing is inferred and nothing is written.</p>`,
      examples: [
        {
          code: ts`function tuple<const T extends readonly unknown[]>(...items: T): T { return items; }
const t = tuple(1, "a", true);     // readonly [1, "a", true]

function list<T = string>(x?: T): T[] { return x === undefined ? [] : [x]; }
const empty = list();              // string[] (the default)
const nums = list(5);              // number[]
console.log(t, empty, nums);`,
          expect: "[ 1, 'a', true ] [] [ 5 ]"
        }
      ]
    },
    {
      heading: 'Partial inference with a curried generic',
      html: `
        <p>TypeScript infers <b>all</b> type arguments of a call or <b>none</b>: you cannot write one and let it infer the rest. The common fix is to split the function in two. The first call takes the type you want to write; the second call infers the rest. Libraries like Zustand and tRPC use this "curried generic" pattern.</p>`,
      examples: [
        {
          code: ts`function createStore<S>() {
  return <A extends Record<string, (s: S) => S>>(initial: S, actions: A) => {
    let state = initial;
    const api = {} as { [K in keyof A]: () => S };
    for (const k in actions) api[k] = () => (state = actions[k](state));
    return api;
  };
}

// S is written, A is inferred: the action names become methods.
const counter = createStore<{ count: number }>()({ count: 0 }, {
  inc: (s) => ({ count: s.count + 1 }),
  reset: () => ({ count: 0 })
});
counter.inc(); counter.inc();
console.log(counter.inc().count);`,
          expect: '3'
        }
      ]
    },
    {
      heading: 'Builders that grow their type',
      html: `
        <p>A method can return the builder with a <b>bigger type parameter</b>: <code>add&lt;K, V&gt;(k: K, v: V): Builder&lt;T &amp; Record&lt;K, V&gt;&gt;</code>. Each call adds to the type, so <code>build()</code> knows every key and its value type. Query builders, route builders and schema libraries work this way.</p>`,
      examples: [
        {
          code: ts`class ConfigBuilder<T extends object = {}> {
  private data: Record<string, unknown> = {};
  set<K extends string, V>(key: K, value: V): ConfigBuilder<T & { [P in K]: V }> {
    this.data[key] = value;
    return this as any;     // same object, bigger type
  }
  build(): T { return this.data as T; }
}

const config = new ConfigBuilder().set("host", "localhost").set("port", 8080).set("debug", false).build();
const port: number = config.port;        // known to be a number
console.log(config.host + ":" + port, config.debug);`,
          expect: 'localhost:8080 false'
        },
        {
          caption: 'Keys that were never set do not exist on the result:',
          code: ts`class ConfigBuilder<T extends object = {}> {
  private data: Record<string, unknown> = {};
  set<K extends string, V>(key: K, value: V): ConfigBuilder<T & { [P in K]: V }> { this.data[key] = value; return this as any; }
  build(): T { return this.data as T; }
}
const config = new ConfigBuilder().set("host", "localhost").build();
config.port;`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Letting a fallback argument widen T. Use NoInfer.',
    'Trying to pass one type argument and infer the others. Split the function in two (curried generic).',
    'Writing <code>as const</code> at every call site when a <code>const</code> type parameter would do it once.',
    'Returning <code>this</code> from a builder method and losing the growing type. Return the builder with the new type parameter.'
  ],
  recap: [
    'Every argument that mentions T votes for what T is.',
    '<code>NoInfer&lt;T&gt;</code> checks an argument without letting it vote.',
    '<code>&lt;const T&gt;</code> infers literal and tuple types; <code>&lt;T = X&gt;</code> sets a default.',
    'Inference is all or nothing per call: use a curried generic for partial inference.',
    'Builders can grow their type parameter with each method call.'
  ],
  exercises: [
    {
      id: 'it-select',
      title: 'A select with a safe default',
      instructions: `<p>Write <code>select(options, initial)</code>: <code>options</code> is an array of strings and the result is an object <code>{ options, value }</code> where <code>value</code> starts as <code>initial</code>. The type of <code>value</code> must be the union of the options (use a <code>const</code> type parameter), and <code>initial</code> must be one of them without widening the union.</p>`,
      starter: ts`function select(options: string[], initial: string) {
  return { options, value: initial };
}`,
      hint: 'function select<const T extends string>(options: readonly T[], initial: NoInfer<T>) { return { options, value: initial as T }; }',
      solution: ts`function select<const T extends string>(options: readonly T[], initial: NoInfer<T>): { options: readonly T[]; value: T } {
  return { options, value: initial };
}`,
      tests: ts`
const s = select(["small", "medium", "large"], "medium");
test('value', () => assertEqual(s.value, "medium"));
// @check: value is the union of the options
typeIs<Equal<typeof s.value, "small" | "medium" | "large">>();
// @ts-expect-error
() => { select(["a", "b"], "c"); };
// @end
`
    },
    {
      id: 'it-form',
      title: 'A builder for form fields',
      instructions: `<p>Write <code>class Form&lt;T extends object = {}&gt;</code> with <code>text&lt;K extends string&gt;(name: K)</code> (adds a <code>string</code> field), <code>number&lt;K extends string&gt;(name: K)</code> (adds a <code>number</code> field) and <code>defaults(): T</code>, which returns <code>""</code> for text fields and <code>0</code> for number fields. The type of <code>defaults()</code> must list every field.</p>`,
      starter: ts`class Form<T extends object = {}> {
  private fields: Record<string, string | number> = {};
}`,
      hint: 'text<K extends string>(name: K): Form<T & { [P in K]: string }> { this.fields[name] = ""; return this as any; }',
      solution: ts`class Form<T extends object = {}> {
  private fields: Record<string, string | number> = {};

  text<K extends string>(name: K): Form<T & { [P in K]: string }> {
    this.fields[name] = "";
    return this as any;
  }

  number<K extends string>(name: K): Form<T & { [P in K]: number }> {
    this.fields[name] = 0;
    return this as any;
  }

  defaults(): T {
    return { ...this.fields } as T;
  }
}`,
      tests: ts`
const d = new Form().text("name").number("age").text("email").defaults();
test('defaults', () => assertEqual(d, { name: "", age: 0, email: "" }));
// @check: the type lists every field
typeIs<Equal<typeof d.age, number>>();
typeIs<Equal<typeof d.email, string>>();
// @ts-expect-error
() => { d.phone; };
// @end
`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>same(1, 2)</code> for <code>function same&lt;T&gt;(a: T, b: T): T</code>?', options: ['number', '1', '1 | 2', 'unknown'], answer: 2, explain: 'Both arguments are candidates and the literals stay narrow.' },
    { q: 'What does <code>NoInfer&lt;T&gt;</code> do to a parameter?', options: ['Turns off checking', 'Keeps it checked, but it no longer helps infer T', 'Makes it optional', 'Makes T unknown'], answer: 1, explain: 'It removes that argument from the vote.' },
    { q: 'Can you write <code>f&lt;string&gt;(...)</code> for a function with two type parameters and infer the second?', options: ['Yes', 'No: it is all or nothing, unless the second has a default', 'Only with const', 'Only in classes'], answer: 1, explain: 'That is why libraries use curried generics.' },
    { q: 'What does <code>&lt;const T extends readonly unknown[]&gt;</code> infer for <code>(1, "a")</code>?', options: ['(string | number)[]', 'readonly [1, "a"]', 'unknown[]', '[number, string]'], answer: 1, explain: 'It infers as if the caller wrote as const.' }
  ],
  project: {
    id: 'it-project',
    title: 'Project: A typed SQL-ish select builder',
    instructions: `<p>Build a small query builder over an array of rows whose result type follows the columns you pick:</p>
      <ul>
        <li><code>from(rows)</code> returns a <code>Query&lt;Row, Row&gt;</code> (all columns).</li>
        <li><code>select(...cols)</code>: keep only those columns. The result type becomes <code>Pick&lt;Row, K&gt;</code>; column names must be keys of the row.</li>
        <li><code>where(col, value)</code>: keep rows where <code>row[col] === value</code>; <code>value</code> must have the type of that column (use <code>NoInfer</code> or indexed access).</li>
        <li><code>orderBy(col)</code>: sort ascending by that column (numbers or strings).</li>
        <li><code>run()</code> returns the result rows.</li>
      </ul>`,
    starter: ts`class Query<Row, Out> {
  constructor(private rows: Row[], private cols: (keyof Row)[] | null = null) {}
}

function from<Row>(rows: Row[]): Query<Row, Row> {
  return new Query(rows);
}`,
    hint: 'select<K extends keyof Row>(...cols: K[]): Query<Row, Pick<Row, K>>. where<K extends keyof Row>(col: K, value: Row[K]). run: map each row to an object with only the chosen columns.',
    solution: ts`class Query<Row, Out> {
  constructor(private rows: Row[], private cols: (keyof Row)[] | null = null) {}

  select<K extends keyof Row>(...cols: K[]): Query<Row, Pick<Row, K>> {
    return new Query<Row, Pick<Row, K>>(this.rows, cols);
  }

  where<K extends keyof Row>(col: K, value: Row[K]): Query<Row, Out> {
    return new Query<Row, Out>(this.rows.filter((r) => r[col] === value), this.cols);
  }

  orderBy<K extends keyof Row>(col: K): Query<Row, Out> {
    const sorted = [...this.rows].sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0));
    return new Query<Row, Out>(sorted, this.cols);
  }

  run(): Out[] {
    const cols = this.cols;
    if (!cols) return this.rows.map((r) => ({ ...r }) as unknown as Out);
    return this.rows.map((r) => {
      const out = {} as Record<keyof Row, unknown>;
      for (const c of cols) out[c] = r[c];
      return out as unknown as Out;
    });
  }
}

function from<Row>(rows: Row[]): Query<Row, Row> {
  return new Query(rows);
}`,
    tests: ts`
const books = [
  { title: "Dune", year: 1965, genre: "sf" },
  { title: "Emma", year: 1815, genre: "classic" },
  { title: "Neuromancer", year: 1984, genre: "sf" }
];
const sf = from(books).where("genre", "sf").select("title", "year").orderBy("year").run();
test('runs', () => assertEqual(sf, [{ title: "Dune", year: 1965 }, { title: "Neuromancer", year: 1984 }]));
test('all columns', () => assertEqual(from(books).orderBy("title").run()[0].title, "Dune"));
// @check: the result type follows the selected columns
typeIs<Equal<typeof sf, { title: string; year: number }[]>>();
// @ts-expect-error
() => { from(books).select("author"); };
// @ts-expect-error
() => { from(books).where("year", "1965"); };
// @end
`
  }
});
