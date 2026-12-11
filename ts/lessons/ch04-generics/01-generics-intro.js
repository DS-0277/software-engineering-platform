window.LESSONS.push({
  id: 'generics-intro',
  title: 'Generic Functions',
  summary: 'Type parameters let one function work with many types and still remember exactly which type it got. Inference, explicit type arguments, several type parameters, and generic callbacks.',
  sections: [
    {
      heading: 'The problem: losing the type',
      html: `
        <p>Suppose you want a function that returns the first item of any array. With what you know so far, you have three poor choices:</p>
        <ul>
          <li>One function per type: <code>firstNumber</code>, <code>firstString</code>… (endless copies)</li>
          <li><code>(arr: any[]): any</code>: works for everything, but the result is <code>any</code>, so all checking is lost.</li>
          <li><code>(arr: unknown[]): unknown</code>: safe, but the caller must narrow the result every time, even though they <i>know</i> it is a number.</li>
        </ul>
        <p>What we want to say is: "whatever type of item goes in, <b>that same type</b> comes out". That is exactly what generics do.</p>`,
      examples: [
        {
          code: ts`function firstAny(arr: any[]): any {
  return arr[0];
}
const n = firstAny([10, 20]);   // n is any...
console.log(n.toUpperCase());   // ...so this crash is not caught`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Type parameters',
      html: `
        <p>A <b>generic function</b> has a <b>type parameter</b>, written in angle brackets before the parameter list: <code>&lt;T&gt;</code>. Think of <code>T</code> as a variable that holds a <b>type</b> instead of a value. Each call fills it in.</p>
        <pre>function first&lt;T&gt;(arr: T[]): T | undefined {
  return arr[0];
}</pre>
        <p>Called with a <code>number[]</code>, <code>T</code> becomes <code>number</code> and the result is <code>number | undefined</code>. Called with a <code>string[]</code>, <code>T</code> becomes <code>string</code>. One function, full type safety for every type.</p>
        <p>The name <code>T</code> (for "Type") is a convention. Other common names: <code>K</code> for keys, <code>V</code> for values, <code>E</code> for elements, or full words like <code>TItem</code>.</p>`,
      examples: [
        {
          code: ts`function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

const n = first([10, 20, 30]);        // T = number
const s = first(["a", "b"]);          // T = string
const u = first([{ id: 1 }]);         // T = { id: number }

console.log(n?.toFixed(1), s?.toUpperCase(), u?.id);`,
          expect: '10.0 A 1'
        }
      ]
    },
    {
      heading: 'Inference and explicit type arguments',
      html: `
        <p>You almost never write the type argument yourself: TypeScript <b>infers</b> <code>T</code> from the arguments, just like it infers variable types. When it cannot (for example there are no arguments to look at), or when you want a wider type than it would pick, write it explicitly: <code>first&lt;string&gt;(...)</code>.</p>`,
      examples: [
        {
          code: ts`function makeList<T>(): T[] {
  return [];
}
function pair<T>(a: T, b: T): [T, T] {
  return [a, b];
}

const names = makeList<string>();    // nothing to infer from: say it
names.push("Ada");

const mixed = pair<string | number>("a", 1);   // wider than TypeScript would guess
console.log(names, mixed);
pair("a", 1);                         // error: T was inferred as string from "a"`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Several type parameters',
      html: `
        <p>A function can have as many type parameters as it needs, separated by commas. A classic example is <code>map</code>: it turns items of one type (<code>T</code>) into items of another (<code>U</code>), and the types are linked through the callback.</p>`,
      examples: [
        {
          code: ts`function mapArray<T, U>(items: T[], fn: (item: T) => U): U[] {
  const out: U[] = [];
  for (const item of items) out.push(fn(item));
  return out;
}

const lengths = mapArray(["tree", "sky"], (w) => w.length);     // T = string, U = number
const flags = mapArray([1, 0, 3], (n) => n > 0);                // T = number, U = boolean
console.log(lengths, flags);

function toPair<K, V>(key: K, value: V): [K, V] { return [key, value]; }
const p = toPair("age", 36);    // [string, number]
console.log(p);`,
          expect: "[ 4, 3 ] [ true, false, true ]\n[ 'age', 36 ]"
        }
      ]
    },
    {
      heading: 'Generics keep the link between input and output',
      html: `
        <p>The real power of a type parameter is that it <b>connects</b> places: the parameter type and the return type, two parameters, or a parameter and a callback. Every place that says <code>T</code> must agree. That is why a generic function is more precise than one that uses <code>unknown</code>: it remembers.</p>
        <p>A useful rule from the TypeScript handbook: <b>a type parameter should appear at least twice</b>. If it only appears once, it is not connecting anything, and a normal type would do.</p>`,
      examples: [
        {
          code: ts`// good: T links the input to the output
function identity<T>(value: T): T { return value; }

// pointless: T appears once, so it links nothing. Just use unknown:
function logIt<T>(value: T): void { console.log(value); }
function logIt2(value: unknown): void { console.log(value); }

const x = identity({ name: "Ada", age: 36 });   // keeps the full object type
console.log(x.name, x.age);
logIt(1); logIt2(2);`,
          expect: 'Ada 36\n1\n2'
        }
      ]
    },
    {
      heading: 'Generic arrow functions and function types',
      html: `
        <p>Arrow functions can be generic too: put the type parameter before the parentheses. A function <b>type</b> can also be generic, describing a function that works for any <code>T</code>.</p>`,
      examples: [
        {
          code: ts`const last = <T>(arr: T[]): T | undefined => arr[arr.length - 1];

type Picker = <T>(items: T[]) => T | undefined;
const randomish: Picker = (items) => items[Math.floor(items.length / 2)];

console.log(last([1, 2, 3]), randomish(["a", "b", "c"]));`,
          expect: '3 b'
        }
      ]
    },
    {
      heading: 'You have been using generics all along',
      html: `
        <p>Many built-in types are generic. Now the angle brackets make sense:</p>
        <ul>
          <li><code>Array&lt;string&gt;</code> = <code>string[]</code></li>
          <li><code>Promise&lt;number&gt;</code>: a promise that will give a number (Chapter 6)</li>
          <li><code>Map&lt;string, number&gt;</code>, <code>Set&lt;string&gt;</code></li>
          <li><code>Record&lt;string, number&gt;</code>, <code>Partial&lt;User&gt;</code> (the utility types at the end of this chapter)</li>
        </ul>
        <p>Array methods are generic functions: <code>map&lt;U&gt;(fn: (value: T) =&gt; U): U[]</code> is how <code>map</code> knows the new item type.</p>`,
      examples: [
        {
          code: ts`const scores = new Map<string, number>();
scores.set("ada", 90);
scores.set("alan", 85);
const best = [...scores.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
console.log(best);

const seen = new Set<string>(["a", "b", "a"]);
console.log(seen.size);`,
          expect: "[ 'ada', 90 ]\n2"
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>any</code> where a type parameter would keep the type.',
    'Adding a type parameter that is used only once. It connects nothing; use a plain type.',
    'Writing type arguments everywhere. Let TypeScript infer them unless it cannot or guesses too narrowly.',
    'Forgetting that a generic arrow function in a <code>.tsx</code> (React) file needs <code>&lt;T,&gt;</code> so it is not read as a JSX tag.'
  ],
  recap: [
    'A type parameter <code>&lt;T&gt;</code> is a variable for a type, filled in on each call.',
    'TypeScript usually infers type arguments; write them (<code>f&lt;string&gt;()</code>) when needed.',
    'Functions can have several type parameters, like <code>&lt;T, U&gt;</code> for map.',
    'Generics connect inputs to outputs. A type parameter should appear at least twice.',
    'Array, Promise, Map, Set and Record are all generic types.'
  ],
  exercises: [
    {
      id: 'gi-last',
      title: 'A generic last()',
      instructions: `<p>Write a generic <code>last&lt;T&gt;(items: T[]): T | undefined</code> that returns the last item, or <code>undefined</code> for an empty array.</p>`,
      starter: ts`function last(items: any[]): any {
  return items[items.length - 1];
}`,
      hint: 'function last<T>(items: T[]): T | undefined { ... }',
      solution: ts`function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}`,
      tests: ts`
// @check: the result type follows the input
const a = last([1, 2, 3]);
typeIs<Equal<typeof a, number | undefined>>();
const b = last(["x"]);
typeIs<Equal<typeof b, string | undefined>>();
// @end
test('values', () => { assertEqual(last([1, 2, 3]), 3); assertEqual(last([]), undefined); });
`
    },
    {
      id: 'gi-repeat',
      title: 'Repeat anything',
      instructions: `<p>Write <code>repeat&lt;T&gt;(value: T, times: number): T[]</code>. <code>repeat("ab", 3)</code> → <code>["ab", "ab", "ab"]</code>.</p>`,
      starter: ts`function repeat(value: unknown, times: number): unknown[] {
  return [];
}`,
      hint: 'Array.from({ length: times }, () => value) or a loop that pushes value.',
      solution: ts`function repeat<T>(value: T, times: number): T[] {
  return Array.from({ length: times }, () => value);
}`,
      tests: ts`
// @check: keeps the item type
const r = repeat(true, 2);
typeIs<Equal<typeof r, boolean[]>>();
// @end
test('repeat', () => { assertEqual(repeat("ab", 3), ["ab", "ab", "ab"]); assertEqual(repeat(1, 0), []); });
`
    },
    {
      id: 'gi-group',
      title: 'Group by a key',
      instructions: `<p>Write <code>groupBy&lt;T&gt;(items: T[], keyOf: (item: T) =&gt; string): Record&lt;string, T[]&gt;</code>. Example: grouping words by their first letter.</p>`,
      starter: ts`function groupBy(items, keyOf) {
  return {};
}`,
      hint: 'const out: Record<string, T[]> = {}; for each item: const k = keyOf(item); (out[k] ??= []).push(item);',
      solution: ts`function groupBy<T>(items: T[], keyOf: (item: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const item of items) {
    const k = keyOf(item);
    (out[k] ??= []).push(item);
  }
  return out;
}`,
      tests: ts`
// @check: the callback gets the item type, and the result keeps it
const g = groupBy([{ n: 1 }, { n: 2 }], (x) => (x.n % 2 ? "odd" : "even"));
typeIs<Equal<typeof g, Record<string, { n: number }[]>>>();
// @end
test('words by first letter', () => assertEqual(groupBy(["apple", "avocado", "banana"], (w) => w[0]), { a: ["apple", "avocado"], b: ["banana"] }));
test('empty', () => assertEqual(groupBy([], () => "x"), {}));
`
    },
    {
      id: 'gi-zip',
      title: 'Zip with two type parameters',
      instructions: `<p>Write <code>zip&lt;A, B&gt;(as: A[], bs: B[]): [A, B][]</code>, stopping at the shorter array.</p>`,
      starter: ts`function zip(as: unknown[], bs: unknown[]): unknown[] {
  return [];
}`,
      hint: 'const out: [A, B][] = []; for (let i = 0; i < Math.min(as.length, bs.length); i++) out.push([as[i], bs[i]]);',
      solution: ts`function zip<A, B>(as: A[], bs: B[]): [A, B][] {
  const out: [A, B][] = [];
  for (let i = 0; i < Math.min(as.length, bs.length); i++) out.push([as[i], bs[i]]);
  return out;
}`,
      tests: ts`
// @check: zip(string[], number[]) is [string, number][]
const z = zip(["a"], [1]);
typeIs<Equal<typeof z, [string, number][]>>();
// @end
test('zip', () => assertEqual(zip(["a", "b", "c"], [1, 2]), [["a", 1], ["b", 2]]));
`
    }
  ],
  quiz: [
    {
      q: 'What is <code>T</code> in <code>function f&lt;T&gt;(x: T): T</code>?',
      options: ['A value', 'A type parameter: a placeholder for a type, filled in on each call', 'The type "T"', 'any'],
      answer: 1,
      explain: 'Type parameters are variables for types.'
    },
    {
      q: 'What type does <code>first(["a", "b"])</code> have, with <code>first&lt;T&gt;(arr: T[]): T | undefined</code>?',
      options: ['<code>any</code>', '<code>string | undefined</code>', '<code>T</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'T is inferred as string.'
    },
    {
      q: 'Why is a generic better than <code>any</code> here?',
      options: ['It is faster', 'It keeps the type information: the output type matches the input type', 'It allows more values', 'There is no difference'],
      answer: 1,
      explain: 'Generics stay fully type-safe.'
    },
    {
      q: 'When must you write a type argument yourself, like <code>f&lt;string&gt;()</code>?',
      options: ['Always', 'When TypeScript cannot infer it, or would infer something too narrow', 'Never', 'Only for classes'],
      answer: 1,
      explain: 'Inference handles most calls.'
    },
    {
      q: 'What does the rule "a type parameter should appear at least twice" mean?',
      options: ['Write it twice in the brackets', 'It should connect two places (e.g. a parameter and the return type), otherwise it is pointless', 'Call the function twice', 'Use two type parameters'],
      answer: 1,
      explain: 'A type parameter that connects nothing can be replaced by a plain type.'
    },
    {
      q: 'Which is NOT generic?',
      options: ['<code>Array&lt;T&gt;</code>', '<code>Promise&lt;T&gt;</code>', '<code>Map&lt;K, V&gt;</code>', '<code>number</code>'],
      answer: 3,
      explain: 'number takes no type parameters.'
    }
  ],
  project: {
    id: 'gi-collection',
    title: 'Project: A toolbox of generic helpers',
    instructions: `<p>Write five small generic helpers that work for any item type:</p>
      <ol>
        <li><code>chunk&lt;T&gt;(items: T[], size: number): T[][]</code>: split into groups of <code>size</code> (the last may be smaller).</li>
        <li><code>unique&lt;T&gt;(items: T[]): T[]</code>: remove duplicates, keeping the first one (use a Set).</li>
        <li><code>partition&lt;T&gt;(items: T[], test: (item: T) =&gt; boolean): [T[], T[]]</code>: the items that pass, and those that fail.</li>
        <li><code>maxBy&lt;T&gt;(items: T[], score: (item: T) =&gt; number): T | undefined</code></li>
        <li><code>countBy&lt;T&gt;(items: T[], keyOf: (item: T) =&gt; string): Map&lt;string, number&gt;</code></li>
      </ol>`,
    starter: ts`function chunk<T>(items: T[], size: number): T[][] {
  return [];
}
`,
    hint: 'chunk: for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size)); unique: return [...new Set(items)];',
    solution: ts`function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function partition<T>(items: T[], test: (item: T) => boolean): [T[], T[]] {
  const yes: T[] = [], no: T[] = [];
  for (const item of items) (test(item) ? yes : no).push(item);
  return [yes, no];
}

function maxBy<T>(items: T[], score: (item: T) => number): T | undefined {
  let best: T | undefined, bestScore = -Infinity;
  for (const item of items) {
    const s = score(item);
    if (s > bestScore) { best = item; bestScore = s; }
  }
  return best;
}

function countBy<T>(items: T[], keyOf: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const k = keyOf(item);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}`,
    tests: ts`
// @check: the helpers keep the item type
const c = chunk(["a", "b", "c"], 2);
typeIs<Equal<typeof c, string[][]>>();
const pt = partition([1, 2, 3], (n) => n > 1);
typeIs<Equal<typeof pt, [number[], number[]]>>();
const m = maxBy([{ n: "a", age: 3 }], (p) => p.age);
typeIs<Equal<typeof m, { n: string; age: number } | undefined>>();
// @end
test('chunk', () => { assertEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]); assertEqual(chunk([], 3), []); });
test('unique', () => assertEqual(unique(["a", "b", "a", "c", "b"]), ["a", "b", "c"]));
test('partition', () => assertEqual(partition([1, 2, 3, 4], (n) => n % 2 === 0), [[2, 4], [1, 3]]));
test('maxBy', () => { assertEqual(maxBy(["kiwi", "banana", "fig"], (s) => s.length), "banana"); assertEqual(maxBy([], () => 1), undefined); });
test('countBy', () => assertEqual(countBy(["one", "two", "three", "four"], (w) => String(w.length)), new Map([["3", 2], ["5", 1], ["4", 1]])));
`,
    stretch: [
      'Add <code>sortBy&lt;T&gt;(items: T[], key: (item: T) =&gt; number | string): T[]</code> that returns a sorted copy.',
      'Make <code>unique</code> accept an optional key function to decide what counts as a duplicate.'
    ]
  }
});
