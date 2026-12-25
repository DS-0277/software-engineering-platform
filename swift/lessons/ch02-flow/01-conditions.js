window.LESSONS.push({
  id: 'conditions',
  title: 'Conditions, Operators and Ranges',
  summary: 'if without brackets, if that gives a value, and ranges you can read aloud.',
  sections: [
    {
      heading: 'if, else if, else',
      html: `
        <p>The condition needs no round brackets, but the curly ones are always there, even for one line. The condition must be a real <code>Bool</code>.</p>`,
      examples: [
        { code: sw`
let wind = 14

if wind < 8 {
    print("calm")
} else if wind < 15 {
    print("fresh")
} else {
    print("stay in harbour")
}` },
        { caption: 'A number is not a condition:', expectError: true, code: sw`
let boats = 3
if boats {
    print("there are boats")
}` }
      ]
    },
    {
      heading: 'if gives a value',
      html: `
        <p><code>if</code> can stand on the right side of <code>=</code>. Every branch then holds one value, and <code>else</code> is required. For very short choices there is also <code>condition ? a : b</code>.</p>`,
      examples: [
        { code: sw`
let wind = 14
let flag = if wind < 15 { "green" } else { "red" }
print(flag)

let boats = 1
print("\(boats) boat\(boats == 1 ? "" : "s")")` }
      ]
    },
    {
      heading: 'Comparing',
      html: `
        <p><code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code> compare values of the <b>same</b> type. Texts are compared by their characters, tuples from left to right.</p>`,
      examples: [
        { code: sw`
print(3 == 3, "Tern" != "tern", "Heron" < "Tern")
print((1, "b") < (1, "c"))        // first equal, so the second decides
print("Tern".lowercased() == "tern")` }
      ]
    },
    {
      heading: 'Ranges',
      html: `
        <p><code>1...5</code> includes the 5. <code>1..&lt;5</code> stops before it. With one end left out, the range goes as far as it can.</p>`,
      examples: [
        { code: sw`
let depth = 7
print((5...10).contains(depth))
print(5...10 ~= depth)               // the same question, shorter

let piers = ["A", "B", "C", "D"]
print(piers[1...2], piers[..<2], piers[2...])` }
      ]
    },
    {
      heading: 'Conditions separated by commas',
      html: `
        <p>In an <code>if</code>, a comma means "and also". Swift checks from left to right and stops at the first <code>false</code>. You will see this often once values can be missing.</p>`,
      examples: [
        { code: sw`
let wind = 6, tickets = 2, isOpen = true
if isOpen, wind < 15, tickets > 0 {
    print("Boarding")
}` }
      ],
      tip: '<code>&amp;&amp;</code> and <code>||</code> stop early too: in <code>a &amp;&amp; b</code>, <code>b</code> is not even looked at when <code>a</code> is false.'
    }
  ],
  exercises: [
    {
      id: 'co-price',
      title: 'Ticket by age',
      instructions: `<p>Complete <code>price</code>: under 6 is free (0), 6 to 17 costs 30, 67 and older costs 40, everyone else 60.</p>`,
      starter: sw`
func price(age: Int) -> Int {
    return 60
}
print(price(age: 12))`,
      hint: 'if age < 6 { return 0 }. A range reads well for the next one: if (6...17).contains(age)',
      solution: sw`
func price(age: Int) -> Int {
    if age < 6 {
        return 0
    } else if (6...17).contains(age) {
        return 30
    } else if age >= 67 {
        return 40
    } else {
        return 60
    }
}
print(price(age: 12))`,
      tests: sw`
test("children") { expect(price(age: 5), 0); expect(price(age: 6), 30); expect(price(age: 17), 30) }
test("adults") { expect(price(age: 18), 60); expect(price(age: 66), 60); expect(price(age: 67), 40) }`
    },
    {
      id: 'co-value',
      title: 'if as a value',
      instructions: `<p>Rewrite <code>sign</code> so that it has one <code>let text = if …</code> and no <code>var</code>.</p>`,
      starter: sw`
func sign(free: Int) -> String {
    var text = ""
    if free == 0 { text = "full" }
    if free > 0 { text = "\(free) free" }
    return text
}
print(sign(free: 3))`,
      hint: 'let text = if free == 0 { "full" } else { … }',
      solution: sw`
func sign(free: Int) -> String {
    let text = if free == 0 { "full" } else { "\(free) free" }
    return text
}
print(sign(free: 3))`,
      tests: sw`
test("full") { expect(sign(free: 0), "full") }
test("three") { expect(sign(free: 3), "3 free") }
test("no var") { avoids(#"\bvar\b"#, "Use one let."); uses(#"let\s+\w+\s*=\s*if"#, "let text = if …") }`
    }
  ],
  quiz: [
    { q: 'Which numbers are in <code>1..&lt;4</code>?', options: ['1, 2, 3, 4', '1, 2, 3', '2, 3', '2, 3, 4'], answer: 1, explain: '<code>..&lt;</code> leaves out the end. <code>1...4</code> would include the 4.' },
    { q: 'What does a comma mean in <code>if isOpen, wind &lt; 15 { }</code>?', options: ['Both must be true', 'One is enough', 'Two separate ifs', 'It is a tuple'], answer: 0, explain: 'It works like <code>&amp;&amp;</code>, and becomes really useful together with optionals.' },
    { q: '<code>let n = 0; if n { }</code>. What happens?', options: ['The block is skipped, because 0 is false', 'The block runs', 'It does not compile', 'A warning'], answer: 2, explain: 'Only <code>Bool</code> is a condition. Write <code>if n == 0</code>.' },
    { q: '<code>let t = if ready { "go" }</code>. What is missing?', options: ['The round brackets', 'The <code>else</code> branch', '<code>return</code>', 'Nothing'], answer: 1, explain: 'If <code>ready</code> were false, <code>t</code> would have no value. Swift does not allow that.' }
  ],
  project: {
    id: 'co-gate',
    title: 'Project: the harbour gate',
    instructions: `<p><code>mayLeave(wind:length:hasRadio:)</code> decides if a boat may leave. Up to 8 m/s everybody may. Above 8 and up to 15, only boats of at least 10 metres that have a radio. Above 15 nobody. Then write <code>answer(…)</code>, which gives <code>go</code> or <code>wait</code> with the function above.</p>`,
    starter: sw`
func mayLeave(wind: Int, length: Double, hasRadio: Bool) -> Bool {
    return false
}
func answer(wind: Int, length: Double, hasRadio: Bool) -> String {
    return ""
}
print(answer(wind: 12, length: 11.5, hasRadio: true))`,
    hint: 'Check the simple cases first: wind <= 8 is true, wind > 15 is false. What is left is length >= 10 && hasRadio.',
    solution: sw`
func mayLeave(wind: Int, length: Double, hasRadio: Bool) -> Bool {
    if wind <= 8 { return true }
    if wind > 15 { return false }
    return length >= 10 && hasRadio
}
func answer(wind: Int, length: Double, hasRadio: Bool) -> String {
    mayLeave(wind: wind, length: length, hasRadio: hasRadio) ? "go" : "wait"
}
print(answer(wind: 12, length: 11.5, hasRadio: true))`,
    tests: sw`
test("calm") { expect(mayLeave(wind: 8, length: 3, hasRadio: false), true) }
test("fresh") {
    expect(mayLeave(wind: 12, length: 10, hasRadio: true), true)
    expect(mayLeave(wind: 12, length: 10, hasRadio: false), false)
    expect(mayLeave(wind: 15, length: 9.9, hasRadio: true), false)
}
test("storm") { expect(mayLeave(wind: 16, length: 80, hasRadio: true), false) }
test("the answer") { expect(answer(wind: 3, length: 4, hasRadio: false), "go"); expect(answer(wind: 20, length: 4, hasRadio: true), "wait") }`
  }
});
