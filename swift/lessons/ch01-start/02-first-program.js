window.LESSONS.push({
  id: 'first-program',
  title: 'Your First Program',
  summary: 'print, comments, and the order in which things happen.',
  sections: [
    {
      heading: 'Top to bottom',
      html: `
        <p>Swift runs the lines of your main file one after the other. There is no semicolon at the end of a line, and no special start function is needed.</p>
        <p>Two statements on one line need a semicolon between them. That is rarely a good idea.</p>`,
      examples: [
        { code: sw`
print("The ferry leaves")
print("The ferry arrives")` }
      ]
    },
    {
      heading: 'print takes more than one thing',
      html: `
        <p>Values are separated by commas, and <code>print</code> puts a space between them. You can choose another separator, and what comes at the end of the line.</p>`,
      examples: [
        { code: sw`
print("Pier", 4, "is", true)
print("06", "15", "30", separator: ":")
print("Loading", terminator: "... ")
print("done")` }
      ]
    },
    {
      heading: 'Putting values into text',
      html: `
        <p><code>\\( )</code> inside a text is replaced by the value of what stands between the brackets. This is called <b>string interpolation</b>, and you will use it all the time.</p>`,
      examples: [
        { code: sw`
let boat = "Heron"
let seats = 4
print("\(boat) has \(seats) seats")
print("Two of them have \(seats * 2)")` }
      ]
    },
    {
      heading: 'Comments',
      html: `
        <p>The compiler skips comments. They are for people, so write down <b>why</b>, not what the line does anyway.</p>`,
      examples: [
        { code: sw`
// One line.
let deposit = 50     // refundable, that is why it is not in the price

/* Several lines.
   /* They can even be nested. */
*/

/// Three slashes: documentation. Xcode shows it when somebody clicks the name.
let maximumSpeed = 12

print(deposit, maximumSpeed)` }
      ]
    },
    {
      heading: 'Reading what someone types',
      html: `
        <p><code>readLine()</code> waits for a line of input. In this page you type the input into the box below the code before you press Run. The answer may be missing, so there is a spare value after <code>??</code>. Chapter 3 explains that sign.</p>`,
      examples: [
        { inputs: ["Ada"], code: sw`
print("Your name?")
let name = readLine() ?? "stranger"
print("Welcome aboard, \(name)!")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fp-time',
      title: 'Departure time',
      instructions: `<p>Use one <code>print</code> with a separator so that it prints <code>08:15:00</code>. The three parts are separate texts.</p>`,
      starter: sw`
print("08", "15", "00")`,
      hint: 'print(a, b, c, separator: ":")',
      solution: sw`
print("08", "15", "00", separator: ":")`,
      tests: sw`
test("the output") { expect(output, "08:15:00") }
test("with a separator") { uses("separator:", "Let print do the work, with separator:") }`
    },
    {
      id: 'fp-total',
      title: 'Interpolation',
      instructions: `<p>Print <code>4 tickets cost 48 kr</code>. The numbers must come from the two constants.</p>`,
      starter: sw`
let tickets = 4
let price = 12
print("tickets cost kr")`,
      hint: 'You can calculate inside the brackets: \\(tickets * price)',
      solution: sw`
let tickets = 4
let price = 12
print("\(tickets) tickets cost \(tickets * price) kr")`,
      tests: sw`
test("the output") { expect(output, "4 tickets cost 48 kr") }
test("from the constants") { uses(#"\\\(\s*tickets"#, "Use \\(tickets) inside the text.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>print("a", "b")</code> print?', options: ['<code>ab</code>', '<code>a b</code>', '<code>a, b</code>', 'Two lines'], answer: 1, explain: 'The default separator is one space.' },
    { q: 'What does <code>print("Tea", terminator: "")</code> leave out?', options: ['The line break at the end', 'The quotes', 'The space', 'Everything'], answer: 0, explain: 'The next print goes on in the same line.' },
    { q: 'What is <code>///</code> for?', options: ['A comment inside a comment', 'Documentation that tools can show', 'Dividing twice', 'Turning off a warning'], answer: 1, explain: 'Write it in front of functions and types that others will use.' },
    { q: '<code>let n = 3</code>. What does <code>"n is \\(n + 1)"</code> give?', options: ['<code>n is n + 1</code>', '<code>n is \\(4)</code>', '<code>n is 4</code>', 'An error'], answer: 2, explain: 'Any expression may stand between the brackets.' }
  ],
  project: {
    id: 'fp-greeter',
    title: 'Project: the check-in desk',
    instructions: `<p>Read two lines: a name and a cabin. Then print <code>Welcome, NAME. Your cabin is CABIN.</code> If the name is missing, use <code>guest</code>. If the cabin is missing, use <code>not booked</code>.</p>`,
    inputs: ["Ada","12B"],
    starter: sw`
print("Name and cabin?")`,
    hint: 'let name = readLine() ?? "guest", and the same again for the cabin. Then one print with two \\( ).',
    solution: sw`
print("Name and cabin?")
let name = readLine() ?? "guest"
let cabin = readLine() ?? "not booked"
print("Welcome, \(name). Your cabin is \(cabin).")`,
    tests: sw`
test("the greeting") { expect(outputLines.last ?? "", "Welcome, Ada. Your cabin is 12B.") }
test("spare values") { uses(#"\?\?\s*"guest""#, "Use guest when the name is missing."); uses(#"\?\?\s*"not booked""#, "Use not booked when the cabin is missing.") }`
  }
});
