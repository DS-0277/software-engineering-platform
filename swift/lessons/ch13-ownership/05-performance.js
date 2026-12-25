window.LESSONS.push({
  id: 'performance',
  title: 'Finding Slow Code',
  summary: 'Measure first, then look at the usual suspects.',
  sections: [
    {
      heading: 'Measure, do not guess',
      html: `
        <p>Nearly everybody guesses wrong where a program spends its time. So measure: with <code>ContinuousClock</code> in the code, or with <b>Instruments</b> (Time Profiler) on a Mac. Always with optimisation: <code>swift build -c release</code>.</p>
        <p>Here you see 0 seconds: in this page, the clock stands still while your code calculates, so that every run looks the same. On your computer you get a real time. That is why the examples below <b>count</b> steps instead of seconds.</p>`,
      examples: [
        { code: sw`
let clock = ContinuousClock()
var numbers: [Int] = []
let time = clock.measure {
    for i in 0..<100_000 { numbers.append(i) }
}
print(numbers.count, time)` }
      ]
    },
    {
      heading: 'Suspect 1: hidden copies',
      html: `
        <p>An array that has two owners is copied at the next write (Chapter 7). In a loop, that is deadly. Count such copies yourself with a type that tells you.</p>`,
      examples: [
        { code: sw`
final class Counter { var copies = 0 }
struct Load {
    private final class Store { var items: [Int]; init(_ i: [Int]) { items = i } }
    private var store = Store([])
    let counter: Counter
    init(_ c: Counter) { counter = c }
    mutating func add(_ n: Int) {
        if !isKnownUniquelyReferenced(&store) { store = Store(store.items); counter.copies += 1 }
        store.items.append(n)
    }
}
let c = Counter()
var load = Load(c)
var history: [Load] = []
for i in 1...5 { history.append(load); load.add(i) }     // each round makes a second owner
print("copies:", c.copies)` }
      ]
    },
    {
      heading: 'Suspect 2: the wrong collection',
      html: `
        <p><code>array.contains</code> looks at one after another. If you ask often, use a <code>Set</code>. The step counter shows how large the difference is.</p>`,
      examples: [
        { code: sw`
var steps = 0
struct Name: Hashable {
    let text: String
    static func == (a: Name, b: Name) -> Bool { a.text == b.text }
}
let names = (1...200).map { Name(text: "boat \($0)") }
for wanted in names { for n in names { steps += 1; if n == wanted { break } } }
print("array:", steps, "comparisons")
let set = Set(names)
print("set: about", names.count, "for the same question,", set.count, "names")` }
      ]
    },
    {
      heading: 'Suspect 3: small things in a big loop',
      html: `
        <ul><li><code>append</code> many times: <code>reserveCapacity</code> avoids moving house again and again.</li><li>Text put together with <code>+</code> in a loop: collect the parts, then <code>joined()</code>.</li><li><code>removeFirst()</code> moves all others up. A <code>Deque</code> from swift-collections is better, or an index.</li><li><code>filter { … }.first</code> instead of <code>first(where:)</code>.</li><li><code>any</code> in the innermost loop (Chapter 9), and classes without <code>final</code>.</li></ul>`,
      examples: [
        { code: sw`
var parts: [String] = []
parts.reserveCapacity(1000)
for i in 1...1000 { parts.append("\(i)") }
print(parts.joined(separator: ",").count)` }
      ]
    },
    {
      heading: 'The order of work',
      html: `
        <ol><li>Does somebody notice it at all? If not, stop here.</li><li>Measure in a release build, with real data.</li><li>Change <b>one</b> thing at the hottest spot.</li><li>Measure again. No gain? Take it back.</li></ol>`,
      tip: 'Clear code with the right collection beats clever code nearly every time.'
    }
  ],
  exercises: [
    {
      id: 'pf-set',
      title: 'The right collection',
      instructions: `<p><code>missing</code> compares every name with every other. Keep the result (in the old order), but use a <code>Set</code> for the question "is it there?".</p>`,
      starter: sw`
func missing(_ all: [String], _ present: [String]) -> [String] {
    all.filter { !present.contains($0) }
}`,
      hint: 'let here = Set(present), once before the filter',
      solution: sw`
func missing(_ all: [String], _ present: [String]) -> [String] {
    let here = Set(present)
    return all.filter { !here.contains($0) }
}`,
      tests: sw`
test("the order stays") { expect(missing(["c", "a", "b"], ["a"]), ["c", "b"]) }
test("a large one") { let all = (1...3000).map(String.init); expect(missing(all, Array(all.dropLast())), ["3000"]) }
test("a set") { uses(#"Set\("#, "Make a Set of present.") }`
    },
    {
      id: 'pf-join',
      title: 'Text without a snowball',
      instructions: `<p><code>report</code> builds a long text with <code>+=</code>, and has to take the last comma away again. Write it with <code>map</code> and <code>joined</code>.</p>`,
      starter: sw`
func report(_ depths: [Int]) -> String {
    var text = ""
    for d in depths { text += "\(d) m, " }
    return String(text.dropLast(2))
}`,
      hint: 'depths.map { "\\($0) m" }.joined(separator: ", ")',
      solution: sw`
func report(_ depths: [Int]) -> String {
    depths.map { "\($0) m" }.joined(separator: ", ")
}`,
      tests: sw`
test("the text") { expect(report([3, 7]), "3 m, 7 m"); expect(report([]), "") }
test("joined") { uses("joined", "Use joined."); avoids(#"\+="#, "No += is needed.") }`
    }
  ],
  quiz: [
    { q: 'What comes first when something is slow?', options: ['Rewriting it in C', 'Measuring', 'More classes', 'Unsafe pointers'], answer: 1, explain: 'The slow spot is seldom where you think.' },
    { q: 'In which build do you measure?', options: ['Debug', 'Release', 'Either', 'Only on the simulator'], answer: 1, explain: 'Without optimisation, the numbers mean little.' },
    { q: 'You often ask "is it in there?". What fits?', options: ['<code>Array</code>', '<code>Set</code>', '<code>String</code>', 'A tuple'], answer: 1, explain: 'It finds the place directly.' },
    { q: 'What does <code>reserveCapacity</code> avoid?', options: ['Mistakes', 'That the array has to move its content several times while growing', 'Sorting', 'Empty places'], answer: 1, explain: 'Useful when you know how many elements will come.' }
  ],
  project: {
    id: 'pf-queue',
    title: 'Project: a quick waiting line',
    instructions: `<p><code>removeFirst()</code> on an array moves everybody up. Write a generic struct <code>Queue&lt;Element&gt;</code> that avoids it:</p>
      <ul><li><code>push(_:)</code>, <code>pop() -&gt; Element?</code>, <code>count</code>, <code>isEmpty</code>, <code>peek</code> (the next one, optional)</li><li><code>pop</code> only moves a start index on. Used places are set to <code>nil</code>, so that nothing is held too long.</li><li>tidy up only when at least 32 places <b>and</b> at least half of the array are used up. <code>moves</code> counts how many elements have been moved while tidying up.</li></ul>`,
    starter: sw`
struct Queue<Element> {
    private(set) var moves = 0
}`,
    hint: 'private var items: [Element?] = [], head = 0. Tidying up: moves += items.count - head; items.removeFirst(head); head = 0',
    solution: sw`
struct Queue<Element> {
    private(set) var moves = 0
    private var items: [Element?] = []
    private var head = 0
    init() {}

    var count: Int { items.count - head }
    var isEmpty: Bool { count == 0 }
    var peek: Element? { isEmpty ? nil : items[head] }

    mutating func push(_ element: Element) { items.append(element) }

    mutating func pop() -> Element? {
        guard !isEmpty else { return nil }
        let element = items[head]
        items[head] = nil
        head += 1
        if head >= 32 && head * 2 >= items.count {
            moves += items.count - head
            items.removeFirst(head)
            head = 0
        }
        return element
    }
}`,
    tests: sw`
test("in and out") { var q = Queue<Int>(); expect(q.pop() == nil, "It starts empty."); q.push(1); q.push(2); expect(q.peek, 1); expect(q.pop(), 1); q.push(3); expect(q.count, 2); expect(q.pop(), 2); expect(q.pop(), 3); expect(q.isEmpty, true); expect(q.peek == nil, "It is empty again.") }
test("a thousand") { var q = Queue<Int>(); for i in 0..<1000 { q.push(i) }; var ok = true; for i in 0..<1000 { if q.pop() != i { ok = false } }; expect(ok, "The order is wrong."); expect(q.moves > 0 && q.moves < 1100, "\(q.moves) elements were moved.") }
test("lets go") { final class T {}; var q = Queue<T>(); weak var w: T?; do { let t = T(); w = t; q.push(t); q.push(T()) }; _ = q.pop(); expect(w == nil, "The queue still holds the element.") }`
  }
});
