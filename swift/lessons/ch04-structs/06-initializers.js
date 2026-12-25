window.LESSONS.push({
  id: 'initializers',
  title: 'Initializers',
  summary: 'Every property gets its value before anybody may touch the thing.',
  sections: [
    {
      heading: 'The rule',
      html: `
        <p>When an initializer ends, every stored property must have a value. The compiler checks that. There are no half-finished values in Swift.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Boat {
    let name: String
    let seats: Int
    init(name: String) {
        self.name = name
    }
}
print(Boat(name: "Heron"))` }
      ]
    },
    {
      heading: 'Your own init',
      html: `
        <p>Write one when you calculate, check or shorten something. <code>self.</code> tells the property from the parameter.</p>
        <p>With your own <code>init</code> inside the struct, the free one is gone. Write yours in an <code>extension</code>, and you keep both.</p>`,
      examples: [
        { code: sw`
struct Boat {
    let name: String
    let seats: Int

    init(name: String, rows: Int) {
        self.name = name
        self.seats = rows * 2
    }
}
print(Boat(name: "Heron", rows: 3).seats)` },
        { code: sw`
struct Boat { let name: String; let seats: Int }
extension Boat {
    init(small name: String) { self.init(name: name, seats: 2) }   // passes the work on
}
print(Boat(name: "Heron", seats: 8), Boat(small: "Tern"))` }
      ]
    },
    {
      heading: 'An init that may say no',
      html: `
        <p><code>init?</code> can give <code>nil</code>. Then nobody can ever hold an invalid value. <code>Int("x")</code> works exactly like this.</p>`,
      examples: [
        { code: sw`
struct Pier {
    let number: Int
    init?(_ number: Int) {
        guard (1...9).contains(number) else { return nil }
        self.number = number
    }
}
print(Pier(4)?.number ?? 0, Pier(12)?.number ?? 0)` }
      ]
    },
    {
      heading: 'Classes: two phases',
      html: `
        <p>A class can have a parent (next lesson). Then the order is fixed: first your <b>own</b> properties, then <code>super.init</code>, and only then may you use <code>self</code>.</p>`,
      examples: [
        { code: sw`
class Vessel {
    let name: String
    init(name: String) { self.name = name }
}
class Ferry: Vessel {
    let cars: Int
    init(name: String, cars: Int) {
        self.cars = cars            // 1. my own
        super.init(name: name)      // 2. the parent's
        print("\(self.name) is ready")   // 3. now everything is there
    }
    convenience init(small name: String) {     // a shortcut to the real init
        self.init(name: name, cars: 20)
    }
}
print(Ferry(small: "Heron").cars)` },
        { caption: 'The wrong order:', expectError: true, code: sw`
class Vessel {
    let name: String
    init(name: String) { self.name = name }
}
class Ferry: Vessel {
    let cars: Int
    init(name: String, cars: Int) {
        super.init(name: name)
        self.cars = cars
    }
}
print(Ferry(name: "Heron", cars: 4).cars)` }
      ],
      tip: 'Structs are complete after <code>init</code>, and so are classes. That is why you never have to ask "was this set up already?" in Swift.'
    }
  ],
  exercises: [
    {
      id: 'in-check',
      title: 'Only valid seats',
      instructions: `<p><code>Seat("12C")</code> should have <code>row</code> 12 and <code>letter</code> C. Rows go from 1 to 30, letters from A to F. Everything else gives <code>nil</code>. The checks for the shape of the text are done.</p>`,
      starter: sw`
struct Seat {
    let row: Int
    let letter: Character

    init?(_ text: String) {
        guard let letter = text.last, let row = Int(text.dropLast()) else { return nil }
        self.row = row
        self.letter = letter
    }
}`,
      hint: '(1...30).contains(row), ("A"..."F").contains(letter)',
      solution: sw`
struct Seat {
    let row: Int
    let letter: Character

    init?(_ text: String) {
        guard let letter = text.last, let row = Int(text.dropLast()),
              (1...30).contains(row), ("A"..."F").contains(letter) else { return nil }
        self.row = row
        self.letter = letter
    }
}`,
      tests: sw`
test("valid") { expect(Seat("12C")?.row, 12); expect(Seat("1F")?.letter, "F") }
test("invalid") { for bad in ["", "C", "31A", "0A", "12G", "12"] { expect(Seat(bad) == nil, "\"\(bad)\" is not a seat.") } }`
    },
    {
      id: 'in-both',
      title: 'Keep both',
      instructions: `<p><code>Ticket</code> should have the free initializer <b>and</b> <code>Ticket(childTo:)</code>, with the price 30.</p>`,
      starter: sw`
struct Ticket {
    let port: String
    let price: Int
    init(childTo port: String) {
        self.port = port
        self.price = 30
    }
}`,
      hint: 'Move the init into extension Ticket { } and call self.init(port:price:).',
      solution: sw`
struct Ticket {
    let port: String
    let price: Int
}
extension Ticket {
    init(childTo port: String) {
        self.init(port: port, price: 30)
    }
}`,
      tests: sw`
test("both") { expect(Ticket(port: "Oslo", price: 60).price, 60); expect(Ticket(childTo: "Oslo").price, 30); expect(Ticket(childTo: "Oslo").port, "Oslo") }`
    }
  ],
  quiz: [
    { q: 'What must be true at the end of every initializer?', options: ['Every stored property has a value', 'Every property is 0', '<code>super</code> was called', 'Nothing'], answer: 0, explain: 'The compiler checks every way through it.' },
    { q: 'What does <code>init?</code> allow?', options: ['Optional parameters', 'Giving <code>nil</code> instead of a value', 'Being skipped', 'Being called twice'], answer: 1, explain: 'A type with such an init guards its own rules.' },
    { q: 'You write an <code>init</code> inside a struct. What happens to the free one?', options: ['Both exist', 'It is gone', 'It is private', 'An error'], answer: 1, explain: 'Put yours in an extension to keep both.' },
    { q: 'In a subclass, what comes first in <code>init</code>?', options: ['<code>super.init</code>', 'A <code>print</code>', 'Setting your own properties', 'It does not matter'], answer: 2, explain: 'Own properties, then <code>super.init</code>, then everything else.' }
  ],
  project: {
    id: 'in-time',
    title: 'Project: a clock time',
    instructions: `<p>Write a struct <code>Time</code> with the constants <code>hour</code> and <code>minute</code>:</p>
      <ul><li><code>init?(hour:minute:)</code> checks 0 to 23 and 0 to 59</li><li><code>init?(_ text: String)</code> reads <code>8:05</code>, by passing the work on</li><li><code>init(minutes: Int)</code> takes minutes since midnight and always works, also for 1500 (that is 1:00) and -10 (that is 23:50)</li><li><code>text</code> gives <code>8:05</code></li></ul>`,
    starter: sw`
struct Time {
    let hour: Int
    let minute: Int
}`,
    hint: 'For the minutes: let m = ((minutes % 1440) + 1440) % 1440. Splitting: text.split(separator: ":").',
    solution: sw`
struct Time {
    let hour: Int
    let minute: Int

    init?(hour: Int, minute: Int) {
        guard (0...23).contains(hour), (0...59).contains(minute) else { return nil }
        self.hour = hour
        self.minute = minute
    }
    init?(_ text: String) {
        let parts = text.split(separator: ":")
        guard parts.count == 2, let h = Int(parts[0]), let m = Int(parts[1]) else { return nil }
        self.init(hour: h, minute: m)
    }
    init(minutes: Int) {
        let m = ((minutes % 1440) + 1440) % 1440
        hour = m / 60
        minute = m % 60
    }
    var text: String { "\(hour):\(minute < 10 ? "0" : "")\(minute)" }
}`,
    tests: sw`
test("hour and minute") { expect(Time(hour: 8, minute: 5)?.text, "8:05"); expect(Time(hour: 24, minute: 0) == nil, "24:00 does not exist."); expect(Time(hour: 1, minute: 60) == nil, "Minute 60 does not exist.") }
test("from text") { expect(Time("13:45")?.hour, 13); expect(Time("13") == nil, "There is no minute."); expect(Time("25:00") == nil, "25 is too much.") }
test("from minutes") { expect(Time(minutes: 485).text, "8:05"); expect(Time(minutes: 1500).text, "1:00"); expect(Time(minutes: -10).text, "23:50") }`
  }
});
