window.LESSONS.push({
  id: 'style',
  title: 'Style, Documentation and Moving to Swift 6',
  summary: 'Code that others like to read, and old projects that become safe step by step.',
  sections: [
    {
      heading: 'Names',
      html: `
        <p>The official *API Design Guidelines* fit in a few sentences:</p>
        <ul><li>Clear at the place where it is <b>used</b> matters more than short: <code>boats.remove(at: 3)</code>, not <code>boats.remove(3)</code>.</li><li>Calls read like a sentence: <code>fleet.insert(heron, at: 0)</code>.</li><li>What changes something is called like an order: <code>sort()</code>, <code>append(_:)</code>. What gives something new back is named like a thing: <code>sorted()</code>, <code>appending(_:)</code>.</li><li><code>Bool</code> reads like a statement: <code>isEmpty</code>, <code>hasSail</code>, <code>canDepart</code>.</li><li>Types and protocols begin with a capital letter, all else with a small one. No <code>k</code>, no <code>m_</code>, no <code>get</code>.</li></ul>`,
      examples: [
        { code: sw`
struct Fleet {
    private var names: [String] = []
    var isEmpty: Bool { names.isEmpty }
    mutating func add(_ name: String) { names.append(name) }            // changes
    func adding(_ name: String) -> Fleet { var f = self; f.add(name); return f }   // gives something new
    func names(startingWith letter: Character) -> [String] { names.filter { $0.first == letter } }
}
let fleet = Fleet().adding("Tern").adding("Teal")
print(fleet.isEmpty, fleet.names(startingWith: "T"))` }
      ]
    },
    {
      heading: 'Documentation with DocC',
      html: `
        <p>Three slashes make a description that Xcode shows with ⌥-click. DocC turns it into a whole website.</p>
        <p>Write *why*, not *what*: <code>i += 1 // add one to i</code> helps nobody.</p>`,
      examples: [
        { code: sw`
/// Works out the price for a crossing.
///
/// Children under 16 pay half.
/// - Parameters:
///   - age: The age in years.
///   - seats: How many seats, at least 1.
/// - Returns: The price in kroner.
/// - Throws: \`\`PriceError/noSeats\`\` if \`seats\` is 0.
func price(age: Int, seats: Int) throws(PriceError) -> Int {
    guard seats > 0 else { throw .noSeats }
    return (age < 16 ? 30 : 60) * seats
}
enum PriceError: Error { case noSeats }
print(try price(age: 40, seats: 2))` }
      ]
    },
    {
      heading: 'swift format',
      html: `
        <p>The formatter comes with Swift. Then nobody argues about spaces any more.</p>
        <p><b>SwiftLint</b> (another project) checks many more rules, such as functions that are too long.</p>`,
      examples: [
        { caption: 'In the terminal', noRun: true, lang: 'text', code: sw`
$ swift format --in-place --recursive Sources Tests
$ swift format lint --recursive Sources        only report` }
      ]
    },
    {
      heading: 'Moving to Swift 6, step by step',
      html: `
        <p>In the Swift 6 language mode, possible data races are errors. For an old project, that is a lot at once. So:</p>
        <ol><li>First build with the new compiler in <b>Swift 5 mode</b>. Everything still works.</li><li>Switch on complete checking as <b>warnings</b>, one target after another: <code>.enableUpcomingFeature("StrictConcurrency")</code>, or *Strict Concurrency Checking: Complete* in Xcode.</li><li>Begin with modules that nobody else depends on. Work through the warnings.</li><li>Then set the target to language mode 6.</li><li>For foreign code that is not ready: <code>@preconcurrency import</code>.</li></ol>`,
      examples: [
        { caption: 'Package.swift', noRun: true, code: sw`
.target(name: "Old", swiftSettings: [.swiftLanguageMode(.v5)]),
.target(name: "New", swiftSettings: [
    .swiftLanguageMode(.v6),
    .defaultIsolation(MainActor.self),        // for app targets: everything on the main actor first
]),` }
      ]
    },
    {
      heading: 'What you do with the warnings',
      html: `
        <ul><li>Global <code>var</code>? Make it <code>let</code>, or put it on an actor.</li><li>A class travels between tasks? Often it can be a struct.</li><li>"Not Sendable"? Send only what is needed: the number instead of the whole object.</li><li><code>@unchecked Sendable</code> and <code>nonisolated(unsafe)</code> are promises that nobody checks. Use them only with a lock and a comment.</li></ul>`,
      tip: 'You know the language now. What is next? The <a href="../frameworks-libraries-tools/index.html#/lesson/swiftuiviews">SwiftUI and Xcode chapter</a> shows how to build screens for iPhone, iPad and Mac with it.'
    }
  ],
  exercises: [
    {
      id: 'st-names',
      title: 'Better names',
      instructions: `<p>The code works, but the names are bad. Rename: <code>getCnt()</code> to a property <code>count</code>, <code>chk</code> to a property <code>isFull</code>, and <code>ins(s:)</code> to <code>add(_:)</code>.</p>`,
      starter: sw`
struct Ferry {
    private var g: [String] = []
    func getCnt() -> Int { g.count }
    func chk() -> Bool { g.count >= 2 }
    mutating func ins(s: String) { g.append(s) }
}`,
      hint: 'var count: Int { guests.count }',
      solution: sw`
struct Ferry {
    private var guests: [String] = []
    var count: Int { guests.count }
    var isFull: Bool { guests.count >= 2 }
    mutating func add(_ name: String) { guests.append(name) }
}`,
      tests: sw`
test("the new names") { var f = Ferry(); f.add("Ada"); expect(f.count, 1); expect(f.isFull, false); f.add("Bo"); expect(f.isFull, true) }`
    },
    {
      id: 'st-swift6',
      title: 'Ready for Swift 6',
      instructions: `<p>This code comes from an old project and does not compile in Swift 6 mode. Change <code>counter</code> into an actor <code>Counter</code>, and make <code>count</code> use it. Three tasks should give 3.</p>`,
      starter: sw`
var counter = 0

nonisolated func count() async {
    counter += 1
}
await count()
await count()
await count()
print(counter)`,
      hint: 'actor Counter { private(set) var value = 0; func add() { value += 1 } }, let counter = Counter(), and pass it to count.',
      solution: sw`
actor Counter {
    private(set) var value = 0
    func add() { value += 1 }
}
nonisolated func count(_ counter: Counter) async {
    await counter.add()
}
let counter = Counter()
await count(counter)
await count(counter)
await count(counter)
print(await counter.value)`,
      tests: sw`
test("three") { expect(output, "3") }
test("an actor") { uses(#"actor\s+Counter"#, "Counter should be an actor."); avoids(#"nonisolated\(unsafe\)|@unchecked"#, "No unchecked promises.") }`
    }
  ],
  quiz: [
    { q: '<code>sort()</code> or <code>sorted()</code>: which one changes the array itself?', options: ['<code>sort()</code>', '<code>sorted()</code>', 'Both', 'Neither'], answer: 0, explain: 'The order changes something, the thing is something new.' },
    { q: 'What should a comment say?', options: ['What the line does', 'Why it is like that', 'Who wrote it', 'The date'], answer: 1, explain: 'The *what* already stands in the code.' },
    { q: 'How do you move an old project to Swift 6?', options: ['Switch on language mode 6 and repair everything in a weekend', 'First checks as warnings, one target after another', 'Rewrite it', 'Mark everything <code>@unchecked Sendable</code>'], answer: 1, explain: 'So the project works at every point.' },
    { q: 'When is <code>@unchecked Sendable</code> all right?', options: ['Always when a warning appears', 'When you protect the type yourself, for example with a lock, and say so in a comment', 'Never', 'For structs'], answer: 1, explain: 'It is a promise that nobody checks.' }
  ],
  project: {
    id: 'st-review',
    title: 'Project: tidy up',
    instructions: `<p>A colleague left this behind. It works, but nobody wants to touch it. Rebuild it as <code>struct TicketMachine</code>, without changing what comes out:</p>
      <ul><li><code>struct Guest</code> with <code>name</code> and <code>age</code></li><li><code>price(for guest: Guest) -&gt; Int</code>: under 6 free, under 16 and from 67 on half of 60, otherwise 60</li><li><code>total(for guests: [Guest]) -&gt; Int</code>: from 5 guests on, 10 percent off, rounded down</li><li><code>receipt(for guests: [Guest]) -&gt; String</code>: as the old function <code>f</code> prints it, but returned instead of printed</li><li>a <code>///</code> comment above every method, no <code>!</code>, no <code>var</code> at the top level, and no number other than 0 without a name (use constants)</li></ul>`,
    starter: sw`
var x: [Any] = []
func f(_ a: [(String, Int)]) {
    x = []
    var t = 0
    for i in 0..<a.count {
        var p: Int! = nil
        if a[i].1 < 6 { p = 0 } else { if a[i].1 < 16 || a[i].1 >= 67 { p = 30 } else { p = 60 } }
        t = t + p!
        print(a[i].0 + ": " + String(p!))
    }
    if a.count >= 5 { t = t * 90 / 100 }
    print("total: " + String(t))
}`,
    hint: 'private static let fullPrice = 60, childAge = 16 … Lines: guests.map { "\\($0.name): \\(price(for: $0))" } + ["total: …"]',
    solution: sw`
struct Guest {
    let name: String
    let age: Int
}
struct TicketMachine {
    private static let fullPrice = 60, reducedPrice = 30
    private static let schoolAge = 6, adultAge = 16, seniorAge = 67
    private static let groupSize = 5, groupPercent = 90, percent = 100

    /// The price for one guest: small children travel free, children and seniors pay half.
    func price(for guest: Guest) -> Int {
        switch guest.age {
        case ..<Self.schoolAge: 0
        case ..<Self.adultAge, Self.seniorAge...: Self.reducedPrice
        default: Self.fullPrice
        }
    }
    /// The price for all guests together, with the discount for groups.
    func total(for guests: [Guest]) -> Int {
        let sum = guests.map(price(for:)).reduce(0, +)
        return guests.count >= Self.groupSize ? sum * Self.groupPercent / Self.percent : sum
    }
    /// One line for each guest, and the total at the end.
    func receipt(for guests: [Guest]) -> String {
        let lines = guests.map { "\($0.name): \(price(for: $0))" }
        return (lines + ["total: \(total(for: guests))"]).joined(separator: "\n")
    }
}`,
    tests: sw`
let m = TicketMachine()
let family = [Guest(name: "Ada", age: 40), Guest(name: "Bo", age: 5), Guest(name: "Cleo", age: 15)]
test("prices") { expect([5, 6, 15, 16, 66, 67].map { m.price(for: Guest(name: "x", age: $0)) }, [0, 30, 30, 60, 60, 30]) }
test("total") { expect(m.total(for: family), 90); expect(m.total(for: family + family), 162); expect(m.total(for: []), 0) }
test("receipt") { expect(m.receipt(for: family), "Ada: 60\nBo: 0\nCleo: 30\ntotal: 90") }
test("tidy") { uses(#"(///[\s\S]*){3}"#, "Write a comment with /// above every method."); avoids(#"\bAny\b|!\s*="#, "No Any and no Int! any more."); avoids(#"(^|\n)var "#, "No global variables.") }`
  }
});
