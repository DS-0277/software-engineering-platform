window.LESSONS.push({
  id: 'generic-functions',
  title: 'Generic Functions and Types',
  summary: 'Written once, used with every type, and still fully checked.',
  sections: [
    {
      heading: 'The same code, again and again',
      html: `
        <p>Taking the first and last element of a list is the same work for numbers and texts. With a <b>type parameter</b>, you write it once. <code>T</code> is a gap that is filled at each call.</p>
        <p><code>Any</code> would lose the type. Here the compiler knows at each call exactly what comes out.</p>`,
      examples: [
        { code: sw`
func ends<T>(of list: [T]) -> (T, T)? {
    guard let first = list.first, let last = list.last else { return nil }
    return (first, last)
}
if let (a, b) = ends(of: [3, 7, 12]) { print(a + b) }              // T is Int
if let (a, b) = ends(of: ["Heron", "Tern"]) { print(a + b) }      // T is String` }
      ]
    },
    {
      heading: 'The same gap means the same type',
      html: `
        <p>If <code>T</code> appears twice, both must be the same type.</p>`,
      examples: [
        { expectError: true, code: sw`
func pair<T>(_ a: T, _ b: T) -> [T] { [a, b] }
print(pair(1, 2))
print(pair(1, "two"))` }
      ]
    },
    {
      heading: 'Generic types',
      html: `
        <p>A struct, class or enum can have gaps too. <code>Array&lt;Int&gt;</code> and <code>Optional&lt;String&gt;</code> are exactly that. Swift often fills the gap by itself. You can also write it.</p>`,
      examples: [
        { code: sw`
struct Stack<Element> {
    private var items: [Element] = []
    init() {}
    mutating func push(_ item: Element) { items.append(item) }
    mutating func pop() -> Element? { items.popLast() }
    var top: Element? { items.last }
}
var plates = Stack<String>()
plates.push("blue")
plates.push("white")
print(plates.pop() ?? "-", plates.top ?? "-")` }
      ]
    },
    {
      heading: 'Several gaps, and extensions',
      html: `
        <p>Give the gaps names that say something: <code>Key</code>, <code>Value</code>, <code>Element</code>. A single <code>T</code> is fine when there is nothing to say. In an extension you use the names without repeating them.</p>`,
      examples: [
        { code: sw`
struct Pair<Left, Right> { var left: Left; var right: Right }
extension Pair {
    var swapped: Pair<Right, Left> { Pair<Right, Left>(left: right, right: left) }
}
let berth = Pair(left: "Heron", right: 4)
print(berth.swapped.left, type(of: berth))` }
      ]
    },
    {
      heading: 'A gap with a number',
      html: `
        <p>Since Swift 6.2, a gap can also be a number that is known while compiling. The size then belongs to the type.</p>`,
      examples: [
        { code: sw`
struct Rows<let count: Int> { var seats: Int { count * 4 } }
print(Rows<5>().seats)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ge-swap',
      title: 'Swap the ends',
      instructions: `<p>Write a generic function <code>swapEnds</code> that swaps the first and last element. Lists with fewer than two elements stay as they are.</p>`,
      starter: sw`
func swapEnds(_ list: [Int]) -> [Int] {
    var copy = list
    return copy
}`,
      hint: 'func swapEnds<T>(_ list: [T]) -> [T], then copy.swapAt(0, copy.count - 1)',
      solution: sw`
func swapEnds<T>(_ list: [T]) -> [T] {
    guard list.count > 1 else { return list }
    var copy = list
    copy.swapAt(0, copy.count - 1)
    return copy
}`,
      tests: sw`
test("numbers") { expect(swapEnds([1, 2, 3]), [3, 2, 1]) }
test("texts") { expect(swapEnds(["a", "b"]), ["b", "a"]) }
test("short") { expect(swapEnds(["a"]), ["a"]); expect(swapEnds([Int]()), []) }`
    },
    {
      id: 'ge-box',
      title: 'A box with a history',
      instructions: `<p>Write a struct <code>Tracked&lt;Value&gt;</code>: <code>init(_ value:)</code>, a property <code>value</code> that can be read and set, and <code>history</code> with all <b>old</b> values.</p>`,
      starter: sw`
`,
      hint: 'var value: Value { didSet { history.append(oldValue) } }',
      solution: sw`
struct Tracked<Value> {
    private(set) var history: [Value] = []
    var value: Value {
        didSet { history.append(oldValue) }
    }
    init(_ value: Value) { self.value = value }
}`,
      tests: sw`
test("numbers") { var t = Tracked(4); t.value = 5; t.value = 6; expect(t.value, 6); expect(t.history, [4, 5]) }
test("texts") { var t = Tracked("a"); expect(t.history, []); t.value += "b"; expect(t.history, ["a"]) }`
    }
  ],
  quiz: [
    { q: 'What is <code>T</code> in <code>func f&lt;T&gt;(_ x: T)</code>?', options: ['A type called T', 'A gap that is filled with a type at each call', 'Any value', 'An optional'], answer: 1, explain: 'At <code>f(4)</code>, <code>T</code> is <code>Int</code>.' },
    { q: 'Why not simply use <code>Any</code>?', options: ['<code>Any</code> is forbidden', 'The compiler would no longer know what comes out', '<code>Any</code> is shorter', 'There is no difference'], answer: 1, explain: 'With <code>Any</code>, you would have to cast after each call.' },
    { q: '<code>func pair&lt;T&gt;(_ a: T, _ b: T)</code>. Is <code>pair(1, "a")</code> allowed?', options: ['Yes', 'No, both must be the same type', 'Yes, <code>T</code> becomes <code>Any</code>', 'Only with <code>try</code>'], answer: 1, explain: 'For two different types you need two gaps.' },
    { q: 'Which type from daily use is generic?', options: ['<code>Int</code>', '<code>Bool</code>', '<code>Array</code>', '<code>String</code>'], answer: 2, explain: '<code>[Int]</code> is a short form of <code>Array&lt;Int&gt;</code>.' }
  ],
  project: {
    id: 'ge-ring',
    title: 'Project: the log that never overflows',
    instructions: `<p>Write a generic struct <code>Ring&lt;Element&gt;</code> with a fixed number of places. When it is full, the newest element replaces the oldest.</p>
      <ul><li><code>init(places: Int)</code></li><li><code>add(_ element: Element)</code></li><li><code>elements</code>: from the oldest to the newest</li><li><code>isFull</code>, <code>latest</code> (optional)</li><li><code>map(_ change:) -&gt; Ring&lt;New&gt;</code>: a new ring with changed elements and as many places</li></ul>`,
    starter: sw`
struct Ring<Element> {
}`,
    hint: 'An array is enough: append, and removeFirst when it is too long. func map<New>(_ change: (Element) -> New) -> Ring<New>',
    solution: sw`
struct Ring<Element> {
    let places: Int
    private(set) var elements: [Element] = []
    init(places: Int) { self.places = places }

    var isFull: Bool { elements.count == places }
    var latest: Element? { elements.last }

    mutating func add(_ element: Element) {
        if isFull { elements.removeFirst() }
        elements.append(element)
    }
    func map<New>(_ change: (Element) -> New) -> Ring<New> {
        var ring = Ring<New>(places: places)
        for element in elements { ring.add(change(element)) }
        return ring
    }
}`,
    tests: sw`
test("overflow") { var r = Ring<Int>(places: 3); for i in 1...5 { r.add(i) }; expect(r.elements, [3, 4, 5]); expect(r.isFull, true); expect(r.latest, 5) }
test("not full") { var r = Ring<String>(places: 2); expect(r.latest == nil, "It starts empty."); r.add("a"); expect(r.isFull, false) }
test("map") { var r = Ring<Int>(places: 2); r.add(1); r.add(2); var t = r.map { "n\($0)" }; expect(t.elements, ["n1", "n2"]); t.add("n3"); expect(t.elements, ["n2", "n3"]) }`
  }
});
