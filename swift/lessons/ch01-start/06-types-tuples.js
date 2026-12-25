window.LESSONS.push({
  id: 'types-tuples',
  title: 'Type Inference and Tuples',
  summary: 'What Swift works out for you, second names for types, and two values in one hand.',
  sections: [
    {
      heading: 'How Swift picks a type',
      html: `
        <p>The compiler looks at the value and at everything around it. You can always ask with <code>type(of:)</code>, or hold the Option key and click a name in Xcode.</p>
        <p>An empty collection says nothing about its content. There you have to write the type.</p>`,
      examples: [
        { code: sw`
let a = 4
let b = 4.0
let c = 4 + 0.5
let d = "4"
let e = [4, 5]
let f = ["pier": 4]
print(type(of: a), type(of: b), type(of: c), type(of: d), type(of: e), type(of: f))` },
        { code: sw`
var waiting: [String] = []
var prices = [String: Int]()
waiting.append("Ada")
prices["Bergen"] = 250
print(waiting, prices)` }
      ]
    },
    {
      heading: 'When to write the type yourself',
      html: `
        <ul><li>When the value does not show it: an empty list, a number that should be a <code>Double</code>.</li><li>When it helps the reader: <code>let timeout: Duration = .seconds(5)</code>.</li><li>Always for the parameters and results of functions. There it is required.</li></ul>
        <p>With a known type you may shorten what follows: <code>.seconds(5)</code> instead of <code>Duration.seconds(5)</code>.</p>`,
      examples: [
        { code: sw`
let timeout: Duration = .seconds(5)
let limit: UInt8 = .max
print(timeout, limit)` }
      ]
    },
    {
      heading: 'Tuples: several values together',
      html: `
        <p>Round brackets put values into one package. You reach them by number, or better by a name.</p>`,
      examples: [
        { code: sw`
let position = (60.4, 5.3)
print(position.0, position.1)

let boat = (name: "Heron", seats: 4)
print(boat.name, boat.seats)

let (name, seats) = boat          // take it apart
print(name, seats)
let (_, onlySeats) = boat         // _ means: not needed
print(onlySeats)` }
      ]
    },
    {
      heading: 'A function with two answers',
      html: `
        <p>This is what tuples are best at.</p>`,
      examples: [
        { code: sw`
func depthRange(_ depths: [Int]) -> (min: Int, max: Int) {
    var low = depths[0], high = depths[0]
    for d in depths {
        if d < low { low = d }
        if d > high { high = d }
    }
    return (low, high)
}
let range = depthRange([7, 3, 12, 5])
print("from \(range.min) to \(range.max) metres")

var first = "tea", second = "coffee"
(first, second) = (second, first)     // swap
print(first, second)` }
      ]
    },
    {
      heading: 'A second name for a type',
      html: `
        <p><code>typealias</code> gives a type another name. It does not make a new type. It only makes long ones readable.</p>`,
      examples: [
        { code: sw`
typealias Position = (latitude: Double, longitude: Double)
typealias Knots = Double

let bergen: Position = (60.4, 5.3)
let speed: Knots = 12
print(bergen.latitude, speed + 0.5)` }
      ],
      tip: 'A tuple is for a short trip: out of a function, into two names. If you carry the same package around in several places, make a <code>struct</code> (Chapter 4).'
    }
  ],
  exercises: [
    {
      id: 'tt-minutes',
      title: 'Hours and minutes',
      instructions: `<p>Complete <code>split</code>, which turns minutes into hours and minutes. <code>split(135)</code> gives <code>(hours: 2, minutes: 15)</code>.</p>`,
      starter: sw`
func split(_ total: Int) -> (hours: Int, minutes: Int) {
    return (0, total)
}
let time = split(135)
print("\(time.hours) h \(time.minutes) min")`,
      hint: 'total / 60 and total % 60',
      solution: sw`
func split(_ total: Int) -> (hours: Int, minutes: Int) {
    return (total / 60, total % 60)
}
let time = split(135)
print("\(time.hours) h \(time.minutes) min")`,
      tests: sw`
test("135") { expect(split(135).hours, 2); expect(split(135).minutes, 15) }
test("59") { expect(split(59).hours, 0); expect(split(59).minutes, 59) }`
    },
    {
      id: 'tt-empty',
      title: 'An empty list',
      instructions: `<p>The compiler cannot know what is meant to go into <code>queue</code>. Tell it: texts.</p>`,
      starter: sw`
var queue = []
queue.append("Ada")
print(queue)`,
      hint: 'var queue: [String] = []',
      solution: sw`
var queue: [String] = []
queue.append("Ada")
print(queue)`,
      tests: sw`
test("the output") { expect(output, #"["Ada"]"#) }
test("the type") { expect(queue, ["Ada"]) }`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>let x = 4 + 0.5</code>?', options: ['<code>Int</code>', '<code>Double</code>', '<code>Float</code>', 'It does not compile'], answer: 1, explain: 'Both numbers are written in the code, so both can become <code>Double</code>.' },
    { q: '<code>var list = []</code> does not compile. Why?', options: ['A list may not be empty', '<code>var</code> is wrong', 'Nothing says what kind of elements will go in', 'The semicolon is missing'], answer: 2, explain: 'Write <code>var list: [String] = []</code> or <code>var list = [String]()</code>.' },
    { q: '<code>let p = (x: 3, y: 5)</code>. How do you get the 5?', options: ['<code>p.y</code>', '<code>p[1]</code>', '<code>p.second</code>', '<code>y(p)</code>'], answer: 0, explain: 'Or <code>p.1</code>, but the name is easier to read.' },
    { q: 'What does <code>typealias Knots = Double</code> do?', options: ['Makes a new type that cannot be mixed with Double', 'Gives Double a second name', 'Converts km/h to knots', 'Rounds to whole knots'], answer: 1, explain: 'You can still mix <code>Knots</code> and <code>Double</code> freely.' }
  ],
  project: {
    id: 'tt-weather',
    title: 'Project: the weather report',
    instructions: `<p>Write <code>summary(_ temperatures: [Double])</code>. It returns a tuple with the names <code>low</code>, <code>high</code> and <code>average</code>. Then print for the list below: <code>low -2.0, high 9.5, average 4.5</code>.</p>`,
    starter: sw`
let week = [3.0, 9.5, -2.0, 7.5]

func summary(_ temperatures: [Double]) -> (low: Double, high: Double, average: Double) {
    return (0, 0, 0)
}`,
    hint: 'Go through the list once and keep low, high and sum. In the end divide sum by Double(temperatures.count).',
    solution: sw`
let week = [3.0, 9.5, -2.0, 7.5]

func summary(_ temperatures: [Double]) -> (low: Double, high: Double, average: Double) {
    var low = temperatures[0], high = temperatures[0], sum = 0.0
    for t in temperatures {
        if t < low { low = t }
        if t > high { high = t }
        sum += t
    }
    return (low, high, sum / Double(temperatures.count))
}
let report = summary(week)
print("low \(report.low), high \(report.high), average \(report.average)")`,
    tests: sw`
test("the numbers") { let s = summary([1, 2, 6]); expect(s.low, 1); expect(s.high, 6); expect(s.average, 3) }
test("the line") { expect(output, "low -2.0, high 9.5, average 4.5") }`
  }
});
