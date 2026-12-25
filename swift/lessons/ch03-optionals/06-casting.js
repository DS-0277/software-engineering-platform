window.LESSONS.push({
  id: 'casting',
  title: 'Type Casting and Nested Optionals',
  summary: 'Asking a value what it is, and boxes inside boxes.',
  sections: [
    {
      heading: 'Any: a value of any type',
      html: `
        <p>Sometimes a value comes in whose type you do not know. <code>Any</code> can hold everything, and you can do almost nothing with it before you ask.</p>`,
      examples: [
        { code: sw`
let things: [Any] = [4, "Heron", 2.5, true]
for thing in things {
    print(thing, type(of: thing))
}` }
      ]
    },
    {
      heading: 'is, as? and as!',
      html: `
        <p><code>is</code> asks. <code>as?</code> tries, and gives an optional. <code>as!</code> insists, and crashes when it is wrong.</p>`,
      examples: [
        { code: sw`
let thing: Any = "Heron"
print(thing is String, thing is Int)
if let text = thing as? String {
    print(text.uppercased())
}
print((thing as? Int) ?? -1)` },
        { expectError: true, code: sw`
let thing: Any = "Heron"
print(thing as! Int)` }
      ]
    },
    {
      heading: 'as without a sign',
      html: `
        <p>A plain <code>as</code> is for casts that always work: to a more general type, or to choose a type for a number.</p>`,
      examples: [
        { code: sw`
let n = 4 as Double
let any = n as Any
print(n, type(of: any))` },
        { caption: 'Not a conversion. A cast never changes the value:', expectError: true, code: sw`
let n = 4
print(n as Double)` }
      ]
    },
    {
      heading: 'switch with types',
      html: `
        <p>With several possible types, a <code>switch</code> is clearer than a row of <code>if let</code>.</p>`,
      examples: [
        { code: sw`
func describe(_ thing: Any) -> String {
    switch thing {
    case let n as Int where n < 0: "a negative number"
    case let n as Int: "the number \(n)"
    case let s as String: "the text \(s)"
    case is Bool: "yes or no"
    default: "something of type \(type(of: thing))"
    }
}
print(describe(4), describe(-4), describe("Tern"), describe(true), describe(2.5), separator: "\n")` }
      ]
    },
    {
      heading: 'A crate inside a crate',
      html: `
        <p>A dictionary whose values are optional gives you <code>Int??</code>. Outer <code>nil</code>: the key is missing. Inner <code>nil</code>: the key is there and holds nothing. Mostly it is a sign that the types could be simpler.</p>`,
      examples: [
        { code: sw`
let piers: [String: Int?] = ["Heron": 4, "Tern": nil]
func look(_ name: String) -> String {
    switch piers[name] {
    case .none: "\(name): not registered"
    case .some(.none): "\(name): registered, no pier yet"
    case .some(.some(let pier)): "\(name): pier \(pier)"
    }
}
print(look("Heron"), look("Tern"), look("Osprey"), separator: "\n")` }
      ],
      tip: 'If you need <code>as?</code> often in your own code, an enum (Chapter 5) or a protocol (Chapter 8) is usually the better design.'
    }
  ],
  exercises: [
    {
      id: 'ca-sum',
      title: 'Only the numbers',
      instructions: `<p>Add up all <code>Int</code> values in a mixed list.</p>`,
      starter: sw`
func sum(_ things: [Any]) -> Int {
    var total = 0
    return total
}
print(sum([1, "two", 3, 4.5]))`,
      hint: 'for thing in things { if let n = thing as? Int { … } }',
      solution: sw`
func sum(_ things: [Any]) -> Int {
    var total = 0
    for thing in things {
        if let n = thing as? Int {
            total += n
        }
    }
    return total
}
print(sum([1, "two", 3, 4.5]))`,
      tests: sw`
test("mixed") { expect(sum([1, "two", 3, 4.5]), 4) }
test("no numbers") { expect(sum(["a", true]), 0) }`
    },
    {
      id: 'ca-switch',
      title: 'What came in?',
      instructions: `<p>Complete the <code>switch</code>: a <code>String</code> gives its length, an <code>[Int]</code> gives the number of elements, everything else 0.</p>`,
      starter: sw`
func size(_ thing: Any) -> Int {
    switch thing {
    default: 0
    }
}
print(size("Heron"), size([1, 2, 3]), size(7))`,
      hint: 'case let s as String: s.count',
      solution: sw`
func size(_ thing: Any) -> Int {
    switch thing {
    case let s as String: s.count
    case let list as [Int]: list.count
    default: 0
    }
}
print(size("Heron"), size([1, 2, 3]), size(7))`,
      tests: sw`
test("a text") { expect(size("Heron"), 5) }
test("a list") { expect(size([1, 2, 3]), 3) }
test("anything else") { expect(size(7), 0) }`
    }
  ],
  quiz: [
    { q: 'What does <code>thing as? String</code> give?', options: ['A <code>String</code>', 'A <code>String?</code>', '<code>true</code> or <code>false</code>', 'A crash, if it is wrong'], answer: 1, explain: '<code>is</code> gives <code>true</code> or <code>false</code>. <code>as!</code> crashes.' },
    { q: '<code>let n = 4</code>. Why does <code>n as Double</code> not work?', options: ['4 is too small', 'A cast does not convert a value into another one', 'You need <code>as!</code>', '<code>Double</code> is not a type'], answer: 1, explain: 'Write <code>Double(n)</code>, which makes a new value.' },
    { q: 'What does the outer <code>nil</code> of <code>dictionary[key]</code> mean for <code>[String: Int?]</code>?', options: ['The value is <code>nil</code>', 'The key is not in the dictionary', 'The dictionary is empty', 'An error'], answer: 1, explain: 'The inner <code>nil</code> would mean: the key is there, its value is empty.' },
    { q: 'A type has many <code>as?</code> checks for its own values. What does that suggest?', options: ['More speed', 'Everything is fine', 'An enum or a protocol would fit better', '<code>as!</code> would be shorter'], answer: 2, explain: 'Then the compiler knows the possible cases and can check them.' }
  ],
  project: {
    id: 'ca-settings',
    title: 'Project: messy settings',
    instructions: `<p>Settings arrive as <code>[String: Any]</code>. Write three functions: <code>text(_ settings, _ key, or: String) -&gt; String</code>, <code>number(_ settings, _ key, or: Int) -&gt; Int</code> and <code>flag(_ settings, _ key) -&gt; Bool</code>.</p>
      <ul><li><code>number</code> also accepts a text that is a number, such as <code>"8"</code>.</li><li><code>flag</code> is <code>true</code> for <code>true</code>, for the text <code>yes</code> and for the number 1. Everything else is <code>false</code>.</li></ul>`,
    starter: sw`
let settings: [String: Any] = ["name": "Heron", "seats": "8", "speed": 12, "radio": "yes", "night": true]`,
    hint: 'settings[key] as? String ?? spare. In flag, a switch over settings[key]: case let b as Bool: b, then case "yes" as String: true, and so on.',
    solution: sw`
let settings: [String: Any] = ["name": "Heron", "seats": "8", "speed": 12, "radio": "yes", "night": true]

func text(_ settings: [String: Any], _ key: String, or spare: String) -> String {
    settings[key] as? String ?? spare
}
func number(_ settings: [String: Any], _ key: String, or spare: Int) -> Int {
    if let n = settings[key] as? Int { return n }
    if let s = settings[key] as? String { return Int(s) ?? spare }
    return spare
}
func flag(_ settings: [String: Any], _ key: String) -> Bool {
    switch settings[key] {
    case let b as Bool: b
    case let s as String: s == "yes"
    case let n as Int: n == 1
    default: false
    }
}
print(text(settings, "name", or: "-"), number(settings, "seats", or: 0), flag(settings, "radio"))`,
    tests: sw`
test("text") { expect(text(settings, "name", or: "-"), "Heron"); expect(text(settings, "speed", or: "-"), "-"); expect(text(settings, "x", or: "-"), "-") }
test("number") { expect(number(settings, "seats", or: 0), 8); expect(number(settings, "speed", or: 0), 12); expect(number(settings, "name", or: 5), 5); expect(number(settings, "x", or: 5), 5) }
test("flag") { expect(flag(settings, "radio"), true); expect(flag(settings, "night"), true); expect(flag(["a": 1], "a"), true); expect(flag(settings, "speed"), false); expect(flag(settings, "x"), false) }`
  }
});
