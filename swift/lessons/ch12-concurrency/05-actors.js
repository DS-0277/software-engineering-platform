window.LESSONS.push({
  id: 'actors',
  title: 'Actors',
  summary: 'A lock keeper who lets in one boat at a time.',
  sections: [
    {
      heading: 'The problem: two at once',
      html: `
        <p>Two tasks read the number 5, both add 1, both write 6. One boat has been lost. This is a <b>data race</b>. With a class, that can happen. In Swift 6, the compiler does not even let you try.</p>`,
      examples: [
        { expectError: true, code: sw`
final class Counter { var value = 0 }
let counter = Counter()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...10 { group.addTask { counter.value += 1 } }
}
print(counter.value)` }
      ]
    },
    {
      heading: 'One at a time',
      html: `
        <p>An <code>actor</code> is like a class with a lock keeper: only one task at a time is inside. The others wait in front of the gate. That is why a call from outside needs <code>await</code>.</p>
        <p>Inside, no <code>await</code> is needed: whoever is inside, is alone.</p>`,
      examples: [
        { code: sw`
actor Lock {
    private var boats = 0
    func pass() -> Int { boats += 1; return boats }
}
let lock = Lock()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...10 { group.addTask { _ = await lock.pass() } }
}
print("next number:", await lock.pass())` }
      ]
    },
    {
      heading: 'You may look, but not touch',
      html: `
        <p>From outside, you can read a property with <code>await</code>. Changing it directly is not allowed. The actor should offer a method for that.</p>`,
      examples: [
        { expectError: true, code: sw`
actor Lock { var boats = 0 }
let lock = Lock()
await print(lock.boats)
await lock.boats = 5` }
      ]
    },
    {
      heading: 'nonisolated: without waiting',
      html: `
        <p>What never changes does not have to wait at the gate. <code>let</code> constants of simple types are free anyway, inside the same module. For a method that uses only them, you write <code>nonisolated</code>.</p>`,
      examples: [
        { code: sw`
actor Lock {
    let name: String
    var level = 3
    init(name: String) { self.name = name }
    nonisolated func sign() -> String { "Lock \(name)" }
}
let lock = Lock(name: "North")
print(lock.name, "/", lock.sign())
print(await lock.level)` }
      ]
    },
    {
      heading: 'Every await opens the gate',
      html: `
        <p>If a method of the actor waits for something itself, the gate opens in the meantime. Others come in, and may change things. So check again after each <code>await</code>. Lesson 9 of this chapter looks at this closely.</p>`,
      examples: [
        { code: sw`
actor Berth {
    private var free = 1
    func book() async -> Bool {
        guard free > 0 else { return false }
        free -= 1                                        // first take it...
        try? await Task.sleep(for: .seconds(1))          // ...then wait
        return true
    }
}
let berth = Berth()
async let a = berth.book()
async let b = berth.book()
print(await [a, b].filter { $0 }.count, "booking")` }
      ],
      tip: 'Keep actors small, one for each thing that is shared. An actor for everything is one long queue.'
    }
  ],
  exercises: [
    {
      id: 'ac-bank',
      title: 'A safe cash box',
      instructions: `<p>Turn <code>CashBox</code> into an actor, and make <code>total</code> compile and work.</p>`,
      starter: sw`
final class CashBox {
    private var kr = 0
    func add(_ n: Int) { kr += n }
    func balance() -> Int { kr }
}
func total(_ amounts: [Int]) async -> Int {
    let box = CashBox()
    await withTaskGroup(of: Void.self) { group in
        for n in amounts { group.addTask { box.add(n) } }
    }
    return box.balance()
}`,
      hint: 'actor CashBox, and await at every call from outside',
      solution: sw`
actor CashBox {
    private var kr = 0
    func add(_ n: Int) { kr += n }
    func balance() -> Int { kr }
}
func total(_ amounts: [Int]) async -> Int {
    let box = CashBox()
    await withTaskGroup(of: Void.self) { group in
        for n in amounts { group.addTask { await box.add(n) } }
    }
    return await box.balance()
}`,
      tests: sw`
test("the sum") { expect(await total(Array(1...50)), 1275); expect(await total([]), 0) }
test("an actor") { uses(#"actor\s+CashBox"#, "Use an actor.") }`
    },
    {
      id: 'ac-once',
      title: 'Load only once',
      instructions: `<p><code>Library</code> should remember each chart that it has loaded. The second time, <code>load</code> is not called again. <code>loads</code> counts the real loads.</p>`,
      starter: sw`
actor Library {
    private(set) var loads = 0
    private var charts: [String: String] = [:]

    private func load(_ name: String) -> String {
        loads += 1
        return "chart of \(name)"
    }
    func chart(_ name: String) -> String {
        return load(name)
    }
}`,
      hint: 'if let old = charts[name] { return old }',
      solution: sw`
actor Library {
    private(set) var loads = 0
    private var charts: [String: String] = [:]

    private func load(_ name: String) -> String {
        loads += 1
        return "chart of \(name)"
    }
    func chart(_ name: String) -> String {
        if let old = charts[name] { return old }
        let new = load(name)
        charts[name] = new
        return new
    }
}`,
      tests: sw`
test("only once") { let l = Library(); expect(await l.chart("north"), "chart of north"); _ = await l.chart("north"); _ = await l.chart("south"); expect(await l.loads, 2) }`
    }
  ],
  quiz: [
    { q: 'What does an actor guarantee?', options: ['That it is fast', 'That only one task at a time works with its data', 'That nothing ever waits', 'That it is never empty'], answer: 1, explain: 'The others wait at the gate. That is why calls from outside need <code>await</code>.' },
    { q: 'Do you need <code>await</code> inside the actor for its own properties?', options: ['Yes', 'No', 'Only for <code>var</code>', 'Only for reading'], answer: 1, explain: 'Whoever is inside, is alone.' },
    { q: 'How do you change a property of an actor from outside?', options: ['<code>await actor.x = 5</code>', 'With a method of the actor', 'With <code>inout</code>', 'With <code>actor!.x</code>'], answer: 1, explain: 'So the actor keeps control over its data.' },
    { q: 'What does <code>nonisolated</code> mean?', options: ['This member can be used without waiting, and must not touch the protected data', 'This member is private', 'It is faster but unsafe', 'It runs on another computer'], answer: 0, explain: 'Good for constants and pure calculations.' }
  ],
  project: {
    id: 'ac-ferry',
    title: 'Project: seats without double booking',
    instructions: `<p>Many people book at the same time. Write an actor <code>Ferry(name:seats:)</code>:</p>
      <ul><li><code>book(_ guest: String, seats n: Int = 1) -&gt; [Int]?</code>: the lowest free seat numbers (counting from 1), or <code>nil</code> if there are not enough</li><li><code>cancel(_ guest: String) -&gt; Int</code>: frees all seats of this guest and says how many there were</li><li><code>free</code>: the number of free seats</li><li><code>list() -&gt; String</code>: <code>1 Ada, 2 Ada, 3 Bo</code>, only taken seats</li><li><code>sign</code>: <code>Ferry Heron</code>, readable without <code>await</code></li></ul>`,
    starter: sw`
actor Ferry {
    let name: String
    init(name: String, seats: Int) { self.name = name }
}`,
    hint: 'private var guests: [String?]. The free numbers: guests.indices.filter { guests[$0] == nil }.prefix(n)',
    solution: sw`
actor Ferry {
    let name: String
    private var guests: [String?]

    init(name: String, seats: Int) {
        self.name = name
        guests = Array(repeating: nil, count: seats)
    }
    nonisolated var sign: String { "Ferry \(name)" }
    var free: Int { guests.filter { $0 == nil }.count }

    func book(_ guest: String, seats n: Int = 1) -> [Int]? {
        let places = guests.indices.filter { guests[$0] == nil }.prefix(n)
        guard places.count == n else { return nil }
        for i in places { guests[i] = guest }
        return places.map { $0 + 1 }
    }
    func cancel(_ guest: String) -> Int {
        var count = 0
        for i in guests.indices where guests[i] == guest {
            guests[i] = nil
            count += 1
        }
        return count
    }
    func list() -> String {
        guests.enumerated().compactMap { i, g in g.map { "\(i + 1) \($0)" } }.joined(separator: ", ")
    }
}`,
    tests: sw`
test("book and cancel") { let f = Ferry(name: "Heron", seats: 4); expect(await f.book("Ada", seats: 2), [1, 2]); expect(await f.book("Bo"), [3]); expect(await f.book("Cleo", seats: 2) == nil, "Only one seat is left."); expect(await f.list(), "1 Ada, 2 Ada, 3 Bo"); expect(await f.cancel("Ada"), 2); expect(await f.book("Cleo", seats: 3), [1, 2, 4]); expect(await f.free, 0) }
test("without waiting") { expect(Ferry(name: "Tern", seats: 1).sign, "Ferry Tern") }
test("no double booking") { let f = Ferry(name: "x", seats: 30); let all = await withTaskGroup(of: [Int]?.self) { g in for i in 1...50 { g.addTask { await f.book("g\(i)") } }; var r: [Int] = []; for await s in g { r += s ?? [] }; return r }; expect(all.count, 30); expect(Set(all).count, 30) }`
  }
});
