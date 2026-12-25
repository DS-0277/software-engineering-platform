window.LESSONS.push({
  id: 'noncopyable',
  title: 'Noncopyable Types',
  summary: 'There is only one key, so nobody can make a second one.',
  sections: [
    {
      heading: 'Things that must not be copied',
      html: `
        <p>Normal structs are copied whenever that is useful. But what about a key, a ticket that may be used once, or an open file? A copy would make no sense. <code>~Copyable</code> takes the ability to be copied away. Read it as "not necessarily copyable".</p>
        <p>Why the function? A noncopyable value at the top level of a file is visible everywhere, so nobody may take it away. That works only for local values.</p>`,
      examples: [
        { code: sw`
struct Key: ~Copyable {
    let pier: Int
    func show() { print("key for pier \(pier)") }
}
func test() {
    let key = Key(pier: 4)
    key.show()
    let mine = key         // the key moves over
    mine.show()
}
test()` }
      ]
    },
    {
      heading: 'Gone is gone',
      html: `
        <p>After the move, the old name is empty. The compiler checks this, not the running program.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Key: ~Copyable { let pier: Int }
func test() {
    let key = Key(pier: 4)
    let mine = key
    print(mine.pier)
    print(key.pier)
}
test()` }
      ]
    },
    {
      heading: 'A struct with a deinit',
      html: `
        <p>Because there is only ever one, it is clear when it ends. So a noncopyable struct may have a <code>deinit</code>, without a class and without counting.</p>`,
      examples: [
        { code: sw`
struct Gate: ~Copyable {
    let name: String
    init(_ name: String) { self.name = name; print("\(name) opens") }
    deinit { print("\(name) closes") }
}
func work() {
    let gate = Gate("north")
    print("ships pass \(gate.name)")
}
work()
print("evening")` }
      ]
    },
    {
      heading: 'Functions must say what they do',
      html: `
        <p>With an ordinary value, nobody cares whether a function looks at it or keeps it. Here it matters, so the parameter needs a word: <code>borrowing</code> (only look), <code>inout</code> (change and give back) or <code>consuming</code> (take it). The next lesson is about these.</p>`,
      examples: [
        { code: sw`
struct Ticket: ~Copyable { let seat: Int }
func check(_ t: borrowing Ticket) { print("seat \(t.seat) is fine") }
func tearUp(_ t: consuming Ticket) { print("seat \(t.seat) used") }

func trip() {
    let ticket = Ticket(seat: 12)
    check(ticket)
    check(ticket)
    tearUp(ticket)          // after this, there is no ticket
}
trip()` }
      ]
    },
    {
      heading: 'What it is good for',
      html: `
        <ul><li>Things from the system that must be closed exactly once: files, connections, locks.</li><li>Rights that may be used exactly once.</li><li>Very fast code without any counting.</li></ul>
        <p><code>Mutex</code> and <code>Atomic</code> from <code>Synchronization</code> are noncopyable. Most of your own types stay ordinary structs.</p>`,
      tip: 'A noncopyable value cannot go into an <code>Array</code>. <code>Optional</code> can hold one, and Swift 6.4 brings <code>UniqueArray</code> (lesson 4).'
    }
  ],
  exercises: [
    {
      id: 'nc-once',
      title: 'Only one key',
      instructions: `<p>Make <code>Voucher</code> impossible to copy, so that a second use would not compile.</p>`,
      starter: sw`
struct Voucher {
    let kr: Int
}
func redeem(_ v: Voucher) -> Int { v.kr }`,
      hint: 'struct Voucher: ~Copyable, and the parameter needs consuming.',
      solution: sw`
struct Voucher: ~Copyable {
    let kr: Int
}
func redeem(_ v: consuming Voucher) -> Int { v.kr }`,
      tests: sw`
test("it works") { expect(redeem(Voucher(kr: 50)), 50) }
test("not copyable") { uses(#"~\s*Copyable"#, "Write : ~Copyable."); uses(#"consuming"#, "redeem takes the voucher away.") }`
    },
    {
      id: 'nc-deinit',
      title: 'Always closed',
      instructions: `<p><code>Door</code> should print <code>closed</code> at its end, by itself. The struct must not become a class.</p>`,
      starter: sw`
struct Door {
    init() { print("open") }
}
func visit() {
    let door = Door()
    _ = door
    print("inside")
}
visit()`,
      hint: 'Only a ~Copyable struct may have a deinit. Take _ = door away, because it would move the door.',
      solution: sw`
struct Door: ~Copyable {
    init() { print("open") }
    func stay() { print("inside") }
    deinit { print("closed") }
}
func visit() {
    let door = Door()
    door.stay()
}
visit()`,
      tests: sw`
test("the order") { expect(outputLines, ["open", "inside", "closed"]) }
test("a struct") { uses(#"struct\s+Door"#, "Door stays a struct.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>~Copyable</code> do?', options: ['It makes copies faster', 'It takes the ability to be copied away', 'It makes a class of it', 'It hides the type'], answer: 1, explain: 'Then a value has exactly one owner.' },
    { q: '<code>let b = a</code> with a noncopyable value. What about <code>a</code>?', options: ['It is a copy', 'It must not be used any more', 'It is <code>nil</code>', 'It is locked'], answer: 1, explain: 'The compiler reports every later use.' },
    { q: 'Why may such a struct have a <code>deinit</code>?', options: ['Because it is large', 'There is exactly one, so its end is clear', 'It may not', 'Because it is counted'], answer: 1, explain: 'With copies, nobody would know which one is the last.' },
    { q: 'Which is a good example?', options: ['A price', 'A name', 'An open file', 'A position'], answer: 2, explain: 'It must be closed exactly once.' }
  ],
  project: {
    id: 'nc-parcel',
    title: 'Project: the registered parcel',
    instructions: `<p>A parcel must be delivered <b>or</b> sent back, exactly once. Write a noncopyable struct <code>Parcel(to: String, log: Log)</code> (the class <code>Log</code> is given):</p>
      <ul><li><code>label</code> (borrowing): <code>parcel for Ada</code></li><li><code>consuming deliver() -&gt; String</code>: writes <code>delivered to Ada</code> into the log and returns <code>signed by Ada</code></li><li><code>consuming sendBack()</code>: writes <code>sent back</code></li><li>if a parcel simply disappears, <code>lost: Ada</code> is written into the log. After <code>deliver</code> or <code>sendBack</code> that must not happen.</li></ul>`,
    starter: sw`
final class Log { var lines: [String] = [] }`,
    hint: 'In a consuming method, discard self ends the value without a deinit. It works only when all properties are simple. Here use a class property instead: keep a flag in a small private class, or a var isDone in the struct that the consuming method sets on self.',
    solution: sw`
final class Log { var lines: [String] = [] }

struct Parcel: ~Copyable {
    let name: String
    let log: Log
    private var isDone = false

    init(to name: String, log: Log) {
        self.name = name
        self.log = log
    }
    var label: String { "parcel for \(name)" }

    consuming func deliver() -> String {
        isDone = true
        log.lines.append("delivered to \(name)")
        return "signed by \(name)"
    }
    consuming func sendBack() {
        isDone = true
        log.lines.append("sent back")
    }
    deinit {
        if !isDone { log.lines.append("lost: \(name)") }
    }
}`,
    tests: sw`
test("deliver") { let l = Log(); do { let p = Parcel(to: "Ada", log: l); expect(p.label, "parcel for Ada"); expect(p.deliver(), "signed by Ada") }; expect(l.lines, ["delivered to Ada"]) }
test("send back") { let l = Log(); do { let p = Parcel(to: "Bo", log: l); p.sendBack() }; expect(l.lines, ["sent back"]) }
func loseIt(_ l: Log) { let p = Parcel(to: "Cleo", log: l); _ = p.label }
test("lost") { let l = Log(); loseIt(l); expect(l.lines, ["lost: Cleo"]) }`
  }
});
