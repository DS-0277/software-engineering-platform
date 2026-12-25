window.LESSONS.push({
  id: 'review',
  title: 'Review and Final Exam',
  summary: 'The whole language on one page, a test that finds your weak spots, and the way from here.',
  sections: [
    {
      heading: 'The whole course on one page',
      html: `
        <p>Seventeen chapters, but only a handful of ideas behind them. If you remember these, you can work out most details yourself.</p>
        <ul><li><b>The type says whether something can be missing.</b> <code>String</code> or <code>String?</code>, and the compiler checks it.</li><li><b>Values are the normal case.</b> Structs, enums and collections are copied; a class is a decision.</li><li><b>Make wrong states impossible.</b> An enum with values replaces three <code>Bool</code>s and two optionals.</li><li><b><code>switch</code> knows all cases.</b> When a new one comes, the compiler shows you every place.</li><li><b>Protocols say what something can do.</b> <code>some</code> when there is one type behind it, <code>any</code> when they are mixed.</li><li><b>Errors are values.</b> <code>throws</code> says it openly, <code>try</code> shows where.</li><li><b>ARC counts owners.</b> Two that hold each other never leave: one of them must be <code>weak</code>.</li><li><b>Shared and changeable needs an actor.</b> Everything that travels between tasks is <code>Sendable</code>. And after an <code>await</code>, check again.</li></ul>`
    },
    {
      heading: 'Which one was it?',
      html: `
        <ul><li><code>if let</code> or <code>guard let</code>? <code>guard</code>, when you cannot go on without the value.</li><li><code>map</code>, <code>flatMap</code> or <code>compactMap</code>? One for one; flatten; throw the <code>nil</code>s away.</li><li><code>try?</code>, <code>try!</code> or <code>do</code>/<code>catch</code>? <code>do</code>/<code>catch</code> when the reason matters, <code>try?</code> when it does not, <code>try!</code> almost never.</li><li><code>async let</code> or a task group? A fixed number that you know; or as many as there are.</li><li><code>Array</code>, <code>Set</code> or <code>Dictionary</code>? Order; "is it in there?"; find by a key.</li><li>Enum or protocol? Enum when <b>you</b> know all cases, protocol when others may add some.</li></ul>`
    },
    {
      heading: 'Where are your gaps?',
      html: `
        <p>Take the check below before the exam. It asks one question from each chapter and then tells you which chapters are worth another look. You can repeat it as often as you like: the questions change.</p>`
    },
    {
      heading: 'The final exam',
      html: `
        <p>The <a href="#/final">final exam</a> has 60 questions from all chapters. There is no time limit, and you may take it again. With 70 percent you have passed. With 90 you could teach it.</p>`
    },
    {
      heading: 'What comes after',
      html: `
        <ul><li><b>Build something of your own.</b> A small tool that you need yourself teaches more than the next course.</li><li><b>Read good Swift.</b> Apple's packages <code>swift-collections</code>, <code>swift-algorithms</code> and <code>swift-argument-parser</code> are open and very well written.</li><li><b>Follow the language.</b> On <code>swift.org</code> you read about each release, and Swift Evolution shows why things are the way they are.</li><li><b>Go on in one direction:</b> apps with the <a href="../frameworks-libraries-tools/index.html#/lesson/swiftuiviews">SwiftUI and Xcode chapter</a>, servers with Hummingbird or Vapor, or tools for the terminal.</li></ul>`,
      tip: 'Ask yourself after each project: what would I do differently today? If you find nothing, you have not learned anything new since then.'
    }
  ],
  exercises: [
    {
      id: 'rv-tour',
      title: 'Once through the language',
      instructions: `<p>A little of everything. <code>summary(_ lines: [String]) -&gt; String</code> gets lines such as <code>tea;2.50;hot</code>: name, price, kind.</p>
        <ul><li>Skip lines that do not have exactly three parts or no valid price.</li><li>Group by kind, in alphabetical order.</li><li>One line for each kind: <code>hot: tea, cocoa (avg 2.75)</code>. The names from the cheapest to the dearest, the average with two decimals.</li><li>If there is nothing at all: <code>nothing</code>.</li></ul>`,
      starter: sw`
import Foundation

func summary(_ lines: [String]) -> String {
    "nothing"
}
print(summary(["cocoa;3.00;hot", "tea;2.50;hot", "juice;4.00;cold", "oops", "x;y;z"]))`,
      hint: 'Dictionary(grouping: drinks, by: \\.kind).sorted { $0.key < $1.key }.map { … }',
      solution: sw`
import Foundation

struct Drink {
    let name: String, price: Double, kind: String
    init?(_ line: String) {
        let parts = line.split(separator: ";", omittingEmptySubsequences: false).map(String.init)
        guard parts.count == 3, let price = Double(parts[1]) else { return nil }
        (name, self.price, kind) = (parts[0], price, parts[2])
    }
}
func summary(_ lines: [String]) -> String {
    let groups = Dictionary(grouping: lines.compactMap(Drink.init), by: { $0.kind })
    if groups.isEmpty { return "nothing" }
    return groups.sorted { $0.key < $1.key }.map { kind, drinks in
        let names = drinks.sorted { $0.price < $1.price }.map(\.name).joined(separator: ", ")
        let average = drinks.reduce(0) { $0 + $1.price } / Double(drinks.count)
        return "\(kind): \(names) (avg \(String(format: "%.2f", average)))"
    }.joined(separator: "\n")
}
print(summary(["cocoa;3.00;hot", "tea;2.50;hot", "juice;4.00;cold", "oops", "x;y;z"]))`,
      tests: sw`
test("the example") { expect(summary(["cocoa;3.00;hot", "tea;2.50;hot", "juice;4.00;cold", "oops", "x;y;z"]), "cold: juice (avg 4.00)\nhot: tea, cocoa (avg 2.75)") }
test("nothing") { expect(summary([]), "nothing"); expect(summary(["a;b", "a;1;b;c"]), "nothing") }`
    },
    {
      id: 'rv-generic',
      title: 'And once more: protocols and generics',
      instructions: `<p>Write an extension for every <code>Sequence</code>: <code>counted() -&gt; [(element: Element, count: Int)]</code>. It counts how often each element appears. The most frequent comes first; if equal, the one that appeared first.</p>`,
      starter: sw`
`,
      hint: 'extension Sequence where Element: Hashable. Remember the order in an array and the numbers in a dictionary. sorted keeps the order of equal elements.',
      solution: sw`
extension Sequence where Element: Hashable {
    func counted() -> [(element: Element, count: Int)] {
        var order: [Element] = [], counts: [Element: Int] = [:]
        for element in self {
            if counts[element] == nil { order.append(element) }
            counts[element, default: 0] += 1
        }
        return order.map { ($0, counts[$0]!) }.sorted { $0.count > $1.count }
    }
}`,
      tests: sw`
test("letters") { let r = "harbour".counted(); expect(r.map(\.element), ["r", "h", "a", "b", "o", "u"]); expect(r[0].count, 2) }
test("numbers and nothing") { expect([3, 1, 3, 1, 1].counted().map(\.count), [3, 2]); expect([Int]().counted().count, 0) }`
    }
  ],
  quiz: [
    { q: 'Several parts of a program change the same thing at the same time. What do you reach for?', options: ['A global variable', 'An actor', 'A struct', '<code>unowned</code>'], answer: 1, explain: 'The compiler makes sure that nobody goes past it.' },
    { q: 'Three <code>Bool</code>s describe one state. What is better?', options: ['Three optionals', 'An enum', 'A tuple', 'A class'], answer: 1, explain: 'Then only real states can exist.' },
    { q: 'Where do you check data from outside?', options: ['Everywhere it is used', 'At the border, where it comes in', 'Nowhere', 'In the tests'], answer: 1, explain: 'Behind it, the types tell the truth.' },
    { q: 'What is the first choice for a new data type?', options: ['A struct', 'A class', 'An actor', 'A protocol'], answer: 0, explain: 'Change it when you have a reason.' }
  ],
  project: {
    id: 'rv-harbour',
    title: 'Project: one last harbour',
    instructions: `<p>Everything together, in one small program. <code>actor Harbour</code>:</p>
      <ul><li><code>init(berths: Int)</code>, <code>arrive(_ ship: Ship) throws(HarbourError)</code>: <code>full</code> or <code>alreadyHere(name)</code></li><li><code>Ship</code> is a struct with <code>name</code> and <code>cargo: Cargo</code>; <code>Cargo</code> is an enum: <code>people(Int)</code>, <code>crates(Int, kg: Int)</code>, <code>empty</code></li><li><code>depart(_ name: String) -&gt; Ship?</code></li><li><code>weight</code>: all cargo in kg; a person counts 80</li><li><code>report() -&gt; String</code>: one line for each ship, sorted by name: <code>Heron: 12 people</code>, <code>Tern: 3 crates of 20 kg</code>, <code>Gull: empty</code>. Without ships: <code>The harbour sleeps.</code></li><li><code>func loadAll(_ harbour: Harbour, _ ships: [Ship]) async -&gt; [String]</code>: lets <b>all</b> arrive at the same time in a task group and returns the names of those who found no place, sorted</li></ul>`,
    starter: sw`
enum HarbourError: Error, Equatable { case full, alreadyHere(String) }`,
    hint: 'In the group: do { try await harbour.arrive(ship); return nil } catch { return ship.name }, with of: String?.self',
    solution: sw`
enum HarbourError: Error, Equatable { case full, alreadyHere(String) }

enum Cargo: Equatable, Sendable {
    case people(Int), crates(Int, kg: Int), empty

    var weight: Int {
        switch self {
        case .people(let n): n * 80
        case .crates(let n, let kg): n * kg
        case .empty: 0
        }
    }
    var text: String {
        switch self {
        case .people(let n): "\(n) people"
        case .crates(let n, let kg): "\(n) crates of \(kg) kg"
        case .empty: "empty"
        }
    }
}
struct Ship: Equatable, Sendable {
    let name: String
    let cargo: Cargo
}
actor Harbour {
    private let berths: Int
    private var ships: [String: Ship] = [:]
    init(berths: Int) { self.berths = berths }

    func arrive(_ ship: Ship) throws(HarbourError) {
        if ships[ship.name] != nil { throw .alreadyHere(ship.name) }
        guard ships.count < berths else { throw .full }
        ships[ship.name] = ship
    }
    func depart(_ name: String) -> Ship? { ships.removeValue(forKey: name) }

    var weight: Int { ships.values.reduce(0) { $0 + $1.cargo.weight } }

    func report() -> String {
        if ships.isEmpty { return "The harbour sleeps." }
        return ships.values.sorted { $0.name < $1.name }.map { "\($0.name): \($0.cargo.text)" }.joined(separator: "\n")
    }
}
func loadAll(_ harbour: Harbour, _ ships: [Ship]) async -> [String] {
    await withTaskGroup(of: String?.self) { group in
        for ship in ships {
            group.addTask {
                do { try await harbour.arrive(ship); return nil } catch { return ship.name }
            }
        }
        var left: [String] = []
        for await name in group { if let name { left.append(name) } }
        return left.sorted()
    }
}`,
    tests: sw`
func ship(_ n: String, _ c: Cargo = .empty) -> Ship { Ship(name: n, cargo: c) }
test("a day") { let h = Harbour(berths: 3); expect(await h.report(), "The harbour sleeps."); try await h.arrive(ship("Tern", .crates(3, kg: 20))); try await h.arrive(ship("Heron", .people(12))); try await h.arrive(ship("Gull")); expect(await h.report(), "Gull: empty\nHeron: 12 people\nTern: 3 crates of 20 kg"); expect(await h.weight, 1020) }
test("errors") { let h = Harbour(berths: 1); try await h.arrive(ship("A")); await expectError(HarbourError.alreadyHere("A")) { try await h.arrive(ship("A")) }; await expectError(HarbourError.full) { try await h.arrive(ship("B")) }; let gone = await h.depart("A"); expect(gone, ship("A")); let none = await h.depart("A"); expect(none == nil, "A has already left.") }
test("all at once") { let h = Harbour(berths: 4); let left = await loadAll(h, (1...6).map { ship("S\($0)") }); expect(left.count, 2); expect(await h.report().split(separator: "\n").count, 4); expect(await loadAll(Harbour(berths: 1), []), []) }`
  }
});
