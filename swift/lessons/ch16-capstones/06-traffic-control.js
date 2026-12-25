window.LESSONS.push({
  id: 'cap-traffic',
  title: 'Harbour Traffic Control',
  summary: 'Many ships, few berths, one clear head. Actors, streams and cancelling at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Ships arrive at any time. There are only two berths. Whoever finds no place waits, in the order of arrival. Some give up while waiting. And on a board, everybody can watch live what is going on.</p>
        <p>All the hard things of Chapter 12 come together here: shared state, waiting, cancelling and a stream.</p>`
    },
    {
      heading: 'Who holds the state? An actor',
      html: `
        <p>An actor lets in one after another. But <b>careful</b>: at every <code>await</code> inside, others may come in. So after waiting, never trust what was true before.</p>`,
      examples: [
        { code: sw`
actor Berths {
    private var free = 2
    func tryDock() -> Bool {
        guard free > 0 else { return false }
        free -= 1                      // no await in between, so nobody can interfere
        return true
    }
    func leave() { free += 1 }
}
let berths = Berths()
print(await berths.tryDock(), await berths.tryDock(), await berths.tryDock())` }
      ]
    },
    {
      heading: 'Waiting without asking all the time',
      html: `
        <p>Whoever finds no place puts a <b>continuation</b> into a queue and goes to sleep. The one who leaves wakes the first one. The berth is handed over <b>directly</b>: it does not become free in between, so nobody can push in.</p>`,
      examples: [
        { code: sw`
actor Gate {
    private var isFree = true
    private var queue: [CheckedContinuation<Void, Never>] = []
    func enter() async {
        if isFree { isFree = false; return }
        await withCheckedContinuation { queue.append($0) }
    }
    func leave() {
        if queue.isEmpty { isFree = true } else { queue.removeFirst().resume() }
    }
}
let gate = Gate()
await withTaskGroup(of: Void.self) { group in
    for (i, name) in ["Heron", "Tern", "Gull"].enumerated() {
        group.addTask {
            try? await Task.sleep(for: .milliseconds(i * 10))
            await gate.enter()
            print(name, "is in")
            try? await Task.sleep(for: .seconds(1))
            await gate.leave()
        }
    }
}` }
      ]
    },
    {
      heading: 'Giving up',
      html: `
        <p>A ship whose task is cancelled must not wait forever. <code>withTaskCancellationHandler</code> tells us. In there, we are <b>outside</b> the actor, so a small <code>Task</code> goes back in and removes the ship from the queue. For that, every ship in the queue needs a number.</p>
        <p>And one more trap: the task may already have been cancelled <b>before</b> it went to sleep. So check with <code>Task.checkCancellation()</code> first.</p>`,
      examples: [
        { caption: 'The pattern', noRun: true, code: sw`
let number = next; next += 1
try await withTaskCancellationHandler {
    try await withCheckedThrowingContinuation { queue.append((number, $0)) }
} onCancel: {
    Task { await self.giveUp(number) }
}` }
      ]
    },
    {
      heading: 'The live board',
      html: `
        <p>An <code>AsyncStream</code> hands out what happens. The actor keeps its <code>continuation</code> and calls <code>yield</code> for each event.</p>`,
      tip: 'Every continuation must be resumed <b>exactly once</b>. When you take it out of the queue at the moment of resuming, that is guaranteed.'
    }
  ],
  exercises: [
    {
      id: 'tc-queue',
      title: 'Milestone 1: wait your turn',
      instructions: `<p>Write <code>actor Harbour</code> with <code>init(berths: Int)</code>, <code>dock() async</code>, <code>leave()</code> and <code>waiting</code> (how many are waiting). First come, first served. The berth is handed over directly.</p>`,
      starter: sw`
`,
      hint: 'free counts the empty berths. leave: if nobody waits, free += 1, otherwise wake the first one.',
      solution: sw`
actor Harbour {
    private var free: Int
    private var queue: [CheckedContinuation<Void, Never>] = []
    init(berths: Int) { free = berths }

    var waiting: Int { queue.count }

    func dock() async {
        if free > 0 { free -= 1; return }
        await withCheckedContinuation { queue.append($0) }
    }
    func leave() {
        if queue.isEmpty { free += 1 } else { queue.removeFirst().resume() }
    }
}`,
      tests: sw`
actor Log { var all: [String] = [], now = 0, most = 0; func add(_ s: String) { all.append(s) }; func enter() { now += 1; most = max(most, now) }; func exit() { now -= 1 } }
test("never too many") { let h = Harbour(berths: 2), l = Log(); await withTaskGroup(of: Void.self) { g in for i in 0..<8 { g.addTask { try? await Task.sleep(for: .milliseconds(i)); await h.dock(); await l.enter(); try? await Task.sleep(for: .milliseconds(50)); await l.exit(); await h.leave() } } }; expect(await l.most, 2); expect(await h.waiting, 0) }
test("in order") { let h = Harbour(berths: 1), l = Log(); await h.dock(); await withTaskGroup(of: Void.self) { g in for i in 1...3 { g.addTask { try? await Task.sleep(for: .milliseconds(i * 10)); await h.dock(); await l.add("\(i)"); await h.leave() } }; g.addTask { try? await Task.sleep(for: .milliseconds(100)); let n = await h.waiting; await l.add("w\(n)"); await h.leave() } }; expect(await l.all, ["w3", "1", "2", "3"]) }`
    },
    {
      id: 'tc-board',
      title: 'Milestone 2: the live board',
      instructions: `<p>Write <code>actor Board</code> with <code>post(_ text: String)</code>, <code>watch() -&gt; AsyncStream&lt;String&gt;</code> and <code>close()</code>. Several people may watch at the same time. Whoever comes later first gets the <b>last</b> text. <code>close()</code> ends all streams.</p>`,
      starter: sw`
actor Board {
    private var last: String?
}`,
      hint: 'private var watchers: [AsyncStream<String>.Continuation]. let (stream, continuation) = AsyncStream.makeStream(of: String.self)',
      solution: sw`
actor Board {
    private var last: String?
    private var watchers: [AsyncStream<String>.Continuation] = []

    func watch() -> AsyncStream<String> {
        let (stream, continuation) = AsyncStream.makeStream(of: String.self)
        if let last { continuation.yield(last) }
        watchers.append(continuation)
        return stream
    }
    func post(_ text: String) {
        last = text
        for watcher in watchers { watcher.yield(text) }
    }
    func close() {
        for watcher in watchers { watcher.finish() }
        watchers = []
    }
}`,
      tests: sw`
func all(_ s: AsyncStream<String>) async -> [String] { var r: [String] = []; for await x in s { r.append(x) }; return r }
test("two watchers") { let b = Board(); let first = await b.watch(); await b.post("a"); await b.post("b"); let second = await b.watch(); await b.post("c"); await b.close(); expect(await all(first), ["a", "b", "c"]); expect(await all(second), ["b", "c"]) }`
    }
  ],
  quiz: [
    { q: 'What can happen at an <code>await</code> inside an actor?', options: ['Nothing', 'Other calls may run in between and change the state', 'The actor ends', 'The compiler stops'], answer: 1, explain: 'That is why we check and change without an <code>await</code> in between.' },
    { q: 'Why is the berth handed over directly and not first set free?', options: ['It is shorter', 'Otherwise a new ship could take it before the one that has been waiting wakes up', 'Actors cannot free anything', 'For the board'], answer: 1, explain: 'First come, first served, also in small things.' },
    { q: 'How often must a continuation be resumed?', options: ['At least once', 'Exactly once', 'As often as you like', 'Never'], answer: 1, explain: 'Twice is a crash, never means that somebody waits forever.' },
    { q: 'Why does the queue need numbers?', options: ['For sorting', 'Names can be the same; the one who gives up must be found for certain', 'For the display', 'Because of <code>Sendable</code>'], answer: 1, explain: 'Two boats may both be called Heron.' }
  ],
  project: {
    id: 'tc-project',
    title: 'Capstone: traffic control',
    instructions: `<p>Write <code>actor TrafficControl</code> with <code>init(berths: Int)</code>:</p>
      <ul><li><code>dock(_ ship: String) async throws -&gt; Int</code>: gives the number of the berth (the lowest free one, from 1). If all are taken, it waits. If the task is cancelled, it throws <code>CancellationError</code>, and the ship leaves the queue.</li><li><code>leave(_ berth: Int)</code>: hands the berth directly to the first one in the queue. If nobody is there, it becomes free.</li><li><code>visit(_ ship: String, for time: Duration) async throws</code>: docks, stays, and <b>always</b> leaves again, also when cancelled</li><li><code>events() -&gt; AsyncStream&lt;String&gt;</code>: from now on <code>Heron waits</code>, <code>Heron docks at 1</code>, <code>Heron leaves 1</code>, <code>Heron gives up</code></li><li><code>closeBoard()</code>: ends all these streams</li><li><code>queue: [String]</code>: the names of those who wait</li></ul>`,
    starter: sw`
`,
    hint: 'Remember for each berth which ship lies there: private var ships: [String?]. In visit: let berth = try await dock(ship); defer { leave(berth) }; try await Task.sleep(for: time). A defer without await is fine inside the actor.',
    solution: sw`
actor TrafficControl {
    private struct Waiting {
        let number: Int, ship: String
        let continuation: CheckedContinuation<Int, any Error>
    }
    private var ships: [String?]
    private var waiting: [Waiting] = []
    private var next = 0
    private var watchers: [AsyncStream<String>.Continuation] = []

    init(berths: Int) { ships = Array(repeating: nil, count: berths) }

    var queue: [String] { waiting.map(\.ship) }

    func events() -> AsyncStream<String> {
        let (stream, continuation) = AsyncStream.makeStream(of: String.self)
        watchers.append(continuation)
        return stream
    }
    func closeBoard() {
        for watcher in watchers { watcher.finish() }
        watchers = []
    }
    private func tell(_ text: String) {
        for watcher in watchers { watcher.yield(text) }
    }

    func dock(_ ship: String) async throws -> Int {
        try Task.checkCancellation()
        if let free = ships.firstIndex(where: { $0 == nil }) {
            place(ship, at: free + 1)
            return free + 1
        }
        let number = next
        next += 1
        tell("\(ship) waits")
        return try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { continuation in
                if Task.isCancelled {
                    tell("\(ship) gives up")
                    continuation.resume(throwing: CancellationError())
                } else {
                    waiting.append(Waiting(number: number, ship: ship, continuation: continuation))
                }
            }
        } onCancel: {
            Task { await self.giveUp(number) }
        }
    }
    private func place(_ ship: String, at berth: Int) {
        ships[berth - 1] = ship
        tell("\(ship) docks at \(berth)")
    }
    private func giveUp(_ number: Int) {
        guard let i = waiting.firstIndex(where: { $0.number == number }) else { return }
        let gone = waiting.remove(at: i)
        tell("\(gone.ship) gives up")
        gone.continuation.resume(throwing: CancellationError())
    }
    func leave(_ berth: Int) {
        guard let ship = ships[berth - 1] else { return }
        ships[berth - 1] = nil
        tell("\(ship) leaves \(berth)")
        guard !waiting.isEmpty else { return }
        let first = waiting.removeFirst()
        place(first.ship, at: berth)
        first.continuation.resume(returning: berth)
    }
    func visit(_ ship: String, for time: Duration) async throws {
        let berth = try await dock(ship)
        defer { leave(berth) }
        try await Task.sleep(for: time)
    }
}

let control = TrafficControl(berths: 2)
let board = await control.events()
await withTaskGroup(of: Void.self) { group in
    for (i, ship) in ["Heron", "Tern", "Gull"].enumerated() {
        group.addTask {
            try? await Task.sleep(for: .milliseconds(i * 10))
            try? await control.visit(ship, for: .seconds(i + 1))
        }
    }
}
await control.closeBoard()
for await event in board { print(event) }`,
    tests: sw`
func collect(_ s: AsyncStream<String>) async -> [String] { var r: [String] = []; for await x in s { r.append(x) }; return r }
func ms(_ n: Int) async { try? await Task.sleep(for: .milliseconds(n)) }
test("one after another") { let c = TrafficControl(berths: 1); let e = await c.events(); await withTaskGroup(of: Void.self) { g in for (i, s) in ["A", "B", "C"].enumerated() { g.addTask { await ms(i * 10); try? await c.visit(s, for: .milliseconds(100)) } }; g.addTask { await ms(50); let q = await c.queue; if q != ["B", "C"] { await c.closeBoard() } } }; await c.closeBoard(); expect(await collect(e), ["A docks at 1", "B waits", "C waits", "A leaves 1", "B docks at 1", "B leaves 1", "C docks at 1", "C leaves 1"]) }
test("two berths") { let c = TrafficControl(berths: 2); let a = try await c.dock("A"), b = try await c.dock("B"); expect([a, b], [1, 2]); await c.leave(1); let d = try await c.dock("D"); expect(d, 1) }
test("giving up") { let c = TrafficControl(berths: 1); let e = await c.events(); _ = try await c.dock("A"); let t = Task { try await c.dock("B") }; let u = Task { try await c.dock("C") }; await ms(20); t.cancel(); var threw = false; do { _ = try await t.value } catch { threw = error is CancellationError }; expect(threw, "The ship that gave up should get a CancellationError."); expect(await c.queue, ["C"]); await c.leave(1); let n = try await u.value; expect(n, 1); await c.closeBoard(); let all = await collect(e); expect(all.contains("B gives up"), "B should give up: \(all)"); expect(all.last ?? "", "C docks at 1") }
test("cancelled while docked") { let c = TrafficControl(berths: 1); let t = Task { try await c.visit("A", for: .seconds(60)) }; await ms(10); t.cancel(); _ = try? await t.value; let n = try await c.dock("B"); expect(n, 1); let late = Task { await ms(5); return try await c.dock("Z") }; late.cancel(); let r = await late.result; expect((try? r.get()) == nil, "A task that is already cancelled must not dock.") }`
  }
});
