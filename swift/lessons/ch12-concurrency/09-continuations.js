window.LESSONS.push({
  id: 'continuations',
  title: 'Continuations and Reentrancy',
  summary: 'Old callbacks in new clothes, and what can change while an actor waits.',
  sections: [
    {
      heading: 'From callback to await',
      html: `
        <p>Older functions call a closure when they are done. With a <b>continuation</b>, you turn that into <code>await</code>: the function sleeps until somebody calls <code>resume</code>.</p>`,
      examples: [
        { code: sw`
func oldLoad(_ name: String, completion: @escaping @Sendable (String) -> Void) {
    Task { try? await Task.sleep(for: .seconds(1)); completion("chart of \(name)") }
}
func load(_ name: String) async -> String {
    await withCheckedContinuation { continuation in
        oldLoad(name) { chart in
            continuation.resume(returning: chart)
        }
    }
}
print(await load("north"))` }
      ]
    },
    {
      heading: 'Exactly once',
      html: `
        <p><code>resume</code> must be called <b>exactly one time</b>, on every way. Never: the caller waits forever. Twice: the program stops. The "checked" version notices both.</p>
        <p>With errors it is <code>withCheckedThrowingContinuation</code> and <code>resume(throwing:)</code>. For a <code>Result</code>, there is <code>resume(with:)</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
let n = await withCheckedContinuation { (c: CheckedContinuation<Int, Never>) in
    c.resume(returning: 1)
    c.resume(returning: 2)
}
print(n)` },
        { code: sw`
struct Offline: Error {}
func oldFetch(_ ok: Bool, done: @escaping (Result<Int, any Error>) -> Void) { done(ok ? .success(7) : .failure(Offline())) }
func fetch(_ ok: Bool) async throws -> Int {
    try await withCheckedThrowingContinuation { c in
        oldFetch(ok) { c.resume(with: $0) }
    }
}
print(try await fetch(true))
do { print(try await fetch(false)) } catch { print(error) }` }
      ]
    },
    {
      heading: 'Reentrancy: the gate opens',
      html: `
        <p>An actor lets in one task at a time. But when that task waits for something, it steps aside, and the next one comes in. Between "before" and "after" an <code>await</code>, everything may have changed.</p>
        <p>Both checks saw 100. This is not a data race, but the logic is wrong all the same.</p>`,
      examples: [
        { code: sw`
actor Account {
    private var kr = 100
    func pay(_ n: Int) async -> Bool {
        guard kr >= n else { return false }             // enough money?
        try? await Task.sleep(for: .seconds(1))         // ask the bank: the gate is open
        kr -= n                                         // still enough?
        return true
    }
    var balance: Int { kr }
}
let account = Account()
async let a = account.pay(80)
async let b = account.pay(80)
print(await a, await b, await account.balance)` }
      ]
    },
    {
      heading: 'The remedy',
      html: `
        <p>Do the checking and the changing <b>without</b> an <code>await</code> in between. Take the money first, and give it back if something goes wrong.</p>`,
      examples: [
        { code: sw`
actor Account {
    private var kr = 100
    func pay(_ n: Int, bankSays ok: Bool = true) async -> Bool {
        guard kr >= n else { return false }
        kr -= n                                         // reserved at once
        try? await Task.sleep(for: .seconds(1))
        if !ok { kr += n }                              // give it back
        return ok
    }
    var balance: Int { kr }
}
let account = Account()
async let a = account.pay(80)
async let b = account.pay(80)
let paid = await [a, b]
print(paid.filter { $0 }.count, await account.balance)` }
      ]
    },
    {
      heading: 'The same work only once',
      html: `
        <p>Ten tasks want the same chart at the same moment. If you remember the <b>task</b> and not only the result, all ten wait for the same load.</p>`,
      examples: [
        { code: sw`
actor Library {
    private var jobs: [String: Task<String, Never>] = [:]
    private(set) var loads = 0
    func chart(_ name: String) async -> String {
        if let job = jobs[name] { return await job.value }
        loads += 1
        let job = Task { () -> String in try? await Task.sleep(for: .seconds(1)); return "chart of \(name)" }
        jobs[name] = job
        return await job.value
    }
}
let library = Library()
async let x = library.chart("north")
async let y = library.chart("north")
print(await x == y, await library.loads)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ct-wrap',
      title: 'Wrap the old function',
      instructions: `<p>Write <code>depth(at:) async -&gt; Int</code> around the old <code>measure</code>.</p>`,
      starter: sw`
func measure(_ place: String, done: @escaping (Int) -> Void) { done(place.count * 2) }`,
      hint: 'await withCheckedContinuation { c in measure(place) { c.resume(returning: $0) } }',
      solution: sw`
func measure(_ place: String, done: @escaping (Int) -> Void) { done(place.count * 2) }

func depth(at place: String) async -> Int {
    await withCheckedContinuation { c in
        measure(place) { c.resume(returning: $0) }
    }
}`,
      tests: sw`
test("the depth") { expect(await depth(at: "Oslo"), 8) }`
    },
    {
      id: 'ct-order',
      title: 'One seat, one guest',
      instructions: `<p>Two people get the last seat. Repair <code>book</code> by changing the order of the lines.</p>`,
      starter: sw`
actor Ferry {
    var seats = 1
    func sendMail() async { try? await Task.sleep(for: .seconds(1)) }
    func book() async -> Bool {
        guard seats > 0 else { return false }
        await sendMail()
        seats -= 1
        return true
    }
}`,
      hint: 'Take the seat before you wait.',
      solution: sw`
actor Ferry {
    var seats = 1
    func sendMail() async { try? await Task.sleep(for: .seconds(1)) }
    func book() async -> Bool {
        guard seats > 0 else { return false }
        seats -= 1
        await sendMail()
        return true
    }
}`,
      tests: sw`
test("only one") { let f = Ferry(); async let a = f.book(); async let b = f.book(); let r = await [a, b]; expect(r.filter { $0 }.count, 1); expect(await f.seats, 0) }`
    }
  ],
  quiz: [
    { q: 'How often must <code>resume</code> be called?', options: ['At least once', 'Exactly once', 'As often as you like', 'Never'], answer: 1, explain: 'Never means waiting forever, twice means a crash.' },
    { q: 'What is reentrancy?', options: ['A function that calls itself', 'While an actor\'s method waits, another task may enter the actor', 'Entering twice at the same moment', 'A kind of data race'], answer: 1, explain: 'After each <code>await</code>, things may have changed.' },
    { q: 'How do you protect "check, then change" in an actor?', options: ['With a second actor', 'Without an <code>await</code> between the two', 'With <code>nonisolated</code>', 'With <code>Task.sleep</code>'], answer: 1, explain: 'Reserve first, and give it back if something fails.' },
    { q: 'Why does the library remember the <code>Task</code>, not only the result?', options: ['To cancel it', 'So that others who ask during the loading wait for the same job', 'It is shorter', 'Tasks are smaller'], answer: 1, explain: 'Otherwise the same thing would be loaded several times.' }
  ],
  project: {
    id: 'ct-gate',
    title: 'Project: the narrow lock',
    instructions: `<p>Only <code>limit</code> boats may be in the lock at the same time. Write an actor <code>Gate(limit:)</code>:</p>
      <ul><li><code>enter() async</code>: goes in at once if there is room, otherwise waits (without asking again and again: with a continuation)</li><li><code>leave()</code>: makes room; the boat that has waited <b>longest</b> comes in next</li><li><code>inside</code> and <code>waiting</code> as numbers</li><li><code>withPlace(_ work: @Sendable () async -&gt; T) async -&gt; T</code>: goes in, works, and leaves again</li></ul>`,
    starter: sw`
actor Gate {
    let limit: Int
    init(limit: Int) { self.limit = limit }
}`,
    hint: 'private var queue: [CheckedContinuation<Void, Never>]. In leave(): if somebody is waiting, pass the place on directly (inside stays the same) and resume.',
    solution: sw`
actor Gate {
    let limit: Int
    private(set) var inside = 0
    private var queue: [CheckedContinuation<Void, Never>] = []
    init(limit: Int) { self.limit = limit }

    var waiting: Int { queue.count }

    func enter() async {
        if inside < limit {
            inside += 1
            return
        }
        await withCheckedContinuation { queue.append($0) }
    }
    func leave() {
        if queue.isEmpty {
            inside -= 1
        } else {
            queue.removeFirst().resume()
        }
    }
    func withPlace<T: Sendable>(_ work: @Sendable () async -> T) async -> T {
        await enter()
        let result = await work()
        leave()
        return result
    }
}`,
    tests: sw`
test("the limit") { let g = Gate(limit: 2); let time = await ContinuousClock().measure { await withTaskGroup(of: Void.self) { group in for _ in 1...6 { group.addTask { await g.withPlace { try? await Task.sleep(for: .seconds(1)) } } } } }; expect(time.components.seconds, 3, "Six boats, two at a time, one second each."); expect(await g.inside, 0) }
test("who waited longest") { let g = Gate(limit: 1); await g.enter(); let log = Log(); let a = Task { await g.enter(); await log.add("a"); await g.leave() }; for _ in 1...3 { await Task.yield() }; let b = Task { await g.enter(); await log.add("b"); await g.leave() }; for _ in 1...3 { await Task.yield() }; expect(await g.waiting, 2); await g.leave(); await a.value; await b.value; expect(await log.all, ["a", "b"]) }
actor Log { var all: [String] = []; func add(_ s: String) { all.append(s) } }`
  }
});
