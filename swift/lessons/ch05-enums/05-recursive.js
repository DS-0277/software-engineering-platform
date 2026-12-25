window.LESSONS.push({
  id: 'recursive-enums',
  title: 'Recursive Enums',
  summary: 'Crates that hold crates: menus, folders, sums.',
  sections: [
    {
      heading: 'A thing that contains itself',
      html: `
        <p>A crate holds tools, or it holds other crates. A sum is a number, or the sum of two sums. An enum can describe this if a case may contain the enum itself. The word <code>indirect</code> makes that possible.</p>
        <p><code>indirect</code> stores the inside in its own place in memory. Without it, the compiler could not say how big the value is.</p>`,
      examples: [
        { code: sw`
indirect enum Crate {
    case tools(Int)
    case crates([Crate])
}
let load = Crate.crates([.tools(4), .crates([.tools(1), .tools(2)])])
print(load)` },
        { expectError: true, code: sw`
enum Sum {
    case number(Int)
    case add(Sum, Sum)
}
print(Sum.number(1))` }
      ]
    },
    {
      heading: 'The function has the same shape',
      html: `
        <p>One case ends it, the other calls the function again. Data and code look alike, and that makes it easy to get right.</p>`,
      examples: [
        { code: sw`
indirect enum Crate {
    case tools(Int)
    case crates([Crate])

    var count: Int {
        switch self {
        case .tools(let n): return n
        case .crates(let inside):
            var sum = 0
            for crate in inside { sum += crate.count }
            return sum
        }
    }
    var depth: Int {
        switch self {
        case .tools: 1
        case .crates(let inside): 1 + (inside.map { $0.depth }.max() ?? 0)
        }
    }
}
let load = Crate.crates([.tools(4), .crates([.tools(1), .tools(2)])])
print(load.count, load.depth)` }
      ]
    },
    {
      heading: 'A little calculator',
      html: `
        <p>This is how programs read programs: a text becomes a tree, and the tree is worked out.</p>`,
      examples: [
        { code: sw`
indirect enum Expression {
    case number(Int)
    case add(Expression, Expression)
    case times(Expression, Expression)

    var value: Int {
        switch self {
        case .number(let n): n
        case let .add(a, b): a.value + b.value
        case let .times(a, b): a.value * b.value
        }
    }
    var text: String {
        switch self {
        case .number(let n): "\(n)"
        case let .add(a, b): "(\(a.text) + \(b.text))"
        case let .times(a, b): "\(a.text) * \(b.text)"
        }
    }
}
let e = Expression.times(.number(2), .add(.number(3), .number(4)))
print(e.text, "=", e.value)` }
      ],
      tip: 'You may also write <code>indirect</code> in front of single cases only.'
    }
  ],
  exercises: [
    {
      id: 're-count',
      title: 'How many files?',
      instructions: `<p>Complete <code>files</code>: a file counts as 1, a folder is the sum of its contents.</p>`,
      starter: sw`
indirect enum Node {
    case file(String)
    case folder(String, [Node])

    var files: Int {
        0
    }
}`,
      hint: 'In the folder: var sum = 0; for node in nodes { sum += node.files }; return sum',
      solution: sw`
indirect enum Node {
    case file(String)
    case folder(String, [Node])

    var files: Int {
        switch self {
        case .file: return 1
        case .folder(_, let nodes):
            var sum = 0
            for node in nodes { sum += node.files }
            return sum
        }
    }
}`,
      tests: sw`
test("a file") { expect(Node.file("a").files, 1) }
test("nested") { expect(Node.folder("x", [.file("a"), .folder("y", [.file("b"), .file("c")]), .folder("z", [])]).files, 3) }`
    },
    {
      id: 're-minus',
      title: 'One more case',
      instructions: `<p>Teach the calculator to subtract: add <code>minus</code> and its value.</p>`,
      starter: sw`
indirect enum Expression {
    case number(Int)
    case add(Expression, Expression)

    var value: Int {
        switch self {
        case .number(let n): n
        case let .add(a, b): a.value + b.value
        }
    }
}`,
      hint: 'Add the case first. The compiler then shows you where something is missing.',
      solution: sw`
indirect enum Expression {
    case number(Int)
    case add(Expression, Expression)
    case minus(Expression, Expression)

    var value: Int {
        switch self {
        case .number(let n): n
        case let .add(a, b): a.value + b.value
        case let .minus(a, b): a.value - b.value
        }
    }
}`,
      tests: sw`
test("minus") { expect(Expression.minus(.number(9), .add(.number(2), .number(3))).value, 4) }`
    }
  ],
  quiz: [
    { q: 'What does <code>indirect</code> allow?', options: ['Slower code', 'A case that contains the enum itself', 'Several raw values', 'Hidden cases'], answer: 1, explain: 'The inner value is stored somewhere else, so the size is known.' },
    { q: 'What does every recursive function need?', options: ['A loop', '<code>indirect</code>', 'A case that ends without calling itself', 'A default value'], answer: 2, explain: 'In the tree, those are the leaves: a file, a number, a dish.' },
    { q: 'Which data is naturally recursive?', options: ['A date', 'A price', 'A folder that contains folders', 'A signal'], answer: 2, explain: 'Menus, comments with answers and formulas are other examples.' },
    { q: 'What is <code>2 * (3 + 4)</code> as a tree?', options: ['<code>times</code> at the top, with a number and an <code>add</code> below it', '<code>add</code> at the top', 'A list of five signs', 'Two numbers'], answer: 0, explain: 'What is calculated last stands at the top.' }
  ],
  project: {
    id: 're-menu',
    title: 'Project: the menu tree',
    instructions: `<p>A ferry's menu has dishes with prices, and groups with a title and more entries inside. Write <code>indirect enum Menu</code> with <code>dish(String, price: Int)</code> and <code>group(String, [Menu])</code> and:</p>
      <ul><li><code>cheapest</code>: the lowest price as <code>Int?</code> (<code>nil</code> for an empty group)</li><li><code>lines(indent: Int = 0) -&gt; [String]</code>: each entry as a line, with two spaces per level: <code>Food</code>, <code>  Soup 60</code>, <code>  Sweet</code>, <code>    Cake 40</code></li></ul>`,
    starter: sw`
indirect enum Menu {
    case dish(String, price: Int)
}`,
    hint: 'cheapest of a group: entries.compactMap { $0.cheapest }.min(). lines: one for the title, then append(contentsOf: entry.lines(indent: indent + 1)).',
    solution: sw`
indirect enum Menu {
    case dish(String, price: Int)
    case group(String, [Menu])

    var cheapest: Int? {
        switch self {
        case .dish(_, let price): price
        case .group(_, let entries): entries.compactMap { $0.cheapest }.min()
        }
    }
    func lines(indent: Int = 0) -> [String] {
        let space = String(repeating: "  ", count: indent)
        switch self {
        case let .dish(name, price):
            return ["\(space)\(name) \(price)"]
        case let .group(title, entries):
            var all = ["\(space)\(title)"]
            for entry in entries {
                all.append(contentsOf: entry.lines(indent: indent + 1))
            }
            return all
        }
    }
}`,
    tests: sw`
let menu = Menu.group("Food", [.dish("Soup", price: 60), .group("Sweet", [.dish("Cake", price: 40)])])
test("cheapest") { expect(menu.cheapest, 40); expect(Menu.group("Empty", []).cheapest == nil, "There is no dish.") }
test("lines") { expect(menu.lines(), ["Food", "  Soup 60", "  Sweet", "    Cake 40"]) }`
  }
});
