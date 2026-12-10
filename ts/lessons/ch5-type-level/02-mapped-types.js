window.LESSONS.push({
  id: 'mapped-types',
  title: 'Mapped Types',
  summary: 'Loop over keys to build new object types: [K in keyof T], adding and removing readonly and ?, renaming keys with as, and filtering keys out.',
  sections: [
    {
      heading: 'A loop over keys',
      html: `
        <p>A <b>mapped type</b> builds an object type by looping over a union of keys:</p>
        <pre>type Flags = { [K in "dark" | "beta" | "sound"]: boolean };
// { dark: boolean; beta: boolean; sound: boolean }</pre>
        <p>The syntax looks like an index signature, but with <code>in</code>: for each <code>K</code> in the union, make a property <code>K</code> with the type on the right. The right side can use <code>K</code>.</p>`,
      examples: [
        {
          code: ts`type Feature = "dark" | "beta" | "sound";
type Flags = { [K in Feature]: boolean };
type Labels = { [K in Feature]: \`Feature \${K}\` };

const flags: Flags = { dark: true, beta: false, sound: true };
const labels: Labels = { dark: "Feature dark", beta: "Feature beta", sound: "Feature sound" };
console.log(flags.dark, labels.beta);`,
          expect: 'true Feature beta'
        }
      ]
    },
    {
      heading: 'Mapping over keyof T',
      html: `
        <p>Most mapped types loop over the keys of an existing type: <code>[K in keyof T]</code>, and use <code>T[K]</code> for the original property type. This is how <code>Partial</code>, <code>Readonly</code> and friends are written:</p>
        <pre>type Partial&lt;T&gt;  = { [K in keyof T]?: T[K] };
type Readonly&lt;T&gt; = { readonly [K in keyof T]: T[K] };
type Record&lt;K extends keyof any, V&gt; = { [P in K]: V };</pre>
        <p>A mapped type over <code>keyof T</code> is <b>homomorphic</b>: it keeps the original optional and readonly modifiers unless you change them.</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; email?: string };

type Nullable<T> = { [K in keyof T]: T[K] | null };
type Getters<T> = { [K in keyof T]: () => T[K] };
type Validators<T> = { [K in keyof T]: (value: T[K]) => boolean };

const draft: Nullable<User> = { id: null, name: "Ada" };
const check: Validators<User> = {
  id: (v) => v > 0,
  name: (v) => v.length > 0,
  email: (v) => v === undefined || v.includes("@")
};
// email stayed optional (homomorphic mapping keeps ?), so call it with ?.
console.log(draft.id, check.name("Ada"), check.email?.("nope"));`,
          expect: 'null true false'
        }
      ]
    },
    {
      heading: 'Adding and removing modifiers',
      html: `
        <p>Put <code>+</code> or <code>-</code> in front of <code>readonly</code> or <code>?</code> to add or remove them. <code>+</code> is the default, so you mostly see <code>-</code>:</p>
        <pre>type Mutable&lt;T&gt;  = { -readonly [K in keyof T]: T[K] };
type Required&lt;T&gt; = { [K in keyof T]-?: T[K] };</pre>`,
      examples: [
        {
          code: ts`type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Concrete<T> = { [K in keyof T]-?: T[K] };

type Config = { readonly host: string; readonly port?: number };

const c: Mutable<Config> = { host: "a" };
c.host = "b";                                   // fine: readonly removed

const full: Concrete<Config> = { host: "x" };   // error: port is now required`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Renaming keys with as',
      html: `
        <p>A mapped type can <b>rename</b> each key with an <code>as</code> clause. Combined with template literal types (next lesson) this makes getters, setters and event handler names:</p>
        <pre>type Getters&lt;T&gt; = { [K in keyof T as \`get\${Capitalize&lt;string &amp; K&gt;}\`]: () =&gt; T[K] };</pre>
        <p><code>string &amp; K</code> is needed because keys may also be numbers or symbols, and <code>Capitalize</code> only takes strings.</p>`,
      examples: [
        {
          code: ts`type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };

type Person = { name: string; age: number };

function makeGetters(p: Person): Getters<Person> {
  return { getName: () => p.name, getAge: () => p.age };
}

const g = makeGetters({ name: "Ada", age: 36 });
console.log(g.getName(), g.getAge());`,
          expect: 'Ada 36'
        }
      ]
    },
    {
      heading: 'Filtering keys out',
      html: `
        <p>If the <code>as</code> clause gives <code>never</code>, that key is <b>dropped</b>. With a conditional type you can keep only the properties of a certain type:</p>`,
      examples: [
        {
          code: ts`type PickByType<T, V> = { [K in keyof T as T[K] extends V ? K : never]: T[K] };
type OmitFunctions<T> = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };

type Product = { id: number; name: string; price: number; save(): void };

type Numbers = PickByType<Product, number>;   // { id: number; price: number }
type Data = OmitFunctions<Product>;           // { id; name; price }

const n: Numbers = { id: 1, price: 9.5 };
const d: Data = { id: 1, name: "Pen", price: 2 };
console.log(Object.keys(n), Object.keys(d));`,
          expect: "[ 'id', 'price' ] [ 'id', 'name', 'price' ]"
        }
      ]
    },
    {
      heading: 'Mapping over unions of objects',
      html: `
        <p>The key list does not have to come from <code>keyof</code>. You can map over a union of objects and use a property as the new key. This turns a list of event types into a lookup table:</p>`,
      examples: [
        {
          code: ts`type Event =
  | { type: "login"; user: string }
  | { type: "logout" }
  | { type: "purchase"; amount: number };

type Handlers = { [E in Event as E["type"]]: (event: E) => string };

const handlers: Handlers = {
  login: (e) => "welcome " + e.user,
  logout: () => "bye",
  purchase: (e) => "paid " + e.amount.toFixed(2)
};
console.log(handlers.login({ type: "login", user: "Ada" }), handlers.purchase({ type: "purchase", amount: 3 }));`,
          expect: 'welcome Ada paid 3.00'
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>{ [K in T]: ... }</code> when you meant <code>{ [K in keyof T]: ... }</code>.',
    'Forgetting <code>string &amp; K</code> before <code>Capitalize</code> in a key rename.',
    'Expecting mapped types to change nested objects. They map one level; go deeper with recursion (lesson 4).',
    'Mixing up <code>-?</code> (removes optional) and <code>?</code> (adds it).'
  ],
  recap: [
    '<code>{ [K in Keys]: Type }</code> loops over a union of keys.',
    '<code>[K in keyof T]: T[K]</code> copies a type; change the right side to transform values.',
    '<code>+/-readonly</code> and <code>+/-?</code> add or remove modifiers.',
    '<code>as NewKey</code> renames; <code>as never</code> drops the key.',
    'Partial, Required, Readonly, Pick and Record are all mapped types.'
  ],
  exercises: [
    {
      id: 'mt-my-partial',
      title: 'Write your own Partial and Readonly',
      instructions: `<p>Without using the built-ins, write <code>MyPartial&lt;T&gt;</code>, <code>MyReadonly&lt;T&gt;</code> and <code>MyPick&lt;T, K extends keyof T&gt;</code>.</p>`,
      starter: ts`type MyPartial<T> = T;
type MyReadonly<T> = T;
type MyPick<T, K extends keyof T> = T;`,
      hint: '{ [P in keyof T]?: T[P] }, { readonly [P in keyof T]: T[P] }, { [P in K]: T[P] }',
      solution: ts`type MyPartial<T> = { [P in keyof T]?: T[P] };
type MyReadonly<T> = { readonly [P in keyof T]: T[P] };
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };`,
      tests: ts`
type Todo = { title: string; done: boolean; tags: string[] };
// @check: MyPartial
typeIs<Equal<MyPartial<Todo>, Partial<Todo>>>();
// @check: MyReadonly
typeIs<Equal<MyReadonly<Todo>, Readonly<Todo>>>();
// @check: MyPick
typeIs<Equal<MyPick<Todo, "title" | "done">, { title: string; done: boolean }>>();
// @end
test('no built-ins', () => assert(!/\b(Partial|Readonly|Pick)</.test(source), 'Write the mapped types yourself.'));
`
    },
    {
      id: 'mt-setters',
      title: 'Setters from a type',
      instructions: `<p>Write <code>type Setters&lt;T&gt;</code> that turns <code>{ name: string; age: number }</code> into <code>{ setName: (value: string) =&gt; void; setAge: (value: number) =&gt; void }</code>.</p>`,
      starter: ts`type Setters<T> = {};`,
      hint: '{ [K in keyof T as `set${Capitalize<string & K>}`]: (value: T[K]) => void }',
      solution: ts`type Setters<T> = { [K in keyof T as \`set\${Capitalize<string & K>}\`]: (value: T[K]) => void };`,
      tests: ts`
// @check: Setters
typeIs<Equal<Setters<{ name: string; age: number }>, { setName: (value: string) => void; setAge: (value: number) => void }>>();
// @end
`
    },
    {
      id: 'mt-optional-keys',
      title: 'Which keys are optional?',
      instructions: `<p>Write <code>type OptionalKeys&lt;T&gt;</code>: the union of keys that are optional in T. Hint: a key K is optional when <code>{}</code> is assignable to <code>Pick&lt;T, K&gt;</code>.</p>`,
      starter: ts`type OptionalKeys<T> = keyof T;`,
      hint: '{ [K in keyof T]-?: {} extends Pick<T, K> ? K : never }[keyof T]',
      solution: ts`type OptionalKeys<T> = { [K in keyof T]-?: {} extends Pick<T, K> ? K : never }[keyof T];`,
      tests: ts`
// @check: finds the optional keys
typeIs<Equal<OptionalKeys<{ a: number; b?: string; c?: boolean }>, "b" | "c">>();
// @check: none gives never
typeIs<Equal<OptionalKeys<{ a: number }>, never>>();
// @end
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>{ [K in "a" | "b"]: number }</code> produce?',
      options: ['An index signature', '{ a: number; b: number }', 'number[]', '"a" | "b"'],
      answer: 1,
      explain: 'One property per member of the key union.'
    },
    {
      q: 'What does <code>-?</code> do in a mapped type?',
      options: ['Makes properties optional', 'Removes the optional modifier', 'Deletes the property', 'Nothing'],
      answer: 1,
      explain: 'Minus removes a modifier; that is how Required works.'
    },
    {
      q: 'In <code>[K in keyof T as X]</code>, what happens when X is <code>never</code>?',
      options: ['Error', 'The property is dropped', 'The key becomes "never"', 'The type becomes never'],
      answer: 1,
      explain: 'Remapping to never filters the key out.'
    },
    {
      q: 'Why write <code>Capitalize&lt;string &amp; K&gt;</code>?',
      options: ['For speed', 'Because keys can also be numbers or symbols; Capitalize needs a string', 'It makes K optional', 'It is a typo'],
      answer: 1,
      explain: 'string & K keeps only the string keys.'
    }
  ],
  project: {
    id: 'mt-forms',
    title: 'Project: Form state from a model',
    instructions: `<p>From one model type, derive every type a form needs, then implement a helper.</p>
      <pre>type Signup = { email: string; age: number; terms: boolean };</pre>
      <ol>
        <li><code>type Touched&lt;T&gt;</code>: every key mapped to <code>boolean</code>.</li>
        <li><code>type Errors&lt;T&gt;</code>: every key optional, value <code>string</code>.</li>
        <li><code>type Rules&lt;T&gt;</code>: every key mapped to <code>(value: T[K]) =&gt; string | null</code> (an error message or null).</li>
        <li><code>type FormState&lt;T&gt; = { values: T; touched: Touched&lt;T&gt;; errors: Errors&lt;T&gt; }</code>.</li>
        <li><code>validateForm&lt;T extends object&gt;(values: T, rules: Rules&lt;T&gt;): Errors&lt;T&gt;</code>: run every rule, keep the messages.</li>
        <li><code>touchAll&lt;T extends object&gt;(values: T): Touched&lt;T&gt;</code>: every key true.</li>
      </ol>`,
    starter: ts`type Signup = { email: string; age: number; terms: boolean };
`,
    hint: 'Loop with for (const key of Object.keys(values) as (keyof T)[]). Inside, rules[key](values[key]) type-checks.',
    solution: ts`type Signup = { email: string; age: number; terms: boolean };

type Touched<T> = { [K in keyof T]: boolean };
type Errors<T> = { [K in keyof T]?: string };
type Rules<T> = { [K in keyof T]: (value: T[K]) => string | null };
type FormState<T> = { values: T; touched: Touched<T>; errors: Errors<T> };

function validateForm<T extends object>(values: T, rules: Rules<T>): Errors<T> {
  const errors: Errors<T> = {};
  for (const key of Object.keys(values) as (keyof T)[]) {
    const message = rules[key](values[key]);
    if (message !== null) errors[key] = message;
  }
  return errors;
}

function touchAll<T extends object>(values: T): Touched<T> {
  const out = {} as Touched<T>;
  for (const key of Object.keys(values) as (keyof T)[]) out[key] = true;
  return out;
}`,
    tests: ts`
const rules: Rules<Signup> = {
  email: (v) => (v.includes("@") ? null : "Invalid email"),
  age: (v) => (v >= 13 ? null : "Too young"),
  terms: (v) => (v ? null : "Please accept")
};
// @check: derived types
typeIs<Equal<Touched<Signup>, { email: boolean; age: boolean; terms: boolean }>>();
typeIs<Equal<Errors<Signup>, { email?: string; age?: string; terms?: string }>>();
typeIs<Equal<Parameters<Rules<Signup>["age"]>, [value: number]>>();
// @check: FormState fits together
const state: FormState<Signup> = { values: { email: "", age: 0, terms: false }, touched: touchAll({ email: "", age: 0, terms: false }), errors: {} };
// @end
test('validateForm', () => {
  assertEqual(validateForm({ email: "a", age: 10, terms: true }, rules), { email: "Invalid email", age: "Too young" });
  assertEqual(validateForm({ email: "a@b", age: 20, terms: true }, rules), {});
});
test('touchAll', () => assertEqual(state.touched, { email: true, age: true, terms: true }));
`,
    stretch: [
      'Add <code>type Dirty&lt;T&gt;</code> and a <code>diff(before, after)</code> that marks changed fields.',
      'Make <code>Rules</code> optional per key and skip missing rules.'
    ]
  }
});
