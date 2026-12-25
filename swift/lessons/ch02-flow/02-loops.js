window.LESSONS.push({
  id: 'loops',
  title: 'Loops',
  summary: 'for, stride, while, repeat, and how to leave a loop from the inside.',
  sections: [
    {
      heading: 'for goes through things',
      html: `
        <p>It works for ranges, arrays, texts, dictionaries and everything else that is a sequence. The loop name is a constant and new in every round.</p>`,
      examples: [
        { code: sw`
for pier in 1...3 {
    print("Pier \(pier)")
}
for boat in ["Heron", "Tern"] {
    print(boat)
}
for _ in 1...3 { print("~", terminator: " ") }     // number not needed
print()` }
      ]
    },
    {
      heading: 'Number and value together',
      html: `
        <p><code>enumerated()</code> gives pairs. <code>zip</code> walks through two lists side by side and stops at the end of the shorter one.</p>`,
      examples: [
        { code: sw`
let boats = ["Heron", "Tern", "Osprey"]
for (index, boat) in boats.enumerated() {
    print(index + 1, boat)
}
for (boat, seats) in zip(boats, [4, 2, 6]) {
    print(boat, seats)
}` }
      ]
    },
    {
      heading: 'Steps and backwards',
      html: `
        <p><code>stride</code> counts in steps. <code>to:</code> stops before the end, <code>through:</code> includes it.</p>`,
      examples: [
        { code: sw`
for minute in stride(from: 0, to: 60, by: 15) { print(minute, terminator: " ") }
print()
for depth in stride(from: 10, through: 0, by: -5) { print(depth, terminator: " ") }
print()
for n in (1...3).reversed() { print(n, terminator: " ") }
print("go!")` }
      ]
    },
    {
      heading: 'while and repeat',
      html: `
        <p><code>while</code> asks first. <code>repeat … while</code> does the work once before it asks.</p>`,
      examples: [
        { code: sw`
var fuel = 50
while fuel >= 20 {
    fuel -= 15
}
print("left:", fuel)

var tries = 0
repeat {
    tries += 1
} while tries < 3
print("tries:", tries)` }
      ]
    },
    {
      heading: 'Leaving, skipping, labels',
      html: `
        <p><code>break</code> leaves the loop. <code>continue</code> goes to the next round. With a name in front of the outer loop, you can say which one you mean. A <code>where</code> lets only some elements in.</p>`,
      examples: [
        { code: sw`
let decks = [["free", "taken"], ["taken", "FIRE"], ["free", "free"]]

search: for (number, deck) in decks.enumerated() {
    for cabin in deck {
        if cabin == "taken" { continue }
        if cabin == "FIRE" {
            print("Alarm on deck \(number)")
            break search
        }
        print("deck \(number): \(cabin)")
    }
}
for n in 1...10 where n % 3 == 0 { print(n, terminator: " ") }
print()` }
      ],
      tip: 'You rarely need a counter in Swift. If you write <code>for i in 0..&lt;list.count</code>, ask yourself whether <code>for item in list</code> is enough.'
    }
  ],
  exercises: [
    {
      id: 'lo-sum',
      title: 'Even piers',
      instructions: `<p>Add up all even numbers from 2 to <code>limit</code>. Use a loop.</p>`,
      starter: sw`
func evenSum(_ limit: Int) -> Int {
    var sum = 0
    return sum
}
print(evenSum(10))`,
      hint: 'for n in stride(from: 2, through: limit, by: 2)',
      solution: sw`
func evenSum(_ limit: Int) -> Int {
    var sum = 0
    for n in stride(from: 2, through: limit, by: 2) {
        sum += n
    }
    return sum
}
print(evenSum(10))`,
      tests: sw`
test("to 10") { expect(evenSum(10), 30) }
test("to 5") { expect(evenSum(5), 6) }
test("to 1") { expect(evenSum(1), 0) }`
    },
    {
      id: 'lo-list',
      title: 'A numbered list',
      instructions: `<p>Print the boats like this: <code>1. Heron</code>, <code>2. Tern</code>, <code>3. Osprey</code>. Do not count yourself.</p>`,
      starter: sw`
let boats = ["Heron", "Tern", "Osprey"]`,
      hint: 'for (index, boat) in boats.enumerated()',
      solution: sw`
let boats = ["Heron", "Tern", "Osprey"]
for (index, boat) in boats.enumerated() {
    print("\(index + 1). \(boat)")
}`,
      tests: sw`
test("the list") { expect(outputLines, ["1. Heron", "2. Tern", "3. Osprey"]) }
test("no var") { avoids(#"\bvar\b"#, "enumerated() counts for you.") }`
    }
  ],
  quiz: [
    { q: 'What is the last number of <code>stride(from: 0, to: 60, by: 20)</code>?', options: ['60', '40', '20', '59'], answer: 1, explain: '<code>to:</code> never reaches the end. <code>through:</code> would include the 60.' },
    { q: 'When does the body of <code>repeat { } while false</code> run?', options: ['Never', 'Once', 'Forever', 'It does not compile'], answer: 1, explain: 'It does the work first and asks afterwards.' },
    { q: 'What does <code>break search</code> do?', options: ['Searches for a break', 'Leaves the loop that has the label <code>search</code>', 'Leaves the inner loop only', 'Stops the program'], answer: 1, explain: 'Without the label, only the innermost loop ends.' },
    { q: '<code>for n in 1...3 { n += 1 }</code>. Why does that fail?', options: ['3 is too small', '<code>n</code> is a constant, new in each round', '<code>+=</code> is not allowed in loops', 'The range is empty'], answer: 1, explain: 'Use <code>stride</code> when you want other steps.' }
  ],
  project: {
    id: 'lo-tide',
    title: 'Project: the tide table',
    instructions: `<p>Print one line for each reading, with a bar of <code>=</code> signs, one sign for each whole metre. The number stands in front, for example <code>3 | ===</code>. Skip readings below 0 because the sensor was broken. Stop at the first reading above 9 with the line <code>flood warning</code>.</p>`,
    starter: sw`
let readings = [3, 5, -1, 2, 7, 12, 4]`,
    hint: 'String(repeating: "=", count: r) makes the bar. continue for the broken ones, print and break for the flood.',
    solution: sw`
let readings = [3, 5, -1, 2, 7, 12, 4]
for r in readings {
    if r < 0 { continue }
    if r > 9 {
        print("flood warning")
        break
    }
    print("\(r) | \(String(repeating: "=", count: r))")
}`,
    tests: sw`
test("the table") { expect(outputLines, ["3 | ===", "5 | =====", "2 | ==", "7 | =======", "flood warning"]) }`
  }
});
