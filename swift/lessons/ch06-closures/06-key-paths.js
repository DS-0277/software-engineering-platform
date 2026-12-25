window.LESSONS.push({
  id: 'key-paths',
  title: 'Key Paths',
  summary: 'A way to say "this property" without reading it yet.',
  sections: [
    {
      heading: 'Pointing at a property',
      html: `
        <p><code>\\Boat.seats</code> is not a number. It is the <b>way</b> to the property <code>seats</code> of any boat. You read with it later, with square brackets.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; var seats: Int }
let heron = Boat(name: "Heron", seats: 4)

let path = \Boat.seats
print(heron[keyPath: path])
print(type(of: path))` }
      ]
    },
    {
      heading: 'Short closures',
      html: `
        <p>Where a function with one parameter is expected, a key path is enough. <code>\\.name</code> stands for <code>{ $0.name }</code>.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; var seats: Int; var isReady = true }
let fleet = [Boat(name: "Heron", seats: 4), Boat(name: "Tern", seats: 2, isReady: false)]

print(fleet.map(\.name))
print(fleet.filter(\.isReady).map(\.seats))
print(fleet.map(\.name.count))              // further inside` }
      ]
    },
    {
      heading: 'Which property? The caller decides',
      html: `
        <p>A function can take a key path. So one function serves for all properties of a type.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; var seats: Int; var length: Int }
let fleet = [Boat(name: "Heron", seats: 4, length: 9), Boat(name: "Tern", seats: 2, length: 12)]

func total(_ path: KeyPath<Boat, Int>) -> Int {
    fleet.reduce(0) { $0 + $1[keyPath: path] }
}
func sorted<Value: Comparable>(by path: KeyPath<Boat, Value>) -> [String] {
    fleet.sorted { $0[keyPath: path] < $1[keyPath: path] }.map(\.name)
}
print(total(\.seats), total(\.length))
print(sorted(by: \.seats), sorted(by: \.name))` }
      ]
    },
    {
      heading: 'Writing through a path',
      html: `
        <p>If the property is a <code>var</code>, the path is a <code>WritableKeyPath</code>, and you can also set the value with it. For classes there is <code>ReferenceWritableKeyPath</code>.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; var seats: Int; var crew = 1 }
func raise(_ path: WritableKeyPath<Boat, Int>, of boat: inout Boat) {
    boat[keyPath: path] += 1
}
var tern = Boat(name: "Tern", seats: 2)
raise(\.seats, of: &tern)
raise(\.crew, of: &tern)
raise(\.crew, of: &tern)
print(tern)` }
      ]
    },
    {
      heading: 'Where you will meet them',
      html: `
        <p>SwiftUI uses them in many places: <code>ForEach(boats, id: \\.name)</code>, <code>@Environment(\\.locale)</code>. Sorting with <code>KeyPathComparator</code>, and libraries for databases do too.</p>`,
      tip: 'A key path to an array element is possible as well: <code>\\[Int].[0]</code>, or <code>\\Trip.stops[0].port</code>.'
    }
  ],
  exercises: [
    {
      id: 'kp-names',
      title: 'Only paths',
      instructions: `<p>Write both lines with key paths instead of closures.</p>`,
      starter: sw`
struct Guest { let name: String; let hasPaid: Bool }
let guests = [Guest(name: "Ada", hasPaid: true), Guest(name: "Bo", hasPaid: false)]
let names = guests.map { $0.name }
let paid = guests.filter { $0.hasPaid }.count
print(names, paid)`,
      hint: 'guests.map(\\.name)',
      solution: sw`
struct Guest { let name: String; let hasPaid: Bool }
let guests = [Guest(name: "Ada", hasPaid: true), Guest(name: "Bo", hasPaid: false)]
let names = guests.map(\.name)
let paid = guests.filter(\.hasPaid).count
print(names, paid)`,
      tests: sw`
test("the values") { expect(names, ["Ada", "Bo"]); expect(paid, 1) }
test("no closures") { avoids(#"\$0"#, "Use \\.name and \\.hasPaid.") }`
    },
    {
      id: 'kp-max',
      title: 'The largest one',
      instructions: `<p>Complete <code>largest</code>: the highest value of the property that the path points to, or 0 for an empty list.</p>`,
      starter: sw`
struct Port { let name: String; let piers: Int; let depth: Int }
func largest(_ ports: [Port], _ path: KeyPath<Port, Int>) -> Int {
    return 0
}`,
      hint: 'ports.map { $0[keyPath: path] }.max() ?? 0. The short form map(\\.piers) works only for a path written on the spot, not for a variable.',
      solution: sw`
struct Port { let name: String; let piers: Int; let depth: Int }
func largest(_ ports: [Port], _ path: KeyPath<Port, Int>) -> Int {
    ports.map { $0[keyPath: path] }.max() ?? 0
}`,
      tests: sw`
test("both properties") {
    let ports = [Port(name: "Oslo", piers: 9, depth: 12), Port(name: "Voss", piers: 2, depth: 30)]
    expect(largest(ports, \.piers), 9); expect(largest(ports, \.depth), 30)
}
test("empty") { expect(largest([], \.piers), 0) }`
    }
  ],
  quiz: [
    { q: 'What is <code>\\Boat.seats</code>?', options: ['The number of seats', 'The way to the property <code>seats</code> of any boat', 'A copy of the boat', 'A text'], answer: 1, explain: 'With <code>boat[keyPath: …]</code> you read the value.' },
    { q: 'What is <code>boats.map(\\.name)</code> short for?', options: ['<code>boats.map { $0.name }</code>', '<code>boats.name</code>', '<code>boats.map(name)</code>', '<code>boats.first?.name</code>'], answer: 0, explain: 'A key path can stand where a function with one parameter is expected.' },
    { q: 'Which type do you need for changing the value?', options: ['<code>KeyPath</code>', '<code>WritableKeyPath</code>', '<code>VarPath</code>', '<code>Any</code>'], answer: 1, explain: 'It works only for a <code>var</code> property.' },
    { q: 'What does a function win by taking a <code>KeyPath</code>?', options: ['It gets faster', 'It works for any property of this type', 'It needs no parameters', 'It can change constants'], answer: 1, explain: 'One <code>sorted(by:)</code> for name, seats and length.' }
  ],
  project: {
    id: 'kp-group',
    title: 'Project: a small toolbox',
    instructions: `<p>Write an extension of <code>Array</code> with three methods that take key paths. They should work for every kind of element:</p>
      <ul><li><code>sum(_ path: KeyPath&lt;Element, Int&gt;) -&gt; Int</code></li><li><code>sorted(by path:)</code> for every comparable property, smallest first</li><li><code>grouped(by path: KeyPath&lt;Element, String&gt;) -&gt; [String: [Element]]</code></li></ul>`,
    starter: sw`
extension Array {
}`,
    hint: 'func sorted<Value: Comparable>(by path: KeyPath<Element, Value>) -> [Element]. The dictionary: reduce(into: [:]) { $0[$1[keyPath: path], default: []].append($1) }',
    solution: sw`
extension Array {
    func sum(_ path: KeyPath<Element, Int>) -> Int {
        reduce(0) { $0 + $1[keyPath: path] }
    }
    func sorted<Value: Comparable>(by path: KeyPath<Element, Value>) -> [Element] {
        sorted { $0[keyPath: path] < $1[keyPath: path] }
    }
    func grouped(by path: KeyPath<Element, String>) -> [String: [Element]] {
        reduce(into: [:]) { $0[$1[keyPath: path], default: []].append($1) }
    }
}`,
    tests: sw`
struct TestBoat { let name: String; let kind: String; let seats: Int }
let testBoats = [TestBoat(name: "Tern", kind: "ferry", seats: 9), TestBoat(name: "Heron", kind: "tug", seats: 2), TestBoat(name: "Kong", kind: "ferry", seats: 5)]
test("sum") { expect(testBoats.sum(\.seats), 16); expect(["ab", "c"].sum(\.count), 3) }
test("sorted") { expect(testBoats.sorted(by: \.seats).map(\.name), ["Heron", "Kong", "Tern"]); expect(testBoats.sorted(by: \.name).map(\.seats), [2, 5, 9]) }
test("grouped") { let g = testBoats.grouped(by: \.kind); expect(g["ferry"]?.map(\.name), ["Tern", "Kong"]); expect(g.count, 2) }`
  }
});
