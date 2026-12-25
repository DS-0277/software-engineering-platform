window.LESSONS.push({
  id: 'interview',
  title: 'Swift Interview Questions',
  summary: 'What is asked at each level, how a good answer sounds, and three tasks as they are given in interviews.',
  sections: [
    {
      heading: 'What they want to know',
      html: `
        <p>Nobody asks you for the list of all keywords. The interviewer wants to find out three things. Do you <b>use</b> the language, or do you only write Java with other signs? Do you know <b>why</b> a feature exists? And do you know where it <b>hurts</b>?</p>
        <p>General topics such as sorting, trees or designing large systems are asked as well, but not here. Neither is SwiftUI. This chapter is about the language only.</p>`
    },
    {
      heading: 'A good answer has four parts',
      html: `
        <p>Take the question "What is the difference between a struct and a class?"</p>
        <ul><li><b>The point:</b> a struct is a value and is copied, a class is one shared object.</li><li><b>What for:</b> structs for data, classes when several parts must see the same thing.</li><li><b>The limit:</b> a struct that holds a class still shares it. Large structs cost something when they are copied; arrays avoid that with copy-on-write.</li><li><b>From experience:</b> "We had a settings class that everybody changed. As a struct, the bugs were gone."</li></ul>
        <p>The third part is what separates a learned answer from an experienced one.</p>`
    },
    {
      heading: 'Typical questions',
      html: `
        <p><b>At the beginning:</b> <code>let</code> or <code>var</code>? What is an optional, and how do you open it? <code>if let</code> or <code>guard let</code>? What does <code>weak</code> do? What is a closure? What is <code>Codable</code>?</p>
        <p><b>With some experience:</b> What is a retain cycle, and how do you find one? <code>weak</code> or <code>unowned</code>? What does <code>@escaping</code> mean? <code>some</code> or <code>any</code>? When does an array copy? What happens at an <code>await</code>? How do <code>Task</code> and <code>async let</code> differ?</p>
        <p><b>For seniors:</b> What does an actor guarantee, and what not (reentrancy)? What is <code>Sendable</code>, and how did you bring a project to Swift 6? Static or dynamic dispatch, and why does a method in a protocol extension surprise you? What are generics specialised for? When is <code>~Copyable</code> worth it?</p>
        <p>You will find short answers to all of them in the map below.</p>`,
      tip: 'If you do not know something, say what you do know and how you would find out. "I would write a small test and look" is a good answer. A guess that sounds certain is not.'
    },
    {
      heading: 'When you have to write code',
      html: `
        <p>First repeat the task in your own words and ask about the borders: empty input, <code>nil</code>, duplicates, several calls at the same time. Then write the simplest thing that works, and say what you would improve. Finally go through an example by hand.</p>
        <p>The interviewer looks for idiomatic Swift. Here is the same function twice:</p>
        <p>The second one is shorter, and it is also <b>more honest</b>: for an empty list there is no longest word.</p>`,
      examples: [
        { code: sw`
// Another language, translated
func longest1(_ words: [String]) -> String {
    var result: String = ""
    for i in 0..<words.count {
        if words[i].count > result.count {
            result = words[i]
        }
    }
    return result
}
// Swift
func longest2(_ words: [String]) -> String? {
    words.max { $0.count < $1.count }
}
print(longest1(["tea", "coffee"]), longest2(["tea", "coffee"]) ?? "none", longest2([]) == nil)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'iq-first',
      title: 'Task 1: the first letter that does not repeat',
      instructions: `<p>"Find the first character that appears only once." Write <code>firstUnique(_ text: String) -&gt; Character?</code>. Go through the text at most twice.</p>`,
      starter: sw`
func firstUnique(_ text: String) -> Character? {
    nil
}`,
      hint: 'Count with a dictionary: counts[c, default: 0] += 1. Then text.first { counts[$0] == 1 }',
      solution: sw`
func firstUnique(_ text: String) -> Character? {
    var counts: [Character: Int] = [:]
    for c in text { counts[c, default: 0] += 1 }
    return text.first { counts[$0] == 1 }
}`,
      tests: sw`
test("found") { expect(firstUnique("harbour hat"), "b"); expect(firstUnique("aabbc"), "c"); expect(firstUnique("👋🏽a👋🏽"), "a") }
test("nothing") { expect(firstUnique("aabb") == nil, "Every letter repeats."); expect(firstUnique("") == nil, "The text is empty.") }`
    },
    {
      id: 'iq-debounce',
      title: 'Task 2: only the last one counts',
      instructions: `<p>A search field calls <code>search</code> for every letter. "Only ask the server when nobody has typed for 300 milliseconds." Write <code>actor Debouncer</code> with <code>init(_ pause: Duration)</code> and <code>call(_ work: @escaping @Sendable () async -&gt; Void)</code>. A new call replaces the one that is still waiting.</p>`,
      starter: sw`
actor Debouncer {
}`,
      hint: 'private var waiting: Task<Void, Never>?. In call: cancel the old one, start a new Task that sleeps with try and then works.',
      solution: sw`
actor Debouncer {
    private let pause: Duration
    private var waiting: Task<Void, Never>?
    init(_ pause: Duration) { self.pause = pause }

    func call(_ work: @escaping @Sendable () async -> Void) {
        waiting?.cancel()
        waiting = Task { [pause] in
            do { try await Task.sleep(for: pause) } catch { return }
            await work()
        }
    }
}`,
      tests: sw`
actor Log { var all: [String] = []; func add(_ s: String) { all.append(s) } }
test("only the last one") { let d = Debouncer(.milliseconds(300)), l = Log(); for w in ["h", "he", "her"] { await d.call { await l.add(w) }; try await Task.sleep(for: .milliseconds(100)) }; try await Task.sleep(for: .milliseconds(500)); expect(await l.all, ["her"]) }
test("two searches") { let d = Debouncer(.milliseconds(300)), l = Log(); await d.call { await l.add("a") }; try await Task.sleep(for: .milliseconds(400)); await d.call { await l.add("b") }; try await Task.sleep(for: .milliseconds(400)); expect(await l.all, ["a", "b"]) }`
    }
  ],
  quiz: [
    { q: '"Actors protect from all problems with concurrency." Right?', options: ['Yes', 'No: they prevent data races, but at an <code>await</code> the state may change', 'No, they are only for the interface', 'Only in Swift 5'], answer: 1, explain: 'This is called reentrancy, and it is a favourite question.' },
    { q: 'What is the best answer when you do not know something?', options: ['Say something that sounds good', 'Say what you know and how you would find out the rest', 'Change the subject', 'Say nothing'], answer: 1, explain: 'They want to see how you work.' },
    { q: 'Why is <code>func longest(…) -&gt; String?</code> better than <code>-&gt; String</code> with <code>""</code>?', options: ['It is shorter', 'It says openly that there may be no answer', 'It is faster', '<code>String</code> cannot be empty'], answer: 1, explain: 'The type tells the caller what to think of.' },
    { q: '"Weak or unowned?" What is a good short answer?', options: ['Always <code>unowned</code>, it is faster', '<code>weak</code> if the other one may disappear first; <code>unowned</code> only if it certainly lives at least as long', 'They are the same', 'Neither: ARC does it'], answer: 1, explain: 'A wrong <code>unowned</code> crashes, a <code>weak</code> becomes <code>nil</code>.' }
  ],
  project: {
    id: 'iq-cache',
    title: 'Project: the cache, a classic',
    instructions: `<p>"Write a cache for loaded pictures." Ask yourself first what could go wrong. Write <code>actor Cache&lt;Key: Hashable &amp; Sendable, Value: Sendable&gt;</code>:</p>
      <ul><li><code>init(limit: Int, load: @escaping @Sendable (Key) async throws -&gt; Value)</code></li><li><code>value(for key: Key) async throws -&gt; Value</code>: from the cache or loaded</li><li>two requests for the same key <b>at the same time</b> load only once</li><li>if loading fails, nothing is remembered: the next request tries again</li><li>at most <code>limit</code> values. When it is full, the one that was <b>not used for the longest time</b> goes.</li><li><code>keys</code>: what is stored, the least recently used first</li></ul>`,
    starter: sw`
`,
    hint: 'Two stores: finished values with an order, and running tasks: private var running: [Key: Task<Value, any Error>]. After the await, take the task out in every case (defer).',
    solution: sw`
actor Cache<Key: Hashable & Sendable, Value: Sendable> {
    private let limit: Int
    private let load: @Sendable (Key) async throws -> Value
    private var values: [Key: Value] = [:]
    private(set) var keys: [Key] = []                 // least recently used first
    private var running: [Key: Task<Value, any Error>] = [:]

    init(limit: Int, load: @escaping @Sendable (Key) async throws -> Value) {
        self.limit = limit
        self.load = load
    }

    func value(for key: Key) async throws -> Value {
        if let value = values[key] {
            touch(key)
            return value
        }
        if let task = running[key] { return try await task.value }

        let task = Task { [load] in try await load(key) }
        running[key] = task
        defer { running[key] = nil }
        let value = try await task.value
        values[key] = value
        touch(key)
        if keys.count > limit { values[keys.removeFirst()] = nil }
        return value
    }
    private func touch(_ key: Key) {
        keys.removeAll { $0 == key }
        keys.append(key)
    }
}`,
    tests: sw`
struct Broken: Error {}
actor Server { var asked: [String] = []; var isDown = false; func set(_ d: Bool) { isDown = d }; func get(_ k: String) async throws -> Int { asked.append(k); try await Task.sleep(for: .milliseconds(20)); if isDown { throw Broken() }; return k.count } }
func make(_ s: Server, _ n: Int = 2) -> Cache<String, Int> { Cache(limit: n) { try await s.get($0) } }
test("loads once") { let s = Server(), c = make(s); expect(try await c.value(for: "abc"), 3); expect(try await c.value(for: "abc"), 3); expect(await s.asked, ["abc"]) }
test("at the same time") { let s = Server(), c = make(s); await withTaskGroup(of: Void.self) { g in for _ in 0..<10 { g.addTask { _ = try? await c.value(for: "ab") } } }; expect(await s.asked, ["ab"]) }
test("a failure is not kept") { let s = Server(), c = make(s); await s.set(true); await expectError { _ = try await c.value(for: "a") }; await s.set(false); expect(try await c.value(for: "a"), 1); expect(await s.asked.count, 2) }
test("the oldest goes") { let s = Server(), c = make(s); for k in ["a", "b", "a", "c"] { _ = try await c.value(for: k) }; expect(await c.keys, ["a", "c"]); _ = try await c.value(for: "b"); expect(await c.keys, ["c", "b"]); expect(await s.asked, ["a", "b", "c", "b"]) }`
  }
});
