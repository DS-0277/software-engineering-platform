window.LESSONS.push({
  id: 'enums',
  title: 'Enums and Raw Values',
  summary: 'A type with a fixed list of cases, so that wrong values cannot exist.',
  sections: [
    {
      heading: 'A fixed choice',
      html: `
        <p>A signal is red, yellow or green. With a text, somebody will write <code>"gren"</code> one day. An <code>enum</code> allows only the cases you list.</p>
        <p>There is no <code>default</code>. If you add a case later, the compiler shows you every <code>switch</code> that has to be extended.</p>`,
      examples: [
        { code: sw`
enum Signal {
    case red, yellow, green
}
var signal = Signal.red
signal = .green                      // the type is known: a dot is enough
print(signal)

switch signal {
case .red: print("stop")
case .yellow: print("wait")
case .green: print("go")
}` }
      ]
    },
    {
      heading: 'Enums can do things',
      html: `
        <p>An enum may have methods and computed properties, like a struct. It cannot have stored ones.</p>`,
      examples: [
        { code: sw`
enum Direction {
    case north, east, south, west

    var opposite: Direction {
        switch self {
        case .north: .south
        case .south: .north
        case .east: .west
        case .west: .east
        }
    }
}
print(Direction.east.opposite, Direction.north.opposite.opposite)` }
      ]
    },
    {
      heading: 'Raw values',
      html: `
        <p>Every case may stand for a fixed value, such as a text or a number. That is good for files and networks. The way back can fail, so it gives an optional.</p>`,
      examples: [
        { code: sw`
enum Port: String {
    case bergen = "BGO"
    case oslo = "OSL"
    case stavanger            // without a value: its own name
}
print(Port.oslo.rawValue, Port.stavanger.rawValue)
print(Port(rawValue: "BGO") as Any, Port(rawValue: "XXX") as Any)

enum Deck: Int { case lower = 1, main, sun }     // counts on: 1, 2, 3
print(Deck.sun.rawValue)` }
      ]
    },
    {
      heading: 'All cases as a list',
      html: `
        <p>With <code>CaseIterable</code>, you get <code>allCases</code>.</p>`,
      examples: [
        { code: sw`
enum Cabin: String, CaseIterable { case inside, window, suite }
for cabin in Cabin.allCases { print("-", cabin.rawValue) }
print(Cabin.allCases.count, "kinds")` }
      ],
      tip: 'Names of cases start with a small letter and are written in the singular: <code>Signal.red</code>, not <code>Signals.Red</code>.'
    }
  ],
  exercises: [
    {
      id: 'en-next',
      title: 'What comes next?',
      instructions: `<p>Complete <code>next</code>: red, green, yellow, and red again.</p>`,
      starter: sw`
enum Signal {
    case red, green, yellow
    var next: Signal {
        self
    }
}
print(Signal.red.next)`,
      hint: 'switch self { case .red: .green … }',
      solution: sw`
enum Signal {
    case red, green, yellow
    var next: Signal {
        switch self {
        case .red: .green
        case .green: .yellow
        case .yellow: .red
        }
    }
}
print(Signal.red.next)`,
      tests: sw`
test("once around") { expect(Signal.red.next, .green); expect(Signal.green.next, .yellow); expect(Signal.yellow.next, .red) }`
    },
    {
      id: 'en-raw',
      title: 'From a code',
      instructions: `<p><code>portName("BGO")</code> should give <code>bergen</code>, an unknown code gives <code>unknown</code>. Use the raw values.</p>`,
      starter: sw`
enum Port: String { case bergen = "BGO", oslo = "OSL" }

func portName(_ code: String) -> String {
    return ""
}
print(portName("OSL"))`,
      hint: 'guard let port = Port(rawValue: code) else { … }. "\\(port)" gives the name of the case.',
      solution: sw`
enum Port: String { case bergen = "BGO", oslo = "OSL" }

func portName(_ code: String) -> String {
    guard let port = Port(rawValue: code) else { return "unknown" }
    return "\(port)"
}
print(portName("OSL"))`,
      tests: sw`
test("known") { expect(portName("BGO"), "bergen"); expect(portName("OSL"), "oslo") }
test("unknown") { expect(portName("bgo"), "unknown") }`
    }
  ],
  quiz: [
    { q: 'Why is an enum better than a text for a signal?', options: ['It is shorter', 'Only the listed cases can exist', 'It can be printed', 'It is a class'], answer: 1, explain: 'A typing mistake becomes an error before the program runs.' },
    { q: 'What does <code>Port(rawValue: "XXX")</code> give?', options: ['An error', 'The first case', '<code>nil</code>', '<code>"XXX"</code>'], answer: 2, explain: 'There may be no such case, so the result is optional.' },
    { q: 'You add a case to an enum. What about your switches without <code>default</code>?', options: ['They ignore the new case', 'They no longer compile, and show you where to add it', 'They crash', 'Nothing'], answer: 1, explain: 'That is why you should leave <code>default</code> out for your own enums.' },
    { q: '<code>enum Deck: Int { case lower = 1, main, sun }</code>. What is <code>Deck.main.rawValue</code>?', options: ['0', '1', '2', '<code>"main"</code>'], answer: 2, explain: 'Whole numbers count on by themselves.' }
  ],
  project: {
    id: 'en-flags',
    title: 'Project: flag signals',
    instructions: `<p>Write an enum <code>Flag: Character</code> with the cases <code>alfa</code> (<code>"A"</code>), <code>bravo</code> (<code>"B"</code>), <code>oscar</code> (<code>"O"</code>) and <code>quebec</code> (<code>"Q"</code>), which can be listed. Each has a <code>meaning</code>: <code>diver below</code>, <code>dangerous cargo</code>, <code>man overboard</code>, <code>healthy ship</code>. Then write:</p>
      <ul><li><code>decode(_ text: String) -&gt; [Flag]</code>: all known letters in order, others are skipped</li><li><code>isUrgent</code>: <code>true</code> for oscar and bravo</li><li><code>table()</code>: a line like <code>A = diver below</code> for each case, joined by line breaks</li></ul>`,
    starter: sw`
enum Flag: Character, CaseIterable {
    case alfa = "A"
}`,
    hint: 'text.compactMap(Flag.init(rawValue:)) goes through the letters. Flag.allCases.map { … }.joined(separator: "\\n")',
    solution: sw`
enum Flag: Character, CaseIterable {
    case alfa = "A", bravo = "B", oscar = "O", quebec = "Q"

    var meaning: String {
        switch self {
        case .alfa: "diver below"
        case .bravo: "dangerous cargo"
        case .oscar: "man overboard"
        case .quebec: "healthy ship"
        }
    }
    var isUrgent: Bool { self == .oscar || self == .bravo }
}
func decode(_ text: String) -> [Flag] {
    text.compactMap(Flag.init(rawValue:))
}
func table() -> String {
    Flag.allCases.map { "\($0.rawValue) = \($0.meaning)" }.joined(separator: "\n")
}`,
    tests: sw`
test("decode") { expect(decode("QxO"), [.quebec, .oscar]); expect(decode(""), []) }
test("urgent") { expect(Flag.allCases.filter { $0.isUrgent }, [.bravo, .oscar]) }
test("the table") { expect(table(), "A = diver below\nB = dangerous cargo\nO = man overboard\nQ = healthy ship") }`
  }
});
