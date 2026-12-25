window.LESSONS.push({
  id: 'protocols',
  title: 'Protocols',
  summary: 'A list of abilities that very different types can promise to have.',
  sections: [
    {
      heading: 'The mooring ring',
      html: `
        <p>On every pier there are rings of the same size. A ferry, a yacht and a rowing boat are very different, but each can tie up, because each has a rope that fits. A <b>protocol</b> is such a ring: it says what a type must be able to do, not how.</p>
        <p>Structs, classes and enums can all follow a protocol. It is not a parent. There is no shared data.</p>`,
      examples: [
        { code: sw`
protocol Moorable {
    var name: String { get }
    func tieUp() -> String
}

struct Ferry: Moorable {
    let name: String
    func tieUp() -> String { "\(name) uses four ropes" }
}
final class Rowboat: Moorable {
    let name = "Tern"
    func tieUp() -> String { "\(name) uses one rope" }
}

let guests: [any Moorable] = [Ferry(name: "Heron"), Rowboat()]
for guest in guests { print(guest.tieUp()) }` }
      ]
    },
    {
      heading: 'The compiler checks the promise',
      html: `
        <p>If something is missing, it does not compile, and the message lists what.</p>`,
      examples: [
        { expectError: true, code: sw`
protocol Moorable {
    var name: String { get }
    func tieUp() -> String
}
struct Buoy: Moorable {
    let name = "red 4"
}
print(Buoy())` }
      ]
    },
    {
      heading: 'What a protocol can ask for',
      html: `
        <ul><li>Properties: <code>{ get }</code> readable, <code>{ get set }</code> also changeable. Whether it is stored or computed is up to the type.</li><li>Methods, also <code>mutating</code> ones for structs, and <code>static</code> ones.</li><li>Initializers.</li></ul>`,
      examples: [
        { code: sw`
protocol Tank {
    var litres: Int { get set }
    static var unit: String { get }
    init(litres: Int)
    mutating func fill(_ n: Int)
}
struct FuelTank: Tank {
    static let unit = "L"
    var litres: Int
    mutating func fill(_ n: Int) { litres += n }
}
var tank = FuelTank(litres: 10)
tank.fill(5)
print(tank.litres, FuelTank.unit)` }
      ]
    },
    {
      heading: 'Several at once',
      html: `
        <p>A type may follow many protocols. <code>&amp;</code> asks for several of them, and one protocol can be built on another.</p>`,
      examples: [
        { code: sw`
protocol Named { var name: String { get } }
protocol Priced { var price: Int { get } }
protocol Ticketed: Named, Priced {}            // built on two others

struct Trip: Ticketed { let name: String; let price: Int }
struct Coffee: Named, Priced { let name = "Coffee"; let price = 35 }

func label(_ thing: any Named & Priced) -> String { "\(thing.name): \(thing.price) kr" }
print(label(Trip(name: "Oslo", price: 240)), label(Coffee()))` }
      ]
    },
    {
      heading: 'Swapping parts for a test',
      html: `
        <p>This is where protocols pay off every day. The code asks only for the ability "gives the time" or "knows the weather". In a test you plug in something that always answers the same.</p>`,
      examples: [
        { code: sw`
protocol Weather { func wind() -> Int }
struct FixedWeather: Weather { let value: Int; func wind() -> Int { value } }

struct Gate {
    let weather: any Weather
    var isOpen: Bool { weather.wind() < 15 }
}
print(Gate(weather: FixedWeather(value: 8)).isOpen, Gate(weather: FixedWeather(value: 20)).isOpen)` }
      ],
      tip: 'Names: what a thing <b>is</b> gets a noun (<code>Collection</code>), what it <b>can do</b> often ends in -able or -ing (<code>Equatable</code>).'
    }
  ],
  exercises: [
    {
      id: 'pt-conform',
      title: 'Follow the protocol',
      instructions: `<p>Make <code>Light</code> and <code>Horn</code> follow <code>Signal</code>. <code>Light</code> sends <code>flash flash</code>, <code>Horn</code> sends <code>tuuut</code>.</p>`,
      starter: sw`
protocol Signal {
    func send() -> String
}
struct Light {
}
struct Horn {
}`,
      hint: 'struct Light: Signal { func send() -> String { … } }',
      solution: sw`
protocol Signal {
    func send() -> String
}
struct Light: Signal {
    func send() -> String { "flash flash" }
}
struct Horn: Signal {
    func send() -> String { "tuuut" }
}`,
      tests: sw`
test("both") { let all: [any Signal] = [Light(), Horn()]; expect(all.map { $0.send() }, ["flash flash", "tuuut"]) }`
    },
    {
      id: 'pt-area',
      title: 'One function for all',
      instructions: `<p>Write <code>totalArea</code>, which adds up the areas of different shapes.</p>`,
      starter: sw`
protocol Shape { var area: Double { get } }
struct Square: Shape { let side: Double; var area: Double { side * side } }
struct Strip: Shape { let length: Double; var area: Double { length * 0.5 } }

func totalArea(_ shapes: [any Shape]) -> Double {
    return 0
}`,
      hint: 'shapes.reduce(0) { $0 + $1.area }',
      solution: sw`
protocol Shape { var area: Double { get } }
struct Square: Shape { let side: Double; var area: Double { side * side } }
struct Strip: Shape { let length: Double; var area: Double { length * 0.5 } }

func totalArea(_ shapes: [any Shape]) -> Double {
    shapes.reduce(0) { $0 + $1.area }
}`,
      tests: sw`
test("mixed") { expect(totalArea([Square(side: 2), Strip(length: 10)]), 9) }
test("empty") { expect(totalArea([]), 0) }`
    }
  ],
  quiz: [
    { q: 'What does a protocol contain?', options: ['Stored data', 'What a type must be able to do', 'A finished class', 'Tests'], answer: 1, explain: 'The type itself decides how it does it.' },
    { q: 'Which types can follow a protocol?', options: ['Only classes', 'Only structs', 'Structs, classes and enums', 'Only types from your own project'], answer: 2, explain: 'That is a great advantage over inheritance.' },
    { q: 'What does <code>{ get }</code> ask for?', options: ['A property that can be read', 'A method called get', 'A constant', 'A stored property'], answer: 0, explain: 'Stored or computed, <code>let</code> or <code>var</code>: all of them are fine.' },
    { q: 'Why use a protocol for "gives the current time"?', options: ['It is faster', 'A test can plug in a clock with a fixed time', '<code>Date</code> is forbidden', 'To save memory'], answer: 1, explain: 'The code depends on the ability, not on a certain type.' }
  ],
  project: {
    id: 'pt-notify',
    title: 'Project: messages to the crew',
    instructions: `<p>Messages can go out in different ways. Write a protocol <code>Channel</code> with <code>name</code> and <code>send(_ text: String) -&gt; Bool</code>. Then:</p>
      <ul><li><code>Radio</code>: works only for texts of up to 20 characters</li><li><code>Paper</code>: always works</li><li>a class <code>Recorder</code> for tests: remembers all texts in <code>sent</code>, and answers with the value <code>works</code> that it got in its init</li><li>a struct <code>Notifier</code> with a list <code>channels</code> and <code>notify(_ text: String) -&gt; String</code>: tries the channels in order and gives the name of the first one that worked, or <code>nobody</code></li></ul>`,
    starter: sw`
protocol Channel {
}`,
    hint: 'for channel in channels where channel.send(text) { return channel.name }',
    solution: sw`
protocol Channel {
    var name: String { get }
    func send(_ text: String) -> Bool
}
struct Radio: Channel {
    let name = "radio"
    func send(_ text: String) -> Bool { text.count <= 20 }
}
struct Paper: Channel {
    let name = "paper"
    func send(_ text: String) -> Bool { true }
}
final class Recorder: Channel {
    let name = "recorder"
    let works: Bool
    private(set) var sent: [String] = []
    init(works: Bool) { self.works = works }
    func send(_ text: String) -> Bool {
        sent.append(text)
        return works
    }
}
struct Notifier {
    let channels: [any Channel]
    func notify(_ text: String) -> String {
        for channel in channels where channel.send(text) {
            return channel.name
        }
        return "nobody"
    }
}`,
    tests: sw`
test("radio and paper") { let n = Notifier(channels: [Radio(), Paper()]); expect(n.notify("short"), Radio().name); expect(n.notify("a text that is much too long for it"), Paper().name) }
test("nobody") { expect(Notifier(channels: []).notify("x"), "nobody"); expect(Notifier(channels: [Recorder(works: false)]).notify("x"), "nobody") }
test("the recorder") { let a = Recorder(works: true), b = Recorder(works: true); _ = Notifier(channels: [a, b]).notify("hi"); expect(a.sent, ["hi"]); expect(b.sent, []) }`
  }
});
