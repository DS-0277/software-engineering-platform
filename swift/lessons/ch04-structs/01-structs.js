window.LESSONS.push({
  id: 'structs',
  title: 'Structs',
  summary: 'Your own type: some data, and what can be done with it.',
  sections: [
    {
      heading: 'A type of your own',
      html: `
        <p>A <code>struct</code> bundles values that belong together. You get an initializer for free, with the names of the properties as labels.</p>`,
      examples: [
        { code: sw`
struct Boat {
    let name: String
    var seats: Int
}

let heron = Boat(name: "Heron", seats: 4)
print(heron.name, heron.seats)
print(heron)` }
      ]
    },
    {
      heading: 'Methods and computed answers',
      html: `
        <p>Functions inside a type are called <b>methods</b>. They see the properties directly. <code>self</code> is the value itself, and you only write it when a name would be ambiguous.</p>`,
      examples: [
        { code: sw`
struct Boat {
    let name: String
    var seats: Int
    var taken = 0                       // default value: optional in the init

    func canTake(_ people: Int) -> Bool {
        taken + people <= seats
    }
    func label() -> String {
        "\(name): \(seats - taken) free"
    }
}
let tern = Boat(name: "Tern", seats: 6, taken: 4)
print(tern.label(), tern.canTake(3))
print(Boat(name: "Osprey", seats: 2).label())` }
      ]
    },
    {
      heading: 'let and var, twice',
      html: `
        <p>A property can change if it is a <code>var</code> <b>and</b> the value lives in a <code>var</code>. A constant struct is constant right through.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Boat { let name: String; var seats: Int }
let heron = Boat(name: "Heron", seats: 4)
heron.seats = 5
print(heron)` },
        { code: sw`
struct Boat { let name: String; var seats: Int }
var heron = Boat(name: "Heron", seats: 4)
heron.seats = 5
print(heron.seats)` }
      ]
    },
    {
      heading: 'Structs inside structs',
      html: `
        <p>Types can hold other types. A type may also be written inside another one, when it only makes sense there.</p>`,
      examples: [
        { code: sw`
struct Trip {
    struct Stop { let port: String; let hour: Int }

    var boat: String
    var stops: [Stop] = []
}
var trip = Trip(boat: "Heron")
trip.stops.append(Trip.Stop(port: "Bergen", hour: 8))
trip.stops.append(.init(port: "Oslo", hour: 19))
print(trip.stops.count, trip.stops[1].port)` }
      ]
    },
    {
      heading: 'Structs come first',
      html: `
        <p><code>Int</code>, <code>String</code>, <code>Array</code> and <code>Dictionary</code> are all structs. In Swift you start with a struct, and take a class only when you have a reason (last lesson of this chapter).</p>`,
      tip: 'One file per important type, with the name of the type: <code>Boat.swift</code>. In this page, a line such as <code>// === Boat.swift ===</code> starts a new file.'
    }
  ],
  exercises: [
    {
      id: 'st-cabin',
      title: 'A cabin',
      instructions: `<p>Write a struct <code>Cabin</code> with a constant <code>number</code> (<code>Int</code>), a variable <code>beds</code> (<code>Int</code>), and a method <code>sign()</code>, which gives <code>Cabin 12, 2 beds</code>.</p>`,
      starter: sw`
print(Cabin(number: 12, beds: 2).sign())`,
      hint: 'struct Cabin { let number: Int; var beds: Int; func sign() -> String { … } }',
      solution: sw`
struct Cabin {
    let number: Int
    var beds: Int
    func sign() -> String {
        "Cabin \(number), \(beds) beds"
    }
}
print(Cabin(number: 12, beds: 2).sign())`,
      tests: sw`
test("the sign") { expect(Cabin(number: 12, beds: 2).sign(), "Cabin 12, 2 beds") }
test("beds may change") { var c = Cabin(number: 1, beds: 1); c.beds = 3; expect(c.sign(), "Cabin 1, 3 beds") }`
    },
    {
      id: 'st-area',
      title: 'A rectangle',
      instructions: `<p>Add two methods to <code>Deck</code>: <code>area()</code>, and <code>fits(_ other: Deck)</code>, which is <code>true</code> when the other deck is not wider and not longer.</p>`,
      starter: sw`
struct Deck {
    var width: Double
    var length: Double
}`,
      hint: 'other.width <= width && other.length <= length',
      solution: sw`
struct Deck {
    var width: Double
    var length: Double

    func area() -> Double { width * length }
    func fits(_ other: Deck) -> Bool {
        other.width <= width && other.length <= length
    }
}`,
      tests: sw`
test("area") { expect(Deck(width: 3, length: 4).area(), 12) }
test("fits") {
    let big = Deck(width: 5, length: 20)
    expect(big.fits(Deck(width: 5, length: 3)), true)
    expect(big.fits(Deck(width: 6, length: 3)), false)
    expect(Deck(width: 1, length: 1).fits(big), false)
}`
    }
  ],
  quiz: [
    { q: 'Who writes the initializer of a simple struct?', options: ['You, always', 'The compiler', 'Xcode', 'Nobody, it has none'], answer: 1, explain: 'It is called the memberwise initializer.' },
    { q: '<code>let b = Boat(…)</code>, and <code>seats</code> is a <code>var</code>. May you write <code>b.seats = 5</code>?', options: ['Yes, because <code>seats</code> is a var', 'No, because <code>b</code> is a constant', 'Only inside a method', 'Only once'], answer: 1, explain: 'A struct is one value. If it is constant, all of it is.' },
    { q: 'What is a method?', options: ['A variable in a struct', 'A function that belongs to a type', 'A file', 'An initializer'], answer: 1, explain: 'It sees the properties of its value.' },
    { q: 'What kind of type is <code>String</code>?', options: ['A class', 'A struct', 'An enum', 'A function'], answer: 1, explain: 'So are <code>Int</code>, <code>Array</code> and <code>Dictionary</code>.' }
  ],
  project: {
    id: 'st-fleet',
    title: 'Project: a small fleet',
    instructions: `<p>Write a struct <code>Ferry</code> (<code>name</code>, <code>seats</code>, and <code>booked</code> with the default 0) with a method <code>free()</code>. Then a struct <code>Fleet</code> with a list <code>ferries</code> and these methods:</p>
      <ul><li><code>totalFree()</code>: all free seats together</li><li><code>ferry(for people: Int) -&gt; Ferry?</code>: the <b>first</b> ferry with enough free seats</li><li><code>report()</code>: one line for each ferry, like <code>Heron 1/4</code> (booked/seats), joined by line breaks</li></ul>`,
    starter: sw`
struct Ferry {
}
struct Fleet {
}`,
    hint: 'for ferry in ferries { if ferry.free() >= people { return ferry } } return nil',
    solution: sw`
struct Ferry {
    let name: String
    var seats: Int
    var booked = 0
    func free() -> Int { seats - booked }
}
struct Fleet {
    var ferries: [Ferry]
    func totalFree() -> Int {
        var sum = 0
        for f in ferries { sum += f.free() }
        return sum
    }
    func ferry(for people: Int) -> Ferry? {
        for f in ferries where f.free() >= people { return f }
        return nil
    }
    func report() -> String {
        ferries.map { "\($0.name) \($0.booked)/\($0.seats)" }.joined(separator: "\n")
    }
}`,
    tests: sw`
let testFleet = Fleet(ferries: [Ferry(name: "Heron", seats: 4, booked: 1), Ferry(name: "Tern", seats: 6), Ferry(name: "Osprey", seats: 9, booked: 9)])
test("free seats") { expect(testFleet.totalFree(), 9) }
test("a ferry for") { expect(testFleet.ferry(for: 3)?.name, "Heron"); expect(testFleet.ferry(for: 5)?.name, "Tern"); expect(testFleet.ferry(for: 7) == nil, "Nobody has 7 free seats.") }
test("the report") { expect(testFleet.report(), "Heron 1/4\nTern 0/6\nOsprey 9/9") }`
  }
});
