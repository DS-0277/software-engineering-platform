window.LESSONS.push({
  id: 'extensions',
  title: 'Extensions',
  summary: 'Add abilities to a type, even to one that is not yours.',
  sections: [
    {
      heading: 'More for an existing type',
      html: `
        <p>An extension adds methods, computed properties and initializers. It also works with <code>Int</code> or <code>String</code>. The old code is not touched.</p>`,
      examples: [
        { code: sw`
extension Int {
    var isEven: Bool { self % 2 == 0 }
    func times(_ work: () -> Void) { for _ in 0..<self { work() } }
}
extension String {
    var firstWord: String { String(split(separator: " ").first ?? "") }
}
print(4.isEven, 7.isEven, "MS Heron".firstWord)
3.times { print("~", terminator: " ") }
print()` }
      ]
    },
    {
      heading: 'What does not work',
      html: `
        <p>An extension cannot add <b>stored</b> properties. The size of a type is fixed where it is declared.</p>`,
      examples: [
        { expectError: true, code: sw`
extension Int {
    var note = "hello"
}
print(4.note)` }
      ]
    },
    {
      heading: 'Keeping order in your own types',
      html: `
        <p>Many projects write the data in the type itself, and each topic in its own extension. The free initializer of a struct stays when you put your own into an extension.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; var seats: Int }

// MARK: Making one
extension Boat {
    init?(line: String) {
        let parts = line.split(separator: ":")
        guard parts.count == 2, let seats = Int(parts[1]) else { return nil }
        self.init(name: String(parts[0]), seats: seats)
    }
}
// MARK: Showing it
extension Boat: CustomStringConvertible {
    var description: String { "\(name) (\(seats))" }
}
print(Boat(name: "Tern", seats: 2), Boat(line: "Heron:4")!)` }
      ]
    },
    {
      heading: 'Following a protocol later',
      html: `
        <p>As in the example above, an extension can also add a protocol. So your protocol can be followed by types that were written long before it.</p>`,
      examples: [
        { code: sw`
protocol Weighable { var kilos: Double { get } }
extension Int: Weighable { var kilos: Double { Double(self) } }
extension String: Weighable { var kilos: Double { Double(count) / 100 } }

let load: [any Weighable] = [40, "a letter", 12]
print(load.reduce(0) { $0 + $1.kilos })` }
      ]
    },
    {
      heading: 'Only for some',
      html: `
        <p>With <code>where</code>, an extension applies only when the type inside fits.</p>`,
      examples: [
        { code: sw`
extension Array where Element == Int {
    var total: Int { reduce(0, +) }
}
extension Array where Element: Equatable {
    func allSame() -> Bool { allSatisfy { $0 == first } }
}
print([1, 2, 3].total, ["a", "a"].allSame(), [1, 2].allSame())` }
      ],
      tip: 'If <b>both</b> the protocol and the type come from somewhere else, Swift warns you: the owner might add the same thing one day. Write <code>extension Int: @retroactive SomeProtocol</code> only if you accept that risk.'
    }
  ],
  exercises: [
    {
      id: 'ex-clamp',
      title: 'Keep it in the range',
      instructions: `<p>Give <code>Int</code> a method <code>clamped(to:)</code>: <code>150.clamped(to: 0...100)</code> is 100.</p>`,
      starter: sw`
`,
      hint: 'Swift.min(Swift.max(self, range.lowerBound), range.upperBound). Inside Int, min alone would mean Int.min.',
      solution: sw`
extension Int {
    func clamped(to range: ClosedRange<Int>) -> Int {
        Swift.min(Swift.max(self, range.lowerBound), range.upperBound)
    }
}`,
      tests: sw`
test("all sides") { expect(150.clamped(to: 0...100), 100); expect((-3).clamped(to: 0...100), 0); expect(7.clamped(to: 0...100), 7) }`
    },
    {
      id: 'ex-show',
      title: 'A readable boat',
      instructions: `<p><code>print(boat)</code> should show <code>Heron: 4 seats</code>. Do it in an extension with <code>CustomStringConvertible</code>.</p>`,
      starter: sw`
struct Boat { let name: String; let seats: Int }

let boat = Boat(name: "Heron", seats: 4)
print(boat)`,
      hint: 'var description: String { … }',
      solution: sw`
struct Boat { let name: String; let seats: Int }

extension Boat: CustomStringConvertible {
    var description: String { "\(name): \(seats) seats" }
}
let boat = Boat(name: "Heron", seats: 4)
print(boat)`,
      tests: sw`
test("the output") { expect(output, "Heron: 4 seats") }
test("an extension") { uses(#"extension\s+Boat"#, "Do it in an extension.") }`
    }
  ],
  quiz: [
    { q: 'What can an extension not add?', options: ['Methods', 'Computed properties', 'Stored properties', 'Initializers'], answer: 2, explain: 'The memory of a value is fixed by its declaration.' },
    { q: 'May you extend <code>String</code>?', options: ['Yes, also types from Swift itself', 'No', 'Only in a subclass', 'Only in one file'], answer: 0, explain: 'The addition is visible in your module.' },
    { q: 'Why put your own init for a struct into an extension?', options: ['It is required', 'The free memberwise initializer stays', 'It gets faster', 'Then it may return <code>nil</code>'], answer: 1, explain: 'An init in the struct itself replaces the free one.' },
    { q: '<code>extension Array where Element == Int</code>. For which arrays?', options: ['All', 'Only arrays of <code>Int</code>', 'All arrays of numbers', 'Empty ones'], answer: 1, explain: '<code>where Element: Numeric</code> would allow more kinds of numbers.' }
  ],
  project: {
    id: 'ex-text',
    title: 'Project: helpers for text',
    instructions: `<p>Extend <code>String</code> with what a harbour office needs:</p>
      <ul><li><code>isBoatCode</code>: two capital letters followed by exactly 3 digits, for example <code>NO123</code></li><li><code>masked</code>: only the last 4 characters stay visible, <code>*****6789</code>; short texts stay as they are</li><li><code>words</code>: the number of words</li><li><code>padded(to width: Int) -&gt; String</code>: spaces at the end up to this width</li></ul>
      <p>And <code>Collection</code>, but only when the elements are <code>String</code>: <code>table(width: Int) -&gt; String</code>, which pads all but the last text and puts them together.</p>`,
    starter: sw`
extension String {
}`,
    hint: 'For the code: count == 5, prefix(2).allSatisfy { ("A"..."Z").contains($0) }, dropFirst(2).allSatisfy(\\.isNumber)',
    solution: sw`
extension String {
    var isBoatCode: Bool {
        count == 5
            && prefix(2).allSatisfy { ("A"..."Z").contains($0) }
            && dropFirst(2).allSatisfy { ("0"..."9").contains($0) }
    }
    var masked: String {
        guard count > 4 else { return self }
        return String(repeating: "*", count: count - 4) + suffix(4)
    }
    var words: Int { split(separator: " ").count }
    func padded(to width: Int) -> String {
        self + String(repeating: " ", count: max(0, width - count))
    }
}
extension Collection where Element == String {
    func table(width: Int) -> String {
        dropLast().map { $0.padded(to: width) }.joined() + (Array(self).last ?? "")
    }
}`,
    tests: sw`
test("codes") { expect(["NO123", "no123", "NO12", "NO1234", "N1234"].map(\.isBoatCode), [true, false, false, false, false]) }
test("masked") { expect("123456789".masked, "*****6789"); expect("123".masked, "123") }
test("words and padding") { expect("the old  ferry".words, 3); expect("ab".padded(to: 4) + "|", "ab  |"); expect("abcdef".padded(to: 4), "abcdef") }
test("table") { expect(["Oslo", "240", "ok"].table(width: 6), "Oslo  240   ok") }`
  }
});
