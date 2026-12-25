window.LESSONS.push({
  id: 'some-any',
  title: 'some and any',
  summary: 'One fixed type that I keep to myself, or a box for anything that fits.',
  sections: [
    {
      heading: 'any: a box with whatever fits',
      html: `
        <p><code>any Vessel</code> is a box. Today a ferry can be in it, tomorrow a tug. So a list may hold a mixture. The box costs a little: at each call, Swift has to look what is inside.</p>`,
      examples: [
        { code: sw`
protocol Vessel { var name: String { get } }
struct Ferry: Vessel { let name = "Heron" }
struct Tug: Vessel { let name = "Tern" }

var guest: any Vessel = Ferry()
print(guest.name)
guest = Tug()                                    // something else in the same box
print(guest.name)
let mixed: [any Vessel] = [Ferry(), Tug(), Ferry()]
print(mixed.map(\.name))` }
      ]
    },
    {
      heading: 'some: one certain type, without its name',
      html: `
        <p><code>some Vessel</code> means: it is <b>one</b> fixed type. The compiler knows which, you only need to know the ability. As a parameter, it is the shortest way to write a generic function.</p>`,
      examples: [
        { code: sw`
protocol Vessel { var name: String { get } }
struct Ferry: Vessel { let name = "Heron" }

func greet(_ vessel: some Vessel) { print("Ahoy, \(vessel.name)!") }
greet(Ferry())

func biggest(_ list: some Collection<Int>) -> Int { list.max() ?? 0 }
print(biggest([3, 9, 4]), biggest(Set([1, 2])))` }
      ]
    },
    {
      heading: 'some as a result',
      html: `
        <p>The function says "you get a <code>Vessel</code>" and keeps the type to itself. All ways through the function must give the <b>same</b> type. SwiftUI's <code>var body: some View</code> is the best-known example.</p>`,
      examples: [
        { code: sw`
func evenDepths(_ depths: [Int]) -> some Sequence<Int> {
    depths.lazy.filter { $0 % 2 == 0 }.map { $0 * 10 }     // the real type is very long
}
for d in evenDepths([3, 4, 6]) { print(d, terminator: " ") }
print()` },
        { caption: 'Two different types are not possible:', expectError: true, code: sw`
protocol Vessel {}
struct Ferry: Vessel {}
struct Tug: Vessel {}
func pick(_ big: Bool) -> some Vessel {
    if big { return Ferry() }
    return Tug()
}
print(pick(true))` }
      ]
    },
    {
      heading: 'From the box to one type',
      html: `
        <p>If you give an <code>any Vessel</code> to a function with <code>some Vessel</code>, Swift opens the box for you.</p>`,
      examples: [
        { code: sw`
protocol Vessel { var name: String { get } }
struct Ferry: Vessel { let name = "Heron" }
struct Tug: Vessel { let name = "Tern" }
func greet(_ vessel: some Vessel) -> String { "\(type(of: vessel)) \(vessel.name)" }

let mixed: [any Vessel] = [Ferry(), Tug()]
for vessel in mixed { print(greet(vessel)) }` }
      ]
    },
    {
      heading: 'What do I take?',
      html: `
        <ul><li>Parameter: start with <code>some</code>.</li><li>Result: a normal type, or <code>some</code> if the type is long or nobody's business.</li><li><code>any</code> when it really has to be mixed: a list with different types, or a property that changes its type.</li></ul>`,
      tip: 'Swift\'s own advice: write <code>some</code> by default, and change to <code>any</code> when the compiler shows that you need it.'
    }
  ],
  exercises: [
    {
      id: 'sa-some',
      title: 'Without a box',
      instructions: `<p>Change the parameter, so that no box is needed. The function stays the same otherwise.</p>`,
      starter: sw`
protocol Priced { var price: Int { get } }
struct Ticket: Priced { let price: Int }

func withTax(_ thing: any Priced) -> Int {
    thing.price * 5 / 4
}
print(withTax(Ticket(price: 80)))`,
      hint: 'One word.',
      solution: sw`
protocol Priced { var price: Int { get } }
struct Ticket: Priced { let price: Int }

func withTax(_ thing: some Priced) -> Int {
    thing.price * 5 / 4
}
print(withTax(Ticket(price: 80)))`,
      tests: sw`
test("the result") { expect(withTax(Ticket(price: 80)), 100) }
test("some") { uses(#"some\s+Priced"#, "Use some."); avoids(#"any\s+Priced"#, "any is not needed here.") }`
    },
    {
      id: 'sa-any',
      title: 'A mixed list',
      instructions: `<p><code>cheapest</code> should accept tickets and coffees together and give the name of the cheapest thing.</p>`,
      starter: sw`
protocol Item { var name: String { get }; var price: Int { get } }
struct Ticket: Item { let name = "ticket"; let price: Int }
struct Coffee: Item { let name = "coffee"; let price = 35 }`,
      hint: 'func cheapest(_ items: [any Item]) -> String?',
      solution: sw`
protocol Item { var name: String { get }; var price: Int { get } }
struct Ticket: Item { let name = "ticket"; let price: Int }
struct Coffee: Item { let name = "coffee"; let price = 35 }

func cheapest(_ items: [any Item]) -> String? {
    items.min { $0.price < $1.price }?.name
}`,
      tests: sw`
test("mixed") { expect(cheapest([Ticket(price: 60), Coffee()]), "coffee"); expect(cheapest([Ticket(price: 20), Coffee()]), "ticket") }
test("empty") { expect(cheapest([]) == nil, "There is nothing.") }`
    }
  ],
  quiz: [
    { q: 'A list should hold ferries <b>and</b> tugs. Which type?', options: ['<code>[some Vessel]</code>', '<code>[any Vessel]</code>', '<code>[Vessel?]</code>', 'It is not possible'], answer: 1, explain: '<code>some</code> would be one single type for all elements.' },
    { q: 'What does <code>-&gt; some Sequence&lt;Int&gt;</code> promise?', options: ['A different type at each call', 'Always the same type, whose name the caller does not learn', 'An array', 'An optional'], answer: 1, explain: 'The function can later change the type without breaking callers.' },
    { q: 'What does an <code>any</code> box cost?', options: ['Nothing', 'A detour at each call, and sometimes extra memory', 'Twice the money', 'It is always slower than a file'], answer: 1, explain: 'That is why <code>some</code> is the first choice for parameters.' },
    { q: 'What is <code>var body: some View</code> in SwiftUI?', options: ['One certain view type, hidden behind the ability <code>View</code>', 'Any mixture of views in a box', 'An optional view', 'A class'], answer: 0, explain: 'Its real name would often fill many lines.' }
  ],
  project: {
    id: 'sa-shapes',
    title: 'Project: signs on a board',
    instructions: `<p>A board draws signs made of text. The protocol <code>Sign</code> asks for <code>lines: [String]</code>. Write:</p>
      <ul><li><code>Word(_ text:)</code>: one line</li><li><code>Framed(_ inner:)</code>: puts a frame around another sign: <code>+----+</code>, <code>| Hi |</code>, <code>+----+</code>. It keeps the inner type as <code>any Sign</code>.</li><li><code>func stacked(_ top: some Sign, _ bottom: some Sign) -&gt; some Sign</code>: all lines of both, one below the other</li><li><code>func board(_ signs: [any Sign]) -&gt; String</code>: all lines, joined by line breaks</li></ul>
      <p>All lines of the inner sign of <code>Framed</code> get the same width.</p>`,
    starter: sw`
protocol Sign { var lines: [String] { get } }`,
    hint: 'stacked can return a small private struct Stack: Sign { let lines: [String] }. The width: inner.lines.map(\\.count).max() ?? 0.',
    solution: sw`
protocol Sign { var lines: [String] { get } }

struct Word: Sign {
    let lines: [String]
    init(_ text: String) { lines = [text] }
}
struct Framed: Sign {
    let inner: any Sign
    init(_ inner: any Sign) { self.inner = inner }
    var lines: [String] {
        let width = inner.lines.map(\.count).max() ?? 0
        let edge = "+" + String(repeating: "-", count: width + 2) + "+"
        return [edge] + inner.lines.map { "| \($0)\(String(repeating: " ", count: width - $0.count)) |" } + [edge]
    }
}
struct Stack: Sign { let lines: [String] }

func stacked(_ top: some Sign, _ bottom: some Sign) -> some Sign {
    Stack(lines: top.lines + bottom.lines)
}
func board(_ signs: [any Sign]) -> String {
    signs.flatMap(\.lines).joined(separator: "\n")
}`,
    tests: sw`
test("a frame") { expect(Framed(Word("Hi")).lines, ["+----+", "| Hi |", "+----+"]) }
test("stacked") { expect(stacked(Word("Pier"), Word("4")).lines, ["Pier", "4"]) }
test("together") { expect(board([Word("Oslo"), Framed(stacked(Word("Pier"), Word("4")))]), "Oslo\n+------+\n| Pier |\n| 4    |\n+------+") }`
  }
});
