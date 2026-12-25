window.LESSONS.push({
  id: 'testing',
  title: 'Swift Testing',
  summary: 'Let the computer check again tomorrow what works today.',
  sections: [
    {
      heading: 'A first test',
      html: `
        <p>Swift Testing comes with Swift. A test is a function with <code>@Test</code>, and <code>#expect</code> says what must be true. If it is not, you see both sides.</p>
        <p>Run it with <code>swift test</code> or ⌘U in Xcode. In this page, a small stand-in finds the tests and runs them.</p>`,
      examples: [
        { code: sw`
import Testing

func price(age: Int) -> Int { age < 16 ? 30 : 60 }

@Test func childrenPayHalf() {
    #expect(price(age: 10) == 30)
}
@Test func adultsPayAll() {
    #expect(price(age: 16) == 60)
    #expect(price(age: 40) == 65)
}` }
      ]
    },
    {
      heading: '#require: no point in going on',
      html: `
        <p><code>#expect</code> notes the problem and goes on. <code>try #require</code> ends the test, and also unwraps optionals.</p>`,
      examples: [
        { code: sw`
import Testing

func find(_ name: String) -> (pier: Int, seats: Int)? { ["Heron": (4, 60)][name] }

@Test func heronIsAtPierFour() throws {
    let boat = try #require(find("Heron"))
    #expect(boat.pier == 4)
}
@Test func ternIsThere() throws {
    let boat = try #require(find("Tern"))
    #expect(boat.pier == 1)             // never reached
}` }
      ]
    },
    {
      heading: 'Many values, one test',
      html: `
        <p>With <code>arguments</code>, the test runs once for each value. Each run is reported on its own.</p>`,
      examples: [
        { code: sw`
import Testing

func isLeap(_ y: Int) -> Bool { y % 4 == 0 && (y % 100 != 0 || y % 400 == 0) }

@Test("Leap years", arguments: [2024, 2000, 2028])
func leap(year: Int) { #expect(isLeap(year)) }

@Test(arguments: [(2023, false), (1900, false), (2400, true)])
func mixed(year: Int, expected: Bool) { #expect(isLeap(year) == expected) }` }
      ]
    },
    {
      heading: 'Errors, suites and traits',
      html: `
        <p>A type with tests in it is a <b>suite</b>. For each test, a new instance is made, so tests do not disturb each other. <code>init</code> prepares everything.</p>
        <p>More traits: <code>.tags(.slow)</code>, <code>.enabled(if: …)</code>, <code>.timeLimit(.minutes(1))</code>, <code>.bug("…")</code>, <code>.serialized</code>.</p>`,
      examples: [
        { code: sw`
import Testing

enum TillError: Error { case notEnough }
struct Till {
    var money = 0
    mutating func take(_ kr: Int) throws {
        guard kr <= money else { throw TillError.notEnough }
        money -= kr
    }
}
@Suite struct TillTests {
    var till = Till(money: 100)

    @Test mutating func taking() throws {
        try till.take(30)
        #expect(till.money == 70)
    }
    @Test func startsFull() {
        #expect(till.money == 100)
    }
    @Test mutating func tooMuch() {
        #expect(throws: TillError.notEnough) { try till.take(500) }
    }
    @Test(.disabled("the printer is broken")) func receipt() {}
}` }
      ]
    },
    {
      heading: 'What is a good test?',
      html: `
        <ul><li><b>Prepare, act, check</b>: three short parts.</li><li>One reason to fail. The name says what should happen.</li><li>Test the borders: 0, 1, empty, the largest value, just below and just above.</li><li>Test what a function *promises*, not how it does it. Then you can rebuild it.</li></ul>`,
      tip: 'A bug was reported? First write a test that shows it. Then repair it. It will never come back unnoticed. Older projects use <code>XCTest</code>: the ideas are the same.'
    }
  ],
  exercises: [
    {
      id: 'te-write',
      title: 'The first own tests',
      instructions: `<p>Write two tests with <code>#expect</code>: that <code>clean("  Ada ")</code> gives <code>"Ada"</code>, and that <code>clean("   ")</code> gives an empty text.</p>`,
      starter: sw`
import Testing

func clean(_ text: String) -> String {
    text.split(separator: " ").joined(separator: " ")
}`,
      hint: '@Test func removesSpaces() { #expect(clean("  Ada ") == "Ada") }',
      solution: sw`
import Testing

func clean(_ text: String) -> String {
    text.split(separator: " ").joined(separator: " ")
}

@Test func removesSpaces() {
    #expect(clean("  Ada ") == "Ada")
}
@Test func onlySpacesBecomeNothing() {
    #expect(clean("   ") == "")
}`,
      tests: sw`
test("two green tests") { expect(outputLines.last ?? "", "✔ Test run with 2 tests passed.") }
test("both cases") { uses(#"clean\("\s+Ada\s+"\)"#, "Test the name with spaces."); uses(#"clean\("\s+"\)"#, "Test the text that is only spaces.") }`
    },
    {
      id: 'te-fix',
      title: 'Make it green',
      instructions: `<p>The tests are right, the function is wrong. Repair the function.</p>`,
      starter: sw`
import Testing

func shipping(kr: Int) -> Int {
    kr > 500 ? 0 : 49
}

@Test(arguments: [(499, 49), (500, 0), (501, 0), (0, 0)])
func shippingCosts(kr: Int, expected: Int) {
    #expect(shipping(kr: kr) == expected)
}`,
      hint: 'Free from 500 on, and an empty order costs nothing.',
      solution: sw`
import Testing

func shipping(kr: Int) -> Int {
    kr >= 500 || kr == 0 ? 0 : 49
}

@Test(arguments: [(499, 49), (500, 0), (501, 0), (0, 0)])
func shippingCosts(kr: Int, expected: Int) {
    #expect(shipping(kr: kr) == expected)
}`,
      tests: sw`
test("all green") { expect(outputLines.last ?? "", "✔ Test run with 4 tests passed.") }
test("the function") { expect([shipping(kr: 0), shipping(kr: 1), shipping(kr: 500)], [0, 49, 0]) }`
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>#expect</code> and <code>#require</code>?', options: ['None', 'After a failed <code>#require</code> the test ends, after <code>#expect</code> it goes on', '<code>#require</code> is faster', '<code>#expect</code> throws'], answer: 1, explain: '<code>try #require(optional)</code> also unwraps.' },
    { q: 'What does <code>arguments:</code> do?', options: ['It passes options to the compiler', 'The test runs once for each value', 'It repeats failed tests', 'It sorts tests'], answer: 1, explain: 'Each run is reported separately.' },
    { q: 'Why does each test get a new instance of its suite?', options: ['To save memory', 'So that tests cannot disturb each other', 'Because structs require it', 'For the names'], answer: 1, explain: 'Tests run in parallel and in any order.' },
    { q: 'A user reports a bug. What do you do first?', options: ['Rewrite the module', 'Write a test that shows the bug', 'Delete the test', 'Switch off the warnings'], answer: 1, explain: 'Then you see when it is repaired, and that it stays so.' }
  ],
  project: {
    id: 'te-tdd',
    title: 'Project: tests first',
    instructions: `<p>Build a <code>struct Password</code> in small steps, tests first. <code>problems(_ text: String) -&gt; [String]</code> returns, in this order:</p>
      <ul><li><code>at least 8 characters</code></li><li><code>a digit is missing</code></li><li><code>a capital letter is missing</code></li><li><code>the same character three times in a row</code></li></ul>
      <p>An empty list means that everything is fine. Write <b>at least four tests</b> in a <code>@Suite</code>, one of them with <code>arguments:</code>, and make them all green.</p>`,
    starter: sw`
import Testing

struct Password {
    static func problems(_ text: String) -> [String] {
        []
    }
}
@Suite struct PasswordTests {
}`,
    hint: 'Three in a row: zip(text, zip(text.dropFirst(), text.dropFirst(2))).contains { $0 == $1.0 && $0 == $1.1 }',
    solution: sw`
import Testing

struct Password {
    static func problems(_ text: String) -> [String] {
        var all: [String] = []
        if text.count < 8 { all.append("at least 8 characters") }
        if !text.contains(where: \.isNumber) { all.append("a digit is missing") }
        if !text.contains(where: \.isUppercase) { all.append("a capital letter is missing") }
        let c = Array(text)
        if c.indices.dropFirst(2).contains(where: { c[$0] == c[$0 - 1] && c[$0] == c[$0 - 2] }) {
            all.append("the same character three times in a row")
        }
        return all
    }
}
@Suite struct PasswordTests {
    @Test(arguments: ["Harbour4", "aaBBcc112", "Ærlig2026"])
    func good(text: String) { #expect(Password.problems(text).isEmpty) }

    @Test func short() { #expect(Password.problems("Boat123") == ["at least 8 characters"]) }
    @Test func noDigit() { #expect(Password.problems("Harbourside") == ["a digit is missing"]) }
    @Test func threeInARow() { #expect(Password.problems("Harbour1112").last == "the same character three times in a row") }
}`,
    tests: sw`
test("your tests are green") { let last = outputLines.last ?? ""; expect(last.hasPrefix("✔ Test run with"), "Not all tests are green yet: \(last)"); let n = Int(last.split(separator: " ").compactMap { Int($0) }.first ?? 0); expect(n >= 4, "Write at least four tests.") }
test("a list of arguments") { uses(#"arguments:"#, "Use arguments: in one of the tests.") }
test("the rules") { expect(Password.problems(""), ["at least 8 characters", "a digit is missing", "a capital letter is missing"]); expect(Password.problems("Harbour4"), []); expect(Password.problems("Haaarbour4"), ["the same character three times in a row"]); expect(Password.problems("aabbaabb"), ["a digit is missing", "a capital letter is missing"]) }`
  }
});
