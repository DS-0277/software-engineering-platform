window.LESSONS.push({
  id: 'regex',
  title: 'Regex and RegexBuilder',
  summary: 'Describe what a text looks like, and pick the parts out.',
  sections: [
    {
      heading: 'A pattern for texts',
      html: `
        <p>A regular expression describes a form: "two letters, then digits". Swift checks the pattern while compiling when you write it between slashes: <code>/[A-Z]{2}\\d+/</code>. In this page, that form does not work, because it needs a helper program. <code>Regex("…")</code> does the same at run time, so it can fail and needs <code>try</code>.</p>`,
      examples: [
        { code: sw`
let code = try Regex("[A-Z]{2}[0-9]+")
let line = "Boat NO123 at pier 4, boat SE77 outside"

print(line.contains(code))
print(line.firstMatch(of: code)?.0 ?? "none")
print(line.matches(of: code).map { String($0.0) })
print("NO123".wholeMatch(of: code) != nil, "xNO123".wholeMatch(of: code) != nil)` },
        { caption: 'In Xcode you would write', noRun: true, code: sw`
let code = /[A-Z]{2}\d+/` }
      ]
    },
    {
      heading: 'The most important signs',
      html: `
        <ul><li><code>.</code> any character, <code>\\d</code> a digit, <code>\\w</code> a letter or digit, <code>\\s</code> a space</li><li><code>[abc]</code> one of these, <code>[^abc]</code> none of these, <code>[a-z]</code> a range</li><li><code>?</code> maybe, <code>*</code> any number, <code>+</code> at least one, <code>{2,4}</code> two to four</li><li><code>^</code> start, <code>$</code> end, <code>|</code> or, <code>( )</code> a group</li><li>In a Swift text, <code>#"\\d+"#</code> saves you the double backslashes.</li></ul>`,
      examples: [
        { code: sw`
let time = try Regex(#"(\d{1,2}):(\d{2})"#)
if let match = "Arrival 08:15".firstMatch(of: time) {
    print(match.output[1].substring ?? "", match.output[2].substring ?? "")
}
print("a1b22".replacing(try Regex(#"\d+"#), with: "#"))
print("tea, coffee ;juice".split(separator: try Regex(#"\s*[,;]\s*"#)))` }
      ]
    },
    {
      heading: 'RegexBuilder: readable',
      html: `
        <p>The same as building blocks. It is longer, but you can still read it in a year. <code>Capture</code> picks a part out, and <code>TryCapture</code> turns it into the right type at once. The result has real types.</p>`,
      examples: [
        { code: sw`
import RegexBuilder

let entry = Regex {
    Capture { OneOrMore(.word) }
    " at pier "
    TryCapture { OneOrMore(.digit) } transform: { Int($0) }
}
if let match = "Heron at pier 4".firstMatch(of: entry) {
    let (_, boat, pier) = match.output
    print(boat, pier + 1)                 // pier is an Int
}` }
      ]
    },
    {
      heading: 'More blocks',
      html: `
        <p><code>Optionally</code>, <code>ZeroOrMore</code>, <code>Repeat(1...3)</code>, <code>ChoiceOf</code>, <code>Anchor.startOfLine</code>, <code>NegativeLookahead</code>. With <code>Reference</code>, you give a part a name.</p>`,
      examples: [
        { code: sw`
import RegexBuilder

let kind = Reference(Substring.self)
let line = Regex {
    Anchor.startOfSubject
    Capture(as: kind) { ChoiceOf { "ferry"; "tug" } }
    OneOrMore(.whitespace)
    Repeat(1...2) { .digit }
    Optionally { " late" }
    Anchor.endOfSubject
}
for text in ["ferry 12", "tug  4 late", "yacht 3"] {
    print(text, "->", text.firstMatch(of: line).map { String($0[kind]) } ?? "no")
}` }
      ]
    },
    {
      heading: 'When not',
      html: `
        <p>For "contains", "starts with" or splitting at a comma, the normal text methods are clearer. For JSON, HTML or programming languages, use a real parser: nested things are not a job for a regex.</p>`,
      tip: 'Test a pattern with examples that must <b>not</b> match. Most mistakes are patterns that accept too much.'
    }
  ],
  exercises: [
    {
      id: 'rx-check',
      title: 'A postcode',
      instructions: `<p>A Norwegian postcode has exactly four digits. Complete <code>isPostcode</code>.</p>`,
      starter: sw`
func isPostcode(_ text: String) -> Bool {
    let pattern = try! Regex("[0-9]")
    return text.contains(pattern)
}`,
      hint: '[0-9]{4} and wholeMatch',
      solution: sw`
func isPostcode(_ text: String) -> Bool {
    let pattern = try! Regex("[0-9]{4}")
    return text.wholeMatch(of: pattern) != nil
}`,
      tests: sw`
test("good") { expect(isPostcode("5003"), true) }
test("bad") { expect(["503", "50030", "5o03", " 5003", ""].map(isPostcode), [false, false, false, false, false]) }`
    },
    {
      id: 'rx-prices',
      title: 'All the prices',
      instructions: `<p>Find all whole numbers in front of <code> kr</code> and give them back as <code>[Int]</code>. Use <code>RegexBuilder</code> with <code>TryCapture</code>.</p>`,
      starter: sw`
import RegexBuilder

func prices(_ text: String) -> [Int] {
    return []
}`,
      hint: 'Regex { TryCapture { OneOrMore(.digit) } transform: { Int($0) }; " kr" }, then text.matches(of: …).map(\\.output.1)',
      solution: sw`
import RegexBuilder

func prices(_ text: String) -> [Int] {
    let price = Regex {
        TryCapture { OneOrMore(.digit) } transform: { Int($0) }
        " kr"
    }
    return text.matches(of: price).map { $0.output.1 }
}`,
      tests: sw`
test("two prices") { expect(prices("Oslo 240 kr, 3 seats, Voss 90 kr"), [240, 90]) }
test("none") { expect(prices("free"), []) }`
    }
  ],
  quiz: [
    { q: 'What does <code>\\d{2,4}</code> match?', options: ['The number 24', 'Two to four digits', 'Two or four letters', 'Exactly two digits'], answer: 1, explain: 'The numbers in curly brackets are the minimum and the maximum.' },
    { q: 'What is the difference between <code>firstMatch</code> and <code>wholeMatch</code>?', options: ['None', '<code>wholeMatch</code> wants the entire text to fit', '<code>firstMatch</code> looks only at the first letter', '<code>wholeMatch</code> is slower'], answer: 1, explain: 'For checking input, you want the whole text.' },
    { q: 'What does <code>TryCapture</code> do?', options: ['It catches errors', 'It takes a part out and turns it into another type, or does not match', 'It tries twice', 'It captures everything'], answer: 1, explain: 'Then the result already has an <code>Int</code> instead of a text.' },
    { q: 'When is a regex the wrong tool?', options: ['For postcodes', 'For times', 'For nested data such as JSON', 'For codes'], answer: 2, explain: '<code>JSONDecoder</code> does that job (Chapter 15).' }
  ],
  project: {
    id: 'rx-log',
    title: 'Project: read the harbour log',
    instructions: `<p>A line of the log looks like <code>[08:15] Heron -&gt; pier 4 (2 crates)</code>. The part in brackets at the end may be missing. Write with <code>RegexBuilder</code>:</p>
      <ul><li>struct <code>Entry</code>: <code>minutes</code> (since midnight), <code>boat</code>, <code>pier</code>, <code>crates</code> (0 if missing)</li><li><code>parse(_ line: String) -&gt; Entry?</code>: the whole line must fit; hours over 23 or minutes over 59 give <code>nil</code></li><li><code>busiest(_ log: String) -&gt; Int?</code>: the pier with the most crates over all lines that can be read; if equal, the smaller number</li></ul>
      <p>A boat's name can contain letters and spaces.</p>`,
    starter: sw`
import RegexBuilder

struct Entry {
    let minutes: Int, boat: String, pier: Int, crates: Int
}`,
    hint: 'TryCapture for the time: transform: { let h = Int($0); … nil when over 23 }. The name: Capture { OneOrMore(.any, .reluctant) }, followed by " -> pier ".',
    solution: sw`
import RegexBuilder

struct Entry {
    let minutes: Int, boat: String, pier: Int, crates: Int
}
func upTo(_ limit: Int) -> @Sendable (Substring) -> Int? {
    { text in Int(text).flatMap { $0 <= limit ? $0 : nil } }
}
func parse(_ line: String) -> Entry? {
    let pattern = Regex {
        "["
        TryCapture({ Repeat(count: 2) { .digit } }, transform: upTo(23))
        ":"
        TryCapture({ Repeat(count: 2) { .digit } }, transform: upTo(59))
        "] "
        Capture { OneOrMore(.any, .reluctant) }
        " -> pier "
        TryCapture({ OneOrMore(.digit) }, transform: { Int($0) })
        Optionally {
            " ("
            TryCapture({ OneOrMore(.digit) }, transform: { Int($0) })
            " crates)"
        }
    }
    guard let match = line.wholeMatch(of: pattern) else { return nil }
    let (_, hour, minute, boat, pier, crates) = match.output
    return Entry(minutes: hour * 60 + minute, boat: String(boat), pier: pier, crates: crates ?? 0)
}
func busiest(_ log: String) -> Int? {
    var total: [Int: Int] = [:]
    for line in log.split(separator: "\n") {
        if let e = parse(String(line)) { total[e.pier, default: 0] += e.crates }
    }
    return total.max { ($0.value, $1.key) < ($1.value, $0.key) }?.key
}`,
    tests: sw`
test("a full line") { let e = parse("[08:15] Heron -> pier 4 (2 crates)"); expect(e?.minutes, 495); expect(e?.boat, "Heron"); expect(e?.pier, 4); expect(e?.crates, 2) }
test("a short line") { let e = parse("[23:59] Old Tern -> pier 12"); expect(e?.boat, "Old Tern"); expect(e?.crates, 0) }
test("bad lines") { for bad in ["[24:00] A -> pier 1", "[10:60] A -> pier 1", "10:00 A -> pier 1", "[10:00] A -> pier x", "[10:00] A -> pier 1 (2 crates) !"] { expect(parse(bad) == nil, "This should not be accepted: \(bad)") } }
test("the busiest pier") { expect(busiest("[08:00] A -> pier 4 (2 crates)\nrubbish\n[09:00] B -> pier 1 (3 crates)\n[10:00] C -> pier 4 (2 crates)"), 4); expect(busiest("[08:00] A -> pier 4 (2 crates)\n[08:01] B -> pier 2 (2 crates)"), 2); expect(busiest("") == nil, "An empty log has no busiest pier.") }`
  }
});
