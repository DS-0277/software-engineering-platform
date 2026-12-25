window.LESSONS.push({
  id: 'value-reference',
  title: 'Value or Reference',
  summary: 'A copied chart, or one boat that everybody uses.',
  sections: [
    {
      heading: 'Two behaviours',
      html: `
        <p>Take a sea chart. If I hand you a <b>copy</b>, you can draw on yours, and mine stays clean. That is a <code>struct</code>.</p>
        <p>Now take a boat. If I tell you which pier it lies at, we both mean the <b>same</b> boat. If you paint it red, I have a red boat. That is a <code>class</code>.</p>`,
      examples: [
        { code: sw`
struct Chart { var note = "" }
class Boat { var colour = "white" }

let mine = Chart()
var yours = mine            // a copy
yours.note = "reef here"
print("mine: '\(mine.note)', yours: '\(yours.note)'")

let a = Boat()
let b = a                   // the same boat
b.colour = "red"
print(a.colour, b.colour)` }
      ]
    },
    {
      heading: 'What "let" means for a class',
      html: `
        <p><code>let b</code> fixes <b>which</b> boat it is, not what it looks like. So you may change properties of a constant object. With a struct, that would be an error.</p>`,
      examples: [
        { code: sw`
class Boat { var colour = "white" }
let b = Boat()
b.colour = "red"            // fine
print(b.colour)` }
      ]
    },
    {
      heading: 'Into functions and lists',
      html: `
        <p>The same rule holds everywhere: values are copied, references are shared.</p>`,
      examples: [
        { code: sw`
struct Chart { var note = "" }
class Boat { var colour = "white" }

func paint(_ boat: Boat) { boat.colour = "blue" }
let heron = Boat()
paint(heron)
print(heron.colour)

let chart = Chart()
var pile = [chart, chart]
pile[0].note = "first only"
print(pile[0].note, "|", pile[1].note, "|", chart.note)` }
      ]
    },
    {
      heading: 'Why values are the default',
      html: `
        <p>With a value, nobody far away can change something under your hands. You can read a function without knowing the rest of the program. That is also what makes concurrency safe (Chapter 12).</p>
        <p>Is copying slow? Mostly not. Arrays and texts share their memory until one side writes (Chapter 7).</p>`
    },
    {
      heading: 'Mixed cases',
      html: `
        <p>A struct can hold a reference. Then the copy of the struct points to the same object. That surprises many people, so watch out for it.</p>`,
      examples: [
        { code: sw`
class Engine { var hours = 0 }
struct Boat { var name: String; var engine: Engine }

let one = Boat(name: "Heron", engine: Engine())
var two = one
two.name = "Tern"
two.engine.hours = 100
print(one.name, one.engine.hours)
print(two.name, two.engine.hours)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'vr-copy',
      title: 'Who changed?',
      instructions: `<p>Think first: what does this print? Then turn <code>Log</code> into a type for which <code>b</code> does <b>not</b> change <code>a</code>.</p>`,
      starter: sw`
class Log {
    var lines = 0
    init() {}
}
let a = Log()
var b = a
b.lines = 5
print(a.lines, b.lines)`,
      hint: 'One word is enough. The init can stay or go.',
      solution: sw`
struct Log {
    var lines = 0
    init() {}
}
let a = Log()
var b = a
b.lines = 5
print(a.lines, b.lines)`,
      tests: sw`
test("a stays") { expect(output, "0 5") }`
    },
    {
      id: 'vr-shared',
      title: 'A shared counter',
      instructions: `<p>Both desks should count in the same counter, but each has its own. Repair <code>Counter</code>, so that the last line prints <code>3</code>.</p>`,
      starter: sw`
struct Counter {
    var value = 0
}
struct Desk {
    var counter: Counter
    mutating func sell() { counter.value += 1 }
}
let shared = Counter()
var north = Desk(counter: shared)
var south = Desk(counter: shared)
north.sell(); north.sell(); south.sell()
print(shared.value)`,
      hint: 'A shared thing is a class. A class with default values gets an init() by itself.',
      solution: sw`
class Counter {
    var value = 0
}
struct Desk {
    var counter: Counter
    mutating func sell() { counter.value += 1 }
}
let shared = Counter()
var north = Desk(counter: shared)
var south = Desk(counter: shared)
north.sell(); north.sell(); south.sell()
print(shared.value)`,
      tests: sw`
test("three tickets") { expect(output, "3") }
test("still three") { expect(shared.value, 3) }`
    }
  ],
  quiz: [
    { q: 'You assign a struct to a second variable and change it there. What about the first?', options: ['It stays the same', 'It changes too', 'It becomes <code>nil</code>', 'It is an error'], answer: 0, explain: 'The second variable has its own copy.' },
    { q: 'And with a class?', options: ['It stays the same', 'Both names mean the same object, so it changes too', 'It becomes <code>nil</code>', 'It is an error'], answer: 1, explain: 'A reference is copied, not the object.' },
    { q: '<code>let boat = Boat()</code> with a class. What is constant?', options: ['All properties', 'Which object the name refers to', 'Nothing', 'The name of the class'], answer: 1, explain: 'Properties declared with <code>var</code> can still change.' },
    { q: 'Why does Swift prefer structs?', options: ['They need no name', 'No other part of the program can change your value', 'Classes are forbidden', 'They can inherit'], answer: 1, explain: 'This makes code easier to follow, and safer with several tasks at once.' }
  ],
  project: {
    id: 'vr-undo',
    title: 'Project: undo with values',
    instructions: `<p>Because structs are copied, "undo" is easy: keep the old values. Write a struct <code>Chart</code> with a list <code>marks</code> of texts, and a struct <code>Editor</code> with a <code>chart</code>, a private history and these mutating methods: <code>add(_ mark: String)</code>, which stores the old chart first, and <code>undo()</code>, which goes one step back (and does nothing when there is no step).</p>`,
    starter: sw`
struct Chart {
    var marks: [String] = []
}
struct Editor {
    var chart = Chart()
}`,
    hint: 'private var history: [Chart] = []. In undo: if let old = history.popLast() { chart = old }',
    solution: sw`
struct Chart {
    var marks: [String] = []
}
struct Editor {
    var chart = Chart()
    private var history: [Chart] = []

    init() {}
    mutating func add(_ mark: String) {
        history.append(chart)
        chart.marks.append(mark)
    }
    mutating func undo() {
        if let old = history.popLast() {
            chart = old
        }
    }
}`,
    tests: sw`
test("add and undo") {
    var e = Editor()
    e.add("reef"); e.add("light")
    expect(e.chart.marks, ["reef", "light"])
    e.undo()
    expect(e.chart.marks, ["reef"])
    e.undo(); e.undo()
    expect(e.chart.marks, [])
}
test("editors are independent") {
    var a = Editor(); a.add("reef")
    var b = a
    b.add("light")
    expect(a.chart.marks, ["reef"])
    expect(b.chart.marks, ["reef", "light"])
}`
  }
});
