window.LESSONS.push({
  id: 'struct-or-class',
  title: 'Struct or Class?',
  summary: 'Equal or identical, and a short list for the decision.',
  sections: [
    {
      heading: 'Equal is not the same as identical',
      html: `
        <p>Two coins of the same kind are <b>equal</b>. They are not the <b>same</b> coin. <code>==</code> asks if two values are equal. <code>===</code> asks if two names mean the same object, and only works for classes.</p>`,
      examples: [
        { code: sw`
class Boat {
    let name: String
    init(name: String) { self.name = name }
}
let a = Boat(name: "Heron")
let b = Boat(name: "Heron")
let c = a
print(a === b, a === c, a !== b)` }
      ]
    },
    {
      heading: 'Teaching a type to be equal',
      html: `
        <p>For a struct whose properties can all be compared, <code>: Equatable</code> is enough. For a class you write <code>==</code> yourself, because Swift does not guess what "equal" should mean.</p>`,
      examples: [
        { code: sw`
struct Position: Equatable { var x: Int, y: Int }
print(Position(x: 1, y: 2) == Position(x: 1, y: 2))

final class Boat: Equatable {
    let name: String
    init(name: String) { self.name = name }
    static func == (a: Boat, b: Boat) -> Bool { a.name == b.name }
}
let one = Boat(name: "Heron"), two = Boat(name: "Heron")
print(one == two, one === two)` }
      ]
    },
    {
      heading: 'The decision',
      html: `
        <p>Start with a <b>struct</b>. Take a <b>class</b> when one of these is true:</p>
        <ul><li>There is really only <b>one</b> of it, and several parts of the program use the same one: a connection, a cache, a document that is open in two windows.</li><li>It must do something when it disappears (<code>deinit</code>), such as closing a file.</li><li>A framework demands it.</li></ul>
        <p>If you only need a fixed choice of cases, take an <b>enum</b> (Chapter 5). If several tasks change it at the same time, take an <b>actor</b> (Chapter 12).</p>`
    },
    {
      heading: 'Three questions, three examples',
      html: `
        <p>A price, a date, a position: two with the same content can be exchanged without anybody noticing. <b>Struct.</b></p>
        <p>The ferry's engine, which counts its hours: if two people look at it, both must see the same number. <b>Class.</b></p>
        <p>A booking in an app? The *data* of the booking is a struct. The *store* that keeps all bookings and tells the screen about changes is a class or an actor.</p>`,
      examples: [
        { code: sw`
struct Booking: Equatable { var name: String; var seats: Int }

final class BookingStore {
    private(set) var all: [Booking] = []
    func add(_ booking: Booking) { all.append(booking) }
}
let store = BookingStore()
let desk = store                         // the same store
desk.add(Booking(name: "Ada", seats: 2))
print(store.all.count)` }
      ],
      tip: '<code>private(set)</code> means: everybody may read it, only the type itself may change it.'
    }
  ],
  exercises: [
    {
      id: 'cc-same',
      title: 'The same or equal?',
      instructions: `<p>Write <code>compare(_ a: Buoy, _ b: Buoy) -&gt; String</code>. It gives <code>same</code> for the same object, <code>equal</code> for different objects with the same number, else <code>different</code>.</p>`,
      starter: sw`
final class Buoy {
    let number: Int
    init(_ number: Int) { self.number = number }
}
func compare(_ a: Buoy, _ b: Buoy) -> String {
    return ""
}`,
      hint: 'First ===, then compare the numbers.',
      solution: sw`
final class Buoy {
    let number: Int
    init(_ number: Int) { self.number = number }
}
func compare(_ a: Buoy, _ b: Buoy) -> String {
    if a === b { return "same" }
    return a.number == b.number ? "equal" : "different"
}`,
      tests: sw`
test("all three") {
    let x = Buoy(1)
    expect(compare(x, x), "same")
    expect(compare(x, Buoy(1)), "equal")
    expect(compare(x, Buoy(2)), "different")
}`
    },
    {
      id: 'cc-equal',
      title: 'Comparable coins',
      instructions: `<p>Make <code>Coin</code> comparable with <code>==</code>. Do not write the <code>==</code> function.</p>`,
      starter: sw`
struct Coin {
    let value: Int
    let country: String
}`,
      hint: 'struct Coin: Equatable',
      solution: sw`
struct Coin: Equatable {
    let value: Int
    let country: String
}`,
      tests: sw`
test("equal") { expect(Coin(value: 5, country: "NO") == Coin(value: 5, country: "NO"), "The two coins should be equal.") }
test("not equal") { expect(Coin(value: 5, country: "NO") != Coin(value: 5, country: "SE"), "The countries are different.") }
test("not by hand") { avoids(#"func\s*=="#, "Swift writes == for you.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>===</code> compare?', options: ['Contents', 'Whether two names mean the same object', 'Types', 'Three values'], answer: 1, explain: 'It exists only for class instances.' },
    { q: 'What is the normal choice for a new type in Swift?', options: ['<code>struct</code>', '<code>class</code>', '<code>actor</code>', '<code>protocol</code>'], answer: 0, explain: 'Change to a class only when you have a reason.' },
    { q: 'Which of these should be a class?', options: ['A price', 'A position on a chart', 'A connection that several screens share', 'A date'], answer: 2, explain: 'There is one of it, and everybody must see the same state.' },
    { q: 'How does a struct with comparable properties get <code>==</code>?', options: ['By itself, always', 'By writing <code>: Equatable</code>', 'By writing <code>===</code>', 'It cannot'], answer: 1, explain: 'The compiler then writes the comparison for you.' }
  ],
  project: {
    id: 'cc-lost',
    title: 'Project: the lost property office',
    instructions: `<p>Model it with a struct <b>and</b> a class:</p>
      <ul><li><code>Item</code>: a value with <code>name</code> and <code>colour</code>, comparable with <code>==</code></li><li><code>Office</code>: exists once and is shared. <code>add(_ item: Item)</code>, <code>claim(_ item: Item) -&gt; Bool</code> (takes <b>one</b> equal item out and says if there was one), <code>count</code>, and a list <code>items</code> that others can read but not change</li></ul>`,
    starter: sw`
`,
    hint: 'items.firstIndex(of: item) needs Equatable. private(set) var items',
    solution: sw`
struct Item: Equatable {
    var name: String
    var colour: String
}
final class Office {
    private(set) var items: [Item] = []
    var count: Int { items.count }

    func add(_ item: Item) { items.append(item) }
    func claim(_ item: Item) -> Bool {
        guard let index = items.firstIndex(of: item) else { return false }
        items.remove(at: index)
        return true
    }
}`,
    tests: sw`
test("add and claim") {
    let office = Office()
    office.add(Item(name: "umbrella", colour: "red"))
    office.add(Item(name: "umbrella", colour: "red"))
    expect(office.claim(Item(name: "umbrella", colour: "blue")), false)
    expect(office.claim(Item(name: "umbrella", colour: "red")), true)
    expect(office.count, 1)
}
test("shared") { let a = Office(); let b = a; b.add(Item(name: "hat", colour: "grey")); expect(a.count, 1) }
test("Item is a value") { let a = Item(name: "hat", colour: "grey"); var b = a; b.colour = "red"; expect(a.colour, "grey") }
test("read only") { uses(#"private\(set\)"#, "Use private(set) for the list.") }`
  }
});
