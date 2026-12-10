window.LESSONS.push({
  id: 'conditional-types',
  title: 'Conditional Types and infer',
  summary: 'If-statements for types: T extends U ? X : Y. Learn how they distribute over unions, how infer pulls types out of other types, and how the built-in utilities are made.',
  sections: [
    {
      heading: 'An if-statement for types',
      html: `
        <p>A <b>conditional type</b> picks one of two types depending on a test:</p>
        <pre>T extends U ? X : Y</pre>
        <p>Read it as: "if T is assignable to U, the result is X, otherwise Y". It looks like JavaScript's <code>cond ? a : b</code>, but the test is always <b>assignability</b> (<code>extends</code>), and it runs in the type checker, not at run time.</p>
        <p>Conditional types are the foundation of type-level programming. Most of the clever types in libraries are built from them.</p>`,
      examples: [
        {
          code: ts`type IsString<T> = T extends string ? "yes" : "no";

type A = IsString<"hello">;     // "yes"
type B = IsString<42>;          // "no"
type C = IsString<string[]>;    // "no"

const a: A = "yes";
const b: B = "no";
console.log(a, b);`,
          expect: 'yes no'
        }
      ]
    },
    {
      heading: 'Useful with generics',
      html: `
        <p>On their own, conditional types on fixed types are not very useful (you already know the answer). Their power shows inside <b>generic</b> code, where the result depends on what the caller passes. A classic: a function whose return type depends on its argument.</p>`,
      examples: [
        {
          code: ts`type Id = number;
type Name = string;
type Lookup<T extends Id | Name> = T extends Id ? { byId: true } : { byName: true };

function lookup<T extends Id | Name>(key: T): Lookup<T> {
  return (typeof key === "number" ? { byId: true } : { byName: true }) as Lookup<T>;
}

const x = lookup(7);          // { byId: true }
const y = lookup("ada");      // { byName: true }
console.log(x.byId, y.byName);`,
          expect: 'true true'
        }
      ],
      tip: 'Inside the function body TypeScript cannot narrow T itself, so implementations of conditional return types usually need one <code>as</code>. Keep it in one place and test the function well.'
    },
    {
      heading: 'Distribution over unions',
      html: `
        <p>When the checked type is a <b>naked type parameter</b> and you pass a union, the conditional runs <b>once per member</b> and the results are joined into a union again. This is called <b>distribution</b>:</p>
        <pre>type ToArray&lt;T&gt; = T extends any ? T[] : never;
type R = ToArray&lt;string | number&gt;;   // string[] | number[]   (not (string | number)[])</pre>
        <p>Distribution is how filtering works: return <code>never</code> for the members you want to drop, because <code>never</code> disappears from a union. That is exactly how <code>Exclude</code> and <code>Extract</code> are written:</p>
        <pre>type Exclude&lt;T, U&gt; = T extends U ? never : T;
type Extract&lt;T, U&gt; = T extends U ? T : never;</pre>
        <p>To turn distribution <b>off</b>, wrap both sides in brackets: <code>[T] extends [U]</code>.</p>`,
      examples: [
        {
          code: ts`type ToArray<T> = T extends any ? T[] : never;
type ToArrayOne<T> = [T] extends [any] ? T[] : never;

type Many = ToArray<string | number>;      // string[] | number[]
type One = ToArrayOne<string | number>;    // (string | number)[]

type MyExclude<T, U> = T extends U ? never : T;
type Dir = MyExclude<"up" | "down" | "left" | "right", "left" | "right">;

const m: Many = ["a", "b"];
const o: One = ["a", 1];
const d: Dir = "up";
console.log(m, o, d);`,
          expect: "[ 'a', 'b' ] [ 'a', 1 ] up"
        }
      ]
    },
    {
      heading: 'infer: pull a type out',
      html: `
        <p>Inside the <code>extends</code> test you can write <code>infer X</code> to <b>capture</b> part of the type in a new type variable, like a pattern match. X can be used in the "true" branch.</p>
        <pre>type ItemOf&lt;T&gt; = T extends (infer I)[] ? I : never;
ItemOf&lt;string[]&gt;   // string</pre>
        <p>This is how <code>ReturnType</code>, <code>Parameters</code> and <code>Awaited</code> are built:</p>
        <pre>type ReturnType&lt;F&gt; = F extends (...args: any[]) =&gt; infer R ? R : never;
type Parameters&lt;F&gt; = F extends (...args: infer P) =&gt; any ? P : never;</pre>`,
      examples: [
        {
          code: ts`type ItemOf<T> = T extends (infer I)[] ? I : never;
type MyReturn<F> = F extends (...args: any[]) => infer R ? R : never;
type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => any ? A : never;
type Unpromise<T> = T extends Promise<infer V> ? V : T;

function greet(name: string, times: number): string[] {
  return Array(times).fill("hi " + name);
}

const item: ItemOf<boolean[]> = true;
const ret: MyReturn<typeof greet> = ["hi"];
const first: FirstArg<typeof greet> = "Ada";
const value: Unpromise<Promise<number>> = 5;
console.log(item, ret, first, value);`,
          expect: "true [ 'hi' ] Ada 5"
        }
      ]
    },
    {
      heading: 'infer with constraints and in tuples',
      html: `
        <p><code>infer</code> works anywhere in a pattern: tuple positions, object properties, template strings (next lessons). You can also constrain what it captures with <code>infer X extends string</code>.</p>`,
      examples: [
        {
          code: ts`type Head<T extends any[]> = T extends [infer H, ...any[]] ? H : never;
type Tail<T extends any[]> = T extends [any, ...infer R] ? R : [];
type Last<T extends any[]> = T extends [...any[], infer L] ? L : never;
type IdOf<T> = T extends { id: infer I extends string | number } ? I : never;

const h: Head<[1, 2, 3]> = 1;
const t: Tail<[1, 2, 3]> = [2, 3];
const l: Last<["a", "b"]> = "b";
const i: IdOf<{ id: "u-1"; name: string }> = "u-1";
console.log(h, t, l, i);`,
          expect: "1 [ 2, 3 ] b u-1"
        }
      ]
    },
    {
      heading: 'Chaining conditions',
      html: `
        <p>Conditional types can be nested like <code>else if</code>. A small "type name" function shows the shape:</p>`,
      examples: [
        {
          code: ts`type TypeName<T> =
  T extends string ? "string" :
  T extends number ? "number" :
  T extends boolean ? "boolean" :
  T extends undefined ? "undefined" :
  T extends (...args: any[]) => any ? "function" :
  "object";

type T1 = TypeName<"a">;              // "string"
type T2 = TypeName<() => void>;       // "function"
type T3 = TypeName<string | number[]>; // "string" | "object" (distributes!)

const t1: T1 = "string";
const t3: T3 = "object";
console.log(t1, t3);`,
          expect: 'string object'
        }
      ]
    },
    {
      heading: 'The tricky cases: never, any and boolean',
      html: `
        <ul>
          <li><b>never</b> is an empty union, so a distributive conditional over <code>never</code> gives <code>never</code> (it runs zero times). Use <code>[T] extends [never]</code> to test for never.</li>
          <li><b>any</b> takes <b>both</b> branches: <code>IsString&lt;any&gt;</code> is <code>"yes" | "no"</code>.</li>
          <li><b>boolean</b> is really <code>true | false</code>, so it distributes into two results.</li>
        </ul>`,
      examples: [
        {
          code: ts`type IsString<T> = T extends string ? "yes" : "no";
type IsNever<T> = [T] extends [never] ? true : false;
type NaiveIsNever<T> = T extends never ? true : false;

type R1 = IsString<any>;          // "yes" | "no"
type R2 = IsNever<never>;         // true
type R3 = NaiveIsNever<never>;    // never (distributed over nothing)
type R4 = IsString<boolean>;      // "no"

const r1: R1 = "yes";
const r2: R2 = true;
console.log(r1, r2);`,
          expect: 'yes true'
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting that conditional types distribute over unions when T is a naked type parameter.',
    'Testing for <code>never</code> with <code>T extends never</code>. Use <code>[T] extends [never]</code>.',
    'Expecting TypeScript to narrow a generic T inside a function body to satisfy a conditional return type. Use one well-tested <code>as</code>.',
    'Using <code>infer</code> outside the <code>extends</code> clause (it only works there).'
  ],
  recap: [
    '<code>T extends U ? X : Y</code> picks a type by assignability.',
    'With a naked type parameter it distributes over unions; <code>never</code> results vanish, which is how filtering works.',
    '<code>[T] extends [U]</code> stops distribution.',
    '<code>infer X</code> captures part of a type: return types, item types, tuple heads, promise values.',
    'Exclude, Extract, ReturnType, Parameters and Awaited are all conditional types.'
  ],
  exercises: [
    {
      id: 'ct-nullable',
      title: 'Is it nullable?',
      instructions: `<p>Write <code>type IsNullable&lt;T&gt;</code> that is <code>true</code> when <code>T</code> includes <code>null</code> or <code>undefined</code>, otherwise <code>false</code>. It must give a single <code>true</code> or <code>false</code>, not <code>boolean</code>, so turn distribution off.</p>`,
      starter: ts`type IsNullable<T> = boolean;`,
      hint: 'null extends T, or [T] extends [NonNullable<T>]. For example: null extends T ? true : undefined extends T ? true : false',
      solution: ts`type IsNullable<T> = null extends T ? true : undefined extends T ? true : false;`,
      tests: ts`
// @check: plain types are not nullable
typeIs<Equal<IsNullable<string>, false>>();
typeIs<Equal<IsNullable<number[]>, false>>();
// @check: unions with null or undefined are
typeIs<Equal<IsNullable<string | null>, true>>();
typeIs<Equal<IsNullable<number | undefined>, true>>();
// @end
`
    },
    {
      id: 'ct-element',
      title: 'Unwrap arrays and promises',
      instructions: `<p>Write <code>type Unwrap&lt;T&gt;</code>:</p>
        <ul><li>an array gives its item type</li><li>a promise gives its resolved value type</li><li>anything else stays the same</li></ul>
        <p>One level only: <code>Unwrap&lt;Promise&lt;string[]&gt;&gt;</code> is <code>string[]</code>.</p>`,
      starter: ts`type Unwrap<T> = T;`,
      hint: 'T extends (infer I)[] ? I : T extends Promise<infer V> ? V : T',
      solution: ts`type Unwrap<T> = T extends (infer I)[] ? I : T extends Promise<infer V> ? V : T;`,
      tests: ts`
// @check: arrays
typeIs<Equal<Unwrap<number[]>, number>>();
// @check: promises
typeIs<Equal<Unwrap<Promise<boolean>>, boolean>>();
typeIs<Equal<Unwrap<Promise<string[]>>, string[]>>();
// @check: other types stay the same
typeIs<Equal<Unwrap<{ a: 1 }>, { a: 1 }>>();
// @end
`
    },
    {
      id: 'ct-args',
      title: 'Function pieces',
      instructions: `<p>Without using the built-in <code>Parameters</code> / <code>ReturnType</code>, write:</p>
        <ul>
          <li><code>type Args&lt;F&gt;</code>: the parameter tuple of F</li>
          <li><code>type Result&lt;F&gt;</code>: the return type, with promises unwrapped once (so an async function gives its value)</li>
        </ul>
        <p>Both should give <code>never</code> when F is not a function.</p>`,
      starter: ts`type Args<F> = never;
type Result<F> = never;`,
      hint: 'F extends (...args: infer A) => any ? A : never. For Result, infer R and then check R extends Promise<infer V>.',
      solution: ts`type Args<F> = F extends (...args: infer A) => any ? A : never;
type Result<F> = F extends (...args: any[]) => infer R ? (R extends Promise<infer V> ? V : R) : never;`,
      tests: ts`
declare function save(id: number, data: string): Promise<boolean>;
declare function sum(...nums: number[]): number;
// @check: Args
typeIs<Equal<Args<typeof save>, [id: number, data: string]>>();
typeIs<Equal<Args<typeof sum>, number[]>>();
// @check: Result unwraps promises
typeIs<Equal<Result<typeof save>, boolean>>();
typeIs<Equal<Result<typeof sum>, number>>();
// @check: not a function gives never
typeIs<Equal<Args<string>, never>>();
typeIs<Equal<Result<42>, never>>();
// @end
`
    },
    {
      id: 'ct-filter',
      title: 'Filter a union',
      instructions: `<p>Write <code>type OnlyFunctionsKeys&lt;T&gt;</code>: the keys of T whose values are functions. Hint: map over <code>keyof T</code> with a distributive conditional.</p>
        <pre>type Api = { url: string; get(): void; post(body: string): void; retries: number };
OnlyFunctionsKeys&lt;Api&gt;   // "get" | "post"</pre>`,
      starter: ts`type OnlyFunctionsKeys<T> = keyof T;`,
      hint: 'Use a helper with a naked parameter so it distributes: type Pick<K extends keyof T> = K extends any ? (T[K] extends Function ? K : never) : never. Or use a mapped type.',
      solution: ts`type OnlyFunctionsKeys<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];`,
      tests: ts`
type Api = { url: string; get(): void; post(body: string): void; retries: number };
// @check: only the function keys
typeIs<Equal<OnlyFunctionsKeys<Api>, "get" | "post">>();
// @check: no functions gives never
typeIs<Equal<OnlyFunctionsKeys<{ a: 1 }>, never>>();
// @end
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>T extends U ? X : Y</code> test?',
      options: ['Whether T is a subclass of U at run time', 'Whether T is assignable to U', 'Whether T equals U exactly', 'Whether U has a property T'],
      answer: 1,
      explain: 'The test is always type assignability.'
    },
    {
      q: 'With <code>type F&lt;T&gt; = T extends any ? T[] : never</code>, what is <code>F&lt;string | number&gt;</code>?',
      options: ['(string | number)[]', 'string[] | number[]', 'never', 'any[]'],
      answer: 1,
      explain: 'A naked type parameter distributes over the union.'
    },
    {
      q: 'How do you stop distribution?',
      options: ['Use infer', 'Wrap both sides: [T] extends [U]', 'Add a default', 'It cannot be stopped'],
      answer: 1,
      explain: 'Wrapping in a tuple means T is no longer a naked type parameter.'
    },
    {
      q: 'What does <code>infer R</code> do in <code>F extends () =&gt; infer R ? R : never</code>?',
      options: ['Declares a run-time variable', 'Captures the return type of F as R', 'Makes R optional', 'Nothing'],
      answer: 1,
      explain: 'infer captures part of the matched type.'
    },
    {
      q: 'Why is returning <code>never</code> from a branch useful?',
      options: ['It throws an error', 'never disappears from unions, so it filters members out', 'It makes the type any', 'It is required'],
      answer: 1,
      explain: 'X | never is just X.'
    }
  ],
  project: {
    id: 'ct-events',
    title: 'Project: Type-safe event handlers from names',
    instructions: `<p>A UI library describes its events in one type. Build the types and a dispatcher around it.</p>
      <pre>type EventMap = { click: { x: number; y: number }; key: { code: string }; close: void };</pre>
      <ol>
        <li><code>type PayloadOf&lt;E extends keyof EventMap&gt;</code>: the payload type.</li>
        <li><code>type HasPayload&lt;E extends keyof EventMap&gt;</code>: <code>false</code> when the payload is <code>void</code>, otherwise <code>true</code>.</li>
        <li><code>type EventsWithPayload</code>: the union of event names that have a payload (<code>"click" | "key"</code>), derived, not hand-written.</li>
        <li><code>dispatch&lt;E extends keyof EventMap&gt;(name: E, ...args: HasPayload&lt;E&gt; extends true ? [payload: PayloadOf&lt;E&gt;] : [])</code> that returns a string: <code>"click {"x":1,"y":2}"</code>, or just <code>"close"</code> for events without a payload. So <code>dispatch("close")</code> needs no second argument and <code>dispatch("click")</code> is an error.</li>
      </ol>`,
    starter: ts`type EventMap = { click: { x: number; y: number }; key: { code: string }; close: void };
`,
    hint: 'HasPayload: [PayloadOf<E>] extends [void] ? false : true. EventsWithPayload: { [E in keyof EventMap]: HasPayload<E> extends true ? E : never }[keyof EventMap]. In dispatch: args.length ? name + " " + JSON.stringify(args[0]) : name.',
    solution: ts`type EventMap = { click: { x: number; y: number }; key: { code: string }; close: void };

type PayloadOf<E extends keyof EventMap> = EventMap[E];
type HasPayload<E extends keyof EventMap> = [PayloadOf<E>] extends [void] ? false : true;
type EventsWithPayload = {
  [E in keyof EventMap]: HasPayload<E> extends true ? E : never;
}[keyof EventMap];

function dispatch<E extends keyof EventMap>(
  name: E,
  ...args: HasPayload<E> extends true ? [payload: PayloadOf<E>] : []
): string {
  return args.length ? name + " " + JSON.stringify(args[0]) : name;
}`,
    tests: ts`
// @check: PayloadOf and HasPayload
typeIs<Equal<PayloadOf<"key">, { code: string }>>();
typeIs<Equal<HasPayload<"close">, false>>();
typeIs<Equal<HasPayload<"click">, true>>();
// @check: EventsWithPayload is derived
typeIs<Equal<EventsWithPayload, "click" | "key">>();
// @check: dispatch arguments depend on the event
() => {
  // @ts-expect-error
  dispatch("click");
  // @ts-expect-error
  dispatch("close", 1);
  // @ts-expect-error
  dispatch("key", { x: 1 });
};
// @end
test('dispatch', () => {
  assertEqual(dispatch("click", { x: 1, y: 2 }), 'click {"x":1,"y":2}');
  assertEqual(dispatch("key", { code: "Enter" }), 'key {"code":"Enter"}');
  assertEqual(dispatch("close"), "close");
});
test('no hand-written union', () => assert(!/"click"\s*\|\s*"key"/.test(source), 'Derive EventsWithPayload from EventMap.'));
`,
    stretch: [
      'Add a <code>resize: { w: number; h: number }</code> event and check that everything follows.',
      'Write <code>type Handlers = { [E in keyof EventMap as `on${Capitalize&lt;E&gt;}`]: ... }</code> after the template literal lesson.'
    ]
  }
});
