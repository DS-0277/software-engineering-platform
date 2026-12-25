window.LESSONS.push({
  id: 'everyday-protocols',
  title: 'The Everyday Protocols',
  summary: 'Equatable, Hashable, Comparable, Identifiable and the readable text.',
  sections: [
    {
      heading: 'Often one word is enough',
      html: `
        <p>Swift writes the code for some protocols itself, if all the parts of your type have the ability already.</p>
        <ul><li><b>Equatable</b>: <code>==</code>, <code>contains</code>, <code>firstIndex(of:)</code></li><li><b>Hashable</b>: elements of a <code>Set</code>, keys of a dictionary</li><li><b>Comparable</b>: <code>&lt;</code>, <code>sorted()</code>, <code>max()</code></li><li><b>CaseIterable</b>: <code>allCases</code> for enums</li><li><b>Codable</b>: to JSON and back (Chapter 15)</li><li><b>Sendable</b>: may travel between tasks (Chapter 12)</li></ul>`,
      examples: [
        { code: sw`
struct Berth: Hashable { let pier: Int; let place: Int }      // Hashable includes Equatable
let a = Berth(pier: 1, place: 2)
print(a == Berth(pier: 1, place: 2), Set([a, a]).count)` }
      ]
    },
    {
      heading: 'Equal in a special way',
      html: `
        <p>If only a part of the data decides, write <code>==</code> yourself. Then <code>hash(into:)</code> has to use <b>the same</b> parts: equal values must have the same hash.</p>`,
      examples: [
        { code: sw`
struct Boat: Hashable {
    let id: Int
    var note = ""
    static func == (a: Boat, b: Boat) -> Bool { a.id == b.id }
    func hash(into hasher: inout Hasher) { hasher.combine(id) }
}
print(Boat(id: 1, note: "old") == Boat(id: 1, note: "new"))
print(Set([Boat(id: 1, note: "old"), Boat(id: 1, note: "new"), Boat(id: 2)]).count)` }
      ]
    },
    {
      heading: 'Identifiable: who is it?',
      html: `
        <p>Two guests can be called Ada. <code>Identifiable</code> asks for an <code>id</code> that stays the same, also when everything else changes. SwiftUI lists use it to follow each row.</p>`,
      examples: [
        { code: sw`
struct Guest: Identifiable { let id: Int; var name: String }
var guests = [Guest(id: 1, name: "Ada"), Guest(id: 2, name: "Ada")]
if let i = guests.firstIndex(where: { $0.id == 2 }) { guests[i].name = "Bo" }
print(guests.map(\.name))` }
      ]
    },
    {
      heading: 'Two kinds of text',
      html: `
        <p><code>CustomStringConvertible</code> is for people, <code>CustomDebugStringConvertible</code> for you while searching for a mistake. Arrays print their elements with the second kind.</p>`,
      examples: [
        { code: sw`
struct Boat: CustomStringConvertible, CustomDebugStringConvertible {
    let name: String, seats: Int
    var description: String { name }
    var debugDescription: String { "Boat(\(name), seats: \(seats))" }
}
let heron = Boat(name: "Heron", seats: 4)
print(heron)
print([heron])
debugPrint(heron)` }
      ]
    },
    {
      heading: 'Values from plain code',
      html: `
        <p>With <code>ExpressibleByStringLiteral</code> or <code>ExpressibleByIntegerLiteral</code>, a text or a number in the code becomes your type directly.</p>`,
      examples: [
        { code: sw`
struct Port: ExpressibleByStringLiteral {
    let name: String
    init(stringLiteral value: String) { name = value.uppercased() }
}
func sail(to port: Port) { print("to", port.name) }
sail(to: "Bergen")` }
      ],
      tip: '<code>Hashable</code> values change their hash at every start of the program, on purpose. Never save a hash.'
    }
  ],
  exercises: [
    {
      id: 'ev-hash',
      title: 'Points in a set',
      instructions: `<p><code>Point</code> should work in a <code>Set</code>. Change one line.</p>`,
      starter: sw`
struct Point {
    let x: Int, y: Int
}
let visited: Set<Point> = [Point(x: 1, y: 1), Point(x: 1, y: 1), Point(x: 2, y: 1)]
print(visited.count)`,
      hint: 'struct Point: Hashable',
      solution: sw`
struct Point: Hashable {
    let x: Int, y: Int
}
let visited: Set<Point> = [Point(x: 1, y: 1), Point(x: 1, y: 1), Point(x: 2, y: 1)]
print(visited.count)`,
      tests: sw`
test("two points") { expect(output, "2") }`
    },
    {
      id: 'ev-email',
      title: 'The same address',
      instructions: `<p>Two addresses are equal when they are the same without looking at capital letters. Write <code>==</code> and <code>hash(into:)</code>.</p>`,
      starter: sw`
struct Email: Hashable {
    let text: String
}`,
      hint: 'Both use text.lowercased().',
      solution: sw`
struct Email: Hashable {
    let text: String
    static func == (a: Email, b: Email) -> Bool { a.text.lowercased() == b.text.lowercased() }
    func hash(into hasher: inout Hasher) { hasher.combine(text.lowercased()) }
}`,
      tests: sw`
test("equal") { expect(Email(text: "Ada@Sea.no") == Email(text: "ada@sea.no"), "Capital letters do not matter.") }
test("different") { expect(Email(text: "a@sea.no") != Email(text: "b@sea.no"), "These are two addresses.") }
test("in a set") { expect(Set([Email(text: "Ada@Sea.no"), Email(text: "ada@sea.no")]).count, 1, "Equal values need equal hashes.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>Hashable</code> include?', options: ['<code>Comparable</code>', '<code>Equatable</code>', '<code>Codable</code>', 'Nothing'], answer: 1, explain: 'Things in a set must be comparable for equality.' },
    { q: 'You write <code>==</code> for the <code>id</code> only. What must <code>hash(into:)</code> use?', options: ['All properties', 'Only the <code>id</code>', 'The name', 'Nothing'], answer: 1, explain: 'Equal values must have equal hashes, otherwise sets and dictionaries go wrong.' },
    { q: 'What is <code>Identifiable</code> good for?', options: ['Sorting', 'Following the same thing although its data changes', 'Comparing texts', 'Passwords'], answer: 1, explain: 'The <code>id</code> stays, the rest may change.' },
    { q: 'Which text does <code>print([boat])</code> use for the element?', options: ['<code>description</code>', '<code>debugDescription</code>, if there is one', 'The name of the type', 'None'], answer: 1, explain: 'Collections show their elements in the debug form.' }
  ],
  project: {
    id: 'ev-money',
    title: 'Project: a money type',
    instructions: `<p>Write a struct <code>Money</code> that holds whole øre. It should be <code>Hashable</code>, <code>Comparable</code>, readable as text, and possible from a number in the code (in kroner: <code>let m: Money = 60</code>):</p>
      <ul><li><code>init(ore: Int)</code> and the text <code>60,00 kr</code> or <code>-1,50 kr</code></li><li><code>Money.sum(_ list: [Money]) -&gt; Money</code></li><li><code>split(into n: Int) -&gt; [Money]</code>: fair parts that add up <b>exactly</b>; the first ones get one øre more</li></ul>`,
    starter: sw`
struct Money {
    let ore: Int
}`,
    hint: 'abs(ore) for the text, with the minus in front. split: base = ore / n, rest = ore % n; the first rest parts get base + 1.',
    solution: sw`
struct Money: Hashable, Comparable, CustomStringConvertible, ExpressibleByIntegerLiteral {
    let ore: Int
    init(ore: Int) { self.ore = ore }
    init(integerLiteral kroner: Int) { ore = kroner * 100 }

    static func < (a: Money, b: Money) -> Bool { a.ore < b.ore }
    static func sum(_ list: [Money]) -> Money { Money(ore: list.reduce(0) { $0 + $1.ore }) }

    var description: String {
        let n = abs(ore), rest = n % 100
        return "\(ore < 0 ? "-" : "")\(n / 100),\(rest < 10 ? "0" : "")\(rest) kr"
    }
    func split(into n: Int) -> [Money] {
        let base = ore / n, rest = ore % n
        return (0..<n).map { Money(ore: base + ($0 < rest ? 1 : 0)) }
    }
}`,
    tests: sw`
test("text") { let m: Money = 60; expect("\(m)", "60,00 kr"); expect("\(Money(ore: -150))", "-1,50 kr"); expect("\(Money(ore: 5))", "0,05 kr") }
test("compare") { expect([Money(ore: 300), 1, Money(ore: 20)].sorted().map(\.ore), [20, 100, 300]); expect(Set([Money(ore: 100), 1]).count, 1) }
test("sum and split") { let parts = Money(ore: 1000).split(into: 3); expect(parts.map(\.ore), [334, 333, 333]); expect(Money.sum(parts).ore, 1000); expect(Money.sum([]).ore, 0) }`
  }
});
