window.LESSONS.push({
  id: 'compiler-errors',
  title: 'Reading Swift\'s Error Messages',
  summary: 'Where to look, what the words mean, and why you fix the first one first.',
  sections: [
    {
      heading: 'The parts of a message',
      html: `
        <p>Every message has the same shape: file, line, column, kind, text. Below it stands your line, with a mark under the exact spot.</p>
        <p>Read it slowly: *main.swift, line 2, column 23: error: cannot find 'dept' in scope*. "In scope" means: known at this place. Usually it is a typing mistake.</p>`,
      examples: [
        { expectError: true, code: sw`
let depth = 7
print("The water is \(dept) metres deep")` }
      ]
    },
    {
      heading: 'Four kinds of message',
      html: `
        <ul><li><b>error:</b> the program cannot be built. Nothing runs.</li><li><b>warning:</b> it runs, but something looks odd.</li><li><b>note:</b> more information about the message above it, for example where something was declared.</li><li><b>fix-it:</b> a suggestion that Xcode can apply for you with a click.</li></ul>
        <p>The note says: *change 'let' to 'var' to make it mutable*. That is a fix-it.</p>`,
      examples: [
        { expectError: true, code: sw`
let boats = 3
boats += 1
print(boats)` }
      ]
    },
    {
      heading: 'The ones you will meet',
      html: `
        <ul><li>*cannot convert value of type 'Double' to expected argument type 'Int'*: two types that do not fit.</li><li>*value of optional type 'Int?' must be unwrapped*: a value may be missing (Chapter 3).</li><li>*missing return in global function expected to return 'Int'*: one way through the function has no answer.</li><li>*missing argument label 'seats:' in call*: the name in front of the value is missing.</li></ul>`,
      examples: [
        { expectError: true, code: sw`
func total(seats: Int, price: Int) -> Int {
    seats * price
}
print(total(4, price: 12))` }
      ]
    },
    {
      heading: 'When it stops while running',
      html: `
        <p>Some mistakes can only be seen when the program runs: a position that does not exist, a number that is too big. Then you get a <b>runtime error</b>, and everything printed before it is still there.</p>`,
      examples: [
        { expectError: true, code: sw`
let piers = ["North", "South"]
print("Looking for pier 5")
print(piers[5])` }
      ]
    },
    {
      heading: 'One at a time',
      html: `
        <p>One forgotten bracket can cause ten messages. Fix the <b>first</b> one, run again, and see what is left.</p>`,
      examples: [
        { expectError: true, code: sw`
let price = "12"
let total = price * 3
let vat = total / 4
print(total + vat)` }
      ],
      tip: 'Copy the words after <code>error:</code> into a search engine or ask an assistant. Leave out your own names, because nobody else has them.'
    }
  ],
  exercises: [
    {
      id: 'er-first',
      title: 'Three small mistakes',
      instructions: `<p>Three things are wrong. Run it, read the first message, repair, run again.</p>`,
      starter: sw`
let name = "Tern
let seats: Int = "6"
print("\(nme) has \(seats) seats")`,
      hint: 'A closing quote, a number without quotes, and a letter.',
      solution: sw`
let name = "Tern"
let seats: Int = 6
print("\(name) has \(seats) seats")`,
      tests: sw`
test("the output") { expect(output, "Tern has 6 seats") }`
    },
    {
      id: 'er-runtime',
      title: 'It compiles, and stops',
      instructions: `<p>This program starts and then crashes. Change one character so that it prints the last pier.</p>`,
      starter: sw`
let piers = ["North", "South", "West"]
print(piers[piers.count])`,
      hint: 'Three elements have the numbers 0, 1 and 2.',
      solution: sw`
let piers = ["North", "South", "West"]
print(piers[piers.count - 1])`,
      tests: sw`
test("the output") { expect(output, "West") }`
    }
  ],
  quiz: [
    { q: '<code>main.swift:4:9: error: …</code> Where is the mistake?', options: ['In line 9', 'In line 4, at column 9', 'In file number 4', '4 mistakes, 9 warnings'], answer: 1, explain: 'File, line, column.' },
    { q: 'What does "cannot find \'x\' in scope" mean?', options: ['<code>x</code> is too small', '<code>x</code> has the wrong type', 'Nobody knows the name <code>x</code> at this place', '<code>x</code> was deleted'], answer: 2, explain: 'A typing mistake, or the name exists only inside another block.' },
    { q: 'You get twelve errors. What do you do?', options: ['Repair the first one and run again', 'Start with the last one', 'Delete the program', 'Ignore them'], answer: 0, explain: 'Later messages are often only echoes of the first.' },
    { q: 'Which mistake can the compiler not see?', options: ['A missing bracket', 'A text where a number belongs', 'An unknown name', 'A list position that does not exist'], answer: 3, explain: 'How long the list is becomes clear only while the program runs.' }
  ],
  project: {
    id: 'er-repair',
    title: 'Project: the repair shop',
    instructions: `<p>A colleague left this program behind. It should print <code>Ferry to Bergen: 3 x 12.5 = 37.5 kr</code>. Find all the mistakes, from the first message to the last, and do not change the text of the output.</p>`,
    starter: sw`
let port = 'Bergen'
let tickets = 3
let price = 12.5
let total: Int = tickets * price
total = total + 0
print("Ferry to \(Port): \(tickets) x \(price) = \(total) kr")`,
    hint: 'Double quotes. Then Double(tickets) * price, which is a Double. The line that changes total does nothing useful. And names are case-sensitive.',
    solution: sw`
let port = "Bergen"
let tickets = 3
let price = 12.5
let total = Double(tickets) * price
print("Ferry to \(port): \(tickets) x \(price) = \(total) kr")`,
    tests: sw`
test("the output") { expect(output, "Ferry to Bergen: 3 x 12.5 = 37.5 kr") }`
  }
});
