window.LESSONS.push({
  id: 'sequence-collection',
  title: 'Sequence and Collection',
  summary: 'What for really needs, and how to make your own type loop.',
  sections: [
    {
      heading: 'A small family',
      html: `
        <p><code>for … in</code>, <code>map</code> and <code>filter</code> work for arrays, texts, ranges, sets and dictionaries. They all share the same protocols (Chapter 8):</p>
        <ul><li><code>Sequence</code>: you can walk through it once.</li><li><code>Collection</code>: you can walk through it as often as you like, and reach places by an index.</li><li><code>BidirectionalCollection</code>: also backwards. A <code>String</code> is one.</li><li><code>RandomAccessCollection</code>: jump anywhere at once. An <code>Array</code> is one.</li></ul>`,
      examples: [
        { code: sw`
func firstTwo<C: Collection>(_ c: C) -> [C.Element] { Array(c.prefix(2)) }
print(firstTwo([7, 3, 5]), firstTwo("Heron"), firstTwo(1...9))` }
      ]
    },
    {
      heading: 'What for does',
      html: `
        <p>A loop asks for an <b>iterator</b> and calls <code>next()</code> until <code>nil</code> comes. You can do that yourself.</p>`,
      examples: [
        { code: sw`
var iterator = ["Heron", "Tern"].makeIterator()
while let boat = iterator.next() { print(boat) }
print(iterator.next() == nil)` }
      ]
    },
    {
      heading: 'Your own sequence',
      html: `
        <p>A type that is <code>Sequence</code> and <code>IteratorProtocol</code> at once needs just one method. It gets <code>map</code>, <code>filter</code>, <code>prefix</code> and dozens more for free.</p>`,
      examples: [
        { code: sw`
struct Countdown: Sequence, IteratorProtocol {
    var n: Int
    mutating func next() -> Int? {
        guard n > 0 else { return nil }
        defer { n -= 1 }
        return n
    }
}
for i in Countdown(n: 3) { print(i, terminator: " ") }
print(Countdown(n: 5).filter { $0 % 2 == 1 }, Countdown(n: 4).reduce(0, +))` }
      ]
    },
    {
      heading: 'Sequences without a type',
      html: `
        <p><code>sequence(first:next:)</code> makes one from a rule. <code>zip</code>, <code>stride</code> and <code>repeatElement</code> make sequences too.</p>`,
      examples: [
        { code: sw`
for depth in sequence(first: 100, next: { $0 > 10 ? $0 / 2 : nil }) { print(depth, terminator: " ") }
print()` }
      ]
    },
    {
      heading: 'Your own collection',
      html: `
        <p>A collection needs a start, an end, the next index and a subscript. If your data sits in an array, pass everything on.</p>`,
      examples: [
        { code: sw`
struct Fleet: RandomAccessCollection {
    private var boats: [String]
    init(_ boats: [String]) { self.boats = boats }
    var startIndex: Int { boats.startIndex }
    var endIndex: Int { boats.endIndex }
    subscript(i: Int) -> String { boats[i] }
}
let fleet = Fleet(["Heron", "Tern", "Kong"])
print(fleet.count, fleet[1], fleet.last ?? "", fleet.reversed().first ?? "", fleet.map(\.count))` }
      ],
      tip: 'Do not walk through an unknown <code>Sequence</code> twice. It may be used up after the first time. If you need it twice, ask for a <code>Collection</code>.'
    }
  ],
  exercises: [
    {
      id: 'sq-even',
      title: 'Only even numbers',
      instructions: `<p>Write a sequence <code>Evens</code> that gives 2, 4, 6 … up to <code>limit</code>.</p>`,
      starter: sw`
struct Evens: Sequence, IteratorProtocol {
    let limit: Int
    private var current = 0
    init(limit: Int) { self.limit = limit }

    mutating func next() -> Int? {
        return nil
    }
}`,
      hint: 'current += 2, then return current <= limit ? current : nil',
      solution: sw`
struct Evens: Sequence, IteratorProtocol {
    let limit: Int
    private var current = 0
    init(limit: Int) { self.limit = limit }

    mutating func next() -> Int? {
        current += 2
        return current <= limit ? current : nil
    }
}`,
      tests: sw`
test("to 7") { expect(Array(Evens(limit: 7)), [2, 4, 6]) }
test("to 8") { expect(Evens(limit: 8).map { $0 * 10 }, [20, 40, 60, 80]) }
test("to 1") { expect(Array(Evens(limit: 1)), []) }`
    },
    {
      id: 'sq-ext',
      title: 'For every collection',
      instructions: `<p>Write <code>everyOther()</code> as an extension of <code>Sequence</code>: the 1st, 3rd, 5th … element as an array.</p>`,
      starter: sw`
extension Sequence {
    func everyOther() -> [Element] {
        return []
    }
}`,
      hint: 'enumerated().filter { $0.offset % 2 == 0 }.map(\\.element)',
      solution: sw`
extension Sequence {
    func everyOther() -> [Element] {
        enumerated().filter { $0.offset % 2 == 0 }.map(\.element)
    }
}`,
      tests: sw`
test("an array") { expect([1, 2, 3, 4, 5].everyOther(), [1, 3, 5]) }
test("a text") { expect(String("Heron".everyOther()), "Hrn") }
test("a range") { expect((1...4).everyOther(), [1, 3]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>next()</code> return at the end?', options: ['0', 'An error', '<code>nil</code>', 'The first element'], answer: 2, explain: 'A <code>for</code> loop stops there.' },
    { q: 'What can a <code>Collection</code> do that a <code>Sequence</code> need not?', options: ['Be walked through several times, with indices', 'Hold texts', 'Use <code>map</code>', 'Be empty'], answer: 0, explain: 'A sequence may be used up after one walk.' },
    { q: 'Why is <code>text.count</code> slower than <code>array.count</code>?', options: ['Texts are longer', 'A text is not random access, so it has to be walked through', 'It is not slower', 'Because of the letters'], answer: 1, explain: 'Characters have different sizes.' },
    { q: 'What do you get for free from <code>Sequence</code>?', options: ['Nothing', '<code>map</code>, <code>filter</code>, <code>reduce</code> and many more', 'An index', 'Sorting in place'], answer: 1, explain: 'They come from extensions of the protocol.' }
  ],
  project: {
    id: 'sq-ring',
    title: 'Project: the round trip',
    instructions: `<p>A ferry sails in a circle: after the last port comes the first again. Write a struct <code>Route</code>, a <code>Sequence</code> over the ports that never ends (it has at least one port), and a second type <code>RoundTrip</code>, a <code>RandomAccessCollection</code>, whose elements are the pairs <code>(from: String, to: String)</code> of all legs, also from the last to the first port.</p>`,
    starter: sw`
struct Route: Sequence {
    let ports: [String]
}
struct RoundTrip: RandomAccessCollection {
    let ports: [String]
}`,
    hint: 'Route: func makeIterator() -> AnyIterator<String> { var i = 0; return AnyIterator { defer { i += 1 }; return ports[i % ports.count] } }. RoundTrip: startIndex 0, endIndex ports.count.',
    solution: sw`
struct Route: Sequence {
    let ports: [String]
    func makeIterator() -> AnyIterator<String> {
        var i = 0
        return AnyIterator {
            defer { i += 1 }
            return ports[i % ports.count]
        }
    }
}
struct RoundTrip: RandomAccessCollection {
    let ports: [String]
    var startIndex: Int { 0 }
    var endIndex: Int { ports.count }
    subscript(i: Int) -> (from: String, to: String) {
        (ports[i], ports[(i + 1) % ports.count])
    }
}`,
    tests: sw`
test("route") { expect(Array(Route(ports: ["A", "B", "C"]).prefix(7)), ["A", "B", "C", "A", "B", "C", "A"]); expect(Array(Route(ports: ["X"]).prefix(2)), ["X", "X"]) }
test("from the start again") { let r = Route(ports: ["A", "B"]); _ = Array(r.prefix(1)); expect(Array(r.prefix(1)), ["A"]) }
test("legs") { let t = RoundTrip(ports: ["A", "B", "C"]); expect(t.count, 3); expect(t.map { $0.from + $0.to }, ["AB", "BC", "CA"]); expect(t.last?.to, "A") }`
  }
});
