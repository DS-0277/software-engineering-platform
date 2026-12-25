window.LESSONS.push({
  id: 'async-let',
  title: 'async let',
  summary: 'Two jobs at the same time, with a known end.',
  sections: [
    {
      heading: 'Start now, collect later',
      html: `
        <p><code>async let</code> starts a job at once, and your function goes on. The value is fetched later with <code>await</code>. Two jobs that do not need each other then take only as long as the longer one.</p>`,
      examples: [
        { code: sw`
func load(_ what: String, _ seconds: Int) async -> String {
    print("start \(what)")
    try? await Task.sleep(for: .seconds(seconds))
    print("done \(what)")
    return what
}
let time = await ContinuousClock().measure {
    async let weather = load("weather", 3)
    async let tides = load("tides", 2)
    let page = await "\(weather) + \(tides)"
    print(page)
}
print("\(time.components.seconds) seconds, not 5")` }
      ]
    },
    {
      heading: 'Only if they are independent',
      html: `
        <p>If the second needs the result of the first, they have to run one after the other. Then a normal <code>await</code> is right.</p>`,
      examples: [
        { code: sw`
func port(of boat: String) async -> String { try? await Task.sleep(for: .seconds(1)); return "Oslo" }
func fee(in port: String) async -> Int { try? await Task.sleep(for: .seconds(1)); return port.count * 10 }

let where_ = await port(of: "Heron")       // must be known first
print(await fee(in: where_))` }
      ]
    },
    {
      heading: 'Structured: nobody is left behind',
      html: `
        <p>A job from <code>async let</code> cannot live longer than the block in which it was started. If you leave the block early, it is <b>cancelled</b>, and Swift waits until it has ended. That is called <b>structured concurrency</b>. There are no forgotten jobs.</p>`,
      examples: [
        { code: sw`
func slow() async -> Int {
    do { try await Task.sleep(for: .seconds(60)); return 1 }
    catch { print("cancelled"); return 0 }
}
func early(_ stop: Bool) async -> String {
    async let number = slow()
    if stop { return "left early" }
    return "got \(await number)"
}
print(await early(true))` }
      ]
    },
    {
      heading: 'Errors',
      html: `
        <p>If a job throws, you notice it when you collect it, with <code>try await</code>. The others are cancelled when the block ends.</p>`,
      examples: [
        { code: sw`
struct Offline: Error {}
func a() async throws -> Int { throw Offline() }
func b() async throws -> Int { try await Task.sleep(for: .seconds(9)); return 2 }
let time = await ContinuousClock().measure {
    do {
        async let x = a()
        async let y = b()
        print(try await x + y)
    } catch { print("failed:", error) }
}
print("after \(time.components.seconds) seconds")       // not 9` }
      ],
      tip: '<code>async let</code> is for a fixed, small number of jobs. For ten or a thousand, use a task group: the next lesson.'
    }
  ],
  exercises: [
    {
      id: 'al-both',
      title: 'At the same time',
      instructions: `<p><code>page</code> should take 3 seconds instead of 5. The text stays the same.</p>`,
      starter: sw`
func weather() async -> String { try? await Task.sleep(for: .seconds(3)); return "sunny" }
func tide() async -> String { try? await Task.sleep(for: .seconds(2)); return "high" }

func page() async -> String {
    let w = await weather()
    let t = await tide()
    return "\(w), \(t)"
}`,
      hint: 'async let w = weather(), and await when they are used',
      solution: sw`
func weather() async -> String { try? await Task.sleep(for: .seconds(3)); return "sunny" }
func tide() async -> String { try? await Task.sleep(for: .seconds(2)); return "high" }

func page() async -> String {
    async let w = weather()
    async let t = tide()
    return await "\(w), \(t)"
}`,
      tests: sw`
test("the text and the time") { var text = ""; let time = await ContinuousClock().measure { text = await page() }; expect(text, "sunny, high"); expect(time.components.seconds, 3, "Both should run at the same time.") }`
    },
    {
      id: 'al-mixed',
      title: 'First one, then two',
      instructions: `<p><code>trip</code> needs the boat first. Weather and fee can then be fetched together. The whole thing should take 1 + 2 seconds.</p>`,
      starter: sw`
func boat() async -> String { try? await Task.sleep(for: .seconds(1)); return "Heron" }
func wind(for b: String) async -> Int { try? await Task.sleep(for: .seconds(2)); return b.count }
func fee(for b: String) async -> Int { try? await Task.sleep(for: .seconds(2)); return 60 }

func trip() async -> String {
    let b = await boat()
    let w = await wind(for: b)
    let f = await fee(for: b)
    return "\(b) \(w) \(f)"
}`,
      hint: 'Leave the first line as it is.',
      solution: sw`
func boat() async -> String { try? await Task.sleep(for: .seconds(1)); return "Heron" }
func wind(for b: String) async -> Int { try? await Task.sleep(for: .seconds(2)); return b.count }
func fee(for b: String) async -> Int { try? await Task.sleep(for: .seconds(2)); return 60 }

func trip() async -> String {
    let b = await boat()
    async let w = wind(for: b)
    async let f = fee(for: b)
    return await "\(b) \(w) \(f)"
}`,
      tests: sw`
test("text and time") { var text = ""; let time = await ContinuousClock().measure { text = await trip() }; expect(text, "Heron 5 60"); expect(time.components.seconds, 3) }`
    }
  ],
  quiz: [
    { q: 'When does the job of <code>async let x = load()</code> start?', options: ['At once', 'At <code>await x</code>', 'At the end of the function', 'When the processor is free of other work'], answer: 0, explain: '<code>await x</code> only collects the result.' },
    { q: 'Two independent jobs, 3 and 2 seconds, with <code>async let</code>. How long?', options: ['5 seconds', '3 seconds', '2 seconds', '1 second'], answer: 1, explain: 'The longer one decides.' },
    { q: 'The block is left before <code>await x</code>. What happens to the job?', options: ['It goes on in the background', 'It is cancelled, and Swift waits for its end', 'The program crashes', 'It becomes <code>nil</code>'], answer: 1, explain: 'No job lives longer than its block.' },
    { q: 'The second call needs the result of the first. What fits?', options: ['<code>async let</code> for both', 'A normal <code>await</code> for the first', 'Two tasks', 'A task group'], answer: 1, explain: 'They cannot run at the same time.' }
  ],
  project: {
    id: 'al-dash',
    title: 'Project: the captain\'s page',
    instructions: `<p>The page shows weather (required), tides (required) and a joke (optional). Write <code>page(_ source: Source) async throws -&gt; String</code>:</p>
      <ul><li>all three are loaded at the same time</li><li>if weather or tides fail, the error goes to the caller</li><li>if the joke fails, the page says <code>no joke today</code></li><li>the result: <code>sunny | high | …joke…</code></li></ul>
      <p><code>Source</code> is given, with three async closures.</p>`,
    starter: sw`
struct Source: Sendable {
    var weather: @Sendable () async throws -> String
    var tides: @Sendable () async throws -> String
    var joke: @Sendable () async throws -> String
}`,
    hint: 'async let joke = try? source.joke(), and later (await joke) ?? "no joke today"',
    solution: sw`
struct Source: Sendable {
    var weather: @Sendable () async throws -> String
    var tides: @Sendable () async throws -> String
    var joke: @Sendable () async throws -> String
}
func page(_ source: Source) async throws -> String {
    async let weather = source.weather()
    async let tides = source.tides()
    async let joke = try? source.joke()
    let last = await joke ?? "no joke today"
    return try await "\(weather) | \(tides) | \(last)"
}`,
    tests: sw`
struct Fail: Error {}
func wait(_ s: Int, _ text: String) -> @Sendable () async throws -> String { { try await Task.sleep(for: .seconds(s)); return text } }
test("all three together") { var text = ""; let time = await ContinuousClock().measure { text = (try? await page(Source(weather: wait(3, "sunny"), tides: wait(2, "high"), joke: wait(1, "ha")))) ?? "" }; expect(text, "sunny | high | ha"); expect(time.components.seconds, 3) }
test("no joke") { expect(try await page(Source(weather: wait(1, "w"), tides: wait(1, "t"), joke: { throw Fail() })), "w | t | no joke today") }
test("no weather") { do { _ = try await page(Source(weather: { throw Fail() }, tides: wait(1, "t"), joke: wait(1, "j"))); expect(false, "It should throw.") } catch { expect(error is Fail, "The error should be passed on.") } }`
  }
});
