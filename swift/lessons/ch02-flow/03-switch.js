window.LESSONS.push({
  id: 'switch-basics',
  title: 'switch',
  summary: 'One value, many cases, and a compiler that notices the forgotten one.',
  sections: [
    {
      heading: 'Every case has its own channel',
      html: `
        <p>A <code>switch</code> compares one value with several patterns. The first match wins, and only that case runs. There is no <code>break</code> at the end, because Swift never falls into the next case by itself.</p>`,
      examples: [
        { code: sw`
let light = "green"
switch light {
case "green":
    print("keep it on the right")
case "red":
    print("keep it on the left")
default:
    print("slow down")
}` }
      ]
    },
    {
      heading: 'It must cover everything',
      html: `
        <p>A <code>switch</code> that leaves values out does not compile. For texts and numbers you need a <code>default</code>. For a <code>Bool</code> or an enum, you list all cases, and then the compiler tells you when a new one appears.</p>`,
      examples: [
        { expectError: true, code: sw`
let pier = 3
switch pier {
case 1: print("north")
case 2: print("south")
}` }
      ]
    },
    {
      heading: 'Several values, ranges',
      html: `
        <p>One case can hold several patterns, separated by commas. Ranges work too.</p>
        <p>As you see, a <code>switch</code> can be a value, exactly like <code>if</code>. A function with only one expression does not need <code>return</code>.</p>`,
      examples: [
        { code: sw`
func place(_ metres: Int) -> String {
    switch metres {
    case 0: "on land"
    case 1...3, 5: "small boats"
    case 6...: "ferries"
    default: "nobody"
    }
}
for m in [0, 2, 4, 5, 20] { print(m, place(m)) }` }
      ]
    },
    {
      heading: 'Names and extra conditions',
      html: `
        <p><code>let</code> in a pattern catches the value and gives it a name. <code>where</code> adds a condition.</p>`,
      examples: [
        { code: sw`
let position = (x: 3, y: 0)
switch position {
case (0, 0):
    print("in the middle")
case (let x, 0):
    print("on the line, \(x) away")
case let (x, y) where x == y:
    print("on the diagonal")
case (_, _):
    print("somewhere else")
}` }
      ]
    },
    {
      heading: 'When you do want to go on',
      html: `
        <p><code>fallthrough</code> jumps into the next case without checking it. You will hardly ever need it. An empty case is not allowed. Write <code>break</code> when nothing should happen.</p>`,
      examples: [
        { code: sw`
let level = 3
switch level {
case 3:
    print("siren")
    fallthrough
case 2:
    print("flag")
    fallthrough
case 1:
    print("log entry")
default:
    break
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sw-day',
      title: 'Opening hours',
      instructions: `<p><code>hours</code> gets a day as a text. <code>sat</code> and <code>sun</code> give <code>10 to 16</code>, <code>mon</code> gives <code>closed</code>, every other day <code>6 to 22</code>. Use a <code>switch</code>.</p>`,
      starter: sw`
func hours(_ day: String) -> String {
    return ""
}
print(hours("mon"))`,
      hint: 'case "sat", "sun": …',
      solution: sw`
func hours(_ day: String) -> String {
    switch day {
    case "sat", "sun": "10 to 16"
    case "mon": "closed"
    default: "6 to 22"
    }
}
print(hours("mon"))`,
      tests: sw`
test("weekend") { expect(hours("sat"), "10 to 16"); expect(hours("sun"), "10 to 16") }
test("monday") { expect(hours("mon"), "closed") }
test("other days") { expect(hours("wed"), "6 to 22") }
test("a switch") { uses(#"switch\s+day"#, "Use a switch.") }`
    },
    {
      id: 'sw-grade',
      title: 'Order matters',
      instructions: `<p>This <code>switch</code> never says <code>storm</code>. Repair it by changing the order or the ranges.</p>`,
      starter: sw`
func wind(_ speed: Int) -> String {
    switch speed {
    case 0...: "breeze"
    case 25...: "storm"
    default: "broken sensor"
    }
}
print(wind(30))`,
      hint: 'The first match wins, and 30 is also in 0...',
      solution: sw`
func wind(_ speed: Int) -> String {
    switch speed {
    case 25...: "storm"
    case 0...: "breeze"
    default: "broken sensor"
    }
}
print(wind(30))`,
      tests: sw`
test("storm") { expect(wind(30), "storm"); expect(wind(25), "storm") }
test("breeze") { expect(wind(24), "breeze"); expect(wind(0), "breeze") }
test("sensor") { expect(wind(-1), "broken sensor") }`
    }
  ],
  quiz: [
    { q: 'Two cases match the value. Which one runs?', options: ['Both', 'The last one', 'The first one', 'Neither'], answer: 2, explain: 'Put special cases before general ones.' },
    { q: 'Why does a <code>switch</code> over an <code>Int</code> nearly always need <code>default</code>?', options: ['You cannot list every number', '<code>Int</code> is slow', 'It is only a habit', 'For the <code>break</code>'], answer: 0, explain: 'A <code>switch</code> has to be exhaustive. Ranges can also cover all numbers.' },
    { q: 'What does <code>case (let x, 0):</code> do?', options: ['Sets x to 0', 'Matches when the second value is 0, and names the first one x', 'Compares x with 0', 'Creates a new tuple'], answer: 1, explain: 'A pattern can check one part and catch another.' },
    { q: 'What ends a case in Swift?', options: ['<code>break</code>', '<code>end</code>', 'A semicolon', 'The next case, or the closing bracket'], answer: 3, explain: '<code>fallthrough</code> is only for the rare moment when you want to go on.' }
  ],
  project: {
    id: 'sw-marks',
    title: 'Project: channel marks',
    instructions: `<p>Write <code>advice(colour: String, isNight: Bool) -&gt; String</code> with one <code>switch</code> over the tuple <code>(colour, isNight)</code>:</p>
      <ul><li><code>red</code> or <code>green</code> by day: <code>pass beside it</code></li><li><code>red</code> or <code>green</code> by night: <code>look for the light</code></li><li><code>yellow</code>, always: <code>keep away</code></li><li>anything else: <code>unknown mark: </code> and the colour</li></ul>`,
    starter: sw`
func advice(colour: String, isNight: Bool) -> String {
    return ""
}
print(advice(colour: "blue", isNight: true))`,
    hint: 'case ("red", false), ("green", false): … and case ("yellow", _): … and case (let other, _): …',
    solution: sw`
func advice(colour: String, isNight: Bool) -> String {
    switch (colour, isNight) {
    case ("red", false), ("green", false): "pass beside it"
    case ("red", true), ("green", true): "look for the light"
    case ("yellow", _): "keep away"
    case (let other, _): "unknown mark: \(other)"
    }
}
print(advice(colour: "blue", isNight: true))`,
    tests: sw`
test("day") { expect(advice(colour: "red", isNight: false), "pass beside it"); expect(advice(colour: "green", isNight: false), "pass beside it") }
test("night") { expect(advice(colour: "green", isNight: true), "look for the light") }
test("yellow") { expect(advice(colour: "yellow", isNight: true), "keep away"); expect(advice(colour: "yellow", isNight: false), "keep away") }
test("unknown") { expect(advice(colour: "blue", isNight: true), "unknown mark: blue") }
test("a tuple") { uses(#"switch\s*\(\s*colour\s*,\s*isNight\s*\)"#, "switch (colour, isNight)") }`
  }
});
