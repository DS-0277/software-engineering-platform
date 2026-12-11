window.LESSONS.push({
  id: 'variadic-tuples',
  title: 'Variadic Tuples and Typing Function Arguments',
  summary: 'Treat argument lists as tuples: spread tuples inside tuples, labelled and optional elements, read the first and last elements with infer, and type real helpers like concat, partial application and curry.',
  sections: [
    {
      heading: 'Argument lists are tuples',
      html: `
        <p>TypeScript sees a function's parameters as a <b>tuple</b>: <code>(a: number, b: string) =&gt; void</code> has parameters <code>[a: number, b: string]</code>. That is what <code>Parameters&lt;F&gt;</code> returns, and a rest parameter can be typed with a tuple: <code>(...args: [number, string])</code>.</p>
        <p><b>Labelled</b> tuple elements (<code>[start: number, end?: number]</code>) change nothing at run time but give nicer names in editor hints, and <code>?</code> marks optional elements.</p>`,
      examples: [
        {
          code: ts`type Range = [start: number, end?: number];
function range(...args: Range): number[] {
  const [start, end = start + 3] = args;
  const out: number[] = [];
  for (let i = start; i < end; i++) out.push(i);
  return out;
}
type P = Parameters<typeof range>;   // [start: number, end?: number]
console.log(range(2), range(1, 4));`,
          expect: '[ 2, 3, 4 ] [ 1, 2, 3 ]'
        }
      ]
    },
    {
      heading: 'Spreading tuples inside tuples',
      html: `
        <p>A <b>variadic tuple</b> type spreads a generic tuple into another: <code>[...A, ...B]</code>. TypeScript keeps every element's type, so concatenating <code>[number, string]</code> and <code>[boolean]</code> gives <code>[number, string, boolean]</code>, not <code>(string | number | boolean)[]</code>. Writing the parameter as <code>[...A]</code> asks TypeScript to infer a tuple instead of an array.</p>`,
      examples: [
        {
          code: ts`function concat<A extends unknown[], B extends unknown[]>(a: [...A], b: [...B]): [...A, ...B] {
  return [...a, ...b];
}
const both = concat([1, "a"], [true]);   // [number, string, boolean]
const flag: boolean = both[2];
console.log(both, both.length, flag);`,
          expect: "[ 1, 'a', true ] 3 true"
        }
      ]
    },
    {
      heading: 'First, last and the rest with infer',
      html: `
        <p>Pattern matching on tuples reads elements from either end: <code>T extends [infer H, ...infer Rest]</code> splits off the first, <code>T extends [...infer Init, infer L]</code> the last. <code>T["length"]</code> is the length as a number literal.</p>`,
      examples: [
        {
          code: ts`type Head<T extends unknown[]> = T extends [infer H, ...unknown[]] ? H : never;
type Tail<T extends unknown[]> = T extends [unknown, ...infer R] ? R : [];
type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;
type Len<T extends unknown[]> = T["length"];

type Args = [id: number, name: string, admin: boolean];
const h: Head<Args> = 7;
const t: Tail<Args> = ["Ada", true];
const l: Last<Args> = false;
const n: Len<Args> = 3;
console.log(h, t, l, n);`,
          expect: "7 [ 'Ada', true ] false 3"
        }
      ]
    },
    {
      heading: 'Typing partial application',
      html: `
        <p>Combine the two ideas: a function whose parameters are <code>[...A, ...B]</code>, called with the first part <code>A</code>, returns a function that takes the rest <code>B</code>. TypeScript infers A from the arguments you pass and works out B.</p>`,
      examples: [
        {
          code: ts`function partial<A extends unknown[], B extends unknown[], R>(
  fn: (...args: [...A, ...B]) => R,
  ...first: A
): (...rest: B) => R {
  return (...rest) => fn(...first, ...rest);
}

function greet(greeting: string, name: string, punct: string) { return greeting + ", " + name + punct; }
const hello = partial(greet, "Hello");          // (name: string, punct: string) => string
const helloAda = partial(greet, "Hi", "Ada");    // (punct: string) => string
console.log(hello("Bo", "!"), helloAda("?"));`,
          expect: 'Hello, Bo! Hi, Ada?'
        },
        {
          caption: 'Wrong types for the first arguments are caught:',
          code: ts`function partial<A extends unknown[], B extends unknown[], R>(fn: (...args: [...A, ...B]) => R, ...first: A): (...rest: B) => R {
  return (...rest) => fn(...first, ...rest);
}
function greet(greeting: string, name: string) { return greeting + ", " + name; }
partial(greet, 42);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'A recursive type: curry',
      html: `
        <p><code>curry</code> turns <code>(a, b, c) =&gt; r</code> into <code>(a) =&gt; (b) =&gt; (c) =&gt; r</code>. Its type is recursive over the parameter tuple: take the first element, return a function of it, and recurse on the rest. The implementation needs a cast, because TypeScript cannot check a recursive conditional type against ordinary code.</p>`,
      examples: [
        {
          code: ts`type Curried<A extends unknown[], R> =
  A extends [infer First, ...infer Rest] ? (arg: First) => Curried<Rest, R> : R;

function curry<A extends unknown[], R>(fn: (...args: A) => R): Curried<A, R> {
  const step = (got: unknown[]): unknown =>
    got.length >= fn.length ? fn(...(got as A)) : (x: unknown) => step([...got, x]);
  return step([]) as Curried<A, R>;
}

const volume = (l: number, w: number, h: number) => l * w * h;
const curried = curry(volume);       // (arg: number) => (arg: number) => (arg: number) => number
console.log(curried(2)(3)(4));`,
          expect: '24'
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>A extends unknown[]</code> parameters as <code>a: A</code> and getting arrays instead of tuples. Use <code>[...A]</code>.',
    'Typing rest parameters as <code>any[]</code> and losing every argument type.',
    'Expecting recursive tuple types to work for very long tuples: there is a recursion depth limit.',
    'Using these tools in everyday code where a simple overload or object parameter is clearer.'
  ],
  recap: [
    'Parameter lists are tuples; Parameters&lt;F&gt; returns them, with labels.',
    '<code>[...A, ...B]</code> spreads tuples while keeping each element type.',
    '<code>infer</code> in tuple patterns reads the first, last or rest.',
    'Variadic tuples type helpers like partial application and curry.'
  ],
  exercises: [
    {
      id: 'vt-push',
      title: 'Typed append and prepend',
      instructions: `<p>Write <code>append(tuple, item)</code> and <code>prepend(item, tuple)</code> that return new tuples with the exact types: <code>append([1, "a"], true)</code> is <code>[number, string, boolean]</code>.</p>`,
      starter: ts`function append(tuple: unknown[], item: unknown) {
  return [...tuple, item];
}
function prepend(item: unknown, tuple: unknown[]) {
  return [item, ...tuple];
}`,
      hint: 'function append<T extends unknown[], X>(tuple: [...T], item: X): [...T, X]',
      solution: ts`function append<T extends unknown[], X>(tuple: [...T], item: X): [...T, X] {
  return [...tuple, item];
}
function prepend<X, T extends unknown[]>(item: X, tuple: [...T]): [X, ...T] {
  return [item, ...tuple];
}`,
      tests: ts`
const a = append([1, "a"], true);
const p = prepend(0n, ["x"]);
test('values', () => assertEqual([a, p.length], [[1, "a", true], 2]));
// @check: exact tuple types
typeIs<Equal<typeof a, [number, string, boolean]>>();
typeIs<Equal<typeof p, [bigint, string]>>();
// @end
`
    },
    {
      id: 'vt-last',
      title: 'Last and DropLast',
      instructions: `<p>Write two type helpers: <code>Last&lt;T&gt;</code> (the type of the last element, <code>never</code> for an empty tuple) and <code>DropLast&lt;T&gt;</code> (the tuple without its last element, <code>[]</code> for an empty tuple). Then write <code>dropLast(tuple)</code> that returns <code>DropLast&lt;T&gt;</code>.</p>`,
      starter: ts`type Last<T extends unknown[]> = unknown;
type DropLast<T extends unknown[]> = unknown;

function dropLast<T extends unknown[]>(tuple: [...T]): DropLast<T> {
  return tuple.slice(0, -1) as DropLast<T>;
}`,
      hint: 'T extends [...unknown[], infer L] ? L : never; T extends [...infer Init, unknown] ? Init : [].',
      solution: ts`type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;
type DropLast<T extends unknown[]> = T extends [...infer Init, unknown] ? Init : [];

function dropLast<T extends unknown[]>(tuple: [...T]): DropLast<T> {
  return tuple.slice(0, -1) as DropLast<T>;
}`,
      tests: ts`
const d = dropLast([1, "two", false]);
test('drops', () => assertEqual(d, [1, "two"]));
// @check: types
typeIs<Equal<Last<[1, 2, "x"]>, "x">>();
typeIs<Equal<Last<[]>, never>>();
typeIs<Equal<DropLast<[1, 2, "x"]>, [1, 2]>>();
typeIs<Equal<DropLast<[]>, []>>();
typeIs<Equal<typeof d, [number, string]>>();
// @end
`
    }
  ],
  quiz: [
    { q: 'What is <code>[...[1, 2], ...[string]]</code>?', options: ['(1 | 2 | string)[]', '[1, 2, string]', '[[1, 2], [string]]', 'unknown[]'], answer: 1, explain: 'Variadic tuple spreads keep each element.' },
    { q: 'Why write a parameter as <code>a: [...A]</code> instead of <code>a: A</code>?', options: ['It is shorter', 'So TypeScript infers a tuple, not an array', 'To make it readonly', 'It is required for rest parameters'], answer: 1, explain: 'The spread form hints that a tuple is wanted.' },
    { q: 'What does <code>T extends [...infer I, infer L] ? L : never</code> give for <code>[1, 2, 3]</code>?', options: ['1', '[1, 2]', '3', 'never'], answer: 2, explain: 'L matches the last element.' },
    { q: 'What do tuple labels like <code>[start: number]</code> change at run time?', options: ['Argument order', 'Nothing: they are for readability and editor hints', 'Default values', 'They create named arguments'], answer: 1, explain: 'They only exist in the type system.' }
  ],
  project: {
    id: 'vt-project',
    title: 'Project: A typed pipe',
    instructions: `<p>Write <code>pipe(...fns)</code>, which runs functions left to right, each receiving the previous result. The type must check that each function accepts the previous output, and the result type must be the last function's return type.</p>
      <ul>
        <li><code>pipe(f)</code>, <code>pipe(f, g)</code> ... up to five functions. Use <b>overloads</b> (the approach real libraries such as RxJS and fp-ts use).</li>
        <li>The first function may take any number of arguments; the result is a function with the same parameters.</li>
        <li>Also write <code>type PipeResult&lt;Fns&gt;</code>: given a tuple of functions, the return type of the last one (use your tuple <code>infer</code> skills).</li>
      </ul>`,
    starter: ts`type Fn = (...args: any[]) => any;
`,
    hint: 'function pipe<A extends unknown[], B, C>(f: (...a: A) => B, g: (b: B) => C): (...a: A) => C; ... and one implementation: function pipe(...fns: Fn[]) { return (...args: unknown[]) => fns.slice(1).reduce((acc, f) => f(acc), fns[0](...args)); }',
    solution: ts`type Fn = (...args: any[]) => any;

function pipe<A extends unknown[], B>(f1: (...a: A) => B): (...a: A) => B;
function pipe<A extends unknown[], B, C>(f1: (...a: A) => B, f2: (b: B) => C): (...a: A) => C;
function pipe<A extends unknown[], B, C, D>(f1: (...a: A) => B, f2: (b: B) => C, f3: (c: C) => D): (...a: A) => D;
function pipe<A extends unknown[], B, C, D, E>(f1: (...a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E): (...a: A) => E;
function pipe<A extends unknown[], B, C, D, E, F>(f1: (...a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F): (...a: A) => F;
function pipe(...fns: Fn[]) {
  return (...args: unknown[]) => fns.slice(1).reduce((acc, f) => f(acc), fns[0](...args));
}

type PipeResult<Fns extends Fn[]> = Fns extends [...Fn[], infer L extends Fn] ? ReturnType<L> : never;`,
    tests: ts`
const slugify = pipe(
  (title: string, max: number) => title.slice(0, max),
  (s) => s.toLowerCase(),
  (s) => s.trim().split(/\s+/),
  (words) => words.join("-")
);
test('pipes', () => assertEqual(slugify("  Hello Typed World  and more", 21), "hello-typed-world"));
test('one function', () => assertEqual(pipe((n: number) => n * 2)(4), 8));
// @check: types flow through
typeIs<Equal<typeof slugify, (title: string, max: number) => string>>();
typeIs<Equal<PipeResult<[(a: string) => number, (n: number) => boolean]>, boolean>>();
// @ts-expect-error
() => { pipe((n: number) => n + 1, (s: string) => s.length); };
// @end
`
  }
});
