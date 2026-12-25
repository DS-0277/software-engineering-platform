window.LESSONS.push({
  id: 'tasks-cancellation',
  title: 'Tasks and Cancellation',
  summary: 'Starting work from ordinary code, and stopping it politely.',
  sections: [
    {
      heading: 'Task: a way into async',
      html: `
        <p>From a normal function, such as a button's action, you cannot <code>await</code>. <code>Task { }</code> starts a new job there, and you go on at once. With <code>.value</code>, you can wait for its result later.</p>
        <p><code>Task { }</code> is <b>unstructured</b>: nobody waits for it, and nobody cancels it for you. Use <code>async let</code> or a group whenever it is possible.</p>`,
      examples: [
        { code: sw`
func onTap() {
    Task { print("loading...") }
    print("the button is free again")
}
onTap()
let job = Task { () -> Int in
    try? await Task.sleep(for: .seconds(1))
    return 42
}
print("waiting")
print(await job.value)` }
      ]
    },
    {
      heading: 'Cancelling is a request',
      html: `
        <p><code>cancel()</code> does not kill anything. It raises a flag. The job has to look at it. <code>Task.sleep</code> and most functions that wait do so and throw a <code>CancellationError</code>.</p>`,
      examples: [
        { code: sw`
let job = Task {
    do {
        for n in 1...5 {
            print("crate \(n)")
            try await Task.sleep(for: .seconds(1))
        }
        print("all loaded")
    } catch { print("stopped:", type(of: error)) }
}
try? await Task.sleep(for: .milliseconds(2500))
job.cancel()
await job.value` }
      ]
    },
    {
      heading: 'Looking yourself',
      html: `
        <p>A long calculation without any <code>await</code> does not notice anything. Check now and then: <code>try Task.checkCancellation()</code> throws, <code>Task.isCancelled</code> just answers.</p>`,
      examples: [
        { code: sw`
func count(to limit: Int) async throws -> Int {
    var n = 0
    while n < limit {
        if n % 100 == 0 { try Task.checkCancellation(); await Task.yield() }
        n += 1
    }
    return n
}
let job = Task { try await count(to: 1_000_000) }
await Task.yield()
job.cancel()
print((try? await job.value) ?? "gave up")` }
      ]
    },
    {
      heading: 'Cleaning up at once',
      html: `
        <p><code>withTaskCancellationHandler</code> calls a closure at the very moment of the cancellation, for example to close a connection.</p>`,
      examples: [
        { code: sw`
let job = Task {
    await withTaskCancellationHandler {
        try? await Task.sleep(for: .seconds(100))
        print("work ends")
    } onCancel: {
        print("connection closed")
    }
}
await Task.yield()
job.cancel()
await job.value` }
      ]
    },
    {
      heading: 'A time limit',
      html: `
        <p>A race between the job and a sleep: whoever is first wins, the other one is cancelled.</p>`,
      examples: [
        { code: sw`
struct TooLate: Error {}
func within<T: Sendable>(_ limit: Duration, _ work: @escaping @Sendable () async throws -> T) async throws -> T {
    try await withThrowingTaskGroup(of: T.self) { group in
        group.addTask { try await work() }
        group.addTask { try await Task.sleep(for: limit); throw TooLate() }
        defer { group.cancelAll() }
        return try await group.next()!
    }
}
do { print(try await within(.seconds(2)) { () -> String in try await Task.sleep(for: .seconds(9)); return "chart" }) }
catch { print("error:", error) }` }
      ]
    },
    {
      heading: 'New in Swift 6.4: a shield',
      html: `
        <p>Some work must be finished even after a cancellation, for example putting the money back. <code>withTaskCancellationShield</code> hides the flag for that block.</p>
        <p>Before 6.4, people started a new <code>Task { }</code> for that and waited for its <code>value</code>.</p>`,
      examples: [
        { caption: 'Swift 6.4, not in this page:', noRun: true, code: sw`
func closeCashBox() async {
    await withTaskCancellationShield {
        await box.save()              // is not disturbed by cancel()
    }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'tc-stop',
      title: 'A polite worker',
      instructions: `<p><code>work</code> should stop when the task is cancelled, and return how many steps it has done. Add one line in the loop.</p>`,
      starter: sw`
func work(_ steps: Int) async -> Int {
    var done = 0
    for _ in 0..<steps {
        await Task.yield()
        done += 1
    }
    return done
}`,
      hint: 'if Task.isCancelled { break }',
      solution: sw`
func work(_ steps: Int) async -> Int {
    var done = 0
    for _ in 0..<steps {
        if Task.isCancelled { break }
        await Task.yield()
        done += 1
    }
    return done
}`,
      tests: sw`
test("finishes") { expect(await work(5), 5) }
test("stops") { let t = Task { await work(100_000) }; for _ in 1...3 { await Task.yield() }; t.cancel(); let n = await t.value; expect(n < 1000, "It went on for \(n) steps.") }`
    },
    {
      id: 'tc-last',
      title: 'Only the last search',
      instructions: `<p>While somebody types, each letter starts a search. Only the last one counts. Complete <code>search</code>: cancel the old task, then start a new one that waits half a second and then adds the word to <code>done</code>.</p>`,
      starter: sw`
@MainActor final class SearchBox {
    var done: [String] = []
    private var job: Task<Void, Never>?

    func search(_ word: String) {
    }
    func finish() async { await job?.value }
}`,
      hint: 'job?.cancel(); job = Task { try? await Task.sleep(for: .milliseconds(500)); guard !Task.isCancelled else { return }; done.append(word) }',
      solution: sw`
@MainActor final class SearchBox {
    var done: [String] = []
    private var job: Task<Void, Never>?

    func search(_ word: String) {
        job?.cancel()
        job = Task {
            try? await Task.sleep(for: .milliseconds(500))
            guard !Task.isCancelled else { return }
            done.append(word)
        }
    }
    func finish() async { await job?.value }
}`,
      tests: sw`
test("only the last") { let b = SearchBox(); b.search("H"); b.search("He"); b.search("Her"); await b.finish(); try? await Task.sleep(for: .seconds(2)); expect(b.done, ["Her"]) }
test("with a pause") { let b = SearchBox(); b.search("a"); await b.finish(); b.search("b"); await b.finish(); expect(b.done, ["a", "b"]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>job.cancel()</code> do?', options: ['It kills the job', 'It sets a flag that the job has to look at', 'It waits for the job', 'It throws an error in the caller'], answer: 1, explain: 'Cancellation is cooperative.' },
    { q: 'What is the difference between <code>Task { }</code> and <code>async let</code>?', options: ['None', 'Nobody waits for a <code>Task</code> or cancels it automatically', '<code>Task</code> is slower', '<code>async let</code> cannot return anything'], answer: 1, explain: 'Structured first, <code>Task</code> when you come from ordinary code.' },
    { q: 'How does a long loop notice a cancellation?', options: ['By itself', 'By checking <code>Task.isCancelled</code> or <code>Task.checkCancellation()</code>', 'With <code>try?</code>', 'Not at all'], answer: 1, explain: 'Functions such as <code>Task.sleep</code> do that for you.' },
    { q: 'What does a cancellation shield do (Swift 6.4)?', options: ['It prevents tasks', 'Work inside it does not see the cancellation', 'It makes tasks faster', 'It catches errors'], answer: 1, explain: 'Good for cleaning up that has to be finished.' }
  ],
  project: {
    id: 'tc-loader',
    title: 'Project: a loader that can be stopped',
    instructions: `<p>Write a class <code>Loader</code> on the main actor with <code>state</code>: an enum <code>idle</code>, <code>loading</code>, <code>done(String)</code>, <code>failed</code>, <code>stopped</code>.</p>
      <ul><li><code>start(_ work: @escaping @Sendable () async throws -&gt; String)</code>: does nothing while loading; otherwise sets <code>loading</code> and runs the work in a task</li><li><code>stop()</code>: only while loading; cancels the task, and in the end the state is <code>stopped</code></li><li>a <code>CancellationError</code>, or a cancelled task, gives <code>stopped</code>; every other error <code>failed</code></li><li><code>finish()</code>: waits for the running task</li></ul>`,
    starter: sw`
@MainActor final class Loader {
    enum State: Equatable { case idle, loading, done(String), failed, stopped }
    private(set) var state = State.idle
    init() {}
}`,
    hint: 'job = Task { do { let text = try await work(); state = Task.isCancelled ? .stopped : .done(text) } catch { state = Task.isCancelled || error is CancellationError ? .stopped : .failed } }',
    solution: sw`
@MainActor final class Loader {
    enum State: Equatable { case idle, loading, done(String), failed, stopped }
    private(set) var state = State.idle
    private var job: Task<Void, Never>?
    init() {}

    func start(_ work: @escaping @Sendable () async throws -> String) {
        guard state != .loading else { return }
        state = .loading
        job = Task {
            do {
                let text = try await work()
                state = Task.isCancelled ? .stopped : .done(text)
            } catch {
                state = Task.isCancelled || error is CancellationError ? .stopped : .failed
            }
        }
    }
    func stop() {
        guard state == .loading else { return }
        job?.cancel()
    }
    func finish() async { await job?.value }
}`,
    tests: sw`
struct Oops: Error {}
test("done") { let l = Loader(); l.start { try await Task.sleep(for: .seconds(1)); return "chart" }; expect(l.state, .loading); l.start { "other" }; await l.finish(); expect(l.state, .done("chart")) }
test("failed") { let l = Loader(); l.start { throw Oops() }; await l.finish(); expect(l.state, .failed) }
test("stopped") { let l = Loader(); l.stop(); expect(l.state, .idle); l.start { try await Task.sleep(for: .seconds(50)); return "x" }; await Task.yield(); l.stop(); await l.finish(); expect(l.state, .stopped) }
test("ignoring the flag") { let l = Loader(); l.start { try? await Task.sleep(for: .seconds(5)); return "late" }; await Task.yield(); l.stop(); await l.finish(); expect(l.state, .stopped) }`
  }
});
