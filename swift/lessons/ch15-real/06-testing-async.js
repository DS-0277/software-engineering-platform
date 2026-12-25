window.LESSONS.push({
  id: 'testing-async',
  title: 'Testing Async Code',
  summary: 'Test waiting without waiting, and replace the outside world.',
  sections: [
    {
      heading: 'async tests',
      html: `
        <p>A test may be <code>async</code> and <code>throws</code>. Then you simply write <code>await</code>.</p>`,
      examples: [
        { code: sw`
import Testing

actor Till {
    private(set) var money = 0
    func pay(_ kr: Int) { money += kr }
}
@Test func manyPay() async {
    let till = Till()
    await withTaskGroup(of: Void.self) { group in
        for _ in 1...10 { group.addTask { await till.pay(5) } }
    }
    #expect(await till.money == 50)
}` }
      ]
    },
    {
      heading: 'Replace the outside world',
      html: `
        <p>A test must not depend on the network, the weather or the time. So the code does not ask *directly*, but through something that you can swap: a protocol or a closure.</p>`,
      examples: [
        { code: sw`
import Testing

protocol WeatherService: Sendable { func wind(in port: String) async throws -> Int }
struct Advice {
    let service: any WeatherService
    func canSail(from port: String) async -> String {
        guard let wind = try? await service.wind(in: port) else { return "unknown" }
        return wind < 15 ? "yes" : "no"
    }
}
struct FakeWeather: WeatherService {
    var answer: Result<Int, any Error>
    func wind(in port: String) async throws -> Int { try answer.get() }
}
struct Offline: Error {}

@Test(arguments: [(14, "yes"), (15, "no")])
func limits(wind: Int, expected: String) async {
    let advice = Advice(service: FakeWeather(answer: .success(wind)))
    #expect(await advice.canSail(from: "Bergen") == expected)
}
@Test func noNetwork() async {
    let advice = Advice(service: FakeWeather(answer: .failure(Offline())))
    #expect(await advice.canSail(from: "Bergen") == "unknown")
}` }
      ]
    },
    {
      heading: 'Time is outside world too',
      html: `
        <p>Whoever tests a pause of ten minutes does not want to wait ten minutes. So hand the waiting in, too: as a closure or as <code>any Clock&lt;Duration&gt;</code>. In the test, you use a clock that only writes down.</p>`,
      examples: [
        { code: sw`
import Testing

struct Reminder {
    var sleep: @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }
    func run(times: Int, _ work: () -> Void) async throws {
        for _ in 0..<times {
            try await sleep(.seconds(600))
            work()
        }
    }
}
actor Notes { var all: [Duration] = []; func add(_ d: Duration) { all.append(d) } }

@Test func remindsThreeTimes() async throws {
    let notes = Notes()
    var count = 0
    try await Reminder(sleep: { await notes.add($0) }).run(times: 3) { count += 1 }
    #expect(count == 3)
    #expect(await notes.all == [.seconds(600), .seconds(600), .seconds(600)])
}` }
      ]
    },
    {
      heading: 'Was it really called?',
      html: `
        <p><code>confirmation</code> counts events. If the number is wrong at the end, the test fails.</p>`,
      examples: [
        { code: sw`
import Testing

struct Bell { var ring: () -> Void; func hour(_ h: Int) { for _ in 0..<h { ring() } } }

@Test func threeOClock() async {
    await confirmation("the bell rings", expectedCount: 3) { rang in
        Bell(ring: { rang() }).hour(3)
    }
}
@Test func wrongExpectation() async {
    await confirmation("the bell rings", expectedCount: 2) { rang in
        Bell(ring: { rang() }).hour(3)
    }
}` }
      ]
    },
    {
      heading: 'Tests that sometimes fail',
      html: `
        <p>They are called *flaky*, and nobody believes them any more. The usual reasons: real time, real network, shared state between tests, an order that is not guaranteed. Tests run <b>in parallel</b>. If two of them need the same file, use <code>.serialized</code> or, better, two files.</p>`,
      tip: 'Do not write <code>Task.sleep</code> into a test in order to "wait until it is done". Wait for the thing itself: <code>await task.value</code>.'
    }
  ],
  exercises: [
    {
      id: 'ta-fake',
      title: 'A fake shop',
      instructions: `<p>Write <code>FakeShop</code>, so that <code>cheapest</code> can be tested without a network. It gets a dictionary of prices, and throws <code>Unknown()</code> for other names.</p>`,
      starter: sw`
struct Unknown: Error {}
protocol Shop: Sendable { func price(of name: String) async throws -> Int }

func cheapest(_ names: [String], in shop: any Shop) async -> String? {
    var best: (name: String, kr: Int)?
    for name in names {
        guard let kr = try? await shop.price(of: name) else { continue }
        if best == nil || kr < best!.kr { best = (name, kr) }
    }
    return best?.name
}`,
      hint: 'guard let kr = prices[name] else { throw Unknown() }',
      solution: sw`
struct Unknown: Error {}
protocol Shop: Sendable { func price(of name: String) async throws -> Int }

func cheapest(_ names: [String], in shop: any Shop) async -> String? {
    var best: (name: String, kr: Int)?
    for name in names {
        guard let kr = try? await shop.price(of: name) else { continue }
        if best == nil || kr < best!.kr { best = (name, kr) }
    }
    return best?.name
}
struct FakeShop: Shop {
    let prices: [String: Int]
    func price(of name: String) async throws -> Int {
        guard let kr = prices[name] else { throw Unknown() }
        return kr
    }
}`,
      tests: sw`
test("the cheapest") { let s = FakeShop(prices: ["rope": 90, "lamp": 60]); expect(await cheapest(["rope", "sail", "lamp"], in: s), "lamp") }
test("unknown") { await expectError { _ = try await FakeShop(prices: [:]).price(of: "x") } }`
    },
    {
      id: 'ta-clock',
      title: 'Hand in the clock',
      instructions: `<p><code>Kettle</code> waits with <code>Task.sleep</code>. Change it so that a test can swap the waiting: a property <code>sleep</code>, whose default is the real one.</p>`,
      starter: sw`
struct Kettle {
    func boil(litres: Int) async throws -> String {
        try await Task.sleep(for: .seconds(120 * litres))
        return "hot"
    }
}`,
      hint: 'var sleep: @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }',
      solution: sw`
struct Kettle {
    var sleep: @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }

    func boil(litres: Int) async throws -> String {
        try await sleep(.seconds(120 * litres))
        return "hot"
    }
}`,
      tests: sw`
actor Seen { var d: [Duration] = []; func add(_ x: Duration) { d.append(x) } }
test("a fake clock") { let seen = Seen(); let k = Kettle(sleep: { await seen.add($0) }); expect(try await k.boil(litres: 2), "hot"); expect(await seen.d, [.seconds(240)]) }
test("the default") { expect(try await Kettle().boil(litres: 1), "hot") }`
    }
  ],
  quiz: [
    { q: 'How do you test code that loads from the network?', options: ['With a fast connection', 'The code gets something that can be swapped, and the test uses a fake', 'Not at all', 'With <code>Task.sleep</code>'], answer: 1, explain: 'Then the test is fast, and always gives the same answer.' },
    { q: 'A test must check a pause of ten minutes. How?', options: ['It waits ten minutes', 'It hands in its own way of waiting that only writes down', 'It changes the system clock', 'Nobody tests that'], answer: 1, explain: 'Time belongs to the outside world too.' },
    { q: 'What does <code>confirmation(expectedCount: 3)</code> check?', options: ['That three tests run', 'That something happens exactly three times', 'That three people agree', 'That it takes three seconds'], answer: 1, explain: 'Good for callbacks and events.' },
    { q: 'What is a flaky test?', options: ['A slow one', 'One that sometimes fails although nothing has changed', 'One without <code>#expect</code>', 'A new one'], answer: 1, explain: 'Look for real time, network or shared state.' }
  ],
  project: {
    id: 'ta-retry',
    title: 'Project: a loader that can be tested',
    instructions: `<p>Write <code>struct Loader</code> that asks again when something goes wrong:</p>
      <ul><li><code>fetch: @Sendable (String) async throws -&gt; String</code> and <code>sleep: @Sendable (Duration) async throws -&gt; Void</code>, both handed in</li><li><code>load(_ name: String, attempts: Int) async throws -&gt; String</code>: after a failed attempt it waits 1, 2, 4 … seconds. After the last one, it throws the last error without waiting.</li><li>a <code>CancellationError</code> is thrown on at once, without another attempt</li></ul>
      <p>Then write <b>three tests</b> with fakes: success at once, success at the third attempt (with the right pauses), and giving up.</p>`,
    starter: sw`
import Testing

struct Broken: Error {}
actor Fake {
    var failures: Int
    private(set) var calls = 0
    private(set) var pauses: [Duration] = []
    init(failures: Int) { self.failures = failures }
    func fetch(_ name: String) throws -> String {
        calls += 1
        if failures > 0 { failures -= 1; throw Broken() }
        return "content of \(name)"
    }
    func pause(_ d: Duration) { pauses.append(d) }
}
struct Loader {
}`,
    hint: 'In a test: let fake = Fake(failures: 2); let loader = Loader(fetch: { try await fake.fetch($0) }, sleep: { await fake.pause($0) })',
    solution: sw`
import Testing

struct Broken: Error {}
actor Fake {
    var failures: Int
    private(set) var calls = 0
    private(set) var pauses: [Duration] = []
    init(failures: Int) { self.failures = failures }
    func fetch(_ name: String) throws -> String {
        calls += 1
        if failures > 0 { failures -= 1; throw Broken() }
        return "content of \(name)"
    }
    func pause(_ d: Duration) { pauses.append(d) }
}
struct Loader {
    let fetch: @Sendable (String) async throws -> String
    let sleep: @Sendable (Duration) async throws -> Void

    func load(_ name: String, attempts: Int) async throws -> String {
        var pause = 1
        for _ in 1..<max(attempts, 1) {
            do { return try await fetch(name) }
            catch let error as CancellationError { throw error }
            catch {
                try await sleep(.seconds(pause))
                pause *= 2
            }
        }
        return try await fetch(name)
    }
}
func loader(_ fake: Fake) -> Loader {
    Loader(fetch: { try await fake.fetch($0) }, sleep: { await fake.pause($0) })
}
@Suite struct LoaderTests {
    @Test func atOnce() async throws {
        let fake = Fake(failures: 0)
        #expect(try await loader(fake).load("map", attempts: 3) == "content of map")
        #expect(await fake.pauses.isEmpty)
    }
    @Test func thirdTime() async throws {
        let fake = Fake(failures: 2)
        #expect(try await loader(fake).load("map", attempts: 3) == "content of map")
        #expect(await fake.pauses == [.seconds(1), .seconds(2)])
    }
    @Test func givesUp() async {
        let fake = Fake(failures: 9)
        await #expect(throws: Broken.self) { try await loader(fake).load("map", attempts: 2) }
        #expect(await fake.calls == 2)
    }
}`,
    tests: sw`
actor Log { var calls = 0, d: [Duration] = []; func call() -> Int { calls += 1; return calls }; func add(_ x: Duration) { d.append(x) } }
test("your tests are green") { let last = outputLines.last ?? ""; expect(last.hasPrefix("✔ Test run with"), "Not all tests are green yet: \(last)"); uses(#"(@Test[\s\S]*){3}"#, "Write three tests.") }
test("the pauses") { let l = Log(); let x = Loader(fetch: { _ in if await l.call() < 4 { throw Broken() }; return "ok" }, sleep: { await l.add($0) }); expect(try await x.load("a", attempts: 5), "ok"); expect(await l.d, [.seconds(1), .seconds(2), .seconds(4)]) }
test("giving up") { let l = Log(); let x = Loader(fetch: { _ in _ = await l.call(); throw Broken() }, sleep: { await l.add($0) }); await expectError { _ = try await x.load("a", attempts: 2) }; expect(await l.calls, 2); expect(await l.d, [.seconds(1)]) }
test("cancelled") { let l = Log(); let x = Loader(fetch: { _ in _ = await l.call(); throw CancellationError() }, sleep: { await l.add($0) }); await expectError { _ = try await x.load("a", attempts: 5) }; expect(await l.calls, 1) }`
  }
});
