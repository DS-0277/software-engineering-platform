window.LESSONS.push({
  id: 'default-implementations',
  title: 'Default Implementations',
  summary: 'A protocol that brings some of the work along, and which version runs.',
  sections: [
    {
      heading: 'Work once, for all',
      html: `
        <p>A protocol can only ask. An <b>extension</b> of the protocol can also give. All types that follow it get the method for free, and may replace it.</p>`,
      examples: [
        { code: sw`
protocol Vessel {
    var name: String { get }
    func signal() -> String
}
extension Vessel {
    func signal() -> String { "one long blast" }              // default
    func greet() -> String { "\(name): \(signal())" }         // built on the rest
}
struct Ferry: Vessel { let name = "Heron" }
struct Tug: Vessel {
    let name = "Tern"
    func signal() -> String { "two short ones" }              // its own
}
print(Ferry().greet(), Tug().greet(), separator: "\n")` }
      ]
    },
    {
      heading: 'Which one runs?',
      html: `
        <p>Look closely: is the method in the <b>list</b> of the protocol, or only in the extension?</p>
        <ul><li>In the list: the type's own version always wins, even if you only know "some vessel".</li><li>Only in the extension: the version is chosen by the type that is <b>written in the code</b>. The type's own version can be overlooked.</li></ul>
        <p>Rule: if types should be able to replace it, put it in the list of the protocol.</p>`,
      examples: [
        { code: sw`
protocol Vessel { func signal() -> String }
extension Vessel {
    func signal() -> String { "default signal" }
    func wave() -> String { "default wave" }        // not in the list
}
struct Tug: Vessel {
    func signal() -> String { "tug signal" }
    func wave() -> String { "tug wave" }
}
let tug = Tug()
let vessel: any Vessel = tug
print(tug.signal(), "|", tug.wave())
print(vessel.signal(), "|", vessel.wave())` }
      ]
    },
    {
      heading: 'Little asked, much given',
      html: `
        <p>Good protocols ask for very little. <code>Comparable</code> wants only <code>&lt;</code>, and you get <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>, <code>max</code> and sorting. <code>Sequence</code> wants one method, and gives dozens.</p>`,
      examples: [
        { code: sw`
protocol Route { var stops: [String] { get } }
extension Route {
    var first: String { stops.first ?? "-" }
    var isRoundTrip: Bool { stops.count > 1 && stops.first == stops.last }
    func contains(_ port: String) -> Bool { stops.contains(port) }
}
struct Fjord: Route { let stops = ["Bergen", "Voss", "Bergen"] }
print(Fjord().first, Fjord().isRoundTrip, Fjord().contains("Oslo"))` }
      ]
    },
    {
      heading: 'Only for some of them',
      html: `
        <p>Extensions of protocols can have a <code>where</code> too.</p>`,
      examples: [
        { code: sw`
protocol Cargo { var kilos: Int { get } }
struct Crate: Cargo { let kilos: Int }
extension Collection where Element: Cargo {
    var kilos: Int { reduce(0) { $0 + $1.kilos } }
}
print([Crate(kilos: 40), Crate(kilos: 2)].kilos)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'df-default',
      title: 'A sensible default',
      instructions: `<p>Give <code>Describable</code> a default for <code>describe()</code>: <code>This is </code> and the name. <code>Lighthouse</code> replaces it with <code>A light: </code> and the name.</p>`,
      starter: sw`
protocol Describable {
    var name: String { get }
    func describe() -> String
}
struct Pier: Describable { let name: String }
struct Lighthouse: Describable { let name: String }`,
      hint: 'extension Describable { func describe() -> String { … } }',
      solution: sw`
protocol Describable {
    var name: String { get }
    func describe() -> String
}
extension Describable {
    func describe() -> String { "This is \(name)" }
}
struct Pier: Describable { let name: String }
struct Lighthouse: Describable {
    let name: String
    func describe() -> String { "A light: \(name)" }
}`,
      tests: sw`
test("both") { let all: [any Describable] = [Pier(name: "Pier 4"), Lighthouse(name: "Old Tom")]; expect(all.map { $0.describe() }, ["This is Pier 4", "A light: Old Tom"]) }`
    },
    {
      id: 'df-list',
      title: 'The overlooked method',
      instructions: `<p>The list prints <code>? ?</code>, although <code>Ferry</code> has its own <code>icon()</code>. Change <b>only the protocol</b>.</p>`,
      starter: sw`
protocol Marker {
}
extension Marker {
    func icon() -> String { "?" }
}
struct Ferry: Marker { func icon() -> String { "F" } }
struct Reef: Marker {}

let markers: [any Marker] = [Ferry(), Reef()]
print(markers.map { $0.icon() }.joined(separator: " "))`,
      hint: 'What is not in the list of the protocol cannot be replaced.',
      solution: sw`
protocol Marker {
    func icon() -> String
}
extension Marker {
    func icon() -> String { "?" }
}
struct Ferry: Marker { func icon() -> String { "F" } }
struct Reef: Marker {}

let markers: [any Marker] = [Ferry(), Reef()]
print(markers.map { $0.icon() }.joined(separator: " "))`,
      tests: sw`
test("the output") { expect(output, "F ?") }`
    }
  ],
  quiz: [
    { q: 'Where does a default implementation stand?', options: ['In the protocol itself', 'In an extension of the protocol', 'In a parent class', 'In every type'], answer: 1, explain: 'The protocol only lists what is needed.' },
    { q: 'A method is only in the extension, not in the list. What about a type\'s own version?', options: ['It always wins', 'It is not used when the code only knows <code>any Protocol</code>', 'It is an error', 'It runs twice'], answer: 1, explain: 'Put it in the list to make it replaceable.' },
    { q: 'What does a type have to write when everything has a default?', options: ['Only that it follows the protocol', 'All methods', 'An init', '<code>override</code>'], answer: 0, explain: 'And whatever it wants to do differently.' },
    { q: 'Why should a protocol ask for little?', options: ['To save time while compiling', 'It is easy to follow, and the extension can build the rest', 'More is not allowed', 'Because of the names'], answer: 1, explain: '<code>Sequence</code> is the best example.' }
  ],
  project: {
    id: 'df-price',
    title: 'Project: prices with rules',
    instructions: `<p>Write a protocol <code>Bookable</code> that asks for <code>basePrice: Int</code> and <code>people: Int</code>, and has these in its list, all with defaults:</p>
      <ul><li><code>discountPercent: Int</code>: 0, and 10 from 10 people on</li><li><code>total: Int</code>: base price times people, minus the discount</li><li><code>receipt: String</code>: <code>3 x 60 = 180 kr</code>, and with a discount <code>10 x 60 - 10% = 540 kr</code></li></ul>
      <p>Then <code>Tour</code> (uses all the defaults), <code>SchoolTrip</code> (always 50 percent) and <code>Charter</code> (the total is always 5000, whatever the number of people; the receipt says <code>charter = 5000 kr</code>).</p>`,
    starter: sw`
protocol Bookable {
}`,
    hint: 'let percent = discountPercent; receipt puts the middle part together: percent > 0 ? " - \\(percent)%" : ""',
    solution: sw`
protocol Bookable {
    var basePrice: Int { get }
    var people: Int { get }
    var discountPercent: Int { get }
    var total: Int { get }
    var receipt: String { get }
}
extension Bookable {
    var discountPercent: Int { people >= 10 ? 10 : 0 }
    var total: Int {
        let sum = basePrice * people
        return sum - sum * discountPercent / 100
    }
    var receipt: String {
        "\(people) x \(basePrice)\(discountPercent > 0 ? " - \(discountPercent)%" : "") = \(total) kr"
    }
}
struct Tour: Bookable { let basePrice: Int; let people: Int }
struct SchoolTrip: Bookable {
    let basePrice: Int; let people: Int
    var discountPercent: Int { 50 }
}
struct Charter: Bookable {
    let basePrice: Int; let people: Int
    var total: Int { 5000 }
    var receipt: String { "charter = \(total) kr" }
}`,
    tests: sw`
test("tour") { expect(Tour(basePrice: 60, people: 3).receipt, "3 x 60 = 180 kr"); expect(Tour(basePrice: 60, people: 10).receipt, "10 x 60 - 10% = 540 kr") }
test("school trip") { expect(SchoolTrip(basePrice: 60, people: 2).receipt, "2 x 60 - 50% = 60 kr") }
test("charter") { expect(Charter(basePrice: 1, people: 99).receipt, "charter = 5000 kr") }
test("in one list") { let all: [any Bookable] = [Tour(basePrice: 10, people: 1), SchoolTrip(basePrice: 10, people: 1), Charter(basePrice: 10, people: 1)]; expect(all.map { $0.total }, [10, 5, 5000]) }`
  }
});
