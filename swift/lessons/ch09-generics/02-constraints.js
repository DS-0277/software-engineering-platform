window.LESSONS.push({
  id: 'constraints',
  title: 'Constraints and where',
  summary: 'Say what a type must be able to do before you use it.',
  sections: [
    {
      heading: 'Without a promise, almost nothing works',
      html: `
        <p>In a gap without conditions, you can only store and pass on. The compiler does not know whether <code>&lt;</code> exists.</p>`,
      examples: [
        { expectError: true, code: sw`
func largest<T>(_ list: [T]) -> T? {
    var best = list.first
    for x in list where x > best! { best = x }
    return best
}
print(largest([3, 9, 4]) ?? 0)` },
        { code: sw`
func largest<T: Comparable>(_ list: [T]) -> T? {
    var best = list.first
    for x in list { if let b = best, x > b { best = x } }
    return best
}
print(largest([3, 9, 4]) ?? 0, largest(["Tern", "Heron"]) ?? "")` }
      ]
    },
    {
      heading: 'Several conditions',
      html: `
        <p><code>&amp;</code> asks for several abilities. When it gets longer, a <code>where</code> after the signature is easier to read.</p>`,
      examples: [
        { code: sw`
func table<K, V>(_ dictionary: [K: V]) -> [String]
where K: Comparable & Hashable, V: CustomStringConvertible {
    dictionary.sorted { $0.key < $1.key }.map { "\($0.key): \($0.value.description)" }
}
print(table(["Oslo": 240, "Bergen": 310]))` }
      ]
    },
    {
      heading: 'Conditions on what is inside',
      html: `
        <p><code>where</code> can look into a type: "a collection <b>whose elements</b> can be compared", "two collections with <b>the same</b> elements".</p>`,
      examples: [
        { code: sw`
func common<A: Collection, B: Collection>(_ a: A, _ b: B) -> [A.Element]
where A.Element == B.Element, A.Element: Equatable {
    a.filter { b.contains($0) }
}
print(common([1, 2, 3], Set([3, 1])).sorted(), common("ferry", "berry"))` }
      ]
    },
    {
      heading: 'Conditions on a method',
      html: `
        <p>In a generic type, a single method may have a condition. So <code>Stack</code> works for everything, and <code>contains</code> only where it makes sense.</p>`,
      examples: [
        { code: sw`
struct Stack<Element> {
    var items: [Element] = []
    func contains(_ x: Element) -> Bool where Element: Equatable { items.contains(x) }
}
print(Stack(items: [1, 2]).contains(2))` }
      ]
    },
    {
      heading: 'Conditional conformance',
      html: `
        <p>A type can follow a protocol <b>if</b> its content does. <code>[Int]</code> is <code>Equatable</code> because <code>Int</code> is.</p>`,
      examples: [
        { code: sw`
struct Pair<A, B> { let a: A; let b: B }
extension Pair: Equatable where A: Equatable, B: Equatable {}
print(Pair(a: 1, b: "x") == Pair(a: 1, b: "x"))` },
        { caption: 'Closures cannot be compared, so this pair cannot either:', expectError: true, code: sw`
struct Pair<A, B> { let a: A; let b: B }
extension Pair: Equatable where A: Equatable, B: Equatable {}
let p = Pair(a: 1, b: { 2 })
print(p == p)` }
      ],
      tip: 'Ask for as little as possible. If you only compare for equality, do not demand <code>Comparable</code>.'
    }
  ],
  exercises: [
    {
      id: 'cn-count',
      title: 'Count equal ones',
      instructions: `<p><code>count(of:in:)</code> counts how often something is in a list. It should work for every type that can be compared for equality.</p>`,
      starter: sw`
func count<T>(of x: T, in list: [T]) -> Int {
    return 0
}`,
      hint: '<T: Equatable> and list.count { $0 == x }, or filter',
      solution: sw`
func count<T: Equatable>(of x: T, in list: [T]) -> Int {
    list.filter { $0 == x }.count
}`,
      tests: sw`
test("numbers and texts") { expect(count(of: 3, in: [3, 1, 3]), 2); expect(count(of: "a", in: ["b"]), 0) }`
    },
    {
      id: 'cn-sum',
      title: 'A sum for all numbers',
      instructions: `<p><code>total</code> should add <code>Int</code>, <code>Double</code> and every other kind of number.</p>`,
      starter: sw`
func total(_ list: [Int]) -> Int {
    list.reduce(0, +)
}
print(total([1, 2, 3]))`,
      hint: 'The protocol is called Numeric. AdditiveArithmetic works too, starting with .zero.',
      solution: sw`
func total<N: Numeric>(_ list: [N]) -> N {
    list.reduce(0, +)
}
print(total([1, 2, 3]))`,
      tests: sw`
test("whole numbers") { expect(total([1, 2, 3]), 6) }
test("decimals") { expect(total([0.5, 0.25]), 0.75) }`
    }
  ],
  quiz: [
    { q: 'What does <code>&lt;T: Comparable&gt;</code> say?', options: ['<code>T</code> is a number', '<code>T</code> must be a type that knows <code>&lt;</code>', '<code>T</code> is compared at run time', '<code>T</code> can be anything'], answer: 1, explain: 'Only then may the function use <code>&lt;</code>.' },
    { q: 'When do you use <code>where</code> after the signature?', options: ['When there are several conditions, or they are about a type inside', 'Always', 'Only for classes', 'Never'], answer: 0, explain: '<code>where A.Element == B.Element</code> cannot be written in the angle brackets.' },
    { q: '<code>extension Pair: Equatable where A: Equatable, B: Equatable</code>. What is that?', options: ['An error', 'A conditional conformance', 'A subclass', 'A type alias'], answer: 1, explain: 'The pair can be compared if both parts can.' },
    { q: 'Your function only uses <code>==</code>. Which condition is right?', options: ['<code>Comparable</code>', '<code>Hashable</code>', '<code>Equatable</code>', 'None'], answer: 2, explain: 'Ask for no more than you need, so that more types fit.' }
  ],
  project: {
    id: 'cn-group',
    title: 'Project: statistics for anything',
    instructions: `<p>Write these as extensions with the right conditions:</p>
      <ul><li><code>Collection</code> with elements that are <code>Hashable</code>: <code>counts</code> (a dictionary) and <code>mostCommon</code> (optional; if several are equally common, the one that comes first in the collection)</li><li><code>Collection</code> with elements that are <code>BinaryFloatingPoint</code>: <code>average</code> (optional)</li><li><code>Collection</code> with elements that are <code>Comparable</code>: <code>isSorted</code></li><li>a generic struct <code>Range2&lt;Bound&gt;</code> with <code>low</code> and <code>high</code> and <code>contains</code>, only for comparable bounds, which itself is <code>Equatable</code></li></ul>`,
    starter: sw`
extension Collection where Element: Hashable {
}`,
    hint: 'isSorted: zip(self, dropFirst()).allSatisfy { $0 <= $1 }. mostCommon: go through self and remember the best count so far, with >.',
    solution: sw`
extension Collection where Element: Hashable {
    var counts: [Element: Int] {
        reduce(into: [:]) { $0[$1, default: 0] += 1 }
    }
    var mostCommon: Element? {
        let all = counts
        var best = first
        for x in self {
            if let b = best, all[x, default: 0] > all[b, default: 0] { best = x }
        }
        return best
    }
}
extension Collection where Element: BinaryFloatingPoint {
    var average: Element? {
        isEmpty ? nil : reduce(0, +) / Element(count)
    }
}
extension Collection where Element: Comparable {
    var isSorted: Bool { zip(self, dropFirst()).allSatisfy { $0 <= $1 } }
}
struct Range2<Bound: Comparable>: Equatable {
    var low: Bound
    var high: Bound
    func contains(_ x: Bound) -> Bool { low <= x && x <= high }
}`,
    tests: sw`
test("counts") { expect("banana".counts["a"], 3); expect(["b", "a", "a", "b"].mostCommon, "b"); expect([Int]().mostCommon == nil, "Nothing is most common in an empty list.") }
test("average") { expect([1.0, 2, 6].average, 3); expect([Double]().average == nil, "An empty list has no average.") }
test("sorted") { expect([1, 1, 2].isSorted, true); expect("ba".isSorted, false); expect([Int]().isSorted, true) }
test("range") { let r = Range2(low: "b", high: "d"); expect(r.contains("c"), true); expect(r.contains("a"), false); expect(r == Range2(low: "b", high: "d"), "Two equal ranges should be equal.") }`
  }
});
