window.LESSONS.push({
  id: 'guard-defer',
  title: 'guard and defer',
  summary: 'Send the bad cases away first, and clean up on every way out.',
  sections: [
    {
      heading: 'The problem: a staircase of ifs',
      html: `
        <p>Each check moves the real work one step further to the right. The <code>else</code> belongs to something you read ten lines ago.</p>`,
      examples: [
        { code: sw`
func board(name: String, age: Int, seats: Int) -> String {
    if !name.isEmpty {
        if age >= 0 {
            if seats > 0 {
                return "\(name) is on board"
            } else { return "full" }
        } else { return "wrong age" }
    } else { return "no name" }
}
print(board(name: "Ada", age: 36, seats: 2))` }
      ]
    },
    {
      heading: 'guard: this must be true',
      html: `
        <p><code>guard</code> names the condition that has to hold. If it does not, the <code>else</code> block runs, and that block <b>must</b> leave: with <code>return</code>, <code>throw</code>, <code>break</code> or <code>continue</code>.</p>
        <p>The main path now stands at the left edge, at the end, without brackets around it.</p>`,
      examples: [
        { code: sw`
func board(name: String, age: Int, seats: Int) -> String {
    guard !name.isEmpty else { return "no name" }
    guard age >= 0 else { return "wrong age" }
    guard seats > 0 else { return "full" }

    return "\(name) is on board"
}
print(board(name: "Ada", age: 36, seats: 2))
print(board(name: "", age: 36, seats: 2))
print(board(name: "Bo", age: 20, seats: 0))` }
      ]
    },
    {
      heading: 'The compiler insists',
      html: `
        <p>An <code>else</code> that does not leave is an error. So nobody can forget it.</p>`,
      examples: [
        { expectError: true, code: sw`
func depart(fuel: Int) {
    guard fuel > 10 else {
        print("not enough fuel")
    }
    print("leaving")
}
depart(fuel: 3)` }
      ]
    },
    {
      heading: 'defer: on every way out',
      html: `
        <p>A <code>defer</code> block runs when the current scope ends, no matter how. Put it right next to the thing that has to be tidied up.</p>`,
      examples: [
        { code: sw`
func unload(_ crates: Int) -> String {
    print("gate opens")
    defer { print("gate closes") }

    guard crates > 0 else { return "nothing to do" }
    print("unloading \(crates)")
    return "done"
}
print(unload(0))
print(unload(3))` }
      ]
    },
    {
      heading: 'Several defers',
      html: `
        <p>They run in the opposite order, like plates taken from a pile. That is right for cleaning up: what was opened last is closed first.</p>`,
      examples: [
        { code: sw`
func night() {
    print("lamp on");  defer { print("lamp off") }
    print("door open"); defer { print("door shut") }
    print("working")
}
night()` }
      ],
      tip: 'New in Swift 6.4: a <code>defer</code> in an async function may contain <code>await</code>. The compiler in this page is 6.3.3 and does not accept that yet.'
    }
  ],
  exercises: [
    {
      id: 'gd-flat',
      title: 'Flatten it',
      instructions: `<p>Rewrite <code>check</code> with two <code>guard</code> lines. The answers stay the same.</p>`,
      starter: sw`
func check(length: Int, hasLight: Bool) -> String {
    if length <= 30 {
        if hasLight {
            return "welcome"
        } else {
            return "no light"
        }
    } else {
        return "too long"
    }
}
print(check(length: 12, hasLight: true))`,
      hint: 'guard length <= 30 else { return "too long" }',
      solution: sw`
func check(length: Int, hasLight: Bool) -> String {
    guard length <= 30 else { return "too long" }
    guard hasLight else { return "no light" }
    return "welcome"
}
print(check(length: 12, hasLight: true))`,
      tests: sw`
test("the answers") { expect(check(length: 30, hasLight: true), "welcome"); expect(check(length: 31, hasLight: false), "too long"); expect(check(length: 5, hasLight: false), "no light") }
test("guard, not if") { uses(#"guard[\s\S]*guard"#, "Use two guards."); avoids(#"\bif\b"#, "No if is needed any more.") }`
    },
    {
      id: 'gd-defer',
      title: 'Never forget the rope',
      instructions: `<p><code>visit</code> should print <code>rope off</code> at the very end in every case, also when the café is closed. Add one line.</p>`,
      starter: sw`
func visit(open: Bool) {
    print("rope on")
    guard open else {
        print("closed")
        return
    }
    print("coffee")
}
visit(open: true)
visit(open: false)`,
      hint: 'defer { print("rope off") } directly after the first print',
      solution: sw`
func visit(open: Bool) {
    print("rope on")
    defer { print("rope off") }
    guard open else {
        print("closed")
        return
    }
    print("coffee")
}
visit(open: true)
visit(open: false)`,
      tests: sw`
test("the output") { expect(outputLines, ["rope on", "coffee", "rope off", "rope on", "closed", "rope off"]) }
test("with defer") { uses("defer", "Use defer.") }`
    }
  ],
  quiz: [
    { q: 'What must the <code>else</code> of a <code>guard</code> do?', options: ['Print a message', 'Leave the current scope', 'Return <code>nil</code>', 'Nothing'], answer: 1, explain: '<code>return</code>, <code>throw</code>, <code>break</code>, <code>continue</code>, or a function that never returns, such as <code>fatalError</code>.' },
    { q: 'Two <code>defer</code> blocks stand in a function. Which runs first?', options: ['The upper one', 'The lower one', 'Both at the same time', 'Only one runs'], answer: 1, explain: 'The opposite order of how they were written.' },
    { q: 'When does <code>defer</code> run after a <code>return "done"</code>?', options: ['Never', 'Before the word done is made', 'After the result is ready, just before the function ends', 'When the program ends'], answer: 2, explain: 'The result is already fixed. <code>defer</code> is for cleaning up.' },
    { q: 'Why do people like <code>guard</code>?', options: ['The conditions stand at the top, and the main path is not indented', 'It is faster than <code>if</code>', 'It needs no <code>else</code>', 'It works without a condition'], answer: 0, explain: 'And the compiler makes sure that the bad case really leaves.' }
  ],
  project: {
    id: 'gd-lock',
    title: 'Project: through the lock',
    instructions: `<p>Write <code>pass(length: Int, paid: Bool, water: Int) -&gt; String</code>. It first prints <code>gate opens</code>, and <code>gate closes</code> at the end in every case. In between:</p>
      <ul><li>longer than 20: return <code>too long</code></li><li>not paid: return <code>pay first</code></li><li><code>water</code> below 3: print <code>filling</code> and add 1 to the level, until it is 3</li><li>then return <code>through</code></li></ul>`,
    starter: sw`
print(pass(length: 12, paid: true, water: 1))`,
    hint: 'Parameters are constants, so make a copy: var level = water. Then while level < 3 { … }',
    solution: sw`
func pass(length: Int, paid: Bool, water: Int) -> String {
    print("gate opens")
    defer { print("gate closes") }
    guard length <= 20 else { return "too long" }
    guard paid else { return "pay first" }
    var level = water
    while level < 3 {
        print("filling")
        level += 1
    }
    return "through"
}
print(pass(length: 12, paid: true, water: 1))`,
    tests: sw`
test("the answers") {
    expect(pass(length: 21, paid: true, water: 3), "too long")
    expect(pass(length: 20, paid: false, water: 3), "pay first")
    expect(pass(length: 20, paid: true, water: 3), "through")
}
test("the gate always closes") {
    expect(captured { _ = pass(length: 99, paid: true, water: 3) }, "gate opens\ngate closes")
    expect(captured { _ = pass(length: 9, paid: true, water: 1) }, "gate opens\nfilling\nfilling\ngate closes")
}`
  }
});
