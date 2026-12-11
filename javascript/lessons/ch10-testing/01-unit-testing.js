window.LESSONS.push({
  id: 'unit-testing',
  title: 'Unit Testing',
  summary: 'Write automated tests that prove your functions work and keep working: arrange-act-assert, good test cases, edge cases, async tests, and how test runners like Jest and Vitest work inside.',
  sections: [
    {
      heading: 'Why write tests?',
      html: `
        <p>Every exercise in this course is checked by <b>tests</b>: small pieces of code that call your function and compare the result with what it should be. Professional code works the same way.</p>
        <ul>
          <li>Tests catch bugs <b>before</b> users do.</li>
          <li>They let you change code with confidence: if you break something, a test turns red immediately.</li>
          <li>They are living documentation: a test shows exactly how a function is meant to be used.</li>
        </ul>
        <p>A <b>unit test</b> checks one small unit (usually one function) in isolation. Integration tests check several parts together; end-to-end tests drive the whole app like a user. Most projects have many unit tests, fewer integration tests, and a handful of end-to-end tests: the <b>testing pyramid</b>.</p>`
    },
    {
      heading: 'Arrange, act, assert',
      html: `
        <p>Almost every test has three steps:</p>
        <ol>
          <li><b>Arrange</b>: set up the input and anything it needs.</li>
          <li><b>Act</b>: call the code being tested.</li>
          <li><b>Assert</b>: check the result.</li>
        </ol>
        <p>In Jest or Vitest, a test file looks like this (the same shape as the checks in this course):</p>`,
      examples: [
        {
          caption: 'A real test file (Vitest / Jest style):',
          noRun: true,
          code: `import { describe, it, expect } from "vitest";
import { cartTotal } from "./cart.js";

describe("cartTotal", () => {
  it("adds price times quantity", () => {
    const items = [{ price: 2, qty: 3 }, { price: 5, qty: 1 }];   // arrange
    const total = cartTotal(items);                                // act
    expect(total).toBe(11);                                        // assert
  });

  it("is 0 for an empty cart", () => {
    expect(cartTotal([])).toBe(0);
  });
});`
        },
        {
          caption: 'The same idea with a tiny home-made runner, so you can run it here:',
          code: `function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) throw new Error("expected " + expected + " but got " + actual);
    }
  };
}
function it(name, fn) {
  try { fn(); console.log("✓", name); }
  catch (e) { console.log("✗", name, "→", e.message); }
}

const cartTotal = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);
it("adds price times quantity", () => expect(cartTotal([{ price: 2, qty: 3 }, { price: 5, qty: 1 }])).toBe(11));
it("is 0 for an empty cart", () => expect(cartTotal([])).toBe(0));
it("this one is wrong on purpose", () => expect(cartTotal([{ price: 1, qty: 1 }])).toBe(2));`
        }
      ]
    },
    {
      heading: 'Choosing good test cases',
      html: `
        <p>Tests are only as good as the cases they try. For each function, think about:</p>
        <ul>
          <li><b>The normal case</b>: typical input.</li>
          <li><b>Edge cases</b>: empty arrays and strings, zero, one item, negative numbers, the exact boundary (<code>&lt;</code> vs <code>&lt;=</code>).</li>
          <li><b>Bad input</b>: what should happen with <code>null</code> or the wrong type? A thrown error is a result you can test too.</li>
        </ul>
        <p>When many cases share the same shape, put them in a <b>table</b> and loop (Jest and Vitest have <code>it.each</code> for this).</p>
        <p>A good way to check your tests: break the code on purpose (change <code>&gt;</code> to <code>&gt;=</code>) and see if a test fails. If none does, you are missing a case. Tools call this <b>mutation testing</b>.</p>`,
      examples: [
        {
          code: `const grade = (score) => score >= 90 ? "A" : score >= 75 ? "B" : score >= 50 ? "C" : "F";

const cases = [
  [95, "A"], [90, "A"],       // normal and boundary
  [89, "B"], [75, "B"],
  [74, "C"], [50, "C"],
  [49, "F"], [0, "F"]
];
for (const [input, expected] of cases) {
  const got = grade(input);
  console.log(got === expected ? "✓" : "✗", "grade(" + input + ") =", got);
}`
        }
      ]
    },
    {
      heading: 'Testing async code and errors',
      html: `
        <p>For async functions, make the test <code>async</code> and <code>await</code> the result, otherwise the test finishes before the promise does and passes by accident.</p>
        <p>To test that something <b>throws</b>, call it inside a function so the runner can catch the error: <code>expect(() =&gt; parse("")).toThrow()</code>. For rejected promises: <code>await expect(load()).rejects.toThrow()</code>.</p>`,
      examples: [
        {
          code: `async function fetchUserName(id) {
  if (id <= 0) throw new Error("bad id");
  await new Promise((r) => setTimeout(r, 10));
  return "user" + id;
}

async function run() {
  // a passing async test
  console.log(await fetchUserName(7) === "user7" ? "✓ resolves" : "✗");
  // testing a rejection
  try { await fetchUserName(0); console.log("✗ should have thrown"); }
  catch (e) { console.log(e.message === "bad id" ? "✓ rejects with 'bad id'" : "✗"); }
}
run();`
        }
      ],
      tip: 'Test behavior, not implementation details. Check what a function returns or does, not which helper it calls internally, so you can refactor freely without rewriting tests.'
    }
  ],
  exercises: [
    {
      id: 'ut-expect',
      title: 'Build expect()',
      instructions: `<p>Write <code>expect(actual)</code> returning an object with:</p>
        <ul>
          <li><code>toBe(expected)</code>: throws an <code>Error</code> unless <code>actual === expected</code>.</li>
          <li><code>toEqual(expected)</code>: throws unless <code>JSON.stringify(actual) === JSON.stringify(expected)</code> (good enough for plain data).</li>
          <li><code>toThrow()</code>: <code>actual</code> is a function; throws unless calling it throws.</li>
        </ul>`,
      starter: `function expect(actual) {
  return {
    toBe(expected) {},
    toEqual(expected) {},
    toThrow() {}
  };
}`,
      hint: 'toThrow: let threw = false; try { actual(); } catch { threw = true; } if (!threw) throw new Error("expected the function to throw");',
      solution: `function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) throw new Error("expected " + expected + " but got " + actual);
    },
    toEqual(expected) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("expected " + JSON.stringify(expected) + " but got " + JSON.stringify(actual));
    },
    toThrow() {
      let threw = false;
      try { actual(); } catch { threw = true; }
      if (!threw) throw new Error("expected the function to throw");
    }
  };
}`,
      tests: `
        test('toBe passes and fails', () => { expect(2).toBe(2); assertThrows(() => expect(2).toBe('2')); });
        test('toEqual compares data', () => { expect({ a: [1] }).toEqual({ a: [1] }); assertThrows(() => expect([1]).toEqual([2])); });
        test('toBe uses identity', () => assertThrows(() => expect([1]).toBe([1])));
        test('toThrow', () => { expect(() => { throw new Error('x'); }).toThrow(); assertThrows(() => expect(() => 1).toThrow()); });
      `
    },
    {
      id: 'ut-cases',
      title: 'Write test cases that catch bugs',
      instructions: `<p>A leap year is divisible by 4, except years divisible by 100, unless also divisible by 400. Fill <code>cases</code> with <code>[year, expected]</code> pairs for <code>isLeapYear</code>.</p>
        <p>The checks will run your cases against the correct function (all must pass) and against <b>four buggy versions</b> (each must fail at least one of your cases). Think about which years tell the rules apart.</p>`,
      starter: `const cases = [
  [2024, true],
];`,
      hint: 'You need a normal leap year, a normal non-leap year, a century that is not a leap year (1900), and a century that is (2000).',
      solution: `const cases = [
  [2024, true],
  [2023, false],
  [1900, false],
  [2000, true],
];`,
      tests: `
        const correct = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
        const bugs = {
          'only checks % 4': (y) => y % 4 === 0,
          'forgets the 400 rule': (y) => y % 4 === 0 && y % 100 !== 0,
          'always true': () => true,
          'mixes up 100 and 400': (y) => (y % 4 === 0 && y % 400 !== 0) || y % 100 === 0
        };
        const passes = (fn) => cases.every(([y, want]) => fn(y) === want);
        test('every case is right', () => assert(passes(correct), 'One of your expected values is wrong.'));
        for (const [name, fn] of Object.entries(bugs)) test('catches the bug: ' + name, () => assert(!passes(fn), 'No case catches the version that ' + name + '.'));
      `
    },
    {
      id: 'ut-async',
      title: 'Test an async function',
      instructions: `<p>Write <code>async function checkAsync(fn, input, expected)</code> that awaits <code>fn(input)</code> and returns <code>"pass"</code> if the result equals <code>expected</code> (use <code>===</code>), <code>"fail"</code> if not, and <code>"error: MESSAGE"</code> if the promise rejects.</p>`,
      starter: `async function checkAsync(fn, input, expected) {
  return fn(input) === expected ? "pass" : "fail";
}`,
      hint: 'try { const got = await fn(input); return got === expected ? "pass" : "fail"; } catch (e) { return "error: " + e.message; }',
      solution: `async function checkAsync(fn, input, expected) {
  try {
    const got = await fn(input);
    return got === expected ? "pass" : "fail";
  } catch (e) {
    return "error: " + e.message;
  }
}`,
      tests: `
        const double = async (x) => { await sleep(5); return x * 2; };
        const boom = async () => { throw new Error('nope'); };
        test('pass', async () => assertEqual(await checkAsync(double, 2, 4), 'pass'));
        test('fail', async () => assertEqual(await checkAsync(double, 2, 5), 'fail'));
        test('error', async () => assertEqual(await checkAsync(boom, 1, 1), 'error: nope'));
      `
    }
  ],
  mistakes: [
    'Only testing the happy path and never the edges.',
    'Forgetting await in an async test, so it passes before anything is checked.',
    'Calling the throwing function directly inside expect(...) instead of wrapping it in () =>.',
    'Tests that depend on each other or on the order they run in.'
  ],
  recap: [
    'A unit test checks one function: arrange, act, assert.',
    'Pick normal, boundary, empty and bad-input cases; tables keep them tidy.',
    'Break the code on purpose to see whether your tests notice.',
    'Await async results; wrap throwing calls in a function.'
  ],
  project: {
    id: 'ut-project',
    title: 'Project: Your own test runner',
    instructions: `<p>Write <code>createRunner()</code> returning <code>{ it(name, fn), run() }</code>:</p>
      <ul>
        <li><code>it</code> only <b>registers</b> a test.</li>
        <li><code>run()</code> is <code>async</code>: it runs the tests <b>one after another, in order</b>, awaiting each (tests may be async). It returns <code>{ passed, failed, results }</code> where <code>results</code> is an array of <code>{ name, ok, error }</code> (<code>error</code> is the error message, or <code>null</code>).</li>
        <li>A test that throws or rejects fails, but the other tests still run.</li>
      </ul>`,
    starter: `function createRunner() {

}`,
    hint: 'Keep const tests = []. In run: for (const t of tests) { try { await t.fn(); results.push({ name: t.name, ok: true, error: null }); } catch (e) { results.push({ name: t.name, ok: false, error: e.message }); } }',
    solution: `function createRunner() {
  const tests = [];
  return {
    it(name, fn) {
      tests.push({ name, fn });
    },
    async run() {
      const results = [];
      for (const t of tests) {
        try {
          await t.fn();
          results.push({ name: t.name, ok: true, error: null });
        } catch (e) {
          results.push({ name: t.name, ok: false, error: e.message });
        }
      }
      const passed = results.filter((r) => r.ok).length;
      return { passed, failed: results.length - passed, results };
    }
  };
}`,
    tests: `
      test('runs and reports', async () => { const r = createRunner(); r.it('ok', () => {}); r.it('bad', () => { throw new Error('boom'); }); const out = await r.run(); assertEqual(out.passed, 1); assertEqual(out.failed, 1); assertEqual(out.results, [{ name: 'ok', ok: true, error: null }, { name: 'bad', ok: false, error: 'boom' }]); });
      test('awaits async tests in order', async () => { const r = createRunner(); const log = []; r.it('slow', async () => { await sleep(30); log.push('slow'); }); r.it('fast', () => { log.push('fast'); }); r.it('rejects', async () => { await sleep(5); throw new Error('late'); }); const out = await r.run(); assertEqual(log, ['slow', 'fast']); assertEqual(out.results[2].error, 'late'); });
      test('it only registers', async () => { const r = createRunner(); let ran = false; r.it('x', () => { ran = true; }); assertEqual(ran, false); await r.run(); assertEqual(ran, true); });
    `,
    stretch: ['Add <code>beforeEach(fn)</code> that runs before every test, and <code>it.skip</code>.']
  },
  quiz: [
    { q: 'What are the three steps of most tests?', options: ['Plan, code, ship', 'Arrange, act, assert', 'Input, output, log', 'Red, green, blue'], answer: 1, explain: 'Set up, call, check.' },
    { q: 'Which is an edge case for a function that sums an array?', options: ['[1, 2, 3]', '[]', '[10, 20]', '[5, 5]'], answer: 1, explain: 'Empty input is the classic edge.' },
    { q: 'How do you test that parse("") throws?', options: ['expect(parse("")).toThrow()', 'expect(() => parse("")).toThrow()', 'expect(parse).toThrow("")', 'try { parse("") } finally {}'], answer: 1, explain: 'Wrap it so the runner catches the error.' },
    { q: 'You change > to >= and every test still passes. What does that tell you?', options: ['The code is perfect', 'A boundary case is missing from the tests', 'Tests are broken', 'Nothing'], answer: 1, explain: 'That is the idea behind mutation testing.' }
  ]
});
