window.LESSONS.push({
  id: 'ts-interview',
  title: 'TypeScript Interview Prep',
  summary: 'The TypeScript questions interviewers ask: "does this compile?" and "what is the type?" puzzles, rebuilding utility types from scratch, typing tricky functions, and explaining the type system out loud.',
  sections: [
    {
      heading: 'What TypeScript interviews test',
      html: `
        <p>TypeScript interviews usually mix four kinds of questions, all covered in this course:</p>
        <ol>
          <li><b>"Does this compile?" / "What is the type of x?"</b> Short snippets about inference, narrowing, structural typing, <code>any</code> versus <code>unknown</code>.</li>
          <li><b>"Write this utility type."</b> <code>Pick</code>, <code>Readonly</code>, <code>ReturnType</code>, <code>DeepPartial</code>, <code>Awaited</code>: mapped and conditional types from scratch.</li>
          <li><b>"Type this function."</b> A plain JavaScript function (<code>groupBy</code>, <code>get(obj, path)</code>, an event emitter) that you must type so callers get exact results.</li>
          <li><b>"Explain..."</b> interface versus type, what <code>never</code> is for, why types disappear at run time, when to use generics.</li>
        </ol>
        <p>Answer the way the compiler thinks: name the rule ("a <code>let</code> widens literals", "a fresh object literal gets an excess property check") and then check the edge cases (<code>never</code>, <code>any</code>, unions, optional properties).</p>`
    },
    {
      heading: 'Does it compile? The rules behind most puzzles',
      html: `
        <table class="tbl">
          <tr><th>Topic</th><th>The rule</th></tr>
          <tr><td>Inference</td><td><code>const</code> keeps literal types, <code>let</code> and object properties widen; <code>as const</code> makes everything literal and readonly.</td></tr>
          <tr><td>Structural typing</td><td>Only the shape matters. Extra properties are allowed, except in a <b>fresh object literal</b> assigned straight to a type.</td></tr>
          <tr><td>any / unknown / never</td><td><code>any</code> turns checking off; <code>unknown</code> accepts everything but allows nothing until narrowed; <code>never</code> has no values and fits everywhere.</td></tr>
          <tr><td>Narrowing</td><td><code>typeof</code>, <code>instanceof</code>, <code>in</code>, equality, discriminant tags and type guards narrow; narrowing is lost inside callbacks for <code>let</code> variables that are reassigned.</td></tr>
          <tr><td>Unions in conditionals</td><td>A conditional type on a naked type parameter <b>distributes</b> over a union; wrap it in <code>[T]</code> to stop that. <code>never</code> distributes to <code>never</code>.</td></tr>
          <tr><td>Functions</td><td>Parameters are checked contravariantly (property syntax), fewer parameters are fine, <code>void</code> return types accept any result.</td></tr>
        </table>`,
      examples: [
        {
          code: ts`type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<string | number>;      // distributes: "yes" | "no"
type B = IsString<never>;                // never (empty union)
type IsStringWhole<T> = [T] extends [string] ? "yes" : "no";
type C = IsStringWhole<string | number>; // "no"

const a: A = "no", c: C = "no";
let b: B;                                 // no value can be assigned
console.log(a, c);`,
          expect: 'no no'
        }
      ]
    },
    {
      heading: 'Rebuild the utility types',
      html: `
        <p>Being able to write the built-in helpers proves you understand mapped and conditional types. Most are one line:</p>`,
      examples: [
        {
          code: ts`type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyOmit<T, K extends PropertyKey> = { [P in keyof T as P extends K ? never : P]: T[P] };
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };
type MyExclude<T, U> = T extends U ? never : T;
type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
type MyAwaited<T> = T extends PromiseLike<infer U> ? MyAwaited<U> : T;

interface User { id: number; name: string; email: string }
const preview: MyPick<User, "id" | "name"> = { id: 1, name: "Ada" };
const noEmail: MyOmit<User, "email"> = { id: 2, name: "Bo" };
const n: MyAwaited<Promise<Promise<number>>> = 3;
const r: MyReturnType<() => boolean> = true;
const e: MyExclude<"a" | "b" | "c", "a"> = "b";
console.log(preview, noEmail, n, r, e);`,
          expect: "{ id: 1, name: 'Ada' } { id: 2, name: 'Bo' } 3 true b"
        }
      ]
    },
    {
      heading: 'Type this function',
      html: `
        <p>The classic: a JavaScript helper that works, but whose return type should follow its input. The answer usually combines a generic with <code>keyof</code>, an indexed access type or a mapped type.</p>`,
      examples: [
        {
          code: ts`function groupBy<T, K extends PropertyKey>(items: readonly T[], key: (item: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const it of items) (out[key(it)] ??= []).push(it);
  return out;
}

const people = [{ name: "Ada", team: "red" }, { name: "Bo", team: "blue" }, { name: "Cy", team: "red" }] as const;
const byTeam = groupBy(people, (p) => p.team);      // Record<"red" | "blue", ...>
console.log(byTeam.red.map((p) => p.name), Object.keys(byTeam));`,
          expect: "[ 'Ada', 'Cy' ] [ 'red', 'blue' ]"
        }
      ]
    },
    {
      heading: 'Explain it out loud',
      html: `
        <p>Short, precise answers to the questions that come up most:</p>
        <ul>
          <li><b>interface or type?</b> Both describe object shapes. Interfaces can be merged and extended (and are cached by the checker); type aliases can also name unions, tuples, mapped and conditional types. Use either for objects, consistently; use type for everything else.</li>
          <li><b>What is never for?</b> The empty type: return type of functions that never return, the result of impossible branches, and the exhaustiveness check in a switch.</li>
          <li><b>Why does TypeScript not check JSON at run time?</b> Types are erased; validate at the boundary with a parser or schema library and get the type from it.</li>
          <li><b>When do you need a generic?</b> When a type must be <b>linked</b> between two places (input and output, two parameters). If it appears only once, a plain type is enough.</li>
          <li><b>What does strict do?</b> Turns on null checks, no implicit any, strict function types, property initialisation and more: the settings that make TypeScript worth using.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Answering "it compiles" without naming the rule that makes it compile.',
    'Forgetting that conditional types distribute over unions.',
    'Typing a helper with <code>any</code> and calling it done.',
    'Saying interfaces and type aliases are "the same" without the differences that matter.'
  ],
  recap: [
    'Most puzzles come down to inference, structural typing, any/unknown/never, narrowing and distribution.',
    'Utility types are short mapped and conditional types you can rebuild.',
    'Type helpers by linking input and output with generics, keyof and indexed access.',
    'Explain with the rule, then check the edge cases.'
  ],
  exercises: [
    {
      id: 'tsi-utils',
      title: 'Utility types from scratch',
      instructions: `<p>Write these without using the built-in helpers they copy: <code>MyRequired&lt;T&gt;</code>, <code>MyParameters&lt;F&gt;</code>, <code>MyNonNullable&lt;T&gt;</code>, <code>Mutable&lt;T&gt;</code> (removes readonly) and <code>PickByValue&lt;T, V&gt;</code> (keeps only the properties whose type is assignable to V).</p>`,
      starter: ts`type MyRequired<T> = T;
type MyParameters<F> = F;
type MyNonNullable<T> = T;
type Mutable<T> = T;
type PickByValue<T, V> = T;`,
      hint: '-? removes optional, -readonly removes readonly; F extends (...args: infer P) => any ? P : never; key remapping with as for PickByValue.',
      solution: ts`type MyRequired<T> = { [K in keyof T]-?: T[K] };
type MyParameters<F> = F extends (...args: infer P) => any ? P : never;
type MyNonNullable<T> = T extends null | undefined ? never : T;
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type PickByValue<T, V> = { [K in keyof T as T[K] extends V ? K : never]: T[K] };`,
      tests: ts`
test('compiles', () => assert(true));
// @check: each helper
interface Opt { a?: number; readonly b: string; c: boolean }
typeIs<Equal<MyRequired<{ a?: number; b?: string }>, { a: number; b: string }>>();
typeIs<Equal<MyParameters<(x: number, y?: string) => void>, [x: number, y?: string]>>();
typeIs<Equal<MyNonNullable<string | null | undefined>, string>>();
typeIs<Equal<Mutable<{ readonly x: 1; readonly y: 2 }>, { x: 1; y: 2 }>>();
typeIs<Equal<PickByValue<{ a: number; b: string; c: number }, number>, { a: number; c: number }>>();
// @end
`
    },
    {
      id: 'tsi-get',
      title: 'Type a path getter',
      instructions: `<p>Type <code>get(obj, path)</code> where <code>path</code> is a dotted string like <code>"user.address.city"</code>. Write <code>Path&lt;T&gt;</code> (every valid dotted path to any property, including objects on the way) and <code>PathValue&lt;T, P&gt;</code> (the type at that path), so that <code>get</code> returns the exact type and rejects invalid paths.</p>`,
      starter: ts`function get(obj: any, path: string): any {
  return path.split(".").reduce((o, k) => o[k], obj);
}`,
      hint: 'type Path<T> = { [K in keyof T & string]: T[K] extends object ? K | `${K}.${Path<T[K]>}` : K }[keyof T & string]; PathValue splits on the first dot with infer.',
      solution: ts`type Path<T> = {
  [K in keyof T & string]: T[K] extends object ? K | \`\${K}.\${Path<T[K]>}\` : K;
}[keyof T & string];

type PathValue<T, P extends string> =
  P extends \`\${infer H}.\${infer R}\` ? (H extends keyof T ? PathValue<T[H], R> : never) : P extends keyof T ? T[P] : never;

function get<T, P extends Path<T>>(obj: T, path: P): PathValue<T, P> {
  return path.split(".").reduce<any>((o, k) => o[k], obj);
}`,
      tests: ts`
const data = { user: { name: "Ada", address: { city: "London", zip: 12345 } }, active: true };
test('values', () => assertEqual([get(data, "user.address.city"), get(data, "active"), get(data, "user.address").zip], ["London", true, 12345]));
// @check: exact types and invalid paths
const zip = get(data, "user.address.zip");
typeIs<Equal<typeof zip, number>>();
typeIs<Equal<Path<{ a: { b: number } }>, "a" | "a.b">>();
// @ts-expect-error
() => { get(data, "user.adress.city"); };
// @end
`
    }
  ],
  quiz: [
    { q: 'What is <code>IsString&lt;string | number&gt;</code> for <code>type IsString&lt;T&gt; = T extends string ? "yes" : "no"</code>?', options: ['"yes"', '"no"', '"yes" | "no"', 'never'], answer: 2, explain: 'The conditional distributes over each member of the union.' },
    { q: 'Which type accepts every value but lets you do nothing with it until narrowed?', options: ['any', 'unknown', 'never', 'object'], answer: 1, explain: 'unknown is the safe top type.' },
    { q: 'How do you remove <code>readonly</code> in a mapped type?', options: ['readonly?', '-readonly', '!readonly', 'Omit&lt;T, "readonly"&gt;'], answer: 1, explain: '-readonly and -? remove modifiers.' },
    { q: 'When is a generic type parameter unnecessary?', options: ['When it links input and output', 'When it appears only once in the signature', 'When it has a constraint', 'Never'], answer: 1, explain: 'A type used once can just be written directly.' }
  ],
  project: {
    id: 'tsi-project',
    title: 'Project: A typed toolbox',
    instructions: `<p>Type four small helpers that interviewers like, so that every result type is exact:</p>
      <ul>
        <li><code>entries(obj)</code>: like <code>Object.entries</code>, but returns <code>[K, T[K]]</code> pairs for each key (a union of tuples), not <code>[string, any]</code>.</li>
        <li><code>fromEntries(pairs)</code>: takes a readonly array of <code>readonly [K, V]</code> tuples (use a <code>const</code> type parameter) and returns an object whose keys and value types match.</li>
        <li><code>pluck(items, key)</code>: returns <code>T[K][]</code>.</li>
        <li><code>once(fn)</code>: returns a function with the same parameters and return type that only calls <code>fn</code> the first time and returns the first result afterwards.</li>
      </ul>`,
    starter: ts`function entries(obj: any): any[] { return Object.entries(obj); }
function fromEntries(pairs: any): any { return Object.fromEntries(pairs); }
function pluck(items: any[], key: string): any[] { return items.map((i) => i[key]); }
function once(fn: any): any { let done = false, result: any; return (...a: any[]) => (done ? result : ((done = true), (result = fn(...a)))); }`,
    hint: 'type Entries<T> = { [K in keyof T]: [K, T[K]] }[keyof T][]. fromEntries: <const P extends readonly (readonly [PropertyKey, unknown])[]>(pairs: P): { [E in P[number] as E[0]]: E[1] }.',
    solution: ts`type Entries<T> = { [K in keyof T]: [K, T[K]] }[keyof T][];

function entries<T extends object>(obj: T): Entries<T> {
  return Object.entries(obj) as Entries<T>;
}

function fromEntries<const P extends readonly (readonly [PropertyKey, unknown])[]>(pairs: P): { [E in P[number] as E[0]]: E[1] } {
  return Object.fromEntries(pairs) as { [E in P[number] as E[0]]: E[1] };
}

function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}

function once<F extends (...args: any[]) => any>(fn: F): (...args: Parameters<F>) => ReturnType<F> {
  let done = false;
  let result: ReturnType<F>;
  return (...args) => {
    if (!done) { done = true; result = fn(...args); }
    return result;
  };
}`,
    tests: ts`
const point = { x: 1, label: "A" };
test('entries', () => assertEqual(entries(point), [["x", 1], ["label", "A"]]));
test('fromEntries', () => assertEqual(fromEntries([["a", 1], ["b", true]]), { a: 1, b: true }));
test('pluck', () => assertEqual(pluck([{ n: 1 }, { n: 2 }], "n"), [1, 2]));
test('once', () => { let calls = 0; const init = once((x: number) => { calls++; return x * 2; }); assertEqual([init(2), init(5), calls], [4, 4, 1]); });
// @check: exact types
const e = entries(point);
typeIs<Equal<typeof e, (["x", number] | ["label", string])[]>>();
const f = fromEntries([["a", 1], ["b", true]]);
typeIs<Equal<typeof f, { a: 1; b: true }>>();
typeIs<Equal<ReturnType<typeof once<(x: number) => string>>, (x: number) => string>>();
// @ts-expect-error
() => { pluck([{ n: 1 }], "m"); };
// @end
`
  }
});
