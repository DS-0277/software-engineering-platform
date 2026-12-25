window.LESSONS.push({
  id: 'attributes',
  title: 'Attributes and Availability',
  summary: 'Notes for the compiler: who may use this, since when, and how strictly.',
  sections: [
    {
      heading: 'What an attribute is',
      html: `
        <p>An attribute starts with <code>@</code> and tells the compiler something about what follows. You already know several: <code>@discardableResult</code>, <code>@escaping</code>, <code>@autoclosure</code>, <code>@MainActor</code>, <code>@Sendable</code>, <code>@propertyWrapper</code>, <code>@resultBuilder</code>, <code>@inlinable</code>.</p>`
    },
    {
      heading: 'Old and gone',
      html: `
        <p><code>@available</code> marks functions that should no longer be used. With <code>renamed:</code>, Xcode offers the new name as a fix.</p>`,
      examples: [
        { code: sw`
@available(*, deprecated, renamed: "departures(from:)")
func ferries(_ port: String) -> Int { departures(from: port) }
func departures(from port: String) -> Int { port.count }

print(ferries("Oslo"))` },
        { caption: 'Forbidden altogether:', expectError: true, code: sw`
@available(*, unavailable, message: "The old pier is closed")
func oldPier() {}
oldPier()` }
      ]
    },
    {
      heading: 'Which system?',
      html: `
        <p>On Apple devices, not everybody has the newest system. You mark what needs a newer one, and ask before you use it. The <code>*</code> stands for all other systems.</p>
        <p><code>guard #available(…) else { return }</code> works too, and <code>if #unavailable(…)</code> asks the opposite.</p>`,
      examples: [
        { code: sw`
@available(macOS 26, iOS 26, *)
func glassHarbour() -> String { "with glass" }

func draw() -> String {
    if #available(macOS 26, iOS 26, *) {
        return glassHarbour()
    } else {
        return "the old way"
    }
}
print(draw())` }
      ]
    },
    {
      heading: 'For different places',
      html: `
        <p><code>#if</code> decides while compiling what belongs to the program at all. The other part is not even checked.</p>`,
      examples: [
        { code: sw`
#if os(macOS)
let place = "a Mac"
#elseif os(iOS)
let place = "an iPhone or iPad"
#elseif os(WASI)
let place = "a web page"
#else
let place = "somewhere else"
#endif
print("Running in", place)

#if canImport(SwiftUI)
print("SwiftUI is there")
#else
print("no SwiftUI here")
#endif
#if DEBUG
print("test build")
#endif` }
      ]
    },
    {
      heading: 'Warnings under control (6.4)',
      html: `
        <p>With <code>@diagnose</code>, you decide for <b>one</b> declaration how a group of warnings is treated: as an error, as a warning, or not at all. The name of the group stands in brackets behind the message, such as <code>[#DeprecatedDeclaration]</code>.</p>
        <p>For a whole module, the compiler has the options <code>-Werror DeprecatedDeclaration</code> and <code>-Wwarning …</code>.</p>`,
      examples: [
        { caption: 'Swift 6.4, not in this page:', noRun: true, code: sw`
@diagnose(DeprecatedDeclaration, as: ignored, reason: "needed until the old app is gone")
func bridge() {
    oldPier()
}` }
      ]
    },
    {
      heading: 'A small list to look things up',
      html: `
        <ul><li><code>@frozen</code>: this public enum will never get new cases.</li><li><code>@inlinable</code>, <code>@inline(never)</code>: hints about copying code to the caller.</li><li><code>@testable import</code>: tests may see internal things.</li><li><code>@retroactive</code>, <code>@preconcurrency</code>: exceptions for old or foreign code.</li><li><code>@objc</code>: visible for Objective-C.</li></ul>`,
      tip: 'New Swift features sometimes have to be switched on first: <code>enableUpcomingFeature</code> in <code>Package.swift</code>, or *Upcoming Features* in Xcode\'s build settings.'
    }
  ],
  exercises: [
    {
      id: 'at-old',
      title: 'Lead them to the new one',
      instructions: `<p>Mark <code>open()</code> as deprecated with a hint to <code>openGate(number:)</code>, and let it call the new function with pier 1.</p>`,
      starter: sw`
func openGate(number: Int) -> String { "gate \(number) open" }
func open() -> String { "gate open" }`,
      hint: '@available(*, deprecated, renamed: "openGate(number:)")',
      solution: sw`
func openGate(number: Int) -> String { "gate \(number) open" }

@available(*, deprecated, renamed: "openGate(number:)")
func open() -> String { openGate(number: 1) }`,
      tests: sw`
test("it still works") { expect(open(), "gate 1 open") }
test("marked") { uses(#"@available\(\s*\*\s*,\s*deprecated"#, "Use @available(*, deprecated, …)."); uses(#"renamed:\s*"openGate\(number:\)""#, "Say what the new name is.") }`
    },
    {
      id: 'at-if',
      title: 'The right separator',
      instructions: `<p><code>separator</code> should be <code>\\</code> on Windows and <code>/</code> everywhere else. Decide it while compiling.</p>`,
      starter: sw`
let separator = "/"`,
      hint: '#if os(Windows) … #else … #endif, and "\\\\" for one backslash',
      solution: sw`
#if os(Windows)
let separator = "\\"
#else
let separator = "/"
#endif`,
      tests: sw`
test("here") { expect(separator, "/") }
test("with #if") { uses(#"#if\s+os\(Windows\)"#, "Use #if os(Windows).") }`
    }
  ],
  quiz: [
    { q: 'What does <code>@available(*, deprecated)</code> do?', options: ['It deletes the function', 'It warns everybody who uses it', 'It forbids it', 'Nothing'], answer: 1, explain: '<code>unavailable</code> would forbid it.' },
    { q: 'What is the difference between <code>#if</code> and <code>if #available</code>?', options: ['None', '<code>#if</code> decides while compiling, <code>if #available</code> while running', '<code>#if</code> is for texts', '<code>if #available</code> is old'], answer: 1, explain: 'The same app runs on old and new systems, so that question has to wait.' },
    { q: 'What does the <code>*</code> in <code>#available(iOS 26, *)</code> mean?', options: ['All versions of iOS', 'All systems that are not named', 'Multiplication', 'Nothing'], answer: 1, explain: 'There, the newer branch runs.' },
    { q: 'What is <code>@diagnose</code> (Swift 6.4) for?', options: ['For finding bugs in hardware', 'For treating certain warnings differently in one declaration', 'For tests', 'For logging'], answer: 1, explain: 'For example: a deprecated call that is really needed there.' }
  ],
  project: {
    id: 'at-bridge',
    title: 'Project: one name, old and new systems',
    instructions: `<p>Your library should give the same answer on old and new systems. Write:</p>
      <ul><li><code>struct Clock</code> with <code>static func now() -&gt; String</code>: on macOS 26 / iOS 26 it uses <code>newClock()</code>, otherwise <code>oldClock()</code> (both are given and marked)</li><li>an old function <code>time()</code>, deprecated, which still works and points to <code>Clock.now()</code></li><li><code>platform</code>: a constant with <code>apple</code>, <code>web</code> or <code>other</code>, decided with <code>#if</code> (Apple: macOS, iOS, watchOS, tvOS or visionOS; web: <code>os(WASI)</code>)</li><li><code>describe()</code>: <code>web: new clock</code>, put together from both</li></ul>`,
    starter: sw`
@available(macOS 26, iOS 26, *)
func newClock() -> String { "new clock" }
func oldClock() -> String { "old clock" }`,
    hint: '#if os(macOS) || os(iOS) || … . On systems that are not named, #available with * is always true.',
    solution: sw`
@available(macOS 26, iOS 26, *)
func newClock() -> String { "new clock" }
func oldClock() -> String { "old clock" }

struct Clock {
    static func now() -> String {
        if #available(macOS 26, iOS 26, *) {
            return newClock()
        } else {
            return oldClock()
        }
    }
}
@available(*, deprecated, renamed: "Clock.now()")
func time() -> String { Clock.now() }

#if os(macOS) || os(iOS) || os(watchOS) || os(tvOS) || os(visionOS)
let platform = "apple"
#elseif os(WASI)
let platform = "web"
#else
let platform = "other"
#endif

func describe() -> String { "\(platform): \(Clock.now())" }`,
    tests: sw`
test("here") { expect(platform, "web"); expect(Clock.now(), "new clock"); expect(describe(), "web: new clock"); expect(time(), "new clock") }
test("both ways are written") { uses(#"#available\(macOS 26"#, "Ask with #available."); uses(#"deprecated"#, "Mark the old function."); uses(#"oldClock\(\)[\s\S]*oldClock\(\)"#, "Old systems use oldClock().") }`
  }
});
