window.LESSONS.push({
  id: 'task-groups',
  title: 'Task Groups',
  summary: 'A whole fleet goes out, and the harbour master waits for everybody.',
  sections: [
    {
      heading: 'Any number of jobs',
      html: `
        <p>With <code>async let</code>, you write one line for each job. If the number is known only at run time, use a group. Each <code>addTask</code> sends one boat out. The loop <code>for await</code> receives them <b>in the order they come back</b>.</p>`,
      examples: [
        { code: sw`
func catchFish(_ boat: String, _ hours: Int) async -> String {
    try? await Task.sleep(for: .seconds(hours))
    return "\(boat) after \(hours) h"
}
await withTaskGroup(of: String.self) { group in
    group.addTask { await catchFish("Heron", 3) }
    group.addTask { await catchFish("Tern", 1) }
    group.addTask { await catchFish("Osprey", 2) }
    for await report in group { print(report) }
}
print("all are back")` }
      ]
    },
    {
      heading: 'Results in the old order',
      html: `
        <p>The fastest comes first. If the order matters, let each job carry its number or its name.</p>`,
      examples: [
        { code: sw`
func load(_ name: String) async -> Int {
    try? await Task.sleep(for: .seconds(10 - name.count))
    return name.count
}
func loadAll(_ names: [String]) async -> [Int] {
    await withTaskGroup(of: (Int, Int).self) { group in
        for (i, name) in names.enumerated() {
            group.addTask { (i, await load(name)) }
        }
        var result = Array(repeating: 0, count: names.count)
        for await (i, value) in group { result[i] = value }
        return result
    }
}
print(await loadAll(["Heron", "Tern", "Osprey"]))` }
      ]
    },
    {
      heading: 'When one fails',
      html: `
        <p><code>withThrowingTaskGroup</code> can throw. As soon as the loop throws, the group cancels all the others and waits for them. Then the error goes on.</p>`,
      examples: [
        { code: sw`
struct Storm: Error {}
do {
    try await withThrowingTaskGroup(of: Int.self) { group in
        group.addTask { try await Task.sleep(for: .seconds(1)); throw Storm() }
        group.addTask {
            do { try await Task.sleep(for: .seconds(9)); return 1 }
            catch { print("called back"); throw error }
        }
        for try await n in group { print(n) }
    }
} catch { print("stopped by", error) }` }
      ]
    },
    {
      heading: 'Not all at once',
      html: `
        <p>A thousand downloads at the same time help nobody. Start a few, and send out the next one whenever one comes back.</p>`,
      examples: [
        { code: sw`
func fetch(_ n: Int) async -> Int { try? await Task.sleep(for: .seconds(1)); return n * n }

let sum = await withTaskGroup(of: Int.self) { group in
    var next = 1, sum = 0
    for _ in 1...3 { let n = next; group.addTask { await fetch(n) }; next += 1 }     // three at first
    while let value = await group.next() {
        sum += value
        if next <= 9 { let n = next; group.addTask { await fetch(n) }; next += 1 }   // one back, one out
    }
    return sum
}
print(sum)` }
      ]
    },
    {
      heading: 'Without results',
      html: `
        <p>For jobs that only do something, there is <code>withDiscardingTaskGroup</code>. It forgets each job as soon as it is done. A server that runs for months needs this.</p>`,
      examples: [
        { code: sw`
await withDiscardingTaskGroup { group in
    for n in 1...3 { group.addTask { print("guest \(n) served") } }
}
print("closed")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'tg-sum',
      title: 'Ask all stations',
      instructions: `<p><code>totalWaves</code> asks all stations at the same time and adds up the values.</p>`,
      starter: sw`
func waves(_ station: String) async -> Int {
    try? await Task.sleep(for: .seconds(2))
    return station.count
}
func totalWaves(_ stations: [String]) async -> Int {
    var sum = 0
    for s in stations { sum += await waves(s) }
    return sum
}`,
      hint: 'await withTaskGroup(of: Int.self) { group in … for await n in group { sum += n } … }',
      solution: sw`
func waves(_ station: String) async -> Int {
    try? await Task.sleep(for: .seconds(2))
    return station.count
}
func totalWaves(_ stations: [String]) async -> Int {
    await withTaskGroup(of: Int.self) { group in
        for s in stations { group.addTask { await waves(s) } }
        var sum = 0
        for await n in group { sum += n }
        return sum
    }
}`,
      tests: sw`
test("sum and time") { var sum = 0; let time = await ContinuousClock().measure { sum = await totalWaves(["Oslo", "Voss", "Bergen"]) }; expect(sum, 14); expect(time.components.seconds, 2, "All at the same time.") }
test("none") { expect(await totalWaves([]), 0) }`
    },
    {
      id: 'tg-first',
      title: 'The fastest wins',
      instructions: `<p><code>fastest</code> asks all mirrors and returns the first answer. The others are not needed any more.</p>`,
      starter: sw`
func ask(_ mirror: (name: String, seconds: Int)) async -> String {
    try? await Task.sleep(for: .seconds(mirror.seconds))
    return mirror.name
}
func fastest(_ mirrors: [(name: String, seconds: Int)]) async -> String? {
    return nil
}`,
      hint: 'let first = await group.next(), then group.cancelAll(), then return first ?? nil. With the type String.self, next() gives a String?.',
      solution: sw`
func ask(_ mirror: (name: String, seconds: Int)) async -> String {
    try? await Task.sleep(for: .seconds(mirror.seconds))
    return mirror.name
}
func fastest(_ mirrors: [(name: String, seconds: Int)]) async -> String? {
    await withTaskGroup(of: String.self) { group in
        for mirror in mirrors { group.addTask { await ask(mirror) } }
        let first = await group.next()
        group.cancelAll()
        return first
    }
}`,
      tests: sw`
test("the fastest") { var name: String?; let time = await ContinuousClock().measure { name = await fastest([("a", 5), ("b", 2), ("c", 9)]) }; expect(name, "b"); expect(time.components.seconds, 2, "Cancel the others.") }
test("nobody") { expect(await fastest([]) == nil, "Nobody was asked.") }`
    }
  ],
  quiz: [
    { q: 'In which order does <code>for await</code> receive the results of a group?', options: ['In the order they were started', 'In the order they finish', 'Sorted', 'Randomly'], answer: 1, explain: 'Carry a number along if you need the old order.' },
    { q: 'When does <code>withTaskGroup</code> return?', options: ['After the first result', 'When all its jobs have ended', 'At once', 'After <code>cancelAll()</code>, at once'], answer: 1, explain: 'No job lives longer than its group.' },
    { q: 'In a throwing group, the loop throws. What about the others?', options: ['They run on in the background', 'They are cancelled, and the group waits for them', 'They throw as well', 'They start again'], answer: 1, explain: 'Only then does the error leave the group.' },
    { q: 'Why limit the number of jobs?', options: ['Groups can hold only ten', 'Too many at once overload the network, the memory or the other side', 'It makes them sorted', 'For the errors'], answer: 1, explain: 'Start a few, and add one for each that comes back.' }
  ],
  project: {
    id: 'tg-map',
    title: 'Project: a map for async work',
    instructions: `<p>Write as an extension of <code>Array</code> with elements that are <code>Sendable</code>:</p>
      <p><code>concurrentMap(limit: Int, _ work: @escaping @Sendable (Element) async throws -&gt; New) async throws -&gt; [New]</code></p>
      <ul><li>the results have the <b>old order</b></li><li>at most <code>limit</code> jobs run at the same time</li><li>the first error stops everything and is passed on</li></ul>`,
    starter: sw`
extension Array where Element: Sendable {
}`,
    hint: 'Collect (Int, New) as in the lesson. Start with prefix(limit), then one new job for each one that comes back. In the end: result.map { $0! } of an array of optionals, or sort by the number.',
    solution: sw`
extension Array where Element: Sendable {
    func concurrentMap<New: Sendable>(limit: Int, _ work: @escaping @Sendable (Element) async throws -> New) async throws -> [New] {
        try await withThrowingTaskGroup(of: (Int, New).self) { group in
            var next = 0
            var result = [New?](repeating: nil, count: count)
            while next < Swift.min(limit, count) {
                let i = next, element = self[i]
                group.addTask { (i, try await work(element)) }
                next += 1
            }
            while let (i, value) = try await group.next() {
                result[i] = value
                if next < count {
                    let i = next, element = self[i]
                    group.addTask { (i, try await work(element)) }
                    next += 1
                }
            }
            return result.compactMap { $0 }
        }
    }
}`,
    tests: sw`
struct Bad: Error {}
test("order") { let r = try await [3, 1, 2].concurrentMap(limit: 3) { n in try await Task.sleep(for: .seconds(n)); return n * 10 }; expect(r, [30, 10, 20]) }
test("the limit") { let time = try await ContinuousClock().measure { _ = try await [1, 1, 1, 1, 1, 1].concurrentMap(limit: 2) { n in try await Task.sleep(for: .seconds(n)); return n } }; expect(time.components.seconds, 3, "Six jobs, two at a time, take 3 seconds.") }
test("errors") { do { _ = try await [1, 2].concurrentMap(limit: 2) { n -> Int in if n == 2 { throw Bad() }; return n }; expect(false, "It should throw.") } catch { expect(error is Bad, "The error should be passed on.") } }
test("empty") { expect(try await [Int]().concurrentMap(limit: 2) { $0 }, []) }`
  }
});
