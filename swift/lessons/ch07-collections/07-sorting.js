window.LESSONS.push({
  id: 'sorting',
  title: 'Sorting and Comparing',
  summary: 'By one property, by several, and in both directions.',
  sections: [
    {
      heading: 'The simple case',
      html: `
        <p>Everything that is <code>Comparable</code> can be sorted: numbers, texts, dates. <code>sort()</code> changes the array, <code>sorted()</code> gives a new one.</p>`,
      examples: [
        { code: sw`
let depths = [7, 3, 12]
print(depths.sorted(), depths.sorted(by: >))
print(["b", "C", "a"].sorted())                              // capitals come first
print(["b", "C", "a"].sorted { $0.lowercased() < $1.lowercased() })` }
      ]
    },
    {
      heading: 'Your own rule',
      html: `
        <p>The closure answers one question: <b>should the first one stand before the second?</b> Always with <code>&lt;</code> or <code>&gt;</code>, never with <code>&lt;=</code>. For equal elements the answer has to be <code>false</code>.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; let length: Int }
let fleet = [Boat(name: "Tern", length: 9), Boat(name: "Heron", length: 12), Boat(name: "Kong", length: 9)]
print(fleet.sorted { $0.length < $1.length }.map(\.name))` }
      ]
    },
    {
      heading: 'Several rules',
      html: `
        <p>First by length, and by name when the length is the same. Tuples compare from left to right, so that is one line. For opposite directions, swap the two sides.</p>`,
      examples: [
        { code: sw`
struct Boat { let name: String; let length: Int }
let fleet = [Boat(name: "Tern", length: 9), Boat(name: "Heron", length: 12), Boat(name: "Kong", length: 9)]

print(fleet.sorted { ($0.length, $0.name) < ($1.length, $1.name) }.map(\.name))
print(fleet.sorted { ($1.length, $0.name) < ($0.length, $1.name) }.map(\.name))   // longest first, then A to Z` }
      ]
    },
    {
      heading: 'Making a type comparable',
      html: `
        <p>If there is <b>one</b> natural order, write <code>Comparable</code> with <code>&lt;</code>. Then <code>sorted()</code>, <code>min()</code>, <code>max()</code> and even ranges work. For an enum without cargo, writing <code>: Comparable</code> is enough: the order of the cases counts.</p>`,
      examples: [
        { code: sw`
struct Version: Comparable, CustomStringConvertible {
    let major: Int, minor: Int
    static func < (a: Version, b: Version) -> Bool { (a.major, a.minor) < (b.major, b.minor) }
    var description: String { "\(major).\(minor)" }
}
let versions = [Version(major: 6, minor: 4), Version(major: 5, minor: 9), Version(major: 6, minor: 0)]
print(versions.sorted(), versions.max()!)

enum Level: Comparable { case low, middle, high }
print(Level.low < .high, [Level.high, .low].sorted())` }
      ]
    },
    {
      heading: 'Equal ones keep their place',
      html: `
        <p>Swift's sorting is <b>stable</b>: elements that count as equal stay in their old order. You can sort by name first, and by length afterwards.</p>`,
      tip: 'Do you only need the largest three? <code>sorted().suffix(3)</code> is fine for normal lists. Just one? <code>max()</code>, without any sorting.'
    }
  ],
  exercises: [
    {
      id: 'so-price',
      title: 'Cheap ones first',
      instructions: `<p>Sort the ferries by price, and by name when the price is the same. Give back only the names.</p>`,
      starter: sw`
struct Ferry { let name: String; let price: Int }
func order(_ ferries: [Ferry]) -> [String] {
    return ferries.map(\.name)
}`,
      hint: 'sorted { ($0.price, $0.name) < ($1.price, $1.name) }',
      solution: sw`
struct Ferry { let name: String; let price: Int }
func order(_ ferries: [Ferry]) -> [String] {
    ferries.sorted { ($0.price, $0.name) < ($1.price, $1.name) }.map(\.name)
}`,
      tests: sw`
test("the order") { expect(order([Ferry(name: "Tern", price: 90), Ferry(name: "Heron", price: 60), Ferry(name: "Kong", price: 90), Ferry(name: "Alk", price: 200)]), ["Heron", "Kong", "Tern", "Alk"]) }`
    },
    {
      id: 'so-enum',
      title: 'Sizes in order',
      instructions: `<p>Make <code>Size</code> comparable, so that <code>sorted()</code> gives small, medium, large.</p>`,
      starter: sw`
enum Size { case small, medium, large }
let boxes = [Size.large, .small, .medium]`,
      hint: 'enum Size: Comparable',
      solution: sw`
enum Size: Comparable { case small, medium, large }
let boxes = [Size.large, .small, .medium]
print(boxes.sorted())`,
      tests: sw`
test("sorted") { expect(boxes.sorted(), [.small, .medium, .large]) }
test("compare") { expect(Size.small < .large, "small should be smaller than large."); expect([Size.medium, .small].max() == .medium, "The largest is medium.") }`
    }
  ],
  quiz: [
    { q: 'Which question does the closure of <code>sorted</code> answer?', options: ['Which one is larger?', 'Should the first one stand before the second?', 'Are they equal?', 'How far are they apart?'], answer: 1, explain: 'It returns a <code>Bool</code>.' },
    { q: 'Why not <code>&lt;=</code> in the closure?', options: ['It is slower', 'For equal elements the answer must be <code>false</code>', 'It does not compile', '<code>&lt;=</code> is only for numbers'], answer: 1, explain: 'Otherwise the rule contradicts itself, and the result can be wrong.' },
    { q: 'How do you sort by two properties?', options: ['Sort twice with different closures only', 'Compare tuples: <code>($0.a, $0.b) &lt; ($1.a, $1.b)</code>', 'It is not possible', 'With <code>+</code>'], answer: 1, explain: 'The second value only counts when the first ones are equal.' },
    { q: 'What does "stable" mean?', options: ['The array is constant', 'Equal elements keep their old order', 'It never crashes', 'It is always equally fast'], answer: 1, explain: 'So you can sort by several rules one after another.' }
  ],
  project: {
    id: 'so-race',
    title: 'Project: the regatta',
    instructions: `<p>Write the results of a race. <code>Result</code> has <code>boat</code>, <code>seconds</code> and <code>penalties</code> (each penalty costs 30 seconds). <code>finished</code> is <code>false</code> for boats that gave up.</p>
      <ul><li><code>ranking(_ results:) -&gt; [String]</code>: finished boats by total time, with fewer penalties first when the time is equal; then the boats that gave up, by name</li><li><code>podium(_ results:) -&gt; String</code>: <code>1. Heron, 2. Tern, 3. Kong</code> with at most three finished boats</li><li><code>margin(_ results:) -&gt; Int?</code>: seconds between the first and second finished boat</li></ul>`,
    starter: sw`
struct Result { let boat: String; let seconds: Int; var penalties = 0; var finished = true }`,
    hint: 'Split first: results.filter(\\.finished) and results.filter { !$0.finished }. A computed property total helps everywhere.',
    solution: sw`
struct Result {
    let boat: String; let seconds: Int; var penalties = 0; var finished = true
    var total: Int { seconds + penalties * 30 }
}
func finishers(_ results: [Result]) -> [Result] {
    results.filter(\.finished).sorted { ($0.total, $0.penalties) < ($1.total, $1.penalties) }
}
func ranking(_ results: [Result]) -> [String] {
    finishers(results).map(\.boat) + results.filter { !$0.finished }.map(\.boat).sorted()
}
func podium(_ results: [Result]) -> String {
    finishers(results).prefix(3).enumerated().map { "\($0.offset + 1). \($0.element.boat)" }.joined(separator: ", ")
}
func margin(_ results: [Result]) -> Int? {
    let all = finishers(results)
    return all.count < 2 ? nil : all[1].total - all[0].total
}`,
    tests: sw`
let race = [Result(boat: "Tern", seconds: 600, penalties: 1), Result(boat: "Osprey", seconds: 0, finished: false), Result(boat: "Heron", seconds: 610), Result(boat: "Kong", seconds: 630), Result(boat: "Alk", seconds: 0, finished: false), Result(boat: "Skua", seconds: 900)]
test("ranking") { expect(ranking(race), ["Heron", "Kong", "Tern", "Skua", "Alk", "Osprey"]) }
test("podium") { expect(podium(race), "1. Heron, 2. Kong, 3. Tern"); expect(podium([race[0]]), "1. Tern"); expect(podium([]), "") }
test("margin") { expect(margin(race), 20); expect(margin([race[0]]) == nil, "One boat has no margin.") }`
  }
});
