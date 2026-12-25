window.LESSONS.push({
  id: 'closure-syntax',
  title: 'Closure Syntax',
  summary: 'One function, six ways to write it, from long to very short.',
  sections: [
    {
      heading: 'The long form',
      html: `
        <p>A closure is a function without a name, written where it is needed. Parameters and result stand <b>inside</b> the brackets, and <code>in</code> separates them from the body.</p>`,
      examples: [
        { code: sw`
let boats = ["Osprey", "Tern", "Heron"]
let byLength = boats.sorted(by: { (a: String, b: String) -> Bool in
    return a.count < b.count
})
print(byLength)` }
      ]
    },
    {
      heading: 'Leaving things out',
      html: `
        <p>Swift knows from <code>sorted</code> which types will come. Step by step, you may leave out what is already clear.</p>
        <p><code>$0</code> is the first parameter, <code>$1</code> the second. That is fine for one short line. As soon as somebody has to think, give the parameters names.</p>`,
      examples: [
        { code: sw`
let boats = ["Osprey", "Tern", "Heron"]
print(boats.sorted(by: { (a, b) in return a.count < b.count }))   // no types
print(boats.sorted(by: { a, b in a.count < b.count }))            // no return
print(boats.sorted(by: { $0.count < $1.count }))                  // no names
print(boats.sorted { $0.count < $1.count })                       // no brackets
print(boats.sorted(by: <))                                        // just the operator` }
      ]
    },
    {
      heading: 'Trailing closures',
      html: `
        <p>If the last argument is a closure, it may stand behind the round brackets. If it is the only argument, the brackets go away entirely. With several closures, the further ones keep their labels.</p>`,
      examples: [
        { code: sw`
func load(_ name: String, onDone: (Int) -> Void, onError: (String) -> Void) {
    if name.isEmpty { onError("no name") } else { onDone(name.count) }
}
load("chart") { size in
    print("loaded", size)
} onError: { text in
    print("failed:", text)
}
load("") { print($0) } onError: { print("failed:", $0) }` }
      ]
    },
    {
      heading: 'Closures with several lines',
      html: `
        <p>Then <code>return</code> is needed again, and usually names as well.</p>`,
      examples: [
        { code: sw`
let labels = [3, 12, 40].map { depth in
    if depth < 5 { return "shallow" }
    return depth < 20 ? "medium" : "deep"
}
print(labels)` }
      ]
    },
    {
      heading: 'When Swift needs help',
      html: `
        <p>Now and then the compiler cannot work out the type. Then write it: the result after <code>-&gt;</code>, or the type of the constant.</p>`,
      examples: [
        { code: sw`
let half: (Double) -> Double = { $0 / 2 }
let read = { (text: String) -> Int? in Int(text) }
print(half(5), read("7") as Any)` }
      ],
      tip: 'In an <code>if</code> or <code>guard</code> condition, keep the round brackets: <code>if boats.contains(where: { $0.isEmpty })</code>. Otherwise the curly bracket looks like the start of the block.'
    }
  ],
  exercises: [
    {
      id: 'cs-sort',
      title: 'Backwards by length',
      instructions: `<p>Sort the names so that the longest comes first. Use a trailing closure with <code>$0</code> and <code>$1</code>.</p>`,
      starter: sw`
let names = ["Tern", "Osprey", "Heron"]
let sorted = names
print(sorted)`,
      hint: 'names.sorted { $0.count > $1.count }',
      solution: sw`
let names = ["Tern", "Osprey", "Heron"]
let sorted = names.sorted { $0.count > $1.count }
print(sorted)`,
      tests: sw`
test("the order") { expect(sorted, ["Osprey", "Heron", "Tern"]) }
test("short form") { uses(#"\$0[\s\S]*\$1"#, "Use $0 and $1.") }`
    },
    {
      id: 'cs-long',
      title: 'Give it names',
      instructions: `<p>This line works, but nobody understands it. Rewrite the closure with the names <code>price</code> and <code>rate</code>.</p>`,
      starter: sw`
let add: (Double, Double) -> Double = { $0 + $0 * $1 / 100 }
print(add(200, 25))`,
      hint: '{ price, rate in … }',
      solution: sw`
let add: (Double, Double) -> Double = { price, rate in price + price * rate / 100 }
print(add(200, 25))`,
      tests: sw`
test("the result") { expect(add(200, 25), 250); expect(add(80, 0), 80) }
test("names") { uses(#"\{\s*\(?price\s*,\s*rate\)?\s+in"#, "Start with { price, rate in"); avoids(#"\$\d"#, "No $0 any more.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>in</code> separate?', options: ['Two closures', 'The parameters from the body', 'The body from the result', 'Nothing'], answer: 1, explain: '<code>{ a, b in a &lt; b }</code>.' },
    { q: 'What is <code>$1</code>?', options: ['The first parameter', 'The second parameter', 'One dollar', 'The result'], answer: 1, explain: 'Counting starts at <code>$0</code>.' },
    { q: 'When may you leave out the round brackets of a call?', options: ['When a trailing closure is the only argument', 'Always', 'Never', 'When there are two arguments'], answer: 0, explain: '<code>boats.sorted { … }</code>.' },
    { q: '<code>boats.sorted(by: &lt;)</code>. Why does that work?', options: ['It is a special rule for <code>sorted</code>', 'An operator is a function, and its type fits', '<code>&lt;</code> is a closure', 'It does not work'], answer: 1, explain: '<code>&lt;</code> for texts has the type <code>(String, String) -&gt; Bool</code>.' }
  ],
  project: {
    id: 'cs-own',
    title: 'Project: your own repeat',
    instructions: `<p>Write two functions that take closures:</p>
      <ul><li><code>times(_ n: Int, do work: (Int) -&gt; Void)</code>: runs <code>work</code> with 1, 2, 3 up to n</li><li><code>measure(_ name: String, _ work: () -&gt; Int) -&gt; String</code>: gives <code>NAME: RESULT</code></li></ul>
      <p>Then print the 7 times table up to 5 with <code>times</code>, one line for each, like <code>3 x 7 = 21</code>.</p>`,
    starter: sw`
`,
    hint: 'times(5) { print("\\($0) x 7 = \\($0 * 7)") }. Mind n = 0: for i in 1...n would crash then.',
    solution: sw`
func times(_ n: Int, do work: (Int) -> Void) {
    for i in stride(from: 1, through: n, by: 1) { work(i) }
}
func measure(_ name: String, _ work: () -> Int) -> String {
    "\(name): \(work())"
}
times(5) { print("\($0) x 7 = \($0 * 7)") }`,
    tests: sw`
test("the table") { expect(outputLines, ["1 x 7 = 7", "2 x 7 = 14", "3 x 7 = 21", "4 x 7 = 28", "5 x 7 = 35"]) }
test("times") { var seen: [Int] = []; times(3) { seen.append($0) }; expect(seen, [1, 2, 3]); times(0) { _ in seen.append(9) }; expect(seen.count, 3, "times(0) should do nothing.") }
test("measure") { expect(measure("sum") { 1 + 2 }, "sum: 3") }`
  }
});
