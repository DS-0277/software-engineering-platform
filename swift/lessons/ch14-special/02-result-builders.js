window.LESSONS.push({
  id: 'result-builders',
  title: 'Result Builders',
  summary: 'Lists written like code: how SwiftUI\'s braces work.',
  sections: [
    {
      heading: 'Lines instead of commas',
      html: `
        <p>In SwiftUI, views stand below each other in curly brackets, without commas and without <code>return</code>. That is not a special language. A <b>result builder</b> collects the lines and makes one thing of them.</p>`,
      examples: [
        { code: sw`
@resultBuilder
struct SignBuilder {
    static func buildBlock(_ lines: String...) -> String { lines.joined(separator: "\n") }
}
func sign(@SignBuilder _ content: () -> String) -> String { "----\n" + content() + "\n----" }

print(sign {
    "SWIFT HARBOUR"
    "open 6 to 22"
})` }
      ]
    },
    {
      heading: 'What the compiler makes of it',
      html: `
        <p>Each line becomes a hidden constant. At the end, all go into <code>buildBlock</code>. The closure above is really this:</p>`,
      examples: [
        { code: sw`
@resultBuilder
struct SignBuilder {
    static func buildBlock(_ lines: String...) -> String { lines.joined(separator: "\n") }
}
let text: String = {
    let v0 = "SWIFT HARBOUR"
    let v1 = "open 6 to 22"
    return SignBuilder.buildBlock(v0, v1)
}()
print(text)` }
      ]
    },
    {
      heading: 'if, else and loops',
      html: `
        <p>For each form, the builder needs a method. If one is missing, the form is not allowed inside. A common trick: everything is an array on the way, and <code>buildFinalResult</code> makes the end product.</p>`,
      examples: [
        { code: sw`
@resultBuilder
struct ListBuilder {
    static func buildExpression(_ line: String) -> [String] { [line] }          // each line
    static func buildBlock(_ parts: [String]...) -> [String] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [String]?) -> [String] { part ?? [] }     // if without else
    static func buildEither(first: [String]) -> [String] { first }              // if ... else
    static func buildEither(second: [String]) -> [String] { second }
    static func buildArray(_ parts: [[String]]) -> [String] { parts.flatMap { $0 } }   // for
    static func buildFinalResult(_ all: [String]) -> String { all.joined(separator: " | ") }
}
func board(isNight: Bool, @ListBuilder _ content: (Bool) -> String) -> String { content(isNight) }

let text = board(isNight: true) { isNight in
    "Heron 08:15"
    if isNight { "lights on" }
    for pier in 1...2 { "pier \(pier)" }
}
print(text)` },
        { caption: 'Without buildOptional, no if:', expectError: true, code: sw`
@resultBuilder
struct Small { static func buildBlock(_ lines: String...) -> String { lines.joined() } }
func make(@Small _ c: () -> String) -> String { c() }
let sunny = true
print(make {
    "a"
    if sunny { "b" }
})` }
      ]
    },
    {
      heading: 'On properties and functions',
      html: `
        <p>The attribute can also stand on a function or a computed property. Then its whole body is built that way. SwiftUI's <code>var body: some View</code> does this.</p>`,
      examples: [
        { code: sw`
@resultBuilder
struct Sum { static func buildBlock(_ n: Int...) -> Int { n.reduce(0, +) } }

@Sum var weight: Int {
    40
    12
    let box = 8
    box * 2
}
print(weight)` }
      ]
    },
    {
      heading: 'Where you meet them',
      html: `
        <p>SwiftUI (<code>ViewBuilder</code>), <code>RegexBuilder</code> (lesson 6), and many libraries for HTML, tests and settings. You will read them every day and write them rarely.</p>`
    }
  ],
  exercises: [
    {
      id: 'rb-route',
      title: 'A route',
      instructions: `<p>Write <code>RouteBuilder</code>, so that the stops become a text such as <code>Bergen → Voss → Oslo</code>.</p>`,
      starter: sw`
func route(@RouteBuilder _ stops: () -> String) -> String { stops() }`,
      hint: 'static func buildBlock(_ stops: String...) -> String',
      solution: sw`
@resultBuilder
struct RouteBuilder {
    static func buildBlock(_ stops: String...) -> String { stops.joined(separator: " → ") }
}
func route(@RouteBuilder _ stops: () -> String) -> String { stops() }`,
      tests: sw`
test("three stops") { expect(route { "Bergen"; "Voss"; "Oslo" }, "Bergen → Voss → Oslo") }
test("one stop") { expect(route { "Voss" }, "Voss") }`
    },
    {
      id: 'rb-if',
      title: 'Allow if',
      instructions: `<p><code>crew</code> should also accept an <code>if</code> without <code>else</code>. Add the missing method.</p>`,
      starter: sw`
@resultBuilder
struct CrewBuilder {
    static func buildExpression(_ name: String) -> [String] { [name] }
    static func buildBlock(_ parts: [String]...) -> [String] { parts.flatMap { $0 } }
}
func crew(@CrewBuilder _ names: () -> [String]) -> [String] { names() }

func plan(isNight: Bool) -> [String] {
    crew {
        "Ada"
        if isNight { "Bo" }
    }
}`,
      hint: 'static func buildOptional(_ part: [String]?) -> [String]',
      solution: sw`
@resultBuilder
struct CrewBuilder {
    static func buildExpression(_ name: String) -> [String] { [name] }
    static func buildBlock(_ parts: [String]...) -> [String] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [String]?) -> [String] { part ?? [] }
}
func crew(@CrewBuilder _ names: () -> [String]) -> [String] { names() }

func plan(isNight: Bool) -> [String] {
    crew {
        "Ada"
        if isNight { "Bo" }
    }
}`,
      tests: sw`
test("day and night") { expect(plan(isNight: false), ["Ada"]); expect(plan(isNight: true), ["Ada", "Bo"]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>buildBlock</code> do?', options: ['It blocks the program', 'It puts the values of the lines together', 'It checks types', 'It draws a frame'], answer: 1, explain: 'Every builder needs it (or <code>buildPartialBlock</code>).' },
    { q: 'You write <code>if</code> without <code>else</code> in a builder. What must it have?', options: ['<code>buildOptional</code>', '<code>buildArray</code>', '<code>buildIf(else:)</code>', 'Nothing'], answer: 0, explain: 'For <code>if … else</code>, it is the two <code>buildEither</code> methods.' },
    { q: 'Where do you use result builders every day?', options: ['In <code>for</code> loops', 'In SwiftUI views', 'In dictionaries', 'In enums'], answer: 1, explain: 'The <code>body</code> of a view is a <code>ViewBuilder</code>.' },
    { q: 'When are the lines put together?', options: ['By a program at run time that reads the text', 'By the compiler, which turns them into normal calls', 'In Xcode only', 'By the user'], answer: 1, explain: 'That is why all types are checked as usual.' }
  ],
  project: {
    id: 'rb-menu',
    title: 'Project: a menu in braces',
    instructions: `<p>Write a builder <code>MenuBuilder</code> and a function <code>menu(_ title: String, @MenuBuilder _ content: () -&gt; [Dish]) -&gt; String</code>. A <code>Dish</code> has <code>name</code> and <code>price</code>. Allowed inside are:</p>
      <ul><li>single dishes: <code>Dish("Soup", 60)</code></li><li>a whole array of dishes</li><li><code>if</code>, <code>if … else</code> and <code>for</code></li></ul>
      <p>The result: the title, then <code>Soup ... 60 kr</code> for each dish, sorted by price, cheap ones first, joined by line breaks. Without dishes, <code>closed</code> stands below the title.</p>`,
    starter: sw`
struct Dish {
    let name: String, price: Int
    init(_ name: String, _ price: Int) { self.name = name; self.price = price }
}`,
    hint: 'Two versions of buildExpression: one for Dish, one for [Dish].',
    solution: sw`
struct Dish {
    let name: String, price: Int
    init(_ name: String, _ price: Int) { self.name = name; self.price = price }
}
@resultBuilder
struct MenuBuilder {
    static func buildExpression(_ dish: Dish) -> [Dish] { [dish] }
    static func buildExpression(_ dishes: [Dish]) -> [Dish] { dishes }
    static func buildBlock(_ parts: [Dish]...) -> [Dish] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [Dish]?) -> [Dish] { part ?? [] }
    static func buildEither(first: [Dish]) -> [Dish] { first }
    static func buildEither(second: [Dish]) -> [Dish] { second }
    static func buildArray(_ parts: [[Dish]]) -> [Dish] { parts.flatMap { $0 } }
}
func menu(_ title: String, @MenuBuilder _ content: () -> [Dish]) -> String {
    let dishes = content().sorted { $0.price < $1.price }
    let lines = dishes.isEmpty ? ["closed"] : dishes.map { "\($0.name) ... \($0.price) kr" }
    return ([title] + lines).joined(separator: "\n")
}`,
    tests: sw`
let drinks = [Dish("Tea", 25), Dish("Juice", 35)]
test("sorted") { expect(menu("Lunch") { Dish("Soup", 60); Dish("Bread", 20) }, "Lunch\nBread ... 20 kr\nSoup ... 60 kr") }
test("everything together") { let hot = true; expect(menu("All") { drinks; if hot { Dish("Soup", 60) } else { Dish("Ice", 40) }; for i in 1...2 { Dish("Cake \(i)", 10 * i) }; if !hot { Dish("No", 1) } }, "All\nCake 1 ... 10 kr\nCake 2 ... 20 kr\nTea ... 25 kr\nJuice ... 35 kr\nSoup ... 60 kr") }
test("closed") { expect(menu("Night") { }, "Night\nclosed") }`
  }
});
