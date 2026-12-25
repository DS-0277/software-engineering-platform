window.LESSONS.push({
  id: 'predict',
  title: 'What Does This Print?',
  summary: 'Ten small programs that trip people up. First say it, then run it.',
  sections: [
    {
      heading: 'How this works',
      html: `
        <p>Interviewers like short programs with a twist. Read each one, <b>say your answer aloud</b>, and only then press Run. If you were wrong, read the explanation below it. Being wrong here is cheap.</p>`
    },
    {
      heading: 'Values and references',
      html: `
        <p><code>a</code> and <code>b</code> are the same boat, so 9. <code>chart</code> is a copy, so 5. And <code>let b</code> does not stop anybody from changing the *inside* of a class.</p>
        <p>The loop goes over the <b>old</b> value of the array. It does not run forever, and nothing breaks.</p>`,
      examples: [
        { code: sw`
struct Chart { var depth = 3 }
class Boat { var chart = Chart() }

let a = Boat()
let b = a
var chart = a.chart
b.chart.depth = 9
chart.depth = 5
print(a.chart.depth, chart.depth)` },
        { code: sw`
var numbers = [1, 2, 3]
for n in numbers { numbers.append(n * 10) }
print(numbers)` }
      ]
    },
    {
      heading: 'Closures',
      html: `
        <p>A closure captures the <b>variable</b>. A capture list copies the <b>value</b> of that moment.</p>
        <p>Each round has its own <code>i</code>. In some other languages, you would get the last one three times.</p>`,
      examples: [
        { code: sw`
var price = 60
let live = { price }
let fixed = { [price] in price }
price = 80
print(live(), fixed())` },
        { code: sw`
var work: [() -> Int] = []
for i in 1...3 { work.append { i * i } }
print(work.map { $0() })` }
      ]
    },
    {
      heading: 'Protocols and classes',
      html: `
        <p><code>name</code> is a requirement, so the version of <code>Gull</code> always wins. <code>song</code> exists only in the extension. For <code>any Bird</code>, the compiler can only take that one.</p>
        <p>Swift fills in the new properties <b>before</b> it calls the initializer above. So <code>seats</code> is already 60. In Java, you would see 0.</p>`,
      examples: [
        { code: sw`
protocol Bird { func name() -> String }
extension Bird {
    func name() -> String { "bird" }
    func song() -> String { "..." }
}
struct Gull: Bird {
    func name() -> String { "gull" }
    func song() -> String { "kree" }
}
let a = Gull(), b: any Bird = Gull()
print(a.name(), a.song(), b.name(), b.song())` },
        { code: sw`
class Ship {
    init() { describe() }
    func describe() { print("ship") }
}
class Ferry: Ship {
    var seats = 60
    override func describe() { print("ferry with \(seats)") }
}
_ = Ferry()` }
      ]
    },
    {
      heading: 'Optionals, defer and order',
      html: `
        <p>The value to be returned is fixed <b>before</b> <code>defer</code> runs. So the result is 1.</p>`,
      examples: [
        { code: sw`
let texts = ["1", "x", "3"]
print(texts.map { Int($0) }.count, texts.compactMap { Int($0) }.count)

let nested: Int?? = .some(nil)
print(nested == nil, nested! == nil)` },
        { code: sw`
func work() -> Int {
    var n = 1
    defer { n = 100; print("defer", n) }
    print("work", n)
    return n
}
print("result", work())` }
      ]
    },
    {
      heading: 'Tasks',
      html: `
        <p><code>Task { }</code> only puts the work in the queue. The main actor is still busy, so <code>2</code> comes first. At the <code>await</code>, it becomes free.</p>
        <p>Both check before one of them pays. The actor prevents a data race, but not this mistake in thinking.</p>`,
      examples: [
        { code: sw`
@MainActor func go() async {
    print("1")
    let task = Task { print("3") }
    print("2")
    await task.value
    print("4")
}
await go()` },
        { code: sw`
actor Till {
    var money = 100
    func pay(_ kr: Int) async -> Bool {
        guard money >= kr else { return false }
        await Task.yield()               // for example: ask the bank
        money -= kr
        return true
    }
}
let till = Till()
async let a = till.pay(80)
async let b = till.pay(80)
print(await a, await b, await till.money)` }
      ],
      tip: 'When you explain, always name the <b>rule</b> behind it: "a capture list copies at the moment of creation". Then the answer also holds for the next program.'
    }
  ],
  exercises: [
    {
      id: 'pr-fix',
      title: 'Repair the till',
      instructions: `<p>Two payments of 80 must not both succeed with 100 in the till. The <code>Task.yield()</code> stays where it is. If the bank says no, the money goes back.</p>`,
      starter: sw`
actor Till {
    private(set) var money = 100
    func pay(_ kr: Int, bank: @Sendable () async -> Bool) async -> Bool {
        guard money >= kr else { return false }
        await Task.yield()
        guard await bank() else { return false }
        money -= kr
        return true
    }
}`,
      hint: 'Take the money away directly after the check, before the first await.',
      solution: sw`
actor Till {
    private(set) var money = 100
    func pay(_ kr: Int, bank: @Sendable () async -> Bool) async -> Bool {
        guard money >= kr else { return false }
        money -= kr
        await Task.yield()
        guard await bank() else {
            money += kr
            return false
        }
        return true
    }
}`,
      tests: sw`
test("only one wins") { let t = Till(); async let a = t.pay(80) { true }; async let b = t.pay(80) { true }; let r = await [a, b]; expect(r.filter { $0 }.count, 1); expect(await t.money, 20) }
test("the bank says no") { let t = Till(); let r = await t.pay(80) { false }; expect(r, false); expect(await t.money, 100) }`
    },
    {
      id: 'pr-song',
      title: 'Let the gull sing',
      instructions: `<p>Change <b>one</b> thing so that <code>b.song()</code> is <code>kree</code> for <code>any Bird</code> too.</p>`,
      starter: sw`
protocol Bird { func name() -> String }
extension Bird {
    func song() -> String { "..." }
}
struct Gull: Bird {
    func name() -> String { "gull" }
    func song() -> String { "kree" }
}
let b: any Bird = Gull()
print(b.song())`,
      hint: 'What must stand in the protocol, so that the call is looked up at run time?',
      solution: sw`
protocol Bird {
    func name() -> String
    func song() -> String
}
extension Bird {
    func song() -> String { "..." }
}
struct Gull: Bird {
    func name() -> String { "gull" }
    func song() -> String { "kree" }
}
let b: any Bird = Gull()
print(b.song())`,
      tests: sw`
struct Silent: Bird { func name() -> String { "s" } }
test("it sings") { expect(output, "kree"); let s: any Bird = Silent(); expect(s.song(), "...") }`
    }
  ],
  quiz: [
    { q: '<code>for x in list { list.append(x) }</code>: what happens?', options: ['It runs forever', 'It ends: the loop goes over a copy of the value', 'It crashes', 'It does not compile'], answer: 1, explain: 'Arrays are values.' },
    { q: 'A method stands only in a protocol extension. Which one does <code>any P</code> call?', options: ['The one of the type', 'The one of the extension', 'Both', 'None'], answer: 1, explain: 'Only requirements are looked up at run time.' },
    { q: '<code>defer</code> changes a local variable after <code>return n</code>. What does the caller get?', options: ['The changed value', 'The value from before <code>defer</code>', '<code>nil</code>', '0'], answer: 1, explain: 'The result was already read. (With a class, you would see changes inside the object.)' },
    { q: 'What does <code>Task { … }</code> do first?', options: ['It runs to its end', 'It is put in the queue, and the current code goes on', 'It starts a thread', 'It blocks'], answer: 1, explain: 'When it runs depends on which executor is free.' }
  ],
  project: {
    id: 'pr-own',
    title: 'Project: your own riddle',
    instructions: `<p>Now you are the interviewer. Write a program with <b>exactly three</b> printed lines that shows three of these rules, each in one line:</p>
      <ul><li>a struct is copied: print <code>copy: 1 2</code> (the original keeps 1, the copy gets 2)</li><li>a class is shared: print <code>shared: 2 2</code></li><li>a capture list keeps the old value: print <code>captured: 1</code></li></ul>
      <p>The values must come from real variables, not be typed into the text.</p>`,
    starter: sw`
struct Value { var n = 1 }
final class Shared { var n = 1 }`,
    hint: 'var a = Value(); var b = a; b.n = 2; print("copy:", a.n, b.n)',
    solution: sw`
struct Value { var n = 1 }
final class Shared { var n = 1 }

let a = Value()
var b = a
b.n = 2
print("copy:", a.n, b.n)

let c = Shared()
let d = c
d.n = 2
print("shared:", c.n, d.n)

var number = 1
let read = { [number] in number }
number = 2
print("captured:", read())`,
    tests: sw`
test("three lines") { expect(outputLines, ["copy: 1 2", "shared: 2 2", "captured: 1"]) }
test("real variables") { avoids(#""copy: 1 2"|"shared: 2 2"|"captured: 1""#, "Print the values of variables."); uses(#"\[\s*\w+\s*\]\s*in"#, "Use a capture list such as { [number] in … }.") }`
  }
});
