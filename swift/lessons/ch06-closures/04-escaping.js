window.LESSONS.push({
  id: 'escaping',
  title: 'Escaping Closures and Autoclosures',
  summary: 'Is the closure used now, or kept for later?',
  sections: [
    {
      heading: 'Now or later',
      html: `
        <p>A closure that is run <b>during</b> the call is gone afterwards. That is the normal case. If the function keeps it for later, in a property or a task, it <b>escapes</b>, and the parameter must say so with <code>@escaping</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
final class Queue {
    var waiting: [() -> Void] = []
    func later(_ work: () -> Void) {
        waiting.append(work)
    }
}
Queue().later { print("hello") }` },
        { code: sw`
final class Queue {
    var waiting: [() -> Void] = []
    func later(_ work: @escaping () -> Void) {
        waiting.append(work)
    }
}
let queue = Queue()
queue.later { print("first") }
queue.later { print("second") }
print("nothing has run yet")
for work in queue.waiting { work() }` }
      ]
    },
    {
      heading: 'Why it matters',
      html: `
        <p>A closure that escapes keeps everything in its bag alive, for as long as somebody holds it. In a class, Swift therefore asks you to write <code>self.</code> when an escaping closure uses a property. It should not happen without you noticing.</p>`,
      examples: [
        { expectError: true, code: sw`
final class Ferry {
    var name = "Heron"
    var onArrival: (() -> Void)?
    func prepare() {
        onArrival = { print("\(name) is here") }
    }
}
let f = Ferry()
f.prepare()
f.onArrival?()` },
        { code: sw`
final class Ferry {
    var name = "Heron"
    var onArrival: (() -> Void)?
    func prepare() {
        onArrival = { [weak self] in          // Chapter 11 explains weak
            print("\(self?.name ?? "somebody") is here")
        }
    }
}
let f = Ferry()
f.prepare()
f.onArrival?()` }
      ]
    },
    {
      heading: 'Autoclosure: brackets you do not see',
      html: `
        <p><code>@autoclosure</code> turns an ordinary expression into a closure. It is worked out only when the function asks for it, perhaps never. <code>??</code>, <code>&amp;&amp;</code>, <code>assert</code> and <code>precondition</code> work this way.</p>`,
      examples: [
        { code: sw`
func log(_ message: @autoclosure () -> String, ifOn isOn: Bool) {
    if isOn { print("log:", message()) }
}
func expensive() -> String { print("(thinking hard)"); return "42 boats" }

log(expensive(), ifOn: false)       // expensive() never runs
log(expensive(), ifOn: true)` }
      ],
      tip: 'Do not build many functions with <code>@autoclosure</code>. The reader cannot see at the call that something runs later.'
    }
  ],
  exercises: [
    {
      id: 'es-store',
      title: 'Buttons for later',
      instructions: `<p><code>Button</code> should keep its action and run it with <code>tap()</code>. One word is missing.</p>`,
      starter: sw`
struct Button {
    let title: String
    let action: () -> Void

    init(_ title: String, action: () -> Void) {
        self.title = title
        self.action = action
    }
    func tap() { action() }
}
Button("Go") { print("tapped") }.tap()`,
      hint: '@escaping stands in front of the type.',
      solution: sw`
struct Button {
    let title: String
    let action: () -> Void

    init(_ title: String, action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }
    func tap() { action() }
}
Button("Go") { print("tapped") }.tap()`,
      tests: sw`
test("the output") { expect(output, "tapped") }`
    },
    {
      id: 'es-auto',
      title: 'Only if needed',
      instructions: `<p>Write <code>firstText(_ a: String?, or b: …) -&gt; String</code>, like <code>??</code>. The second argument should look like a plain text at the call, but must be worked out only when <code>a</code> is <code>nil</code>.</p>`,
      starter: sw`
`,
      hint: 'or b: @autoclosure () -> String, and then a ?? b()',
      solution: sw`
func firstText(_ a: String?, or b: @autoclosure () -> String) -> String {
    if let a { return a }
    return b()
}`,
      tests: sw`
test("the values") { expect(firstText("x", or: "y"), "x"); expect(firstText(nil, or: "y"), "y") }
test("only when needed") {
    var runs = 0
    func spare() -> String { runs += 1; return "spare" }
    _ = firstText("x", or: spare())
    expect(runs, 0, "The spare value was worked out although it was not needed.")
    _ = firstText(nil, or: spare())
    expect(runs, 1)
}`
    }
  ],
  quiz: [
    { q: 'When does a closure escape?', options: ['When it has no name', 'When it may still be used after the function has ended', 'When it throws an error', 'When it is short'], answer: 1, explain: 'Storing it in a property is the typical case.' },
    { q: 'Does the closure of <code>map</code> escape?', options: ['Yes', 'No, it is run during the call', 'Only for long arrays', 'Only with <code>$0</code>'], answer: 1, explain: 'That is why you do not need <code>self.</code> in it.' },
    { q: 'What does <code>@autoclosure</code> do?', options: ['It wraps the argument in a closure, so it may be worked out later or never', 'It closes the program', 'It makes the closure shorter', 'It keeps the closure'], answer: 0, explain: '<code>a ?? b</code> works out <code>b</code> only if <code>a</code> is <code>nil</code>.' },
    { q: 'Why does Swift want <code>self.</code> in an escaping closure of a class?', options: ['For speed', 'So that you notice that the object is kept alive', 'Because of old habits', 'It never does'], answer: 1, explain: 'It can lead to a reference cycle (Chapter 11).' }
  ],
  project: {
    id: 'es-bell',
    title: 'Project: the harbour bell',
    instructions: `<p>Write a class <code>Bell</code>. Others can register for it: <code>onRing(_ work: …) -&gt; Int</code> stores a closure with the type <code>(Int) -&gt; Void</code> and returns a number for it (1, 2, 3 …). <code>remove(_ id: Int)</code> takes it out. <code>ring()</code> counts the rings and calls all closures with the count, in the order of their numbers.</p>`,
    starter: sw`
final class Bell {
}`,
    hint: 'private var listeners: [Int: (Int) -> Void] = [:]. When ringing: for id in listeners.keys.sorted() { listeners[id]?(count) }',
    solution: sw`
final class Bell {
    private var listeners: [Int: (Int) -> Void] = [:]
    private var lastID = 0
    private var count = 0

    func onRing(_ work: @escaping (Int) -> Void) -> Int {
        lastID += 1
        listeners[lastID] = work
        return lastID
    }
    func remove(_ id: Int) {
        listeners[id] = nil
    }
    func ring() {
        count += 1
        for id in listeners.keys.sorted() {
            listeners[id]?(count)
        }
    }
}`,
    tests: sw`
test("ring") {
    let bell = Bell()
    var heard: [String] = []
    let a = bell.onRing { heard.append("a\($0)") }
    let b = bell.onRing { heard.append("b\($0)") }
    expect([a, b], [1, 2])
    bell.ring()
    bell.remove(a)
    bell.ring()
    expect(heard, ["a1", "b1", "b2"])
}
test("numbers are not used again") { let bell = Bell(); let a = bell.onRing { _ in }; bell.remove(a); expect(bell.onRing { _ in }, 2) }`
  }
});
