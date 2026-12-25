window.LESSONS.push({
  id: 'macros',
  title: 'Macros',
  summary: 'Code that writes code, before the compiler reads on.',
  sections: [
    {
      heading: 'What a macro is',
      html: `
        <p>A macro looks at your code while it is being compiled and <b>adds</b> more. It never deletes or changes what you wrote. There are two kinds: <code>#name(…)</code> stands on its own, and <code>@Name</code> is attached to a type, a property or a function.</p>
        <p>The macros of Apple and others are separate small programs that run on your computer. They cannot run inside this page, so the examples show what comes out.</p>`
    },
    {
      heading: 'Attached: @Observable',
      html: `
        <p>SwiftUI needs to know when something changes. By hand, that is a lot of repeated code. <code>@Observable</code> writes it.</p>
        <p>In Xcode, right-click the macro and choose <b>Expand Macro</b>. Then you see the real code, and you can even set breakpoints in it.</p>`,
      examples: [
        { caption: 'What you write', noRun: true, code: sw`
@Observable
final class Ferry {
    var seats = 4
}` },
        { caption: 'What the macro makes of it (shortened)', noRun: true, code: sw`
final class Ferry {
    var seats: Int {
        get { access(keyPath: \.seats); return _seats }
        set { withMutation(keyPath: \.seats) { _seats = newValue } }
    }
    private var _seats = 4
    private let _$observationRegistrar = ObservationRegistrar()
}
extension Ferry: Observable {}` }
      ]
    },
    {
      heading: 'Freestanding: #expect and friends',
      html: `
        <p><code>#expect(a == b)</code> from Swift Testing knows not only that something is wrong. It also shows both values, because the macro has seen the source text (Chapter 15). <code>#Predicate</code> turns a closure into a database query, and <code>#warning("later")</code> is built into the compiler.</p>`,
      examples: [
        { code: sw`
#warning("replace the fixed price")
let price = 60
print(price)
print(#line, #function)` }
      ]
    },
    {
      heading: 'Writing one',
      html: `
        <p>A macro has two parts. The <b>declaration</b> says what it looks like. The <b>implementation</b> is a Swift program in its own target. It gets your code as a tree of syntax (from the package swift-syntax) and returns new syntax.</p>
        <p><code>swift package init --type macro</code> creates a package with all parts and a test.</p>`,
      examples: [
        { caption: 'The declaration', noRun: true, code: sw`
@freestanding(expression)
public macro stringify<T>(_ value: T) -> (T, String) =
    #externalMacro(module: "HarbourMacros", type: "StringifyMacro")` },
        { caption: 'The implementation', noRun: true, code: sw`
import SwiftSyntaxMacros

public struct StringifyMacro: ExpressionMacro {
    public static func expansion(
        of node: some FreestandingMacroExpansionSyntax,
        in context: some MacroExpansionContext
    ) -> ExprSyntax {
        let argument = node.arguments.first!.expression
        return "(\(argument), \(literal: argument.description))"
    }
}` },
        { code: sw`
let result = (3 + 4, "3 + 4")
print(result.0, "came from", result.1)` }
      ]
    },
    {
      heading: 'Do I need my own?',
      html: `
        <p>Rarely. First ask whether a function, a generic type, a protocol with an extension or a property wrapper is enough. A macro is right when the code <b>itself</b> is needed: its names, its text, all properties of a type.</p>`,
      tip: 'Macros run in a sandbox without files and network. Xcode still asks you once before it trusts a macro from a package.'
    }
  ],
  exercises: [
    {
      id: 'mc-expand',
      title: 'Be the macro',
      instructions: `<p>Pretend you are a macro <code>@Names</code> that adds a static list with the names of all properties. Write by hand what it would add.</p>`,
      starter: sw`
struct Boat {
    var name = "Heron"
    var seats = 4
    var length = 12.5
}
// what the macro would add:`,
      hint: 'extension Boat { static let propertyNames = [ … ] }',
      solution: sw`
struct Boat {
    var name = "Heron"
    var seats = 4
    var length = 12.5
}
// what the macro would add:
extension Boat {
    static let propertyNames = ["name", "seats", "length"]
}`,
      tests: sw`
test("the names") { expect(Boat.propertyNames, ["name", "seats", "length"]) }`
    },
    {
      id: 'mc-cases',
      title: 'What @CaseDetection writes',
      instructions: `<p>A popular macro gives each case of an enum a <code>Bool</code>. Write for <code>Signal</code> what it would add: <code>isRed</code>, <code>isGreen</code> and <code>isFlashing</code>.</p>`,
      starter: sw`
enum Signal {
    case red, green
    case flashing(times: Int)
}`,
      hint: 'var isFlashing: Bool { if case .flashing = self { true } else { false } }',
      solution: sw`
enum Signal {
    case red, green
    case flashing(times: Int)
}
extension Signal {
    var isRed: Bool { if case .red = self { true } else { false } }
    var isGreen: Bool { if case .green = self { true } else { false } }
    var isFlashing: Bool { if case .flashing = self { true } else { false } }
}`,
      tests: sw`
test("all three") { let s = Signal.flashing(times: 2); expect([s.isRed, s.isGreen, s.isFlashing], [false, false, true]); expect(Signal.red.isRed, true); expect(Signal.green.isGreen, true) }`
    }
  ],
  quiz: [
    { q: 'When does a macro do its work?', options: ['While the program runs', 'While the program is being compiled', 'When you save', 'In the App Store'], answer: 1, explain: 'What comes out is compiled like normal code.' },
    { q: 'What can a macro <b>not</b> do?', options: ['Add properties', 'Delete or change the code you wrote', 'Add a protocol', 'See names in the source'], answer: 1, explain: 'It only adds. That makes macros easier to trust.' },
    { q: 'How do you see what a macro wrote?', options: ['Not at all', 'With *Expand Macro* in Xcode', 'With <code>print</code>', 'In the App Store'], answer: 1, explain: 'It is ordinary Swift.' },
    { q: 'What is the first question before you write your own macro?', options: ['Which name?', 'Would a function, a generic type or a wrapper be enough?', 'Is it fast?', 'Which icon?'], answer: 1, explain: 'A macro needs its own target and swift-syntax. That should be worth it.' }
  ],
  project: {
    id: 'mc-observe',
    title: 'Project: @Observable by hand',
    instructions: `<p>Write what the macro saves you. A class <code>Tracker</code> stands in for the registrar. Write:</p>
      <ul><li>class <code>Tracker</code>: <code>access(_ name: String)</code>, <code>changed(_ name: String)</code>, and <code>func track(_ read: () -&gt; Void, onChange: @escaping (String) -&gt; Void)</code>. It remembers which names were read inside of <code>read</code>. The <b>first</b> later change of one of these names calls <code>onChange</code> once; after that, this watch is over.</li><li>class <code>Ferry</code> with <code>seats</code> and <code>name</code>, whose getters and setters call the tracker, exactly as in the expanded code above</li></ul>`,
    starter: sw`
final class Tracker {
}
final class Ferry {
    let tracker = Tracker()
}`,
    hint: 'private var reading: Set<String>? is set while read runs. private var watches: [(names: Set<String>, work: (String) -> Void)]. In changed: split into those that match and the rest, store the rest first, then call.',
    solution: sw`
final class Tracker {
    private var reading: Set<String>?
    private var watches: [(names: Set<String>, work: (String) -> Void)] = []
    init() {}

    func access(_ name: String) { reading?.insert(name) }

    func changed(_ name: String) {
        let hit = watches.filter { $0.names.contains(name) }
        watches.removeAll { $0.names.contains(name) }
        for watch in hit { watch.work(name) }
    }
    func track(_ read: () -> Void, onChange: @escaping (String) -> Void) {
        reading = []
        read()
        watches.append((reading ?? [], onChange))
        reading = nil
    }
}
final class Ferry {
    let tracker = Tracker()
    private var _seats = 4
    private var _name = "Heron"
    init() {}

    var seats: Int {
        get { tracker.access("seats"); return _seats }
        set { _seats = newValue; tracker.changed("seats") }
    }
    var name: String {
        get { tracker.access("name"); return _name }
        set { _name = newValue; tracker.changed("name") }
    }
}`,
    tests: sw`
test("only what was read") { let f = Ferry(); var log: [String] = []; f.tracker.track({ _ = f.seats }, onChange: { log.append($0) }); f.name = "Tern"; expect(log, []); f.seats = 5; f.seats = 6; expect(log, ["seats"]); expect(f.seats, 6) }
test("watch again") { let f = Ferry(); var count = 0; func watch() { f.tracker.track({ _ = f.name; _ = f.seats }, onChange: { _ in count += 1; watch() }) }; watch(); f.name = "a"; f.seats = 1; f.name = "b"; expect(count, 3) }`
  }
});
