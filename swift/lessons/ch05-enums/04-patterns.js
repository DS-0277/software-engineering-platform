window.LESSONS.push({
  id: 'patterns',
  title: 'Pattern Matching Everywhere',
  summary: 'The same patterns work in if, guard, for and while.',
  sections: [
    {
      heading: 'Not only in switch',
      html: `
        <p>What stands after <code>case</code> is a <b>pattern</b>: it checks the shape of a value and takes parts out. You can use it in four other places.</p>`,
      examples: [
        { code: sw`
enum Event { case arrival(String, pier: Int), departure(String), bell }
let events: [Event] = [.arrival("Heron", pier: 4), .bell, .departure("Tern"), .arrival("Osprey", pier: 1)]

if case .bell = events[1] { print("ding") }                      // if

for case .arrival(let boat, let pier) in events where pier > 2 { // for
    print("\(boat) at pier \(pier)")
}
func leaving(_ e: Event) -> String {                             // guard
    guard case .departure(let boat) = e else { return "nobody" }
    return boat
}
print(leaving(events[2]), leaving(events[0]))` }
      ]
    },
    {
      heading: 'Optionals have a short pattern',
      html: `
        <p><code>let x?</code> matches when there is something inside.</p>`,
      examples: [
        { code: sw`
let depths: [Int?] = [7, nil, 3]
for case let depth? in depths { print(depth, terminator: " ") }
print()` }
      ]
    },
    {
      heading: 'Tuples, ranges, types',
      html: `
        <p>All patterns can be combined.</p>`,
      examples: [
        { code: sw`
func describe(_ boat: (name: String, length: Int)) -> String {
    switch boat {
    case ("Heron", _): "our own boat"
    case (_, ..<6): "a small one"
    case (let name, 6...20) where name.hasPrefix("K"): "\(name), a royal yacht"
    case (_, let length): "\(length) metres"
    }
}
print(describe(("Heron", 9)), describe(("Tern", 4)), describe(("Kong", 12)), describe(("Osprey", 80)), separator: "\n")` }
      ]
    },
    {
      heading: 'if case as a value question',
      html: `
        <p><code>if case</code> is a statement. If you need a <code>Bool</code>, a small computed property with a <code>switch</code> or an <code>if</code> is the usual way.</p>`,
      examples: [
        { code: sw`
enum Door {
    case open, locked(code: Int)
    var isLocked: Bool {
        if case .locked = self { true } else { false }
    }
}
print(Door.locked(code: 12).isLocked, Door.open.isLocked)` }
      ]
    },
    {
      heading: 'Make your own pattern',
      html: `
        <p>A pattern with a plain value uses the operator <code>~=</code>. If you define it for your types, they work in a <code>switch</code> too.</p>`,
      examples: [
        { code: sw`
struct Prefix { let text: String }
func ~= (pattern: Prefix, value: String) -> Bool { value.hasPrefix(pattern.text) }

switch "MS Heron" {
case Prefix(text: "MS"): print("a motor ship")
case Prefix(text: "SY"): print("a sailing yacht")
default: print("something else")
}` }
      ],
      tip: 'In <code>if case .arrival(let boat, _) = event</code>, the pattern stands on the <b>left</b> and the value on the right. That feels backwards at first.'
    }
  ],
  exercises: [
    {
      id: 'pm-for',
      title: 'Only the big ones',
      instructions: `<p>Print the names of all boats of at least 10 metres, with one <code>for case … where</code>.</p>`,
      starter: sw`
let boats: [(String, Int?)] = [("Heron", 12), ("Tern", nil), ("Osprey", 8), ("Kong", 20)]`,
      hint: 'for case let (name, length?) in boats where length >= 10',
      solution: sw`
let boats: [(String, Int?)] = [("Heron", 12), ("Tern", nil), ("Osprey", 8), ("Kong", 20)]
for case let (name, length?) in boats where length >= 10 {
    print(name)
}`,
      tests: sw`
test("the names") { expect(outputLines, ["Heron", "Kong"]) }
test("for case") { uses(#"for\s+case"#, "Use for case."); avoids(#"\bif\b"#, "where is enough.") }`
    },
    {
      id: 'pm-guard',
      title: 'Only accept a card',
      instructions: `<p>Complete <code>lastDigits</code> with <code>guard case</code>: for a card, the last four signs of its number; otherwise <code>no card</code>.</p>`,
      starter: sw`
enum Payment { case cash, card(number: String) }
func lastDigits(_ p: Payment) -> String {
    return ""
}
print(lastDigits(.card(number: "12345678")))`,
      hint: 'guard case .card(let number) = p else { return "no card" }',
      solution: sw`
enum Payment { case cash, card(number: String) }
func lastDigits(_ p: Payment) -> String {
    guard case .card(let number) = p else { return "no card" }
    return String(number.suffix(4))
}
print(lastDigits(.card(number: "12345678")))`,
      tests: sw`
test("card") { expect(lastDigits(.card(number: "12345678")), "5678") }
test("cash") { expect(lastDigits(.cash), "no card") }
test("guard case") { uses(#"guard\s+case"#, "Use guard case.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>for case .arrival(let boat, _) in events</code> do with other events?', options: ['It stops', 'It skips them', 'It crashes', 'It prints them'], answer: 1, explain: 'Only the elements that match the pattern enter the loop.' },
    { q: 'What does the pattern <code>let x?</code> match?', options: ['An optional that holds something', 'A question', '<code>nil</code>', 'Everything'], answer: 0, explain: 'It is short for <code>.some(let x)</code>.' },
    { q: 'Where does the value stand in <code>if case</code>?', options: ['On the left', 'On the right side of <code>=</code>', 'In brackets', 'In the block'], answer: 1, explain: '<code>if case PATTERN = VALUE</code>.' },
    { q: 'Which operator decides about a plain pattern such as <code>1...5</code>?', options: ['<code>==</code>', '<code>===</code>', '<code>~=</code>', '<code>-&gt;</code>'], answer: 2, explain: 'You can define it for your own types.' }
  ],
  project: {
    id: 'pm-radio',
    title: 'Project: radio messages',
    instructions: `<p>Messages arrive as lists of words. Write <code>answer(_ words: [String]) -&gt; String</code> with one <code>switch</code> over the tuple <code>(words.first, words.count)</code>:</p>
      <ul><li>nothing at all: <code>say again</code></li><li><code>mayday</code> with any number of words: <code>help is coming</code></li><li><code>enter</code> with exactly 2 words: <code>pier for </code> and the second word</li><li><code>enter</code> otherwise: <code>which boat?</code></li><li>any other word: the word and <code> unknown</code></li></ul>`,
    starter: sw`
func answer(_ words: [String]) -> String {
    return ""
}
print(answer(["enter", "Heron"]))`,
    hint: 'words.first is a String?, so the patterns look like ("mayday"?, _) or (let word?, _). The empty one is (nil, _).',
    solution: sw`
func answer(_ words: [String]) -> String {
    switch (words.first, words.count) {
    case (nil, _): "say again"
    case ("mayday"?, _): "help is coming"
    case ("enter"?, 2): "pier for \(words[1])"
    case ("enter"?, _): "which boat?"
    case (let word?, _): "\(word) unknown"
    }
}
print(answer(["enter", "Heron"]))`,
    tests: sw`
test("all kinds") {
    expect(answer([]), "say again")
    expect(answer(["mayday", "mayday", "fire"]), "help is coming")
    expect(answer(["enter", "Heron"]), "pier for Heron")
    expect(answer(["enter"]), "which boat?")
    expect(answer(["enter", "Heron", "now"]), "which boat?")
    expect(answer(["hello"]), "hello unknown")
}
test("a switch") { uses("switch", "Use one switch."); avoids("default", "It works without default.") }`
  }
});
