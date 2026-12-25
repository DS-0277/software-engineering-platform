window.LESSONS.push({
  id: 'primary-associated-types',
  title: 'Primary Associated Types',
  summary: 'A short way to say what is inside a collection or container.',
  sections: [
    {
      heading: 'Long signatures, short again',
      html: `
        <p>"Some collection of <code>Int</code>" used to need a gap and a <code>where</code>. Today you write the inner type in angle brackets behind the protocol. All three say the same.</p>`,
      examples: [
        { code: sw`
func sum1<C: Collection>(_ c: C) -> Int where C.Element == Int { c.reduce(0, +) }
func sum2<C: Collection<Int>>(_ c: C) -> Int { c.reduce(0, +) }
func sum3(_ c: some Collection<Int>) -> Int { c.reduce(0, +) }
print(sum1([1, 2]), sum2(Set([3])), sum3(1...4))` }
      ]
    },
    {
      heading: 'How a protocol offers that',
      html: `
        <p>It names one of its associated types in angle brackets. That is the <b>primary</b> associated type, the one people ask for most.</p>`,
      examples: [
        { code: sw`
protocol Container<Item> {
    associatedtype Item
    var items: [Item] { get }
}
struct FishBox: Container { let items = ["cod", "herring"] }
struct Weights: Container { let items = [40, 12] }

func heaviest(_ c: some Container<Int>) -> Int { c.items.max() ?? 0 }
print(heaviest(Weights()))` },
        { caption: 'A box of texts does not fit:', expectError: true, code: sw`
protocol Container<Item> { associatedtype Item; var items: [Item] { get } }
struct FishBox: Container { let items = ["cod", "herring"] }
func heaviest(_ c: some Container<Int>) -> Int { c.items.max() ?? 0 }
print(heaviest(FishBox()))` }
      ]
    },
    {
      heading: 'Results that say more',
      html: `
        <p><code>some Sequence</code> as a result would hide what is inside. <code>some Sequence&lt;String&gt;</code> hides the long type, but not the useful part.</p>`,
      examples: [
        { code: sw`
func loudNames(_ names: [String]) -> some Sequence<String> {
    names.lazy.filter { $0.count > 4 }.map { $0.uppercased() }
}
for n in loudNames(["Tern", "Heron"]) { print(n.lowercased()) }` }
      ]
    },
    {
      heading: 'With any too',
      html: `
        <p>A box that may hold any collection of texts.</p>`,
      examples: [
        { code: sw`
let sources: [any Collection<String>] = [["Heron", "Tern"], Set(["Kong"])]
print(sources.map(\.count))
var names: [String] = []
for source in sources { names += Array(source) }
print(names.count)` }
      ]
    },
    {
      heading: 'Which one when?',
      html: `
        <ul><li>Parameter, used once: <code>some Collection&lt;Int&gt;</code></li><li>Two parameters must have <b>the same</b> type, or the result needs the type: a gap <code>&lt;C: Collection&lt;Int&gt;&gt;</code></li><li>Mixed or changing at run time: <code>any Collection&lt;Int&gt;</code></li></ul>`,
      examples: [
        { code: sw`
func longer<C: Collection>(_ a: C, _ b: C) -> C { a.count >= b.count ? a : b }   // same type in and out
print(longer([1, 2], [3]), longer("Tern", "Heron"))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pa-short',
      title: 'Make it short',
      instructions: `<p>Rewrite the signature without <code>&lt;</code> … <code>&gt;</code> behind the name and without <code>where</code>.</p>`,
      starter: sw`
func join<S: Sequence>(_ parts: S) -> String where S.Element == String {
    parts.joined(separator: "-")
}
print(join(["a", "b"]))`,
      hint: '_ parts: some Sequence<String>',
      solution: sw`
func join(_ parts: some Sequence<String>) -> String {
    parts.joined(separator: "-")
}
print(join(["a", "b"]))`,
      tests: sw`
test("the result") { expect(join(["a", "b"]), "a-b"); expect(join(["x", "y"].reversed()), "y-x") }
test("short") { avoids("where", "No where any more."); uses(#"some\s+Sequence<String>"#, "Use some Sequence<String>.") }`
    },
    {
      id: 'pa-proto',
      title: 'Your own protocol',
      instructions: `<p>Make <code>Source</code> accept its <code>Value</code> in angle brackets, so that <code>read(_:)</code> compiles.</p>`,
      starter: sw`
protocol Source {
    associatedtype Value
    func next() -> Value
}
struct Depth: Source { func next() -> Int { 7 } }

func read(_ source: some Source<Int>) -> Int { source.next() * 2 }
print(read(Depth()))`,
      hint: 'protocol Source<Value>',
      solution: sw`
protocol Source<Value> {
    associatedtype Value
    func next() -> Value
}
struct Depth: Source { func next() -> Int { 7 } }

func read(_ source: some Source<Int>) -> Int { source.next() * 2 }
print(read(Depth()))`,
      tests: sw`
test("the output") { expect(output, "14") }`
    }
  ],
  quiz: [
    { q: 'What is <code>some Collection&lt;Int&gt;</code>?', options: ['A collection with one element', 'One certain collection whose elements are <code>Int</code>', 'An array', 'A box with anything'], answer: 1, explain: 'Set, array and range all fit.' },
    { q: 'How does a protocol allow angle brackets?', options: ['With <code>where</code>', 'With a name in angle brackets: <code>protocol Container&lt;Item&gt;</code>', 'By itself', 'With <code>any</code>'], answer: 1, explain: 'The name must be one of its associated types.' },
    { q: 'When do you still need a gap <code>&lt;C: …&gt;</code>?', options: ['Never', 'When two places must have the same type', 'For every function', 'Only for classes'], answer: 1, explain: 'Two <code>some</code> can be two different types.' },
    { q: 'What does <code>-&gt; some Sequence&lt;String&gt;</code> tell the caller?', options: ['Nothing', 'The exact type', 'That it is a sequence of texts', 'That it is an array'], answer: 2, explain: 'Without <code>&lt;String&gt;</code>, even that would be hidden.' }
  ],
  project: {
    id: 'pa-feed',
    title: 'Project: feeds for the board',
    instructions: `<p>Write a protocol <code>Feed&lt;Item&gt;</code> with <code>name</code> and <code>mutating next() -&gt; Item?</code>. Then:</p>
      <ul><li><code>ListFeed&lt;Item&gt;</code>: gives the elements of an array one after another</li><li><code>CountFeed</code>: gives 1, 2, 3 up to a limit</li><li><code>func drain(_ feed: some Feed&lt;Int&gt;) -&gt; Int</code>: takes everything and adds it up</li><li><code>func merge&lt;Item&gt;(_ feeds: [any Feed&lt;Item&gt;]) -&gt; [Item]</code>: takes in turns, one from each, until all are empty</li></ul>`,
    starter: sw`
protocol Feed<Item> {
    associatedtype Item
}`,
    hint: 'Parameters are constants: var feed = feed. In merge: var feeds = feeds, and a loop over feeds.indices, until a whole round gives nothing.',
    solution: sw`
protocol Feed<Item> {
    associatedtype Item
    var name: String { get }
    mutating func next() -> Item?
}
struct ListFeed<Item>: Feed {
    let name: String
    private var rest: ArraySlice<Item>
    init(name: String, _ items: [Item]) { self.name = name; rest = items[...] }
    mutating func next() -> Item? { rest.popFirst() }
}
struct CountFeed: Feed {
    let name = "count"
    let limit: Int
    private var n = 0
    init(limit: Int) { self.limit = limit }
    mutating func next() -> Int? {
        guard n < limit else { return nil }
        n += 1
        return n
    }
}
func drain(_ feed: some Feed<Int>) -> Int {
    var feed = feed, sum = 0
    while let x = feed.next() { sum += x }
    return sum
}
func merge<Item>(_ feeds: [any Feed<Item>]) -> [Item] {
    var feeds = feeds
    var result: [Item] = []
    while true {
        var found = false
        for i in feeds.indices {
            if let item = feeds[i].next() {
                result.append(item)
                found = true
            }
        }
        if !found { return result }
    }
}`,
    tests: sw`
test("drain") { expect(drain(CountFeed(limit: 4)), 10); expect(drain(ListFeed(name: "x", [5, 6])), 11) }
test("merge") { expect(merge([ListFeed(name: "a", [10, 20, 30]), CountFeed(limit: 2)] as [any Feed<Int>]), [10, 1, 20, 2, 30]) }
test("texts") { expect(merge([ListFeed(name: "a", ["x"]), ListFeed(name: "b", ["y", "z"])] as [any Feed<String>]), ["x", "y", "z"]) }`
  }
});
