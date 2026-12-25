window.LESSONS.push({
  id: 'scope',
  title: 'Scope, Nested Functions and Overloads',
  summary: 'Where a name is known, helpers inside a function, and one name for several types.',
  sections: [
    {
      heading: 'Curly brackets are walls',
      html: `
        <p>A name that is made inside <code>{ }</code> is known only there. Names from outside are visible inside.</p>`,
      examples: [
        { code: sw`
let harbour = "Swift Harbour"
if true {
    let pier = 4
    print(harbour, pier)
}
do {                       // a block just for the scope
    let pier = 9
    print(pier)
}` },
        { expectError: true, code: sw`
for boat in ["Heron", "Tern"] {
    let message = "Hello \(boat)"
    print(message)
}
print(message)` }
      ]
    },
    {
      heading: 'Shadowing',
      html: `
        <p>Inside a block, you may use the same name again. The inner one then hides the outer one. That is useful with optionals, and confusing elsewhere.</p>`,
      examples: [
        { code: sw`
let wind = 14
func report() {
    let wind = 3
    print("inside:", wind)
}
report()
print("outside:", wind)` }
      ]
    },
    {
      heading: 'Functions inside functions',
      html: `
        <p>A helper that nobody else needs can live inside. It sees the names of the outer function, and can even change its variables.</p>`,
      examples: [
        { code: sw`
func bill(tickets: Int, coffees: Int) -> Int {
    var sum = 0
    func add(_ count: Int, at price: Int) {
        sum += count * price
    }
    add(tickets, at: 60)
    add(coffees, at: 35)
    return sum
}
print(bill(tickets: 2, coffees: 3))` }
      ]
    },
    {
      heading: 'Same name, other types',
      html: `
        <p><b>Overloading</b> means: several functions with one name. The compiler picks the one whose types fit, even by the type of the result.</p>`,
      examples: [
        { code: sw`
func describe(_ n: Int) -> String { "the number \(n)" }
func describe(_ s: String) -> String { "the text \(s)" }
func describe(_ list: [Int]) -> String { "\(list.count) numbers" }

print(describe(4))
print(describe("4"))
print(describe([4, 5]))` }
      ]
    },
    {
      heading: 'Functions that call themselves',
      html: `
        <p>A recursive function needs one case that ends it. Without that case, the memory for open calls runs out, and the program stops with a <b>stack overflow</b>.</p>`,
      examples: [
        { code: sw`
func countdown(_ n: Int) {
    guard n > 0 else { print("cast off!"); return }
    print(n)
    countdown(n - 1)
}
countdown(3)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sc-wall',
      title: 'Out of reach',
      instructions: `<p>The last line cannot see <code>best</code>. Repair it without printing inside the loop.</p>`,
      starter: sw`
let speeds = [12, 25, 18]
for s in speeds {
    var best = 0
    if s > best { best = s }
}
print(best)`,
      hint: 'Which block does best live in? It would also start at 0 in every round.',
      solution: sw`
let speeds = [12, 25, 18]
var best = 0
for s in speeds {
    if s > best { best = s }
}
print(best)`,
      tests: sw`
test("the output") { expect(output, "25") }`
    },
    {
      id: 'sc-over',
      title: 'One name, two types',
      instructions: `<p>Add a second function <code>area</code> with one <code>Double</code> for the side of a square. The first one stays.</p>`,
      starter: sw`
func area(_ width: Double, _ height: Double) -> Double { width * height }`,
      hint: 'func area(_ side: Double) -> Double. It can use the first function.',
      solution: sw`
func area(_ width: Double, _ height: Double) -> Double { width * height }
func area(_ side: Double) -> Double { area(side, side) }`,
      tests: sw`
test("both") { expect(area(2, 3), 6); expect(area(4), 16) }`
    }
  ],
  quiz: [
    { q: 'Where is a constant known that was made inside of an <code>if</code>?', options: ['Only inside this block', 'In the whole function', 'In the whole file', 'Nowhere'], answer: 0, explain: 'Every pair of curly brackets is a scope.' },
    { q: 'What can a nested function see?', options: ['Only its own parameters', 'Also the names of the function around it', 'Nothing from outside', 'Only constants'], answer: 1, explain: 'It may even change variables of the outer function.' },
    { q: 'Two functions are called <code>area</code>, with different parameters. Is that allowed?', options: ['No', 'Yes, the compiler chooses by the types and labels', 'Only in different files', 'Only with different results'], answer: 1, explain: 'This is called overloading.' },
    { q: 'What happens if a recursive function never ends?', options: ['It gets slower', 'It returns 0', 'The program stops with a stack overflow', 'The compiler rejects it every time'], answer: 2, explain: 'Every open call takes memory. The compiler warns only in very clear cases.' }
  ],
  project: {
    id: 'sc-receipt',
    title: 'Project: the receipt',
    instructions: `<p>Write <code>receipt(_ prices: [Int]) -&gt; String</code>. It holds a nested function <code>line(_ text: String)</code> that adds a text and a line break to a variable <code>result</code>. The receipt has a line <code>item N: P kr</code> for each price (counted from 1), and at the end <code>total: T kr</code>. There is <b>no</b> line break after the last line.</p>`,
    starter: sw`
func receipt(_ prices: [Int]) -> String {
    var result = ""
    return result
}
print(receipt([60, 35]))`,
    hint: 'In line(): if !result.isEmpty { result += "\\n" }, then result += text.',
    solution: sw`
func receipt(_ prices: [Int]) -> String {
    var result = ""
    func line(_ text: String) {
        if !result.isEmpty { result += "\n" }
        result += text
    }
    var total = 0
    for (index, price) in prices.enumerated() {
        line("item \(index + 1): \(price) kr")
        total += price
    }
    line("total: \(total) kr")
    return result
}
print(receipt([60, 35]))`,
    tests: sw`
test("two items") { expect(receipt([60, 35]), "item 1: 60 kr\nitem 2: 35 kr\ntotal: 95 kr") }
test("no items") { expect(receipt([]), "total: 0 kr") }
test("a nested function") { uses(#"func\s+receipt[\s\S]*func\s+line"#, "Put func line inside of receipt.") }`
  }
});
