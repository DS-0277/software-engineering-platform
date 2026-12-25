window.LESSONS.push({
  id: 'throwing',
  title: 'throw, try and catch',
  summary: 'A flare goes up, and somebody further up sees it.',
  sections: [
    {
      heading: 'Something went wrong',
      html: `
        <p>Some things can fail without anybody having made a mistake: a file is missing, a code is wrong. A function then <b>throws</b> an error, like a distress flare. It stops at this point, and the flare rises through all the callers until somebody <b>catches</b> it.</p>
        <p>An error is any type that follows <code>Error</code>. Usually it is an enum.</p>`,
      examples: [
        { code: sw`
enum DockError: Error {
    case full
    case tooLong(by: Int)
}
func dock(length: Int, free: Int) throws -> String {
    guard free > 0 else { throw DockError.full }
    guard length <= 20 else { throw DockError.tooLong(by: length - 20) }
    return "pier \(free)"
}
do {
    print(try dock(length: 12, free: 3))
    print(try dock(length: 25, free: 3))
    print("this line is never reached")
} catch {
    print("failed:", error)
}` }
      ]
    },
    {
      heading: 'Three words',
      html: `
        <ul><li><code>throws</code> in the signature: this may fail.</li><li><code>try</code> at the call: I know that. You can see every place where the flow may leave.</li><li><code>do { } catch { }</code>: here somebody takes care of it. Inside <code>catch</code>, the error is called <code>error</code>.</li></ul>`,
      examples: [
        { expectError: true, code: sw`
func risky() throws -> Int { 4 }
let n = risky()
print(n)` }
      ]
    },
    {
      heading: 'Sorting errors out',
      html: `
        <p>Several <code>catch</code> blocks work like a <code>switch</code>: the first that matches runs. The last one, without a pattern, takes the rest.</p>`,
      examples: [
        { code: sw`
enum DockError: Error { case full, tooLong(by: Int), closed(until: Int) }
func dock(_ n: Int) throws { throw [DockError.full, .tooLong(by: 5), .closed(until: 6)][n] }

for n in 0...2 {
    do {
        try dock(n)
    } catch DockError.full {
        print("wait outside")
    } catch DockError.tooLong(let by) where by < 10 {
        print("\(by) metres too long, try the big pier")
    } catch {
        print("other problem: \(error)")
    }
}` }
      ]
    },
    {
      heading: 'Passing it on',
      html: `
        <p>If a function that throws itself calls another one, it writes <code>try</code> and does not need a <code>do</code>. The flare rises on. <code>defer</code> runs on the way out, as always.</p>`,
      examples: [
        { code: sw`
struct Failure: Error {}
func engine() throws { throw Failure() }
func start() throws {
    print("key in")
    defer { print("key out") }
    try engine()
    print("running")
}
do { try start() } catch { print("no engine today") }` }
      ]
    },
    {
      heading: 'Errors for people',
      html: `
        <p><code>print(error)</code> shows something for you. For users, give the error a text of its own. With Foundation, that is <code>LocalizedError</code>.</p>`,
      examples: [
        { code: sw`
import Foundation
enum DockError: LocalizedError {
    case full
    var errorDescription: String? { "All piers are taken. Please wait outside." }
}
do { throw DockError.full } catch { print(error.localizedDescription) }` }
      ]
    }
  ],
  exercises: [
    {
      id: 'th-check',
      title: 'The age limit',
      instructions: `<p><code>checkAge</code> throws <code>AgeError.tooYoung(missing:)</code> when someone is under 16, with the number of years that are missing. Otherwise it does nothing.</p>`,
      starter: sw`
enum AgeError: Error { case tooYoung(missing: Int) }

func checkAge(_ age: Int) {
}`,
      hint: 'throws in the signature, then: if age < 16 { throw … }',
      solution: sw`
enum AgeError: Error { case tooYoung(missing: Int) }

func checkAge(_ age: Int) throws {
    if age < 16 {
        throw AgeError.tooYoung(missing: 16 - age)
    }
}`,
      tests: sw`
test("old enough") { do { try checkAge(16) } catch { expect(false, "16 is old enough.") } }
test("too young") { do { try checkAge(14); expect(false, "14 should throw.") } catch AgeError.tooYoung(let m) { expect(m, 2) } catch { expect(false, "It should be a tooYoung error.") } }`
    },
    {
      id: 'th-catch',
      title: 'Catch it',
      instructions: `<p><code>report</code> should never throw. It gives <code>ok</code>, <code>empty tank</code> for <code>FuelError.empty</code>, and <code>only 5 left</code> for <code>.low(5)</code>.</p>`,
      starter: sw`
enum FuelError: Error { case empty, low(Int) }
func check(_ litres: Int) throws {
    if litres == 0 { throw FuelError.empty }
    if litres < 10 { throw FuelError.low(litres) }
}
func report(_ litres: Int) -> String {
    return ""
}
print(report(5))`,
      hint: 'do { try check(litres); return "ok" } catch FuelError.empty { … } catch FuelError.low(let n) { … } catch { … }',
      solution: sw`
enum FuelError: Error { case empty, low(Int) }
func check(_ litres: Int) throws {
    if litres == 0 { throw FuelError.empty }
    if litres < 10 { throw FuelError.low(litres) }
}
func report(_ litres: Int) -> String {
    do {
        try check(litres)
        return "ok"
    } catch FuelError.empty {
        return "empty tank"
    } catch FuelError.low(let n) {
        return "only \(n) left"
    } catch {
        return "\(error)"
    }
}
print(report(5))`,
      tests: sw`
test("all three") { expect([report(0), report(5), report(50)], ["empty tank", "only 5 left", "ok"]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>try</code> do?', options: ['It catches errors', 'It marks a call that may throw', 'It repeats the call', 'It makes it faster'], answer: 1, explain: 'Every place where the flow may leave can be seen.' },
    { q: 'What happens to the lines after the <code>throw</code>?', options: ['They run as usual', 'They are skipped, except <code>defer</code>', 'They run at the end', 'They are errors'], answer: 1, explain: 'The function is left at once.' },
    { q: 'What can be thrown?', options: ['Only texts', 'Any type that follows <code>Error</code>', 'Only enums', 'Only classes'], answer: 1, explain: 'Enums fit best, because they list the cases.' },
    { q: 'What is the last <code>catch</code> without a pattern for?', options: ['It runs always', 'It takes every error that nobody else took', 'It is required and stays empty', 'It catches crashes'], answer: 1, explain: 'A crash, such as a wrong index, cannot be caught at all.' }
  ],
  project: {
    id: 'th-login',
    title: 'Project: the harbour office',
    instructions: `<p>A form becomes a booking. Write an enum <code>FormError</code> with the cases <code>missing(field: String)</code>, <code>notANumber(String)</code> and <code>outOfRange(String, ClosedRange&lt;Int&gt;)</code>, and:</p>
      <ul><li><code>number(_ form: [String: String], _ field: String, in range: ClosedRange&lt;Int&gt;) throws -&gt; Int</code></li><li><code>booking(_ form: [String: String]) throws -&gt; String</code>: needs <code>name</code> (not empty), <code>seats</code> (1 to 9) and <code>day</code> (1 to 31), and gives <code>Ada: 2 seats on day 14</code></li><li><code>answer(_ form:) -&gt; String</code>: never throws; gives the booking, or <code>please fill in name</code>, <code>"x" is not a number</code>, <code>seats must be 1 to 9</code></li></ul>`,
    starter: sw`
enum FormError: Error {
    case missing(field: String)
}`,
    hint: 'guard let text = form[field], !text.isEmpty else { throw FormError.missing(field: field) }',
    solution: sw`
enum FormError: Error {
    case missing(field: String)
    case notANumber(String)
    case outOfRange(String, ClosedRange<Int>)
}
func text(_ form: [String: String], _ field: String) throws -> String {
    guard let text = form[field], !text.isEmpty else { throw FormError.missing(field: field) }
    return text
}
func number(_ form: [String: String], _ field: String, in range: ClosedRange<Int>) throws -> Int {
    let raw = try text(form, field)
    guard let n = Int(raw) else { throw FormError.notANumber(raw) }
    guard range.contains(n) else { throw FormError.outOfRange(field, range) }
    return n
}
func booking(_ form: [String: String]) throws -> String {
    let name = try text(form, "name")
    let seats = try number(form, "seats", in: 1...9)
    let day = try number(form, "day", in: 1...31)
    return "\(name): \(seats) seats on day \(day)"
}
func answer(_ form: [String: String]) -> String {
    do {
        return try booking(form)
    } catch FormError.missing(let field) {
        return "please fill in \(field)"
    } catch FormError.notANumber(let raw) {
        return "\"\(raw)\" is not a number"
    } catch FormError.outOfRange(let field, let range) {
        return "\(field) must be \(range.lowerBound) to \(range.upperBound)"
    } catch {
        return "something went wrong"
    }
}`,
    tests: sw`
test("a good form") { expect(answer(["name": "Ada", "seats": "2", "day": "14"]), "Ada: 2 seats on day 14") }
test("bad forms") {
    expect(answer(["seats": "2", "day": "14"]), "please fill in name")
    expect(answer(["name": "Ada", "seats": "x", "day": "14"]), "\"x\" is not a number")
    expect(answer(["name": "Ada", "seats": "10", "day": "14"]), "seats must be 1 to 9")
    expect(answer(["name": "Ada", "seats": "2"]), "please fill in day")
}
test("booking throws") { do { _ = try booking([:]); expect(false, "An empty form should throw.") } catch FormError.missing(let f) { expect(f, "name") } catch { expect(false, "It should be missing(field:).") } }`
  }
});
