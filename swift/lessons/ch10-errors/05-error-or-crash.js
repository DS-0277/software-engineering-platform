window.LESSONS.push({
  id: 'error-or-crash',
  title: 'Error or Crash?',
  summary: 'Expected trouble gets an error, a broken promise stops the program.',
  sections: [
    {
      heading: 'Two kinds of trouble',
      html: `
        <p><b>The world is difficult.</b> The network is gone, the file is missing, someone typed nonsense. That is normal. The program must go on: <code>throw</code>, <code>nil</code> or a <code>Result</code>.</p>
        <p><b>The program is wrong.</b> A list that must never be empty is empty. An index is negative. Nobody can handle that in a sensible way, because nobody expected it. Then stopping is better than going on with wrong data.</p>`
    },
    {
      heading: 'The tools for a broken promise',
      html: `
        <ul><li><code>precondition(condition, "text")</code>: stops the program, also in the finished app.</li><li><code>assert(condition, "text")</code>: checks only in debug builds and disappears in the finished app.</li><li><code>fatalError("text")</code>: always stops. Good for places that can never be reached.</li></ul>`,
      examples: [
        { expectError: true, code: sw`
func seat(_ row: Int, of rows: Int) -> Int {
    precondition((1...rows).contains(row), "row \(row) does not exist, there are \(rows)")
    return row * 4
}
print(seat(3, of: 10))
print(seat(12, of: 10))` }
      ]
    },
    {
      heading: 'Unwritten code',
      html: `
        <p><code>fatalError</code> has the type <code>Never</code>: it never returns. So it fits everywhere, also where a value is needed. That is useful while you are still writing.</p>`,
      examples: [
        { code: sw`
func price(_ kind: String) -> Int {
    switch kind {
    case "adult": 60
    case "child": 30
    default: fatalError("unknown ticket kind: \(kind)")
    }
}
print(price("adult"))` }
      ]
    },
    {
      heading: 'The path to a decision',
      html: `
        <ol><li>Can this happen although all the code is right? Then it is an <b>error or an optional</b>.</li><li>Is there just one obvious reason ("not found")? Then an <b>optional</b>.</li><li>Do people need the reason, or are there several? Then <b>throw</b>.</li><li>Can it only happen because a caller broke the rules? Then <b>precondition</b>, and write the rule in the documentation.</li><li>Can you change the types so that it cannot happen at all? That is the best answer.</li></ol>`,
      examples: [
        { code: sw`
struct NonEmpty<Element> {                    // number 5: the rule is in the type
    let first: Element
    var rest: [Element] = []
    var count: Int { rest.count + 1 }
}
let crew = NonEmpty(first: "Ada", rest: ["Bo"])
print(crew.first, crew.count)                 // never empty: no optional, no check` }
      ]
    },
    {
      heading: 'A crash is information',
      html: `
        <p>A crash report names the file and the line. Data that has been wrong for three weeks names nothing. But the people who use your app only see that it is gone. So: preconditions for your own mistakes, never for their input.</p>`,
      tip: '<code>assert</code> may cost something, because it does not run in the finished app. <code>precondition</code> runs always, so keep it cheap.'
    }
  ],
  exercises: [
    {
      id: 'ec-throw',
      title: 'Input is not a crash',
      instructions: `<p>A guest types the row. A wrong row must not stop the program. Turn the precondition into an error <code>RowError.noSuchRow(row)</code>.</p>`,
      starter: sw`
enum RowError: Error { case noSuchRow(Int) }
func firstSeat(row: Int) -> Int {
    precondition((1...20).contains(row), "no such row")
    return (row - 1) * 4 + 1
}`,
      hint: 'throws -> Int, and guard … else { throw RowError.noSuchRow(row) }',
      solution: sw`
enum RowError: Error { case noSuchRow(Int) }
func firstSeat(row: Int) throws -> Int {
    guard (1...20).contains(row) else { throw RowError.noSuchRow(row) }
    return (row - 1) * 4 + 1
}`,
      tests: sw`
test("good rows") { do { expect(try firstSeat(row: 1), 1); expect(try firstSeat(row: 20), 77) } catch { expect(false, "These rows exist.") } }
test("a bad row") { do { _ = try firstSeat(row: 21); expect(false, "Row 21 should throw.") } catch RowError.noSuchRow(let r) { expect(r, 21) } catch { expect(false, "It should be noSuchRow.") } }`
    },
    {
      id: 'ec-type',
      title: 'Impossible by type',
      instructions: `<p><code>average</code> needs at least one number. Use <code>NonEmpty</code> as the parameter, so that no check, no optional and no crash is needed.</p>`,
      starter: sw`
struct NonEmpty<Element> {
    let first: Element
    var rest: [Element] = []
}
func average(_ numbers: [Double]) -> Double {
    precondition(!numbers.isEmpty)
    return numbers.reduce(0, +) / Double(numbers.count)
}`,
      hint: 'numbers.rest.reduce(numbers.first, +) / Double(numbers.rest.count + 1)',
      solution: sw`
struct NonEmpty<Element> {
    let first: Element
    var rest: [Element] = []
}
func average(_ numbers: NonEmpty<Double>) -> Double {
    numbers.rest.reduce(numbers.first, +) / Double(numbers.rest.count + 1)
}`,
      tests: sw`
test("averages") { expect(average(NonEmpty(first: 4)), 4); expect(average(NonEmpty(first: 1, rest: [2, 6])), 3) }
test("no check") { avoids("precondition", "The type already guarantees it.") }`
    }
  ],
  quiz: [
    { q: 'The network is gone. What fits?', options: ['<code>precondition</code>', 'An error that is thrown', '<code>fatalError</code>', '<code>assert</code>'], answer: 1, explain: 'That happens even when all the code is right.' },
    { q: 'What is the difference between <code>assert</code> and <code>precondition</code>?', options: ['None', '<code>assert</code> is not checked in the finished app', '<code>precondition</code> only gives a warning', '<code>assert</code> throws an error'], answer: 1, explain: 'Use <code>precondition</code> for rules that must hold everywhere.' },
    { q: 'What type does <code>fatalError()</code> have?', options: ['<code>Void</code>', '<code>Error</code>', '<code>Never</code>', '<code>Any</code>'], answer: 2, explain: 'That is why it fits into every branch.' },
    { q: 'What is the best way to deal with a rule such as "never empty"?', options: ['A comment', 'A crash', 'A type in which "empty" cannot be written', 'A log entry'], answer: 2, explain: 'Then nobody has to check anything any more.' }
  ],
  project: {
    id: 'ec-account',
    title: 'Project: the ship\'s cash box',
    instructions: `<p>Decide for each kind of trouble what fits, and write a struct <code>CashBox</code> that starts with 0:</p>
      <ul><li><code>mutating deposit(_ amount: Int)</code>: an amount of 0 or less can only be a mistake in the program: <code>precondition</code></li><li><code>mutating withdraw(_ amount: Int) throws</code>: too little money is normal: throw <code>CashError.notEnough(missing:)</code></li><li><code>balance</code>: nobody else can change it</li><li><code>mutating transfer(_ amount: Int, to other: inout CashBox) throws</code>: either both sides change or neither</li><li><code>lastDeposit</code>: optional, because there may be none</li></ul>`,
    starter: sw`
enum CashError: Error { case notEnough(missing: Int) }
struct CashBox {
}`,
    hint: 'transfer: try withdraw(amount) first; if it throws, other has not been touched yet.',
    solution: sw`
enum CashError: Error { case notEnough(missing: Int) }
struct CashBox {
    private(set) var balance = 0
    private(set) var lastDeposit: Int?
    init() {}

    mutating func deposit(_ amount: Int) {
        precondition(amount > 0, "a deposit must be more than 0")
        balance += amount
        lastDeposit = amount
    }
    mutating func withdraw(_ amount: Int) throws {
        precondition(amount > 0, "a withdrawal must be more than 0")
        guard amount <= balance else { throw CashError.notEnough(missing: amount - balance) }
        balance -= amount
    }
    mutating func transfer(_ amount: Int, to other: inout CashBox) throws {
        try withdraw(amount)
        other.deposit(amount)
    }
}`,
    tests: sw`
test("deposit and withdraw") { var b = CashBox(); expect(b.lastDeposit == nil, "No deposit yet."); b.deposit(50); try? b.withdraw(20); expect(b.balance, 30); expect(b.lastDeposit, 50) }
test("not enough") { var b = CashBox(); b.deposit(10); do { try b.withdraw(25); expect(false, "It should throw.") } catch CashError.notEnough(let m) { expect(m, 15) } catch { expect(false, "Wrong error.") }; expect(b.balance, 10) }
test("transfer") { var a = CashBox(), b = CashBox(); a.deposit(40); try? a.transfer(30, to: &b); expect([a.balance, b.balance], [10, 30]); try? a.transfer(30, to: &b); expect([a.balance, b.balance], [10, 30]) }
test("tools") { uses("precondition", "A wrong deposit is a mistake in the program."); uses(#"private\(set\)"#, "Protect the balance.") }`
  }
});
