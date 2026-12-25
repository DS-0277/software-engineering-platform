window.LESSONS.push({
  id: 'async-await',
  title: 'async and await',
  summary: 'Wait without standing in the way.',
  sections: [
    {
      heading: 'The harbour keeps moving',
      html: `
        <p>A ferry waits for its cargo. Does the whole harbour stand still? Of course not: the ferry moves aside, others go on, and it comes back when the cargo is there.</p>
        <p>A function that may have to wait is marked <code>async</code>. At the call you write <code>await</code>: here my function may be <b>suspended</b>, and others may work in the meantime.</p>
        <p>(In this page a sleep takes no real time. The clock simply jumps ahead. The order is the same as in real life.)</p>`,
      examples: [
        { code: sw`
func cargo(for boat: String) async -> String {
    print("\(boat) waits")
    try? await Task.sleep(for: .seconds(2))
    return "\(boat) is loaded"
}
print("morning")
print(await cargo(for: "Heron"))
print("evening")` }
      ]
    },
    {
      heading: 'What await does not mean',
      html: `
        <p><code>await</code> does <b>not</b> start something in the background. The lines of a function still run one after another. It only says: at this spot there may be a break.</p>`,
      examples: [
        { code: sw`
func step(_ n: Int) async -> Int {
    try? await Task.sleep(for: .seconds(1))
    return n
}
let time = await ContinuousClock().measure {
    let a = await step(1)
    let b = await step(2)         // starts only when the first one is done
    print(a + b)
}
print("\(time.components.seconds) seconds")` }
      ]
    },
    {
      heading: 'Where may I wait?',
      html: `
        <p><code>await</code> is allowed only in something that is async itself: in an <code>async</code> function, in a <code>Task { }</code>, or at the top level of <code>main.swift</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
func depth() async -> Int { 7 }
func report() {
    print(await depth())
}
report()` }
      ]
    },
    {
      heading: 'Together with errors',
      html: `
        <p>If a function can fail <b>and</b> wait, it is <code>async throws</code>. The call is <code>try await</code>, in this order.</p>`,
      examples: [
        { code: sw`
enum NetError: Error { case offline }
func weather(_ port: String) async throws -> String {
    try await Task.sleep(for: .seconds(1))
    guard port != "Atlantis" else { throw NetError.offline }
    return "\(port): sunny"
}
do {
    print(try await weather("Bergen"))
    print(try await weather("Atlantis"))
} catch {
    print("failed:", error)
}` }
      ]
    },
    {
      heading: 'Why not just block?',
      html: `
        <p>A blocked <b>thread</b> does nothing and costs memory. If the thread that draws the screen is blocked, the app freezes. A suspended function gives its thread back, and a handful of threads is enough for thousands of waiting functions.</p>`,
      tip: 'Never use <code>sleep(2)</code> or a semaphore to wait inside async code. They block the thread. <code>Task.sleep</code> suspends.'
    }
  ],
  exercises: [
    {
      id: 'aa-price',
      title: 'Two steps',
      instructions: `<p><code>total</code> first gets the base price, then the tax for it. Both functions wait. Complete it.</p>`,
      starter: sw`
func basePrice(_ port: String) async -> Int {
    try? await Task.sleep(for: .seconds(1))
    return port == "Oslo" ? 200 : 100
}
func tax(on price: Int) async -> Int { price / 4 }

func total(_ port: String) -> Int {
    return 0
}
print(await total("Oslo"))`,
      hint: 'async in the signature, and two let with await',
      solution: sw`
func basePrice(_ port: String) async -> Int {
    try? await Task.sleep(for: .seconds(1))
    return port == "Oslo" ? 200 : 100
}
func tax(on price: Int) async -> Int { price / 4 }

func total(_ port: String) async -> Int {
    let base = await basePrice(port)
    return base + (await tax(on: base))
}
print(await total("Oslo"))`,
      tests: sw`
test("both ports") { expect(await total("Oslo"), 250); expect(await total("Voss"), 125) }`
    },
    {
      id: 'aa-fallback',
      title: 'Offline',
      instructions: `<p><code>text(for:)</code> never throws. If <code>load</code> fails, it gives <code>no data</code>.</p>`,
      starter: sw`
struct Offline: Error {}
func load(_ port: String) async throws -> String {
    guard port == "Oslo" else { throw Offline() }
    return "sunny"
}
func text(for port: String) async -> String {
    return ""
}`,
      hint: 'do { return try await load(port) } catch { … }',
      solution: sw`
struct Offline: Error {}
func load(_ port: String) async throws -> String {
    guard port == "Oslo" else { throw Offline() }
    return "sunny"
}
func text(for port: String) async -> String {
    do {
        return try await load(port)
    } catch {
        return "no data"
    }
}`,
      tests: sw`
test("both") { expect(await text(for: "Oslo"), "sunny"); expect(await text(for: "Paris"), "no data") }`
    }
  ],
  quiz: [
    { q: 'What does <code>await</code> mean?', options: ['Start this in the background', 'Here the function may pause and let others work', 'Wait two seconds', 'Run faster'], answer: 1, explain: 'The lines of the function still run in order.' },
    { q: 'Two calls with <code>await</code>, one below the other, 1 second each. How long does it take?', options: ['1 second', '2 seconds', '0 seconds', 'It depends on the processor'], answer: 1, explain: 'The second starts after the first. The next lesson changes that.' },
    { q: 'What is the right order?', options: ['<code>await try</code>', '<code>try await</code>', '<code>async try</code>', 'Both are fine'], answer: 1, explain: 'The compiler insists on it.' },
    { q: 'Why is a blocked thread bad?', options: ['It gets hot', 'It does nothing and cannot help anybody else', 'It throws an error', 'It is not bad'], answer: 1, explain: 'On the main thread, it freezes the whole app.' }
  ],
  project: {
    id: 'aa-retry',
    title: 'Project: try again',
    instructions: `<p>Write <code>retry(_ times: Int, _ work: () async throws -&gt; String) async throws -&gt; String</code>. It calls <code>work</code> up to <code>times</code> times. After each failure it waits: 1 second, then 2, then 4 (not after the last try). If all tries fail, it throws the <b>last</b> error. If <code>times</code> is below 1, that is a mistake in the program. (<code>@MainActor</code> says where the function runs. Lesson 6 of this chapter explains it.)</p>`,
    starter: sw`
@MainActor func retry(_ times: Int, _ work: () async throws -> String) async throws -> String {
    return try await work()
}`,
    hint: 'for attempt in 1...times { do { return try await work() } catch { if attempt == times { throw error }; try await Task.sleep(for: .seconds(1 << (attempt - 1))) } }',
    solution: sw`
@MainActor func retry(_ times: Int, _ work: () async throws -> String) async throws -> String {
    precondition(times > 0, "at least one try")
    for attempt in 1...times {
        do {
            return try await work()
        } catch {
            if attempt == times { throw error }
            try await Task.sleep(for: .seconds(1 << (attempt - 1)))
        }
    }
    fatalError("never reached")
}`,
    tests: sw`
struct Broken: Error { let n: Int }
test("the third try works") {
    var n = 0
    var text = ""
    let time = await ContinuousClock().measure {
        text = (try? await retry(5) { n += 1; if n < 3 { throw Broken(n: n) }; return "ok" }) ?? "failed"
    }
    expect(text, "ok"); expect(n, 3); expect(time.components.seconds, 3, "It should wait 1 + 2 seconds.")
}
test("the last error") { var n = 0; do { _ = try await retry(2) { n += 1; throw Broken(n: n) }; expect(false, "It should throw.") } catch { expect((error as? Broken)?.n, 2) } }`
  }
});
