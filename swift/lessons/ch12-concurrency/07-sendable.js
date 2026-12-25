window.LESSONS.push({
  id: 'sendable',
  title: 'Sendable and Data Races',
  summary: 'What may travel from one task to another.',
  sections: [
    {
      heading: 'A passport for values',
      html: `
        <p>If a value goes from one task to another, both could use it at the same time. That is safe for some types. They have a passport: <code>Sendable</code>.</p>
        <ul><li>Structs and enums, if everything in them is <code>Sendable</code>. Inside your module, Swift sees that by itself.</li><li>Actors, always. Main actor classes too.</li><li><code>final</code> classes that have only <code>let</code> properties of <code>Sendable</code> types.</li><li><b>Not</b>: ordinary classes with a <code>var</code>.</li></ul>`,
      examples: [
        { code: sw`
struct Position: Sendable { var x = 0, y = 0 }
final class Settings: Sendable { let port = "Bergen" }

let settings = Settings()
let job = Task.detached { "\(Position(x: 3)) \(settings.port)" }
print(await job.value)` },
        { caption: 'An ordinary class has no passport:', expectError: true, code: sw`
class Boat { var name = "Heron" }
struct Trip: Sendable { let boat: Boat }
print(Trip(boat: Boat()))` }
      ]
    },
    {
      heading: 'Data races are errors in Swift 6',
      html: `
        <p>In the Swift 6 language mode, the compiler does not let a program through that <b>could</b> have a data race. In Swift 5 mode, there was at most a warning, and the bug showed up once a month on somebody's phone.</p>`,
      examples: [
        { expectError: true, code: sw`
func countTwice() async -> Int {
    var count = 0
    let a = Task.detached { count += 1 }
    let b = Task.detached { count += 1 }
    await a.value; await b.value
    return count
}
print(await countTwice())` }
      ]
    },
    {
      heading: 'Giving away for good',
      html: `
        <p>Must everything be <code>Sendable</code>? No. If you hand an object over and never touch it again, nothing can go wrong. The compiler follows that by itself. In a signature, <code>sending</code> says it: "you will not get this back".</p>`,
      examples: [
        { code: sw`
final class Letter { var text = ""; init(_ t: String) { text = t } }
actor PostOffice {
    private var letters: [Letter] = []
    func send(_ letter: sending Letter) { letters.append(letter) }
    var count: Int { letters.count }
}
let office = PostOffice()
let letter = Letter("Hello")
letter.text += "!"
await office.send(letter)        // from here on, it belongs to the office
print(await office.count)` },
        { caption: 'Used again after handing it over:', expectError: true, code: sw`
final class Letter { var text = "" }
actor PostOffice { func send(_ letter: sending Letter) {} }
func post(_ office: PostOffice) async {
    let letter = Letter()
    await office.send(letter)
    letter.text = "changed"
}
await post(PostOffice())` }
      ]
    },
    {
      heading: 'The ways out',
      html: `
        <ol><li>Send a copy: a struct, or a capture list <code>[count]</code>.</li><li>Return the result instead of changing something outside.</li><li>Put the data into an actor, or on the main actor.</li><li>For small things and quick access: <code>Mutex</code> from <code>Synchronization</code>.</li></ol>`,
      examples: [
        { code: sw`
import Synchronization

final class Counter: Sendable {
    private let value = Mutex(0)
    func add(_ n: Int) { value.withLock { $0 += n } }
    var total: Int { value.withLock { $0 } }
}
let counter = Counter()
await withTaskGroup(of: Void.self) { group in
    for n in 1...100 { group.addTask { counter.add(n) } }
}
print(counter.total)` }
      ],
      tip: '<code>@unchecked Sendable</code> switches the check off for a type. It is a promise by you, and nobody controls it any more. Look for one of the four ways first.'
    }
  ],
  exercises: [
    {
      id: 'sn-result',
      title: 'Return instead of change',
      instructions: `<p>The compiler refuses this. Repair it without an actor and without a lock: the tasks return their values.</p>`,
      starter: sw`
func sumOfSquares(_ n: Int) async -> Int {
    var sum = 0
    await withTaskGroup(of: Void.self) { group in
        for i in 1...n { group.addTask { sum += i * i } }
    }
    return sum
}`,
      hint: 'withTaskGroup(of: Int.self), addTask { i * i }, and add up in the for await loop',
      solution: sw`
func sumOfSquares(_ n: Int) async -> Int {
    await withTaskGroup(of: Int.self) { group in
        for i in 1...n { group.addTask { i * i } }
        var sum = 0
        for await square in group { sum += square }
        return sum
    }
}`,
      tests: sw`
test("the sum") { expect(await sumOfSquares(4), 30) }`
    },
    {
      id: 'sn-class',
      title: 'A class with a passport',
      instructions: `<p><code>Flag</code> should be <code>Sendable</code>, without <code>@unchecked</code> and without a <code>Mutex</code>. It never changes after it has been made.</p>`,
      starter: sw`
class Flag {
    var name: String
    var colours: [String]
    init(name: String, colours: [String]) { self.name = name; self.colours = colours }
}
func check(_ flag: Flag) async -> Int { await Task.detached { flag.colours.count }.value }`,
      hint: 'final, let, Sendable',
      solution: sw`
final class Flag: Sendable {
    let name: String
    let colours: [String]
    init(name: String, colours: [String]) { self.name = name; self.colours = colours }
}
func check(_ flag: Flag) async -> Int { await Task.detached { flag.colours.count }.value }`,
      tests: sw`
test("it travels") { expect(await check(Flag(name: "alfa", colours: ["white", "blue"])), 2) }
test("without tricks") { avoids("unchecked", "No @unchecked."); avoids("Mutex", "No Mutex is needed.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>Sendable</code> say?', options: ['The type can be sent by mail', 'Values of this type may safely go from one task to another', 'The type is fast', 'The type is private'], answer: 1, explain: 'For structs, Swift usually works it out by itself.' },
    { q: 'Which type is <b>not</b> <code>Sendable</code>?', options: ['<code>Int</code>', 'An actor', 'A class with a <code>var</code>', 'An array of texts'], answer: 2, explain: 'Two tasks could change the same object.' },
    { q: 'What does Swift 6 do about a possible data race?', options: ['It prints a warning at run time', 'It does not compile the program', 'It repairs it', 'Nothing'], answer: 1, explain: 'The mistake that used to appear once a month appears immediately.' },
    { q: 'What does <code>sending</code> in a parameter mean?', options: ['The value is copied', 'The caller gives the object away and may not use it any more', 'The value goes into the network', 'The function is async'], answer: 1, explain: 'Then an object without <code>Sendable</code> can travel too.' }
  ],
  project: {
    id: 'sn-stats',
    title: 'Project: counting from everywhere',
    instructions: `<p>Many tasks report measurements. Write a <code>final class Stats: Sendable</code> with a <code>Mutex</code> that can be used <b>without</b> <code>await</code>:</p>
      <ul><li><code>record(_ station: String, _ value: Int)</code></li><li><code>average(_ station: String) -&gt; Double?</code></li><li><code>highest: (station: String, value: Int)?</code>: the highest value of all; if equal, the first one that was reported</li><li><code>reset() -&gt; Int</code>: empties everything and gives the number of recorded values, in <b>one</b> step</li></ul>`,
    starter: sw`
import Synchronization

final class Stats: Sendable {
}`,
    hint: 'A private struct State with the dictionary, the highest value and the count. private let state = Mutex(State()). All work happens inside withLock.',
    solution: sw`
import Synchronization

final class Stats: Sendable {
    private struct State {
        var values: [String: [Int]] = [:]
        var highest: (station: String, value: Int)?
        var count = 0
    }
    private let state = Mutex(State())
    init() {}

    func record(_ station: String, _ value: Int) {
        state.withLock { s in
            s.values[station, default: []].append(value)
            s.count += 1
            if value > s.highest?.value ?? Int.min { s.highest = (station, value) }
        }
    }
    func average(_ station: String) -> Double? {
        state.withLock { s in
            guard let list = s.values[station] else { return nil }
            return Double(list.reduce(0, +)) / Double(list.count)
        }
    }
    var highest: (station: String, value: Int)? { state.withLock { $0.highest } }
    func reset() -> Int {
        state.withLock { s in
            defer { s = State() }
            return s.count
        }
    }
}`,
    tests: sw`
test("average and highest") { let s = Stats(); s.record("Oslo", 3); s.record("Oslo", 6); s.record("Voss", 6); expect(s.average("Oslo"), 4.5); expect(s.average("x") == nil, "x never reported."); expect(s.highest?.station, "Oslo"); expect(s.highest?.value, 6) }
test("from many tasks") { let s = Stats(); await withTaskGroup(of: Void.self) { g in for i in 1...200 { g.addTask { s.record("a", i) } } }; expect(s.average("a"), 100.5); expect(s.reset(), 200); expect(s.reset(), 0); expect(s.highest == nil, "After reset there is no highest value.") }`
  }
});
