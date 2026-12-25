window.LESSONS.push({
  id: 'cap-tickets',
  title: 'Ferry Ticket Calculator',
  summary: 'Prices, children, groups and return trips. Functions, enums and money at work.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A ticket office for the ferries of Swift Harbour. A traveller types one line, and the program prints a receipt.</p>
        <p>In every capstone, the exercises are the <b>milestones</b>. Solve them in order. The project at the end puts them together. You may copy your own code from the milestones, and you should.</p>`,
      examples: [
        { caption: 'Input and output', noRun: true, lang: 'text', code: sw`
adult 2, child 1, bike 1 return

adult x2      120.00
child x1       30.00
bike x1        25.50
return        +175.50
discount      -35.10
total         315.90` }
      ]
    },
    {
      heading: 'Money is a whole number',
      html: `
        <p>Never count money with <code>Double</code>. We count in <b>øre</b> (one krone has 100) with <code>Int</code>, and make text of it only at the very end.</p>`,
      examples: [
        { code: sw`
import Foundation

print(0.1 + 0.2)
let ore = 31590
print(String(format: "%d.%02d", ore / 100, ore % 100))
print((17550 * 2 * 10 + 50) / 100)       // 10 percent, rounded to a whole øre` }
      ]
    },
    {
      heading: 'Fixed kinds are an enum',
      html: `
        <p>There are exactly three kinds of tickets. An enum with a raw value knows their names, <code>allCases</code> knows them all, and a wrong word gives <code>nil</code>.</p>`,
      examples: [
        { code: sw`
enum Kind: String, CaseIterable {
    case adult, child, bike
    var price: Int {
        switch self {
        case .adult: 6000
        case .child: 3000
        case .bike: 2550
        }
    }
}
print(Kind(rawValue: "child")?.price ?? 0, Kind(rawValue: "dog") == nil)` }
      ]
    },
    {
      heading: 'The rules',
      html: `
        <ul><li>A return trip costs twice the way there, and then 10 percent less on everything.</li><li>From 10 people on (bikes are not people), there is a group discount of 20 percent. It is <b>not</b> added to the other one: the larger discount counts.</li><li>At least one person must travel. A bike alone gets no ticket.</li></ul>`,
      tip: 'Work out the example at the top on paper first: 120 + 30 + 25.50 is 175.50. Twice that is 351, minus 10 percent is 315.90.'
    }
  ],
  exercises: [
    {
      id: 'tk-money',
      title: 'Milestone 1: money as text',
      instructions: `<p>Write <code>money(_ ore: Int) -&gt; String</code>: <code>1250</code> becomes <code>12.50</code>, <code>-5</code> becomes <code>-0.05</code>. And <code>percent(_ p: Int, of ore: Int) -&gt; Int</code>, rounded to the nearest øre (a half goes up; the amounts are never negative).</p>`,
      starter: sw`
import Foundation`,
      hint: 'Take the sign off first: (ore < 0 ? "-" : "") + …, then work with abs(ore). Rounding: (ore * p + 50) / 100',
      solution: sw`
import Foundation

func money(_ ore: Int) -> String {
    (ore < 0 ? "-" : "") + String(format: "%d.%02d", abs(ore) / 100, abs(ore) % 100)
}
func percent(_ p: Int, of ore: Int) -> Int { (ore * p + 50) / 100 }`,
      tests: sw`
test("money") { expect([1250, 5, 0, -5, -1205, 100].map(money), ["12.50", "0.05", "0.00", "-0.05", "-12.05", "1.00"]) }
test("percent") { expect(percent(10, of: 35100), 3510); expect(percent(10, of: 5), 1); expect(percent(10, of: 4), 0) }`
    },
    {
      id: 'tk-parse',
      title: 'Milestone 2: read the line',
      instructions: `<p>Write <code>parse(_ line: String) throws(TicketError) -&gt; Order</code>. The line looks like <code>adult 2, child 1 return</code>. The word <code>return</code> stands at the end or is missing.</p>
        <p>Errors: <code>unknown("dog")</code> for a wrong kind, <code>badNumber("x")</code> if there is no number from 1 to 99, <code>empty</code> if nothing is there. The same kind twice is added up.</p>`,
      starter: sw`
enum Kind: String, CaseIterable { case adult, child, bike }
enum TicketError: Error, Equatable { case empty, unknown(String), badNumber(String) }
struct Order: Equatable {
    var counts: [Kind: Int] = [:]
    var isReturn = false
}`,
      hint: 'Split at spaces first and look whether the last word is return. Then join again and split at the commas. Each part must have two words; a missing number is badNumber("").',
      solution: sw`
enum Kind: String, CaseIterable { case adult, child, bike }
enum TicketError: Error, Equatable { case empty, unknown(String), badNumber(String) }
struct Order: Equatable {
    var counts: [Kind: Int] = [:]
    var isReturn = false
}
func parse(_ line: String) throws(TicketError) -> Order {
    var order = Order()
    var words = line.split(separator: " ")
    if words.last == "return" {
        order.isReturn = true
        words.removeLast()
    }
    for part in words.joined(separator: " ").split(separator: ",") {
        let pair = part.split(separator: " ").map(String.init)
        guard let name = pair.first else { continue }
        guard let kind = Kind(rawValue: name) else { throw .unknown(name) }
        let text = pair.dropFirst().joined(separator: " ")
        guard let n = Int(text), (1...99).contains(n) else { throw .badNumber(text) }
        order.counts[kind, default: 0] += n
    }
    if order.counts.isEmpty { throw .empty }
    return order
}`,
      tests: sw`
func bad(_ s: String) -> TicketError? { do { _ = try parse(s); return nil } catch { return error } }
test("good lines") { expect(try parse("adult 2, child 1 return"), Order(counts: [.adult: 2, .child: 1], isReturn: true)); expect(try parse(" bike 1,adult 1, adult 3 "), Order(counts: [.bike: 1, .adult: 4], isReturn: false)) }
test("bad lines") { expect(bad(""), .empty); expect(bad("return"), .empty); expect(bad("adult 1, dog 2"), .unknown("dog")); expect(bad("adult x"), .badNumber("x")); expect(bad("adult"), .badNumber("")); expect(bad("adult 0"), .badNumber("0")); expect(bad("child 100"), .badNumber("100")) }`
    }
  ],
  quiz: [
    { q: 'Why do we count in øre and not in kroner with decimals?', options: ['It is shorter', 'A <code>Double</code> cannot store many decimal numbers exactly', '<code>Int</code> is newer', 'Because of the format'], answer: 1, explain: '0.1 + 0.2 already shows it.' },
    { q: 'What does <code>Kind(rawValue: "dog")</code> give?', options: ['An error', '<code>nil</code>', 'A new case', 'An empty text'], answer: 1, explain: 'So checking the input is already built in.' },
    { q: 'Two discounts could apply. Where should this rule stand?', options: ['In every place that prints', 'In one place, here <code>Order.discount</code>', 'In the receipt text', 'In a comment'], answer: 1, explain: 'When the rule changes, you change one line.' },
    { q: 'Why does <code>parse</code> throw instead of printing something?', options: ['It is faster', 'So the caller decides what the user gets to see', 'Printing is forbidden', 'Because of the enum'], answer: 1, explain: 'And a test can check the exact error.' }
  ],
  project: {
    id: 'tk-project',
    title: 'Capstone: the ticket office',
    instructions: `<p>Put it together: <code>receipt(for line: String) -&gt; String</code>.</p>
      <ul><li>One line for each kind, in the order adult, child, bike. The left part is filled up to 10 characters, the amount is aligned to the right with a width of 10.</li><li><code>return</code> with a plus sign, <code>discount</code> with a minus sign: only if they apply. Then <code>total</code>.</li><li>The rules for discounts are above.</li><li>For mistakes, one line: <code>unknown ticket: dog</code>, <code>not a number: x</code>, <code>please say who travels</code> (empty, or only bikes).</li></ul>
      <p>Prices: adult 60.00, child 30.00, bike 25.50.</p>`,
    starter: sw`
import Foundation`,
    hint: 'func row(_ name: String, _ text: String) -> String: fill both sides with String(repeating: " ", count: …). The groups: people = adults + children.',
    solution: sw`
import Foundation

enum Kind: String, CaseIterable {
    case adult, child, bike
    var price: Int {
        switch self {
        case .adult: 6000
        case .child: 3000
        case .bike: 2550
        }
    }
}
enum TicketError: Error, Equatable {
    case empty, unknown(String), badNumber(String)
    var text: String {
        switch self {
        case .empty: "please say who travels"
        case .unknown(let name): "unknown ticket: \(name)"
        case .badNumber(let text): "not a number: \(text)"
        }
    }
}
struct Order: Equatable {
    var counts: [Kind: Int] = [:]
    var isReturn = false

    var people: Int { counts[.adult, default: 0] + counts[.child, default: 0] }
    var oneWay: Int { counts.reduce(0) { $0 + $1.key.price * $1.value } }
    var discount: Int { people >= 10 ? 20 : (isReturn ? 10 : 0) }
}

func parse(_ line: String) throws(TicketError) -> Order {
    var order = Order()
    var words = line.split(separator: " ")
    if words.last == "return" {
        order.isReturn = true
        words.removeLast()
    }
    for part in words.joined(separator: " ").split(separator: ",") {
        let pair = part.split(separator: " ").map(String.init)
        guard let name = pair.first else { continue }
        guard let kind = Kind(rawValue: name) else { throw .unknown(name) }
        let text = pair.dropFirst().joined(separator: " ")
        guard let n = Int(text), (1...99).contains(n) else { throw .badNumber(text) }
        order.counts[kind, default: 0] += n
    }
    if order.people == 0 { throw .empty }
    return order
}
func money(_ ore: Int) -> String { String(format: "%d.%02d", ore / 100, ore % 100) }
func percent(_ p: Int, of ore: Int) -> Int { (ore * p + 50) / 100 }

func row(_ name: String, _ amount: String) -> String {
    name + String(repeating: " ", count: max(0, 10 - name.count)) + String(repeating: " ", count: max(0, 10 - amount.count)) + amount
}
func receipt(for line: String) -> String {
    let order: Order
    do { order = try parse(line) } catch { return error.text }

    var rows = Kind.allCases.compactMap { kind in
        order.counts[kind].map { row("\(kind) x\($0)", money(kind.price * $0)) }
    }
    var sum = order.oneWay
    if order.isReturn {
        rows.append(row("return", "+" + money(sum)))
        sum *= 2
    }
    if order.discount > 0 {
        let less = percent(order.discount, of: sum)
        rows.append(row("discount", "-" + money(less)))
        sum -= less
    }
    rows.append(row("total", money(sum)))
    return rows.joined(separator: "\n")
}
print(receipt(for: "adult 2, child 1, bike 1 return"))`,
    tests: sw`
test("the example") { expect(receipt(for: "adult 2, child 1, bike 1 return"), "adult x2      120.00\nchild x1       30.00\nbike x1        25.50\nreturn       +175.50\ndiscount      -35.10\ntotal         315.90") }
test("one way") { expect(receipt(for: "child 1"), "child x1       30.00\ntotal          30.00") }
test("a group") { let r = receipt(for: "adult 9, child 1 return"); expect(r.hasSuffix("discount     -228.00\ntotal         912.00"), "Only the larger discount counts:\n\(r)"); expect(receipt(for: "adult 9, bike 1").contains("discount"), false, "A bike is not a person.") }
test("mistakes") { expect(receipt(for: "dog 1"), "unknown ticket: dog"); expect(receipt(for: "adult x"), "not a number: x"); expect(receipt(for: "bike 1"), "please say who travels"); expect(receipt(for: ""), "please say who travels") }`
  }
});
