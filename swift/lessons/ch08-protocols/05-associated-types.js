window.LESSONS.push({
  id: 'associated-types',
  title: 'Associated Types',
  summary: 'A protocol with a gap that each type fills in.',
  sections: [
    {
      heading: 'Containers for one kind of cargo',
      html: `
        <p>A fridge container holds fish, a tank holds oil. Both can do the same: put something in, take something out. But <b>what</b> it is differs. The protocol leaves a gap for that: an <b>associated type</b>.</p>
        <p>Usually Swift works out the type from your methods. You can also write it down: <code>typealias Item = String</code>.</p>`,
      examples: [
        { code: sw`
protocol Container {
    associatedtype Item
    var items: [Item] { get }
    mutating func add(_ item: Item)
}
struct FishBox: Container {
    var items: [String] = []                    // so Item is String
    mutating func add(_ item: String) { items.append(item) }
}
struct OilTank: Container {
    var items: [Double] = []                    // so Item is Double
    mutating func add(_ item: Double) { items.append(item) }
}
var box = FishBox()
box.add("cod")
print(box.items)` }
      ]
    },
    {
      heading: 'Extensions with the gap',
      html: `
        <p>In an extension you simply use <code>Item</code>, whatever it will be. With <code>where</code>, you say what must be true of it.</p>`,
      examples: [
        { code: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
extension Container {
    var count: Int { items.count }
}
extension Container where Item: Numeric {
    var total: Item { items.reduce(0, +) }
}
struct Tank: Container { var items = [2.5, 4.0] }
struct Box: Container { var items = ["cod", "herring"] }
print(Tank().total, Box().count)` },
        { caption: 'No total for texts:', expectError: true, code: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
extension Container where Item: Numeric {
    var total: Item { items.reduce(0, +) }
}
struct Box: Container { var items = ["cod", "herring"] }
print(Box().total)` }
      ]
    },
    {
      heading: 'Conditions in the protocol',
      html: `
        <p>The gap can have a condition from the start: <code>associatedtype Item: Equatable</code>. Then only types that can be compared fit, and the extension may use <code>==</code>.</p>`,
      examples: [
        { code: sw`
protocol Rack {
    associatedtype Item: Equatable
    var items: [Item] { get }
}
extension Rack { func has(_ item: Item) -> Bool { items.contains(item) } }
struct KeyRack: Rack { let items = [101, 102] }
print(KeyRack().has(102), KeyRack().has(7))` }
      ]
    },
    {
      heading: 'Functions with such a protocol',
      html: `
        <p>A function can accept any container and still return exactly what is inside. The type parameter <code>C</code> (Chapter 9) knows its <code>Item</code>.</p>`,
      examples: [
        { code: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
struct Box: Container { var items = ["cod", "herring"] }

func last<C: Container>(in container: C) -> C.Item? { container.items.last }
print(last(in: Box())?.uppercased() ?? "empty")       // a String, not Any` }
      ]
    },
    {
      heading: 'Self, the type itself',
      html: `
        <p><code>Self</code> in a protocol means "the type that follows it". <code>Equatable</code> uses it: a boat is compared with a boat, never with a crate.</p>`,
      examples: [
        { code: sw`
protocol Copyable2 { func twin() -> Self }
struct Chart: Copyable2 { var name = "north"; func twin() -> Chart { self } }
print(Chart().twin().name)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'at-shelf',
      title: 'Fill the gap',
      instructions: `<p>Write <code>NumberShelf</code> for <code>Int</code> and <code>NameShelf</code> for <code>String</code>, both following <code>Shelf</code>.</p>`,
      starter: sw`
protocol Shelf {
    associatedtype Item
    mutating func put(_ item: Item)
    func top() -> Item?
}`,
      hint: 'struct NumberShelf: Shelf { private var all: [Int] = []; init() {}; … }',
      solution: sw`
protocol Shelf {
    associatedtype Item
    mutating func put(_ item: Item)
    func top() -> Item?
}
struct NumberShelf: Shelf {
    private var all: [Int] = []
    init() {}
    mutating func put(_ item: Int) { all.append(item) }
    func top() -> Int? { all.last }
}
struct NameShelf: Shelf {
    private var all: [String] = []
    init() {}
    mutating func put(_ item: String) { all.append(item) }
    func top() -> String? { all.last }
}`,
      tests: sw`
test("numbers") { var s = NumberShelf(); expect(s.top() == nil, "It starts empty."); s.put(4); s.put(7); expect(s.top(), 7) }
test("names") { var s = NameShelf(); s.put("Ada"); expect(s.top(), "Ada") }
test("the protocol") { func check<S: Shelf>(_: S) {}; check(NumberShelf()); check(NameShelf()) }`
    },
    {
      id: 'at-where',
      title: 'Only for texts',
      instructions: `<p>Give <code>Container</code> an extension that exists only when <code>Item</code> is <code>String</code>: <code>line</code> puts all items together with <code>, </code>.</p>`,
      starter: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
struct Box: Container { var items: [String] }
struct Tank: Container { var items: [Double] }`,
      hint: 'extension Container where Item == String',
      solution: sw`
protocol Container { associatedtype Item; var items: [Item] { get } }
struct Box: Container { var items: [String] }
struct Tank: Container { var items: [Double] }

extension Container where Item == String {
    var line: String { items.joined(separator: ", ") }
}`,
      tests: sw`
test("the line") { expect(Box(items: ["cod", "herring"]).line, "cod, herring") }
test("only texts") { uses(#"where\s+Item\s*==\s*String"#, "Use where Item == String.") }`
    }
  ],
  quiz: [
    { q: 'What is an associated type?', options: ['The parent of a type', 'A gap in a protocol that every type fills with its own type', 'An optional type', 'A type from another module'], answer: 1, explain: 'For <code>Sequence</code> it is <code>Element</code>.' },
    { q: 'Who decides what <code>Item</code> is?', options: ['The protocol', 'The type that follows the protocol', 'The caller', 'The compiler, at random'], answer: 1, explain: 'Usually without writing it: Swift sees it in the methods.' },
    { q: 'What does <code>Self</code> mean in a protocol?', options: ['The protocol', 'The type that follows it', 'The current value', 'Any type'], answer: 1, explain: '<code>self</code> with a small letter is the value.' },
    { q: '<code>extension Container where Item: Numeric</code>. Who gets it?', options: ['All containers', 'Only containers whose items are numbers', 'Nobody', 'Only <code>OilTank</code>'], answer: 1, explain: 'For others, the method does not exist, and the compiler says so.' }
  ],
  project: {
    id: 'at-cache',
    title: 'Project: a store for everything',
    instructions: `<p>Write a protocol <code>Store</code> with two gaps, <code>Key: Hashable</code> and <code>Value</code>, and:</p>
      <ul><li><code>value(for key: Key) -&gt; Value?</code></li><li><code>mutating set(_ value: Value, for key: Key)</code></li></ul>
      <p>In an extension, add <code>mutating value(for:orMake:) -&gt; Value</code>, which gives the stored value or makes one with a closure and stores it. Then write <code>MemoryStore</code> (from <code>String</code> to <code>Int</code>, with a dictionary) and <code>LastOnly</code> (from <code>Int</code> to <code>String</code>), which remembers <b>only the last</b> pair.</p>`,
    starter: sw`
protocol Store {
}`,
    hint: 'mutating func value(for key: Key, orMake make: () -> Value) -> Value { if let old = value(for: key) { return old } … }',
    solution: sw`
protocol Store {
    associatedtype Key: Hashable
    associatedtype Value
    func value(for key: Key) -> Value?
    mutating func set(_ value: Value, for key: Key)
}
extension Store {
    mutating func value(for key: Key, orMake make: () -> Value) -> Value {
        if let old = value(for: key) { return old }
        let new = make()
        set(new, for: key)
        return new
    }
}
struct MemoryStore: Store {
    private var all: [String: Int] = [:]
    init() {}
    func value(for key: String) -> Int? { all[key] }
    mutating func set(_ value: Int, for key: String) { all[key] = value }
}
struct LastOnly: Store {
    private var last: (key: Int, value: String)?
    init() {}
    func value(for key: Int) -> String? { last?.key == key ? last?.value : nil }
    mutating func set(_ value: String, for key: Int) { last = (key, value) }
}`,
    tests: sw`
test("memory") { var s = MemoryStore(); s.set(4, for: "a"); expect(s.value(for: "a"), 4); expect(s.value(for: "b") == nil, "b was never stored.") }
test("make it once") { var s = MemoryStore(); var runs = 0; for _ in 1...3 { expect(s.value(for: "x") { runs += 1; return 9 }, 9) }; expect(runs, 1) }
test("last only") { var s = LastOnly(); s.set("one", for: 1); s.set("two", for: 2); expect(s.value(for: 1) == nil, "Only the last pair is kept."); expect(s.value(for: 1) { "again" }, "again"); expect(s.value(for: 2) == nil, "2 was replaced.") }`
  }
});
