window.LESSONS.push({
  id: 'protocol-oriented',
  title: 'Protocol-Oriented Design',
  summary: 'Small abilities that you put together, instead of a family tree.',
  sections: [
    {
      heading: 'The trouble with family trees',
      html: `
        <p>A ferry is a vessel. A seaplane is a vessel and an aircraft. A bus ferry carries cars, a rowing boat does not. With classes there is only one parent, and sooner or later something does not fit into the tree.</p>
        <p>With protocols you describe <b>abilities</b> and put them together.</p>`,
      examples: [
        { code: sw`
protocol Floating { var draught: Double { get } }
protocol Flying { var altitude: Int { get } }
protocol Loading { var capacity: Int { get } }

struct Seaplane: Floating, Flying { let draught = 0.5; let altitude = 3000 }
struct CarFerry: Floating, Loading { let draught = 3.0; let capacity = 80 }
struct Truck: Loading { let capacity = 12 }

func canEnter(_ thing: some Floating, depth: Double) -> Bool { thing.draught < depth }
print(canEnter(Seaplane(), depth: 2), canEnter(CarFerry(), depth: 2))
let carriers: [any Loading] = [CarFerry(), Truck()]
print(carriers.reduce(0) { $0 + $1.capacity })` }
      ]
    },
    {
      heading: 'Shared code goes into extensions',
      html: `
        <p>What a parent class would give its children, an extension of the protocol gives to all. Conditions with <code>where Self:</code> combine abilities.</p>`,
      examples: [
        { code: sw`
protocol Floating { var draught: Double { get } }
protocol Loading { var capacity: Int { get } }
extension Loading where Self: Floating {
    func loadingReport() -> String { "\(capacity) cars, needs \(draught) m of water" }
}
struct CarFerry: Floating, Loading { let draught = 3.0; let capacity = 80 }
print(CarFerry().loadingReport())` }
      ]
    },
    {
      heading: 'Do not start with a protocol',
      html: `
        <p>Begin with one normal type. If a <b>second</b> type appears that is used in the same way, or you need a stand-in for tests, then take the common part out into a protocol. A protocol with only one type behind it is often just more to read.</p>`
    },
    {
      heading: 'Small or large?',
      html: `
        <p>A protocol with twelve methods is hard to follow and hard to replace in a test. Cut it by who uses it.</p>`,
      examples: [
        { code: sw`
protocol BookingReader { func booking(_ id: Int) -> String? }
protocol BookingWriter { mutating func save(_ text: String, id: Int) }

struct Memory: BookingReader, BookingWriter {
    private var all: [Int: String] = [:]
    init() {}
    func booking(_ id: Int) -> String? { all[id] }
    mutating func save(_ text: String, id: Int) { all[id] = text }
}
func show(_ id: Int, from reader: some BookingReader) -> String {   // cannot save anything
    reader.booking(id) ?? "not found"
}
var memory = Memory()
memory.save("Ada, 2 seats", id: 7)
print(show(7, from: memory), show(8, from: memory))` }
      ]
    },
    {
      heading: 'Classes still have their place',
      html: `
        <p>A shared state, <code>deinit</code>, or a framework that asks for a subclass: then use a class. But the family tree should stay flat, and most of what is shared belongs in protocols.</p>`,
      examples: [
        { code: sw`
protocol Counting: AnyObject { var count: Int { get set } }   // AnyObject: only for classes
extension Counting { func tick() { count += 1 } }
final class Turnstile: Counting { var count = 0 }
let gate = Turnstile()
gate.tick(); gate.tick()
print(gate.count)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'po-split',
      title: 'Two abilities',
      instructions: `<p>Split the protocol: <code>Printer</code> can only print, <code>Scanner</code> can only scan. <code>Office</code> can do both. <code>Simple</code> can only print, and should no longer have to pretend.</p>`,
      starter: sw`
protocol Machine {
    func printPage() -> String
    func scan() -> String
}
struct Office: Machine {
    func printPage() -> String { "page" }
    func scan() -> String { "image" }
}
struct Simple: Machine {
    func printPage() -> String { "page" }
    func scan() -> String { fatalError("cannot scan") }
}`,
      hint: 'protocol Printer { … }, protocol Scanner { … }, struct Office: Printer, Scanner',
      solution: sw`
protocol Printer { func printPage() -> String }
protocol Scanner { func scan() -> String }

struct Office: Printer, Scanner {
    func printPage() -> String { "page" }
    func scan() -> String { "image" }
}
struct Simple: Printer {
    func printPage() -> String { "page" }
}`,
      tests: sw`
test("abilities") { let printers: [any Printer] = [Office(), Simple()]; let scanners: [any Scanner] = [Office()]; expect(printers.map { $0.printPage() }, ["page", "page"]); expect(scanners.map { $0.scan() }, ["image"]) }
test("no pretending") { avoids("fatalError", "Simple does not scan at all.") }`
    },
    {
      id: 'po-where',
      title: 'Both together',
      instructions: `<p>Things that are <code>Named</code> <b>and</b> <code>Priced</code> get a method <code>tag()</code>: <code>Tea: 25 kr</code>. Write one extension, not a method in each type.</p>`,
      starter: sw`
protocol Named { var name: String { get } }
protocol Priced { var price: Int { get } }
struct Drink: Named, Priced { let name: String; let price: Int }
struct Book: Named, Priced { let name: String; let price: Int }`,
      hint: 'extension Named where Self: Priced',
      solution: sw`
protocol Named { var name: String { get } }
protocol Priced { var price: Int { get } }
struct Drink: Named, Priced { let name: String; let price: Int }
struct Book: Named, Priced { let name: String; let price: Int }

extension Named where Self: Priced {
    func tag() -> String { "\(name): \(price) kr" }
}`,
      tests: sw`
test("both types") { expect(Drink(name: "Tea", price: 25).tag(), "Tea: 25 kr"); expect(Book(name: "Atlas", price: 300).tag(), "Atlas: 300 kr") }`
    }
  ],
  quiz: [
    { q: 'What is the main problem of deep class trees?', options: ['They need many files', 'A type has only one parent, and real things have several abilities', 'Classes are slow', 'They cannot be printed'], answer: 1, explain: 'With protocols, abilities are put together freely.' },
    { q: 'When is a new protocol worth it?', options: ['For every type', 'When a second type is used the same way, or a test needs a stand-in', 'Never', 'Only for classes'], answer: 1, explain: 'Start with a concrete type.' },
    { q: 'What does <code>where Self: Floating</code> do in an extension of <code>Loading</code>?', options: ['It makes all loading things float', 'The method exists only for types that have both abilities', 'It checks at run time', 'Nothing'], answer: 1, explain: 'Abilities can be combined that way.' },
    { q: 'What does <code>protocol P: AnyObject</code> mean?', options: ['Any type may follow it', 'Only classes may follow it', 'It is optional', 'It has no methods'], answer: 1, explain: 'This is needed for <code>weak</code> references, for example (Chapter 11).' }
  ],
  project: {
    id: 'po-alarm',
    title: 'Project: the harbour alarm',
    instructions: `<p>Put a system together from small parts, all of which can be replaced in a test:</p>
      <ul><li>protocol <code>Sensor</code> with <code>name</code> and <code>read() -&gt; Int</code></li><li>protocol <code>Rule</code> with <code>check(_ value: Int) -&gt; String?</code> (a text when something is wrong)</li><li>structs <code>Above(_ limit:)</code> and <code>Below(_ limit:)</code>: <code>40 is above 30</code>, <code>2 is below 5</code></li><li>struct <code>AnyOf(_ rules: [any Rule])</code>, itself a <code>Rule</code>: gives the first text</li><li>struct <code>Alarm</code> with a sensor and a rule: <code>status()</code> gives <code>engine: ok</code> or <code>engine: 40 is above 30</code></li></ul>`,
    starter: sw`
protocol Sensor { var name: String { get }; func read() -> Int }`,
    hint: 'AnyOf: for rule in rules { if let text = rule.check(value) { return text } } return nil',
    solution: sw`
protocol Sensor { var name: String { get }; func read() -> Int }
protocol Rule { func check(_ value: Int) -> String? }

struct Above: Rule {
    let limit: Int
    init(_ limit: Int) { self.limit = limit }
    func check(_ value: Int) -> String? { value > limit ? "\(value) is above \(limit)" : nil }
}
struct Below: Rule {
    let limit: Int
    init(_ limit: Int) { self.limit = limit }
    func check(_ value: Int) -> String? { value < limit ? "\(value) is below \(limit)" : nil }
}
struct AnyOf: Rule {
    let rules: [any Rule]
    init(_ rules: [any Rule]) { self.rules = rules }
    func check(_ value: Int) -> String? {
        for rule in rules {
            if let text = rule.check(value) { return text }
        }
        return nil
    }
}
struct Alarm {
    let sensor: any Sensor
    let rule: any Rule
    func status() -> String { "\(sensor.name): \(rule.check(sensor.read()) ?? "ok")" }
}`,
    tests: sw`
struct Fixed: Sensor { let name = "engine"; let value: Int; func read() -> Int { value } }
let range = AnyOf([Above(30), Below(5)])
test("rules") { expect(Above(30).check(30) == nil, "30 is not above 30."); expect(Below(5).check(2), "2 is below 5"); expect(range.check(40), "40 is above 30"); expect(range.check(10) == nil, "10 is fine.") }
test("the alarm") { expect(Alarm(sensor: Fixed(value: 40), rule: range).status(), "engine: 40 is above 30"); expect(Alarm(sensor: Fixed(value: 20), rule: range).status(), "engine: ok") }
test("nested") { expect(AnyOf([range, Above(20)]).check(25), "25 is above 20") }`
  }
});
