window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers and Booleans',
  summary: 'Whole numbers, decimal numbers, no silent mixing, and what happens when a number is too big.',
  sections: [
    {
      heading: 'Int and Double',
      html: `
        <p><code>Int</code> counts. <code>Double</code> measures. A number with a dot is a <code>Double</code>, without one it is an <code>Int</code>.</p>`,
      examples: [
        { code: sw`
let seats = 42
let length = 12.5
print(7 / 2, 7 % 2)      // whole numbers: 3, and 1 left over
print(7.0 / 2)           // decimals: 3.5
print(1_000_000)         // underscores are only for the eye` }
      ]
    },
    {
      heading: 'Swift never mixes types for you',
      html: `
        <p>In many languages <code>Int</code> times <code>Double</code> works silently. In Swift you say what you want. That looks like more work, but no digits disappear behind your back.</p>`,
      examples: [
        { expectError: true, code: sw`
let tickets = 3
let price = 12.5
print(tickets * price)` },
        { code: sw`
let tickets = 3
let price = 12.5
print(Double(tickets) * price)
print(Int(12.9))                 // cuts off, does not round
print(Int((12.9).rounded()))` }
      ]
    },
    {
      heading: 'Too big stops the program',
      html: `
        <p>Every number type has a smallest and a largest value. If a result does not fit, the program stops at once. A wrong number that goes on through your bank account would be worse.</p>
        <p>When you really want it to wrap around, say so with <code>&amp;+</code>, <code>&amp;-</code> or <code>&amp;*</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
var level: Int8 = 127            // Int8 holds -128 to 127
print(level)
level += 1
print("never reached")` },
        { code: sw`
let level: Int8 = 127
print(level &+ 1)
let (sum, tooBig) = level.addingReportingOverflow(1)
print(sum, tooBig)` }
      ]
    },
    {
      heading: 'How big is Int?',
      html: `
        <p>On a Mac or an iPhone, <code>Int</code> has 64 bits and reaches past 9 quintillion. The compiler in this page makes programs for WebAssembly, and there <code>Int</code> has 32 bits, about 2 billion. <code>Int64</code> has 64 bits everywhere.</p>`,
      examples: [
        { code: sw`
print(Int.max)          // on a Mac: 9223372036854775807
print(Int64.max)
print(UInt8.min, UInt8.max)` }
      ]
    },
    {
      heading: 'Decimals are not exact',
      html: `
        <p>A <code>Double</code> stores binary fractions, and 0.1 has no exact one. For money, count in the smallest unit with whole numbers.</p>`,
      examples: [
        { code: sw`
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
let price = 1995                 // øre, not kroner
print("\(price / 100),\(price % 100) kr")` }
      ]
    },
    {
      heading: 'Booleans',
      html: `
        <p><code>Bool</code> is <code>true</code> or <code>false</code>, and nothing else. A number is never a condition. <code>&amp;&amp;</code> means and, <code>||</code> means or, <code>!</code> means not.</p>`,
      examples: [
        { code: sw`
let wind = 14
let open = wind < 20
let calm = wind < 5
print(open, calm)
print(open && !calm, open || calm)
var light = false
light.toggle()
print(light)` }
      ],
      tip: 'Reading a mix of <code>&amp;&amp;</code> and <code>||</code> is hard. Put brackets around the parts, even where Swift does not need them.'
    }
  ],
  exercises: [
    {
      id: 'nu-split',
      title: 'Fair shares',
      instructions: `<p>17 fish for 5 cats. Print how many each cat gets and how many are left: <code>3 each, 2 left</code>. Calculate both with the constants.</p>`,
      starter: sw`
let fish = 17
let cats = 5
print("each, left")`,
      hint: '/ divides whole numbers, % gives the rest.',
      solution: sw`
let fish = 17
let cats = 5
print("\(fish / cats) each, \(fish % cats) left")`,
      tests: sw`
test("the output") { expect(output, "3 each, 2 left") }
test("calculated") { uses("fish % cats", "The rest comes from %.") }`
    },
    {
      id: 'nu-average',
      title: 'The average',
      instructions: `<p><code>average</code> must return a decimal number: for 7 and 2 it is <code>3.5</code>. Repair the calculation.</p>`,
      starter: sw`
func average(_ total: Int, _ count: Int) -> Double {
    return Double(total / count)
}
print(average(7, 2))`,
      hint: 'Convert first, then divide. After an Int division the decimals are already gone.',
      solution: sw`
func average(_ total: Int, _ count: Int) -> Double {
    return Double(total) / Double(count)
}
print(average(7, 2))`,
      tests: sw`
test("7 and 2") { expect(average(7, 2), 3.5) }
test("10 and 4") { expect(average(10, 4), 2.5) }`
    }
  ],
  quiz: [
    { q: 'What is <code>7 / 2</code> in Swift?', options: ['<code>3</code>', '<code>3.5</code>', '<code>4</code>', 'An error'], answer: 0, explain: 'Two whole numbers give a whole number. The rest is cut off.' },
    { q: '<code>Int(9.99)</code> gives', options: ['<code>10</code>', '<code>9</code>', '<code>9.99</code>', 'an error'], answer: 1, explain: 'It cuts off. Use <code>.rounded()</code> first if you want to round.' },
    { q: 'An <code>Int8</code> holds 127 and you add 1. What happens?', options: ['It becomes -128', 'It becomes 128', 'The program stops', 'Nothing'], answer: 2, explain: 'Overflow is an error. <code>&amp;+</code> wraps around, if you really want it.' },
    { q: 'Why is <code>3 * 1.5</code> allowed, but <code>n * 1.5</code> with <code>let n = 3</code> not?', options: ['It is a bug', 'A bare 3 can become a Double, but <code>n</code> is already an Int', '<code>n</code> is too small', 'Constants cannot be multiplied'], answer: 1, explain: 'A number written in the code takes the type that is needed. A name has a fixed type.' }
  ],
  project: {
    id: 'nu-ferry',
    title: 'Project: the ferry fare',
    instructions: `<p>A crossing costs 4995 øre for an adult and half of that for a child, rounded down. Complete <code>fare</code>, which returns the total in øre, and <code>kroner</code>, which turns øre into a text such as <code>124,87 kr</code>. Mind the zero in <code>50,05 kr</code>.</p>`,
    starter: sw`
func fare(adults: Int, children: Int) -> Int {
    return 0
}
func kroner(_ ore: Int) -> String {
    return "\(ore)"
}
print(kroner(fare(adults: 2, children: 1)))`,
    hint: 'let rest = ore % 100. If rest < 10, a "0" has to go in front of it: rest < 10 ? "0\\(rest)" : "\\(rest)"',
    solution: sw`
func fare(adults: Int, children: Int) -> Int {
    let adult = 4995
    let child = adult / 2
    return adults * adult + children * child
}
func kroner(_ ore: Int) -> String {
    let rest = ore % 100
    let digits = rest < 10 ? "0\(rest)" : "\(rest)"
    return "\(ore / 100),\(digits) kr"
}
print(kroner(fare(adults: 2, children: 1)))`,
    tests: sw`
test("the fare") { expect(fare(adults: 2, children: 1), 12487); expect(fare(adults: 0, children: 3), 7491) }
test("as text") { expect(kroner(12487), "124,87 kr"); expect(kroner(5005), "50,05 kr"); expect(kroner(300), "3,00 kr") }`
  }
});
