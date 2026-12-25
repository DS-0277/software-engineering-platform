window.LESSONS.push({
  id: 'force-unwrap',
  title: 'Force Unwrapping',
  summary: 'The exclamation mark: opening the crate without looking.',
  sections: [
    {
      heading: 'What ! does',
      html: `
        <p><code>value!</code> says: "There is something inside, I am sure." If you are wrong, the program stops at once.</p>`,
      examples: [
        { code: sw`
let good: Int? = 4
print(good! + 1)` },
        { expectError: true, code: sw`
let pier: Int? = nil
print("checking")
print(pier! + 1)` }
      ]
    },
    {
      heading: 'Reading a crash report',
      html: `
        <p>On a phone, the same moment looks like "the app just closed". The report tells you where: *Unexpectedly found nil while unwrapping an Optional value*, with file and line. Go to that line and find the <code>!</code>. Then ask: how could it be empty?</p>`,
      examples: [
        { expectError: true, code: sw`
func seats(_ text: String) -> Int {
    Int(text)!
}
print(seats("4"))
print(seats("four"))` }
      ]
    },
    {
      heading: 'When it is all right',
      html: `
        <p>When <code>nil</code> could only be <b>your own mistake in the code</b>, and you want to notice it immediately. Never for something from outside: input, files, a network.</p>`,
      examples: [
        { code: sw`
let limit = Int("100")!            // written by us, one line above
print(limit)

// Better: say why you are sure.
func firstPier(_ piers: [String]) -> String {
    precondition(!piers.isEmpty, "a harbour has at least one pier")
    return piers[0]
}
print(firstPier(["North"]))` }
      ]
    },
    {
      heading: 'The other exclamation mark: Int!',
      html: `
        <p>A type with <code>!</code> is an <b>implicitly unwrapped</b> optional. It is optional, but opened automatically at every use. You meet it in old Apple code. Avoid it in your own.</p>`,
      examples: [
        { expectError: true, code: sw`
var captain: String! = "Ada"
print(captain.count)
captain = nil
print(captain.count)` }
      ]
    },
    {
      heading: 'What to write instead',
      html: `
        <ul><li><code>??</code> when there is a spare value</li><li><code>guard let … else { return }</code> when it cannot go on</li><li><code>guard let … else { fatalError("why") }</code> when it is really impossible, with a sentence that explains it</li></ul>`,
      examples: [
        { code: sw`
let piers = ["Heron": 4]
func pier(_ boat: String) -> Int {
    guard let n = piers[boat] else {
        fatalError("\(boat) must be registered first")
    }
    return n
}
print(pier("Heron"))` }
      ],
      tip: 'Search your project for <code>!</code> now and then. Each one is a promise that somebody should be able to explain.'
    }
  ],
  exercises: [
    {
      id: 'fo-remove',
      title: 'Without the bang',
      instructions: `<p><code>average("4", "x")</code> crashes. Change the function so that texts that are not numbers count as 0. No <code>!</code> may be left.</p>`,
      starter: sw`
func average(_ a: String, _ b: String) -> Int {
    (Int(a)! + Int(b)!) / 2
}
print(average("4", "8"))`,
      hint: '(Int(a) ?? 0)',
      solution: sw`
func average(_ a: String, _ b: String) -> Int {
    ((Int(a) ?? 0) + (Int(b) ?? 0)) / 2
}
print(average("4", "8"))`,
      tests: sw`
test("numbers") { expect(average("4", "8"), 6) }
test("not a number") { expect(average("4", "x"), 2) }
test("no !") { avoids(#"\)!"#, "Take the ! away.") }`
    },
    {
      id: 'fo-last',
      title: 'The last boat',
      instructions: `<p><code>last</code> should be <code>none</code> for an empty list, instead of crashing.</p>`,
      starter: sw`
func last(_ boats: [String]) -> String {
    return boats.last!
}
print(last(["Heron", "Tern"]))`,
      hint: 'boats.last is already an optional.',
      solution: sw`
func last(_ boats: [String]) -> String {
    return boats.last ?? "none"
}
print(last(["Heron", "Tern"]))`,
      tests: sw`
test("a list") { expect(last(["Heron", "Tern"]), "Tern") }
test("an empty list") { expect(last([]), "none") }`
    }
  ],
  quiz: [
    { q: 'What happens at <code>x!</code> when <code>x</code> is <code>nil</code>?', options: ['You get 0', 'The program stops', '<code>x</code> stays <code>nil</code>', 'The compiler stops you'], answer: 1, explain: '*Unexpectedly found nil while unwrapping an Optional value.*' },
    { q: 'Which use of <code>!</code> is the most acceptable?', options: ['<code>Int(userInput)!</code>', '<code>file.read()!</code>', '<code>Int("100")!</code>, with the text in your own code', '<code>dictionary[key]!</code>, with a key from the network'], answer: 2, explain: 'Only a mistake in your own code could make it fail, and the first test would show it.' },
    { q: 'What is <code>var a: String!</code>?', options: ['A text that is never <code>nil</code>', 'An optional that is opened automatically every time', 'A loud text', 'A constant'], answer: 1, explain: 'It crashes at any use while it is <code>nil</code>. Old Apple code is full of it.' },
    { q: 'What is better than <code>boats.first!</code>?', options: ['<code>guard let first = boats.first else { return }</code>', '<code>boats[0]</code>', '<code>boats.first!!</code>', '<code>try boats.first</code>'], answer: 0, explain: '<code>boats[0]</code> crashes with an empty list too.' }
  ],
  project: {
    id: 'fo-safe',
    title: 'Project: make it safe',
    instructions: `<p>This little program works in the demo and crashes for real guests. Make it safe: <code>fare</code> returns <code>nil</code> when the port is unknown or the age is not a number, and <code>show</code> turns the result into <code>60 kr</code> or <code>please ask at the desk</code>. There must be no <code>!</code> left, except in <code>!=</code>.</p>`,
    starter: sw`
let prices = ["Oslo": 60, "Bergen": 90]

func fare(_ port: String, _ age: String) -> Int {
    let price = prices[port]!
    return Int(age)! < 18 ? price / 2 : price
}
func show(_ port: String, _ age: String) -> String {
    "\(fare(port, age)) kr"
}
print(show("Oslo", "36"))`,
    hint: 'fare gets the result type Int? and one guard with two lets. show uses if let.',
    solution: sw`
let prices = ["Oslo": 60, "Bergen": 90]

func fare(_ port: String, _ age: String) -> Int? {
    guard let price = prices[port], let years = Int(age) else { return nil }
    return years < 18 ? price / 2 : price
}
func show(_ port: String, _ age: String) -> String {
    if let kr = fare(port, age) {
        return "\(kr) kr"
    }
    return "please ask at the desk"
}
print(show("Oslo", "36"))`,
    tests: sw`
test("adults and children") { expect(show("Oslo", "36"), "60 kr"); expect(show("Bergen", "10"), "45 kr") }
test("unknown port") { expect(show("Paris", "36"), "please ask at the desk") }
test("no age") { expect(show("Oslo", ""), "please ask at the desk") }
test("no !") { avoids(#"[\])]!"#, "Take every ! away.") }`
  }
});
