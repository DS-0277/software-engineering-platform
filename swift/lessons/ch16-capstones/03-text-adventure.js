window.LESSONS.push({
  id: 'cap-adventure',
  title: 'Text Adventure',
  summary: 'A small world made of words. Dictionaries, pattern matching and a game loop at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The lighthouse is dark, and you have to light the lamp. You walk from place to place, pick things up and use them. All input is words, and all output too.</p>`,
      examples: [
        { caption: 'A few lines of the game', noRun: true, lang: 'text', code: sw`
> look
You are on the quay. Here: rope. Ways: north
> take rope
Taken: rope
> go north
You are at the lighthouse door. Ways: north, south
> go north
The door is locked.` }
      ]
    },
    {
      heading: 'A world is data',
      html: `
        <p>The places are not written into the code with <code>if</code>. They are <b>values</b> in a dictionary. For a new place you change data, not logic.</p>
        <p><code>allCases</code> gives the ways a fixed order. A dictionary has none.</p>`,
      examples: [
        { code: sw`
enum Direction: String, CaseIterable { case north, east, south, west }
struct Place {
    let text: String
    var things: Set<String> = []
    var ways: [Direction: String] = [:]
}
let world = [
    "quay": Place(text: "on the quay", things: ["rope"], ways: [.north: "door"]),
    "door": Place(text: "at the lighthouse door", ways: [.south: "quay"]),
]
let here = world["quay"]!
print("You are \(here.text). Ways: \(Direction.allCases.filter { here.ways[$0] != nil }.map(\.rawValue).joined(separator: ", "))")` }
      ]
    },
    {
      heading: 'Understanding what was typed',
      html: `
        <p>First, words become a <b>command</b>, an enum. Only after that, the game decides what happens. Both parts stay small and can be tested on their own.</p>`,
      examples: [
        { code: sw`
enum Command: Equatable { case look, go(String), take(String), unknown }

func read(_ line: String) -> Command {
    let words = line.lowercased().split(separator: " ").map(String.init)
    switch (words.first, words.dropFirst().joined(separator: " ")) {
    case ("look", ""): return .look
    case ("go", let to) where !to.isEmpty: return .go(to)
    case ("take", let what) where !what.isEmpty: return .take(what)
    default: return .unknown
    }
}
print(read("Take  old key"), read("go"))` }
      ]
    },
    {
      heading: 'The loop',
      html: `
        <p>At the end, there is a loop that reads, asks the game and prints. The game itself knows nothing about <code>readLine</code> and <code>print</code>. That is why it can be tested, and could get windows and buttons later.</p>`,
      examples: [
        { noRun: true, code: sw`
var game = Game()
print(game.play("look"))
while !game.isOver, let line = readLine() { print(game.play(line)) }` }
      ],
      tip: 'Keep three things apart: what was typed (command), what is true (world), and what is said (text).'
    }
  ],
  exercises: [
    {
      id: 'ad-read',
      title: 'Milestone 1: understand the words',
      instructions: `<p>Write <code>read(_ line: String) -&gt; Command</code> for these commands:</p>
        <ul><li><code>look</code> or <code>l</code>, <code>bag</code>, <code>take X</code>, <code>drop X</code>, <code>use X</code></li><li><code>go north</code>, but also just <code>north</code> or <code>n</code> (likewise for the others)</li><li>everything else: <code>unknown</code> with the original line</li></ul>
        <p>Capital letters and extra spaces do not matter.</p>`,
      starter: sw`
enum Direction: String, CaseIterable { case north, east, south, west }
enum Command: Equatable {
    case look, bag, go(Direction), take(String), drop(String), use(String), unknown(String)
}`,
      hint: 'A helper: func direction(_ s: String) -> Direction? { Direction.allCases.first { $0.rawValue == s || String($0.rawValue.prefix(1)) == s } }',
      solution: sw`
enum Direction: String, CaseIterable { case north, east, south, west }
enum Command: Equatable {
    case look, bag, go(Direction), take(String), drop(String), use(String), unknown(String)
}
func direction(_ text: String) -> Direction? {
    Direction.allCases.first { $0.rawValue == text || String($0.rawValue.prefix(1)) == text }
}
func read(_ line: String) -> Command {
    let words = line.lowercased().split(separator: " ").map(String.init)
    guard let verb = words.first else { return .unknown(line) }
    let rest = words.dropFirst().joined(separator: " ")
    switch (verb, rest) {
    case ("look", ""), ("l", ""): return .look
    case ("bag", ""): return .bag
    case ("take", let x) where !x.isEmpty: return .take(x)
    case ("drop", let x) where !x.isEmpty: return .drop(x)
    case ("use", let x) where !x.isEmpty: return .use(x)
    case ("go", let x): return direction(x).map(Command.go) ?? .unknown(line)
    case (let x, ""): return direction(x).map(Command.go) ?? .unknown(line)
    default: return .unknown(line)
    }
}`,
      tests: sw`
test("ways") { expect(["go north", "N", " west ", "go e"].map(read), [.go(.north), .go(.north), .go(.west), .go(.east)]) }
test("things") { expect(read("Take old  Key"), .take("old key")); expect(read("drop rope"), .drop("rope")); expect(read("use lamp"), .use("lamp")) }
test("others") { expect(read("l"), .look); expect(read("bag"), .bag); expect(read("take"), .unknown("take")); expect(read("go up"), .unknown("go up")); expect(read(""), .unknown("")); expect(read("look north"), .unknown("look north")) }`
    },
    {
      id: 'ad-bag',
      title: 'Milestone 2: pick up and put down',
      instructions: `<p><code>struct Hall</code> has things lying around and a bag. Write <code>take</code> and <code>drop</code>. Both return a text:</p>
        <ul><li><code>Taken: rope</code>, <code>There is no rope here.</code>, <code>Your bag is full.</code> (at most 3 things)</li><li><code>Dropped: rope</code>, <code>You have no rope.</code></li></ul>`,
      starter: sw`
struct Hall {
    var things: Set<String>
    var bag: [String] = []
}`,
      hint: 'Set.remove gives back what was removed, or nil. But check first whether the bag is full, and before that, whether the thing is there.',
      solution: sw`
struct Hall {
    var things: Set<String>
    var bag: [String] = []

    mutating func take(_ thing: String) -> String {
        guard things.contains(thing) else { return "There is no \(thing) here." }
        guard bag.count < 3 else { return "Your bag is full." }
        things.remove(thing)
        bag.append(thing)
        return "Taken: \(thing)"
    }
    mutating func drop(_ thing: String) -> String {
        guard let i = bag.firstIndex(of: thing) else { return "You have no \(thing)." }
        things.insert(bag.remove(at: i))
        return "Dropped: \(thing)"
    }
}`,
      tests: sw`
test("there and back") { var h = Hall(things: ["rope"]); expect(h.take("rope"), "Taken: rope"); expect(h.bag, ["rope"]); expect(h.take("rope"), "There is no rope here."); expect(h.drop("rope"), "Dropped: rope"); expect(h.things, ["rope"]); expect(h.drop("rope"), "You have no rope.") }
test("full") { var h = Hall(things: ["a", "b", "c", "d"]); for x in ["a", "b", "c"] { _ = h.take(x) }; expect(h.take("d"), "Your bag is full."); expect(h.things, ["d"]); expect(h.take("x"), "There is no x here.") }`
    }
  ],
  quiz: [
    { q: 'Why do the places stand in a dictionary and not in many <code>if</code> lines?', options: ['It is faster', 'A new place is then only new data', '<code>if</code> is forbidden', 'For the colours'], answer: 1, explain: 'Logic and content stay apart.' },
    { q: 'Why does the game not call <code>print</code> itself?', options: ['Printing is slow', 'Then it can be tested, and used with another surface', 'It cannot', 'Because of <code>mutating</code>'], answer: 1, explain: '<code>play</code> gets a text and gives a text back.' },
    { q: '<code>Game</code> is a struct. What do you get for free?', options: ['Speed', 'A saved game is just a copy: <code>let saved = game</code>', 'Pictures', 'A network connection'], answer: 1, explain: 'Try to build an "undo" with an array of games.' },
    { q: 'Why do we use <code>Direction.allCases.filter …</code> to list the ways?', options: ['It is shorter than <code>keys</code>', 'The keys of a dictionary come in no fixed order', '<code>keys</code> does not exist', 'To save memory'], answer: 1, explain: 'Otherwise the text would look different from run to run.' }
  ],
  project: {
    id: 'ad-project',
    title: 'Capstone: light the lamp',
    instructions: `<p>Write <code>struct Game</code> with <code>mutating func play(_ line: String) -&gt; String</code> and <code>isOver</code>. The world:</p>
      <ul><li><b>quay</b> <code>on the quay</code>, with <code>rope</code> and <code>key</code>; north to the door</li><li><b>door</b> <code>at the lighthouse door</code>; south to the quay, north to the tower, but <b>locked</b>: <code>The door is locked.</code> With <code>use key</code> here: <code>Click. The door is open.</code></li><li><b>tower</b> <code>in the lamp room</code>, with <code>matches</code>; south to the door. <code>use matches</code> here: <code>The lamp burns! You win after 7 moves.</code>, and the game is over.</li></ul>
      <p>The answers:</p>
      <ul><li><code>look</code>: <code>You are on the quay. Here: key, rope. Ways: north</code>. Things in alphabetical order; without things, that part is left out. After <code>go</code>, the same text comes.</li><li><code>You cannot go east.</code> for a way that does not exist, <code>I do not understand "dance".</code></li><li><code>bag</code>: <code>You carry: key, rope</code> (in the order of taking) or <code>Your bag is empty.</code></li><li><code>use X</code>: <code>You have no X.</code> or, in the wrong place, <code>Nothing happens.</code></li><li>taking and dropping as in milestone 2</li><li>every line counts as a move, also wrong ones. After the end: <code>The game is over.</code></li></ul>`,
    starter: sw`
enum Direction: String, CaseIterable { case north, east, south, west }`,
    hint: 'private var world: [String: Place], here = "quay", bag, isOpen = false, moves = 0. use: switch (thing, here) { case ("key", "door"): … case ("matches", "tower"): … default: "Nothing happens." }',
    solution: sw`
enum Direction: String, CaseIterable { case north, east, south, west }
enum Command: Equatable {
    case look, bag, go(Direction), take(String), drop(String), use(String), unknown(String)
}
func direction(_ text: String) -> Direction? {
    Direction.allCases.first { $0.rawValue == text || String($0.rawValue.prefix(1)) == text }
}
func read(_ line: String) -> Command {
    let words = line.lowercased().split(separator: " ").map(String.init)
    guard let verb = words.first else { return .unknown(line) }
    let rest = words.dropFirst().joined(separator: " ")
    switch (verb, rest) {
    case ("look", ""), ("l", ""): return .look
    case ("bag", ""): return .bag
    case ("take", let x) where !x.isEmpty: return .take(x)
    case ("drop", let x) where !x.isEmpty: return .drop(x)
    case ("use", let x) where !x.isEmpty: return .use(x)
    case ("go", let x): return direction(x).map(Command.go) ?? .unknown(line)
    case (let x, ""): return direction(x).map(Command.go) ?? .unknown(line)
    default: return .unknown(line)
    }
}
struct Place {
    let text: String
    var things: Set<String> = []
    var ways: [Direction: String] = [:]
}
struct Game {
    private var world = [
        "quay": Place(text: "on the quay", things: ["rope", "key"], ways: [.north: "door"]),
        "door": Place(text: "at the lighthouse door", ways: [.south: "quay", .north: "tower"]),
        "tower": Place(text: "in the lamp room", things: ["matches"], ways: [.south: "door"]),
    ]
    private var here = "quay", bag: [String] = [], isOpen = false, moves = 0
    private(set) var isOver = false
    init() {}

    private var view: String {
        let place = world[here]!
        let things = place.things.isEmpty ? "" : " Here: \(place.things.sorted().joined(separator: ", "))."
        let ways = Direction.allCases.filter { place.ways[$0] != nil }.map(\.rawValue)
        return "You are \(place.text).\(things) Ways: \(ways.joined(separator: ", "))"
    }

    mutating func play(_ line: String) -> String {
        if isOver { return "The game is over." }
        moves += 1
        switch read(line) {
        case .look: return view
        case .bag: return bag.isEmpty ? "Your bag is empty." : "You carry: \(bag.joined(separator: ", "))"
        case .go(let way): return go(way)
        case .take(let thing): return take(thing)
        case .drop(let thing): return drop(thing)
        case .use(let thing): return use(thing)
        case .unknown(let text): return "I do not understand \"\(text)\"."
        }
    }
    private mutating func go(_ way: Direction) -> String {
        guard let next = world[here]!.ways[way] else { return "You cannot go \(way.rawValue)." }
        if next == "tower" && !isOpen { return "The door is locked." }
        here = next
        return view
    }
    private mutating func take(_ thing: String) -> String {
        guard world[here]!.things.contains(thing) else { return "There is no \(thing) here." }
        guard bag.count < 3 else { return "Your bag is full." }
        world[here]!.things.remove(thing)
        bag.append(thing)
        return "Taken: \(thing)"
    }
    private mutating func drop(_ thing: String) -> String {
        guard let i = bag.firstIndex(of: thing) else { return "You have no \(thing)." }
        world[here]!.things.insert(bag.remove(at: i))
        return "Dropped: \(thing)"
    }
    private mutating func use(_ thing: String) -> String {
        guard bag.contains(thing) else { return "You have no \(thing)." }
        switch (thing, here) {
        case ("key", "door"):
            isOpen = true
            return "Click. The door is open."
        case ("matches", "tower"):
            isOver = true
            return "The lamp burns! You win after \(moves) moves."
        default:
            return "Nothing happens."
        }
    }
}
var game = Game()
for line in ["look", "take key", "n", "use key", "n", "take matches", "use matches"] {
    print("> \(line)\n\(game.play(line))")
}`,
    tests: sw`
func run(_ lines: [String]) -> [String] { var g = Game(); return lines.map { g.play($0) } }
test("the way to win") { expect(run(["look", "take key", "n", "use key", "n", "take matches", "use matches", "look"]), ["You are on the quay. Here: key, rope. Ways: north", "Taken: key", "You are at the lighthouse door. Ways: north, south", "Click. The door is open.", "You are in the lamp room. Here: matches. Ways: south", "Taken: matches", "The lamp burns! You win after 7 moves.", "The game is over."]) }
test("locked") { expect(run(["n", "n", "use key", "south", "east"]), ["You are at the lighthouse door. Ways: north, south", "The door is locked.", "You have no key.", "You are on the quay. Here: key, rope. Ways: north", "You cannot go east."]) }
test("the bag") { expect(run(["bag", "take rope", "take key", "bag", "use rope", "n", "drop rope", "look", "dance"]), ["Your bag is empty.", "Taken: rope", "Taken: key", "You carry: rope, key", "Nothing happens.", "You are at the lighthouse door. Ways: north, south", "Dropped: rope", "You are at the lighthouse door. Here: rope. Ways: north, south", "I do not understand \"dance\"."]) }
test("two games") { var a = Game(); let b = a; _ = a.play("take key"); var c = b; expect(c.play("look"), "You are on the quay. Here: key, rope. Ways: north", "A game is a value. A copy must not change.") }`
  }
});
