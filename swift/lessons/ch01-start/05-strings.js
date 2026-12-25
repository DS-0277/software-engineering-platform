window.LESSONS.push({
  id: 'strings',
  title: 'Strings and Characters',
  summary: 'Text as people see it: letters, flags and emoji, and why there is no text[0].',
  sections: [
    {
      heading: 'Building text',
      html: `
        <p>Double quotes hold one line. Three double quotes hold several, and the closing quotes decide how much indentation is cut off.</p>`,
      examples: [
        { code: sw`
let port = "Bergen"
let sign = """
    Welcome to \(port)
      Speed limit: 5 knots
    """
print(sign)
print("Tab:\tend, quote: \", backslash: \\")
print(#"Raw text: \n and \(port) stay as they are"#)` }
      ]
    },
    {
      heading: 'What is a character?',
      html: `
        <p>Swift counts what a person sees. A family emoji is made of several parts inside, but it is one <code>Character</code>. The same is true for é, however it was typed.</p>`,
      examples: [
        { code: sw`
let word = "Café"
print(word.count, word.utf8.count)
let family = "👨‍👩‍👧"
print(family.count, family.unicodeScalars.count, family.utf8.count)
print("e\u{301}" == "é")` }
      ]
    },
    {
      heading: 'Why there is no text[0]',
      html: `
        <p>Characters have different sizes in memory, so the computer cannot jump to number 5. It has to walk there. Swift shows this honestly: a position in a text is a <code>String.Index</code>, not a number.</p>
        <p>Most of the time, <code>first</code>, <code>last</code>, <code>prefix</code>, <code>suffix</code> and loops are all you need.</p>`,
      examples: [
        { expectError: true, code: sw`
let boat = "Osprey"
print(boat[0])` },
        { code: sw`
let boat = "Osprey"
print(boat.first ?? "?")
print(boat[boat.startIndex])
let third = boat.index(boat.startIndex, offsetBy: 2)
print(boat[third])
print(boat.prefix(3), boat.suffix(2), boat.dropFirst())` }
      ]
    },
    {
      heading: 'Looking and changing',
      html: `
        <p>Methods that end in <code>-ed</code> give back a new text. A few others change a <code>var</code> in place.</p>`,
      examples: [
        { code: sw`
var name = "ms heron"
print(name.uppercased(), name.contains("her"), name.hasPrefix("ms"))
print(name.replacing("ms", with: "M/S"))
name.append("!")
name += " ahoy"
print(name)
for letter in "Sea" { print(letter, terminator: "-") }
print()
print("a,b,,c".split(separator: ","))
print(["oak", "pine"].joined(separator: " + "))` }
      ]
    },
    {
      heading: 'Text and numbers',
      html: `
        <p>From a number to a text always works. The other way may fail, so the result may be missing.</p>`,
      examples: [
        { code: sw`
let text = String(42) + "!"
print(text)
print(Int("42") ?? 0, Int("forty") ?? 0)
print(String(255, radix: 16), String(repeating: "~", count: 8))` }
      ]
    },
    {
      heading: 'Substrings',
      html: `
        <p><code>prefix</code> and <code>split</code> do not copy. They give a <code>Substring</code>, a window into the old text. To keep it for longer, make a <code>String</code> of it.</p>`,
      examples: [
        { code: sw`
let line = "Heron;12;blue"
let part = line.prefix(5)
print(type(of: part))
let kept = String(part)
print(type(of: kept), kept)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'st-shout',
      title: 'Badge text',
      instructions: `<p>Complete <code>badge</code>: the name in capitals, with its number of characters after it. <code>badge("Ada")</code> gives <code>ADA (3)</code>.</p>`,
      starter: sw`
func badge(_ name: String) -> String {
    return name
}
print(badge("Ada"))`,
      hint: 'uppercased() and count, put together with \\( ).',
      solution: sw`
func badge(_ name: String) -> String {
    return "\(name.uppercased()) (\(name.count))"
}
print(badge("Ada"))`,
      tests: sw`
test("Ada") { expect(badge("Ada"), "ADA (3)") }
test("Zoé") { expect(badge("Zoé"), "ZOÉ (3)") }`
    },
    {
      id: 'st-initials',
      title: 'Initials',
      instructions: `<p><code>initials("Ada Lind")</code> should give <code>A.L.</code> It must work for any number of words.</p>`,
      starter: sw`
func initials(_ name: String) -> String {
    var result = ""
    return result
}
print(initials("Ada Lind"))`,
      hint: 'for word in name.split(separator: " ") { result += "\\(word.prefix(1))." }',
      solution: sw`
func initials(_ name: String) -> String {
    var result = ""
    for word in name.split(separator: " ") {
        result += "\(word.prefix(1))."
    }
    return result
}
print(initials("Ada Lind"))`,
      tests: sw`
test("two words") { expect(initials("Ada Lind"), "A.L.") }
test("three words") { expect(initials("Bo May Ek"), "B.M.E.") }
test("one word") { expect(initials("Cher"), "C.") }`
    }
  ],
  quiz: [
    { q: 'What is <code>"👨‍👩‍👧".count</code>?', options: ['<code>1</code>', '<code>3</code>', '<code>5</code>', '<code>18</code>'], answer: 0, explain: '<code>count</code> counts what a person sees as one character.' },
    { q: 'Why does <code>text[0]</code> not compile?', options: ['Text starts at 1', 'Finding a position means walking through the text, and Swift does not hide that', 'Strings are secret', 'You need <code>text(0)</code>'], answer: 1, explain: 'Characters have different sizes. Use <code>first</code>, <code>prefix</code> or a <code>String.Index</code>.' },
    { q: 'What does <code>"7 boats".prefix(1)</code> give you?', options: ['A <code>String</code>', 'An <code>Int</code>', 'A <code>Substring</code>', 'A <code>Character</code>'], answer: 2, explain: 'A window into the old text. <code>String(...)</code> makes an independent copy.' },
    { q: 'What does <code>#"a\\nb"#</code> contain?', options: ['Two lines', 'The five visible signs a, \\, n and b, without a line break', 'An error', 'Only a and b'], answer: 1, explain: 'Between <code>#"</code> and <code>"#</code> the backslash is an ordinary sign. (It is four signs: a, \\, n, b.)' }
  ],
  project: {
    id: 'st-manifest',
    title: 'Project: the cargo line',
    instructions: `<p>A line of the cargo list looks like <code>heron;crates;12</code>. Write <code>describe(line)</code>, which gives <code>HERON carries 12 crates</code>. If the line does not have exactly three parts, it gives <code>unreadable: </code> and the line.</p>`,
    starter: sw`
func describe(_ line: String) -> String {
    return line
}
print(describe("heron;crates;12"))
print(describe("heron;crates"))`,
    hint: 'let parts = line.split(separator: ";"). Then if parts.count == 3 { … }. You reach the parts with parts[0], parts[1] and parts[2]: an array does have numbers.',
    solution: sw`
func describe(_ line: String) -> String {
    let parts = line.split(separator: ";")
    if parts.count == 3 {
        return "\(parts[0].uppercased()) carries \(parts[2]) \(parts[1])"
    }
    return "unreadable: \(line)"
}
print(describe("heron;crates;12"))
print(describe("heron;crates"))`,
    tests: sw`
test("a good line") { expect(describe("heron;crates;12"), "HERON carries 12 crates"); expect(describe("tern;fish;300"), "TERN carries 300 fish") }
test("a bad line") { expect(describe("heron;crates"), "unreadable: heron;crates"); expect(describe(""), "unreadable: ") }`
  }
});
