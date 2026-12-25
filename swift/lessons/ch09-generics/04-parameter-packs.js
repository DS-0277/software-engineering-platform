window.LESSONS.push({
  id: 'parameter-packs',
  title: 'Parameter Packs',
  summary: 'One function for any number of values, each with its own type.',
  sections: [
    {
      heading: 'The problem',
      html: `
        <p><code>Int...</code> takes any number of values, but all of one type. A tuple of a text, a number and a <code>Bool</code> has three types. In the past, people wrote one version for two, one for three, one for four values.</p>
        <p>A <b>parameter pack</b> is one crane for any number of crates of different kinds. <code>each T</code> means "every type of the pack", <code>repeat</code> does something for each of them.</p>`,
      examples: [
        { code: sw`
func describe<each T>(_ value: repeat each T) -> [String] {
    var result: [String] = []
    for v in repeat each value {
        result.append("\(type(of: v)): \(v)")
    }
    return result
}
print(describe(4, "Heron", true))
print(describe())` }
      ]
    },
    {
      heading: 'Reading it',
      html: `
        <ul><li><code>&lt;each T&gt;</code>: a pack of types, for example <code>Int, String, Bool</code></li><li><code>repeat each T</code>: the list of these types, one after another</li><li><code>each value</code>: the value that belongs to it</li></ul>`,
      examples: [
        { code: sw`
func pack<each T>(_ value: repeat each T) -> (repeat each T) {
    (repeat each value)                       // the same values as a tuple
}
let box = pack("Heron", 4, 2.5)
print(box.0, box.1 + 1, box.2)                // every type is still known` }
      ]
    },
    {
      heading: 'With conditions',
      html: `
        <p>All types of a pack can be asked for the same ability.</p>`,
      examples: [
        { code: sw`
func allEqual<each T: Equatable>(_ a: (repeat each T), _ b: (repeat each T)) -> Bool {
    for (x, y) in repeat (each a, each b) {
        if x != y { return false }
    }
    return true
}
print(allEqual((1, "a", true), (1, "a", true)), allEqual((1, "a"), (1, "b")))` }
      ]
    },
    {
      heading: 'Changing every type',
      html: `
        <p>On the right of <code>repeat</code>, a whole expression can stand, also a type such as <code>[each T]</code> or <code>(each T)?</code>. So a function can turn many optionals into one.</p>`,
      examples: [
        { code: sw`
func all<each T>(_ value: repeat (each T)?) -> (repeat each T)? {
    for v in repeat each value { if v == nil { return nil } }
    return (repeat (each value)!)
}
if let (name, seats) = all(Optional("Heron"), Int("4")) { print(name, seats + 1) }
print(all(Int("4"), Int("x")) == nil)` }
      ]
    },
    {
      heading: 'Do you need this?',
      html: `
        <p>Rarely in your own code, often without noticing: SwiftUI's views with many children, <code>#Predicate</code> and libraries for tests are built on it. Reading it is more important than writing it. If all values have the same type, take <code>T...</code> or an array.</p>`,
      tip: 'Look at the call first when you read such a signature. <code>describe(4, "Heron", true)</code> is much simpler than what stands behind it.'
    }
  ],
  exercises: [
    {
      id: 'pp-count',
      title: 'How many?',
      instructions: `<p>Write <code>count</code>, which gives the number of values passed, whatever their types.</p>`,
      starter: sw`
func count<each T>(_ value: repeat each T) -> Int {
    return 0
}
print(count(1, "a", true))`,
      hint: 'for _ in repeat each value { n += 1 }',
      solution: sw`
func count<each T>(_ value: repeat each T) -> Int {
    var n = 0
    for _ in repeat each value { n += 1 }
    return n
}
print(count(1, "a", true))`,
      tests: sw`
test("three, one, none") { expect(count(1, "a", true), 3); expect(count(2.5), 1); expect(count(), 0) }`
    },
    {
      id: 'pp-line',
      title: 'A line for the log',
      instructions: `<p><code>line</code> puts texts out of all kinds of values together, separated by <code> | </code>. Every type must be <code>CustomStringConvertible</code>.</p>`,
      starter: sw`
func line<each T: CustomStringConvertible>(_ value: repeat each T) -> String {
    return ""
}
print(line("Heron", 4, true))`,
      hint: 'Collect v.description in an array, then joined(separator: " | ").',
      solution: sw`
func line<each T: CustomStringConvertible>(_ value: repeat each T) -> String {
    var parts: [String] = []
    for v in repeat each value { parts.append(v.description) }
    return parts.joined(separator: " | ")
}
print(line("Heron", 4, true))`,
      tests: sw`
test("mixed") { expect(line("Heron", 4, true), "Heron | 4 | true"); expect(line(), "") }`
    }
  ],
  quiz: [
    { q: 'What is different from <code>T...</code>?', options: ['Nothing', 'Each value may have its own type', 'Only two values are allowed', 'It is slower'], answer: 1, explain: '<code>T...</code> is an array of one type.' },
    { q: 'What does <code>repeat each value</code> do?', options: ['It repeats one value', 'It goes through all values of the pack', 'It loops forever', 'It creates an array of <code>Any</code>'], answer: 1, explain: '<code>each</code> stands for one of them, <code>repeat</code> for all of them in turn.' },
    { q: '<code>describe()</code> without any values. Is that possible?', options: ['Yes, a pack may be empty', 'No', 'Only with <code>nil</code>', 'It crashes'], answer: 0, explain: 'Zero is also a number of values.' },
    { q: 'All your values are <code>Int</code>. What do you take?', options: ['A parameter pack', '<code>Int...</code> or an array', 'Several functions', '<code>Any</code>'], answer: 1, explain: 'Use the simplest thing that works.' }
  ],
  project: {
    id: 'pp-form',
    title: 'Project: check a form',
    instructions: `<p>A form has fields of different types. Write a struct <code>Field&lt;Value&gt;</code> with <code>name</code>, <code>value</code> and a closure <code>isValid: (Value) -&gt; Bool</code>. Then two functions with a parameter pack:</p>
      <ul><li><code>problems(_ field: repeat Field&lt;each T&gt;) -&gt; [String]</code>: the names of all fields that are not valid</li><li><code>values(_ field: repeat Field&lt;each T&gt;) -&gt; (repeat each T)?</code>: all values as a tuple, or <code>nil</code> if one is not valid</li></ul>`,
    starter: sw`
struct Field<Value> {
    let name: String
    let value: Value
    let isValid: (Value) -> Bool
}`,
    hint: 'func problems<each T>(…) with for f in repeat each field. At the end of values: return (repeat (each field).value)',
    solution: sw`
struct Field<Value> {
    let name: String
    let value: Value
    let isValid: (Value) -> Bool
}
func problems<each T>(_ field: repeat Field<each T>) -> [String] {
    var names: [String] = []
    for f in repeat each field {
        if !f.isValid(f.value) { names.append(f.name) }
    }
    return names
}
func values<each T>(_ field: repeat Field<each T>) -> (repeat each T)? {
    for f in repeat each field {
        if !f.isValid(f.value) { return nil }
    }
    return (repeat (each field).value)
}`,
    tests: sw`
let nameField = Field(name: "name", value: "Ada") { !$0.isEmpty }
let ageField = Field(name: "age", value: -4) { $0 >= 0 }
let seatField = Field(name: "seat", value: 12) { (1...30).contains($0) }
test("problems") { expect(problems(nameField, ageField, seatField), ["age"]); expect(problems(nameField), []) }
test("values") { expect(values(nameField, ageField) == nil, "The age is not valid."); if let (n, s) = values(nameField, seatField) { expect(n, "Ada"); expect(s, 12) } else { expect(false, "Both fields are valid.") } }`
  }
});
