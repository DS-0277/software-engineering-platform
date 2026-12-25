window.LESSONS.push({
  id: 'dictionaries',
  title: 'Dictionaries',
  summary: 'Look something up by its key.',
  sections: [
    {
      heading: 'Key and value',
      html: `
        <p>A dictionary connects each <b>key</b> with one value. Reading gives an optional, because the key may not be there.</p>`,
      examples: [
        { code: sw`
var piers = ["Heron": 4, "Tern": 2]
print(piers["Heron"] ?? 0, piers["Osprey"] == nil)

piers["Osprey"] = 7              // new
piers["Tern"] = 3                // changed
piers["Heron"] = nil             // gone
print(piers.count, piers["Tern"] ?? 0)
let empty: [String: Int] = [:]
print(empty.isEmpty)` }
      ]
    },
    {
      heading: 'A spare value for counting',
      html: `
        <p><code>[key, default: 0]</code> reads or starts with the spare value. So one line is enough for counting or collecting.</p>`,
      examples: [
        { code: sw`
let arrivals = ["ferry", "tug", "ferry", "yacht", "ferry"]
var count: [String: Int] = [:]
for kind in arrivals { count[kind, default: 0] += 1 }
print(count["ferry"] ?? 0, count["tug"] ?? 0)

var crews: [String: [String]] = [:]
crews["Heron", default: []].append("Ada")
crews["Heron", default: []].append("Bo")
print(crews["Heron"] ?? [])` }
      ]
    },
    {
      heading: 'No order',
      html: `
        <p>A dictionary does not remember an order. It can even be different the next time the program runs. If you show it, sort the keys.</p>`,
      examples: [
        { code: sw`
let prices = ["Voss": 90, "Oslo": 240, "Bergen": 310]
for (port, price) in prices.sorted(by: { $0.key < $1.key }) {
    print(port, price)
}
print(prices.keys.sorted(), prices.values.max() ?? 0)` }
      ]
    },
    {
      heading: 'Making one from something else',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
let names = ["Heron", "Tern", "Kong", "Kestrel"]
let byLetter = Dictionary(grouping: names) { $0.prefix(1) }
print(byLetter["K"] ?? [])

let pairs = [("Oslo", 240), ("Voss", 90), ("Oslo", 200)]
let cheapest = Dictionary(pairs, uniquingKeysWith: min)       // a key twice: what now?
print(cheapest["Oslo"] ?? 0)

print(cheapest.mapValues { $0 * 2 }["Voss"] ?? 0, cheapest.filter { $0.value > 100 }.count)` }
      ]
    },
    {
      heading: 'What can be a key?',
      html: `
        <p>Everything that is <code>Hashable</code>: texts, numbers, enums, and your own structs when all their properties are.</p>`,
      examples: [
        { code: sw`
struct Berth: Hashable { let pier: Int; let place: Int }
var taken: [Berth: String] = [Berth(pier: 1, place: 2): "Heron"]
taken[Berth(pier: 1, place: 3)] = "Tern"
print(taken[Berth(pier: 1, place: 2)] ?? "free", taken[Berth(pier: 9, place: 9)] ?? "free")` }
      ],
      tip: '<code>merge(_:uniquingKeysWith:)</code> puts two dictionaries together. The closure decides when both have the same key.'
    }
  ],
  exercises: [
    {
      id: 'di-count',
      title: 'Count letters',
      instructions: `<p><code>letters("banana")</code> gives <code>["b": 1, "a": 3, "n": 2]</code>.</p>`,
      starter: sw`
func letters(_ text: String) -> [Character: Int] {
    var count: [Character: Int] = [:]
    return count
}
print(letters("banana").count)`,
      hint: 'for c in text { count[c, default: 0] += 1 }',
      solution: sw`
func letters(_ text: String) -> [Character: Int] {
    var count: [Character: Int] = [:]
    for c in text { count[c, default: 0] += 1 }
    return count
}
print(letters("banana").count)`,
      tests: sw`
test("banana") { expect(letters("banana"), ["b": 1, "a": 3, "n": 2]) }
test("empty") { expect(letters(""), [:]) }`
    },
    {
      id: 'di-invert',
      title: 'The other way round',
      instructions: `<p><code>piers</code> says which boat lies where. <code>byPier</code> should answer the opposite question: which boats lie at pier 4? The names are sorted.</p>`,
      starter: sw`
func byPier(_ piers: [String: Int]) -> [Int: [String]] {
    return [:]
}`,
      hint: 'Go through piers.sorted(by: { $0.key < $1.key }) and append to result[pier, default: []].',
      solution: sw`
func byPier(_ piers: [String: Int]) -> [Int: [String]] {
    var result: [Int: [String]] = [:]
    for (boat, pier) in piers.sorted(by: { $0.key < $1.key }) {
        result[pier, default: []].append(boat)
    }
    return result
}`,
      tests: sw`
test("two piers") { expect(byPier(["Tern": 4, "Heron": 4, "Kong": 1]), [4: ["Heron", "Tern"], 1: ["Kong"]]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>prices["Paris"]</code> give when the key is missing?', options: ['0', 'A crash', '<code>nil</code>', 'An empty text'], answer: 2, explain: 'The type is <code>Int?</code>.' },
    { q: 'How do you delete an entry?', options: ['<code>prices["Oslo"] = nil</code>', '<code>prices["Oslo"] = 0</code>', '<code>delete prices["Oslo"]</code>', '<code>prices.clear("Oslo")</code>'], answer: 0, explain: '<code>removeValue(forKey:)</code> does the same and gives you the old value.' },
    { q: 'In which order does a loop go through a dictionary?', options: ['In the order of adding', 'Sorted by key', 'In no order you can rely on', 'Backwards'], answer: 2, explain: 'Sort the keys if the order matters.' },
    { q: 'What must a type be, to serve as a key?', options: ['<code>Equatable</code> only', '<code>Hashable</code>', 'A class', '<code>Comparable</code>'], answer: 1, explain: 'For a struct with simple properties, writing <code>: Hashable</code> is enough.' }
  ],
  project: {
    id: 'di-stock',
    title: 'Project: the ship\'s shop',
    instructions: `<p>Write a struct <code>Stock</code> with a private dictionary from product to number:</p>
      <ul><li><code>add(_ item: String, _ n: Int = 1)</code></li><li><code>take(_ item: String, _ n: Int = 1) -&gt; Bool</code>: only if there are enough; at 0 the item disappears</li><li><code>subscript(item: String) -&gt; Int</code>: the number, 0 for unknown things</li><li><code>list</code>: a text such as <code>apple 3, tea 1</code>, sorted by name</li><li><code>merge(_ other: Stock)</code>: adds up both</li></ul>`,
    starter: sw`
struct Stock {
    private var items: [String: Int] = [:]
    init() {}
}`,
    hint: 'items.merge(other.items, uniquingKeysWith: +). The subscript is written like a computed property: subscript(item: String) -> Int { items[item, default: 0] }',
    solution: sw`
struct Stock {
    private var items: [String: Int] = [:]
    init() {}

    subscript(item: String) -> Int { items[item, default: 0] }

    mutating func add(_ item: String, _ n: Int = 1) {
        items[item, default: 0] += n
    }
    mutating func take(_ item: String, _ n: Int = 1) -> Bool {
        let left = self[item] - n
        guard left >= 0 else { return false }
        items[item] = left == 0 ? nil : left
        return true
    }
    var list: String {
        items.sorted { $0.key < $1.key }.map { "\($0.key) \($0.value)" }.joined(separator: ", ")
    }
    mutating func merge(_ other: Stock) {
        items.merge(other.items, uniquingKeysWith: +)
    }
}`,
    tests: sw`
test("add and take") {
    var s = Stock(); s.add("tea"); s.add("apple", 3)
    expect(s["apple"], 3); expect(s["rope"], 0); expect(s.list, "apple 3, tea 1")
    expect(s.take("apple", 4), false); expect(s.take("apple", 2), true); expect(s.take("tea"), true); expect(s.list, "apple 1")
}
test("merge") { var a = Stock(), b = Stock(); a.add("tea", 2); b.add("tea", 3); b.add("rope"); a.merge(b); expect(a.list, "rope 1, tea 5") }`
  }
});
