window.LESSONS.push({
  id: 'async-sequences',
  title: 'Async Sequences and Streams',
  summary: 'Arrivals at the quay: values that come one after another, over time.',
  sections: [
    {
      heading: 'for await',
      html: `
        <p>A sequence gives its next value at once. An <b>async sequence</b> may need a while: lines from a network, taps on a button, a ferry every hour. You walk through it with <code>for await</code>. In between, your task is suspended.</p>`,
      examples: [
        { code: sw`
struct Arrivals: AsyncSequence, AsyncIteratorProtocol {
    var left = ["Heron", "Tern", "Osprey"]
    mutating func next() async -> String? {
        guard !left.isEmpty else { return nil }
        try? await Task.sleep(for: .seconds(1))
        return left.removeFirst()
    }
    func makeAsyncIterator() -> Arrivals { self }
}
for await boat in Arrivals() { print(boat, "has arrived") }
print("harbour closes")` }
      ]
    },
    {
      heading: 'AsyncStream: the easy way',
      html: `
        <p>You rarely write the type yourself. An <code>AsyncStream</code> gives you a <b>continuation</b>, the back door: <code>yield</code> puts something in, <code>finish</code> closes. The loop at the front receives it.</p>`,
      examples: [
        { code: sw`
let bell = AsyncStream<Int> { continuation in
    Task {
        for n in 1...3 {
            continuation.yield(n)
            try? await Task.sleep(for: .seconds(1))
        }
        continuation.finish()
    }
}
for await stroke in bell { print("ding", stroke) }` }
      ]
    },
    {
      heading: 'Both ends in your hand',
      html: `
        <p><code>makeStream()</code> gives you the stream and the continuation separately. That is handy when an object produces values.</p>`,
      examples: [
        { code: sw`
let (stream, door) = AsyncStream.makeStream(of: String.self)
let reader = Task {
    var all: [String] = []
    for await line in stream { all.append(line) }
    return all
}
door.yield("fog")
door.yield("sun")
door.finish()
print(await reader.value)` }
      ]
    },
    {
      heading: 'The familiar tools',
      html: `
        <p><code>map</code>, <code>filter</code>, <code>prefix</code>, <code>first</code>, <code>contains</code> and <code>reduce</code> work here too. They wait for each value.</p>`,
      examples: [
        { code: sw`
let depths = AsyncStream { c in for d in [3, 12, 7, 30] { c.yield(d) }; c.finish() }
var deep: [String] = []
for await text in depths.filter({ $0 > 5 }).map({ "\($0) m" }) { deep.append(text) }
print(deep)` }
      ]
    },
    {
      heading: 'Too many arrivals',
      html: `
        <p>If nobody collects, the values pile up. The <code>bufferingPolicy</code> decides what is kept: everything, only the newest, or only the oldest. For a position on a chart, the newest is enough.</p>`,
      examples: [
        { code: sw`
let (positions, sender) = AsyncStream.makeStream(of: Int.self, bufferingPolicy: .bufferingNewest(1))
for p in 1...5 { sender.yield(p) }
sender.finish()
for await p in positions { print("only the newest:", p) }` }
      ]
    },
    {
      heading: 'Cleaning up',
      html: `
        <p>When the task is cancelled, or nobody holds the stream any more, <code>onTermination</code> is called. There you switch off the sensor.</p>`,
      examples: [
        { code: sw`
func watch() async {
    let sensor = AsyncStream<Int> { c in
        c.onTermination = { _ in print("sensor off") }
        c.yield(1); c.yield(2); c.yield(3)
    }
    for await value in sensor {
        print(value)
        if value == 2 { break }
    }
}
await watch()
print("home")` }
      ],
      tip: 'One stream has <b>one</b> reader. Two loops over the same stream would each get only a part. In iOS 26 and Swift 6.2, <code>Observations { … }</code> gives you a stream of the changes of an <code>@Observable</code> object.'
    }
  ],
  exercises: [
    {
      id: 'as-sum',
      title: 'Until it is full',
      instructions: `<p><code>load</code> adds up the weights from the stream until the limit is reached or passed. Then it stops and returns the sum.</p>`,
      starter: sw`
func load(_ weights: AsyncStream<Int>, limit: Int) async -> Int {
    var sum = 0
    return sum
}`,
      hint: 'for await w in weights { sum += w; if sum >= limit { break } }',
      solution: sw`
func load(_ weights: AsyncStream<Int>, limit: Int) async -> Int {
    var sum = 0
    for await w in weights {
        sum += w
        if sum >= limit { break }
    }
    return sum
}`,
      tests: sw`
func stream(_ list: [Int], end: Bool = true) -> AsyncStream<Int> { AsyncStream { c in for x in list { c.yield(x) }; if end { c.finish() } } }
test("everything fits") { expect(await load(stream([10, 20]), limit: 100), 30) }
test("it stops") { expect(await load(stream([40, 50, 30, 70], end: false), limit: 100), 120) }`
    },
    {
      id: 'as-count',
      title: 'A countdown',
      instructions: `<p><code>countdown(from: 3)</code> is a stream that gives 3, 2, 1, one per second, and then ends.</p>`,
      starter: sw`
func countdown(from n: Int) -> AsyncStream<Int> {
    AsyncStream { continuation in
        continuation.finish()
    }
}`,
      hint: 'Task { for i in stride(from: n, to: 0, by: -1) { continuation.yield(i); try? await Task.sleep(for: .seconds(1)) }; continuation.finish() }',
      solution: sw`
func countdown(from n: Int) -> AsyncStream<Int> {
    AsyncStream { continuation in
        Task {
            for i in stride(from: n, to: 0, by: -1) {
                continuation.yield(i)
                try? await Task.sleep(for: .seconds(1))
            }
            continuation.finish()
        }
    }
}`,
      tests: sw`
test("the numbers") { var all: [Int] = []; let time = await ContinuousClock().measure { for await n in countdown(from: 3) { all.append(n) } }; expect(all, [3, 2, 1]); expect(time.components.seconds >= 2, "One number per second.") }
test("nothing") { var n = 0; for await _ in countdown(from: 0) { n += 1 }; expect(n, 0) }`
    }
  ],
  quiz: [
    { q: 'What is different in <code>for await</code>?', options: ['It is faster', 'The next value may take a while, and the task is suspended until then', 'It runs backwards', 'It needs no sequence'], answer: 1, explain: 'Otherwise it looks like a normal loop.' },
    { q: 'What does <code>continuation.finish()</code> do?', options: ['It stops the program', 'The loop at the other end finishes', 'It deletes the values', 'It waits'], answer: 1, explain: 'Without it, the reader waits forever.' },
    { q: 'How many readers should one <code>AsyncStream</code> have?', options: ['One', 'Two', 'As many as you like', 'None'], answer: 0, explain: 'Several readers would share the values among them.' },
    { q: 'Only the newest position matters. What helps?', options: ['<code>finish()</code> after each value', '<code>.bufferingNewest(1)</code>', 'A larger buffer', 'A second stream'], answer: 1, explain: 'Old values are thrown away when nobody has collected them.' }
  ],
  project: {
    id: 'as-hub',
    title: 'Project: news for everybody',
    instructions: `<p>A stream has only one reader. Write an actor <code>Hub</code> that passes messages on to many:</p>
      <ul><li><code>subscribe() -&gt; AsyncStream&lt;String&gt;</code>: a new stream; it first gives the <b>last</b> message, if there was one</li><li><code>send(_ text: String)</code>: to all subscribers</li><li><code>close()</code>: ends all streams; a stream that is asked for afterwards ends at once</li><li><code>subscribers</code>: how many are listening. If a reader stops, it is taken off the list (with <code>onTermination</code>).</li></ul>`,
    starter: sw`
actor Hub {
}`,
    hint: 'private var doors: [Int: AsyncStream<String>.Continuation]. In onTermination: Task { await self?.remove(id) } with [weak self].',
    solution: sw`
actor Hub {
    private var doors: [Int: AsyncStream<String>.Continuation] = [:]
    private var lastID = 0
    private var latest: String?
    private var isClosed = false
    init() {}

    var subscribers: Int { doors.count }

    func subscribe() -> AsyncStream<String> {
        let (stream, door) = AsyncStream.makeStream(of: String.self)
        if let latest { door.yield(latest) }
        guard !isClosed else { door.finish(); return stream }
        lastID += 1
        let id = lastID
        doors[id] = door
        door.onTermination = { [weak self] _ in
            Task { await self?.remove(id) }
        }
        return stream
    }
    private func remove(_ id: Int) { doors[id] = nil }

    func send(_ text: String) {
        guard !isClosed else { return }
        latest = text
        for door in doors.values { door.yield(text) }
    }
    func close() {
        isClosed = true
        for door in doors.values { door.finish() }
        doors = [:]
    }
}`,
    tests: sw`
func collect(_ s: AsyncStream<String>) async -> [String] { var a: [String] = []; for await x in s { a.append(x) }; return a }
test("two readers") { let h = Hub(); let a = await h.subscribe(); await h.send("fog"); let b = await h.subscribe(); await h.send("sun"); expect(await h.subscribers, 2); await h.close(); expect(await collect(a), ["fog", "sun"]); expect(await collect(b), ["fog", "sun"]) }
test("a reader stops") { let h = Hub(); let a = await h.subscribe(); await h.send("x"); for await _ in a { break }; let t = Task { for await _ in a {} }; t.cancel(); await t.value; for _ in 1...5 { await Task.yield() }; expect(await h.subscribers, 0) }
test("after closing") { let h = Hub(); await h.close(); expect(await collect(await h.subscribe()), []) }`
  }
});
