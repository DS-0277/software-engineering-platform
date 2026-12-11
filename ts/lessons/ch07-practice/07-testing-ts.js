window.LESSONS.push({
  id: 'testing-ts',
  title: 'Testing TypeScript Code',
  summary: 'What types already prove and what still needs tests, writing type-level tests like the ones in this course, typed spies and fakes without as any, fixture builders, and a small test library whose matchers depend on the value\'s type.',
  sections: [
    {
      heading: 'What types prove, and what they do not',
      html: `
        <p>Types remove a whole class of tests: you no longer test "what if someone passes a string here?" when the parameter is a <code>number</code>. But types say nothing about <b>behaviour</b>: whether the total is right, whether the sort is stable, whether the error message is helpful. And types vanish at run time, so data from outside still needs runtime checks and tests for them.</p>
        <ul>
          <li><b>Runtime tests</b> (Vitest, Jest, <code>node:test</code>): behaviour, edge cases, error paths.</li>
          <li><b>Type tests</b>: for code whose <i>types</i> are the product: generic helpers, libraries, API clients. They check that good calls compile with the right result type, and bad calls are rejected.</li>
        </ul>
        <p>The exercises in this course use both: <code>test(...)</code> blocks run your code, and <code>// @check</code> blocks are type tests.</p>`
    },
    {
      heading: 'Type tests from scratch',
      html: `
        <p>A type test needs two tools. <code>Equal&lt;A, B&gt;</code> is <code>true</code> only when two types are exactly the same (Chapter 5 shows how it works), and <code>Expect&lt;T extends true&gt;</code> fails to compile unless it gets <code>true</code>. For "this must not compile", put <code>// @ts-expect-error</code> on the line before: it is itself an error if the next line has <b>no</b> error, so the test cannot pass silently. Never use <code>@ts-ignore</code> in tests: it stays quiet either way.</p>`,
      examples: [
        {
          code: ts`type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

function first<T>(items: readonly T[]): T | undefined { return items[0]; }

// type tests: they "run" when the file compiles
type Tests = [
  Expect<Equal<ReturnType<typeof first<number>>, number | undefined>>,
  Expect<Equal<Parameters<typeof first<string>>[0], readonly string[]>>
];
// @ts-expect-error: first needs an array
first(42);
console.log("types ok");`,
          expect: 'types ok'
        },
        {
          caption: 'A type test that fails is a compile error:',
          code: ts`type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
function first<T>(items: readonly T[]): T | undefined { return items[0]; }
type Test = Expect<Equal<ReturnType<typeof first<number>>, number>>;   // forgot undefined`,
          expectError: true
        }
      ],
      tip: 'Real projects use a library for this: Vitest has <code>expectTypeOf(x).toEqualTypeOf&lt;T&gt;()</code>, and <code>tsd</code> or <code>expect-type</code> work with any runner. Type tests run when you type-check (<code>tsc --noEmit</code> or <code>vitest --typecheck</code>).'
    },
    {
      heading: 'Typed spies',
      html: `
        <p>A <b>spy</b> records how a function was called. A typed spy keeps the real function's signature with <code>Parameters&lt;F&gt;</code> and <code>ReturnType&lt;F&gt;</code>, so the recorded calls are typed tuples and the spy can be passed anywhere the real function goes. This is what <code>vi.fn&lt;F&gt;()</code> and <code>jest.fn</code> do.</p>`,
      examples: [
        {
          code: ts`type Spy<F extends (...args: any[]) => any> = F & { calls: Parameters<F>[] };

function spy<F extends (...args: any[]) => any>(impl: F): Spy<F> {
  const calls: Parameters<F>[] = [];
  const fn = ((...args: Parameters<F>) => { calls.push(args); return impl(...args); }) as F;
  return Object.assign(fn, { calls });
}

function checkout(total: number, send: (to: string, amount: number) => boolean): string {
  return send("ada@example.com", total) ? "sent" : "failed";
}

const send = spy((to: string, amount: number) => amount > 0);
console.log(checkout(25, send), checkout(0, send));
const [to, amount] = send.calls[0];                 // typed: string, number
console.log(send.calls.length, to, amount.toFixed(2));`,
          expect: 'sent failed\n2 ada@example.com 25.00'
        }
      ]
    },
    {
      heading: 'Fakes without as any',
      html: `
        <p>Tests often need an object that implements a big interface, but the test only touches two methods. <code>{} as any</code> or <code>as Mailer</code> compiles, then fails at run time with "x is not a function" when the code calls a method you forgot. Better options:</p>
        <ul>
          <li>Depend on <b>small interfaces</b> in your code, so fakes are small too.</li>
          <li>Build the fake with <code>satisfies</code> so TypeScript checks every method you did write.</li>
          <li>For partial fakes, write a helper that throws a clear error for any method you did not provide.</li>
        </ul>`,
      examples: [
        {
          code: ts`interface Clock { now(): number }
interface Store { get(key: string): string | undefined; set(key: string, value: string): void }

function remember(store: Store, clock: Clock, key: string): string {
  const old = store.get(key);
  if (old) return "cached " + old;
  store.set(key, String(clock.now()));
  return "stored";
}

const data = new Map<string, string>();
const fakeStore = { get: (k: string) => data.get(k), set: (k: string, v: string) => void data.set(k, v) } satisfies Store;
const fakeClock = { now: () => 1700 } satisfies Clock;

console.log(remember(fakeStore, fakeClock, "a"), remember(fakeStore, fakeClock, "a"));`,
          expect: 'stored cached 1700'
        }
      ]
    },
    {
      heading: 'Fixture builders',
      html: `
        <p>Test data for a big type (a user with an address, settings and a plan) is long and repetitive. A <b>fixture builder</b> holds one valid default object and lets each test override only what it cares about. A <code>DeepPartial&lt;T&gt;</code> parameter makes the overrides typed, so a renamed field breaks the tests at compile time instead of silently doing nothing.</p>`,
      examples: [
        {
          code: ts`type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

interface User { name: string; plan: "free" | "pro"; address: { city: string; country: string } }

const baseUser: User = { name: "Test User", plan: "free", address: { city: "Lisbon", country: "PT" } };

function makeUser(over: DeepPartial<User> = {}): User {
  return { ...baseUser, ...over, address: { ...baseUser.address, ...over.address } } as User;
}

console.log(makeUser({ plan: "pro" }).plan, makeUser({ address: { city: "Porto" } }).address);`,
          expect: "pro { city: 'Porto', country: 'PT' }"
        },
        {
          caption: 'A typo in a test override is caught:',
          code: ts`type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
interface User { name: string; plan: "free" | "pro" }
declare function makeUser(over?: DeepPartial<User>): User;
makeUser({ plan: "premium" });`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Writing tests for things the type checker already guarantees, and none for behaviour.',
    'Using <code>@ts-ignore</code> instead of <code>@ts-expect-error</code> in type tests.',
    'Casting fakes with <code>as any</code>, so missing methods only show up as runtime crashes.',
    'Running tests with a tool that strips types and never running <code>tsc --noEmit</code>, so type tests never run.'
  ],
  recap: [
    'Types replace "wrong type" tests, not behaviour tests.',
    '<code>Expect&lt;Equal&lt;A, B&gt;&gt;</code> and <code>@ts-expect-error</code> make type tests.',
    'Typed spies keep the real signature with Parameters and ReturnType.',
    'Build fakes with <code>satisfies</code>; build fixtures with typed overrides.'
  ],
  exercises: [
    {
      id: 'tt-spy',
      title: 'A spy with a fake return value',
      instructions: `<p>Write <code>stub&lt;F&gt;()</code> that returns a function with signature <code>F</code> plus: <code>calls</code> (the argument tuples so far), <code>returns(value: ReturnType&lt;F&gt;)</code> (what later calls return; returns the stub for chaining) and <code>calledWith(...args: Parameters&lt;F&gt;): boolean</code> (true if any call had exactly those arguments, compared with <code>JSON.stringify</code>). Calling the stub before <code>returns</code> throws <code>Error("stub has no return value")</code>.</p>`,
      starter: ts`type Fn = (...args: any[]) => any;
type Stub<F extends Fn> = F & {
  calls: Parameters<F>[];
  returns(value: ReturnType<F>): Stub<F>;
  calledWith(...args: Parameters<F>): boolean;
};

function stub<F extends Fn>(): Stub<F> {
  throw new Error("not done");
}`,
      hint: 'let has = false, value: ReturnType<F>; const fn = (...args) => { calls.push(args); if (!has) throw ...; return value; }; then Object.assign(fn, { calls, returns(v) { value = v; has = true; return s; }, calledWith(...a) { ... } }).',
      solution: ts`type Fn = (...args: any[]) => any;
type Stub<F extends Fn> = F & {
  calls: Parameters<F>[];
  returns(value: ReturnType<F>): Stub<F>;
  calledWith(...args: Parameters<F>): boolean;
};

function stub<F extends Fn>(): Stub<F> {
  const calls: Parameters<F>[] = [];
  let has = false;
  let value: ReturnType<F>;
  const fn = (...args: Parameters<F>) => {
    calls.push(args);
    if (!has) throw new Error("stub has no return value");
    return value;
  };
  const s: Stub<F> = Object.assign(fn as F, {
    calls,
    returns(v: ReturnType<F>) { value = v; has = true; return s; },
    calledWith(...args: Parameters<F>) { return calls.some((c) => JSON.stringify(c) === JSON.stringify(args)); }
  });
  return s;
}`,
      tests: ts`
type Price = (sku: string, qty: number) => number;
test('records and returns', () => {
  const price = stub<Price>().returns(9.5);
  const total = price("tea", 2) + price("cake", 1);
  assertEqual([total, price.calls, price.calledWith("tea", 2), price.calledWith("tea", 3)], [19, [["tea", 2], ["cake", 1]], true, false]);
});
test('no value yet', () => assertThrows(() => stub<Price>()("x", 1), "stub has no return value"));
// @check: typed
const p = stub<Price>();
// @ts-expect-error
() => { p.returns("free"); };
// @ts-expect-error
() => { p.calledWith("tea"); };
// @end
`
    },
    {
      id: 'tt-type-tests',
      title: 'Write the type tests',
      instructions: `<p>The function <code>pick</code> is finished. Your job is to write its <b>type tests</b> as a tuple type <code>Tests</code> using <code>Expect</code> and <code>Equal</code>, with at least these three checks: picking <code>"a"</code> from <code>{ a: number; b: string }</code> gives <code>{ a: number }</code>; picking <code>"a"</code> and <code>"b"</code> gives both; and (with <code>@ts-expect-error</code> on a line of real code) picking a key that does not exist is rejected.</p>`,
      starter: ts`type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) out[k] = obj[k];
  return out;
}

const sample = { a: 1, b: "x" };
`,
      hint: 'type Tests = [Expect<Equal<ReturnType<typeof pick<typeof sample, "a">>, { a: number }>>, ...]. Or: const one = pick(sample, "a"); then Expect<Equal<typeof one, Pick<...>>>.',
      solution: ts`type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

function pick<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) out[k] = obj[k];
  return out;
}

const sample = { a: 1, b: "x" };
const one = pick(sample, "a");
const both = pick(sample, "a", "b");

type Tests = [
  Expect<Equal<typeof one, Pick<{ a: number; b: string }, "a">>>,
  Expect<Equal<typeof both, Pick<{ a: number; b: string }, "a" | "b">>>
];

// @ts-expect-error
pick(sample, "c");`,
      tests: ts`
test('still works', () => assertEqual(pick({ a: 1, b: "x" }, "b"), { b: "x" }));
test('has a Tests tuple with Expect and Equal', () => {
  const s = source.replace(/\s+/g, " ");
  assert(/type Tests = \[/.test(s), "write type Tests = [ ... ]");
  assert((s.match(/Expect<Equal</g) || []).length >= 2, "use Expect<Equal<...>> at least twice");
  assert(/@ts-expect-error/.test(s), "add a @ts-expect-error test for a bad key");
});
`
    }
  ],
  quiz: [
    { q: 'Why prefer <code>@ts-expect-error</code> to <code>@ts-ignore</code> in type tests?', options: ['It is shorter', 'It is an error itself when the next line has no error', 'It works at run time', 'They are the same'], answer: 1, explain: 'So a "must fail" test cannot pass silently.' },
    { q: 'When do type tests "run"?', options: ['When the test runner executes them', 'When the code is type-checked', 'Never', 'In the browser'], answer: 1, explain: 'They are compile errors or not, so run tsc --noEmit (or vitest --typecheck).' },
    { q: 'What is the danger of <code>const fake = {} as Mailer</code>?', options: ['None', 'Missing methods compile and crash at run time', 'It is slow', 'It changes Mailer'], answer: 1, explain: 'The cast hides the missing members.' },
    { q: 'What does a typed spy use to keep the real signature?', options: ['any', 'Parameters&lt;F&gt; and ReturnType&lt;F&gt;', 'Function', 'unknown[]'], answer: 1, explain: 'Recorded calls become typed tuples.' }
  ],
  project: {
    id: 'tt-project',
    title: 'Project: A tiny test library with typed matchers',
    instructions: `<p>Build <code>check(value)</code>, an assertion helper whose matchers depend on the type of <code>value</code>:</p>
      <ul>
        <li>Always: <code>toBe(expected: T)</code> (uses <code>Object.is</code>) and <code>toEqual(expected: T)</code> (compares <code>JSON.stringify</code>).</li>
        <li>Only when T is a number: <code>toBeCloseTo(expected: number, digits = 2)</code> (passes when <code>Math.abs(a - b) &lt; 10 ** -digits / 2</code>).</li>
        <li>Only when T is an array: <code>toContain(item)</code> with the element type, and <code>toHaveLength(n: number)</code>.</li>
        <li>Only when T is a function: <code>toThrow(message?: string)</code>.</li>
        <li>A failing matcher throws <code>Error</code> with a message like <code>"expected 3 to be 4"</code> (use <code>JSON.stringify</code> for both values; for toThrow use <code>"expected function to throw"</code>).</li>
        <li>Matchers that do not apply must be <b>type errors</b>, for example <code>check("hi").toBeCloseTo(1)</code>.</li>
      </ul>`,
    starter: ts`type Base<T> = { toBe(expected: T): void; toEqual(expected: T): void };
`,
    hint: 'type Matchers<T> = Base<T> & ([T] extends [number] ? NumberMatchers : {}) & ([T] extends [readonly (infer U)[]] ? ArrayMatchers<U> : {}) & ([T] extends [(...a: any[]) => any] ? FnMatchers : {}). Build one object with every matcher at run time, and cast it to Matchers<T>.',
    solution: ts`type Base<T> = { toBe(expected: T): void; toEqual(expected: T): void };
type NumberMatchers = { toBeCloseTo(expected: number, digits?: number): void };
type ArrayMatchers<U> = { toContain(item: U): void; toHaveLength(n: number): void };
type FnMatchers = { toThrow(message?: string): void };

type Matchers<T> = Base<T>
  & ([T] extends [number] ? NumberMatchers : {})
  & ([T] extends [readonly (infer U)[]] ? ArrayMatchers<U> : {})
  & ([T] extends [(...args: any[]) => any] ? FnMatchers : {});

const show = (v: unknown) => (typeof v === "function" ? "function" : JSON.stringify(v));

function check<T>(value: T): Matchers<T> {
  const fail = (what: string, expected: unknown) => {
    throw new Error("expected " + show(value) + " " + what + " " + show(expected));
  };
  const all = {
    toBe(expected: T) { if (!Object.is(value, expected)) fail("to be", expected); },
    toEqual(expected: T) { if (JSON.stringify(value) !== JSON.stringify(expected)) fail("to equal", expected); },
    toBeCloseTo(expected: number, digits = 2) {
      if (!(Math.abs((value as number) - expected) < 10 ** -digits / 2)) fail("to be close to", expected);
    },
    toContain(item: unknown) { if (!(value as unknown[]).includes(item)) fail("to contain", item); },
    toHaveLength(n: number) { if ((value as unknown[]).length !== n) fail("to have length", n); },
    toThrow(message?: string) {
      try { (value as () => unknown)(); } catch (e) {
        if (message !== undefined && (e as Error).message !== message) fail("to throw", message);
        return;
      }
      throw new Error("expected function to throw");
    }
  };
  return all as unknown as Matchers<T>;
}`,
    tests: ts`
test('passing matchers', () => {
  check(3).toBe(3);
  check({ a: [1] }).toEqual({ a: [1] });
  check(0.1 + 0.2).toBeCloseTo(0.3);
  check(["x", "y"]).toContain("y");
  check([1, 2, 3]).toHaveLength(3);
  check(() => { throw new Error("boom"); }).toThrow("boom");
});
test('failure messages', () => {
  assertThrows(() => check(3).toBe(4), "expected 3 to be 4");
  assertThrows(() => check([1]).toContain(2), "expected [1] to contain 2");
  assertThrows(() => check(1.5).toBeCloseTo(1.6), "expected 1.5 to be close to 1.6");
  assertThrows(() => check(() => 1).toThrow(), "expected function to throw");
});
// @check: matchers depend on the type
// @ts-expect-error
() => { check("hi").toBeCloseTo(1); };
// @ts-expect-error
() => { check([1, 2]).toContain("2"); };
// @ts-expect-error
() => { check(5).toThrow(); };
// @ts-expect-error
() => { check(5).toBe("5"); };
// @end
`
  }
});
