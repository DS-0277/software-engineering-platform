// Frameworks, Libraries & Tools · Chapter 7 · Testing tools
window.LESSONS.push({
  id: 'testrunners',
  title: 'Test runners: Jest, Vitest, pytest, JUnit and XCTest',
  summary: 'What a test runner does for you: finding test files, running them in isolation, reporting failures clearly, watch mode, filtering, parallelism, and the shape of the testing pyramid.',
  sections: [
    { heading: 'The problem', html: `<p>You could test a function by running it and eyeballing the output. That works once. After the tenth change you need hundreds of checks that run in seconds, tell you exactly which one broke and why, and run the same way on every laptop and in CI. That is the job of a test runner.</p>` },
    { heading: 'How it works', html: `<ul><li>The runner <b>discovers</b> test files by convention: <code>*.test.ts</code> or <code>*.spec.ts</code> (Jest, Vitest), <code>test_*.py</code> (pytest), classes in <code>src/test</code> (JUnit), test targets (XCTest, Swift Testing).</li><li>Tests are functions: <code>test('rounds VAT', () =&gt; { expect(vat(10)).toBe(2) })</code>; in pytest just <code>def test_rounds_vat(): assert vat(10) == 2</code>. <code>describe</code> groups them.</li><li><b>Hooks</b> set up and clean up: <code>beforeEach</code>/<code>afterEach</code>, pytest <b>fixtures</b>, JUnit <code>@BeforeEach</code>.</li><li>It reports a summary and, for failures, the expected vs actual values with a diff and the line.</li><li>Useful modes: <b>watch</b> (rerun affected tests on save), <b>filter</b> by file or name (<code>vitest cart</code>, <code>-t "rounds"</code>, <code>pytest -k rounds</code>), <b>only/skip</b>, parallel workers, and CI-friendly output (JUnit XML).</li></ul><p>Run, filter and read failures in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>Vitest and Jest collect tests by importing each test file (registering every <code>test()</code> call), then run them, usually with one worker process or thread per file for isolation and speed. Each file gets a fresh module registry, so state in one file does not leak into another. A failing assertion throws an error; the runner catches it, records the failure and moves on. Vitest reuses Vite's transform pipeline, which is why it runs TypeScript and JSX without extra setup; Jest uses Babel or ts-jest transforms.</p><p>pytest rewrites <code>assert</code> statements when it imports test modules so a plain <code>assert a == b</code> can show both values on failure. Fixtures are injected by parameter name: a test that takes <code>db</code> gets the <code>db</code> fixture.</p><p>The <b>testing pyramid</b>: many fast unit tests, fewer integration tests (real database, real HTTP within your app), a few slow end-to-end tests through the real UI.</p>` },
    { heading: 'Worked example', html: `<pre><code>// src/cart.test.ts (Vitest)
import { describe, test, expect, beforeEach } from 'vitest';
import { Cart } from './cart';

describe('Cart', () =&gt; {
  let cart: Cart;
  beforeEach(() =&gt; { cart = new Cart(); });

  test('starts empty', () =&gt; { expect(cart.total()).toBe(0); });
  test('adds VAT', () =&gt; {
    cart.add({ price: 10, qty: 2 });
    expect(cart.totalWithVat(0.2)).toBe(24);
  });
});

# tests/test_cart.py (pytest)
import pytest
from shop.cart import Cart

@pytest.fixture
def cart():
    return Cart()

def test_adds_vat(cart):
    cart.add(price=10, qty=2)
    assert cart.total_with_vat(0.2) == 24</code></pre>` },
    { heading: 'In real tools', html: `<p>JavaScript: Vitest (Vite projects), Jest (React Native, older projects), Node's built-in <code>node --test</code>, Bun test, Deno test. Python: pytest (standard), unittest (built in). JVM: JUnit 5, Kotest; Android adds instrumented tests on devices. Apple: XCTest and the newer Swift Testing (<code>@Test</code>, <code>#expect</code>). Flutter: <code>flutter test</code>. Angular: Jest or Vitest (Karma is deprecated).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Tests that depend on each other's order or shared state.</li><li>Committing <code>test.only</code> so CI runs one test (lint rules catch it).</li><li>Huge tests checking ten things, so a failure does not say what broke.</li><li>Slow unit tests that hit the network or a real database.</li><li>Ignoring flaky tests instead of fixing their cause.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Name tests as behaviour: "adds VAT to the total".</li><li>Arrange, act, assert: one behaviour per test.</li><li>Fresh state per test with hooks or fixtures.</li><li>Run tests in watch mode while coding and on every PR in CI.</li><li>Keep the pyramid: mostly fast unit tests.</li></ol>` }
  ],
  recap: [
    'Runners discover tests by convention, run them isolated, and report clearly.',
    'Hooks and fixtures prepare fresh state for each test.',
    'Watch mode and filters keep the feedback loop fast.',
    'pytest rewrites assert to show values; Vitest reuses Vite\'s transforms.',
    'The pyramid: many unit, fewer integration, few end-to-end tests.'
  ],
  exercises: [
    {
      id: 'tr-mini', title: 'Build a tiny test runner',
      instructions: '<p>Write <code>runTests(tests)</code>. Each test is <code>{ name, fn, only?, skip? }</code>. If any test has <code>only: true</code>, run only those. Never run skipped tests. A test passes if <code>fn()</code> does not throw. Return <code>{ passed, failed, skipped, failures }</code> where <code>failures</code> is a list of <code>"name: error message"</code>. Tests not run because of <code>only</code> count as skipped.</p>',
      starter: `function runTests(tests) {

}

console.log(runTests([
  { name: 'adds', fn: () => { if (1 + 1 !== 2) throw new Error('math'); } },
  { name: 'fails', fn: () => { throw new Error('expected 3, got 2'); } },
  { name: 'later', fn: () => {}, skip: true }
]));`,
      solution: `function runTests(tests) {
  const hasOnly = tests.some((t) => t.only);
  const out = { passed: 0, failed: 0, skipped: 0, failures: [] };
  for (const t of tests) {
    if (t.skip || (hasOnly && !t.only)) { out.skipped++; continue; }
    try { t.fn(); out.passed++; }
    catch (e) { out.failed++; out.failures.push(t.name + ': ' + e.message); }
  }
  return out;
}

console.log(runTests([
  { name: 'adds', fn: () => { if (1 + 1 !== 2) throw new Error('math'); } },
  { name: 'fails', fn: () => { throw new Error('expected 3, got 2'); } },
  { name: 'later', fn: () => {}, skip: true }
]));`,
      tests: `
        test('mixed', () => assertEqual(runTests([{ name: 'a', fn: () => {} }, { name: 'b', fn: () => { throw new Error('boom'); } }, { name: 'c', fn: () => {}, skip: true }]), { passed: 1, failed: 1, skipped: 1, failures: ['b: boom'] }));
        test('only', () => assertEqual(runTests([{ name: 'a', fn: () => {} }, { name: 'b', fn: () => {}, only: true }]), { passed: 1, failed: 0, skipped: 1, failures: [] }));
        test('empty', () => assertEqual(runTests([]), { passed: 0, failed: 0, skipped: 0, failures: [] }));
      `,
      hint: 'Check for only first, then try/catch each test.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'tr-pyramid', title: 'Where in the pyramid?',
      instructions: '<p>Sort each test by its level.</p>',
      buckets: ['Unit', 'Integration', 'End-to-end'],
      items: [
        { text: 'vat(10) returns 2', bucket: 'Unit', why: 'One function, no I/O.' },
        { text: 'POST /orders saves a row in a real test database', bucket: 'Integration', why: 'Your app plus real infrastructure.' },
        { text: 'A real browser logs in, adds to cart and pays with a test card', bucket: 'End-to-end', why: 'The whole system through the UI.' },
        { text: 'Cart class applies a coupon', bucket: 'Unit', why: 'In-memory logic.' },
        { text: 'The repository class runs its SQL against Postgres in Docker', bucket: 'Integration', why: 'Real database.' },
        { text: 'The iOS app\'s sign-up flow in the simulator with XCUITest', bucket: 'End-to-end', why: 'Full UI.' }
      ],
      hint: 'Pure logic, real dependencies, or the whole product?'
    }
  ],
  quiz: [
    { q: 'How does Vitest find tests by default?', options: ['Files named *.test.* or *.spec.*', 'Every .js file', 'A list in package.json'], answer: 0, explain: 'Convention.' },
    { q: 'A pytest fixture is provided to a test by:', options: ['Naming it as a parameter', 'Importing it', 'A global'], answer: 0, explain: 'Injection by name.' },
    { q: 'Why run each test file in isolation?', options: ['State from one file cannot leak into another', 'It is required by law', 'Faster typing'], answer: 0, explain: 'Fresh module registry.' },
    { q: 'Which runs only tests whose name contains "vat" in pytest?', options: ['pytest -k vat', 'pytest --only vat', 'pytest vat()'], answer: 0, explain: 'Keyword filter.' },
    { q: 'The testing pyramid recommends:', options: ['Many fast unit tests and few end-to-end tests', 'Only end-to-end tests', 'Equal numbers of each'], answer: 0, explain: 'Speed and stability.' }
  ],
  project: {
    id: 'tr-project', title: 'Set up testing for a new service', kind: 'decision',
    instructions: '<p>You start a TypeScript API with a Postgres database. Describe the test setup: tools, folders, the three levels and how they run locally and in CI.</p>',
    prompts: [{ label: 'Tools and file layout.', rows: 4 }, { label: 'What each level covers and when it runs.', rows: 4 }],
    checklist: ['Picks a runner (Vitest) and explains why.', 'Unit tests next to code or in a tests folder.', 'Integration tests with a real database in Docker.', 'A few end-to-end API tests.', 'Watch mode locally; all levels in CI with reports.'],
    model: '<p>Vitest (shares the Vite/esbuild transform, fast, TypeScript out of the box). <code>src/**/*.test.ts</code> for unit tests of domain logic (pure, under 1 s total). <code>tests/integration/*.test.ts</code> start Postgres with Testcontainers, run migrations, truncate tables in <code>beforeEach</code>. <code>tests/e2e</code>: a handful of HTTP tests with supertest against the running app. Locally <code>vitest</code> (watch, unit only); pre-push unit + integration; CI runs all three in parallel jobs with JUnit reports and coverage.</p>',
    hint: 'One runner, three levels, clear folders.'
  }
});

window.LESSONS.push({
  id: 'assertions',
  title: 'Assertions and matchers: expect, assert and good failure messages',
  summary: 'The vocabulary of checks: toBe vs toEqual, floating-point comparisons, errors and async rejections, snapshot tests, and writing assertions whose failures explain themselves.',
  sections: [
    { heading: 'The problem', html: `<p>A test fails with "expected true to be false". Another passes even though the code is wrong, because <code>expect(result)</code> was never followed by a matcher, or an async check was never awaited. The quality of your assertions decides whether tests catch bugs and how fast you can understand a failure.</p>` },
    { heading: 'How it works', html: `<ul><li><code>toBe</code> checks identity (<code>Object.is</code>): right for numbers, strings, booleans. <code>toEqual</code> checks deep equality: right for objects and arrays. <code>toStrictEqual</code> also checks undefined properties and classes.</li><li>Floating point: <code>0.1 + 0.2</code> is <code>0.30000000000000004</code>, so use <code>toBeCloseTo(0.3)</code> (pytest: <code>pytest.approx</code>).</li><li>Errors: <code>expect(() =&gt; parse('x')).toThrow('Invalid')</code>; pytest <code>with pytest.raises(ValueError):</code>.</li><li>Async: <code>await expect(fetchUser(1)).resolves.toEqual({...})</code> and <code>.rejects.toThrow()</code>. Forgetting <code>await</code> lets the test finish before the check.</li><li>Collections and partial checks: <code>toContain</code>, <code>toHaveLength</code>, <code>toMatchObject</code>, <code>expect.any(String)</code>.</li><li><b>Snapshots</b> (<code>toMatchSnapshot</code>) store output in a file and compare later runs: useful for large stable outputs, risky when nobody reads the diff.</li></ul><p>Try matchers in the widget and read the failure messages.</p>` },
    { heading: 'Under the hood', html: `<p>A matcher is a function that receives the actual value (and the expected one), returns <code>{ pass, message }</code>, and the runner throws when <code>pass</code> is false. Deep equality walks both structures recursively, comparing keys and values, with special cases for dates, maps, sets and NaN. Good messages show a diff of the two structures, which is why <code>toEqual</code> on a whole object beats ten <code>toBe</code> calls on its fields. Custom matchers (<code>expect.extend</code>) let a team write <code>expect(order).toBePaid()</code> with a domain-specific message.</p>` },
    { heading: 'Worked example', html: `<pre><code>expect(cart.items).toEqual([{ sku: 'mug', qty: 2 }]);   // deep
expect(cart.items).not.toBe([{ sku: 'mug', qty: 2 }]);  // different array object
expect(0.1 + 0.2).toBeCloseTo(0.3);
expect(() =&gt; parsePrice('abc')).toThrow(/not a number/);
await expect(api.get('/missing')).rejects.toMatchObject({ status: 404 });
expect(order).toMatchObject({ status: 'paid', id: expect.any(String) });

# pytest
assert cart.items == [{"sku": "mug", "qty": 2}]
assert 0.1 + 0.2 == pytest.approx(0.3)
with pytest.raises(ValueError, match="not a number"):
    parse_price("abc")</code></pre>` },
    { heading: 'In real tools', html: `<p>Vitest and Jest share the <code>expect</code> API; Chai (<code>expect(x).to.equal(y)</code>) is common with Mocha; Node's <code>node:assert</code> is built in. Python: plain <code>assert</code> with pytest; Hamcrest-style matchers in Java (AssertJ: <code>assertThat(list).hasSize(3)</code>); Kotest matchers (<code>shouldBe</code>); Swift Testing's <code>#expect(total == 24)</code> shows sub-expression values on failure. Testing Library adds DOM matchers like <code>toBeInTheDocument()</code>.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>toBe</code> on objects or arrays.</li><li>Exact equality on floating-point results.</li><li>Missing <code>await</code> on async assertions, so they never run.</li><li><code>expect(fn())</code> instead of <code>expect(() =&gt; fn())</code> for throws: the error escapes before the matcher.</li><li>Huge snapshots accepted with <code>-u</code> without reading them.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Compare whole values with <code>toEqual</code> for clear diffs.</li><li>Use <code>toBeCloseTo</code>/<code>approx</code> for floats.</li><li>Always await async assertions; lint for it (<code>vitest/valid-expect</code>).</li><li>Keep snapshots small and review their diffs like code.</li><li>Write custom matchers for repeated domain checks.</li></ol>` }
  ],
  recap: [
    'toBe checks identity; toEqual checks structure.',
    'Use toBeCloseTo / pytest.approx for floating point.',
    'Wrap throwing code in a function; await async assertions.',
    'Matchers return pass and message; good ones show diffs.',
    'Snapshots need careful review.'
  ],
  exercises: [
    {
      id: 'as-deep', title: 'Write toEqual\'s deep equality',
      instructions: '<p>Write <code>deepEqual(a, b)</code> for numbers, strings, booleans, null, undefined, arrays and plain objects. Treat <code>NaN</code> as equal to <code>NaN</code>. Arrays must match in length and order; objects must have the same keys (ignore key order).</p>',
      starter: `function deepEqual(a, b) {

}

console.log(deepEqual({ sku: 'mug', tags: ['a', 'b'] }, { tags: ['a', 'b'], sku: 'mug' }));`,
      solution: `function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
}

console.log(deepEqual({ sku: 'mug', tags: ['a', 'b'] }, { tags: ['a', 'b'], sku: 'mug' }));`,
      tests: `
        test('objects any key order', () => assertEqual(deepEqual({ sku: 'mug', tags: ['a', 'b'] }, { tags: ['a', 'b'], sku: 'mug' }), true));
        test('array order matters', () => assertEqual(deepEqual([1, 2], [2, 1]), false));
        test('nan', () => assertEqual(deepEqual(NaN, NaN), true));
        test('array vs object', () => assertEqual(deepEqual([], {}), false));
        test('missing key', () => assertEqual(deepEqual({ a: 1 }, { a: 1, b: undefined }), false));
        test('null', () => assertEqual(deepEqual(null, {}), false));
      `,
      hint: 'Object.is handles primitives and NaN; then recurse on keys.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'as-async', title: 'A test that cannot fail',
      instructions: '<p>This test passes even when <code>fetchUser</code> rejects: <code>test("loads", () =&gt; { expect(fetchUser(1)).resolves.toEqual({ id: 1 }); });</code>. Why?</p>',
      options: [
        { text: 'The assertion is not awaited or returned, so the test finishes before it runs.', why: 'Correct: add async/await.' },
        { text: 'resolves only works in pytest.', why: 'It is a Jest/Vitest feature.' },
        { text: 'toEqual cannot compare objects.', why: 'It can.' }
      ],
      answer: 0, hint: 'When does the test function end?'
    },
    {
      kind: 'scenario', type: 'sort', id: 'as-matcher', title: 'Pick the matcher',
      instructions: '<p>Choose the right matcher for each check.</p>',
      buckets: ['toBe', 'toEqual', 'toBeCloseTo', 'toThrow'],
      items: [
        { text: 'cart.count() is 3', bucket: 'toBe', why: 'A number.' },
        { text: 'getUser() returns { id: 1, name: "Ana" }', bucket: 'toEqual', why: 'An object.' },
        { text: 'average([0.1, 0.2]) is 0.15', bucket: 'toBeCloseTo', why: 'Floating point.' },
        { text: 'parsePrice("abc") fails with "not a number"', bucket: 'toThrow', why: 'An error.' },
        { text: 'tags() returns ["new", "sale"]', bucket: 'toEqual', why: 'An array.' },
        { text: 'status is the string "paid"', bucket: 'toBe', why: 'A string.' }
      ],
      hint: 'Primitive, structure, float, or error?'
    }
  ],
  quiz: [
    { q: 'expect([1]).toBe([1]) fails because:', options: ['They are different array objects', 'Arrays cannot be compared', 'It passes'], answer: 0, explain: 'Use toEqual.' },
    { q: 'Correct way to test that a function throws:', options: ['expect(() => fn()).toThrow()', 'expect(fn()).toThrow()', 'try { fn() } finally {}'], answer: 0, explain: 'Wrap it so the matcher can catch.' },
    { q: 'pytest\'s float helper is:', options: ['pytest.approx', 'pytest.close', 'math.equal'], answer: 0, explain: 'assert x == pytest.approx(0.3).' },
    { q: 'A matcher returns:', options: ['{ pass, message }', 'A Promise always', 'Nothing'], answer: 0, explain: 'The runner throws when pass is false.' },
    { q: 'The risk with snapshot tests is:', options: ['Updating them without reading the diff', 'They are slow', 'They need a browser'], answer: 0, explain: 'Review snapshots like code.' }
  ],
  project: {
    id: 'as-project', title: 'Review these assertions', kind: 'decision',
    instructions: '<p>A teammate\'s PR has tests using <code>toBe</code> on arrays, exact float equality for prices, a 900-line snapshot of a whole page, and un-awaited <code>resolves</code>. Write your review comments.</p>',
    prompts: [{ label: 'Comment for each problem, with the fix.', rows: 6 }, { label: 'A team rule or lint setting that prevents it next time.', rows: 3 }],
    checklist: ['toEqual for arrays.', 'Integer cents or toBeCloseTo for money.', 'Smaller, focused snapshots or explicit assertions.', 'await async assertions.', 'Lint rules (valid-expect, no-large-snapshots).'],
    model: '<p>1) <code>toBe([...])</code> compares identity: use <code>toEqual</code>. 2) Prices: store cents as integers so equality is exact, or use <code>toBeCloseTo(x, 2)</code>. 3) Page snapshot: nobody will review 900 lines; assert the few things that matter (heading, total, button state) or snapshot one small component. 4) <code>resolves</code> without await never runs: make the test async and await it. Prevention: eslint-plugin-vitest with <code>valid-expect</code>, <code>no-large-snapshots</code> (max 50 lines).</p>',
    hint: 'Identity, floats, snapshots, async.'
  }
});

window.LESSONS.push({
  id: 'mocks',
  title: 'Mocks, stubs, spies and fakes',
  summary: 'Isolating the code under test from slow or unpredictable dependencies: the kinds of test doubles, vi.fn and pytest monkeypatch, mocking HTTP with MSW, faking time, and the danger of over-mocking.',
  sections: [
    { heading: 'The problem', html: `<p>Your checkout function calls a payment API, sends an email and reads the clock. A unit test that runs it for real would charge a card, spam an inbox, take seconds and give different answers on a Sunday. You need to replace those dependencies with stand-ins you control, without testing a fantasy that no longer matches reality.</p>` },
    { heading: 'How it works', html: `<p><b>Test doubles</b> stand in for real dependencies:</p><ul><li><b>Stub</b>: returns canned answers (<code>getRate()</code> always returns 0.2).</li><li><b>Spy</b>: records calls so you can assert on them (was <code>sendEmail</code> called once with this address?).</li><li><b>Mock</b>: a stub plus spy, often created by a library (<code>vi.fn()</code>, <code>jest.fn()</code>, <code>unittest.mock.Mock</code>, MockK, Mockito).</li><li><b>Fake</b>: a working lightweight implementation (an in-memory repository, a fake clock).</li></ul><p>You pass doubles in through parameters or constructors (dependency injection, Chapter 16), or replace a module (<code>vi.mock('./payments')</code>, pytest <code>monkeypatch</code>). For HTTP, tools like <b>MSW</b> intercept requests at the network layer. Follow a checkout test in the 3D lab, with and without a mocked payment gateway.</p>` },
    { heading: 'Under the hood', html: `<p><code>vi.fn()</code> returns a function object that stores every call's arguments in <code>mock.calls</code> and returns whatever you configured with <code>mockReturnValue</code> or <code>mockResolvedValue</code>. <code>vi.mock('./payments')</code> is hoisted to the top of the file and swaps the module in the runner's module registry before your code imports it. pytest's <code>monkeypatch.setattr</code> replaces an attribute for one test and restores it afterwards. Fake timers (<code>vi.useFakeTimers()</code>) replace <code>setTimeout</code> and <code>Date</code> so you can jump time forward instantly.</p><p><b>Over-mocking</b> is the main risk: if a test mocks everything, it only proves your code calls the mocks the way you assumed. When the real API changes, the tests stay green while production breaks. Contract tests and a few integration tests with real dependencies keep mocks honest.</p>` },
    { heading: 'Worked example', html: `<pre><code>// checkout.ts takes its dependencies as parameters
export async function checkout(cart, { payments, mailer }) {
  const charge = await payments.charge(cart.total, cart.card);
  if (charge.status !== 'succeeded') throw new Error('Payment failed');
  await mailer.send(cart.email, 'Receipt ' + charge.id);
  return charge.id;
}

// checkout.test.ts
test('charges and emails a receipt', async () =&gt; {
  const payments = { charge: vi.fn().mockResolvedValue({ status: 'succeeded', id: 'ch_1' }) };
  const mailer = { send: vi.fn().mockResolvedValue(undefined) };
  await expect(checkout({ total: 2400, card: 'tok', email: 'a@b.c' }, { payments, mailer })).resolves.toBe('ch_1');
  expect(payments.charge).toHaveBeenCalledWith(2400, 'tok');
  expect(mailer.send).toHaveBeenCalledTimes(1);
});</code></pre>` },
    { heading: 'In real tools', html: `<p>JavaScript: Vitest <code>vi.fn</code>/<code>vi.mock</code>/<code>vi.spyOn</code>, Jest equivalents, Sinon, MSW (HTTP for browser and Node), nock. Python: <code>unittest.mock</code> (<code>patch</code>, <code>MagicMock</code>), pytest <code>monkeypatch</code>, respx and responses for HTTP, freezegun for time. JVM: Mockito, MockK (Kotlin), WireMock (HTTP). Swift: protocols with hand-written fakes are the norm. Stripe, Twilio and others offer test modes and test cards for integration tests.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Mocking the code under test itself.</li><li>Mocking everything, so tests pass while real integrations break.</li><li>Asserting on exact internal call sequences, making refactors painful.</li><li>Forgetting to reset mocks between tests (<code>vi.restoreAllMocks</code>, <code>restoreMocks: true</code>).</li><li>Unit tests that still reach the real network because one dependency was missed.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Mock at the boundaries you do not own: network, time, randomness, email, payments.</li><li>Prefer fakes (in-memory repositories) for your own infrastructure.</li><li>Inject dependencies so doubles are easy to pass in.</li><li>Assert on outcomes first, calls second.</li><li>Back mocks with a few integration or contract tests against the real thing (or its sandbox).</li></ol>` }
  ],
  recap: [
    'Stubs answer, spies record, mocks do both, fakes really work (lightly).',
    'Pass doubles in, or replace modules with vi.mock / monkeypatch.',
    'MSW and similar tools mock HTTP at the network layer.',
    'Fake timers control time.',
    'Over-mocking hides real breakage: keep some real integration tests.'
  ],
  exercises: [
    {
      id: 'mock-fn', title: 'Build vi.fn()',
      instructions: '<p>Write <code>createMock(impl)</code> returning a function <code>m</code> that records each call\'s arguments in <code>m.calls</code> (an array of arrays) and returns <code>impl(...args)</code> if <code>impl</code> was given, otherwise <code>undefined</code>. Add <code>m.returns(value)</code> which makes all later calls return <code>value</code> (and returns <code>m</code> for chaining), and <code>m.calledWith(...args)</code> which is true if any call had exactly those arguments (compare with <code>JSON.stringify</code>).</p>',
      starter: `function createMock(impl) {

}

const send = createMock();
send('a@b.c', 'Receipt');
console.log(send.calls, send.calledWith('a@b.c', 'Receipt'));`,
      solution: `function createMock(impl) {
  let fixed, hasFixed = false;
  const m = (...args) => {
    m.calls.push(args);
    if (hasFixed) return fixed;
    return impl ? impl(...args) : undefined;
  };
  m.calls = [];
  m.returns = (v) => { fixed = v; hasFixed = true; return m; };
  m.calledWith = (...args) => m.calls.some((c) => JSON.stringify(c) === JSON.stringify(args));
  return m;
}

const send = createMock();
send('a@b.c', 'Receipt');
console.log(send.calls, send.calledWith('a@b.c', 'Receipt'));`,
      tests: `
        test('records', () => { const m = createMock(); m(1, 2); m('x'); assertEqual(m.calls, [[1, 2], ['x']]); });
        test('impl', () => { const m = createMock((a, b) => a + b); assertEqual(m(2, 3), 5); });
        test('returns', () => { const m = createMock(() => 1).returns(9); assertEqual(m(), 9); });
        test('calledWith', () => { const m = createMock(); m('a', { b: 1 }); assertEqual([m.calledWith('a', { b: 1 }), m.calledWith('a')], [true, false]); });
      `,
      hint: 'Functions are objects: you can add properties to them.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'mock-what', title: 'Mock it or keep it real?',
      instructions: '<p>In a unit test of <code>checkout()</code>, what should be replaced by a double?</p>',
      buckets: ['Replace with a double', 'Keep real'],
      items: [
        { text: 'The Stripe payment API', bucket: 'Replace with a double', why: 'External, slow, costs money.' },
        { text: 'The pure function that calculates VAT', bucket: 'Keep real', why: 'Fast and deterministic: test it for real.' },
        { text: 'Date.now() for an expiry check', bucket: 'Replace with a double', why: 'Use fake timers.' },
        { text: 'The email provider', bucket: 'Replace with a double', why: 'External side effect.' },
        { text: 'The Cart class the function receives', bucket: 'Keep real', why: 'Plain in-memory code.' },
        { text: 'Math.random() for an order code', bucket: 'Replace with a double', why: 'Make it predictable.' }
      ],
      hint: 'Replace what is slow, external, costly or random.'
    }
  ],
  quiz: [
    { q: 'A spy mainly:', options: ['Records how it was called', 'Replaces a database', 'Speeds up tests'], answer: 0, explain: 'Then you assert on the calls.' },
    { q: 'An in-memory repository used in tests is a:', options: ['Fake', 'Spy', 'Snapshot'], answer: 0, explain: 'A light working implementation.' },
    { q: 'MSW mocks:', options: ['HTTP requests at the network layer', 'CSS', 'Git'], answer: 0, explain: 'Works in browser and Node.' },
    { q: 'The main danger of mocking everything:', options: ['Tests pass while real integrations break', 'Tests get slower', 'Mocks are illegal'], answer: 0, explain: 'Keep some real tests.' },
    { q: 'vi.useFakeTimers() lets you:', options: ['Advance time instantly in tests', 'Measure performance', 'Run tests in parallel'], answer: 0, explain: 'Control setTimeout and Date.' }
  ],
  project: {
    id: 'mock-project', title: 'Test the payment flow at every level', kind: 'decision',
    instructions: '<p>Your checkout uses Stripe, sends emails via Postmark and writes to Postgres. Plan its tests so they are fast but still catch real integration problems.</p>',
    prompts: [{ label: 'Unit test doubles.', rows: 3 }, { label: 'Integration and contract tests.', rows: 4 }],
    checklist: ['Unit: payments and mailer mocked, VAT real.', 'Fake repository or test database.', 'Integration against Stripe test mode with test cards.', 'Webhook handling tested with signed test events.', 'A few end-to-end runs in staging.'],
    model: '<p>Unit: inject <code>payments</code> and <code>mailer</code> as <code>vi.fn()</code> doubles; cover success, declined card, network timeout; VAT and cart logic real. Repository: in-memory fake in unit tests, real Postgres (Testcontainers) in integration tests. Nightly integration job against Stripe test mode (card <code>4242…</code> and decline cards) and Postmark\'s test API token. Webhooks: <code>stripe trigger payment_intent.succeeded</code> against a staging endpoint. One E2E checkout per deploy in staging.</p>',
    hint: 'Fast doubles, plus real sandboxes on a schedule.'
  }
});

window.LESSONS.push({
  id: 'componenttests',
  title: 'Component tests: Testing Library and friends',
  summary: 'Testing UI components the way users use them: rendering in a simulated DOM, querying by role and label, simulating events, waiting for async updates, and the same ideas in Vue, Angular, Compose and SwiftUI.',
  sections: [
    { heading: 'The problem', html: `<p>UI tests used to check component internals (state values, CSS classes, private methods). Every refactor broke them even when the screen looked and worked the same, so teams stopped writing them. Testing Library's idea: test what the user sees and does, and the tests survive refactors.</p>` },
    { heading: 'How it works', html: `<ul><li><code>render(&lt;Cart /&gt;)</code> mounts the component into a simulated DOM (jsdom or happy-dom) inside the test runner, or a real browser in Vitest Browser Mode and Playwright component tests.</li><li><b>Queries</b> find elements like a user would, in priority order: <code>getByRole('button', { name: 'Add to cart' })</code>, <code>getByLabelText('Email')</code>, <code>getByText('Total: €24')</code>, and only as a last resort <code>getByTestId</code>.</li><li><code>getBy</code> throws if not found, <code>queryBy</code> returns null (for "is not there"), <code>findBy</code> waits for async elements.</li><li><b>user-event</b> simulates real interactions: <code>await user.click(button)</code>, <code>await user.type(input, 'ana@x.com')</code>.</li><li>Assert on the result: <code>expect(screen.getByText('2 items')).toBeInTheDocument()</code>.</li></ul><p>In the widget, choose how a test finds the button, then let a designer change the markup and see which queries survive.</p>` },
    { heading: 'Under the hood', html: `<p>Role queries use the <b>accessibility tree</b>: a <code>&lt;button&gt;</code> has role button, <code>&lt;a href&gt;</code> link, <code>&lt;h2&gt;</code> heading, and the accessible name comes from text content, <code>aria-label</code> or an associated <code>&lt;label&gt;</code>. That is the same information screen readers use, so tests that find elements by role also push you towards accessible markup. jsdom implements DOM APIs in JavaScript but has no layout engine: no real sizes, scrolling or CSS rendering, which is why visual and layout checks belong in browser-based tests.</p><p>Async UI updates (data fetching, transitions) need waiting: <code>findBy*</code> and <code>waitFor</code> poll until the assertion passes or a timeout hits. Mock the network with MSW so the component makes its real fetch call.</p>` },
    { heading: 'Worked example', html: `<pre><code>import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddToCart } from './AddToCart';

test('adds an item and shows the count', async () =&gt; {
  const user = userEvent.setup();
  render(&lt;AddToCart product={{ id: 'mug', name: 'Mug', price: 12 }} /&gt;);

  await user.click(screen.getByRole('button', { name: /add to cart/i }));

  expect(screen.getByRole('status')).toHaveTextContent('1 item in cart');
  expect(screen.queryByText(/out of stock/i)).not.toBeInTheDocument();
});</code></pre>` },
    { heading: 'In real tools', html: `<p>React Testing Library, Vue Testing Library and @testing-library/angular share the same queries; Vue Test Utils and Angular's TestBed are the frameworks' own tools. Storybook interaction tests reuse stories as tests. Native: Jetpack Compose tests (<code>composeTestRule.onNodeWithText("Add").performClick()</code>) use semantics, the same idea as roles; SwiftUI is tested with XCUITest through accessibility identifiers or snapshot testing; Flutter has widget tests (<code>find.text('Add')</code>, <code>tester.tap</code>).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Querying by CSS class or test ID when a role or label exists.</li><li>Testing implementation details (state values, internal functions).</li><li><code>fireEvent</code> instead of <code>user-event</code>, skipping real focus and keyboard behaviour.</li><li>Missing <code>await</code> on user events or <code>findBy</code>.</li><li>Expecting jsdom to catch layout or visual bugs.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Query by role and accessible name first.</li><li>Interact with user-event and assert on what is visible.</li><li>Mock the network, not your components.</li><li>Use browser-based tests for layout, focus and visual behaviour.</li><li>If a role query cannot find it, fix the accessibility of the markup.</li></ol>` }
  ],
  recap: [
    'Render the component and test it through what users see and do.',
    'Prefer getByRole and getByLabelText; test IDs are a last resort.',
    'getBy throws, queryBy returns null, findBy waits.',
    'Role queries use the accessibility tree, improving accessibility too.',
    'Compose, SwiftUI and Flutter tests follow the same idea.'
  ],
  exercises: [
    {
      id: 'ct-role', title: 'Implement getByRole',
      instructions: '<p>Elements are <code>{ tag, text, attrs }</code>. Implicit roles: <code>button</code> → "button"; <code>a</code> with <code>attrs.href</code> → "link"; <code>input</code> with type "checkbox" → "checkbox", other inputs → "textbox"; <code>h1</code>–<code>h6</code> → "heading". <code>attrs.role</code> overrides. The accessible name is <code>attrs["aria-label"]</code> if present, else <code>text</code>. Write <code>getByRole(elements, role, name)</code>: filter by role and (if name is given) exact name. Throw <code>Error("Unable to find role: ROLE")</code> if none, <code>Error("Found multiple elements with role: ROLE")</code> if more than one; otherwise return it.</p>',
      starter: `function getByRole(elements, role, name) {

}

const els = [{ tag: 'h1', text: 'Mug', attrs: {} }, { tag: 'button', text: 'Add to cart', attrs: {} }, { tag: 'button', text: '×', attrs: { 'aria-label': 'Close' } }];
console.log(getByRole(els, 'button', 'Close'));`,
      solution: `function getByRole(elements, role, name) {
  const roleOf = (e) => {
    if (e.attrs.role) return e.attrs.role;
    if (e.tag === 'button') return 'button';
    if (e.tag === 'a' && e.attrs.href) return 'link';
    if (e.tag === 'input') return e.attrs.type === 'checkbox' ? 'checkbox' : 'textbox';
    if (/^h[1-6]$/.test(e.tag)) return 'heading';
    return null;
  };
  const nameOf = (e) => e.attrs['aria-label'] != null ? e.attrs['aria-label'] : e.text;
  const found = elements.filter((e) => roleOf(e) === role && (name === undefined || nameOf(e) === name));
  if (!found.length) throw new Error('Unable to find role: ' + role);
  if (found.length > 1) throw new Error('Found multiple elements with role: ' + role);
  return found[0];
}

const els = [{ tag: 'h1', text: 'Mug', attrs: {} }, { tag: 'button', text: 'Add to cart', attrs: {} }, { tag: 'button', text: '×', attrs: { 'aria-label': 'Close' } }];
console.log(getByRole(els, 'button', 'Close'));`,
      tests: `
        const els = [{ tag: 'h1', text: 'Mug', attrs: {} }, { tag: 'button', text: 'Add to cart', attrs: {} }, { tag: 'button', text: '×', attrs: { 'aria-label': 'Close' } }, { tag: 'a', text: 'Home', attrs: { href: '/' } }, { tag: 'div', text: 'Go', attrs: { role: 'button' } }];
        test('aria-label', () => assertEqual(getByRole(els, 'button', 'Close').text, '×'));
        test('heading', () => assertEqual(getByRole(els, 'heading').text, 'Mug'));
        test('link', () => assertEqual(getByRole(els, 'link', 'Home').attrs.href, '/'));
        test('explicit role', () => assertEqual(getByRole(els, 'button', 'Go').tag, 'div'));
        test('multiple', () => { let m = ''; try { getByRole(els, 'button'); } catch (e) { m = e.message; } assertEqual(m, 'Found multiple elements with role: button'); });
        test('none', () => { let m = ''; try { getByRole(els, 'checkbox'); } catch (e) { m = e.message; } assertEqual(m, 'Unable to find role: checkbox'); });
      `,
      hint: 'Write roleOf and nameOf helpers, then filter.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ct-query', title: 'Which query?',
      instructions: '<p>You need the email field of a sign-up form: <code>&lt;label for="em"&gt;Email&lt;/label&gt;&lt;input id="em" class="input-lg" data-testid="email"&gt;</code>. Best query?</p>',
      options: [
        { text: 'getByLabelText("Email")', why: 'Correct: how users and screen readers find it.' },
        { text: 'container.querySelector(".input-lg")', why: 'Breaks when styling changes.' },
        { text: 'getByTestId("email")', why: 'Works, but only a last resort.' }
      ],
      answer: 0, hint: 'How would a user find it?'
    }
  ],
  quiz: [
    { q: 'Which query does Testing Library recommend first?', options: ['getByRole', 'getByTestId', 'querySelector'], answer: 0, explain: 'Accessible and robust.' },
    { q: 'To assert that something is NOT on the screen, use:', options: ['queryBy…', 'getBy…', 'findBy…'], answer: 0, explain: 'Returns null instead of throwing.' },
    { q: 'findByText:', options: ['Waits for the element to appear', 'Finds instantly or throws', 'Returns all matches'], answer: 0, explain: 'For async UI.' },
    { q: 'What can jsdom NOT test well?', options: ['Layout and visual rendering', 'Click handlers', 'Text content'], answer: 0, explain: 'No layout engine.' },
    { q: 'Jetpack Compose tests find nodes through:', options: ['Semantics', 'CSS selectors', 'XPath'], answer: 0, explain: 'Like roles in the web.' }
  ],
  project: {
    id: 'ct-project', title: 'Rewrite brittle UI tests', kind: 'decision',
    instructions: '<p>A React app\'s 200 Enzyme-style tests check component state and CSS classes. Every redesign breaks half of them. Plan the move to Testing Library.</p>',
    prompts: [{ label: 'What the new tests check, with one example.', rows: 4 }, { label: 'Migration plan.', rows: 4 }],
    checklist: ['Tests assert on visible behaviour, not state.', 'Role and label queries; fix markup accessibility.', 'user-event for interactions.', 'MSW for network.', 'Migrate by feature when touched, delete redundant tests.'],
    model: '<p>Example: instead of <code>expect(wrapper.state(\'count\')).toBe(1)</code> after <code>simulate(\'click\')</code>, render, <code>await user.click(getByRole(\'button\', { name: /add/i }))</code>, expect <code>getByRole(\'status\')</code> to have text "1 item". Plan: add RTL, user-event, jest-dom, MSW; new tests only in RTL; migrate a feature\'s tests whenever we change that feature; fix missing labels found by role queries; delete old tests per feature once covered. Track: number of Enzyme files to zero in two quarters.</p>',
    hint: 'Behaviour over internals.'
  }
});

window.LESSONS.push({
  id: 'e2e',
  title: 'End-to-end tests: Playwright, Cypress and mobile UI tests',
  summary: 'Driving a real browser or app through complete user journeys: how Playwright works, locators and auto-waiting, fixtures and test data, traces for debugging, flakiness, and Espresso, XCUITest and Maestro on mobile.',
  sections: [
    { heading: 'The problem', html: `<p>Every unit test passes, yet the checkout is broken in production: the login cookie is not sent to the API on the new domain, or a CSS change hides the Pay button behind a banner. Only a test that drives the real product, end to end, catches that. Such tests are powerful, slow and easy to make flaky, so they need care.</p>` },
    { heading: 'How it works', html: `<ul><li>A test opens a real browser (Chromium, Firefox, WebKit), goes to a URL and acts like a user: <code>await page.goto('/')</code>, <code>await page.getByRole('button', { name: 'Pay' }).click()</code>.</li><li><b>Locators</b> describe how to find an element and are re-evaluated each time, so they survive re-renders.</li><li><b>Auto-waiting</b>: before clicking, Playwright waits until the element is attached, visible, stable and enabled. Web-first assertions (<code>await expect(locator).toHaveText(...)</code>) retry until they pass or time out. No manual sleeps.</li><li><b>Isolation</b>: each test gets a fresh browser context (cookies, storage), and you can reuse a logged-in state saved once.</li><li><b>Traces</b> record every action with DOM snapshots, network and console, so you can replay a CI failure step by step.</li></ul><p>Step through one Playwright test in the workflow below.</p>` },
    { heading: 'Under the hood', html: `<p>Playwright's test runner talks to browsers over their automation protocols (CDP for Chromium, similar protocols for Firefox and WebKit) through a single connection, which lets it intercept network requests, emulate devices and run many isolated contexts in one browser process. Cypress instead runs inside the browser next to your app, which makes debugging visual but limits multi-tab and multi-origin flows. Selenium/WebDriver is the older W3C standard used across many languages.</p><p><b>Flakiness</b> comes from timing (fixed sleeps, animations), shared test data, test order dependence and real third-party services. Fixes: auto-waiting locators, unique data per test (create the user through the API in a fixture), mocking third parties at the network layer, and retries only as a safety net with reports of retried tests.</p>` },
    { heading: 'Worked example', html: `<pre><code>// tests/checkout.spec.ts
import { test, expect } from '@playwright/test';

test('a signed-in customer can pay', async ({ page, request }) =&gt; {
  const user = await (await request.post('/api/test/users')).json();   // fresh data
  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.goto('/products/mug');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: 'Checkout' }).click();
  await page.getByRole('button', { name: 'Pay €12.00' }).click();

  await expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible();
});

$ npx playwright test --trace on-first-retry
$ npx playwright show-trace test-results/…/trace.zip</code></pre>` },
    { heading: 'In real tools', html: `<p>Web: Playwright (fast, multi-browser, strong tooling), Cypress (great interactive runner), WebdriverIO and Selenium. Mobile: Espresso and UI Automator (Android), XCUITest (iOS), Maestro (simple YAML flows for both platforms and Flutter/React Native), Detox (React Native), Appium (cross-platform via WebDriver). Cloud device farms: BrowserStack, Firebase Test Lab, AWS Device Farm.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>waitForTimeout(3000)</code> sleeps instead of waiting for conditions.</li><li>CSS-selector locators tied to markup details.</li><li>Tests sharing one user account and stepping on each other.</li><li>Testing every edge case end to end instead of in unit tests.</li><li>Ignoring flaky tests until nobody trusts the suite.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Cover the critical journeys only: sign up, log in, checkout, the main workflow.</li><li>Use role and label locators and web-first assertions.</li><li>Create test data through APIs in fixtures; clean up or isolate.</li><li>Record traces on retry and fix flakiness at the cause.</li><li>Run against a production-like environment (preview deploys).</li></ol>` }
  ],
  recap: [
    'E2E tests drive the real product through complete journeys.',
    'Locators plus auto-waiting replace fragile selectors and sleeps.',
    'Isolated browser contexts and per-test data prevent interference.',
    'Traces make CI failures debuggable.',
    'Keep E2E for critical paths; mobile has Espresso, XCUITest and Maestro.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'order', id: 'e2e-order', title: 'Write a checkout test',
      instructions: '<p>Order the steps of a robust Playwright test.</p>',
      items: ['Create a fresh test user through the API', 'Open the login page in an isolated browser context', 'Fill the email and password fields found by label', 'Click the Sign in button found by role', 'Add a product and go to checkout', 'Click Pay and wait with a web-first assertion for "Thank you"'],
      hint: 'Data, then navigation, then actions, then assertion.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'e2e-flaky', title: 'Fix the flaky test',
      instructions: '<p>A test clicks "Pay" right after the page loads and fails one run in ten with "element is not enabled". The current code has <code>await page.waitForTimeout(1000)</code> before the click. Best fix?</p>',
      options: [
        { text: 'Remove the sleep and use a role locator click (auto-waits for enabled), plus an expect on the button being enabled.', why: 'Correct: wait for the condition, not for time.' },
        { text: 'Increase the sleep to 5000 ms.', why: 'Slower and still flaky on slow CI.' },
        { text: 'Retry the test five times.', why: 'Hides the problem.' }
      ],
      answer: 0, hint: 'Wait for what you need, not for a duration.'
    },
    {
      id: 'e2e-poll', title: 'Write a retrying assertion',
      instructions: '<p>Web-first assertions retry until they pass. Write <code>pollUntil(check, timeoutMs, intervalMs, now, sleep)</code>. <code>check()</code> returns true/false. <code>now()</code> returns the current time in ms and <code>sleep(ms)</code> advances time (both given, so the test can fake time). Call check; if true return <code>{ ok: true, attempts }</code>; otherwise if <code>now() - start &gt;= timeoutMs</code> return <code>{ ok: false, attempts }</code>; else sleep(intervalMs) and try again.</p>',
      starter: `function pollUntil(check, timeoutMs, intervalMs, now, sleep) {

}

let t = 0;
let n = 0;
console.log(pollUntil(() => ++n >= 3, 1000, 100, () => t, (ms) => { t += ms; }));`,
      solution: `function pollUntil(check, timeoutMs, intervalMs, now, sleep) {
  const start = now();
  let attempts = 0;
  while (true) {
    attempts++;
    if (check()) return { ok: true, attempts };
    if (now() - start >= timeoutMs) return { ok: false, attempts };
    sleep(intervalMs);
  }
}

let t = 0;
let n = 0;
console.log(pollUntil(() => ++n >= 3, 1000, 100, () => t, (ms) => { t += ms; }));`,
      tests: `
        test('eventually', () => { let t = 0, n = 0; assertEqual(pollUntil(() => ++n >= 3, 1000, 100, () => t, (ms) => { t += ms; }), { ok: true, attempts: 3 }); });
        test('times out', () => { let t = 0; assertEqual(pollUntil(() => false, 300, 100, () => t, (ms) => { t += ms; }), { ok: false, attempts: 4 }); });
        test('immediate', () => { let t = 0; assertEqual(pollUntil(() => true, 0, 100, () => t, (ms) => { t += ms; }), { ok: true, attempts: 1 }); });
      `,
      hint: 'A while loop: check, then time out, then sleep.'
    }
  ],
  quiz: [
    { q: 'What does Playwright\'s auto-waiting check before clicking?', options: ['Visible, stable, enabled and attached', 'Only that the page loaded', 'Nothing'], answer: 0, explain: 'Actionability checks.' },
    { q: 'Why use a fresh browser context per test?', options: ['Isolated cookies and storage', 'Faster typing', 'Required for Chromium'], answer: 0, explain: 'No interference.' },
    { q: 'A Playwright trace contains:', options: ['Actions, DOM snapshots, network and console', 'Only screenshots', 'Source maps'], answer: 0, explain: 'Replay failures.' },
    { q: 'Maestro is used for:', options: ['Simple mobile UI flows', 'Bundling', 'Linting'], answer: 0, explain: 'YAML flows for iOS and Android.' },
    { q: 'Best scope for E2E tests:', options: ['Critical user journeys', 'Every edge case', 'Only CSS'], answer: 0, explain: 'Edge cases belong in unit tests.' }
  ],
  project: {
    id: 'e2e-project', title: 'Tame a flaky E2E suite', kind: 'decision',
    instructions: '<p>A Cypress suite of 180 tests takes 40 minutes and fails randomly in a third of CI runs; developers re-run until green. Plan the fix.</p>',
    prompts: [{ label: 'Diagnosis.', rows: 3 }, { label: 'Changes to tests, data and CI.', rows: 5 }],
    checklist: ['Measures flakiness per test.', 'Moves edge cases down to unit/component tests.', 'Replaces sleeps and selectors.', 'Isolated data via API fixtures; third parties mocked.', 'Parallel sharding, traces, quarantine with owners.'],
    model: '<p>Track per-test failure rates for two weeks; most flakes come from 15 tests with sleeps and a shared admin user. Keep about 30 journey tests; move the other 150 checks into component and API tests. Rewrite with role locators and retrying assertions; create users per test via a test-only API; stub payment and maps providers. Run sharded across 6 machines (under 8 minutes), record traces on retry, quarantine any test that flakes twice with an owner and a one-week fix deadline.</p>',
    hint: 'Measure, shrink, de-flake, parallelise.'
  }
});

window.LESSONS.push({
  id: 'coverage',
  title: 'Coverage and what it does not tell you',
  summary: 'How coverage tools measure lines, branches and functions, reading a coverage report, sensible targets, mutation testing as a stronger signal, and testing strategy over numbers.',
  sections: [
    { heading: 'The problem', html: `<p>A manager asks for "90% coverage". The team reaches it by adding tests that call functions without checking anything. Coverage went up, quality did not. Coverage is a useful map of what your tests <i>never touch</i>, and a poor score of whether what they touch is actually checked.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Line coverage</b>: the percentage of executable lines run by at least one test.</li><li><b>Branch coverage</b>: each side of every <code>if</code>, <code>?:</code>, <code>&amp;&amp;</code>, <code>??</code> and <code>switch</code> case; usually lower and more telling.</li><li><b>Function coverage</b>: functions called at least once.</li><li>Run it with <code>vitest run --coverage</code>, <code>jest --coverage</code>, <code>pytest --cov</code>, JaCoCo (JVM), Xcode's coverage option. The HTML report colours uncovered lines red.</li><li>Thresholds can fail CI below a level, ideally on changed code ("patch coverage") rather than the whole repo.</li></ul><p>Toggle tests on and off in the widget to see line and branch coverage change, and why 100% lines can still miss a branch.</p>` },
    { heading: 'Under the hood', html: `<p>Tools either <b>instrument</b> the code (Istanbul inserts counters on every statement and branch before running it) or use the runtime's built-in counters (V8 coverage in Node and Chrome, which Vitest uses by default, and <code>sys.monitoring</code>/<code>settrace</code> for coverage.py). Source maps map the counters back to your TypeScript lines.</p><p><b>Mutation testing</b> (Stryker for JS/TS, mutmut for Python, PIT for Java) asks a stronger question: if I change the code (flip <code>&gt;</code> to <code>&gt;=</code>, replace <code>+</code> with <code>-</code>), does a test fail? Surviving mutants show code that is run but not really checked. It is slow, so run it on critical modules.</p>` },
    { heading: 'Worked example', html: `<pre><code>function shipping(total, country) {
  if (total &gt;= 50) return 0;                 // test A: total 60 → 0
  return country === 'IS' ? 15 : 5;          // test B: total 20, 'FR' → 5
}
// Lines: 2/2 = 100%   Branches: 3/4 = 75% (country 'IS' never tested)

$ vitest run --coverage
 % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
   100   |    75    |   100   |   100   | 3 (branch)</code></pre><pre><code>// vitest.config.ts
coverage: { provider: 'v8', thresholds: { lines: 80, branches: 70 }, exclude: ['**/*.stories.tsx'] }</code></pre>` },
    { heading: 'In real tools', html: `<p>Vitest (v8 or Istanbul), Jest (Istanbul), c8, nyc; coverage.py and pytest-cov; JaCoCo and Kover (Kotlin); Xcode code coverage; <code>flutter test --coverage</code>. Codecov and Coveralls comment patch coverage on pull requests. Stryker, mutmut and PIT for mutation testing.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Tests without assertions written to raise the number.</li><li>A single global threshold that blocks every PR in a legacy repo.</li><li>Chasing 100% on trivial code (getters, generated files) while critical logic has weak checks.</li><li>Counting coverage from E2E tests as proof of unit-level correctness.</li><li>Not excluding generated code, inflating or deflating numbers.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use coverage to find untested code, then decide if it matters.</li><li>Watch branch coverage and patch coverage on PRs.</li><li>Set modest thresholds that ratchet upward.</li><li>Run mutation testing on critical modules (money, auth, pricing).</li><li>Review test quality in code review, not only numbers.</li></ol>` }
  ],
  recap: [
    'Line, branch and function coverage measure what tests execute.',
    'Branch coverage is usually the more honest number.',
    'Coverage cannot tell whether code is actually checked.',
    'Mutation testing checks that tests fail when code changes.',
    'Use patch coverage and ratcheting thresholds, not vanity targets.'
  ],
  exercises: [
    {
      id: 'cov-calc', title: 'Compute a coverage report',
      instructions: '<p>Write <code>coverageReport(executable, hits, branches)</code>. <code>executable</code> lists line numbers that can run; <code>hits</code> maps line number to how many times it ran (missing = 0); <code>branches</code> is an array of <code>{ line, taken: [count, count, ...] }</code>. Return <code>{ lines, branches, uncovered }</code>: line and branch percentages rounded to one decimal (100 when there is nothing to cover), and the sorted list of executable lines never hit.</p>',
      starter: `function coverageReport(executable, hits, branches) {

}

console.log(coverageReport([2, 3], { 2: 2, 3: 1 }, [{ line: 2, taken: [1, 1] }, { line: 3, taken: [0, 1] }]));`,
      solution: `function coverageReport(executable, hits, branches) {
  const pct = (a, b) => b === 0 ? 100 : Math.round((a / b) * 1000) / 10;
  const uncovered = executable.filter((l) => !(hits[l] > 0)).sort((a, b) => a - b);
  const allB = branches.flatMap((b) => b.taken);
  return {
    lines: pct(executable.length - uncovered.length, executable.length),
    branches: pct(allB.filter((c) => c > 0).length, allB.length),
    uncovered
  };
}

console.log(coverageReport([2, 3], { 2: 2, 3: 1 }, [{ line: 2, taken: [1, 1] }, { line: 3, taken: [0, 1] }]));`,
      tests: `
        test('lines full, branches partial', () => assertEqual(coverageReport([2, 3], { 2: 2, 3: 1 }, [{ line: 2, taken: [1, 1] }, { line: 3, taken: [0, 1] }]), { lines: 100, branches: 75, uncovered: [] }));
        test('uncovered lines', () => assertEqual(coverageReport([1, 2, 3], { 1: 1 }, []), { lines: 33.3, branches: 100, uncovered: [2, 3] }));
        test('empty', () => assertEqual(coverageReport([], {}, []), { lines: 100, branches: 100, uncovered: [] }));
      `,
      hint: 'flatMap gathers every branch counter into one list.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'cov-target', title: 'The 90% mandate',
      instructions: '<p>Leadership wants 90% line coverage on a legacy repo at 41%, within a month. What do you propose?</p>',
      options: [
        { text: 'Require high patch coverage on changed code, add tests for critical modules first, and ratchet the global threshold up over time.', why: 'Correct: improves the code that changes and matters.' },
        { text: 'Write tests that call every function without assertions.', why: 'Raises the number, not quality.' },
        { text: 'Exclude most folders from coverage.', why: 'Hides the problem.' }
      ],
      answer: 0, hint: 'Where do bugs actually come from?'
    }
  ],
  quiz: [
    { q: 'Which is usually more telling?', options: ['Branch coverage', 'Line coverage', 'File count'], answer: 0, explain: 'It sees untested decisions.' },
    { q: '100% line coverage guarantees:', options: ['Every line ran at least once, not that it was checked', 'No bugs', 'All branches tested'], answer: 0, explain: 'Execution is not verification.' },
    { q: 'Mutation testing checks:', options: ['Whether tests fail when the code is changed', 'Network speed', 'Coverage formatting'], answer: 0, explain: 'Surviving mutants mean weak tests.' },
    { q: 'Patch coverage measures:', options: ['Coverage of lines changed in a PR', 'Security patches', 'Whole-repo coverage'], answer: 0, explain: 'Fair for legacy repos.' },
    { q: 'Vitest\'s default coverage provider uses:', options: ['V8\'s built-in coverage', 'Manual counting', 'Git blame'], answer: 0, explain: 'Or Istanbul instrumentation.' }
  ],
  project: {
    id: 'cov-project', title: 'A test strategy, not a number', kind: 'decision',
    instructions: '<p>Write the testing strategy for a fintech app\'s payments module and its marketing pages, using coverage and mutation testing sensibly.</p>',
    prompts: [{ label: 'Payments module.', rows: 4 }, { label: 'Marketing pages and CI rules.', rows: 4 }],
    checklist: ['High branch coverage and mutation testing on payments.', 'Contract/integration tests for the payment provider.', 'Light tests for marketing pages (smoke, visual).', 'Patch coverage gate on PRs.', 'Coverage reports used to find gaps, not as a goal.'],
    model: '<p>Payments: unit tests for every rule (fees, rounding, refunds) with branch coverage above 90%; Stryker monthly with a mutation score above 80%; integration tests against the provider sandbox; property-based tests for rounding. Marketing: a Playwright smoke test per page and visual snapshots; no unit coverage target. CI: patch coverage 80% on <code>/payments</code> changes, report-only elsewhere; reviewers check that new tests assert behaviour.</p>',
    hint: 'Invest where failure costs most.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'What does a test runner do that a plain script does not?', options: ['Discovers tests, isolates them and reports failures with diffs', 'Deploys code', 'Formats code'], answer: 0, explain: 'And watch, filter, parallel.' },
  { q: 'Which matcher compares two objects by structure?', options: ['toEqual', 'toBe', 'toBeCloseTo'], answer: 0, explain: 'toBe checks identity.' },
  { q: 'What should a unit test of checkout replace with a double?', options: ['The payment API', 'The VAT calculation', 'The cart object'], answer: 0, explain: 'External and costly.' },
  { q: 'Testing Library recommends finding a button by:', options: ['Its role and accessible name', 'Its CSS class', 'Its position'], answer: 0, explain: 'getByRole.' },
  { q: 'Why is 100% line coverage not proof of good tests?', options: ['Lines can run without anything being asserted', 'Coverage tools are inaccurate', 'It is impossible'], answer: 0, explain: 'Use branch coverage and mutation testing.' }
);
