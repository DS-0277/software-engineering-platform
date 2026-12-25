window.LESSONS.push({
  id: 'exhaustive',
  title: 'Exhaustive Switches',
  summary: 'Let the compiler look for the forgotten case.',
  sections: [
    {
      heading: 'Complete or not at all',
      html: `
        <p>A <code>switch</code> over an enum must handle every case. If one is missing, the message names it.</p>`,
      examples: [
        { expectError: true, code: sw`
enum Weather { case sun, rain, fog }
func advice(_ w: Weather) -> String {
    switch w {
    case .sun: "sail"
    case .rain: "coat"
    }
}
print(advice(.fog))` }
      ]
    },
    {
      heading: 'What default costs you',
      html: `
        <p>With <code>default</code> it compiles, also after somebody adds a new case. But then the new case silently gets the old answer.</p>
        <p>Rule: for your own enums, list all cases. Several may share a line: <code>case .sun, .fog:</code>.</p>`,
      examples: [
        { code: sw`
enum Weather { case sun, rain, fog, storm }     // storm is new
func advice(_ w: Weather) -> String {
    switch w {
    case .rain: "coat"
    default: "sail"
    }
}
print(advice(.storm))       // nobody noticed` }
      ]
    },
    {
      heading: 'Several values at once',
      html: `
        <p>A <code>switch</code> over a tuple is checked too. The compiler goes through all combinations for you.</p>`,
      examples: [
        { code: sw`
enum Tide { case low, high }
enum Wind { case calm, strong }
func canLeave(_ tide: Tide, _ wind: Wind) -> String {
    switch (tide, wind) {
    case (.high, .calm): "yes"
    case (.high, .strong): "only big boats"
    case (.low, _): "wait for the water"
    }
}
print(canLeave(.high, .strong), "/", canLeave(.low, .calm))` }
      ]
    },
    {
      heading: 'Enums from somewhere else',
      html: `
        <p>A library may add cases later. For enums from system libraries that are not frozen, Swift asks for <code>@unknown default</code>. It covers future cases, but still warns you when a <b>known</b> one is missing. A plain <code>default</code> would hide that.</p>`,
      examples: [
        { noRun: true, code: sw`
import UIKit

switch traits.userInterfaceStyle {
case .light: useLightColours()
case .dark: useDarkColours()
case .unspecified: useLightColours()
@unknown default: useLightColours()      // something Apple adds later
}` }
      ]
    },
    {
      heading: 'Conditions do not count',
      html: `
        <p>A case with <code>where</code> may be skipped, so it does not make a <code>switch</code> complete. The compiler cannot calculate for you.</p>`,
      examples: [
        { expectError: true, code: sw`
func size(_ n: Int) -> String {
    switch n {
    case let x where x < 10: "small"
    case let x where x >= 10: "big"
    }
}
print(size(4))` }
      ],
      tip: 'When you extend an enum, build first and then walk through the errors. They are your to-do list.'
    }
  ],
  exercises: [
    {
      id: 'ex-list',
      title: 'No default',
      instructions: `<p>Remove <code>default</code> from <code>price</code> and name every case, so that a new case would be noticed. The answers stay the same.</p>`,
      starter: sw`
enum Ticket { case adult, child, senior, bike }
func price(_ t: Ticket) -> Int {
    switch t {
    case .adult: 60
    case .bike: 20
    default: 30
    }
}
print(price(.child))`,
      hint: 'case .child, .senior: 30',
      solution: sw`
enum Ticket { case adult, child, senior, bike }
func price(_ t: Ticket) -> Int {
    switch t {
    case .adult: 60
    case .bike: 20
    case .child, .senior: 30
    }
}
print(price(.child))`,
      tests: sw`
test("prices") { expect([Ticket.adult, .child, .senior, .bike].map(price), [60, 30, 30, 20]) }
test("no default") { avoids("default", "Name the cases.") }`
    },
    {
      id: 'ex-tuple',
      title: 'All combinations',
      instructions: `<p><code>sign</code> depends on two things: closed and night gives <code>lights off</code>; closed by day gives <code>see you tomorrow</code>; open gives <code>come in</code>, day or night.</p>`,
      starter: sw`
func sign(isOpen: Bool, isNight: Bool) -> String {
    return ""
}
print(sign(isOpen: false, isNight: true))`,
      hint: 'switch (isOpen, isNight) { case (true, _): … }',
      solution: sw`
func sign(isOpen: Bool, isNight: Bool) -> String {
    switch (isOpen, isNight) {
    case (true, _): "come in"
    case (false, true): "lights off"
    case (false, false): "see you tomorrow"
    }
}
print(sign(isOpen: false, isNight: true))`,
      tests: sw`
test("all four") {
    expect(sign(isOpen: true, isNight: true), "come in"); expect(sign(isOpen: true, isNight: false), "come in")
    expect(sign(isOpen: false, isNight: true), "lights off"); expect(sign(isOpen: false, isNight: false), "see you tomorrow")
}
test("no default") { avoids("default", "The tuple covers everything."); uses("switch", "Use a switch over the tuple.") }`
    }
  ],
  quiz: [
    { q: 'Why should you avoid <code>default</code> for your own enums?', options: ['It is slow', 'A new case would be swallowed without a message', 'It is not allowed', 'It needs <code>break</code>'], answer: 1, explain: 'The error for a missing case is a gift. Do not throw it away.' },
    { q: 'What does <code>@unknown default</code> do in addition?', options: ['Nothing', 'It warns when a known case is missing', 'It runs first', 'It prints the case'], answer: 1, explain: 'It is meant for enums of system libraries that may grow.' },
    { q: 'How many patterns do you need for <code>switch (a, b)</code> with two <code>Bool</code> values?', options: ['Always four', 'As many as you like, if together they cover all four pairs', 'Two', 'One'], answer: 1, explain: '<code>(true, _)</code> covers two pairs at once.' },
    { q: '<code>case let x where x &lt; 10</code> and <code>case let x where x &gt;= 10</code>. Complete?', options: ['Yes', 'No, the compiler does not count conditions', 'Only for <code>Int</code>', 'Only with <code>break</code>'], answer: 1, explain: 'Make the last one a plain <code>default</code> or <code>case _</code>.' }
  ],
  project: {
    id: 'ex-game',
    title: 'Project: wind, rock, sail',
    instructions: `<p>A game like rock, paper, scissors: <b>wind</b> fills the <b>sail</b> and wins, the <b>sail</b> covers the <b>rock</b> and wins, the <b>rock</b> stops the <b>wind</b> and wins. Write an enum <code>Move</code>, an enum <code>Outcome</code> (<code>win</code>, <code>lose</code>, <code>draw</code>), and <code>play(_ me: Move, against other: Move) -&gt; Outcome</code> with one <code>switch</code> over the tuple and without <code>default</code>. Then write <code>score(_ rounds: [(Move, Move)]) -&gt; Int</code>: 2 points for a win, 1 for a draw.</p>`,
    starter: sw`
enum Move { case wind, rock, sail }
enum Outcome { case win, lose, draw }`,
    hint: 'Three winning pairs, three drawn pairs, three losing pairs. Several patterns fit in one case, separated by commas.',
    solution: sw`
enum Move { case wind, rock, sail }
enum Outcome { case win, lose, draw }

func play(_ me: Move, against other: Move) -> Outcome {
    switch (me, other) {
    case (.wind, .sail), (.sail, .rock), (.rock, .wind): .win
    case (.wind, .wind), (.sail, .sail), (.rock, .rock): .draw
    case (.sail, .wind), (.rock, .sail), (.wind, .rock): .lose
    }
}
func score(_ rounds: [(Move, Move)]) -> Int {
    var points = 0
    for (me, other) in rounds {
        switch play(me, against: other) {
        case .win: points += 2
        case .draw: points += 1
        case .lose: break
        }
    }
    return points
}`,
    tests: sw`
test("wins") { expect(play(.wind, against: .sail), .win); expect(play(.sail, against: .rock), .win); expect(play(.rock, against: .wind), .win) }
test("the rest") { expect(play(.sail, against: .wind), .lose); expect(play(.rock, against: .rock), .draw); expect(play(.wind, against: .rock), .lose) }
test("score") { expect(score([(.wind, .sail), (.rock, .rock), (.wind, .rock)]), 3); expect(score([]), 0) }
test("no default") { avoids("default", "Name all nine pairs.") }`
  }
});
