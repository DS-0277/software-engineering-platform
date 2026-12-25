window.LESSONS.push({
  id: 'optional-map',
  title: 'map, flatMap and compactMap',
  summary: 'Work on the content without opening the crate yourself.',
  sections: [
    {
      heading: 'map: change what is inside',
      html: `
        <p><code>map</code> on an optional runs your closure only if there is something inside. The result is packed again. <code>$0</code> stands for the content (Chapter 6).</p>`,
      examples: [
        { code: sw`
let seats: Int? = 4
let empty: Int? = nil
print(seats.map { $0 * 2 } as Any)
print(empty.map { $0 * 2 } as Any)

let label = seats.map { "\($0) seats" } ?? "sold out"
print(label)` }
      ]
    },
    {
      heading: 'Why not ?. every time?',
      html: `
        <p><code>?.</code> calls something that <b>belongs</b> to the value: <code>name?.count</code>. With <code>map</code>, you give the value to something else, for example to an initializer or your own function.</p>`,
      examples: [
        { code: sw`
struct Cabin { var number: Int }
let number: Int? = 12
let cabin = number.map(Cabin.init)
print(cabin?.number ?? 0)

func stars(_ n: Int) -> String { String(repeating: "*", count: n) }
print(Int("3").map(stars) ?? "-")` }
      ]
    },
    {
      heading: 'flatMap: no crate inside a crate',
      html: `
        <p>If your closure returns an optional itself, <code>map</code> gives you a double crate: <code>Int??</code>. <code>flatMap</code> keeps it single.</p>`,
      examples: [
        { code: sw`
let text: String? = "12"
let a = text.map { Int($0) }
let b = text.flatMap { Int($0) }
print(type(of: a), type(of: b))
print(b ?? 0)` }
      ]
    },
    {
      heading: 'compactMap: throw the empty ones away',
      html: `
        <p>For lists. It runs your closure for each element and keeps only what is not <code>nil</code>.</p>`,
      examples: [
        { code: sw`
let input = ["4", "x", "7", "", "2"]
print(input.map { Int($0) })
print(input.compactMap { Int($0) })

let captains: [String?] = ["Ada", nil, "Bo"]
print(captains.compactMap { $0 })` }
      ]
    },
    {
      heading: 'Which one do I need?',
      html: `
        <ul><li>One optional, closure gives a normal value: <code>map</code></li><li>One optional, closure gives an optional: <code>flatMap</code></li><li>A list, closure gives an optional: <code>compactMap</code></li></ul>`,
      tip: '<code>if let</code> is never wrong. Use <code>map</code> when the line really becomes easier to read.'
    }
  ],
  exercises: [
    {
      id: 'om-total',
      title: 'Add what is a number',
      instructions: `<p><code>total</code> should add up all texts that are numbers and ignore the rest.</p>`,
      starter: sw`
func total(_ texts: [String]) -> Int {
    var sum = 0
    return sum
}
print(total(["10", "free", "5"]))`,
      hint: 'for n in texts.compactMap({ Int($0) })',
      solution: sw`
func total(_ texts: [String]) -> Int {
    var sum = 0
    for n in texts.compactMap({ Int($0) }) {
        sum += n
    }
    return sum
}
print(total(["10", "free", "5"]))`,
      tests: sw`
test("mixed") { expect(total(["10", "free", "5"]), 15) }
test("none") { expect(total(["a"]), 0) }
test("compactMap") { uses("compactMap", "Use compactMap.") }`
    },
    {
      id: 'om-map',
      title: 'One line',
      instructions: `<p>Write <code>price</code> in one line with <code>map</code> and <code>??</code>: <code>12</code> becomes <code>12 kr</code>, <code>nil</code> becomes <code>free</code>.</p>`,
      starter: sw`
func price(_ kr: Int?) -> String {
    if let kr {
        return "\(kr) kr"
    }
    return "free"
}
print(price(12))`,
      hint: 'kr.map { "\\($0) kr" } ?? "free"',
      solution: sw`
func price(_ kr: Int?) -> String {
    kr.map { "\($0) kr" } ?? "free"
}
print(price(12))`,
      tests: sw`
test("12") { expect(price(12), "12 kr") }
test("nil") { expect(price(nil), "free") }
test("map") { uses(#"\.map"#, "Use map."); avoids(#"\bif\b"#, "No if is needed.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>nil</code> become after <code>.map { $0 + 1 }</code>?', options: ['<code>1</code>', '<code>nil</code>', 'An error', '<code>Optional(1)</code>'], answer: 1, explain: 'There is nothing inside, so the closure does not run.' },
    { q: 'Your closure returns an <code>Int?</code>, and you want no double crate. Which one?', options: ['<code>map</code>', '<code>flatMap</code>', '<code>filter</code>', '<code>forEach</code>'], answer: 1, explain: '<code>map</code> would give an <code>Int??</code>.' },
    { q: '<code>["1", "a", "3"].compactMap { Int($0) }</code> gives', options: ['<code>[1, nil, 3]</code>', '<code>[1, 3]</code>', '<code>[1, 0, 3]</code>', '<code>nil</code>'], answer: 1, explain: 'It leaves out every <code>nil</code> and gives an array of normal numbers.' },
    { q: 'When is <code>?.</code> the better choice?', options: ['When you want a property or method of the value', 'When you want to use your own function', 'For lists', 'Never'], answer: 0, explain: '<code>name?.count</code> is shorter than <code>name.map { $0.count }</code>.' }
  ],
  project: {
    id: 'om-lines',
    title: 'Project: only the good lines',
    instructions: `<p>A list of lines like <code>Heron:4</code> contains rubbish. Write <code>parse(_ line: String) -&gt; (name: String, seats: Int)?</code>, which gives <code>nil</code> for a line without exactly two parts or without a number. Then write <code>fleet(_ lines: [String]) -&gt; String</code>, which uses <code>compactMap</code> and gives the good ones as <code>Heron 4, Tern 2</code>.</p>`,
    starter: sw`
let lines = ["Heron:4", "???", "Tern:2", "Osprey:many"]`,
    hint: 'In fleet: lines.compactMap(parse) gives tuples. Then map each one to a text and use joined(separator: ", ").',
    solution: sw`
let lines = ["Heron:4", "???", "Tern:2", "Osprey:many"]

func parse(_ line: String) -> (name: String, seats: Int)? {
    let parts = line.split(separator: ":")
    guard parts.count == 2, let seats = Int(parts[1]) else { return nil }
    return (String(parts[0]), seats)
}
func fleet(_ lines: [String]) -> String {
    lines.compactMap(parse).map { "\($0.name) \($0.seats)" }.joined(separator: ", ")
}
print(fleet(lines))`,
    tests: sw`
test("parse") { expect(parse("Heron:4")?.name, "Heron"); expect(parse("Heron:4")?.seats, 4); expect(parse("Osprey:many") == nil, "many is not a number."); expect(parse("???") == nil, "There is only one part.") }
test("fleet") { expect(fleet(["Heron:4", "???", "Tern:2"]), "Heron 4, Tern 2"); expect(fleet(["x"]), "") }
test("compactMap") { uses("compactMap", "Use compactMap.") }`
  }
});
