window.LESSONS.push({
  id: 'let-var',
  title: 'let and var',
  summary: 'A name that stays, a name that changes, and why Swift wants you to choose.',
  sections: [
    {
      heading: 'Two words',
      html: `
        <p><code>let</code> gives a value a name once and for all. <code>var</code> makes a name whose value may change. Use <code>let</code> first. The reader then knows: this will not move.</p>`,
      examples: [
        { code: sw`
let harbour = "Swift Harbour"
var boats = 3
boats = boats + 1
boats += 2
print(harbour, boats)` }
      ]
    },
    {
      heading: 'A constant stays constant',
      html: `
        <p>Try to change a <code>let</code>, and the program does not start. Look at the message: it names the line, the reason and the way out.</p>`,
      examples: [
        { expectError: true, code: sw`
let harbour = "Swift Harbour"
harbour = "Old Harbour"
print(harbour)` }
      ]
    },
    {
      heading: 'The compiler helps in both directions',
      html: `
        <p>If you write <code>var</code> and never change it, Swift warns you. A warning does not stop the program, but it is worth reading.</p>`,
      examples: [
        { code: sw`
func describe() {
    var depth = 7
    print("The water is \(depth) metres deep")
}
describe()` }
      ]
    },
    {
      heading: 'Types, written or worked out',
      html: `
        <p>Every name has a type, and it never changes. Usually Swift sees it from the value. You can write it after a colon, and you must if there is no value yet.</p>`,
      examples: [
        { code: sw`
let depth = 7               // Int
let temperature: Double = 7 // without the type it would be Int
let open: Bool
open = depth > 5            // a let may get its value later, exactly once
print(depth, temperature, open)` },
        { caption: 'A name keeps its type:', expectError: true, code: sw`
var pier = 4
pier = "four"
print(pier)` }
      ]
    },
    {
      heading: 'Naming',
      html: `
        <p>Names start with a small letter, and further words with a capital: <code>ticketPrice</code>. Types start with a capital: <code>FerryTicket</code>. A name says what is meant, without abbreviations: <code>remainingSeats</code>, not <code>rs</code>.</p>`,
      examples: [
        { code: sw`
let maximumPassengers = 120
var passengersOnBoard = 96
let free = maximumPassengers - passengersOnBoard
passengersOnBoard += free
print(free, passengersOnBoard)` }
      ],
      tip: 'When in doubt, write <code>let</code>. The compiler tells you as soon as a <code>var</code> is needed.'
    }
  ],
  exercises: [
    {
      id: 'lv-count',
      title: 'Two more guests',
      instructions: `<p><code>guests</code> should grow by 2 before it is printed. Something stops that. Repair it, and keep <code>cabin</code> constant.</p>`,
      starter: sw`
let cabin = "12B"
let guests = 2
guests += 2
print(cabin, guests)`,
      hint: 'Only a var may change.',
      solution: sw`
let cabin = "12B"
var guests = 2
guests += 2
print(cabin, guests)`,
      tests: sw`
test("the output") { expect(output, "12B 4") }
test("cabin stays let") { uses(#"let\s+cabin"#, "cabin never changes, so it stays let.") }`
    },
    {
      id: 'lv-type',
      title: 'The right type',
      instructions: `<p><code>speed</code> should be a <code>Double</code>, although 12 looks like a whole number. Do it with a type annotation. Then it prints <code>12.0</code>.</p>`,
      starter: sw`
let speed = 12
print(speed)`,
      hint: 'let name: Type = value',
      solution: sw`
let speed: Double = 12
print(speed)`,
      tests: sw`
test("the output") { expect(output, "12.0") }
test("an annotation") { uses(#"speed\s*:\s*Double"#, "Write the type after a colon.") }`
    }
  ],
  quiz: [
    { q: 'When do you use <code>let</code>?', options: ['Only for numbers', 'Whenever the value does not change after it is set', 'Only outside of functions', 'When the value changes often'], answer: 1, explain: 'It is the default choice. Most names in good Swift code are <code>let</code>.' },
    { q: '<code>let open: Bool</code> stands there without a value. Is that allowed?', options: ['Yes, if it gets a value exactly once before it is used', 'No, never', 'Yes, and it is <code>false</code>', 'Yes, and it may change as often as you like'], answer: 0, explain: 'Swift has no secret starting values. The compiler checks that you set it.' },
    { q: '<code>var n = 5</code>, later <code>n = 5.5</code>. What happens?', options: ['<code>n</code> becomes a Double', '<code>n</code> stays 5', 'It does not compile', 'It rounds'], answer: 2, explain: 'The type was fixed as <code>Int</code> in the first line.' },
    { q: 'Which name follows Swift\'s style?', options: ['<code>Ticket_price</code>', '<code>TICKETPRICE</code>', '<code>ticketPrice</code>', '<code>tp</code>'], answer: 2, explain: 'Small first letter, a capital for each further word, no abbreviations.' }
  ],
  project: {
    id: 'lv-tank',
    title: 'Project: the fuel log',
    instructions: `<p>A boat has a tank for 80 litres and starts with 80. It uses 23 litres, then 31, then takes on 40. Keep <code>capacity</code> constant and change <code>fuel</code> step by step. Print after each step <code>fuel: N</code>, and at the end <code>free: N</code>, the space left in the tank.</p>`,
    starter: sw`
let capacity = 80
var fuel = capacity
// three changes, each followed by a print`,
    hint: 'fuel -= 23, then print("fuel: \\(fuel)"). At the end: capacity - fuel.',
    solution: sw`
let capacity = 80
var fuel = capacity
fuel -= 23
print("fuel: \(fuel)")
fuel -= 31
print("fuel: \(fuel)")
fuel += 40
print("fuel: \(fuel)")
print("free: \(capacity - fuel)")`,
    tests: sw`
test("the log") { expect(outputLines, ["fuel: 57", "fuel: 26", "fuel: 66", "free: 14"]) }`
  }
});
