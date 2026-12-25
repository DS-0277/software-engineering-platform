window.LESSONS.push({
  id: 'chaining',
  title: 'Optional Chaining and Default Values',
  summary: 'Walk through several doors at once, and bring a spare value.',
  sections: [
    {
      heading: '?? : a spare value',
      html: `
        <p><code>a ?? b</code> gives what is in the crate, or <code>b</code> if it is empty. The result is a normal value.</p>
        <p>The right side is only worked out when it is needed.</p>`,
      examples: [
        { code: sw`
let typed: String? = nil
print(typed ?? "guest")
print((Int("x") ?? 0) + 1)

let nickname: String? = nil, name: String? = "Ada"
print(nickname ?? name ?? "unknown")     // the first one that exists` }
      ]
    },
    {
      heading: '?. : go on only if there is something',
      html: `
        <p>A harbour may have a master, the master may have a phone. <code>?.</code> goes through one gate after the other. At the first closed gate, the whole expression is <code>nil</code>. Nothing crashes.</p>`,
      examples: [
        { code: sw`
struct Master { var name: String; var phone: String? }
struct Harbour { var name: String; var master: Master? }

let bergen = Harbour(name: "Bergen", master: Master(name: "Ada", phone: "55 12 34"))
let oslo = Harbour(name: "Oslo", master: nil)

print(bergen.master?.name ?? "nobody")
print(oslo.master?.name ?? "nobody")
print(bergen.master?.phone?.count ?? 0)` }
      ]
    },
    {
      heading: 'The result is always optional',
      html: `
        <p><code>name</code> is a normal <code>String</code>, but <code>master?.name</code> is a <code>String?</code>. The way there may be blocked.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Master { var name: String }
struct Harbour { var master: Master? }
let oslo = Harbour(master: nil)
let name: String = oslo.master?.name
print(name)` }
      ]
    },
    {
      heading: 'Calling and changing through the chain',
      html: `
        <p>You can also call methods and set values. If the gate is closed, nothing happens at all.</p>`,
      examples: [
        { code: sw`
struct Master { var name: String; var shifts = 0 }
struct Harbour { var master: Master? }

var bergen = Harbour(master: Master(name: "Ada"))
var oslo = Harbour(master: nil)
bergen.master?.shifts += 1
oslo.master?.shifts += 1
print(bergen.master?.shifts as Any, oslo.master?.shifts as Any)

let crews: [String: [String]] = ["Heron": ["Bo", "Cleo"]]
print(crews["Heron"]?.first?.uppercased() ?? "no crew")
print(crews["Tern"]?.first?.uppercased() ?? "no crew")` }
      ]
    },
    {
      heading: 'Which one, when?',
      html: `
        <ul><li>You have a sensible spare value: <code>??</code></li><li>You only want to pass it on: <code>?.</code></li><li>You need the value for several lines: <code>guard let</code></li><li>You do something different in each case: <code>if let … else</code></li></ul>`,
      tip: 'For dictionaries there is something better than <code>??</code> when counting: <code>count[key, default: 0] += 1</code>.'
    }
  ],
  exercises: [
    {
      id: 'ch-default',
      title: 'Spare values',
      instructions: `<p><code>label</code> gives <code>Tern (2)</code> for <code>label("Tern", 2)</code>. A missing name becomes <code>unnamed</code>, a missing number 0. Write it in one line, without <code>if</code>.</p>`,
      starter: sw`
func label(_ name: String?, _ seats: Int?) -> String {
    return ""
}
print(label("Tern", nil))`,
      hint: '"\\(name ?? "unnamed") (\\(seats ?? 0))"',
      solution: sw`
func label(_ name: String?, _ seats: Int?) -> String {
    return "\(name ?? "unnamed") (\(seats ?? 0))"
}
print(label("Tern", nil))`,
      tests: sw`
test("both") { expect(label("Tern", 2), "Tern (2)") }
test("no number") { expect(label("Tern", nil), "Tern (0)") }
test("nothing") { expect(label(nil, nil), "unnamed (0)") }`
    },
    {
      id: 'ch-chain',
      title: 'Through two gates',
      instructions: `<p><code>city(of:)</code> should give the city of a guest in capitals, or <code>UNKNOWN</code>. Use <code>?.</code> and <code>??</code>.</p>`,
      starter: sw`
struct Address { var city: String }
struct Guest { var name: String; var address: Address? }

func city(of guest: Guest?) -> String {
    return ""
}
print(city(of: Guest(name: "Ada", address: Address(city: "Bergen"))))`,
      hint: 'guest?.address?.city.uppercased()',
      solution: sw`
struct Address { var city: String }
struct Guest { var name: String; var address: Address? }

func city(of guest: Guest?) -> String {
    return guest?.address?.city.uppercased() ?? "UNKNOWN"
}
print(city(of: Guest(name: "Ada", address: Address(city: "Bergen"))))`,
      tests: sw`
test("with address") { expect(city(of: Guest(name: "Ada", address: Address(city: "Bergen"))), "BERGEN") }
test("no address") { expect(city(of: Guest(name: "Bo", address: nil)), "UNKNOWN") }
test("no guest") { expect(city(of: nil), "UNKNOWN") }`
    }
  ],
  quiz: [
    { q: 'What is <code>nil ?? 5</code> for an <code>Int?</code>?', options: ['<code>nil</code>', '<code>5</code>', '<code>Optional(5)</code>', 'An error'], answer: 1, explain: 'The crate is empty, so the spare value is used.' },
    { q: 'What happens at <code>oslo.master?.name</code> when <code>master</code> is <code>nil</code>?', options: ['The program crashes', 'You get an empty text', 'The result is <code>nil</code>', 'The compiler warns'], answer: 2, explain: 'The rest of the chain is skipped.' },
    { q: '<code>phone</code> is a <code>String</code>. What type has <code>master?.phone</code>?', options: ['<code>String</code>', '<code>String?</code>', '<code>String??</code>', '<code>Master?</code>'], answer: 1, explain: 'One <code>?</code> in the chain makes the whole result optional.' },
    { q: 'When is the right side of <code>??</code> worked out?', options: ['Always', 'First', 'Only when the left side is <code>nil</code>', 'Never'], answer: 2, explain: 'So it may be an expensive call without costing anything in the normal case.' }
  ],
  project: {
    id: 'ch-board',
    title: 'Project: the information board',
    instructions: `<p>Each ferry may have a captain, a captain may have a radio channel. Write <code>line(for: Ferry) -&gt; String</code>, which gives <code>Heron | Ada | ch 16</code>. Without a captain it is <code>Heron | no captain | ch 9</code>, because 9 is the emergency channel. Without a channel it is also 9. Then write <code>call(_ ferries: [String: Ferry], _ name: String) -&gt; String</code>, which gives this line for the ferry with that name, or <code>not in harbour</code>.</p>`,
    starter: sw`
struct Captain { var name: String; var channel: Int? }
struct Ferry { var name: String; var captain: Captain? }

func line(for ferry: Ferry) -> String {
    return ferry.name
}`,
    hint: 'ferry.captain?.channel ?? 9 works for both missing things. In call: guard let ferry = ferries[name].',
    solution: sw`
struct Captain { var name: String; var channel: Int? }
struct Ferry { var name: String; var captain: Captain? }

func line(for ferry: Ferry) -> String {
    "\(ferry.name) | \(ferry.captain?.name ?? "no captain") | ch \(ferry.captain?.channel ?? 9)"
}
func call(_ ferries: [String: Ferry], _ name: String) -> String {
    guard let ferry = ferries[name] else { return "not in harbour" }
    return line(for: ferry)
}`,
    tests: sw`
test("complete") { expect(line(for: Ferry(name: "Heron", captain: Captain(name: "Ada", channel: 16))), "Heron | Ada | ch 16") }
test("no channel") { expect(line(for: Ferry(name: "Tern", captain: Captain(name: "Bo", channel: nil))), "Tern | Bo | ch 9") }
test("no captain") { expect(line(for: Ferry(name: "Osprey", captain: nil)), "Osprey | no captain | ch 9") }
test("call") {
    let all = ["Osprey": Ferry(name: "Osprey", captain: nil)]
    expect(call(all, "Osprey"), "Osprey | no captain | ch 9")
    expect(call(all, "Heron"), "not in harbour")
}`
  }
});
