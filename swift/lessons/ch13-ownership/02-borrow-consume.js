window.LESSONS.push({
  id: 'borrow-consume',
  title: 'Borrowing and Consuming',
  summary: 'Look, change or keep: three ways to hand something over.',
  sections: [
    {
      heading: 'Three words',
      html: `
        <ul><li><code>borrowing</code>: I only look. You keep it.</li><li><code>inout</code>: I change it. You get it back.</li><li><code>consuming</code>: it is mine now.</li></ul>`,
      examples: [
        { code: sw`
struct Barrel: ~Copyable { var litres: Int }

func look(_ b: borrowing Barrel) { print("\(b.litres) l") }
func fill(_ b: inout Barrel) { b.litres += 10 }
func empty(_ b: consuming Barrel) -> Int { b.litres }

func test() {
    var barrel = Barrel(litres: 5)
    look(barrel)
    fill(&barrel)
    look(barrel)
    print("poured out:", empty(barrel))
}
test()` }
      ]
    },
    {
      heading: 'The compiler keeps books',
      html: `
        <p>At every point, it knows who has the value. A value that was only borrowed cannot be given away.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Barrel: ~Copyable { var litres: Int }
func empty(_ b: consuming Barrel) {}
func look(_ b: borrowing Barrel) {
    empty(b)
}
look(Barrel(litres: 5))` }
      ]
    },
    {
      heading: 'Methods too',
      html: `
        <p>A normal method borrows <code>self</code>. <code>mutating</code> is the <code>inout</code> for <code>self</code>, and <code>consuming</code> ends the value. So you can write steps that are possible only once and only in the right order.</p>`,
      examples: [
        { code: sw`
struct Order: ~Copyable {
    let text: String
    consuming func send() -> Sent { Sent(text: text) }
}
struct Sent: ~Copyable {
    let text: String
    func track() { print("\(text) is on the way") }
}
func test() {
    let order = Order(text: "rope")
    let sent = order.send()      // the order is gone, a sent order is here
    sent.track()
}
test()` }
      ]
    },
    {
      heading: 'consume: giving up a name',
      html: `
        <p>With ordinary types, <code>consume x</code> ends the name on purpose. If it was the only owner, the next one can go on without a copy.</p>`,
      examples: [
        { expectError: true, code: sw`
func test() {
    let names = ["Ada", "Bo"]
    let list = consume names
    print(list.count)
    print(names.count)
}
test()` }
      ]
    },
    {
      heading: 'With ordinary types',
      html: `
        <p><code>borrowing</code> and <code>consuming</code> may stand there as well. They change nothing about what the program does. They only save counting and copying. Inside, Swift then does not copy silently: you have to write <code>copy x</code>.</p>`,
      examples: [
        { code: sw`
func longest(_ list: borrowing [String]) -> Int { list.reduce(0) { max($0, $1.count) } }
func added(_ list: consuming [String], _ name: String) -> [String] {
    list.append(name)                // it is mine, so no copy is needed
    return list
}
print(longest(["Tern", "Heron"]), added(["Tern"], "Heron"))` }
      ],
      tip: 'For everyday code, leave these words out. They are for noncopyable types, and for spots that a measurement has shown to be slow.'
    }
  ],
  exercises: [
    {
      id: 'bc-words',
      title: 'The right words',
      instructions: `<p>Put the right word in front of each parameter type, so that it compiles and prints <code>7</code>, <code>8</code>, <code>8 gone</code>.</p>`,
      starter: sw`
struct Coal: ~Copyable { var kg: Int }

func weigh(_ c: Coal) { print(c.kg) }
func add(_ c: Coal) { c.kg += 1 }
func burn(_ c: Coal) { print("\(c.kg) gone") }

func test() {
    var coal = Coal(kg: 7)
    weigh(coal)
    add(&coal)
    weigh(coal)
    burn(coal)
}
test()`,
      hint: 'borrowing, inout, consuming',
      solution: sw`
struct Coal: ~Copyable { var kg: Int }

func weigh(_ c: borrowing Coal) { print(c.kg) }
func add(_ c: inout Coal) { c.kg += 1 }
func burn(_ c: consuming Coal) { print("\(c.kg) gone") }

func test() {
    var coal = Coal(kg: 7)
    weigh(coal)
    add(&coal)
    weigh(coal)
    burn(coal)
}
test()`,
      tests: sw`
test("the output") { expect(outputLines, ["7", "8", "8 gone"]) }
test("all three") { uses("borrowing", "One function only looks."); uses("inout", "One function changes it."); uses("consuming", "One function takes it.") }`
    },
    {
      id: 'bc-steps',
      title: 'Only in the right order',
      instructions: `<p>A letter is written, then sealed, then sent. Complete <code>seal</code> and <code>send</code>, so that each step uses up the one before. <code>send</code> returns <code>sent: </code> and the text.</p>`,
      starter: sw`
struct Letter: ~Copyable {
    let text: String
}
struct Sealed: ~Copyable {
    let text: String
}`,
      hint: 'consuming func seal() -> Sealed { Sealed(text: text) }',
      solution: sw`
struct Letter: ~Copyable {
    let text: String
    consuming func seal() -> Sealed { Sealed(text: text) }
}
struct Sealed: ~Copyable {
    let text: String
    consuming func send() -> String { "sent: \(text)" }
}`,
      tests: sw`
test("all steps") { expect(Letter(text: "hi").seal().send(), "sent: hi") }
test("used up") { uses(#"consuming\s+func\s+seal[\s\S]*consuming\s+func\s+send"#, "Both steps use up the old value.") }`
    }
  ],
  quiz: [
    { q: 'A function only wants to read a noncopyable value. Which word?', options: ['<code>borrowing</code>', '<code>consuming</code>', '<code>inout</code>', '<code>copy</code>'], answer: 0, explain: 'The caller keeps the value.' },
    { q: 'What happens after a call with <code>consuming</code>?', options: ['The value comes back', 'The caller may not use it any more', 'It is <code>nil</code>', 'It is copied'], answer: 1, explain: 'The function is the new owner.' },
    { q: 'What does <code>mutating</code> mean for <code>self</code>?', options: ['<code>borrowing</code>', '<code>inout</code>', '<code>consuming</code>', 'Nothing'], answer: 1, explain: 'The value is changed and stays with its owner.' },
    { q: 'Should you write <code>consuming</code> in front of every parameter?', options: ['Yes, it is faster', 'No, only for noncopyable types and measured hot spots', 'Only for texts', 'Only in classes'], answer: 1, explain: 'Swift makes good choices by itself.' }
  ],
  project: {
    id: 'bc-lock',
    title: 'Project: a passage that cannot go wrong',
    instructions: `<p>A ship passes a lock: enter, close the gate, raise the water, leave. With types, the wrong order is impossible. Write three noncopyable structs, <code>Entered</code>, <code>Closed</code> and <code>Raised</code>:</p>
      <ul><li><code>func enter(_ ship: String, level: Int) -&gt; Entered</code></li><li><code>Entered.closeGate() -&gt; Closed</code></li><li><code>Closed.raise(by metres: Int) -&gt; Closed</code> (as often as you like) and <code>Closed.finish() -&gt; Raised</code></li><li><code>Raised.leave() -&gt; String</code>: <code>Heron leaves at 7 m</code></li><li>every state has a borrowing property <code>report</code>: <code>Heron entered at 3 m</code>, <code>Heron closed at 3 m</code>, <code>Heron ready at 7 m</code></li></ul>`,
    starter: sw`
`,
    hint: 'consuming func raise(by metres: Int) -> Closed { Closed(ship: ship, level: level + metres) }',
    solution: sw`
struct Entered: ~Copyable {
    let ship: String
    let level: Int
    var report: String { "\(ship) entered at \(level) m" }
    consuming func closeGate() -> Closed { Closed(ship: ship, level: level) }
}
struct Closed: ~Copyable {
    let ship: String
    let level: Int
    var report: String { "\(ship) closed at \(level) m" }
    consuming func raise(by metres: Int) -> Closed { Closed(ship: ship, level: level + metres) }
    consuming func finish() -> Raised { Raised(ship: ship, level: level) }
}
struct Raised: ~Copyable {
    let ship: String
    let level: Int
    var report: String { "\(ship) ready at \(level) m" }
    consuming func leave() -> String { "\(ship) leaves at \(level) m" }
}
func enter(_ ship: String, level: Int) -> Entered { Entered(ship: ship, level: level) }`,
    tests: sw`
test("all the way") { expect(enter("Heron", level: 3).closeGate().raise(by: 2).raise(by: 2).finish().leave(), "Heron leaves at 7 m") }
test("reports") { let a = enter("Heron", level: 3); expect(a.report, "Heron entered at 3 m"); let b = a.closeGate(); expect(b.report, "Heron closed at 3 m"); let c = b.finish(); expect(c.report, "Heron ready at 3 m") }
test("not copyable") { uses(#"~\s*Copyable[\s\S]*~\s*Copyable[\s\S]*~\s*Copyable"#, "All three are ~Copyable.") }`
  }
});
