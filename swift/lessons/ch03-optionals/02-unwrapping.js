window.LESSONS.push({
  id: 'if-let',
  title: 'Unwrapping with if let and guard let',
  summary: 'Open the crate, look inside, and get a normal value.',
  sections: [
    {
      heading: 'if let',
      html: `
        <p>"If there is something inside, give it this name." Inside the block, the name is a normal value.</p>`,
      examples: [
        { code: sw`
let answer: Int? = Int("12")

if let number = answer {
    print("got \(number + 1)")
} else {
    print("not a number")
}` }
      ]
    },
    {
      heading: 'The short form',
      html: `
        <p>Very often you want to keep the name. Then the name alone is enough.</p>`,
      examples: [
        { code: sw`
let captain: String? = "Ada"
if let captain {
    print("Captain \(captain)")       // String, not String?
}` }
      ]
    },
    {
      heading: 'guard let: open it and go on',
      html: `
        <p><code>guard let</code> leaves when the crate is empty. The opened value is known <b>after</b> the guard, for the rest of the function. That is the form you will write most often.</p>`,
      examples: [
        { code: sw`
func arrival(_ text: String) -> String {
    guard let hour = Int(text) else {
        return "\"\(text)\" is not a time"
    }
    return "arrives at \(hour):00"
}
print(arrival("14"))
print(arrival("noon"))` }
      ]
    },
    {
      heading: 'Several at once',
      html: `
        <p>Separate them with commas. All must be there, and each one may already use the one before it. You can mix in normal conditions.</p>`,
      examples: [
        { code: sw`
let boat: String? = "Heron", seats: String? = "4"

if let boat, let seats, let count = Int(seats), count > 2 {
    print("\(boat): \(count) seats")
} else {
    print("something is missing")
}` }
      ]
    },
    {
      heading: 'while let',
      html: `
        <p>A loop can open crates too, until an empty one comes. <code>popLast()</code> takes the last element, and gives <code>nil</code> when the list is empty.</p>`,
      examples: [
        { code: sw`
var queue = ["Cleo", "Bo", "Ada"]
while let next = queue.popLast() {
    print("next:", next)
}
print("nobody left")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'un-sum',
      title: 'Two texts, one sum',
      instructions: `<p><code>add</code> should give the sum of the two numbers, or <code>nil</code> when one of the texts is not a number.</p>`,
      starter: sw`
func add(_ a: String, _ b: String) -> Int? {
    return nil
}
print(add("4", "5") as Any)`,
      hint: 'guard let x = Int(a), let y = Int(b) else { return nil }',
      solution: sw`
func add(_ a: String, _ b: String) -> Int? {
    guard let x = Int(a), let y = Int(b) else { return nil }
    return x + y
}
print(add("4", "5") as Any)`,
      tests: sw`
test("two numbers") { expect(add("4", "5"), 9) }
test("one is wrong") { expect(add("4", "five") == nil, "five is not a number."); expect(add("", "5") == nil, "An empty text is not a number.") }`
    },
    {
      id: 'un-greet',
      title: 'With or without a name',
      instructions: `<p><code>greeting(nil)</code> gives <code>Welcome!</code>, <code>greeting("Ada")</code> gives <code>Welcome, Ada!</code> Use <code>if let</code>.</p>`,
      starter: sw`
func greeting(_ name: String?) -> String {
    return "Welcome!"
}
print(greeting("Ada"))`,
      hint: 'if let name { return "Welcome, \\(name)!" }',
      solution: sw`
func greeting(_ name: String?) -> String {
    if let name {
        return "Welcome, \(name)!"
    }
    return "Welcome!"
}
print(greeting("Ada"))`,
      tests: sw`
test("with a name") { expect(greeting("Ada"), "Welcome, Ada!") }
test("without") { expect(greeting(nil), "Welcome!") }`
    }
  ],
  quiz: [
    { q: 'What type has <code>n</code> inside <code>if let n = Int("7") { }</code>?', options: ['<code>Int</code>', '<code>Int?</code>', '<code>String</code>', '<code>Bool</code>'], answer: 0, explain: 'The crate is open. Inside the block it is a normal number.' },
    { q: 'What is the difference between <code>if let</code> and <code>guard let</code>?', options: ['<code>guard let</code> is faster', 'After <code>guard let</code> the value is known in the rest of the function', '<code>if let</code> needs no else, <code>guard let</code> neither', 'None'], answer: 1, explain: '<code>if let</code> opens a value for its block only.' },
    { q: '<code>if let a, let b { }</code> runs when', options: ['one of them has a value', 'both have a value', 'both are <code>nil</code>', '<code>a</code> equals <code>b</code>'], answer: 1, explain: 'The comma means "and also".' },
    { q: 'What ends <code>while let x = list.popLast() { }</code>?', options: ['<code>break</code>', 'The number 0', 'The first <code>nil</code>', 'An error'], answer: 2, explain: 'When the list is empty, <code>popLast()</code> gives <code>nil</code>.' }
  ],
  project: {
    id: 'un-desk',
    title: 'Project: the booking desk',
    instructions: `<p>A booking arrives as a text: <code>name,seats,port</code>. Write <code>booking(_ line: String) -&gt; String</code>:</p>
      <ul><li>if there are not exactly three parts: <code>bad line</code></li><li>if the seats are not a number above 0: <code>bad number: </code> and the middle part</li><li>if the port is not in <code>prices</code>: <code>no ferry to </code> and the port</li><li>otherwise: <code>Ada: 480 kr</code> (seats times price)</li></ul>`,
    starter: sw`
let prices = ["Oslo": 240, "Bergen": 310]

func booking(_ line: String) -> String {
    return ""
}
print(booking("Ada,2,Oslo"))`,
    hint: 'split(separator: ",") gives Substrings, so the dictionary needs String(parts[2]). Three guards, one for each rule. The second: guard let seats = Int(parts[1]), seats > 0 else …',
    solution: sw`
let prices = ["Oslo": 240, "Bergen": 310]

func booking(_ line: String) -> String {
    let parts = line.split(separator: ",")
    guard parts.count == 3 else { return "bad line" }
    guard let seats = Int(parts[1]), seats > 0 else { return "bad number: \(parts[1])" }
    guard let price = prices[String(parts[2])] else { return "no ferry to \(parts[2])" }
    return "\(parts[0]): \(seats * price) kr"
}
print(booking("Ada,2,Oslo"))`,
    tests: sw`
test("a good booking") { expect(booking("Ada,2,Oslo"), "Ada: 480 kr"); expect(booking("Bo,1,Bergen"), "Bo: 310 kr") }
test("bad line") { expect(booking("Ada,2"), "bad line") }
test("bad number") { expect(booking("Ada,two,Oslo"), "bad number: two"); expect(booking("Ada,0,Oslo"), "bad number: 0") }
test("no such port") { expect(booking("Ada,2,Paris"), "no ferry to Paris") }`
  }
});
