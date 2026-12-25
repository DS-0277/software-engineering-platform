window.LESSONS.push({
  id: 'functions',
  title: 'Functions and Argument Labels',
  summary: 'Calls that read like a sentence, and the name in front of each value.',
  sections: [
    {
      heading: 'A function',
      html: `
        <p><code>func</code>, a name, the parameters with their types, and the type of the result after <code>-&gt;</code>.</p>
        <p>The names <code>hours:</code> and <code>extra:</code> belong to the call. They must be there, in this order.</p>`,
      examples: [
        { code: sw`
func minutes(hours: Int, extra: Int) -> Int {
    return hours * 60 + extra
}
print(minutes(hours: 2, extra: 15))

func greet(name: String) {               // no result
    print("Ahoy, \(name)!")
}
greet(name: "Ada")` }
      ]
    },
    {
      heading: 'Two names for one parameter',
      html: `
        <p>A parameter can have one name for the caller and one for the inside. The first is the <b>argument label</b>, the second the <b>parameter name</b>.</p>
        <p>Read the call aloud: "sail from Bergen to Oslo". That is the goal of the labels.</p>`,
      examples: [
        { code: sw`
func sail(from start: String, to goal: String) -> String {
    "\(start) → \(goal)"                // one expression: return is optional
}
print(sail(from: "Bergen", to: "Oslo"))` }
      ]
    },
    {
      heading: 'No label',
      html: `
        <p>An underscore removes the label. That is good when the function's name already says what comes.</p>`,
      examples: [
        { code: sw`
func square(_ n: Int) -> Int { n * n }
print(square(7))

func add(_ boat: String, to pier: Int) { print("\(boat) lies at pier \(pier)") }
add("Heron", to: 4)` }
      ]
    },
    {
      heading: 'Labels are part of the name',
      html: `
        <p>Two functions may have the same base name with different labels. The full names are <code>move(by:)</code> and <code>move(to:)</code>.</p>`,
      examples: [
        { code: sw`
func move(by metres: Int) { print("\(metres) metres further") }
func move(to pier: Int) { print("to pier \(pier)") }
move(by: 5)
move(to: 5)` }
      ]
    },
    {
      heading: 'An ignored result',
      html: `
        <p>If you do not use a result, Swift warns you. <code>@discardableResult</code> says that this is fine for a certain function. <code>_ =</code> says it in one place.</p>`,
      examples: [
        { code: sw`
@discardableResult
func log(_ text: String) -> Int {
    print("log:", text)
    return text.count
}
func depth() -> Int { 7 }

log("boat arrived")      // no warning
_ = depth()              // thrown away on purpose` }
      ],
      tip: 'Name functions after what they do (<code>sort</code>, <code>append</code>) or after what they return (<code>sorted</code>, <code>distance(to:)</code>). The call should be good English.'
    }
  ],
  exercises: [
    {
      id: 'fu-dist',
      title: 'How long does it take?',
      instructions: `<p>Write <code>travelTime(distance:speed:)</code>, which returns the hours as a <code>Double</code>.</p>`,
      starter: sw`
// write the function here`,
      hint: 'func travelTime(distance: Double, speed: Double) -> Double',
      solution: sw`
func travelTime(distance: Double, speed: Double) -> Double {
    distance / speed
}`,
      tests: sw`
test("30 at 12") { expect(travelTime(distance: 30, speed: 12), 2.5) }
test("5 at 10") { expect(travelTime(distance: 5, speed: 10), 0.5) }`
    },
    {
      id: 'fu-label',
      title: 'Make it readable',
      instructions: `<p>The call at the end should compile. Change only the first line of the function and the names inside it.</p>`,
      starter: sw`
func book(name: String, count: Int, port: String) -> String {
    "\(name): \(count) x \(port)"
}
print(book("Ada", seats: 2, to: "Oslo"))`,
      hint: '_ name, seats count, to port',
      solution: sw`
func book(_ name: String, seats count: Int, to port: String) -> String {
    "\(name): \(count) x \(port)"
}
print(book("Ada", seats: 2, to: "Oslo"))`,
      tests: sw`
test("the call") { expect(book("Bo", seats: 1, to: "Bergen"), "Bo: 1 x Bergen") }
test("the output") { expect(output, "Ada: 2 x Oslo") }`
    }
  ],
  quiz: [
    { q: '<code>func sail(to port: String)</code>. How do you call it?', options: ['<code>sail("Oslo")</code>', '<code>sail(port: "Oslo")</code>', '<code>sail(to: "Oslo")</code>', '<code>sail(to port: "Oslo")</code>'], answer: 2, explain: '<code>to</code> is for the caller, <code>port</code> for the inside.' },
    { q: 'What does <code>_</code> in front of a parameter do?', options: ['The caller writes no label', 'The parameter is ignored', 'The parameter is private', 'The parameter is optional'], answer: 0, explain: '<code>func square(_ n: Int)</code> is called with <code>square(7)</code>.' },
    { q: 'When may you leave out <code>return</code>?', options: ['Always', 'When the body is a single expression', 'When the result is an <code>Int</code>', 'Never'], answer: 1, explain: 'That is also true for closures and computed properties.' },
    { q: 'Are <code>move(by:)</code> and <code>move(to:)</code> the same function?', options: ['Yes, <code>move</code>', 'No, the labels are part of the name', 'Only if the types are the same', 'That is not allowed'], answer: 1, explain: 'This is why documentation writes names with their labels.' }
  ],
  project: {
    id: 'fu-kit',
    title: 'Project: a small harbour kit',
    instructions: `<p>Write three functions with exactly these calls:</p>
      <ul><li><code>knots(fromKmh: 37.04)</code> gives <code>20.0</code> (divide by 1.852)</li><li><code>isDeep(7, enoughFor: 5)</code> gives <code>true</code> if the first number is at least one metre larger than the second</li><li><code>announce("Heron", leaving: 4)</code> <b>prints</b> <code>Heron is leaving pier 4</code></li></ul>`,
    starter: sw`
`,
    hint: 'func isDeep(_ depth: Int, enoughFor draught: Int) -> Bool',
    solution: sw`
func knots(fromKmh speed: Double) -> Double {
    speed / 1.852
}
func isDeep(_ depth: Int, enoughFor draught: Int) -> Bool {
    depth >= draught + 1
}
func announce(_ boat: String, leaving pier: Int) {
    print("\(boat) is leaving pier \(pier)")
}`,
    tests: sw`
test("knots") { expectClose(knots(fromKmh: 37.04), 20.0) }
test("deep enough") { expect(isDeep(7, enoughFor: 5), true); expect(isDeep(6, enoughFor: 5), true); expect(isDeep(5, enoughFor: 5), false) }
test("announce") { expect(captured { announce("Heron", leaving: 4) }, "Heron is leaving pier 4") }`
  }
});
