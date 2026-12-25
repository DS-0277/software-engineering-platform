window.LESSONS.push({
  id: 'modelling-state',
  title: 'Modelling State',
  summary: 'Describe things so that impossible situations cannot be written down.',
  sections: [
    {
      heading: 'Too many switches on the desk',
      html: `
        <p>A bakery has orders. A first draft has several <code>Bool</code> values and optionals.</p>
        <p>Three <code>Bool</code> and two optionals make 32 combinations. Only four of them make sense. Every function has to ask itself what the other 28 mean.</p>`,
      examples: [
        { code: sw`
struct Order {
    var isBaking = false
    var isReady = false
    var isCancelled = false
    var shelf: Int?
    var reason: String?
}
var order = Order()
order.isBaking = true
order.isCancelled = true
order.shelf = 3
print(order.isBaking, order.isCancelled, order.shelf ?? 0)   // what now?` }
      ]
    },
    {
      heading: 'One enum, four states',
      html: `
        <p>Now a cancelled order has no shelf, and a ready one always has one. That is not a rule in a document. It cannot be written differently.</p>`,
      examples: [
        { code: sw`
enum Status {
    case placed
    case baking(minutesLeft: Int)
    case ready(shelf: Int)
    case cancelled(reason: String)
}
struct Order {
    let item: String
    var status = Status.placed
}
var order = Order(item: "rye bread")
order.status = .ready(shelf: 3)
print(order)` }
      ]
    },
    {
      heading: 'The steps belong to the type',
      html: `
        <p>Which state may follow which? A <code>mutating</code> method answers that in one place. It returns <code>false</code> when a step is not allowed.</p>`,
      examples: [
        { code: sw`
enum Status: Equatable {
    case placed, baking(minutesLeft: Int), ready(shelf: Int), cancelled(reason: String)
}
struct Order {
    private(set) var status = Status.placed

    mutating func cancel(_ reason: String) -> Bool {
        switch status {
        case .placed, .baking:
            status = .cancelled(reason: reason)
            return true
        case .ready, .cancelled:
            return false
        }
    }
    mutating func finish(on shelf: Int) -> Bool {
        guard case .baking = status else { return false }
        status = .ready(shelf: shelf)
        return true
    }
}
var order = Order()
print(order.finish(on: 3), order.cancel("sold out"), order.cancel("again"))
print(order.status)` }
      ]
    },
    {
      heading: 'The same idea on a screen',
      html: `
        <p>Loading data has the same problem: <code>isLoading</code>, <code>error</code> and <code>items</code> can contradict each other. One enum tells the screen exactly what to draw.</p>`,
      examples: [
        { code: sw`
enum Loading<Value> {
    case waiting
    case loaded(Value)
    case failed(String)
}
func screen(_ state: Loading<[String]>) -> String {
    switch state {
    case .waiting: "please wait..."
    case .loaded(let items) where items.isEmpty: "nothing here yet"
    case .loaded(let items): items.joined(separator: ", ")
    case .failed(let text): "Sorry: \(text)"
    }
}
print(screen(.waiting), screen(.loaded(["Heron"])), screen(.failed("no network")), separator: "\n")` }
      ],
      tip: 'Look for groups of <code>Bool</code> and optionals in your types where "only one of them" is meant. That is almost always an enum.'
    }
  ],
  exercises: [
    {
      id: 'ms-door',
      title: 'A better door',
      instructions: `<p>This door can be open and locked at the same time. Replace the two <code>Bool</code> with an enum <code>State</code> with the cases <code>open</code>, <code>closed</code> and <code>locked(code: Int)</code>, in a property <code>state</code> that starts as <code>closed</code>. The enum should be <code>Equatable</code>, so that states can be compared.</p>`,
      starter: sw`
struct Door {
    var isOpen = false
    var isLocked = false
}`,
      hint: 'struct Door { enum State { … }; var state = State.closed }',
      solution: sw`
struct Door {
    enum State: Equatable { case open, closed, locked(code: Int) }
    var state = State.closed
}`,
      tests: sw`
test("starts closed") { let d = Door(); expect(d.state == .closed, "It should start closed.") }
test("locked has a code") { var d = Door(); d.state = .locked(code: 12); expect(d.state == .locked(code: 12), "It should be locked.") }
test("no Bool") { avoids(#"isOpen|isLocked"#, "The two Bool values should be gone.") }`
    },
    {
      id: 'ms-ferry',
      title: 'Allowed steps',
      instructions: `<p>A ferry goes from <code>docked</code> to <code>boarding</code>, then to <code>sailing</code>, and back to <code>docked</code>. <code>advance()</code> makes the next step. A <code>broken</code> ferry stays broken.</p>`,
      starter: sw`
enum Ferry: Equatable {
    case docked, boarding, sailing, broken
    mutating func advance() {
    }
}`,
      hint: 'self = switch self { … } works too, because switch can be a value.',
      solution: sw`
enum Ferry: Equatable {
    case docked, boarding, sailing, broken
    mutating func advance() {
        self = switch self {
        case .docked: .boarding
        case .boarding: .sailing
        case .sailing: .docked
        case .broken: .broken
        }
    }
}`,
      tests: sw`
test("a round") { var f = Ferry.docked; f.advance(); expect(f, .boarding); f.advance(); expect(f, .sailing); f.advance(); expect(f, .docked) }
test("broken") { var f = Ferry.broken; f.advance(); expect(f, .broken) }`
    }
  ],
  quiz: [
    { q: 'What is the problem with three <code>Bool</code> values for one state?', options: ['They need much memory', 'Most combinations make no sense, but can happen', 'They cannot be printed', '<code>Bool</code> is slow'], answer: 1, explain: 'With one enum, only the sensible situations exist.' },
    { q: 'Where should "which state may follow" be written?', options: ['In a comment', 'In every screen', 'In methods of the type itself', 'In the tests'], answer: 2, explain: 'With <code>private(set)</code>, nobody can go around them.' },
    { q: 'How would you model "loading, loaded, or failed"?', options: ['<code>isLoading</code>, <code>data</code> and <code>error</code> as three properties', 'One enum with three cases, two of them with cargo', 'A text', 'Three classes'], answer: 1, explain: 'Then the screen can never show a spinner and an error at the same time.' },
    { q: 'What does the shelf number belong to?', options: ['To every order', 'Only to the case <code>ready</code>', 'To the bakery', 'To <code>cancelled</code>'], answer: 1, explain: 'Data that exists only in one state is stored in that case.' }
  ],
  project: {
    id: 'ms-order',
    title: 'Project: the bakery order',
    instructions: `<p>Write the complete <code>Order</code> for the bakery with the four states above (<code>Status</code> is given). All steps return <code>true</code> when they were allowed:</p>
      <ul><li><code>start(minutes:)</code>: only from <code>placed</code></li><li><code>tick(_ minutes: Int)</code>: only while baking; counts down, but never below 0</li><li><code>finish(on shelf:)</code>: only when 0 minutes are left</li><li><code>cancel(_ reason:)</code>: from <code>placed</code> or <code>baking</code></li><li><code>text</code>: <code>waiting</code>, <code>in the oven, 12 min left</code>, <code>ready on shelf 3</code>, <code>cancelled: sold out</code></li></ul>
      <p><code>status</code> can be read from outside, but only the order may change it.</p>`,
    starter: sw`
enum Status: Equatable {
    case placed, baking(minutesLeft: Int), ready(shelf: Int), cancelled(reason: String)
}
struct Order {
    private(set) var status = Status.placed
}`,
    hint: 'finish: guard status == .baking(minutesLeft: 0) else { return false }, because Status is Equatable.',
    solution: sw`
enum Status: Equatable {
    case placed, baking(minutesLeft: Int), ready(shelf: Int), cancelled(reason: String)
}
struct Order {
    private(set) var status = Status.placed

    mutating func start(minutes: Int) -> Bool {
        guard status == .placed else { return false }
        status = .baking(minutesLeft: minutes)
        return true
    }
    mutating func tick(_ minutes: Int) -> Bool {
        guard case .baking(let left) = status else { return false }
        status = .baking(minutesLeft: max(0, left - minutes))
        return true
    }
    mutating func finish(on shelf: Int) -> Bool {
        guard status == .baking(minutesLeft: 0) else { return false }
        status = .ready(shelf: shelf)
        return true
    }
    mutating func cancel(_ reason: String) -> Bool {
        switch status {
        case .placed, .baking:
            status = .cancelled(reason: reason)
            return true
        case .ready, .cancelled:
            return false
        }
    }
    var text: String {
        switch status {
        case .placed: "waiting"
        case .baking(let left): "in the oven, \(left) min left"
        case .ready(let shelf): "ready on shelf \(shelf)"
        case .cancelled(let reason): "cancelled: \(reason)"
        }
    }
}`,
    tests: sw`
test("the good way") {
    var o = Order()
    expect(o.text, "waiting"); expect(o.start(minutes: 20), true); expect(o.tick(8), true); expect(o.text, "in the oven, 12 min left")
    expect(o.finish(on: 3), false); expect(o.tick(30), true); expect(o.finish(on: 3), true); expect(o.text, "ready on shelf 3")
}
test("wrong steps") {
    var o = Order()
    expect(o.tick(1), false); expect(o.finish(on: 1), false); expect(o.start(minutes: 0), true); expect(o.start(minutes: 5), false)
}
test("cancel") {
    var o = Order(); expect(o.cancel("sold out"), true); expect(o.text, "cancelled: sold out"); expect(o.cancel("x"), false); expect(o.start(minutes: 3), false)
    var p = Order(); _ = p.start(minutes: 0); _ = p.finish(on: 1); expect(p.cancel("too late"), false)
}`
  }
});
