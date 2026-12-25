window.LESSONS.push({
  id: 'subscripts',
  title: 'Subscripts, Dynamic Members and Callable Values',
  summary: 'Your own square brackets, dots and round brackets.',
  sections: [
    {
      heading: 'Your own square brackets',
      html: `
        <p>A <code>subscript</code> is a mixture of a method and a computed property. It can have several parameters, labels and default values, and it can be overloaded.</p>`,
      examples: [
        { code: sw`
struct Deck {
    let rows: Int, seats: Int
    private var taken: Set<Int> = []
    init(rows: Int, seats: Int) { self.rows = rows; self.seats = seats }

    subscript(row: Int, seat: Int) -> Bool {
        get { taken.contains(row * seats + seat) }
        set {
            if newValue { taken.insert(row * seats + seat) } else { taken.remove(row * seats + seat) }
        }
    }
    subscript(row row: Int) -> String {
        (0..<seats).map { self[row, $0] ? "X" : "." }.joined()
    }
}
var deck = Deck(rows: 2, seats: 4)
deck[0, 1] = true
deck[0, 3].toggle()
print(deck[row: 0], deck[row: 1])` }
      ]
    },
    {
      heading: 'static subscripts',
      html: `
        <p>A type itself can also have square brackets.</p>`,
      examples: [
        { code: sw`
enum Port {
    static let names = ["BGO": "Bergen", "OSL": "Oslo"]
    static subscript(code: String) -> String { names[code] ?? "?" }
}
print(Port["OSL"], Port["XXX"])` }
      ]
    },
    {
      heading: 'Names that you invent: dynamic members',
      html: `
        <p>With <code>@dynamicMemberLookup</code>, a dot followed by a name that does not exist becomes a call of <code>subscript(dynamicMember:)</code>. With a <b>text</b>, everything is possible, also mistakes.</p>
        <p>With a <b>key path</b>, the compiler checks the names. That is how a wrapper can pass on all properties of its content. SwiftUI's <code>Binding</code> does this: <code>$boat.name</code>.</p>`,
      examples: [
        { code: sw`
@dynamicMemberLookup
struct Settings {
    private var values = ["port": "Bergen", "speed": "12"]
    init() {}
    subscript(dynamicMember name: String) -> String { values[name] ?? "(not set)" }
}
let settings = Settings()
print(settings.port, settings.speed, settings.sped)` },
        { code: sw`
struct Boat { var name = "Heron"; var seats = 4 }

@dynamicMemberLookup
struct Tracked<Value> {
    private(set) var value: Value
    private(set) var changes = 0
    init(_ value: Value) { self.value = value }
    subscript<T>(dynamicMember path: WritableKeyPath<Value, T>) -> T {
        get { value[keyPath: path] }
        set { value[keyPath: path] = newValue; changes += 1 }
    }
}
var boat = Tracked(Boat())
boat.seats += 1
boat.name = "Tern"
print(boat.name, boat.seats, boat.changes)` }
      ]
    },
    {
      heading: 'A value that you can call',
      html: `
        <p>If a type has a method <code>callAsFunction</code>, you may put round brackets directly behind a value. That suits things that do exactly one job.</p>`,
      examples: [
        { code: sw`
struct Converter {
    let factor: Double
    func callAsFunction(_ x: Double) -> Double { x * factor }
}
let toKmh = Converter(factor: 1.852)
print(toKmh(10))
print([1.0, 2.0].map { toKmh($0) })` }
      ],
      tip: 'All of this makes calls short. It also makes them mysterious. Use it when readers would guess correctly what happens.'
    }
  ],
  exercises: [
    {
      id: 'su-grid',
      title: 'A chess board of piers',
      instructions: `<p>Give <code>Grid</code> a subscript with <code>x</code> and <code>y</code>, for reading and writing. Positions outside give 0 and ignore writing.</p>`,
      starter: sw`
struct Grid {
    let width: Int, height: Int
    private var cells: [Int]
    init(width: Int, height: Int) {
        self.width = width
        self.height = height
        cells = Array(repeating: 0, count: width * height)
    }
}`,
      hint: 'private func index(_ x: Int, _ y: Int) -> Int? helps in both directions.',
      solution: sw`
struct Grid {
    let width: Int, height: Int
    private var cells: [Int]
    init(width: Int, height: Int) {
        self.width = width
        self.height = height
        cells = Array(repeating: 0, count: width * height)
    }
    private func index(_ x: Int, _ y: Int) -> Int? {
        (0..<width).contains(x) && (0..<height).contains(y) ? y * width + x : nil
    }
    subscript(x: Int, y: Int) -> Int {
        get { index(x, y).map { cells[$0] } ?? 0 }
        set { if let i = index(x, y) { cells[i] = newValue } }
    }
}`,
      tests: sw`
test("read and write") { var g = Grid(width: 3, height: 2); g[2, 1] = 7; g[0, 0] += 2; expect(g[2, 1], 7); expect(g[0, 0], 2); expect(g[1, 1], 0) }
test("outside") { var g = Grid(width: 3, height: 2); g[3, 0] = 9; expect(g[3, 0], 0); expect(g[0, 1], 0); expect(g[-1, 0], 0) }`
    },
    {
      id: 'su-call',
      title: 'Call it',
      instructions: `<p><code>Discount(percent: 25)</code> should be usable like a function: <code>d(200)</code> gives 150.</p>`,
      starter: sw`
struct Discount {
    let percent: Int
}`,
      hint: 'func callAsFunction(_ price: Int) -> Int',
      solution: sw`
struct Discount {
    let percent: Int
    func callAsFunction(_ price: Int) -> Int {
        price - price * percent / 100
    }
}`,
      tests: sw`
test("a call") { let d = Discount(percent: 25); expect(d(200), 150); expect(Discount(percent: 0)(80), 80) }`
    }
  ],
  quiz: [
    { q: 'What can a subscript have?', options: ['Only one parameter', 'Several parameters, labels, and <code>get</code> and <code>set</code>', 'Only numbers', 'No return type'], answer: 1, explain: 'It is written like a computed property with parameters.' },
    { q: 'What does <code>subscript(dynamicMember:)</code> with a key path add?', options: ['Speed', 'Names that are checked by the compiler', 'Texts as names', 'Nothing'], answer: 1, explain: 'With a <code>String</code>, a typing mistake is noticed only at run time.' },
    { q: '<code>converter(10)</code> works although <code>converter</code> is a struct. Why?', options: ['Every struct can do this', 'It has a method <code>callAsFunction</code>', 'It is a closure', 'It has a subscript'], answer: 1, explain: 'The compiler turns it into <code>converter.callAsFunction(10)</code>.' },
    { q: 'When should you <b>not</b> use these tools?', options: ['In structs', 'When a reader would not guess what happens', 'In extensions', 'With texts'], answer: 1, explain: 'A method with a good name is often better.' }
  ],
  project: {
    id: 'su-json',
    title: 'Project: walk through nested data',
    instructions: `<p>Data from outside often looks like this: dictionaries in lists in dictionaries. Write <code>indirect enum Data2</code> with <code>text(String)</code>, <code>number(Int)</code>, <code>list([Data2])</code>, <code>object([String: Data2])</code> and <code>missing</code>, and make this possible:</p>
      <ul><li><code>data.crew[0].name</code>: dot for objects, a number for lists. What does not exist gives <code>missing</code>, never a crash.</li><li><code>data["crew"]</code> as another way to write the same</li><li><code>.string</code> and <code>.int</code> as optionals</li><li><code>data.path("crew.0.name")</code>: the same way as a text</li></ul>`,
    starter: sw`
@dynamicMemberLookup
indirect enum Data2 {
    case text(String), number(Int), list([Data2]), object([String: Data2]), missing
}`,
    hint: 'path: split(separator: "."), then reduce(self) { d, part in Int(part).map { d[$0] } ?? d[String(part)] }',
    solution: sw`
@dynamicMemberLookup
indirect enum Data2 {
    case text(String), number(Int), list([Data2]), object([String: Data2]), missing

    subscript(key: String) -> Data2 {
        if case .object(let all) = self { return all[key] ?? .missing }
        return .missing
    }
    subscript(index: Int) -> Data2 {
        if case .list(let all) = self, all.indices.contains(index) { return all[index] }
        return .missing
    }
    subscript(dynamicMember name: String) -> Data2 { self[name] }

    var string: String? { if case .text(let s) = self { s } else { nil } }
    var int: Int? { if case .number(let n) = self { n } else { nil } }

    func path(_ text: String) -> Data2 {
        text.split(separator: ".").reduce(self) { data, part in
            if let index = Int(part) { return data[index] }
            return data[String(part)]
        }
    }
}`,
    tests: sw`
let ship = Data2.object(["name": .text("Heron"), "crew": .list([.object(["name": .text("Ada"), "age": .number(36)]), .text("Bo")])])
test("dots and numbers") { expect(ship.name.string, "Heron"); expect(ship.crew[0].name.string, "Ada"); expect(ship.crew[0].age.int, 36); expect(ship.crew[1].string, "Bo") }
test("nothing there") { expect(ship.crew[9].name.string == nil, "There is no crew member 9."); expect(ship.name.name.string == nil, "A text has no members."); expect(ship.name.int == nil, "The name is no number.") }
test("other ways") { expect(ship["crew"][0]["name"].string, "Ada"); expect(ship.path("crew.0.age").int, 36); expect(ship.path("crew.x").string == nil, "x is no position.") }`
  }
});
