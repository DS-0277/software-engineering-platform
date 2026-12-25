window.LESSONS.push({
  id: 'copy-on-write',
  title: 'Copy-on-Write',
  summary: 'Copies that cost nothing, until somebody writes.',
  sections: [
    {
      heading: 'Two owners, one chart',
      html: `
        <p>An array is a value: <code>b = a</code> gives you an own copy. But a million numbers are not really copied at that moment. Both share the same memory, and only when one side <b>writes</b> is a real copy made. This is called <b>copy-on-write</b>.</p>
        <p>Think of a sea chart on the wall. Two people read it. Only when one of them wants to draw on it does that person get their own.</p>`,
      examples: [
        { code: sw`
let a = [3, 7, 12]
var b = a                 // nothing copied yet
print(a == b)
b.append(9)               // now b gets its own memory
print(a, b)` }
      ]
    },
    {
      heading: 'Making it visible',
      html: `
        <p>The memory address shows it. <code>address</code> looks where the elements live. You do not need this in daily work.</p>`,
      examples: [
        { code: sw`
func sameStorage(_ x: [Int], _ y: [Int]) -> Bool {
    x.withUnsafeBufferPointer { p in y.withUnsafeBufferPointer { q in p.baseAddress == q.baseAddress } }
}
let a = Array(1...1000)
var b = a
print("after = :", sameStorage(a, b))
b[0] = 99
print("after a write:", sameStorage(a, b))` }
      ]
    },
    {
      heading: 'When does it cost something?',
      html: `
        <ul><li>One owner writes: nothing is copied. A million <code>append</code> on one array are quick.</li><li>Two owners, one writes: <b>one</b> full copy. After that each has its own.</li><li>A write in a loop, with a new second owner each time: a full copy in each round. That is the trap.</li></ul>`,
      examples: [
        { code: sw`
var log = [0]
var copies = 0
func address(_ x: [Int]) -> UnsafePointer<Int>? { x.withUnsafeBufferPointer { $0.baseAddress } }
log.reserveCapacity(10)
for i in 1...3 {
    let backup = log              // a second owner...
    let before = address(log)
    log.append(i)                 // ...so this has to copy everything
    if address(log) != before { copies += 1 }
    _ = backup.count
}
print("full copies:", copies)` }
      ]
    },
    {
      heading: 'Who has it?',
      html: `
        <p><code>Array</code>, <code>Dictionary</code>, <code>Set</code>, <code>String</code> and <code>Data</code> have it. Your own structs do <b>not</b> get it by themselves. They are copied property by property. As long as big things sit in arrays or texts inside, that is cheap.</p>`
    },
    {
      heading: 'Building it yourself',
      html: `
        <p>Put the big data in a class, and ask before each write whether you are the only owner. <code>isKnownUniquelyReferenced</code> answers that.</p>`,
      examples: [
        { code: sw`
final class Storage { var marks: [String]; init(_ m: [String]) { marks = m } }

struct Chart {
    private var storage = Storage([])
    var marks: [String] { storage.marks }

    init() {}
    mutating func add(_ mark: String) {
        if !isKnownUniquelyReferenced(&storage) {
            print("(copying the chart)")
            storage = Storage(storage.marks)
        }
        storage.marks.append(mark)
    }
}
var mine = Chart()
mine.add("reef")
var yours = mine
yours.add("light")
yours.add("buoy")
print(mine.marks, yours.marks)` }
      ],
      tip: 'Do not avoid copies out of fear. Write clear code with values first, and measure if something is slow (Chapter 13).'
    }
  ],
  exercises: [
    {
      id: 'cw-inout',
      title: 'Change it in place',
      instructions: `<p><code>addTax</code> gets a copy, changes it and gives it back. Turn it into a function that changes the array of the caller directly.</p>`,
      starter: sw`
func addTax(_ prices: [Int]) -> [Int] {
    var copy = prices
    for i in copy.indices { copy[i] += copy[i] / 4 }
    return copy
}
var prices = [100, 200]
prices = addTax(prices)
print(prices)`,
      hint: '_ prices: inout [Int], and the call addTax(&prices)',
      solution: sw`
func addTax(_ prices: inout [Int]) {
    for i in prices.indices { prices[i] += prices[i] / 4 }
}
var prices = [100, 200]
addTax(&prices)
print(prices)`,
      tests: sw`
test("the output") { expect(output, "[125, 250]") }
test("in place") { var p = [40]; addTax(&p); expect(p, [50]) }`
    },
    {
      id: 'cw-unique',
      title: 'Only copy when needed',
      instructions: `<p><code>Counter</code> forgets to check whether it is alone. So <code>a</code> changes when <code>b</code> changes. Repair <code>increase</code>.</p>`,
      starter: sw`
final class Box { var value: Int; init(_ v: Int) { value = v } }
struct Counter {
    private var box = Box(0)
    var value: Int { box.value }
    init() {}
    mutating func increase() {
        box.value += 1
    }
}`,
      hint: 'if !isKnownUniquelyReferenced(&box) { box = Box(box.value) }',
      solution: sw`
final class Box { var value: Int; init(_ v: Int) { value = v } }
struct Counter {
    private var box = Box(0)
    var value: Int { box.value }
    init() {}
    mutating func increase() {
        if !isKnownUniquelyReferenced(&box) {
            box = Box(box.value)
        }
        box.value += 1
    }
}`,
      tests: sw`
test("independent") { var a = Counter(); a.increase(); var b = a; b.increase(); expect(a.value, 1); expect(b.value, 2); a.increase(); a.increase(); expect(b.value, 2) }
test("checked") { uses("isKnownUniquelyReferenced", "Ask if there is another owner.") }`
    }
  ],
  quiz: [
    { q: '<code>var b = a</code> for an array with a million numbers. When is it copied?', options: ['Immediately', 'At the first write, if both still use it', 'Never', 'When the program ends'], answer: 1, explain: 'Until then, both look at the same memory.' },
    { q: 'Which types have copy-on-write?', options: ['All structs', '<code>Array</code>, <code>Dictionary</code>, <code>Set</code> and <code>String</code>', 'All classes', 'Only <code>Int</code>'], answer: 1, explain: 'For your own types you have to build it, if you need it at all.' },
    { q: 'When is a write free of copying?', options: ['Always', 'When the array has only one owner', 'When it is short', 'Never'], answer: 1, explain: 'That is the usual case.' },
    { q: 'What does <code>isKnownUniquelyReferenced(&amp;x)</code> tell you?', options: ['Whether <code>x</code> is unique in the list', 'Whether nobody else holds this object', 'Whether <code>x</code> was changed', 'The address'], answer: 1, explain: 'Then you may write without a copy.' }
  ],
  project: {
    id: 'cw-text',
    title: 'Project: a text with history',
    instructions: `<p>Write a struct <code>Document</code> whose content sits in a class <code>Page</code> (with <code>lines: [String]</code> and a counter <code>copies</code> that is passed on and goes up by one at every real copy).</p>
      <ul><li><code>add(_ line: String)</code> and <code>replace(_ index: Int, with line: String)</code> copy the page <b>only</b> if it is shared</li><li><code>text</code>: the lines, joined by line breaks</li><li><code>copies</code>: how many real copies led to this page</li><li><code>replace</code> with a number that does not exist does nothing, and also copies nothing</li></ul>`,
    starter: sw`
final class Page {
    var lines: [String]
    let copies: Int
    init(lines: [String], copies: Int) { self.lines = lines; self.copies = copies }
}
struct Document {
    private var page = Page(lines: [], copies: 0)
    init() {}
}`,
    hint: 'One private mutating func own() that checks and copies. Both methods call it before they write.',
    solution: sw`
final class Page {
    var lines: [String]
    let copies: Int
    init(lines: [String], copies: Int) { self.lines = lines; self.copies = copies }
}
struct Document {
    private var page = Page(lines: [], copies: 0)
    init() {}

    var text: String { page.lines.joined(separator: "\n") }
    var copies: Int { page.copies }

    private mutating func own() {
        if !isKnownUniquelyReferenced(&page) {
            page = Page(lines: page.lines, copies: page.copies + 1)
        }
    }
    mutating func add(_ line: String) {
        own()
        page.lines.append(line)
    }
    mutating func replace(_ index: Int, with line: String) {
        guard page.lines.indices.contains(index) else { return }
        own()
        page.lines[index] = line
    }
}`,
    tests: sw`
test("alone: no copy") { var d = Document(); d.add("a"); d.add("b"); expect(d.copies, 0); expect(d.text, "a\nb") }
test("shared: one copy") { var d = Document(); d.add("a"); var e = d; e.add("b"); e.add("c"); expect(e.copies, 1); expect(d.copies, 0); expect(d.text, "a"); expect(e.text, "a\nb\nc") }
test("replace") { var d = Document(); d.add("a"); var e = d; e.replace(5, with: "x"); expect(e.copies, 0); e.replace(0, with: "x"); expect(e.text, "x"); expect(d.text, "a") }`
  }
});
