window.LESSONS.push({
  id: 'properties',
  title: 'Stored, Computed and Lazy Properties',
  summary: 'Kept, worked out on demand, or made at the first use.',
  sections: [
    {
      heading: 'Stored',
      html: `
        <p>A <b>stored</b> property is a place in memory. That is what you have used until now.</p>
        <p>A <b>computed</b> property has no memory of its own. It is worked out each time somebody asks. It looks like a property from outside, and is a small function inside.</p>`,
      examples: [
        { code: sw`
struct Deck {
    var width: Double             // stored
    var length: Double            // stored
    var area: Double {            // computed
        width * length
    }
}
var deck = Deck(width: 3, length: 10)
print(deck.area)
deck.length = 12
print(deck.area)                  // always right` }
      ]
    },
    {
      heading: 'Property or method?',
      html: `
        <p>Use a property for something that <b>is</b> (<code>isEmpty</code>, <code>count</code>, <code>area</code>), is quick and changes nothing. Use a method when something <b>happens</b> or takes time.</p>`
    },
    {
      heading: 'Computed, with a setter',
      html: `
        <p><code>get</code> answers, <code>set</code> receives. The new value is called <code>newValue</code>.</p>`,
      examples: [
        { code: sw`
struct Temperature {
    var celsius: Double
    var fahrenheit: Double {
        get { celsius * 9 / 5 + 32 }
        set { celsius = (newValue - 32) * 5 / 9 }
    }
}
var water = Temperature(celsius: 10)
print(water.fahrenheit)
water.fahrenheit = 68
print(water.celsius)` }
      ]
    },
    {
      heading: 'Lazy: only at the first use',
      html: `
        <p><code>lazy</code> waits with the work until somebody asks, and then keeps the result. That is good for something expensive that may never be needed. It has to be a <code>var</code>.</p>
        <p>Reading a lazy property changes the struct, so the struct itself has to be a <code>var</code> too.</p>`,
      examples: [
        { code: sw`
struct Harbour {
    let name: String
    lazy var chart: String = {
        print("(drawing the chart...)")
        return "chart of \(name)"
    }()
}
var bergen = Harbour(name: "Bergen")
print("harbour is open")
print(bergen.chart)
print(bergen.chart)` }
      ]
    },
    {
      heading: 'Watch out',
      html: `
        <p>Lazy is worked out <b>once</b>. If <code>name</code> changes later, the chart keeps the old name. A computed property would follow.</p>`,
      examples: [
        { code: sw`
struct Sign {
    var name: String
    var now: String { "Welcome to \(name)" }
    lazy var once = "Welcome to \(name)"
}
var sign = Sign(name: "Oslo")
print(sign.once)
sign.name = "Bergen"
print(sign.now, "|", sign.once)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pr-free',
      title: 'A computed property',
      instructions: `<p>Turn the method <code>free()</code> into a computed property <code>free</code>, and add another one, <code>isFull</code>.</p>`,
      starter: sw`
struct Ferry {
    var seats: Int
    var booked: Int
    func free() -> Int { seats - booked }
}`,
      hint: 'var free: Int { seats - booked }',
      solution: sw`
struct Ferry {
    var seats: Int
    var booked: Int
    var free: Int { seats - booked }
    var isFull: Bool { free == 0 }
}`,
      tests: sw`
test("free") { expect(Ferry(seats: 6, booked: 4).free, 2) }
test("isFull") { expect(Ferry(seats: 6, booked: 6).isFull, true); expect(Ferry(seats: 6, booked: 5).isFull, false) }`
    },
    {
      id: 'pr-set',
      title: 'Kilometres and miles',
      instructions: `<p><code>Route</code> stores <code>kilometres</code>. Add <code>miles</code> (one nautical mile is 1.852 km) that can be read <b>and</b> set.</p>`,
      starter: sw`
struct Route {
    var kilometres: Double
}`,
      hint: 'get { kilometres / 1.852 } and set { kilometres = newValue * 1.852 }',
      solution: sw`
struct Route {
    var kilometres: Double
    var miles: Double {
        get { kilometres / 1.852 }
        set { kilometres = newValue * 1.852 }
    }
}`,
      tests: sw`
test("read") { expectClose(Route(kilometres: 18.52).miles, 10) }
test("set") { var r = Route(kilometres: 0); r.miles = 100; expectClose(r.kilometres, 185.2) }`
    }
  ],
  quiz: [
    { q: 'Where is a computed property stored?', options: ['On the disk', 'Nowhere, it is worked out at every use', 'In the first use', 'In the class'], answer: 1, explain: 'So it is always up to date.' },
    { q: 'How often is the closure of a <code>lazy var</code> run?', options: ['At every use', 'At most once', 'Exactly once, at the start', 'Never'], answer: 1, explain: 'Never, if nobody asks for the value.' },
    { q: 'What is <code>newValue</code>?', options: ['A keyword for new objects', 'The value that is being assigned, inside <code>set</code>', 'The old value', 'A function'], answer: 1, explain: 'You may give it another name: <code>set(degrees) { … }</code>.' },
    { q: '<code>count</code> of an array is a property, not a method. Why does that fit?', options: ['It takes a long time', 'It describes what the array is, and changes nothing', 'Because of Objective-C', 'Methods cannot return numbers'], answer: 1, explain: 'Something that is: property. Something that happens: method.' }
  ],
  project: {
    id: 'pr-trip',
    title: 'Project: a trip that knows itself',
    instructions: `<p>Write a struct <code>Trip</code> with the stored properties <code>start</code> and <code>end</code> (minutes since midnight) and <code>price</code> (per person), and <code>people</code> with the default 1. Add as computed properties:</p>
      <ul><li><code>duration</code>: the minutes. If <code>end</code> is smaller than <code>start</code>, the trip goes past midnight (1440 minutes per day).</li><li><code>total</code>: price times people. From 10 people on, 10 percent less. Whole numbers.</li><li><code>schedule</code>: <code>8:05 to 9:00</code></li><li><code>durationText</code> with a <b>setter is not needed</b>: <code>0 h 55 min</code></li></ul>`,
    starter: sw`
struct Trip {
    var start: Int
    var end: Int
    var price: Int
    var people = 1
}
print(Trip(start: 485, end: 540, price: 60))`,
    hint: 'A small helper: func clock(_ m: Int) -> String { "\\(m / 60):\\(m % 60 < 10 ? "0" : "")\\(m % 60)" }',
    solution: sw`
struct Trip {
    var start: Int
    var end: Int
    var price: Int
    var people = 1

    var duration: Int { end >= start ? end - start : end + 1440 - start }
    var total: Int {
        let sum = price * people
        return people >= 10 ? sum - sum / 10 : sum
    }
    var schedule: String { "\(clock(start)) to \(clock(end))" }
    var durationText: String { "\(duration / 60) h \(duration % 60) min" }

    private func clock(_ m: Int) -> String {
        "\(m / 60):\(m % 60 < 10 ? "0" : "")\(m % 60)"
    }
}
print(Trip(start: 485, end: 540, price: 60).schedule)`,
    tests: sw`
test("duration") { expect(Trip(start: 485, end: 540, price: 1).duration, 55); expect(Trip(start: 1380, end: 30, price: 1).duration, 90) }
test("total") { expect(Trip(start: 0, end: 1, price: 60, people: 2).total, 120); expect(Trip(start: 0, end: 1, price: 60, people: 10).total, 540) }
test("texts") { let t = Trip(start: 485, end: 540, price: 1); expect(t.schedule, "8:05 to 9:00"); expect(t.durationText, "0 h 55 min") }`
  }
});
