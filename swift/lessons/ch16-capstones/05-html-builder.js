window.LESSONS.push({
  id: 'cap-html',
  title: 'HTML Builder',
  summary: 'Your own little language for web pages. Result builders and protocols at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>We write web pages in Swift, in a style that looks like SwiftUI. The compiler checks that everything is closed, and no foreign text can smuggle in code.</p>`,
      examples: [
        { caption: 'This is how it should look', noRun: true, code: sw`
let page = Div {
    H1("Swift Harbour")
    if isOpen { P("Open until 22:00") }
    List(["Heron", "Tern"]) { Text($0) }
}
.class("card")
print(page.render())` }
      ]
    },
    {
      heading: 'Everything is a node',
      html: `
        <p>A page is a tree: a node is a text, an element with children, or a group. That is a job for an <code>indirect enum</code> (Chapter 5).</p>`,
      examples: [
        { code: sw`
indirect enum Node {
    case text(String)
    case element(name: String, children: [Node])
    func render() -> String {
        switch self {
        case .text(let t): t
        case .element(let name, let children): "<\(name)>" + children.map { $0.render() }.joined() + "</\(name)>"
        }
    }
}
print(Node.element(name: "p", children: [.text("Ahoy "), .element(name: "b", children: [.text("sailor")])]).render())` }
      ]
    },
    {
      heading: 'Never trust a text',
      html: `
        <p>If a guest types the name <code>&lt;script&gt;…</code>, this must not become part of the page. So every text is <b>escaped</b>: <code>&amp;</code> becomes <code>&amp;</code>, <code>&lt;</code> becomes <code>&lt;</code>, <code>&gt;</code> becomes <code>&gt;</code>, and in attributes <code>"</code> becomes <code>&quot;</code>. The order matters: <code>&amp;</code> comes first.</p>
        <p>If this happens in <b>one</b> place, inside <code>render</code>, nobody can forget it.</p>`,
      examples: [
        { code: sw`
func escape(_ text: String) -> String {
    text.replacing("&", with: "&amp;").replacing("<", with: "&lt;").replacing(">", with: "&gt;").replacing("\"", with: "&quot;")
}
print(escape("<b>Tom & Ada</b>"))` }
      ]
    },
    {
      heading: 'Methods that give back a new value',
      html: `
        <p><code>.class("card")</code> does not change the element. It gives back a copy with one more attribute. So calls can be chained, exactly as in SwiftUI.</p>`,
      examples: [
        { code: sw`
struct Box {
    var attributes: [(String, String)] = []
    func with(_ name: String, _ value: String) -> Box {
        var copy = self
        copy.attributes.append((name, value))
        return copy
    }
}
print(Box().with("class", "card").with("id", "top").attributes.map { "\($0.0)=\($0.1)" })` }
      ],
      tip: 'Look back at the lesson about result builders (Chapter 14) for the list of <code>build…</code> methods.'
    }
  ],
  exercises: [
    {
      id: 'ht-node',
      title: 'Milestone 1: the tree',
      instructions: `<p>Write <code>indirect enum Node: Equatable</code> with <code>text(String)</code>, <code>element(name: String, attributes: [String: String], children: [Node])</code> and <code>group([Node])</code>, and <code>render()</code>:</p>
        <ul><li>texts and values of attributes are escaped (all four signs)</li><li>attributes sorted by name: <code>&lt;a href="x" id="y"&gt;</code></li><li><code>br</code>, <code>img</code> and <code>hr</code> have no end tag: <code>&lt;br&gt;</code></li><li>a group is only its children</li></ul>`,
      starter: sw`
`,
      hint: 'let inside = attributes.sorted { $0.key < $1.key }.map { " \\($0.key)=\\"\\(escape($0.value))\\"" }.joined()',
      solution: sw`
func escape(_ text: String) -> String {
    text.replacing("&", with: "&amp;").replacing("<", with: "&lt;").replacing(">", with: "&gt;").replacing("\"", with: "&quot;")
}
indirect enum Node: Equatable {
    case text(String)
    case element(name: String, attributes: [String: String], children: [Node])
    case group([Node])

    static let single: Set = ["br", "img", "hr"]

    func render() -> String {
        switch self {
        case .text(let text): return escape(text)
        case .group(let children): return children.map { $0.render() }.joined()
        case .element(let name, let attributes, let children):
            let inside = attributes.sorted { $0.key < $1.key }.map { " \($0.key)=\"\(escape($0.value))\"" }.joined()
            let start = "<\(name)\(inside)>"
            return Node.single.contains(name) ? start : start + children.map { $0.render() }.joined() + "</\(name)>"
        }
    }
}`,
      tests: sw`
test("a tree") { expect(Node.element(name: "a", attributes: ["id": "y", "href": "x"], children: [.text("go"), .element(name: "br", attributes: [:], children: [])]).render(), "<a href=\"x\" id=\"y\">go<br></a>") }
test("escaping") { expect(Node.text("<b> & \"").render(), "&lt;b&gt; &amp; &quot;"); expect(Node.element(name: "p", attributes: ["title": "a\"b"], children: []).render(), "<p title=\"a&quot;b\"></p>") }
test("a group") { expect(Node.group([.text("a"), .group([.text("b")])]).render(), "ab") }`
    },
    {
      id: 'ht-builder',
      title: 'Milestone 2: the braces',
      instructions: `<p><code>Node</code> is given in a small form. Write the <code>@resultBuilder</code> <code>HTML</code> and the function <code>div</code>, so that single nodes, plain texts, <code>if</code>, <code>if … else</code> and <code>for</code> work.</p>`,
      starter: sw`
indirect enum Node: Equatable {
    case text(String), element(String, [Node])
    func render() -> String {
        switch self {
        case .text(let t): t
        case .element(let name, let children): "<\(name)>" + children.map { $0.render() }.joined() + "</\(name)>"
        }
    }
}
func div(@HTML _ content: () -> [Node]) -> Node { .element("div", content()) }`,
      hint: 'Two versions of buildExpression: for Node and for String. Everything in between is [Node].',
      solution: sw`
indirect enum Node: Equatable {
    case text(String), element(String, [Node])
    func render() -> String {
        switch self {
        case .text(let t): t
        case .element(let name, let children): "<\(name)>" + children.map { $0.render() }.joined() + "</\(name)>"
        }
    }
}
@resultBuilder
enum HTML {
    static func buildExpression(_ node: Node) -> [Node] { [node] }
    static func buildExpression(_ text: String) -> [Node] { [.text(text)] }
    static func buildBlock(_ parts: [Node]...) -> [Node] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [Node]?) -> [Node] { part ?? [] }
    static func buildEither(first: [Node]) -> [Node] { first }
    static func buildEither(second: [Node]) -> [Node] { second }
    static func buildArray(_ parts: [[Node]]) -> [Node] { parts.flatMap { $0 } }
}
func div(@HTML _ content: () -> [Node]) -> Node { .element("div", content()) }`,
      tests: sw`
test("all forms") { let big = true; let n = div { "a"; div { "b" }; if big { "c" }; if !big { "x" } else { "d" }; for i in 1...2 { "\(i)" } }; expect(n.render(), "<div>a<div>b</div>cd12</div>") }
test("empty") { expect(div { }.render(), "<div></div>") }`
    }
  ],
  quiz: [
    { q: 'Why do we escape inside <code>render</code> and not where the text comes from?', options: ['It is faster there', 'It stands in one place and cannot be forgotten', '<code>render</code> is newer', 'Texts cannot be changed'], answer: 1, explain: 'Safety that must be remembered is not safety.' },
    { q: 'What does <code>.class("card")</code> change?', options: ['The element itself', 'Nothing: it gives back a changed copy', 'All elements', 'The CSS file'], answer: 1, explain: 'That is how modifiers in SwiftUI work, too.' },
    { q: 'Why does <code>&amp;</code> have to be escaped first?', options: ['By alphabet', 'Otherwise the <code>&amp;</code> of <code>&lt;</code> would be escaped again', 'It does not matter', 'Because of UTF-8'], answer: 1, explain: '<code>&lt;</code> would turn into <code>&amp;lt;</code>.' },
    { q: 'What allows <code>if</code> between the elements?', options: ['SwiftUI', '<code>buildOptional</code> and <code>buildEither</code> in the result builder', 'The protocol', 'A macro'], answer: 1, explain: 'Without these methods, the compiler refuses.' }
  ],
  project: {
    id: 'ht-project',
    title: 'Capstone: a page builder',
    instructions: `<p>Now with types, like SwiftUI. Write:</p>
      <ul><li><code>protocol Component</code> with <code>@HTML var body: [Node] { get }</code>, and <code>render()</code> for all components</li><li>an <code>Element</code> (a component) with <code>name</code>, <code>attributes</code> and <code>children</code>, and the methods <code>.class(_:)</code> (several calls: joined by a space), <code>.id(_:)</code> and <code>.attribute(_:_:)</code></li><li>functions that make elements: <code>Div { }</code>, <code>H1("…")</code>, <code>P("…")</code> and <code>P { }</code>, <code>Link("text", to: "/x")</code>, <code>Image("a.png", alt: "…")</code></li><li><code>List(_ data: some Sequence) { item in … }</code>: a <code>ul</code>, each item in its own <code>li</code></li><li>in the braces, components, plain texts, <code>if</code>, <code>else</code> and <code>for</code> are allowed</li><li>own components: <code>struct Card: Component { let title: String; var body: [Node] { H1(title) } }</code></li></ul>
      <p>Everything is escaped. Attributes sorted by name.</p>`,
    starter: sw`
`,
    hint: 'buildExpression(_ c: some Component) -> [Node] { c.body }. The body of an Element is a single node with itself. An @HTML at a protocol property is taken over by all who implement it.',
    solution: sw`
func escape(_ text: String) -> String {
    text.replacing("&", with: "&amp;").replacing("<", with: "&lt;").replacing(">", with: "&gt;").replacing("\"", with: "&quot;")
}
indirect enum Node {
    case text(String)
    case element(Element)

    func render() -> String {
        switch self {
        case .text(let text): return escape(text)
        case .element(let e):
            let inside = e.attributes.sorted { $0.key < $1.key }.map { " \($0.key)=\"\(escape($0.value))\"" }.joined()
            let start = "<\(e.name)\(inside)>"
            if ["br", "img", "hr"].contains(e.name) { return start }
            return start + e.children.map { $0.render() }.joined() + "</\(e.name)>"
        }
    }
}
@resultBuilder
enum HTML {
    static func buildExpression(_ component: some Component) -> [Node] { component.body }
    static func buildExpression(_ text: String) -> [Node] { [.text(text)] }
    static func buildBlock(_ parts: [Node]...) -> [Node] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [Node]?) -> [Node] { part ?? [] }
    static func buildEither(first: [Node]) -> [Node] { first }
    static func buildEither(second: [Node]) -> [Node] { second }
    static func buildArray(_ parts: [[Node]]) -> [Node] { parts.flatMap { $0 } }
}
protocol Component {
    @HTML var body: [Node] { get }
}
extension Component {
    func render() -> String { body.map { $0.render() }.joined() }
}
struct Element: Component {
    let name: String
    var attributes: [String: String] = [:]
    var children: [Node] = []

    var body: [Node] { return [.element(self)] }

    func attribute(_ name: String, _ value: String) -> Element {
        var copy = self
        copy.attributes[name] = value
        return copy
    }
    func id(_ value: String) -> Element { attribute("id", value) }
    func \`class\`(_ value: String) -> Element {
        attribute("class", attributes["class"].map { $0 + " " + value } ?? value)
    }
}
func Div(@HTML _ content: () -> [Node]) -> Element { Element(name: "div", children: content()) }
func H1(_ text: String) -> Element { Element(name: "h1", children: [.text(text)]) }
func P(_ text: String) -> Element { Element(name: "p", children: [.text(text)]) }
func P(@HTML _ content: () -> [Node]) -> Element { Element(name: "p", children: content()) }
func Link(_ text: String, to address: String) -> Element {
    Element(name: "a", attributes: ["href": address], children: [.text(text)])
}
func Image(_ file: String, alt: String) -> Element { Element(name: "img", attributes: ["src": file, "alt": alt]) }
func List<Item>(_ data: some Sequence<Item>, @HTML _ row: (Item) -> [Node]) -> Element {
    Element(name: "ul", children: data.map { .element(Element(name: "li", children: row($0))) })
}

struct Card: Component {
    let title: String
    let boats: [String]
    var body: [Node] {
        Div {
            H1(title)
            List(boats) { P($0) }
        }
        .class("card")
    }
}
print(Card(title: "Swift Harbour", boats: ["Heron", "Tern"]).render())`,
    tests: sw`
struct Sign: Component { let title: String; var isBig = false; var body: [Node] { H1(title); if isBig { P("big") } } }
test("the page") { let open = true; let page = Div { H1("Swift Harbour"); if open { P("Open until 22:00") }; List(["Heron", "Tern"]) { Link($0, to: "/" + $0) } }.class("card"); expect(page.render(), "<div class=\"card\"><h1>Swift Harbour</h1><p>Open until 22:00</p><ul><li><a href=\"/Heron\">Heron</a></li><li><a href=\"/Tern\">Tern</a></li></ul></div>") }
test("attributes") { expect(P("a").class("x").class("y").id("q").attribute("title", "\"").render(), "<p class=\"x y\" id=\"q\" title=\"&quot;\">a</p>"); expect(Image("a.png", alt: "boat").render(), "<img alt=\"boat\" src=\"a.png\">") }
test("own components") { expect(Div { Sign(title: "Hi", isBig: true); "end" }.render(), "<div><h1>Hi</h1><p>big</p>end</div>"); expect(Sign(title: "A").render(), "<h1>A</h1>") }
test("no smuggling") { expect(P("<script>&").render(), "<p>&lt;script&gt;&amp;</p>") }
test("copies") { let p = P("a"); _ = p.id("x"); expect(p.render(), "<p>a</p>", "id must give back a copy.") }`
  }
});
