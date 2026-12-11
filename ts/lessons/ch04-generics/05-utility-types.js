window.LESSONS.push({
  id: 'utility-types',
  title: 'Built-in Utility Types',
  summary: 'TypeScript ships generic types that transform other types: Partial, Required, Readonly, Pick, Omit, Record, Exclude, Extract, NonNullable, ReturnType, Parameters, Awaited and more.',
  sections: [
    {
      heading: 'Types that make types',
      html: `
        <p>A <b>utility type</b> is a generic type in the standard library that takes a type and returns a changed version of it. They save you from rewriting near-copies of your types: an "update" version where everything is optional, a "public" version without the password, and so on.</p>
        <p>They are not magic. Every one is a few lines of TypeScript, written with the tools you will learn in Chapter 5. For now, learn what each one does.</p>`
    },
    {
      heading: 'Partial, Required, Readonly',
      html: `
        <table class="ty-table">
          <tr><th>Utility</th><th>Does</th><th>Typical use</th></tr>
          <tr><td><code>Partial&lt;T&gt;</code></td><td>every property optional</td><td>updates, patches, options</td></tr>
          <tr><td><code>Required&lt;T&gt;</code></td><td>every property required</td><td>settings after defaults are filled in</td></tr>
          <tr><td><code>Readonly&lt;T&gt;</code></td><td>every property readonly</td><td>frozen state, config</td></tr>
        </table>`,
      examples: [
        {
          code: ts`type Todo = { id: number; title: string; done: boolean };

function update(todo: Todo, patch: Partial<Todo>): Todo {
  return { ...todo, ...patch };
}

const t: Readonly<Todo> = { id: 1, title: "Learn TS", done: false };
console.log(update(t, { done: true }));
t.done = true;            // error: done is read-only`,
          expectError: true
        },
        {
          code: ts`type Options = { port?: number; host?: string; verbose?: boolean };

const DEFAULTS: Required<Options> = { port: 8080, host: "localhost", verbose: false };

function resolve(opts: Options): Required<Options> {
  return { ...DEFAULTS, ...opts };
}

const o = resolve({ port: 3000 });
console.log(o.port, o.host.toUpperCase());   // host is a plain string now`,
          expect: '3000 LOCALHOST'
        }
      ]
    },
    {
      heading: 'Pick and Omit',
      html: `
        <p><code>Pick&lt;T, Keys&gt;</code> keeps only the listed properties. <code>Omit&lt;T, Keys&gt;</code> removes them. Use whichever list is shorter. <code>Pick</code> checks that the keys exist; <code>Omit</code> accepts any key, so typos there go unnoticed.</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; email: string; passwordHash: string };

type PublicUser = Omit<User, "passwordHash">;
type UserPreview = Pick<User, "id" | "name">;

function toPublic(u: User): PublicUser {
  const { passwordHash, ...rest } = u;
  return rest;
}

const preview: UserPreview = { id: 1, name: "Ada" };
console.log(toPublic({ id: 1, name: "Ada", email: "ada@x.dev", passwordHash: "###" }), preview.name);`,
          expect: '{ id: 1, name: \'Ada\', email: \'ada@x.dev\' } Ada'
        }
      ]
    },
    {
      heading: 'Record',
      html: `
        <p><code>Record&lt;Keys, Value&gt;</code> builds an object type with the given keys, all with the same value type. With a union of literal keys it is <b>exhaustive</b>: forget one key and you get an error, which makes it great for lookup tables.</p>`,
      examples: [
        {
          code: ts`type Status = "idle" | "loading" | "error";

const label: Record<Status, string> = {
  idle: "Ready",
  loading: "Please wait…",
  error: "Something went wrong"
};

const counts: Record<string, number> = {};
for (const word of "a b a c a".split(" ")) counts[word] = (counts[word] ?? 0) + 1;

console.log(label.loading, counts);`,
          expect: 'Please wait… { a: 3, b: 1, c: 1 }'
        }
      ]
    },
    {
      heading: 'Exclude, Extract, NonNullable',
      html: `
        <p>These work on <b>unions</b>:</p>
        <ul>
          <li><code>Exclude&lt;U, X&gt;</code>: remove the members of U that are assignable to X</li>
          <li><code>Extract&lt;U, X&gt;</code>: keep only the members of U that are assignable to X</li>
          <li><code>NonNullable&lt;T&gt;</code>: remove <code>null</code> and <code>undefined</code></li>
        </ul>
        <p><code>Extract</code> is especially handy with discriminated unions: <code>Extract&lt;Shape, { kind: "circle" }&gt;</code> picks the circle variant.</p>`,
      examples: [
        {
          code: ts`type Shape =
  | { kind: "circle"; r: number }
  | { kind: "square"; size: number }
  | { kind: "line"; length: number };

type Circle = Extract<Shape, { kind: "circle" }>;
type Area = Exclude<Shape, { kind: "line" }>;
type MaybeName = string | null | undefined;
type Name = NonNullable<MaybeName>;          // string

function area(s: Area): number {
  return s.kind === "circle" ? Math.PI * s.r ** 2 : s.size ** 2;
}
const c: Circle = { kind: "circle", r: 1 };
const n: Name = "Ada";
console.log(area(c).toFixed(2), area({ kind: "square", size: 3 }), n);`,
          expect: '3.14 9 Ada'
        }
      ]
    },
    {
      heading: 'ReturnType, Parameters, Awaited',
      html: `
        <p>These read types out of <b>functions</b> and <b>promises</b>, which is perfect when a library gives you a function but not its types:</p>
        <ul>
          <li><code>ReturnType&lt;typeof fn&gt;</code>: what fn returns</li>
          <li><code>Parameters&lt;typeof fn&gt;</code>: a tuple of fn's parameter types</li>
          <li><code>Awaited&lt;P&gt;</code>: the value a promise resolves to (unwrapping nested promises)</li>
        </ul>`,
      examples: [
        {
          code: ts`function createUser(name: string, age: number) {
  return { id: Math.floor(age * 1000), name, age, createdAt: "2026-01-01" };
}
async function loadScore(id: number) {
  return { id, score: 99 };
}

type User = ReturnType<typeof createUser>;
type CreateArgs = Parameters<typeof createUser>;            // [name: string, age: number]
type Score = Awaited<ReturnType<typeof loadScore>>;         // { id: number; score: number }

const args: CreateArgs = ["Ada", 36];
const u: User = createUser(...args);
const s: Score = { id: 1, score: 50 };
console.log(u.name, u.age, s.score);`,
          expect: 'Ada 36 50'
        }
      ]
    },
    {
      heading: 'More you will meet',
      html: `
        <table class="ty-table">
          <tr><th>Utility</th><th>Gives</th></tr>
          <tr><td><code>ConstructorParameters&lt;typeof C&gt;</code></td><td>a class constructor's parameter tuple</td></tr>
          <tr><td><code>InstanceType&lt;typeof C&gt;</code></td><td>the instance type a class creates</td></tr>
          <tr><td><code>NoInfer&lt;T&gt;</code></td><td>stops TypeScript inferring T from this spot</td></tr>
          <tr><td><code>Uppercase</code>, <code>Lowercase</code>, <code>Capitalize</code>, <code>Uncapitalize</code></td><td>change string literal types (Chapter 5)</td></tr>
          <tr><td><code>ThisParameterType</code>, <code>OmitThisParameter</code></td><td>work with a function's <code>this</code> type</td></tr>
        </table>
        <p>Utility types <b>compose</b>: <code>Partial&lt;Pick&lt;User, "name" | "email"&gt;&gt;</code> means "optionally the name and email of a user".</p>`,
      examples: [
        {
          code: ts`class Point {
  constructor(public x: number, public y: number) {}
}
type PointArgs = ConstructorParameters<typeof Point>;   // [x: number, y: number]
type P = InstanceType<typeof Point>;                     // Point

function make(...args: PointArgs): P { return new Point(...args); }

function pick<T extends string>(options: T[], fallback: NoInfer<T>): T {
  return options[0] ?? fallback;
}
console.log(make(1, 2).x, pick(["red", "blue"], "red"));
pick(["red", "blue"], "green");     // error: green is not one of the options`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>ReturnType&lt;createUser&gt;</code>. It needs a type: <code>ReturnType&lt;typeof createUser&gt;</code>.',
    'Expecting <code>Omit</code> to catch misspelled keys. It does not; <code>Pick</code> does.',
    'Thinking <code>Readonly</code> or <code>Partial</code> go deep. They change only the top level.',
    'Using <code>Record&lt;string, T&gt;</code> and forgetting that a missing key still reads as <code>T</code> (turn on <code>noUncheckedIndexedAccess</code> to get <code>T | undefined</code>).'
  ],
  recap: [
    'Partial / Required / Readonly change every property\'s modifiers (top level only).',
    'Pick keeps keys, Omit removes them, Record builds a key → value map.',
    'Exclude / Extract / NonNullable filter unions.',
    'ReturnType / Parameters / Awaited / InstanceType read types out of functions, promises and classes.',
    'They compose: <code>Partial&lt;Pick&lt;T, K&gt;&gt;</code>.'
  ],
  exercises: [
    {
      id: 'ut-profile',
      title: 'Shape a profile type',
      instructions: `<p>Using utility types on <code>Account</code> (no retyping properties):</p>
        <ul>
          <li><code>AccountUpdate</code>: optional <code>name</code> and <code>email</code> only</li>
          <li><code>SafeAccount</code>: everything except <code>password</code>, read-only</li>
          <li><code>Role</code>: the <code>role</code> property type without <code>"owner"</code></li>
        </ul>`,
      starter: ts`type Account = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "owner" | "admin" | "member";
};

type AccountUpdate = any;
type SafeAccount = any;
type Role = any;`,
      hint: 'Partial<Pick<Account, "name" | "email">>, Readonly<Omit<Account, "password">>, Exclude<Account["role"], "owner">',
      solution: ts`type Account = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "owner" | "admin" | "member";
};

type AccountUpdate = Partial<Pick<Account, "name" | "email">>;
type SafeAccount = Readonly<Omit<Account, "password">>;
type Role = Exclude<Account["role"], "owner">;`,
      tests: ts`
// @check: AccountUpdate
typeIs<Equal<AccountUpdate, { name?: string; email?: string }>>();
// @check: SafeAccount
typeIs<Equal<SafeAccount, { readonly id: number; readonly name: string; readonly email: string; readonly role: "owner" | "admin" | "member" }>>();
// @check: Role
typeIs<Equal<Role, "admin" | "member">>();
// @end
`
    },
    {
      id: 'ut-lookup',
      title: 'An exhaustive lookup',
      instructions: `<p>Type <code>ICONS</code> as a <code>Record</code> from <code>FileKind</code> to <code>string</code>, so a missing kind is a type error. Then add the missing <code>"video"</code> icon <code>"🎬"</code> and write <code>iconFor(kind: FileKind): string</code>.</p>`,
      starter: ts`type FileKind = "image" | "audio" | "video" | "text";

const ICONS = {
  image: "🖼",
  audio: "🎵",
  text: "📄"
};`,
      hint: 'const ICONS: Record<FileKind, string> = { ... video: "🎬" ... }',
      solution: ts`type FileKind = "image" | "audio" | "video" | "text";

const ICONS: Record<FileKind, string> = {
  image: "🖼",
  audio: "🎵",
  video: "🎬",
  text: "📄"
};

function iconFor(kind: FileKind): string {
  return ICONS[kind];
}`,
      tests: ts`
// @check: ICONS is a Record over FileKind
typeIs<Equal<typeof ICONS, Record<FileKind, string>>>();
// @end
test('iconFor', () => { assertEqual(iconFor("video"), "🎬"); assertEqual(iconFor("text"), "📄"); });
`
    },
    {
      id: 'ut-wrap',
      title: 'Wrap any function',
      instructions: `<p>Write <code>withLogging&lt;F extends (...args: any[]) =&gt; any&gt;(fn: F, log: string[])</code> that returns a function with the <b>same parameters and return type</b> as <code>fn</code>. Each call pushes <code>"call(" + args.join(", ") + ")"</code> to <code>log</code>, then returns fn's result. Use <code>Parameters</code> and <code>ReturnType</code>.</p>`,
      starter: ts`function withLogging(fn: any, log: string[]): any {
  return fn;
}`,
      hint: 'return (...args: Parameters<F>): ReturnType<F> => { log.push(...); return fn(...args); };',
      solution: ts`function withLogging<F extends (...args: any[]) => any>(fn: F, log: string[]) {
  return (...args: Parameters<F>): ReturnType<F> => {
    log.push("call(" + args.join(", ") + ")");
    return fn(...args);
  };
}`,
      tests: ts`
const log: string[] = [];
const add = (a: number, b: number) => a + b;
const loggedAdd = withLogging(add, log);
// @check: the wrapper keeps the signature
typeIs<Equal<Parameters<typeof loggedAdd>, [a: number, b: number]>>();
typeIs<Equal<ReturnType<typeof loggedAdd>, number>>();
() => {
  // @ts-expect-error
  loggedAdd("1", 2);
};
// @end
test('logs and returns', () => { assertEqual(loggedAdd(2, 3), 5); assertEqual(log, ["call(2, 3)"]); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>Partial&lt;T&gt;</code> do?',
      options: ['Removes properties', 'Makes every property optional', 'Makes T readonly', 'Picks some keys'],
      answer: 1,
      explain: 'Every property gets a ?.'
    },
    {
      q: 'Which utility notices a misspelled key?',
      options: ['Omit', 'Pick', 'Both', 'Neither'],
      answer: 1,
      explain: 'Pick constrains keys to keyof T; Omit accepts any key.'
    },
    {
      q: 'What is <code>Exclude&lt;"a" | "b" | "c", "a"&gt;</code>?',
      options: ['"a"', '"b" | "c"', '"a" | "b" | "c"', 'never'],
      answer: 1,
      explain: 'Exclude removes the matching union members.'
    },
    {
      q: 'How do you get the return type of a function value <code>load</code>?',
      options: ['ReturnType<load>', 'ReturnType<typeof load>', 'typeof load()', 'Awaited<load>'],
      answer: 1,
      explain: 'Utility types need types; typeof turns the value into one.'
    },
    {
      q: 'Is <code>Readonly&lt;T&gt;</code> deep?',
      options: ['Yes', 'No, only the top-level properties become readonly', 'Only for arrays', 'Only with strict'],
      answer: 1,
      explain: 'Nested objects stay mutable. A DeepReadonly needs a recursive type (Chapter 5).'
    }
  ],
  project: {
    id: 'ut-crud',
    title: 'Project: A typed in-memory API',
    instructions: `<p>Build a small CRUD store for <code>Product</code>, typed entirely with utility types:</p>
      <ol>
        <li><code>type NewProduct = Omit&lt;Product, "id" | "createdAt"&gt;</code> and <code>type ProductPatch = Partial&lt;NewProduct&gt;</code>.</li>
        <li><code>createStore()</code> returns <code>{ create, update, remove, list, summary }</code>:
          <ul>
            <li><code>create(data: NewProduct): Product</code>: ids start at 1; <code>createdAt</code> is the creation counter (1, 2, 3…)</li>
            <li><code>update(id: number, patch: ProductPatch): Product | undefined</code></li>
            <li><code>remove(id: number): boolean</code></li>
            <li><code>list(): ReadonlyArray&lt;Readonly&lt;Product&gt;&gt;</code></li>
            <li><code>summary(): Record&lt;Product["category"], number&gt;</code>: how many products per category (all categories present, 0 if none)</li>
          </ul>
        </li>
      </ol>`,
    starter: ts`type Product = {
  id: number;
  name: string;
  price: number;
  category: "books" | "games" | "music";
  createdAt: number;
};
`,
    hint: 'Keep let nextId = 1 and a Product[]. update: find the index, then items[i] = { ...items[i], ...patch }. summary: start from { books: 0, games: 0, music: 0 }.',
    solution: ts`type Product = {
  id: number;
  name: string;
  price: number;
  category: "books" | "games" | "music";
  createdAt: number;
};

type NewProduct = Omit<Product, "id" | "createdAt">;
type ProductPatch = Partial<NewProduct>;

function createStore() {
  let nextId = 1;
  let items: Product[] = [];
  return {
    create(data: NewProduct): Product {
      const p: Product = { ...data, id: nextId, createdAt: nextId };
      nextId++;
      items.push(p);
      return p;
    },
    update(id: number, patch: ProductPatch): Product | undefined {
      const i = items.findIndex((p) => p.id === id);
      if (i === -1) return undefined;
      items[i] = { ...items[i], ...patch };
      return items[i];
    },
    remove(id: number): boolean {
      const before = items.length;
      items = items.filter((p) => p.id !== id);
      return items.length < before;
    },
    list(): ReadonlyArray<Readonly<Product>> {
      return items;
    },
    summary(): Record<Product["category"], number> {
      const out: Record<Product["category"], number> = { books: 0, games: 0, music: 0 };
      for (const p of items) out[p.category]++;
      return out;
    }
  };
}`,
    tests: ts`
// @check: NewProduct and ProductPatch
typeIs<Equal<NewProduct, { name: string; price: number; category: "books" | "games" | "music" }>>();
typeIs<Equal<ProductPatch, { name?: string; price?: number; category?: "books" | "games" | "music" }>>();
const store = createStore();
// @check: create rejects an id
// @ts-expect-error
store.create({ id: 5, name: "x", price: 1, category: "books" });
// @check: list is read-only
() => {
  // @ts-expect-error
  store.list()[0].price = 0;
};
// @end
test('create and list', () => {
  const s = createStore();
  const a = s.create({ name: "Dune", price: 10, category: "books" });
  s.create({ name: "Chess", price: 20, category: "games" });
  assertEqual(a, { name: "Dune", price: 10, category: "books", id: 1, createdAt: 1 });
  assertEqual(s.list().length, 2);
});
test('update and remove', () => {
  const s = createStore();
  s.create({ name: "Dune", price: 10, category: "books" });
  assertEqual(s.update(1, { price: 12 })?.price, 12);
  assertEqual(s.update(9, { price: 1 }), undefined);
  assertEqual(s.remove(1), true);
  assertEqual(s.remove(1), false);
});
test('summary', () => {
  const s = createStore();
  s.create({ name: "A", price: 1, category: "music" });
  s.create({ name: "B", price: 1, category: "music" });
  assertEqual(s.summary(), { books: 0, games: 0, music: 2 });
});
`,
    stretch: [
      'Add <code>find(where: Partial&lt;NewProduct&gt;)</code> that returns every product matching all the given fields.',
      'Add a <code>tags: string[]</code> field and see that <code>Readonly</code> does not stop <code>list()[0].tags.push(...)</code>. Why?'
    ]
  }
});
