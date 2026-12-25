window.LESSONS.push({
  id: 'main-actor',
  title: 'The Main Actor and Isolation',
  summary: 'Who runs where, and how you decide it.',
  sections: [
    {
      heading: 'The one that draws the screen',
      html: `
        <p>There is one special actor: the <b>main actor</b>. It is the main thread of the app, which draws and reacts to taps. Everything that has to do with the screen belongs there. You mark it with <code>@MainActor</code>.</p>
        <p>The code at the top level of <code>main.swift</code> also runs on the main actor. That is why no <code>await</code> was needed.</p>`,
      examples: [
        { code: sw`
@MainActor final class ScreenModel {
    var title = "loading..."
    func show(_ text: String) { title = text; print("screen:", title) }
}
let model = ScreenModel()
model.show("Welcome")` }
      ]
    },
    {
      heading: 'Isolation: every function has a home',
      html: `
        <p>Each piece of code is in one of three places. The compiler knows which, and asks for <code>await</code> when you go over a border.</p>
        <ul><li>on an <b>actor</b>, for example the main actor</li><li>on an actor <b>object</b> of your own</li><li><b>nonisolated</b>: at home nowhere, may be used everywhere</li></ul>`,
      examples: [
        { expectError: true, code: sw`
@MainActor final class ScreenModel { var title = "" }

nonisolated func update(_ model: ScreenModel) {
    model.title = "new"                 // not our house
}
update(ScreenModel())` }
      ]
    },
    {
      heading: 'Where does an async function run?',
      html: `
        <p>A <code>nonisolated</code> async function used to jump to a background thread. In the newer rules (Swift 6.2 with *approachable concurrency*), it stays with the <b>caller</b>. If it should really work elsewhere, you say so: <code>@concurrent</code>.</p>`,
      examples: [
        { code: sw`
nonisolated(nonsending) func small() async -> Int { 1 }       // stays where it is called
@concurrent func heavy(_ n: Int) async -> Int {               // always in the background
    (1...n).reduce(0) { ($0 + $1) % 1_000 }
}
print(await small(), await heavy(5_000))` }
      ]
    },
    {
      heading: 'One project, one default',
      html: `
        <p>Apps are mostly screens. New app projects in Xcode therefore use the main actor as the <b>default</b>: everything without a mark belongs to it, and only heavy work gets <code>@concurrent</code>. For a library or a server, nonisolated stays the default. In a package, the setting looks like this:</p>`,
      examples: [
        { caption: 'Package.swift', noRun: true, lang: 'text', code: sw`
.target(
    name: "App",
    swiftSettings: [
        .defaultIsolation(MainActor.self),
        .enableUpcomingFeature("NonisolatedNonsendingByDefault")
    ]
)` }
      ]
    },
    {
      heading: 'A visit to the main actor',
      html: `
        <p>From somewhere else, call a <code>@MainActor</code> function with <code>await</code>, or do several things at once with <code>MainActor.run</code>.</p>`,
      examples: [
        { code: sw`
@MainActor final class Log {
    var lines: [String] = []
    func note(_ text: String) { lines.append(text) }
}
@concurrent func work(_ log: Log) async {
    let result = 6 * 7                         // in the background
    await log.note("result \(result)")         // on the main actor
}
let log = Log()
await work(log)
print(log.lines)` }
      ],
      tip: 'Start on the main actor, and leave it only when a measurement shows that something takes too long. Most apps need far fewer background jobs than people think.'
    }
  ],
  exercises: [
    {
      id: 'ma-mark',
      title: 'On the main actor',
      instructions: `<p>The compiler refuses, because <code>Board</code> belongs to nobody but is changed from everywhere. Put <code>Board</code> on the main actor, and call it correctly in <code>load</code>.</p>`,
      starter: sw`
final class Board {
    var lines: [String] = []
    func add(_ line: String) { lines.append(line) }
}
@concurrent func load(into board: Board) async {
    let text = "Heron 08:15"
    board.add(text)
}`,
      hint: '@MainActor final class Board, and await board.add(text)',
      solution: sw`
@MainActor final class Board {
    var lines: [String] = []
    func add(_ line: String) { lines.append(line) }
}
@concurrent func load(into board: Board) async {
    let text = "Heron 08:15"
    await board.add(text)
}`,
      tests: sw`
test("the line arrives") { let b = Board(); await load(into: b); expect(b.lines, ["Heron 08:15"]) }
test("marked") { uses("@MainActor", "Mark the class.") }`
    },
    {
      id: 'ma-free',
      title: 'No need for a home',
      instructions: `<p><code>Price</code> sits on the main actor, although <code>format</code> touches nothing there. Mark the method, so that <code>text</code> compiles without <code>await</code>.</p>`,
      starter: sw`
@MainActor final class Price {
    var last = ""
    static func format(_ kr: Int) -> String { "\(kr) kr" }
}
nonisolated func text(_ kr: Int) -> String {
    "Price: \(Price.format(kr))"
}`,
      hint: 'nonisolated static func format',
      solution: sw`
@MainActor final class Price {
    var last = ""
    nonisolated static func format(_ kr: Int) -> String { "\(kr) kr" }
}
nonisolated func text(_ kr: Int) -> String {
    "Price: \(Price.format(kr))"
}`,
      tests: sw`
test("the text") { expect(text(60), "Price: 60 kr") }`
    }
  ],
  quiz: [
    { q: 'What belongs on the main actor?', options: ['Long calculations', 'Everything that has to do with the screen', 'Nothing', 'Only <code>main.swift</code>'], answer: 1, explain: 'It must always be free to draw and react.' },
    { q: 'What does <code>@concurrent</code> do?', options: ['It starts two copies', 'The function always runs in the background, not on the caller\'s actor', 'It makes the function throw', 'It protects data'], answer: 1, explain: 'For heavy work that would hold up the screen.' },
    { q: 'A <code>nonisolated</code> function wants to change something on the main actor. How?', options: ['Directly', 'With an <code>await</code> call of a main actor function', 'With <code>inout</code>', 'It is never possible'], answer: 1, explain: 'For that, it has to be async.' },
    { q: 'What is the default isolation of a new app project in Xcode today?', options: ['The main actor', 'An own actor for each file', 'nonisolated', 'The background'], answer: 0, explain: 'For packages and libraries, it is still nonisolated.' }
  ],
  project: {
    id: 'ma-model',
    title: 'Project: a model for a screen',
    instructions: `<p>Write a class <code>TripModel</code> on the main actor. It shows what a view would show:</p>
      <ul><li><code>lines: [String]</code>, <code>isLoading</code>, <code>message: String?</code></li><li><code>init(load: @escaping @Sendable (String) async throws -&gt; [Int])</code>: the source, for example a network</li><li><code>show(_ port: String) async</code>: sets <code>isLoading</code>, loads the times, and calls <code>format</code> for each of them. Without times, the <code>message</code> is <code>no ferries</code>, after an error <code>please try again</code>, and <code>lines</code> is empty then. At the end <code>isLoading</code> is <code>false</code> in every case.</li><li><code>nonisolated static func format(_ minutes: Int) -&gt; String</code>: <code>485</code> becomes <code>8:05</code></li></ul>`,
    starter: sw`
@MainActor final class TripModel {
    private(set) var lines: [String] = []
}`,
    hint: 'isLoading = true; defer { isLoading = false }. Set message = nil at the start.',
    solution: sw`
@MainActor final class TripModel {
    private(set) var lines: [String] = []
    private(set) var isLoading = false
    private(set) var message: String?
    private let load: @Sendable (String) async throws -> [Int]

    init(load: @escaping @Sendable (String) async throws -> [Int]) { self.load = load }

    func show(_ port: String) async {
        isLoading = true
        defer { isLoading = false }
        message = nil
        do {
            let times = try await load(port)
            lines = times.map(Self.format)
            if times.isEmpty { message = "no ferries" }
        } catch {
            lines = []
            message = "please try again"
        }
    }
    nonisolated static func format(_ minutes: Int) -> String {
        "\(minutes / 60):\(minutes % 60 < 10 ? "0" : "")\(minutes % 60)"
    }
}`,
    tests: sw`
struct Offline: Error {}
let model = TripModel { port in try await Task.sleep(for: .seconds(1)); if port == "x" { throw Offline() }; return port == "Oslo" ? [485, 1290] : [] }
test("times") { await model.show("Oslo"); expect(model.lines, ["8:05", "21:30"]); expect(model.message == nil, "There is nothing to say."); expect(model.isLoading, false) }
test("while loading") { let t = Task { await model.show("Oslo") }; await Task.yield(); expect(model.isLoading, true); await t.value; expect(model.isLoading, false) }
test("nothing and errors") { await model.show("Voss"); expect(model.lines, []); expect(model.message, "no ferries"); await model.show("x"); expect(model.message, "please try again") }
test("format") { expect(TripModel.format(0), "0:00") }`
  }
});
