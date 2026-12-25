window.LESSONS.push({
  id: 'property-wrappers',
  title: 'Property Wrappers',
  summary: 'A small machine around a property that does its work at every access.',
  sections: [
    {
      heading: 'The same check, again and again',
      html: `
        <p>A percentage must stay between 0 and 100. A name must not have spaces at the ends. You could write a <code>didSet</code> for each property (Chapter 4). A <b>property wrapper</b> packs this behaviour once, and you put it on with an <code>@</code>.</p>
        <p>From outside, <code>power</code> is a normal <code>Int</code>. Every read and write goes through <code>wrappedValue</code>.</p>`,
      examples: [
        { code: sw`
@propertyWrapper
struct Percent {
    private var value = 0
    var wrappedValue: Int {
        get { value }
        set { value = min(max(newValue, 0), 100) }
    }
    init(wrappedValue: Int) { self.wrappedValue = wrappedValue }
}
struct Engine {
    @Percent var power = 20
    @Percent var fuel = 150
}
var engine = Engine()
engine.power = 900
print(engine.power, engine.fuel)` }
      ]
    },
    {
      heading: 'With settings',
      html: `
        <p>The wrapper's initializer may take more. What stands behind <code>=</code> becomes <code>wrappedValue</code>.</p>`,
      examples: [
        { code: sw`
@propertyWrapper
struct Limited {
    private var value: Int
    let range: ClosedRange<Int>
    var wrappedValue: Int {
        get { value }
        set { value = min(max(newValue, range.lowerBound), range.upperBound) }
    }
    init(wrappedValue: Int, _ range: ClosedRange<Int>) {
        self.range = range
        value = min(max(wrappedValue, range.lowerBound), range.upperBound)
    }
}
struct Boat {
    @Limited(0...12) var speed = 5
    @Limited(-90...90) var rudder = 0
}
var boat = Boat()
boat.speed = 50
boat.rudder = -120
print(boat.speed, boat.rudder)` }
      ]
    },
    {
      heading: 'The dollar sign',
      html: `
        <p>A wrapper can offer something extra: <code>projectedValue</code>. You reach it with <code>$</code> in front of the name. What it is, the wrapper decides.</p>
        <p>SwiftUI uses it all the time: with <code>@State var name</code>, <code>$name</code> is a <code>Binding</code> that a text field can write to.</p>`,
      examples: [
        { code: sw`
@propertyWrapper
struct Logged<Value> {
    private(set) var projectedValue: [Value] = []
    var wrappedValue: Value { didSet { projectedValue.append(oldValue) } }
    init(wrappedValue: Value) { self.wrappedValue = wrappedValue }
}
struct Ferry { @Logged var pier = 1 }
var ferry = Ferry()
ferry.pier = 4
ferry.pier = 7
print(ferry.pier, ferry.$pier)` }
      ]
    },
    {
      heading: 'What is really there',
      html: `
        <p>The compiler turns <code>@Percent var power = 20</code> into a hidden property <code>_power</code> with the wrapper, and a computed property <code>power</code>. Inside the type, you can use <code>_power</code>.</p>`,
      examples: [
        { code: sw`
@propertyWrapper
struct Trimmed {
    private var text = ""
    var wrappedValue: String {
        get { text }
        set { text = newValue.split(separator: " ").joined(separator: " ") }
    }
    init(wrappedValue: String) { self.wrappedValue = wrappedValue }
}
struct Guest {
    @Trimmed var name: String
    init(name: String) { _name = Trimmed(wrappedValue: name) }
}
print("[" + Guest(name: "  Ada   Lind ").name + "]")` }
      ],
      tip: 'You meet many ready-made ones: <code>@State</code>, <code>@Environment</code>, <code>@AppStorage</code>. New Swift often uses macros for such things (lesson 3).'
    }
  ],
  exercises: [
    {
      id: 'pw-upper',
      title: 'Always capitals',
      instructions: `<p>Write a wrapper <code>@Upper</code> that stores a text in capitals.</p>`,
      starter: sw`
struct Boat { @Upper var code = "no12" }`,
      hint: 'In wrappedValue: set { text = newValue.uppercased() }. The init sets self.wrappedValue.',
      solution: sw`
@propertyWrapper
struct Upper {
    private var text = ""
    var wrappedValue: String {
        get { text }
        set { text = newValue.uppercased() }
    }
    init(wrappedValue: String) { self.wrappedValue = wrappedValue }
}
struct Boat { @Upper var code = "no12" }`,
      tests: sw`
test("at the start and later") { var b = Boat(); expect(b.code, "NO12"); b.code = "se7"; expect(b.code, "SE7") }`
    },
    {
      id: 'pw-count',
      title: 'Count the changes',
      instructions: `<p><code>@Counted</code> counts how often a value is set. <code>$</code> gives the number.</p>`,
      starter: sw`
@propertyWrapper
struct Counted<Value> {
    var wrappedValue: Value
    init(wrappedValue: Value) { self.wrappedValue = wrappedValue }
}
struct Buoy { @Counted var depth = 5 }`,
      hint: 'private(set) var projectedValue = 0, and didSet on wrappedValue',
      solution: sw`
@propertyWrapper
struct Counted<Value> {
    private(set) var projectedValue = 0
    var wrappedValue: Value { didSet { projectedValue += 1 } }
    init(wrappedValue: Value) { self.wrappedValue = wrappedValue }
}
struct Buoy { @Counted var depth = 5 }`,
      tests: sw`
test("the number") { var b = Buoy(); expect(b.$depth, 0); b.depth = 6; b.depth += 1; expect(b.$depth, 2); expect(b.depth, 7) }`
    }
  ],
  quiz: [
    { q: 'What must every property wrapper have?', options: ['<code>projectedValue</code>', '<code>wrappedValue</code>', '<code>didSet</code>', 'A generic parameter'], answer: 1, explain: 'It is what you see from outside.' },
    { q: 'What does <code>$name</code> give?', options: ['The old value', 'The <code>projectedValue</code> of the wrapper', 'The price', 'The type'], answer: 1, explain: 'In SwiftUI, that is usually a <code>Binding</code>.' },
    { q: 'What stands in <code>_power</code>?', options: ['Nothing', 'The wrapper itself', 'The old value', 'A copy of the struct'], answer: 1, explain: 'The compiler creates this hidden property.' },
    { q: 'Which one is a property wrapper?', options: ['<code>@State</code>', '<code>@escaping</code>', '<code>@MainActor</code>', '<code>@discardableResult</code>'], answer: 0, explain: 'The others are attributes with other tasks. (In Xcode 27, <code>@State</code> is implemented as a macro, but it is used the same way.)' }
  ],
  project: {
    id: 'pw-valid',
    title: 'Project: fields that check themselves',
    instructions: `<p>Write a generic wrapper <code>@Checked</code> for forms. It accepts every value, but remembers whether it is valid:</p>
      <ul><li><code>init(wrappedValue:, _ rule: @escaping (Value) -&gt; Bool, message: String)</code></li><li><code>$name.isValid</code>, <code>$name.message</code> (<code>nil</code> when it is valid) and <code>$name.wasChanged</code></li></ul>
      <p>Then <code>struct Form</code> with <code>name</code> (not empty, <code>name is missing</code>), <code>seats</code> (1 to 9, <code>1 to 9 seats</code>) and <code>errors: [String]</code>: the messages of all fields that are not valid, in this order.</p>`,
    starter: sw`
@propertyWrapper
struct Checked<Value> {
    var wrappedValue: Value
}`,
    hint: 'projectedValue can simply return self: var projectedValue: Checked<Value> { self }. Name the stored text something other than message.',
    solution: sw`
@propertyWrapper
struct Checked<Value> {
    private let rule: (Value) -> Bool
    private let text: String
    private(set) var wasChanged = false
    var wrappedValue: Value { didSet { wasChanged = true } }

    init(wrappedValue: Value, _ rule: @escaping (Value) -> Bool, message: String) {
        self.wrappedValue = wrappedValue
        self.rule = rule
        text = message
    }
    var isValid: Bool { rule(wrappedValue) }
    var message: String? { isValid ? nil : text }
    var projectedValue: Checked<Value> { self }
}
struct Form {
    @Checked({ !$0.isEmpty }, message: "name is missing") var name = ""
    @Checked({ (1...9).contains($0) }, message: "1 to 9 seats") var seats = 1

    var errors: [String] { [$name.message, $seats.message].compactMap { $0 } }
}`,
    tests: sw`
test("the form") { var f = Form(); expect(f.errors, ["name is missing"]); f.name = "Ada"; f.seats = 12; expect(f.errors, ["1 to 9 seats"]); f.seats = 2; expect(f.errors, []) }
test("the dollar") { var f = Form(); expect(f.$name.wasChanged, false); expect(f.$name.isValid, false); f.name = "Bo"; expect(f.$name.wasChanged, true); expect(f.$name.message == nil, "Bo is a valid name.") }`
  }
});
