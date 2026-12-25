window.LESSONS.push({
  id: 'function-values',
  title: 'Functions as Values',
  summary: 'Put a function into a variable, hand it over, get one back.',
  sections: [
    {
      heading: 'A function has a type too',
      html: `
        <p>Without brackets, the name of a function is a value. Its type says what goes in and what comes out: <code>(Int) -&gt; Int</code>.</p>`,
      examples: [
        { code: sw`
func double(_ n: Int) -> Int { n * 2 }
func square(_ n: Int) -> Int { n * n }

var work: (Int) -> Int = double
print(work(7))
work = square
print(work(7))
print(type(of: work))` }
      ]
    },
    {
      heading: 'Handing one over',
      html: `
        <p>A function that takes another function leaves one part of its work open. The caller fills it in.</p>`,
      examples: [
        { code: sw`
func report(_ depths: [Int], as format: (Int) -> String) {
    for d in depths { print(format(d), terminator: "  ") }
    print()
}
func metres(_ n: Int) -> String { "\(n) m" }
func feet(_ n: Int) -> String { "\(n * 328 / 100) ft" }

report([3, 10], as: metres)
report([3, 10], as: feet)` }
      ]
    },
    {
      heading: 'Getting one back',
      html: `
        <p>A function may also build another function and return it.</p>`,
      examples: [
        { code: sw`
func multiplier(by factor: Int) -> (Int) -> Int {
    func multiply(_ n: Int) -> Int { n * factor }
    return multiply
}
let triple = multiplier(by: 3)
print(triple(5), multiplier(by: 10)(5))` }
      ]
    },
    {
      heading: 'Methods and initializers work as well',
      html: `
        <p><code>String.init</code> is a function from a value to a text. <code>"abc".hasPrefix</code> is a function that already knows its text.</p>`,
      examples: [
        { code: sw`
let texts = [1, 2, 3].map(String.init)
print(texts)

let boats = ["MS Heron", "SY Tern", "MS Kong"]
let startsWith = "MS Heron".hasPrefix
print(startsWith("MS"), boats.map(\.count))` }
      ]
    },
    {
      heading: 'A table of functions',
      html: `
        <p>Because they are values, you can keep functions in arrays and dictionaries.</p>
        <p>The short form in curly brackets is a <b>closure</b>. The next lesson takes it apart.</p>`,
      examples: [
        { code: sw`
let rules: [String: (Double) -> Double] = [
    "adult": { $0 },
    "child": { $0 / 2 },
]
if let rule = rules["child"] { print(rule(60)) }` }
      ],
      tip: 'A type name for a function type makes signatures readable: <code>typealias Rule = (Double) -&gt; Double</code>.'
    }
  ],
  exercises: [
    {
      id: 'fv-twice',
      title: 'Do it twice',
      instructions: `<p>Write <code>twice(_ work: (Int) -&gt; Int, _ n: Int) -&gt; Int</code>, which applies a function two times.</p>`,
      starter: sw`
func add5(_ n: Int) -> Int { n + 5 }`,
      hint: 'work(work(n))',
      solution: sw`
func add5(_ n: Int) -> Int { n + 5 }

func twice(_ work: (Int) -> Int, _ n: Int) -> Int {
    work(work(n))
}`,
      tests: sw`
test("add 5 twice") { expect(twice(add5, 1), 11) }
test("another function") { expect(twice({ $0 * $0 }, 3), 81) }`
    },
    {
      id: 'fv-pick',
      title: 'Choose the rule',
      instructions: `<p><code>discount(for age:)</code> should <b>return a function</b>: under 18 one that halves a price, otherwise one that leaves it as it is.</p>`,
      starter: sw`
func half(_ price: Int) -> Int { price / 2 }
func full(_ price: Int) -> Int { price }`,
      hint: 'func discount(for age: Int) -> (Int) -> Int',
      solution: sw`
func half(_ price: Int) -> Int { price / 2 }
func full(_ price: Int) -> Int { price }

func discount(for age: Int) -> (Int) -> Int {
    if age < 18 { return half }
    return full
}`,
      tests: sw`
test("both") { expect(discount(for: 10)(60), 30); expect(discount(for: 30)(60), 60) }`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>func f(_ a: Int, _ b: Int) -&gt; Bool</code>?', options: ['<code>(Int, Int) -&gt; Bool</code>', '<code>Bool</code>', '<code>(Int) -&gt; Bool</code>', '<code>Function</code>'], answer: 0, explain: 'What goes in, an arrow, what comes out.' },
    { q: 'What is the difference between <code>f</code> and <code>f()</code>?', options: ['None', '<code>f</code> is the function itself, <code>f()</code> runs it', '<code>f()</code> is the type', '<code>f</code> runs it later'], answer: 1, explain: 'Without brackets nothing is run.' },
    { q: '<code>(Int) -&gt; (Int) -&gt; Int</code> is', options: ['an error', 'a function that returns a function', 'a function with two parameters', 'a tuple'], answer: 1, explain: 'Read it from the left: an <code>Int</code> goes in, and <code>(Int) -&gt; Int</code> comes out.' },
    { q: 'Why hand a function to another function?', options: ['To save memory', 'So that the caller decides about one part of the work', 'Because loops are forbidden', 'To make it private'], answer: 1, explain: '<code>sort</code>, <code>map</code> and <code>filter</code> all work this way.' }
  ],
  project: {
    id: 'fv-pipe',
    title: 'Project: a pipeline of steps',
    instructions: `<p>A text goes through several steps: trimmed, capitals, an exclamation mark. Write <code>typealias Step = (String) -&gt; String</code> and two functions:</p>
      <ul><li><code>run(_ steps: [Step], on text: String) -&gt; String</code>: one after the other</li><li><code>combine(_ steps: Step...) -&gt; Step</code>: makes <b>one</b> step out of many</li></ul>
      <p>Then build <code>shout</code> from <code>upper</code> and <code>mark</code> with <code>combine</code>.</p>`,
    starter: sw`
func upper(_ s: String) -> String { s.uppercased() }
func mark(_ s: String) -> String { s + "!" }`,
    hint: 'In combine, a nested function can call run(steps, on: text). Return that nested function.',
    solution: sw`
func upper(_ s: String) -> String { s.uppercased() }
func mark(_ s: String) -> String { s + "!" }

typealias Step = (String) -> String

func run(_ steps: [Step], on text: String) -> String {
    var result = text
    for step in steps { result = step(result) }
    return result
}
func combine(_ steps: Step...) -> Step {
    func all(_ text: String) -> String { run(steps, on: text) }
    return all
}
let shout = combine(upper, mark)
print(shout("ahoy"))`,
    tests: sw`
test("run") { expect(run([upper, mark, mark], on: "hi"), "HI!!"); expect(run([], on: "hi"), "hi") }
test("combine") { expect(combine(mark, upper, mark)("a"), "A!!") }
test("shout") { expect(shout("ahoy"), "AHOY!") }`
  }
});
