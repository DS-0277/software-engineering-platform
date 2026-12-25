window.LESSONS.push({
  id: 'associated-values',
  title: 'Associated Values',
  summary: 'Each case carries its own cargo.',
  sections: [
    {
      heading: 'A case with luggage',
      html: `
        <p>A payment is cash, or by card with a number, or an invoice with an address. Each kind needs different data. In Swift, the data travels with the case.</p>`,
      examples: [
        { code: sw`
enum Payment {
    case cash
    case card(number: String)
    case invoice(to: String, days: Int)
}
let payments: [Payment] = [.cash, .card(number: "4242"), .invoice(to: "Bergen", days: 30)]
for p in payments { print(p) }` }
      ]
    },
    {
      heading: 'Taking the cargo out',
      html: `
        <p>In a <code>switch</code>, <code>let</code> gives names to the values. You do not have to name what you do not need.</p>
        <p><code>case let</code> in front catches all values at once.</p>`,
      examples: [
        { code: sw`
enum Payment {
    case cash
    case card(number: String)
    case invoice(to: String, days: Int)
}
func text(_ payment: Payment) -> String {
    switch payment {
    case .cash: "paid in cash"
    case .card(let number): "card ending in \(number)"
    case .invoice(let city, days: 0): "due today in \(city)"
    case let .invoice(to: city, days: days): "to \(city), \(days) days"
    }
}
print(text(.card(number: "4242")))
print(text(.invoice(to: "Oslo", days: 0)))
print(text(.invoice(to: "Oslo", days: 14)))` }
      ]
    },
    {
      heading: 'Only one case is interesting',
      html: `
        <p>Then <code>if case</code> is shorter than a whole <code>switch</code>.</p>`,
      examples: [
        { code: sw`
enum Payment { case cash, card(number: String) }
let p = Payment.card(number: "4242")

if case .card(let number) = p {
    print("card", number)
}` }
      ]
    },
    {
      heading: 'Why this is so good',
      html: `
        <p>Compare it with a struct that has all the fields: <code>cardNumber: String?</code>, <code>city: String?</code>, <code>days: Int?</code>. It could hold a card number <b>and</b> an address, or nothing at all. With the enum, such a value cannot be built.</p>`,
      examples: [
        { expectError: true, code: sw`
enum Payment { case cash, card(number: String) }
let p = Payment.card
let q: Payment = .cash(number: "4242")
print(p, q)` }
      ]
    },
    {
      heading: 'You know two of them already',
      html: `
        <p><code>Optional</code> is <code>.none</code> or <code>.some(value)</code>. <code>Result</code> is <code>.success(value)</code> or <code>.failure(error)</code> (Chapter 10). Both are plain enums with cargo.</p>`,
      examples: [
        { code: sw`
let depth: Int? = .some(7)
let answer: Result<Int, Never> = .success(7)
print(depth == 7, answer)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'as-area',
      title: 'Areas',
      instructions: `<p>Complete <code>area</code>: a circle has a radius (use 3 for pi, to keep the numbers simple), a rectangle a width and a height.</p>`,
      starter: sw`
enum Shape {
    case circle(radius: Double)
    case rectangle(width: Double, height: Double)
}
func area(_ shape: Shape) -> Double {
    return 0
}
print(area(.circle(radius: 2)))`,
      hint: 'case .circle(let r): 3 * r * r',
      solution: sw`
enum Shape {
    case circle(radius: Double)
    case rectangle(width: Double, height: Double)
}
func area(_ shape: Shape) -> Double {
    switch shape {
    case .circle(let r): 3 * r * r
    case let .rectangle(width, height): width * height
    }
}
print(area(.circle(radius: 2)))`,
      tests: sw`
test("circle") { expect(area(.circle(radius: 2)), 12) }
test("rectangle") { expect(area(.rectangle(width: 2, height: 5)), 10) }`
    },
    {
      id: 'as-if',
      title: 'Only the lost ones',
      instructions: `<p><code>lostNames</code> should give the names of all lost things. Use <code>if case</code> or <code>for case</code>.</p>`,
      starter: sw`
enum Report {
    case found(String)
    case lost(String, place: String)
}
func lostNames(_ reports: [Report]) -> [String] {
    return []
}
print(lostNames([.lost("hat", place: "deck 2"), .found("key")]))`,
      hint: 'for case .lost(let name, _) in reports { … }',
      solution: sw`
enum Report {
    case found(String)
    case lost(String, place: String)
}
func lostNames(_ reports: [Report]) -> [String] {
    var names: [String] = []
    for case .lost(let name, _) in reports {
        names.append(name)
    }
    return names
}
print(lostNames([.lost("hat", place: "deck 2"), .found("key")]))`,
      tests: sw`
test("the names") { expect(lostNames([.lost("hat", place: "a"), .found("key"), .lost("bag", place: "b")]), ["hat", "bag"]) }
test("none") { expect(lostNames([.found("key")]), []) }`
    }
  ],
  quiz: [
    { q: 'What does <code>case card(number: String)</code> mean?', options: ['Every payment has a number', 'A payment that is a card carries a number', 'The number is fixed', 'The card is optional'], answer: 1, explain: 'Each case decides about its own cargo.' },
    { q: 'How do you look at only one case?', options: ['<code>if p == .card</code>', '<code>if case .card(let number) = p</code>', '<code>p.card.number</code>', '<code>p as? card</code>'], answer: 1, explain: '<code>==</code> would need the whole value, including the number.' },
    { q: 'What is wrong with a struct full of optionals for "one of several kinds"?', options: ['It is too fast', 'It allows combinations that make no sense', 'It cannot be printed', 'Optionals are not allowed in structs'], answer: 1, explain: 'With an enum, senseless values cannot even be built.' },
    { q: 'Which well-known type is an enum with cargo?', options: ['<code>Array</code>', '<code>Int</code>', '<code>Optional</code>', '<code>String</code>'], answer: 2, explain: '<code>.some(value)</code> and <code>.none</code>.' }
  ],
  project: {
    id: 'as-log',
    title: 'Project: the ship\'s log',
    instructions: `<p>Write an enum <code>Entry</code> with the cases <code>departed(from: String, minute: Int)</code>, <code>arrived(at: String, minute: Int)</code>, <code>sighted(String)</code> and <code>note</code>, which has no cargo. Add to it:</p>
      <ul><li><code>text</code>: <code>left Bergen at 480</code>, <code>reached Oslo at 900</code>, <code>saw whale</code>, <code>note</code></li><li><code>minute</code>: an <code>Int?</code>, only for the first two</li></ul>
      <p>Then write <code>travelTime(_ log: [Entry]) -&gt; Int?</code>: the last arrival minus the first departure, or <code>nil</code> if one of them is missing.</p>`,
    starter: sw`
enum Entry {
    case note
}`,
    hint: 'Go through the log with a switch or with if case, and keep var start: Int? and var end: Int?.',
    solution: sw`
enum Entry {
    case departed(from: String, minute: Int)
    case arrived(at: String, minute: Int)
    case sighted(String)
    case note

    var text: String {
        switch self {
        case let .departed(port, minute): "left \(port) at \(minute)"
        case let .arrived(port, minute): "reached \(port) at \(minute)"
        case .sighted(let thing): "saw \(thing)"
        case .note: "note"
        }
    }
    var minute: Int? {
        switch self {
        case .departed(_, let m), .arrived(_, let m): m
        default: nil
        }
    }
}
func travelTime(_ log: [Entry]) -> Int? {
    var start: Int?, end: Int?
    for entry in log {
        if case .departed(_, let m) = entry, start == nil { start = m }
        if case .arrived(_, let m) = entry { end = m }
    }
    guard let start, let end else { return nil }
    return end - start
}`,
    tests: sw`
let entries: [Entry] = [.note, .departed(from: "Bergen", minute: 480), .sighted("whale"), .arrived(at: "Voss", minute: 600), .departed(from: "Voss", minute: 610), .arrived(at: "Oslo", minute: 900)]
test("text") { expect(entries.map { $0.text }, ["note", "left Bergen at 480", "saw whale", "reached Voss at 600", "left Voss at 610", "reached Oslo at 900"]) }
test("minute") { expect(entries.compactMap { $0.minute }, [480, 600, 610, 900]) }
test("travel time") { expect(travelTime(entries), 420); expect(travelTime([.note]) == nil, "There is no departure.") }`
  }
});
