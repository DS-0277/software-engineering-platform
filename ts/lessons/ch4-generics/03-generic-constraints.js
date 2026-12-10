window.LESSONS.push({
  id: 'generic-constraints',
  title: 'Generic Constraints and Defaults',
  summary: 'Limit what a type parameter may be with extends, give it a default, and learn when a generic is the right tool and when it is not.',
  sections: [
    {
      heading: 'Why constraints',
      html: `
        <p>A plain type parameter <code>T</code> could be <b>anything</b>, so inside the function you may do almost nothing with it. If your function reads <code>value.length</code>, TypeScript must know every possible T has a <code>length</code>. A <b>constraint</b> says so:</p>
        <pre>function longest&lt;T extends { length: number }&gt;(a: T, b: T): T { ... }</pre>
        <p>Read <code>T extends X</code> as "T can be any type that is assignable to X". Callers still get their exact type back (a string stays a string, an array stays an array), and the body may use everything X promises.</p>`,
      examples: [
        {
          code: ts`function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

const word = longest("apple", "kiwi");       // "apple" | "kiwi" (literals are kept)
const list = longest([1, 2], [1, 2, 3]);     // number[]
console.log(word.toUpperCase(), list.length);
longest(10, 20);                              // error: number has no length`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Constraining to an interface',
      html: `
        <p>Constraints are usually interfaces. Here any object with an <code>id</code> works, and the function returns the caller's full type, not just <code>HasId</code>. That is the difference from a plain parameter of type <code>HasId</code>, which would forget the other properties.</p>`,
      examples: [
        {
          code: ts`interface HasId { id: number }

function findById<T extends HasId>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

const products = [{ id: 1, name: "Pen", price: 2 }, { id: 2, name: "Ink", price: 9 }];
const ink = findById(products, 2);
console.log(ink?.name, ink?.price);    // name and price are still known`,
          expect: 'Ink 9'
        }
      ]
    },
    {
      heading: 'One parameter constraining another',
      html: `
        <p>A type parameter may be constrained by an <b>earlier</b> one. You met the most common case, <code>K extends keyof T</code>, in the previous lesson. Another: copying only the fields that exist in the target.</p>`,
      examples: [
        {
          code: ts`function assign<T extends object, U extends Partial<T>>(target: T, patch: U): T {
  return { ...target, ...patch };
}

const user = { name: "Ada", age: 36 };
console.log(assign(user, { age: 37 }));
assign(user, { email: "a@b.c" });        // error: email is not part of user`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Default type parameters',
      html: `
        <p>Like function parameters, type parameters can have <b>defaults</b>: <code>&lt;T = string&gt;</code>. The default is used when the type cannot be inferred and none is written. Defaults are most useful on generic <b>types</b> such as <code>Response&lt;T = unknown&gt;</code>, so short names work for the common case.</p>
        <p>You can combine a constraint and a default: <code>&lt;T extends object = {}&gt;</code>. Parameters with defaults must come after those without.</p>`,
      examples: [
        {
          code: ts`interface ApiResponse<T = unknown, E = string> {
  ok: boolean;
  data?: T;
  error?: E;
}

const raw: ApiResponse = { ok: true, data: 42 };              // data is unknown
const typed: ApiResponse<number[]> = { ok: true, data: [1, 2] };
const failed: ApiResponse<never, { code: number }> = { ok: false, error: { code: 404 } };

console.log(raw.ok, typed.data?.length, failed.error?.code);`,
          expect: 'true 2 404'
        }
      ]
    },
    {
      heading: 'const type parameters',
      html: `
        <p>When TypeScript infers T from <code>["a", "b"]</code>, it widens to <code>string[]</code>. Adding <code>const</code> before the type parameter asks for the narrowest type, as if the caller wrote <code>as const</code>:</p>`,
      examples: [
        {
          code: ts`function routes<const T extends readonly string[]>(paths: T): T {
  return paths;
}
function loose<T extends readonly string[]>(paths: T): T {
  return paths;
}

const a = routes(["/home", "/about"]);   // readonly ["/home", "/about"]
const b = loose(["/home", "/about"]);    // string[]

type First = (typeof a)[0];               // "/home"
const f: First = "/home";
console.log(f, b.length);`,
          expect: '/home 2'
        }
      ]
    },
    {
      heading: 'When not to use a generic',
      html: `
        <p>A good rule from the TypeScript handbook: <b>a type parameter should appear at least twice</b>. It exists to connect two places (an input and an output, or two inputs). If T appears only once, a plain type is simpler and clearer:</p>
        <pre>// pointless generic: T is used once
function greet&lt;T extends string&gt;(name: T): void { ... }
// better
function greet(name: string): void { ... }</pre>
        <p>Also prefer constraining the <b>whole</b> type over picking it apart. <code>&lt;T extends any[]&gt;(arr: T)</code> loses item information that <code>&lt;T&gt;(arr: T[])</code> keeps.</p>`,
      tip: 'Generics are a tool for <b>relationships</b> between types. No relationship, no generic.'
    }
  ],
  mistakes: [
    'Accessing properties on an unconstrained <code>T</code> (error: Property does not exist on type T). Add <code>extends</code>.',
    'Using a constraint type as the return type (<code>HasId</code>) instead of <code>T</code>, which throws away the caller\'s extra properties.',
    'Adding type parameters that are used only once.',
    'Putting a type parameter with a default before one without.'
  ],
  recap: [
    '<code>T extends X</code>: T can be any type assignable to X; the body may use X\'s members.',
    'Return <code>T</code>, not the constraint, to keep the caller\'s full type.',
    'Parameters can constrain each other: <code>K extends keyof T</code>, <code>U extends Partial&lt;T&gt;</code>.',
    'Defaults: <code>&lt;T = unknown&gt;</code>; <code>const T</code> infers literal types.',
    'A type parameter should appear at least twice.'
  ],
  exercises: [
    {
      id: 'gc-max',
      title: 'Max by a number',
      instructions: `<p>Write <code>maxBy&lt;T&gt;(items: T[], score: (item: T) =&gt; number): T | undefined</code> that returns the item with the highest score (the first one on a tie), or <code>undefined</code> for an empty array.</p>`,
      starter: ts`function maxBy(items: any[], score: (item: any) => number): any {
  return undefined;
}`,
      hint: 'Loop, keep best and bestScore. Start with best: T | undefined = undefined and bestScore = -Infinity.',
      solution: ts`function maxBy<T>(items: T[], score: (item: T) => number): T | undefined {
  let best: T | undefined = undefined;
  let bestScore = -Infinity;
  for (const item of items) {
    const s = score(item);
    if (s > bestScore) { best = item; bestScore = s; }
  }
  return best;
}`,
      tests: ts`
const people = [{ name: "Ada", age: 36 }, { name: "Alan", age: 41 }, { name: "Grace", age: 41 }];
// @check: maxBy keeps the item type
const oldest = maxBy(people, (p) => p.age);
typeIs<Equal<typeof oldest, { name: string; age: number } | undefined>>();
// @end
test('maxBy', () => { assertEqual(oldest, { name: "Alan", age: 41 }); assertEqual(maxBy(["a", "ccc", "bb"], (s) => s.length), "ccc"); });
test('empty', () => assertEqual(maxBy([], () => 1), undefined));
`
    },
    {
      id: 'gc-merge-id',
      title: 'Anything with an id',
      instructions: `<p>Write <code>indexById&lt;T extends { id: string }&gt;(items: T[]): Record&lt;string, T&gt;</code> that builds a lookup object from id to item. Items without a string <code>id</code> must be a type error.</p>`,
      starter: ts`function indexById(items: any[]): any {
  return {};
}`,
      hint: 'const out: Record<string, T> = {}; for (const item of items) out[item.id] = item;',
      solution: ts`function indexById<T extends { id: string }>(items: T[]): Record<string, T> {
  const out: Record<string, T> = {};
  for (const item of items) out[item.id] = item;
  return out;
}`,
      tests: ts`
const tags = [{ id: "ts", label: "TypeScript" }, { id: "py", label: "Python" }];
// @check: the result keeps the full item type
const byId = indexById(tags);
typeIs<Equal<typeof byId, Record<string, { id: string; label: string }>>>();
// @check: items need a string id
// @ts-expect-error
indexById([{ id: 1 }]);
// @end
test('indexById', () => assertEqual(byId["py"].label, "Python"));
`
    },
    {
      id: 'gc-length',
      title: 'Constrain to length',
      instructions: `<p><code>shortest</code> should accept anything with a numeric <code>length</code> (strings, arrays…) and return the caller's own type. Add the type parameter and constraint.</p>`,
      starter: ts`function shortest(a: any, b: any): any {
  return a.length <= b.length ? a : b;
}`,
      hint: 'function shortest<T extends { length: number }>(a: T, b: T): T',
      solution: ts`function shortest<T extends { length: number }>(a: T, b: T): T {
  return a.length <= b.length ? a : b;
}`,
      tests: ts`
// @check: strings stay strings
const hello: string = "hello";
const s = shortest(hello, "hi");
typeIs<Equal<typeof s, string>>();
// @check: arrays stay arrays
const arr = shortest([1, 2, 3], [4]);
typeIs<Equal<typeof arr, number[]>>();
// @check: numbers are rejected
// @ts-expect-error
shortest(1, 2);
// @end
test('shortest', () => { assertEqual(s, "hi"); assertEqual(arr, [4]); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>&lt;T extends { length: number }&gt;</code> allow?',
      options: ['Only arrays', 'Any type that has a numeric length property', 'Only strings', 'Only types named length'],
      answer: 1,
      explain: 'A constraint accepts any type assignable to it.'
    },
    {
      q: 'Why return <code>T</code> instead of the constraint type <code>HasId</code>?',
      options: ['It is faster', 'It keeps the caller\'s extra properties in the result type', 'HasId cannot be returned', 'No reason'],
      answer: 1,
      explain: 'Returning the constraint would forget everything else about the caller\'s type.'
    },
    {
      q: 'What is a type parameter default?',
      options: ['A value used at run time', 'A type used when none is given or inferred', 'The constraint', 'A required argument'],
      answer: 1,
      explain: 'Like <T = unknown>, used when the type is not supplied.'
    },
    {
      q: 'What does <code>const T</code> on a type parameter do?',
      options: ['Makes T readonly at run time', 'Infers the narrowest (literal) type, like as const', 'Forbids changing T', 'Nothing'],
      answer: 1,
      explain: 'const type parameters infer literal and readonly tuple types.'
    },
    {
      q: 'A type parameter used only once in a signature is usually…',
      options: ['Required', 'A sign a plain type would do', 'Faster', 'An error'],
      answer: 1,
      explain: 'Generics connect two places. One use means no connection.'
    }
  ],
  project: {
    id: 'gc-cache',
    title: 'Project: A typed cache with expiry',
    instructions: `<p>Build <code>createCache&lt;K extends string | number, V&gt;(ttl: number)</code> that returns an object with:</p>
      <ul>
        <li><code>set(key: K, value: V, now: number): void</code></li>
        <li><code>get(key: K, now: number): V | undefined</code>: undefined when missing or when <code>now - storedAt &gt;= ttl</code> (and an expired entry is removed)</li>
        <li><code>size(): number</code></li>
        <li><code>getOrSet(key: K, make: () =&gt; V, now: number): V</code>: returns the cached value or makes, stores and returns a new one.</li>
      </ul>
      <p>The time is passed in as <code>now</code> so tests are predictable. Object keys like <code>{ id: 1 }</code> must be rejected.</p>`,
    starter: ts`function createCache(ttl: number) {
  // use a Map inside
}`,
    hint: 'const store = new Map<K, { value: V; at: number }>(); In get: const e = store.get(key); if (!e) return undefined; if (now - e.at >= ttl) { store.delete(key); return undefined; } return e.value;',
    solution: ts`function createCache<K extends string | number, V>(ttl: number) {
  const store = new Map<K, { value: V; at: number }>();
  return {
    set(key: K, value: V, now: number): void {
      store.set(key, { value, at: now });
    },
    get(key: K, now: number): V | undefined {
      const entry = store.get(key);
      if (!entry) return undefined;
      if (now - entry.at >= ttl) {
        store.delete(key);
        return undefined;
      }
      return entry.value;
    },
    size(): number {
      return store.size;
    },
    getOrSet(key: K, make: () => V, now: number): V {
      const hit = this.get(key, now);
      if (hit !== undefined) return hit;
      const value = make();
      this.set(key, value, now);
      return value;
    }
  };
}`,
    tests: ts`
const cache = createCache<string, number>(100);
// @check: get returns V | undefined
const g = cache.get("a", 0);
typeIs<Equal<typeof g, number | undefined>>();
// @check: values must be V
// @ts-expect-error
cache.set("a", "one", 0);
// @check: object keys are rejected
// @ts-expect-error
createCache<{ id: number }, string>(10);
// @end
test('set and get', () => { const c = createCache<string, number>(100); c.set("a", 1, 0); assertEqual(c.get("a", 50), 1); assertEqual(c.size(), 1); });
test('expiry removes', () => { const c = createCache<string, number>(100); c.set("a", 1, 0); assertEqual(c.get("a", 100), undefined); assertEqual(c.size(), 0); });
test('getOrSet', () => {
  const c = createCache<number, string>(10);
  let calls = 0;
  const make = () => { calls++; return "v" + calls; };
  assertEqual(c.getOrSet(1, make, 0), "v1");
  assertEqual(c.getOrSet(1, make, 5), "v1");
  assertEqual(c.getOrSet(1, make, 20), "v2");
  assertEqual(calls, 2);
});
`,
    stretch: [
      'Add <code>prune(now)</code> that removes every expired entry and returns how many it removed.',
      'Give V a default of <code>unknown</code> and see what <code>createCache&lt;string&gt;(10)</code> becomes.'
    ]
  }
});
