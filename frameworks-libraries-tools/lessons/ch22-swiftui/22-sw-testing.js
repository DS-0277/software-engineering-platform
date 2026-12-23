window.LESSONS.push({
  id: 'sw-testing',
  title: 'Testing SwiftUI apps',
  summary: 'Knowing that it still works: Swift Testing with @Test and #expect, one test for many cases, waiting for async work, fakes instead of servers, UI tests that tap through an order, screenshots, test plans, and which tests are worth writing at all.',
  sections: [
    { heading: 'The problem', html: fm`
You change the discount from 12 pieces to 10. Now you should check the basket, the checkout, the empty basket, exactly 10 pieces, the voucher, and the order history. By hand, that takes 20 minutes. So you check one of them, and on Saturday the till is wrong.

A test does the same check in a hundredth of a second, each time, without getting bored.` },
    { heading: 'How it works', html: fm`
**Swift Testing** is the modern way for logic. A test is a function with ‹@Test›. ‹#expect› takes a normal condition:

~~~
import Testing
@testable import Bakery

@Test("Ten percent off from 12 pieces")
func discount() {
    let lines = [BasketLine(name: "Roll", price: 1, count: 12)]
    #expect(Discount.total(for: lines) == Decimal(string: "10.8")!)
}
~~~

If it fails, Xcode shows both sides: what you expected and what came out.

- ‹#expect(…)›: note the mistake and **go on**
- ‹try #require(…)›: **stop** if this is missing, because the rest makes no sense
- ‹#expect(throws: MenuError.self) { try parse("") }›: an error is what we want

**One test, many cases.** The cases stand in a list. Xcode shows each one separately:

~~~
@Test(arguments: [(11, "11"), (12, "10.8"), (13, "11.7")])
func totals(count: Int, expected: String) {
    let lines = [BasketLine(name: "Roll", price: 1, count: count)]
    #expect(Discount.total(for: lines) == Decimal(string: expected)!)
}
~~~

**UI tests** use the older framework XCTest. They start the whole app and tap like a customer:

~~~
import XCTest

final class OrderUITests: XCTestCase {
    @MainActor
    func testOrder() {
        let app = XCUIApplication()
        app.launchArguments = ["-useFakeServer"]
        app.launch()
        app.buttons["Add Rye loaf"].tap()
        app.buttons["Order now"].tap()
        XCTAssertTrue(app.staticTexts["In the oven"].waitForExistence(timeout: 5))
    }
}
~~~

**How many of which?** Many small tests for rules, some for models with fakes, a handful of UI tests for the ways that earn money. UI tests are a hundred times slower and break more often.` },
    { heading: 'Under the hood', html: fm`
**Swift Testing runs in parallel and in random order.** Each test gets a fresh copy of its suite. So tests must not share anything, no global basket and no common file. If a test fails only sometimes, this is the first thing to look for. ‹@Suite(.serialized)› puts them in a row while you repair it.

**Async is normal**: ‹@Test func load() async throws { … }›. The test simply waits. If you want to count that something happens, there is ‹confirmation›:

~~~
await confirmation(expectedCount: 1) { sent in
    let checkout = Checkout(orders: FakeOrders(onSend: { sent() }))
    await checkout.send(.sample)
}
~~~

**Never wait with ‹sleep›.** Either it is too short on a slow computer, or too long on all others. Wait for the result itself.

**How does a UI test find a button?** Through the accessibility tree from [[#sw-look|lesson 22.11]]. A good label helps blind people and tests alike. If a text changes with the language, use ‹.accessibilityIdentifier("orderButton")›.

**Can I test a SwiftUI view directly?** Hardly: a ‹body› is a description without a screen. That is no loss. If the rules live in models, a view has little left to be wrong. What it looks like is checked by previews and by **snapshot tests**: a package takes a picture and compares it with the last approved one.` },
    { heading: 'Worked example', html: fm`
The checkout of [[#sw-structure|lesson 22.14]] was built so that it can be tested. Now it pays off:

~~~
struct FakeOrders: OrderSending {
    var result: Result<Int, Error>
    func send(_ lines: [BasketLine]) async throws -> Int { try result.get() }
}

@MainActor
@Suite("Checkout")
struct CheckoutTests {
    let basket = Basket.sample

    @Test("success empties the basket")
    func success() async {
        let checkout = Checkout(orders: FakeOrders(result: .success(12)))
        await checkout.send(basket)
        #expect(checkout.step == .done(orderID: 12))
        #expect(basket.lines.isEmpty)
    }

    @Test("a failure keeps the basket")
    func failure() async {
        let checkout = Checkout(orders: FakeOrders(result: .failure(URLError(.timedOut))))
        await checkout.send(basket)
        #expect(checkout.step == .failed)
        #expect(!basket.lines.isEmpty)
    }

    @Test("the discount is right for old orders too", .bug("https://example.com/issues/42"))
    func oldOrders() throws {
        let order = try #require(SavedOrder.samples.first)
        #expect(order.total > 0)
    }
}
~~~

The second test is worth the most. Nobody tries a failure by hand before each release.

**A found bug becomes a test first.** Write a test that fails because of the bug. Then repair it. When it turns green, you know two things: the bug is gone, and it will not come back quietly.` },
    { heading: 'In real tools', html: fm`
- **⌘U** runs all tests. The diamond beside the line runs a single one.
- **The test navigator** shows all tests with green and red marks. Failed ones can be repeated on their own.
- **"Run Repeatedly"** in the context menu of a test finds the ones that fail only sometimes.
- **Code coverage** shows which lines were never run. It is good at finding forgotten places, and useless as a goal in itself.
- **Recording**: Xcode can watch you tap through the app and write the UI test. Tidy it up afterwards.
- **Test plans** run the same tests in several languages, in dark mode or with large text.
- **In the terminal**: ‹xcodebuild test -scheme Bakery -destination 'platform=iOS Simulator,name=iPhone 17'›. The build server does exactly this.` },
    { heading: 'Common mistakes', html: fm`
- **Testing with a real server.** The test fails because of the Wi-Fi.
- **‹sleep(3)›** in tests.
- **Tests that need each other.** The second one works only after the first one.
- **Only sunshine.** The interesting tests are empty, failed, exactly at the limit, and twice.
- **Fifty UI tests.** They run for an hour, and soon nobody looks at them.
- **Repairing the test instead of the code** without having understood why it is red.` },
    { heading: 'Best practices', html: fm`
- Test rules and steps, not colours.
- Say in the name what should be true: "a failure keeps the basket".
- One test, one reason to fail.
- Use the limits: 0, 1, 11, 12, 13.
- Let the build server run all tests before each merge.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: add a unit test target, choose Swift Testing, and write the test with the cases 11, 12 and 13. Then change ‹>=› to ‹>› in the code. Exactly one case should turn red.` }
  ],
  recap: [
    '@Test marks a test, #expect goes on after a mistake, #require stops.',
    'arguments: turns one test into many cases.',
    'Tests run in parallel and in random order, so they share nothing.',
    'Fakes instead of servers, results instead of sleep.',
    'Many tests for rules, a few UI tests for the ways that earn money.'
  ],
  exercises: [
    {
      id: 'swt-runner', title: 'A tiny Swift Testing runner',
      instructions: '<p>Model Swift Testing. <code>createSuite()</code> returns <code>{ test, run }</code>:</p><ul><li><code>test(name, fn)</code> registers a test; <code>test(name, args, fn)</code> registers a <b>parameterised</b> test that runs once per argument.</li><li>Each run gets an <code>expect(condition, message)</code> function as its last parameter: <code>fn(expect)</code>, or <code>fn(arg, expect)</code>. A failed expect is <b>recorded</b> (like <code>#expect</code>) and the test keeps running. A thrown error is recorded as <code>\'threw: &lt;message&gt;\'</code> and ends that run.</li><li><code>run()</code> returns <code>{ passed, failed, issues }</code>: counts of runs and a list of issues as <code>\'name: message\'</code>, or <code>\'name(arg): message\'</code> for parameterised runs (the arg via <code>JSON.stringify</code>).</li></ul>',
      starter: `function createSuite() {
  const tests = [];
  return { test(name, a, b) { tests.push({ name, fn: b || a }); }, run() { return { passed: tests.length, failed: 0, issues: [] }; } };
}`,
      solution: `function createSuite() {
  const tests = [];
  return {
    test(name, a, b) { if (typeof a === 'function') tests.push({ name, fn: a }); else tests.push({ name, args: a, fn: b }); },
    run() {
      let passed = 0, failed = 0;
      const issues = [];
      const once = (label, call) => {
        let ok = true;
        const expect = (cond, msg) => { if (!cond) { ok = false; issues.push(label + ': ' + msg); } };
        try { call(expect); } catch (e) { ok = false; issues.push(label + ': threw: ' + e.message); }
        if (ok) passed++; else failed++;
      };
      for (const t of tests) {
        if (t.args) t.args.forEach(arg => once(t.name + '(' + JSON.stringify(arg) + ')', ex => t.fn(arg, ex)));
        else once(t.name, ex => t.fn(ex));
      }
      return { passed, failed, issues };
    }
  };
}`,
      tests: `
        test('simple pass and fail', () => { const s = createSuite(); s.test('adds', ex => ex(1 + 1 === 2, 'math')); s.test('total', ex => ex(2.4 * 2 === 5, 'total should be 4.8')); assertEqual(s.run(), { passed: 1, failed: 1, issues: ['total: total should be 4.8'] }); });
        test('expect does not stop the test', () => { const s = createSuite(); let reached = false; s.test('t', ex => { ex(false, 'a'); ex(false, 'b'); reached = true; }); const r = s.run(); assertEqual([r.issues, reached], [['t: a', 't: b'], true]); });
        test('parameterised', () => { const s = createSuite(); s.test('even', [2, 3, 4], (n, ex) => ex(n % 2 === 0, 'not even')); assertEqual(s.run(), { passed: 2, failed: 1, issues: ['even(3): not even'] }); });
        test('throwing', () => { const s = createSuite(); s.test('boom', () => { throw new Error('offline'); }); assertEqual(s.run().issues, ['boom: threw: offline']); });
        test('object args', () => { const s = createSuite(); s.test('price', [{ q: 1 }], (a, ex) => ex(false, 'x')); assertEqual(s.run().issues, ['price({"q":1}): x']); });
      `,
      hint: 'Write one helper that runs a single labelled call and counts it; use it for both kinds of tests.'
    },
    { kind: 'scenario', type: 'sort', id: 'swx-kind', title: 'Which kind of test?',
      instructions: '<p>Choose the cheapest test that finds each mistake.</p>',
      buckets: ['Unit test', 'Unit test with a fake', 'UI test', 'Preview or snapshot'],
      items: [
        { text: '12 pieces should give 10% off', bucket: 'Unit test', why: 'A rule without any surroundings.' },
        { text: 'After a server error, the basket stays full', bucket: 'Unit test with a fake', why: 'A fake can fail whenever you want.' },
        { text: 'A new customer can place an order from start to end', bucket: 'UI test', why: 'All parts together, as the customer sees it.' },
        { text: 'The price is cut off with large text', bucket: 'Preview or snapshot', why: 'It is about the look.' },
        { text: 'A double tap sends one order', bucket: 'Unit test with a fake', why: 'The fake counts the calls.' },
        { text: 'Broken JSON gives a clear error', bucket: 'Unit test', why: 'Text in, error out.' }
      ],
      hint: 'Rule, step with an outside world, a whole journey, or look?' },
    { kind: 'scenario', type: 'choice', id: 'swx-flaky', title: 'Red only on Tuesdays',
      instructions: '<p>One test fails about once in twenty runs. It reads <code>Basket.shared</code>, and so do four others. What is the right step?</p>',
      options: [
        { text: 'Give each test its own Basket', why: 'The tests run at the same time and change the same basket. Without sharing, the cause is gone.' },
        { text: 'Run it again until it is green', why: 'Then a red test means nothing any more.' },
        { text: 'Delete the test', why: 'It has just shown you a real weakness.' },
        { text: 'Add sleep(1)', why: 'It makes the meeting rarer, not impossible.' }
      ],
      answer: 0,
      hint: 'What do the five tests have in common?' }
  ],
  quiz: [
    { q: 'What happens after a failed #expect?', options: ['The mistake is noted, and the test goes on', 'The test stops', 'The app is closed'], answer: 0, explain: 'try #require is the one that stops.' },
    { q: 'In which order does Swift Testing run the tests?', options: ['At the same time and in random order', 'From top to bottom', 'From A to Z'], answer: 0, explain: 'So they must not depend on each other.' },
    { q: 'How does a UI test find a button?', options: ['Through its accessibility label or identifier', 'By its colour', 'By its position in the code'], answer: 0, explain: 'Good labels help twice.' },
    { q: 'What is a fake?', options: ['A simple stand-in, for example for the server', 'A test that is always green', 'A copied app'], answer: 0, explain: 'It answers at once, and fails when you tell it to.' },
    { q: 'You find a bug. What comes first?', options: ['A test that fails because of it', 'The repair', 'A new release'], answer: 0, explain: 'Then you see that the repair works, and it stays repaired.' }
  ],
  project: { id: 'swx-project', title: 'A test plan for the checkout', kind: 'decision',
    instructions: '<p>You have one day to protect the checkout of the bakery app: discount, voucher, sending, failure, double tap, sold-out bread. Plan the tests.</p>',
    prompts: [{ label: 'Unit tests with their limits', rows: 5 }, { label: 'Tests with a fake', rows: 4 }, { label: 'UI tests, and what you leave out', rows: 3 }],
    checklist: ['The limits of the discount are tested: 11, 12, 13.', 'An empty basket is tested.', 'Failure and double tap use a fake.', 'At most two UI tests.', 'Names say what should be true.', 'You say what you do not test, and why.'],
    model: '<p>Unit: total for 0, 1, 11, 12 and 13 pieces as one test with arguments; voucher valid, expired and used twice; voucher and discount together. With a fake: success empties the basket; failure keeps it; two calls at once send one order; "sold out" from the server marks the line. UI: one complete order and one with a failure and Try again, both with -useFakeServer. Left out: colours and texts (previews) and the payment screen (belongs to the provider). All of it runs on the build server for each pull request.</p>',
    hint: 'Where would a mistake cost money on a Saturday?' }
});
