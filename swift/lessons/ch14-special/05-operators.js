window.LESSONS.push({
  id: 'operators',
  title: 'Operators',
  summary: 'Plus for your own types, and how to keep the reader on your side.',
  sections: [
    {
      heading: 'Operators are functions',
      html: `
        <p><code>+</code> is a function with a strange name. For your own type, you write it as a <code>static func</code>.</p>
        <p>Between two values: <b>infix</b>. In front: <code>prefix</code>. Behind: <code>postfix</code>.</p>`,
      examples: [
        { code: sw`
struct Position: Equatable {
    var x = 0, y = 0
    static func + (a: Position, b: Position) -> Position { Position(x: a.x + b.x, y: a.y + b.y) }
    static func * (a: Position, n: Int) -> Position { Position(x: a.x * n, y: a.y * n) }
    static prefix func - (a: Position) -> Position { Position(x: -a.x, y: -a.y) }
    static func += (a: inout Position, b: Position) { a = a + b }
}
var boat = Position(x: 1, y: 2)
boat += Position(x: 3) * 2
print(boat, -boat)` }
      ]
    },
    {
      heading: 'Who goes first?',
      html: `
        <p><code>*</code> binds more tightly than <code>+</code>, and <code>+</code> more than <code>==</code>. These levels are called <b>precedence groups</b>. Your own <code>+</code> keeps the level of the known <code>+</code>.</p>`,
      examples: [
        { code: sw`
print(2 + 3 * 4, (2 + 3) * 4, 10 - 3 - 2)
print(true || false && false)               // && before ||
print(1 << 3 + 1)                           // careful: << binds more tightly than +` }
      ]
    },
    {
      heading: 'A new sign',
      html: `
        <p>You can invent operators out of characters such as <code>+ - * / &lt; &gt; = ! &amp; | ^ ~ ?</code>. First declare it with a level, then write the function.</p>`,
      examples: [
        { code: sw`
infix operator ** : MultiplicationPrecedence
func ** (base: Int, n: Int) -> Int { (0..<n).reduce(1) { r, _ in r * base } }

infix operator ?! : NilCoalescingPrecedence
struct Missing: Error { let text: String }
func ?! <T>(value: T?, text: String) throws -> T {
    guard let value else { throw Missing(text: text) }
    return value
}
print(2 ** 10, 1 + 2 ** 3)
do { print(try Int("x") ?! "not a number") } catch { print(error) }` }
      ]
    },
    {
      heading: 'A level of your own',
      html: `
        <p>With an own group, you decide the level and the direction (<code>associativity</code>) yourself.</p>`,
      examples: [
        { code: sw`
precedencegroup PipePrecedence {
    associativity: left
    lowerThan: NilCoalescingPrecedence
}
infix operator |> : PipePrecedence
func |> <A, B>(value: A, work: (A) -> B) -> B { work(value) }

let label = " heron " |> { $0.split(separator: " ").joined() } |> { $0.uppercased() }
print(label)` }
      ]
    },
    {
      heading: 'Should you?',
      html: `
        <ul><li>Known signs for things that behave like numbers (points, money, times): yes.</li><li><code>+</code> for something that is not an addition: no. <code>boat + captain</code> says nothing.</li><li>New signs: almost never. Nobody can search for <code>&lt;~&gt;</code>, and nobody can say it aloud.</li></ul>`,
      tip: 'If you write <code>+</code> for a type with a zero, let it follow <code>AdditiveArithmetic</code>. Then <code>reduce(.zero, +)</code> and more work for it.'
    }
  ],
  exercises: [
    {
      id: 'op-money',
      title: 'Add money',
      instructions: `<p>Write <code>+</code> and <code>-</code> for <code>Money</code>, and <code>*</code> with an <code>Int</code> on the right.</p>`,
      starter: sw`
struct Money: Equatable {
    var ore: Int
}`,
      hint: 'static func + (a: Money, b: Money) -> Money { … }',
      solution: sw`
struct Money: Equatable {
    var ore: Int
    static func + (a: Money, b: Money) -> Money { Money(ore: a.ore + b.ore) }
    static func - (a: Money, b: Money) -> Money { Money(ore: a.ore - b.ore) }
    static func * (a: Money, n: Int) -> Money { Money(ore: a.ore * n) }
}`,
      tests: sw`
test("all three") { expect((Money(ore: 100) + Money(ore: 50) * 3 - Money(ore: 1)).ore, 249) }`
    },
    {
      id: 'op-range',
      title: 'About the same',
      instructions: `<p>Write an operator <code>≈</code> for two <code>Double</code> values that is <code>true</code> when they are less than 0.01 apart. It has the level of comparisons.</p>`,
      starter: sw`
`,
      hint: 'infix operator ≈ : ComparisonPrecedence, then func ≈ (a: Double, b: Double) -> Bool',
      solution: sw`
infix operator ≈ : ComparisonPrecedence
func ≈ (a: Double, b: Double) -> Bool { abs(a - b) < 0.01 }`,
      tests: sw`
test("near and far") { expect(0.1 + 0.2 ≈ 0.3, true); expect(1.0 ≈ 1.1, false); expect(2.0 ≈ 1.995, true) }`
    }
  ],
  quiz: [
    { q: 'How do you write <code>+</code> for your own type?', options: ['<code>func plus</code>', '<code>static func + (a: T, b: T) -&gt; T</code>', '<code>operator +</code>', 'It is not possible'], answer: 1, explain: 'Operators are functions with special names.' },
    { q: 'What is a precedence group for?', options: ['For the colour', 'It says what is calculated first', 'For private operators', 'For speed'], answer: 1, explain: '<code>1 + 2 * 3</code> needs to know that <code>*</code> comes first.' },
    { q: 'When is an own <code>+</code> a good idea?', options: ['When it behaves like an addition', 'When it is shorter', 'Always', 'For classes'], answer: 0, explain: 'Readers expect <code>a + b == b + a</code>, at least for numbers.' },
    { q: 'What is wrong with <code>&lt;~&gt;</code>?', options: ['It does not compile', 'Nobody can guess, say or search for it', 'It is slow', 'It needs a class'], answer: 1, explain: 'A method with a name is kinder.' }
  ],
  project: {
    id: 'op-vector',
    title: 'Project: wind and course',
    instructions: `<p>Write a struct <code>Vector</code> with <code>x</code> and <code>y</code> (<code>Double</code>) that follows <code>AdditiveArithmetic</code> and also has:</p>
      <ul><li><code>*</code> with a number on the <b>right and</b> on the <b>left</b>, <code>/</code> with a number, prefix <code>-</code></li><li><code>length</code>, and <code>•</code> (dot product) with the level of a multiplication</li><li><code>sum()</code> for every <code>Sequence</code> of <code>AdditiveArithmetic</code> elements, so also for <code>[Int]</code></li><li><code>drift(_ course: Vector, _ winds: [Vector]) -&gt; Vector</code>: the course plus the <b>average</b> wind; without winds, just the course</li></ul>`,
    starter: sw`
struct Vector: Equatable {
    var x = 0.0, y = 0.0
}`,
    hint: 'AdditiveArithmetic asks for zero, + and -. extension Sequence where Element: AdditiveArithmetic { func sum() -> Element { reduce(.zero, +) } }',
    solution: sw`
struct Vector: Equatable, AdditiveArithmetic {
    var x = 0.0, y = 0.0
    static let zero = Vector()
    static func + (a: Vector, b: Vector) -> Vector { Vector(x: a.x + b.x, y: a.y + b.y) }
    static func - (a: Vector, b: Vector) -> Vector { Vector(x: a.x - b.x, y: a.y - b.y) }
    static func * (a: Vector, n: Double) -> Vector { Vector(x: a.x * n, y: a.y * n) }
    static func * (n: Double, a: Vector) -> Vector { a * n }
    static func / (a: Vector, n: Double) -> Vector { Vector(x: a.x / n, y: a.y / n) }
    static prefix func - (a: Vector) -> Vector { a * -1 }
    var length: Double { (x * x + y * y).squareRoot() }
}
infix operator • : MultiplicationPrecedence
func • (a: Vector, b: Vector) -> Double { a.x * b.x + a.y * b.y }

extension Sequence where Element: AdditiveArithmetic {
    func sum() -> Element { reduce(.zero, +) }
}
func drift(_ course: Vector, _ winds: [Vector]) -> Vector {
    winds.isEmpty ? course : course + winds.sum() / Double(winds.count)
}`,
    tests: sw`
let a = Vector(x: 3, y: 4), b = Vector(x: 1, y: -2)
test("calculate") { expect(a + b, Vector(x: 4, y: 2)); expect(a - b, Vector(x: 2, y: 6)); expect(2 * a, a * 2); expect(a / 2, Vector(x: 1.5, y: 2)); expect(-b, Vector(x: -1, y: 2)) }
test("length and dot") { expect(a.length, 5); expect(1 + a • b, -4) }
test("sum") { expect([1, 2, 3].sum(), 6); expect([a, b].sum(), Vector(x: 4, y: 2)); expect([Vector]().sum(), .zero) }
test("drift") { expect(drift(a, [Vector(x: 2, y: 0), Vector(x: 0, y: 2)]), Vector(x: 4, y: 5)); expect(drift(a, []), a) }`
  }
});
