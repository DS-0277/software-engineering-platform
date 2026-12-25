window.LESSONS.push({
  id: 'modules',
  title: 'Modules and Access Control',
  summary: 'Who may see what: six levels, and why less is more.',
  sections: [
    {
      heading: 'What a module is',
      html: `
        <p>A module is a unit that is compiled and shipped together: an app, a library, a test bundle. With <code>import</code>, you get to see what another module offers. Inside one module, all files see each other without any import.</p>`
    },
    {
      heading: 'Six levels',
      html: `
        <p>From closed to open:</p>
        <ul><li><code>private</code>: only in this type (and its extensions in the same file)</li><li><code>fileprivate</code>: only in this file</li><li><code>internal</code>: in the whole module. <b>This is what you get when you write nothing.</b></li><li><code>package</code>: in all modules of the same package</li><li><code>public</code>: everywhere, but others may not subclass or override</li><li><code>open</code>: everywhere, and others may subclass and override</li></ul>`,
      examples: [
        { expectError: true, code: sw`
struct Till {
    private var money = 0
    mutating func pay(_ kr: Int) { money += kr }
}
var till = Till()
till.pay(50)
print(till.money)` }
      ]
    },
    {
      heading: 'Read yes, write no',
      html: `
        <p>Often, others should see a value but not change it. <code>private(set)</code> does exactly that.</p>`,
      examples: [
        { code: sw`
struct Till {
    private(set) var money = 0
    mutating func pay(_ kr: Int) { money += kr }
}
var till = Till()
till.pay(50)
print(till.money)            // reading is allowed` },
        { caption: 'With private(set), nobody can write from outside:', expectError: true, code: sw`
struct Till { private(set) var money = 0 }
var till = Till()
till.money = 1_000_000` }
      ]
    },
    {
      heading: 'Several files',
      html: `
        <p>In this page, a line <code>// === Name.swift ===</code> begins a new file. <code>fileprivate</code> and <code>private</code> at the top level end at the border of the file.</p>`,
      examples: [
        { code: sw`
// === Price.swift ===
struct Price {
    let kr: Int
    var text: String { "\(kr) \(unit)" }
}
fileprivate let unit = "NOK"

// === Weight.swift ===
struct Weight {
    let value: Int
    var text: String { "\(value) \(unit)" }
}
fileprivate let unit = "kg"          // no conflict: it belongs to another file

// === main.swift ===
print(Price(kr: 60).text, "for", Weight(value: 20).text)` }
      ]
    },
    {
      heading: 'public needs more care',
      html: `
        <p>What is <code>public</code> is a promise to people you do not know. Two traps:</p>
        <ul><li>A <code>public struct</code> still has an <b>internal</b> memberwise initializer. Write a <code>public init</code> yourself.</li><li>A public function may only use public types.</li></ul>`,
      examples: [
        { expectError: true, code: sw`
struct Secret { let text = "x" }
public func reveal() -> Secret { Secret() }` },
        { caption: 'A small library', noRun: true, code: sw`
public struct Ferry: Sendable {
    public let name: String
    public private(set) var seats: Int
    var internalNumber = 0                 // stays inside

    public init(name: String, seats: Int) {
        self.name = name
        self.seats = seats
    }
}` }
      ],
      tip: 'Begin with <code>private</code> and open up only when somebody needs it. Opening is easy. Closing breaks other people\'s code.'
    }
  ],
  exercises: [
    {
      id: 'md-till',
      title: 'A safe account',
      instructions: `<p>Nobody should change <code>balance</code> from outside or see <code>log</code> at all. Everything else keeps working.</p>`,
      starter: sw`
struct Account {
    var balance = 0
    var log: [Int] = []

    mutating func deposit(_ kr: Int) {
        balance += kr
        log.append(kr)
    }
    var deposits: Int { log.count }
}`,
      hint: 'private(set) var and private var',
      solution: sw`
struct Account {
    private(set) var balance = 0
    private var log: [Int] = []

    mutating func deposit(_ kr: Int) {
        balance += kr
        log.append(kr)
    }
    var deposits: Int { log.count }
}`,
      tests: sw`
test("it still works") { var a = Account(); a.deposit(50); a.deposit(20); expect(a.balance, 70); expect(a.deposits, 2) }
test("locked") { uses(#"private\(set\)\s+var\s+balance"#, "balance: reading yes, writing no."); uses(#"private\s+var\s+log"#, "log should be private.") }`
    },
    {
      id: 'md-files',
      title: 'One secret for each file',
      instructions: `<p>Both files have a helper <code>format</code>, and they clash. Solve it without renaming anything.</p>`,
      starter: sw`
// === Tide.swift ===
func format(_ x: Int) -> String { "\(x) cm" }
func tideText(_ x: Int) -> String { "tide: " + format(x) }

// === main.swift ===
func format(_ x: Int) -> String { "\(x) kr" }
print(tideText(40), format(60))`,
      hint: 'private in front of the helper in Tide.swift makes it visible only there.',
      solution: sw`
// === Tide.swift ===
private func format(_ x: Int) -> String { "\(x) cm" }
func tideText(_ x: Int) -> String { "tide: " + format(x) }

// === main.swift ===
private func format(_ x: Int) -> String { "\(x) kr" }
print(tideText(40), format(60))`,
      tests: sw`
test("the output") { expect(output, "tide: 40 cm 60 kr") }`
    }
  ],
  quiz: [
    { q: 'You write no access level. What do you get?', options: ['<code>private</code>', '<code>internal</code>', '<code>public</code>', '<code>open</code>'], answer: 1, explain: 'Visible in the whole module, and not outside.' },
    { q: 'What is the difference between <code>public</code> and <code>open</code>?', options: ['None', '<code>open</code> classes may be subclassed in other modules', '<code>open</code> is for files', '<code>public</code> is only for structs'], answer: 1, explain: '<code>open</code> exists only for classes and their members.' },
    { q: 'What does <code>private(set) var seats</code> allow?', options: ['Nothing', 'Everyone may read (as far as the rest allows), only the type may write', 'Only writing', 'Reading once'], answer: 1, explain: 'A very useful middle way.' },
    { q: 'A public struct cannot be created from another module. Why?', options: ['Structs never can', 'Its automatic initializer is internal', 'It needs <code>open</code>', '<code>import</code> is missing'], answer: 1, explain: 'Write a <code>public init</code>.' }
  ],
  project: {
    id: 'md-lib',
    title: 'Project: a library with a clean door',
    instructions: `<p>Split the library into two files. <code>Booking.swift</code> holds everything for users, <code>Rules.swift</code> holds the inside.</p>
      <ul><li><code>public struct Booking</code>: <code>public let name</code>, <code>seats</code> readable for everybody but written only inside, a <code>public init?(name:seats:)</code> that asks the rules</li><li><code>public mutating func add(_ n: Int) -&gt; Bool</code>: only if the rules allow the new number</li><li><code>Rules</code> (internal): <code>static func isAllowed(name: String, seats: Int) -&gt; Bool</code>: name not empty, 1 to 9 seats. The number 9 is a <code>private</code> constant in it.</li></ul>`,
    starter: sw`
// === Rules.swift ===

// === Booking.swift ===

// === main.swift ===
if var b = Booking(name: "Ada", seats: 8) {
    print(b.add(1), b.add(1), b.seats)
}`,
    hint: 'public private(set) var seats: Int',
    solution: sw`
// === Rules.swift ===
enum Rules {
    private static let most = 9
    static func isAllowed(name: String, seats: Int) -> Bool {
        !name.isEmpty && (1...most).contains(seats)
    }
}
// === Booking.swift ===
public struct Booking {
    public let name: String
    public private(set) var seats: Int

    public init?(name: String, seats: Int) {
        guard Rules.isAllowed(name: name, seats: seats) else { return nil }
        self.name = name
        self.seats = seats
    }
    public mutating func add(_ n: Int) -> Bool {
        guard Rules.isAllowed(name: name, seats: seats + n) else { return false }
        seats += n
        return true
    }
}
// === main.swift ===
if var b = Booking(name: "Ada", seats: 8) {
    print(b.add(1), b.add(1), b.seats)
}`,
    tests: sw`
test("the program") { expect(output, "true false 9") }
test("rules") { expect(Booking(name: "", seats: 2) == nil, "A name is needed."); expect(Booking(name: "Bo", seats: 0) == nil, "0 seats are not allowed."); expect(Rules.isAllowed(name: "Bo", seats: 9), true) }
test("the door") { uses(#"public\s+struct\s+Booking"#, "Booking is public."); uses(#"public\s+init\?"#, "Its initializer too."); uses(#"private\s+static\s+let"#, "The 9 is a private constant.") }`
  }
});
