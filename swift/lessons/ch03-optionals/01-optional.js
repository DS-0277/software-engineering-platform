window.LESSONS.push({
  id: 'optionals',
  title: 'What an Optional Is',
  summary: 'A type for "maybe nothing", so that nobody forgets to look.',
  sections: [
    {
      heading: 'The crate that may be empty',
      html: `
        <p>Somebody asks for a phone number, and there is none. In many languages you get a special value, and the program crashes later when it is used. In Swift the possibility is part of the type.</p>
        <p><code>Int?</code> is a closed crate. It holds an <code>Int</code>, or it is empty. Empty is written <code>nil</code>.</p>`,
      examples: [
        { code: sw`
var seats: Int? = 4
print(seats as Any)
seats = nil
print(seats as Any)` }
      ]
    },
    {
      heading: 'A normal value is never nil',
      html: `
        <p>Without the question mark, there is always something inside. That is the real gain: most of your values never need a check.</p>`,
      examples: [
        { expectError: true, code: sw`
var name: String = "Heron"
name = nil
print(name)` }
      ]
    },
    {
      heading: 'Where optionals come from',
      html: `
        <ul><li>Turning a text into a number: it may not be a number.</li><li>Looking up a key in a dictionary: it may not be there.</li><li>The first element of a list: the list may be empty.</li></ul>
        <p><code>as Any</code> only tells <code>print</code> that you know it is an optional. Without it, Swift warns you.</p>`,
      examples: [
        { code: sw`
print(Int("42") as Any, Int("forty-two") as Any)

let piers = ["Heron": 4, "Tern": 2]
print(piers["Heron"] as Any, piers["Osprey"] as Any)

let empty: [String] = []
print(empty.first as Any)` }
      ]
    },
    {
      heading: 'You have to open it first',
      html: `
        <p>The compiler does not let you calculate with a closed crate.</p>`,
      examples: [
        { expectError: true, code: sw`
let seats: Int? = 4
print(seats + 1)` }
      ]
    },
    {
      heading: 'What is really inside',
      html: `
        <p>An optional is an ordinary enum with two cases: <code>.none</code> and <code>.some(value)</code>. <code>Int?</code> is a short form of <code>Optional&lt;Int&gt;</code>. You can compare it with a normal value, and with <code>nil</code>.</p>`,
      examples: [
        { code: sw`
let seats: Int? = .some(4)
print(seats == 4, seats == nil, seats != nil)

switch seats {
case .some(let n): print("\(n) inside")
case .none: print("empty")
}
print(type(of: seats))` }
      ],
      tip: 'A <code>var</code> of an optional type starts as <code>nil</code> when you give it no value: <code>var captain: String?</code>.'
    }
  ],
  exercises: [
    {
      id: 'op-type',
      title: 'The right type',
      instructions: `<p><code>captain</code> may be missing. Change one character so that the program compiles, and print shows <code>true</code>.</p>`,
      starter: sw`
var captain: String = "Ada"
captain = nil
print(captain == nil)`,
      hint: 'A question mark after the type.',
      solution: sw`
var captain: String? = "Ada"
captain = nil
print(captain == nil)`,
      tests: sw`
test("the output") { expect(output, "true") }`
    },
    {
      id: 'op-find',
      title: 'A function with a maybe',
      instructions: `<p><code>pier(of:)</code> should give the pier of a boat, or <code>nil</code> when the boat is not there. The dictionary already does the work.</p>`,
      starter: sw`
let piers = ["Heron": 4, "Tern": 2]

func pier(of boat: String) -> Int {
    return 0
}
print(pier(of: "Tern") as Any)`,
      hint: 'The result type is Int?. piers[boat] already has that type.',
      solution: sw`
let piers = ["Heron": 4, "Tern": 2]

func pier(of boat: String) -> Int? {
    return piers[boat]
}
print(pier(of: "Tern") as Any)`,
      tests: sw`
test("found") { expect(pier(of: "Tern"), 2) }
test("not found") { expect(pier(of: "Osprey") == nil, "Osprey has no pier, so the answer is nil.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>String?</code> mean?', options: ['A text that is empty', 'A text, or nothing at all', 'A text whose type is not known', 'A question'], answer: 1, explain: 'An empty text <code>""</code> is a value. <code>nil</code> means that there is no text.' },
    { q: '<code>Int("7")</code> has the type', options: ['<code>Int</code>', '<code>Int?</code>', '<code>String</code>', '<code>Bool</code>'], answer: 1, explain: 'The text might not be a number. The type says so.' },
    { q: 'Can <code>let n: Int</code> ever be <code>nil</code>?', options: ['No, never', 'Yes, at the start', 'Yes, after a mistake', 'Only on Linux'], answer: 0, explain: 'That is the promise. Only types with <code>?</code> can be empty.' },
    { q: 'What is <code>nil</code> really?', options: ['The number 0', 'An empty text', 'The case <code>.none</code> of the enum <code>Optional</code>', 'A memory address'], answer: 2, explain: '<code>Optional</code> has two cases: <code>.none</code> and <code>.some(value)</code>.' }
  ],
  project: {
    id: 'op-parse',
    title: 'Project: read the cabin number',
    instructions: `<p>A cabin is written like <code>C12</code>: a letter and a number. Write <code>cabinNumber(_ text: String) -&gt; Int?</code>. It gives the number, or <code>nil</code> when the text is empty, when the first character is not a letter, or when the rest is not a number.</p>`,
    starter: sw`
func cabinNumber(_ text: String) -> Int? {
    return nil
}
print(cabinNumber("C12") as Any)`,
    hint: 'switch text.first { case .some(let c): … case .none: return nil }. c.isLetter tells you about the letter. Int(text.dropFirst()) already gives an Int?.',
    solution: sw`
func cabinNumber(_ text: String) -> Int? {
    switch text.first {
    case .some(let c):
        if c.isLetter {
            return Int(text.dropFirst())
        }
        return nil
    case .none:
        return nil
    }
}
print(cabinNumber("C12") as Any)`,
    tests: sw`
test("good") { expect(cabinNumber("C12"), 12); expect(cabinNumber("a7"), 7) }
test("empty") { expect(cabinNumber("") == nil, "An empty text has no number.") }
test("no letter") { expect(cabinNumber("12") == nil, "12 does not start with a letter.") }
test("no number") { expect(cabinNumber("Cx") == nil, "x is not a number."); expect(cabinNumber("C") == nil, "Nothing follows the C.") }`
  }
});
