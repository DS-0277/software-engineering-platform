window.LESSONS.push({
  id: 'cap-inventory',
  title: 'Typed Inventory',
  summary: 'A store that cannot mix up its shelves. Protocols and generics at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A warehouse for ropes, lamps and much more. It should work for <b>any</b> kind of thing, and the compiler should notice when somebody asks for a lamp with the number of a rope.</p>`
    },
    {
      heading: 'An identifier with a type',
      html: `
        <p>If all numbers are <code>Int</code>, they can be mixed up. So the number carries along what it belongs to. The type parameter is never stored. It is there only for the compiler and is called a <b>phantom type</b>.</p>
        <p>At run time this costs nothing: an <code>ID&lt;Rope&gt;</code> is only an <code>Int</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
struct ID<Thing>: Hashable { let number: Int }
struct Rope { let id: ID<Rope> }
struct Lamp { let id: ID<Lamp> }

func find(_ id: ID<Lamp>) { print("lamp", id.number) }
let rope = Rope(id: ID(number: 7))
find(rope.id)` }
      ]
    },
    {
      heading: 'What must a thing be able to do?',
      html: `
        <p>A protocol says what the store needs, and nothing more: an identifier, a name and a price.</p>`,
      examples: [
        { code: sw`
struct ID<Thing>: Hashable { let number: Int }
protocol Stockable: Equatable, Sendable {
    var id: ID<Self> { get }
    var name: String { get }
    var price: Int { get }
}
struct Rope: Stockable { let id: ID<Rope>, name: String, price: Int, metres: Int }

struct Store<Item: Stockable> {
    private var items: [ID<Item>: (item: Item, count: Int)] = [:]
    init() {}
    mutating func add(_ item: Item, _ n: Int) { items[item.id, default: (item, 0)].count += n }
    subscript(id: ID<Item>) -> Item? { items[id]?.item }
    var worth: Int { items.values.reduce(0) { $0 + $1.item.price * $1.count } }
}
var ropes = Store<Rope>()
ropes.add(Rope(id: ID(number: 1), name: "thin", price: 90, metres: 20), 3)
print(ropes[ID(number: 1)]?.metres ?? 0, ropes.worth)` }
      ]
    },
    {
      heading: 'Filters that can be put together',
      html: `
        <p>A filter is a value too: a struct with a closure. With <code>&amp;&amp;</code> and <code>||</code> for filters, conditions can be combined like building blocks. This needs what you learned about operators and closures.</p>`,
      examples: [
        { code: sw`
struct Filter<Item> {
    let matches: (Item) -> Bool
    static func && (a: Filter, b: Filter) -> Filter { Filter { a.matches($0) && b.matches($0) } }
    static prefix func ! (a: Filter) -> Filter { Filter { !a.matches($0) } }
}
let even = Filter<Int> { $0 % 2 == 0 }
let big = Filter<Int> { $0 > 10 }
print([4, 12, 13].filter((even && !big).matches))` }
      ]
    },
    {
      heading: 'Different stores in one list',
      html: `
        <p>A <code>Store&lt;Rope&gt;</code> and a <code>Store&lt;Lamp&gt;</code> are different types. If the owner wants to see a list of all stores, you need <code>any</code> of a small protocol that has only what all have in common.</p>`,
      tip: 'Write the calls first, as you would like to read them. Then look for the types that make them possible.'
    }
  ],
  exercises: [
    {
      id: 'iv-id',
      title: 'Milestone 1: the store',
      instructions: `<p>Write <code>ID&lt;Thing&gt;</code>, the protocol <code>Stockable</code> (see above) and <code>struct Store&lt;Item: Stockable&gt;</code>:</p>
        <ul><li><code>add(_ item: Item, count: Int)</code>: new, or more of the same (the newer item replaces the old data)</li><li><code>remove(_ id: ID&lt;Item&gt;, count: Int) throws(StockError)</code>: <code>unknown</code> or <code>tooFew(left: 2)</code>; then nothing changes. At 0, the item stays in the store.</li><li><code>count(of:)</code>: 0 for unknown things. <code>subscript(id)</code>: the item or <code>nil</code>.</li></ul>`,
      starter: sw`
enum StockError: Error, Equatable { case unknown, tooFew(left: Int) }`,
      hint: 'private var shelves: [ID<Item>: Shelf], where Shelf is a small struct with item and count.',
      solution: sw`
enum StockError: Error, Equatable { case unknown, tooFew(left: Int) }

struct ID<Thing>: Hashable, Sendable { let number: Int }
protocol Stockable: Equatable, Sendable {
    var id: ID<Self> { get }
    var name: String { get }
    var price: Int { get }
}
struct Store<Item: Stockable> {
    private struct Shelf { var item: Item, count: Int }
    private var shelves: [ID<Item>: Shelf] = [:]
    init() {}

    mutating func add(_ item: Item, count: Int) {
        shelves[item.id] = Shelf(item: item, count: self.count(of: item.id) + count)
    }
    mutating func remove(_ id: ID<Item>, count: Int) throws(StockError) {
        guard let shelf = shelves[id] else { throw .unknown }
        guard shelf.count >= count else { throw .tooFew(left: shelf.count) }
        shelves[id]!.count -= count
    }
    func count(of id: ID<Item>) -> Int { shelves[id]?.count ?? 0 }
    subscript(id: ID<Item>) -> Item? { shelves[id]?.item }
}`,
      tests: sw`
struct Lamp: Stockable { let id: ID<Lamp>, name: String, price: Int }
let lamp = Lamp(id: ID(number: 1), name: "storm", price: 200)
test("add and find") { var s = Store<Lamp>(); s.add(lamp, count: 2); s.add(Lamp(id: ID(number: 1), name: "storm 2", price: 220), count: 1); expect(s.count(of: lamp.id), 3); expect(s[lamp.id]?.price, 220); expect(s.count(of: ID(number: 9)), 0) }
test("take out") { var s = Store<Lamp>(); s.add(lamp, count: 2); var seen: StockError?; do { try s.remove(lamp.id, count: 3) } catch { seen = error as? StockError }; expect(seen, .tooFew(left: 2)); expect(s.count(of: lamp.id), 2); do { try s.remove(ID(number: 5), count: 1) } catch { seen = error as? StockError }; expect(seen, .unknown); try s.remove(lamp.id, count: 2); expect(s.count(of: lamp.id), 0); expect(s[lamp.id] != nil, "The lamp stays known.") }`
    },
    {
      id: 'iv-filter',
      title: 'Milestone 2: filters',
      instructions: `<p>Write a generic <code>struct Filter&lt;Item&gt;</code> with <code>matches</code>, the operators <code>&amp;&amp;</code>, <code>||</code> and <code>!</code>, and two makers:</p>
        <ul><li><code>static func atMost&lt;V: Comparable&gt;(_ path: KeyPath&lt;Item, V&gt; &amp; Sendable, _ limit: V)</code></li><li><code>static func equals&lt;V: Equatable&gt;(_ path: KeyPath&lt;Item, V&gt; &amp; Sendable, _ value: V)</code></li></ul>
        <p>You may simply write <code>KeyPath&lt;Item, V&gt;</code> as well.</p>`,
      starter: sw`
struct Filter<Item> {
    let matches: (Item) -> Bool
}`,
      hint: 'static func atMost<V: Comparable>(_ path: KeyPath<Item, V>, _ limit: V) -> Filter { Filter { $0[keyPath: path] <= limit } }',
      solution: sw`
struct Filter<Item> {
    let matches: (Item) -> Bool

    static func && (a: Filter, b: Filter) -> Filter { Filter { a.matches($0) && b.matches($0) } }
    static func || (a: Filter, b: Filter) -> Filter { Filter { a.matches($0) || b.matches($0) } }
    static prefix func ! (a: Filter) -> Filter { Filter { !a.matches($0) } }

    static func atMost<V: Comparable>(_ path: KeyPath<Item, V>, _ limit: V) -> Filter {
        Filter { $0[keyPath: path] <= limit }
    }
    static func equals<V: Equatable>(_ path: KeyPath<Item, V>, _ value: V) -> Filter {
        Filter { $0[keyPath: path] == value }
    }
}`,
      tests: sw`
struct Rope { let metres: Int, colour: String }
let all = [Rope(metres: 10, colour: "red"), Rope(metres: 30, colour: "red"), Rope(metres: 50, colour: "blue")]
func pick(_ f: Filter<Rope>) -> [Int] { all.filter(f.matches).map(\.metres) }
test("single ones") { expect(pick(.atMost(\.metres, 30)), [10, 30]); expect(pick(.equals(\.colour, "blue")), [50]) }
test("combined") { expect(pick(.atMost(\.metres, 30) && .equals(\.colour, "red") && !.equals(\.metres, 10)), [30]); expect(pick(.equals(\.colour, "blue") || .atMost(\.metres, 10)), [10, 50]) }`
    }
  ],
  quiz: [
    { q: 'What is a phantom type?', options: ['A type without a name', 'A type parameter that is not stored and only helps the compiler', 'An error', 'A deleted type'], answer: 1, explain: '<code>ID&lt;Rope&gt;</code> and <code>ID&lt;Lamp&gt;</code> cannot be mixed up.' },
    { q: 'Why does the warehouse need <code>any Listing</code>?', options: ['For speed', 'The stores have different types and should stand in one list', 'Because of <code>Equatable</code>', 'It is shorter'], answer: 1, explain: '<code>[Store]</code> alone is not possible, because <code>Store</code> needs its parameter.' },
    { q: 'What does <code>move</code> guarantee through its signature?', options: ['That there is enough', 'That both stores hold the same kind of thing', 'That it is fast', 'Nothing'], answer: 1, explain: 'Both are <code>Store&lt;Item&gt;</code> with the same <code>Item</code>.' },
    { q: 'Why is a filter a struct and not just a closure?', options: ['Closures cannot filter', 'So it can have operators and makers of its own', 'To save memory', 'Because of <code>Sendable</code>'], answer: 1, explain: '<code>.atMost(\\.price, 200) &amp;&amp; !…</code> reads almost like a sentence.' }
  ],
  project: {
    id: 'iv-project',
    title: 'Capstone: the warehouse',
    instructions: `<p>Build on both milestones:</p>
      <ul><li><code>Store</code> also gets a <code>name</code>, <code>find(_ filter: Filter&lt;Item&gt;) -&gt; [Item]</code> (sorted by name, only what is in stock) and <code>worth</code> (price times number)</li><li><code>protocol Listing</code> with <code>name</code>, <code>worth</code> and <code>lines: [String]</code>. <code>Store</code> follows it; a line reads <code>storm lamp x2 = 400</code>, sorted by name, also with <code>x0</code>.</li><li><code>struct Warehouse</code> with <code>stores: [any Listing]</code> and <code>report() -&gt; String</code>: for each store <code>Lamps (400)</code> and its lines, each moved in by two spaces; the stores with the highest worth first. At the end <code>total 850</code>.</li><li><code>move(_ id: ID&lt;Item&gt;, count: Int, from: inout Store&lt;Item&gt;, to: inout Store&lt;Item&gt;) throws(StockError)</code>: works for every kind of thing, and never for two different kinds</li></ul>`,
    starter: sw`
enum StockError: Error, Equatable { case unknown, tooFew(left: Int) }`,
    hint: 'move: guard let item = from[id] else { throw .unknown }; try from.remove(id, count: count); to.add(item, count: count)',
    solution: sw`
enum StockError: Error, Equatable { case unknown, tooFew(left: Int) }

struct ID<Thing>: Hashable, Sendable { let number: Int }
protocol Stockable: Equatable, Sendable {
    var id: ID<Self> { get }
    var name: String { get }
    var price: Int { get }
}
struct Filter<Item> {
    let matches: (Item) -> Bool

    static func && (a: Filter, b: Filter) -> Filter { Filter { a.matches($0) && b.matches($0) } }
    static func || (a: Filter, b: Filter) -> Filter { Filter { a.matches($0) || b.matches($0) } }
    static prefix func ! (a: Filter) -> Filter { Filter { !a.matches($0) } }

    static func atMost<V: Comparable>(_ path: KeyPath<Item, V>, _ limit: V) -> Filter {
        Filter { $0[keyPath: path] <= limit }
    }
    static func equals<V: Equatable>(_ path: KeyPath<Item, V>, _ value: V) -> Filter {
        Filter { $0[keyPath: path] == value }
    }
}
protocol Listing {
    var name: String { get }
    var worth: Int { get }
    var lines: [String] { get }
}
struct Store<Item: Stockable>: Listing {
    private struct Shelf { var item: Item, count: Int }
    private var shelves: [ID<Item>: Shelf] = [:]
    let name: String
    init(name: String) { self.name = name }

    mutating func add(_ item: Item, count: Int) {
        shelves[item.id] = Shelf(item: item, count: self.count(of: item.id) + count)
    }
    mutating func remove(_ id: ID<Item>, count: Int) throws(StockError) {
        guard let shelf = shelves[id] else { throw .unknown }
        guard shelf.count >= count else { throw .tooFew(left: shelf.count) }
        shelves[id]!.count -= count
    }
    func count(of id: ID<Item>) -> Int { shelves[id]?.count ?? 0 }
    subscript(id: ID<Item>) -> Item? { shelves[id]?.item }

    private var sorted: [Shelf] { shelves.values.sorted { $0.item.name < $1.item.name } }
    func find(_ filter: Filter<Item>) -> [Item] {
        sorted.filter { $0.count > 0 && filter.matches($0.item) }.map(\.item)
    }
    var worth: Int { shelves.values.reduce(0) { $0 + $1.item.price * $1.count } }
    var lines: [String] { sorted.map { "\($0.item.name) x\($0.count) = \($0.item.price * $0.count)" } }
}
struct Warehouse {
    var stores: [any Listing]
    func report() -> String {
        var all: [String] = []
        for store in stores.sorted(by: { $0.worth > $1.worth }) {
            all.append("\(store.name) (\(store.worth))")
            all += store.lines.map { "  " + $0 }
        }
        all.append("total \(stores.reduce(0) { $0 + $1.worth })")
        return all.joined(separator: "\n")
    }
}
func move<Item>(_ id: ID<Item>, count: Int, from: inout Store<Item>, to: inout Store<Item>) throws(StockError) {
    guard let item = from[id] else { throw .unknown }
    try from.remove(id, count: count)
    to.add(item, count: count)
}`,
    tests: sw`
struct Lamp: Stockable { let id: ID<Lamp>, name: String, price: Int, isLit = false }
struct Rope: Stockable { let id: ID<Rope>, name: String, price: Int, metres: Int }
func lamps() -> Store<Lamp> { var s = Store<Lamp>(name: "Lamps"); s.add(Lamp(id: ID(number: 1), name: "storm lamp", price: 200), count: 2); s.add(Lamp(id: ID(number: 2), name: "candle", price: 5), count: 0); return s }
func ropes() -> Store<Rope> { var s = Store<Rope>(name: "Ropes"); s.add(Rope(id: ID(number: 1), name: "thin", price: 90, metres: 20), count: 5); s.add(Rope(id: ID(number: 2), name: "thick", price: 150, metres: 10), count: 1); return s }
test("the report") { expect(Warehouse(stores: [lamps(), ropes()]).report(), "Ropes (600)\n  thick x1 = 150\n  thin x5 = 450\nLamps (400)\n  candle x0 = 0\n  storm lamp x2 = 400\ntotal 1000"); expect(Warehouse(stores: []).report(), "total 0") }
test("find") { expect(ropes().find(.atMost(\.price, 200)).map(\.name), ["thick", "thin"]); expect(ropes().find(.atMost(\.price, 200) && !.equals(\.metres, 10)).map(\.name), ["thin"]); expect(lamps().find(.atMost(\.price, 10)).count, 0, "There are no candles in stock.") }
test("move") { var a = ropes(), b = Store<Rope>(name: "Boat"); try move(ID(number: 1), count: 2, from: &a, to: &b); expect([a.count(of: ID(number: 1)), b.count(of: ID(number: 1))], [3, 2]); var seen: StockError?; do { try move(ID(number: 1), count: 9, from: &a, to: &b) } catch { seen = error as? StockError }; expect(seen, .tooFew(left: 3)); expect(b.count(of: ID(number: 1)), 2) }`
  }
});
