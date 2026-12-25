window.LESSONS.push({
  id: 'observers-static',
  title: 'Observers and Static Members',
  summary: 'React when a value changes, and keep what belongs to the type itself.',
  sections: [
    {
      heading: 'willSet and didSet',
      html: `
        <p>An <b>observer</b> runs whenever a stored property gets a new value. <code>willSet</code> runs before, <code>didSet</code> after. <code>oldValue</code> holds what was there.</p>`,
      examples: [
        { code: sw`
struct Tank {
    var litres = 40 {
        willSet { print("from \(litres) to \(newValue)") }
        didSet {
            if litres < 10 && oldValue >= 10 { print("low fuel!") }
        }
    }
}
var tank = Tank()
tank.litres = 25
tank.litres = 5
tank.litres = 4` }
      ]
    },
    {
      heading: 'When it does not run',
      html: `
        <p>Not while the initializer sets the first value. But it does run when the same value is assigned again, so compare with <code>oldValue</code> if that matters.</p>`,
      examples: [
        { code: sw`
struct Light {
    var isOn: Bool {
        didSet { print(oldValue == isOn ? "no change" : "switched to \(isOn)") }
    }
}
var light = Light(isOn: true)      // silent
light.isOn = true
light.isOn = false` }
      ]
    },
    {
      heading: 'Keeping a value in its range',
      html: `
        <p>Inside <code>didSet</code> you may correct the property. The observer does not call itself again.</p>`,
      examples: [
        { code: sw`
struct Throttle {
    var percent = 0 {
        didSet { percent = min(max(percent, 0), 100) }
    }
}
var throttle = Throttle()
throttle.percent = 250
print(throttle.percent)
throttle.percent = -5
print(throttle.percent)` }
      ]
    },
    {
      heading: 'static: it belongs to the type',
      html: `
        <p>A <code>static</code> property exists once, for the type and not for each value. You use it with the type's name. It is good for constants and ready-made values.</p>
        <p>Inside the type, write <code>Self.harbourLimit</code> or <code>Speed.harbourLimit</code>.</p>`,
      examples: [
        { code: sw`
struct Speed {
    let knots: Double

    static let harbourLimit = Speed(knots: 5)
    static func fromKmh(_ kmh: Double) -> Speed { Speed(knots: kmh / 1.852) }
}
print(Speed.harbourLimit.knots)
print(Speed.fromKmh(37.04).knots)

let limit: Speed = .harbourLimit         // the type is known: a dot is enough
print(limit.knots)` }
      ]
    },
    {
      heading: 'A shared variable is a risk',
      html: `
        <p>A <code>static var</code> can be changed from everywhere, also by two tasks at the same time. Swift 6 therefore rejects it, unless you protect it. A <code>static let</code> is always fine.</p>
        <p>Chapter 12 shows the ways out: an actor, or the main actor.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Counter {
    static var total = 0
}
func count() async {
    Counter.total += 1
}
await count()
print(Counter.total)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ob-log',
      title: 'A log of changes',
      instructions: `<p>Every change of <code>pier</code> should add a line to <code>log</code>, like <code>4 → 7</code>. The same value again adds nothing.</p>`,
      starter: sw`
struct Boat {
    var log: [String] = []
    var pier = 4
}
var boat = Boat()
boat.pier = 7
boat.pier = 7
print(boat.log)`,
      hint: 'var pier = 4 { didSet { … } }',
      solution: sw`
struct Boat {
    var log: [String] = []
    var pier = 4 {
        didSet {
            if pier != oldValue { log.append("\(oldValue) → \(pier)") }
        }
    }
}
var boat = Boat()
boat.pier = 7
boat.pier = 7
print(boat.log)`,
      tests: sw`
test("the log") { var b = Boat(); b.pier = 7; b.pier = 7; b.pier = 1; expect(b.log, ["4 → 7", "7 → 1"]) }`
    },
    {
      id: 'ob-static',
      title: 'Ready-made flags',
      instructions: `<p>Give <code>Flag</code> three static constants: <code>red</code> (<code>"stop"</code>), <code>green</code> (<code>"go"</code>) and <code>yellow</code> (<code>"wait"</code>).</p>`,
      starter: sw`
struct Flag {
    let meaning: String
}
func show(_ flag: Flag) -> String { flag.meaning }`,
      hint: 'static let red = Flag(meaning: "stop")',
      solution: sw`
struct Flag {
    let meaning: String
    static let red = Flag(meaning: "stop")
    static let green = Flag(meaning: "go")
    static let yellow = Flag(meaning: "wait")
}
func show(_ flag: Flag) -> String { flag.meaning }`,
      tests: sw`
test("with a dot") { expect(show(.red), "stop"); expect(show(.green), "go"); expect(show(.yellow), "wait") }`
    }
  ],
  quiz: [
    { q: 'When does <code>didSet</code> run for the first value?', options: ['Always', 'Not at all while the value is being initialized', 'After one second', 'Only for classes'], answer: 1, explain: 'Observers react to changes, not to the birth of the value.' },
    { q: 'How do you reach a <code>static let limit</code> of <code>Engine</code>?', options: ['<code>Engine().limit</code>', '<code>Engine.limit</code>', '<code>limit</code>', '<code>engine.limit</code>'], answer: 1, explain: 'It belongs to the type, not to a value.' },
    { q: 'Why does Swift 6 complain about a <code>static var</code>?', options: ['It is slow', 'Two tasks could change it at the same time', '<code>static</code> is old', 'It has no type'], answer: 1, explain: '<code>static let</code> is fine. For something changing you need protection (Chapter 12).' },
    { q: 'What does <code>oldValue</code> hold?', options: ['The value before the change', 'The first value of all', 'The new value', 'The default value'], answer: 0, explain: 'It exists only inside <code>didSet</code>.' }
  ],
  project: {
    id: 'ob-gauge',
    title: 'Project: the engine gauge',
    instructions: `<p>Write a struct <code>Engine</code>:</p>
      <ul><li><code>static let limit = 90</code></li><li><code>temperature</code>, starting at 20, kept between 0 and 150 by an observer</li><li><code>warnings</code>, starting at 0: goes up by one each time the temperature rises from the limit or below to above it</li><li><code>status</code>: a computed text, <code>ok</code>, or <code>too hot</code> above the limit</li></ul>`,
    starter: sw`
struct Engine {
}`,
    hint: 'In didSet: first correct temperature, then compare: if temperature > Self.limit && oldValue <= Self.limit',
    solution: sw`
struct Engine {
    static let limit = 90
    var warnings = 0
    var temperature = 20 {
        didSet {
            temperature = min(max(temperature, 0), 150)
            if temperature > Self.limit && oldValue <= Self.limit {
                warnings += 1
            }
        }
    }
    var status: String { temperature > Self.limit ? "too hot" : "ok" }
}`,
    tests: sw`
test("the range") { var e = Engine(); e.temperature = 400; expect(e.temperature, 150); e.temperature = -3; expect(e.temperature, 0) }
test("warnings") { var e = Engine(); e.temperature = 95; e.temperature = 99; e.temperature = 60; e.temperature = 90; e.temperature = 91; expect(e.warnings, 2) }
test("status") { var e = Engine(); expect(e.status, "ok"); e.temperature = 91; expect(e.status, "too hot"); expect(Engine.limit, 90) }`
  }
});
