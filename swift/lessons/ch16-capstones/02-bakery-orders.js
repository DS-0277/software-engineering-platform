window.LESSONS.push({
  id: 'cap-bakery',
  title: 'Bakery Order Tracker',
  summary: 'From the order to the shelf. Enums with values, states and JSON at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The bakery on the quay takes orders: 2 croissants "no sugar", 1 rye bread. An order is <b>placed</b>, then it is <b>baking</b>, then it lies <b>ready</b> on a shelf, and at last it is <b>collected</b>. On the way, it may be <b>cancelled</b> with a reason, but only until it is ready.</p>
        <p>The model is the most important thing here. If it is good, wrong states cannot even be written down.</p>`
    },
    {
      heading: 'What is optional, what is a state?',
      html: `
        <p>A beginner would write this:</p>
        <p>Many combinations make no sense. If two optionals are never set together, it is probably an enum.</p>
        <p>A note such as "no sugar" is different: it really is there or not, independent of all else. That is what <code>String?</code> is for.</p>`,
      examples: [
        { caption: 'Not like this', noRun: true, code: sw`
struct Order {
    var isBaking = false
    var isReady = false
    var shelf: Int?            // only if ready?
    var cancelReason: String?  // and what if both are set?
}` },
        { code: sw`
enum Status: Equatable {
    case placed
    case baking
    case ready(shelf: Int)
    case collected
    case cancelled(reason: String)
}
let status = Status.ready(shelf: 3)
if case .ready(let shelf) = status { print("please go to shelf", shelf) }` }
      ]
    },
    {
      heading: 'Allowed steps',
      html: `
        <p>Which step is allowed when? A <code>switch</code> over the pair of state and event reads like a table.</p>`,
      examples: [
        { code: sw`
enum Status { case placed, baking, ready }
enum Event { case start, finish }

func next(_ status: Status, _ event: Event) -> Status? {
    switch (status, event) {
    case (.placed, .start): .baking
    case (.baking, .finish): .ready
    default: nil                       // everything else is not allowed
    }
}
print(next(.placed, .start) != nil, next(.ready, .start) != nil)` }
      ]
    },
    {
      heading: 'Storing enums with values',
      html: `
        <p><code>Codable</code> also works for enums with associated values. The compiler makes an object with the name of the case out of it.</p>`,
      examples: [
        { code: sw`
import Foundation

enum Status: Codable, Equatable { case placed, ready(shelf: Int) }
let data = try JSONEncoder().encode([Status.placed, .ready(shelf: 3)])
print(String(decoding: data, as: UTF8.self))
print(try JSONDecoder().decode([Status].self, from: data) == [.placed, .ready(shelf: 3)])` }
      ],
      tip: 'Draw the states as circles and the allowed steps as arrows. If you cannot draw it, you cannot program it.'
    }
  ],
  exercises: [
    {
      id: 'bk-model',
      title: 'Milestone 1: the types',
      instructions: `<p>Write <code>struct Item</code> (<code>product: String</code>, <code>quantity: Int</code>, <code>note: String?</code>), <code>enum Status</code> as above and <code>struct Order</code> (<code>id: Int</code>, <code>items: [Item]</code>, <code>status</code>, at the beginning <code>.placed</code>). All of them <code>Codable</code> and <code>Equatable</code>.</p>
        <p><code>Order</code> gets a property <code>summary</code>: <code>#7: 2x croissant (no sugar), 1x rye bread</code>.</p>`,
      starter: sw`
`,
      hint: 'items.map { "\\($0.quantity)x \\($0.product)" + ($0.note.map { " (\\($0))" } ?? "") }',
      solution: sw`
struct Item: Codable, Equatable {
    var product: String
    var quantity: Int
    var note: String?
}
enum Status: Codable, Equatable {
    case placed, baking, ready(shelf: Int), collected, cancelled(reason: String)
}
struct Order: Codable, Equatable {
    let id: Int
    var items: [Item]
    var status = Status.placed

    var summary: String {
        let lines = items.map { "\($0.quantity)x \($0.product)" + ($0.note.map { " (\($0))" } ?? "") }
        return "#\(id): " + lines.joined(separator: ", ")
    }
}`,
      tests: sw`
test("the summary") { let o = Order(id: 7, items: [Item(product: "croissant", quantity: 2, note: "no sugar"), Item(product: "rye bread", quantity: 1)]); expect(o.summary, "#7: 2x croissant (no sugar), 1x rye bread"); expect(o.status, .placed) }
test("states") { expect(Status.ready(shelf: 2) != .ready(shelf: 3), "Two shelves are two different states."); expect(Status.cancelled(reason: "x"), .cancelled(reason: "x")) }`
    },
    {
      id: 'bk-steps',
      title: 'Milestone 2: only allowed steps',
      instructions: `<p>Write <code>mutating func apply(_ event: Event) throws(StepError)</code> on <code>Order</code>:</p>
        <ul><li><code>start</code>: placed → baking</li><li><code>finish(shelf:)</code>: baking → ready on this shelf</li><li><code>collect</code>: ready → collected</li><li><code>cancel(reason:)</code>: only from placed or baking</li><li>everything else throws <code>StepError.notAllowed</code>, and the order stays as it is</li></ul>`,
      starter: sw`
enum StepError: Error { case notAllowed }
enum Event { case start, finish(shelf: Int), collect, cancel(reason: String) }
enum Status: Equatable { case placed, baking, ready(shelf: Int), collected, cancelled(reason: String) }
struct Order {
    let id: Int
    private(set) var status = Status.placed
    init(id: Int) { self.id = id }
}`,
      hint: 'switch (status, event) { case (.placed, .start): status = .baking … case (.placed, .cancel(let r)), (.baking, .cancel(let r)): … }',
      solution: sw`
enum StepError: Error { case notAllowed }
enum Event { case start, finish(shelf: Int), collect, cancel(reason: String) }
enum Status: Equatable { case placed, baking, ready(shelf: Int), collected, cancelled(reason: String) }
struct Order {
    let id: Int
    private(set) var status = Status.placed
    init(id: Int) { self.id = id }

    mutating func apply(_ event: Event) throws(StepError) {
        switch (status, event) {
        case (.placed, .start): status = .baking
        case (.baking, .finish(let shelf)): status = .ready(shelf: shelf)
        case (.ready, .collect): status = .collected
        case (.placed, .cancel(let reason)), (.baking, .cancel(let reason)): status = .cancelled(reason: reason)
        default: throw .notAllowed
        }
    }
}`,
      tests: sw`
func fails(_ o: inout Order, _ e: Event) -> Bool { do { try o.apply(e); return false } catch { return true } }
test("the good way") { var o = Order(id: 1); try o.apply(.start); expect(o.status, .baking); try o.apply(.finish(shelf: 3)); expect(o.status, .ready(shelf: 3)); try o.apply(.collect); expect(o.status, .collected) }
test("not allowed") { var o = Order(id: 1); expect(fails(&o, .collect), true); expect(fails(&o, .finish(shelf: 1)), true); expect(o.status, .placed); try o.apply(.start); try o.apply(.finish(shelf: 1)); expect(fails(&o, .cancel(reason: "late")), true); expect(o.status, .ready(shelf: 1)) }
test("cancelling") { var o = Order(id: 1); try o.apply(.start); try o.apply(.cancel(reason: "oven")); expect(o.status, .cancelled(reason: "oven")); expect(fails(&o, .start), true) }`
    }
  ],
  quiz: [
    { q: 'Two optionals are never set at the same time. What does that tell you?', options: ['That they are called wrongly', 'It is probably an enum with associated values', 'That a class is missing', 'Nothing'], answer: 1, explain: 'Then only the combinations that make sense can be written down.' },
    { q: 'Why is the tracker an actor?', options: ['To save memory', 'Several tasks change it at the same time', 'For the JSON', 'Because it is large'], answer: 1, explain: 'The actor lets them in one after another.' },
    { q: 'Where does the shelf number belong?', options: ['Into every order as <code>Int?</code>', 'Into the case <code>ready(shelf:)</code>', 'Into a global variable', 'Into the note'], answer: 1, explain: 'It exists only while the order lies there.' },
    { q: 'What happens to the order when a step is not allowed?', options: ['It is deleted', 'It stays exactly as it was', 'It is cancelled', 'It becomes <code>nil</code>'], answer: 1, explain: 'Check first, change afterwards.' }
  ],
  project: {
    id: 'bk-project',
    title: 'Capstone: the tracker',
    instructions: `<p>Write an <code>actor Tracker</code>, since the till, the oven and the shelf all work at the same time.</p>
      <ul><li><code>place(_ items: [Item]) throws(TrackerError) -&gt; Int</code>: gives the new number, beginning with 1. <code>emptyOrder</code> if there are no items or a quantity below 1.</li><li><code>apply(_ event: Event, to id: Int) throws(TrackerError)</code>: <code>unknownOrder</code> or <code>notAllowed</code>. When an order becomes ready, the <b>tracker</b> picks the lowest free shelf from 1 to <code>shelves</code>; if none is free: <code>noShelf</code>, and the order keeps on baking. So here, the event is just <code>finish</code>.</li><li><code>board() -&gt; String</code>: one line for each order that is not collected or cancelled, in the order of the numbers: <code>#1 baking</code>, <code>#2 ready on shelf 1</code>, <code>#3 placed</code>. If there is none: <code>no orders</code>.</li><li><code>save() throws -&gt; Data</code> and <code>Tracker(shelves:, saved: Data)</code>: everything back as before, new numbers go on counting</li></ul>
      <p><code>init(shelves: Int)</code> begins empty.</p>`,
    starter: sw`
import Foundation

struct Item: Codable, Equatable { var product: String, quantity: Int, note: String? = nil }
enum Event { case start, finish, collect, cancel(reason: String) }
enum TrackerError: Error, Equatable { case emptyOrder, unknownOrder, notAllowed, noShelf }`,
    hint: 'Free shelves: collect all shelves in use with if case .ready(let s) = order.status, then (1...shelves).first { !used.contains($0) }. For saving, a small Codable struct with the orders and the next number.',
    solution: sw`
import Foundation

struct Item: Codable, Equatable { var product: String, quantity: Int, note: String? = nil }
enum Event { case start, finish, collect, cancel(reason: String) }
enum TrackerError: Error, Equatable { case emptyOrder, unknownOrder, notAllowed, noShelf }

enum Status: Codable, Equatable {
    case placed, baking, ready(shelf: Int), collected, cancelled(reason: String)
    var text: String? {
        switch self {
        case .placed: "placed"
        case .baking: "baking"
        case .ready(let shelf): "ready on shelf \(shelf)"
        case .collected, .cancelled: nil
        }
    }
}
struct Order: Codable {
    let id: Int
    let items: [Item]
    var status = Status.placed
}

actor Tracker {
    private struct Saved: Codable { var orders: [Order], next: Int }
    private let shelves: Int
    private var state: Saved

    init(shelves: Int) {
        self.shelves = shelves
        state = Saved(orders: [], next: 1)
    }
    init(shelves: Int, saved: Data) throws {
        self.shelves = shelves
        state = try JSONDecoder().decode(Saved.self, from: saved)
    }

    func place(_ items: [Item]) throws(TrackerError) -> Int {
        guard !items.isEmpty, items.allSatisfy({ $0.quantity > 0 }) else { throw .emptyOrder }
        defer { state.next += 1 }
        state.orders.append(Order(id: state.next, items: items))
        return state.next
    }

    private func freeShelf() -> Int? {
        let used = state.orders.compactMap { order -> Int? in
            if case .ready(let shelf) = order.status { shelf } else { nil }
        }
        return (1...max(shelves, 1)).first { !used.contains($0) && $0 <= shelves }
    }

    func apply(_ event: Event, to id: Int) throws(TrackerError) {
        guard let i = state.orders.firstIndex(where: { $0.id == id }) else { throw .unknownOrder }
        switch (state.orders[i].status, event) {
        case (.placed, .start):
            state.orders[i].status = .baking
        case (.baking, .finish):
            guard let shelf = freeShelf() else { throw .noShelf }
            state.orders[i].status = .ready(shelf: shelf)
        case (.ready, .collect):
            state.orders[i].status = .collected
        case (.placed, .cancel(let reason)), (.baking, .cancel(let reason)):
            state.orders[i].status = .cancelled(reason: reason)
        default:
            throw .notAllowed
        }
    }

    func board() -> String {
        let lines = state.orders.compactMap { order in order.status.text.map { "#\(order.id) \($0)" } }
        return lines.isEmpty ? "no orders" : lines.joined(separator: "\n")
    }
    func save() throws -> Data { try JSONEncoder().encode(state) }
}`,
    tests: sw`
let bread = [Item(product: "bread", quantity: 1)]
func why(_ t: Tracker, _ e: Event, _ id: Int) async -> TrackerError? { do { try await t.apply(e, to: id); return nil } catch { return error } }
test("a morning") { let t = Tracker(shelves: 1); expect(await t.board(), "no orders"); for _ in 1...3 { _ = try await t.place(bread) }; for i in 1...2 { try await t.apply(.start, to: i); }; try await t.apply(.finish, to: 2); expect(await t.board(), "#1 baking\n#2 ready on shelf 1\n#3 placed"); expect(await why(t, .finish, 1), .noShelf); try await t.apply(.collect, to: 2); try await t.apply(.finish, to: 1); expect(await t.board(), "#1 ready on shelf 1\n#3 placed") }
test("mistakes") { let t = Tracker(shelves: 2); expect(await why(t, .start, 9), .unknownOrder); await expectError(TrackerError.emptyOrder) { _ = try await t.place([]) }; await expectError(TrackerError.emptyOrder) { _ = try await t.place([Item(product: "bun", quantity: 0)]) }; let id = try await t.place(bread); expect(id, 1); expect(await why(t, .collect, 1), .notAllowed); try await t.apply(.cancel(reason: "ill"), to: 1); expect(await t.board(), "no orders") }
test("save and load") { let t = Tracker(shelves: 2); _ = try await t.place(bread); try await t.apply(.start, to: 1); try await t.apply(.finish, to: 1); let u = try Tracker(shelves: 2, saved: try await t.save()); expect(await u.board(), "#1 ready on shelf 1"); let n = try await u.place(bread); expect(n, 2) }
test("all at once") { let t = Tracker(shelves: 5); await withTaskGroup(of: Void.self) { g in for _ in 0..<20 { g.addTask { _ = try? await t.place([Item(product: "bun", quantity: 1)]) } } }; expect(await t.board().split(separator: "\n").count, 20) }`
  }
});
