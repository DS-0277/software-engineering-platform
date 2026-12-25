window.LESSONS.push({
  id: 'capturing',
  title: 'Capturing Values',
  summary: 'A closure packs what it needs from its surroundings, and takes it along.',
  sections: [
    {
      heading: 'The packed bag',
      html: `
        <p>A closure can use names from around it. It keeps them, even when the function that made them has long ended.</p>
        <p>Every call of <code>makeCounter</code> packs a new bag with its own <code>count</code>.</p>`,
      examples: [
        { code: sw`
func makeCounter() -> () -> Int {
    var count = 0
    return {
        count += 1
        return count
    }
}
let north = makeCounter()
let south = makeCounter()
print(north(), north(), south(), north())` }
      ]
    },
    {
      heading: 'The variable, not a photo',
      html: `
        <p>What goes into the bag is the <b>variable itself</b>. If it changes later, the closure sees the new value.</p>`,
      examples: [
        { code: sw`
var wind = 5
let report = { print("wind: \(wind)") }
report()
wind = 20
report()` }
      ]
    },
    {
      heading: 'Take the value as it is now',
      html: `
        <p>A <b>capture list</b> in square brackets at the start copies the value at the moment the closure is made.</p>`,
      examples: [
        { code: sw`
var wind = 5
let live = { print("live: \(wind)") }
let noted = { [wind] in print("noted: \(wind)") }
wind = 20
live()
noted()` }
      ]
    },
    {
      heading: 'Two closures, one bag',
      html: `
        <p>Closures made in the same call share their variables.</p>`,
      examples: [
        { code: sw`
func makeTank() -> (fill: (Int) -> Void, level: () -> Int) {
    var litres = 0
    return ({ litres += $0 }, { litres })
}
let tank = makeTank()
tank.fill(30)
tank.fill(12)
print(tank.level())` }
      ]
    },
    {
      heading: 'Closures are shared too',
      html: `
        <p>Like a class, a closure is a reference. If you copy it, both names use the same bag. And if the bag holds an object, the object stays alive as long as the closure does. Chapter 11 shows when that becomes a problem.</p>`,
      examples: [
        { code: sw`
func makeCounter() -> () -> Int {
    var count = 0
    return { count += 1; return count }
}
let a = makeCounter()
let b = a
print(a(), b(), a())` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cp-step',
      title: 'A counter with steps',
      instructions: `<p>Write <code>makeStepper(by step: Int) -&gt; () -&gt; Int</code>. The first call gives <code>step</code>, the next one twice as much, and so on.</p>`,
      starter: sw`
`,
      hint: 'Like makeCounter, but total += step.',
      solution: sw`
func makeStepper(by step: Int) -> () -> Int {
    var total = 0
    return {
        total += step
        return total
    }
}`,
      tests: sw`
test("by 5") { let s = makeStepper(by: 5); expect([s(), s(), s()], [5, 10, 15]) }
test("independent") { let a = makeStepper(by: 1), b = makeStepper(by: 10); _ = a(); expect(b(), 10); expect(a(), 2) }`
    },
    {
      id: 'cp-list',
      title: 'Freeze the price',
      instructions: `<p><code>later</code> should print the price from the time the order was made, that is <code>60</code>. Add a capture list.</p>`,
      starter: sw`
var price = 60
let later = { print(price) }
price = 80
later()`,
      hint: '{ [price] in … }',
      solution: sw`
var price = 60
let later = { [price] in print(price) }
price = 80
later()`,
      tests: sw`
test("the output") { expect(output, "60") }
test("a capture list") { uses(#"\[\s*price\s*\]\s*in"#, "Use [price] in.") }`
    }
  ],
  quiz: [
    { q: 'What does a closure capture by default?', options: ['A copy of the value', 'The variable itself', 'Only constants', 'Nothing'], answer: 1, explain: 'Later changes are visible in both directions.' },
    { q: 'What does <code>{ [wind] in … }</code> do?', options: ['Creates an array', 'Copies the value of <code>wind</code> when the closure is made', 'Makes <code>wind</code> optional', 'Deletes <code>wind</code>'], answer: 1, explain: 'It is called a capture list.' },
    { q: 'Two calls of <code>makeCounter()</code>. How many <code>count</code> variables are there?', options: ['One', 'Two', 'None', 'As many as calls of the counter'], answer: 1, explain: 'Every call has its own local variables.' },
    { q: '<code>let b = a</code> for a closure <code>a</code> with a counter inside. What about the counter?', options: ['<code>a</code> and <code>b</code> share it', '<code>b</code> has its own', 'It starts again', '<code>b</code> is <code>nil</code>'], answer: 0, explain: 'Closures are reference types.' }
  ],
  project: {
    id: 'cp-limit',
    title: 'Project: only three tries',
    instructions: `<p>Write <code>makeLock(code: Int, tries: Int) -&gt; (Int) -&gt; String</code>. The closure it returns gets a guess and answers:</p>
      <ul><li><code>open</code> for the right code</li><li><code>wrong, 2 left</code> otherwise, with the tries that are left</li><li><code>blocked</code> after the last wrong try, and from then on for <b>every</b> guess, also the right one</li></ul>
      <p>A correct guess sets the tries back to the start.</p>`,
    starter: sw`
func makeLock(code: Int, tries: Int) -> (Int) -> String {
    return { _ in "" }
}
let lock = makeLock(code: 1234, tries: 3)
print(lock(1111))`,
    hint: 'var left = tries lives outside the returned closure. First check left > 0.',
    solution: sw`
func makeLock(code: Int, tries: Int) -> (Int) -> String {
    var left = tries
    return { guess in
        guard left > 0 else { return "blocked" }
        if guess == code {
            left = tries
            return "open"
        }
        left -= 1
        return left > 0 ? "wrong, \(left) left" : "blocked"
    }
}
let lock = makeLock(code: 1234, tries: 3)
print(lock(1111))`,
    tests: sw`
test("blocked") { let l = makeLock(code: 7, tries: 2); expect([l(1), l(2), l(7)], ["wrong, 1 left", "blocked", "blocked"]) }
test("the count starts again") { let l = makeLock(code: 7, tries: 2); expect([l(1), l(7), l(1), l(7)], ["wrong, 1 left", "open", "wrong, 1 left", "open"]) }
test("two locks") { let a = makeLock(code: 1, tries: 1), b = makeLock(code: 1, tries: 1); _ = a(0); expect(a(1), "blocked"); expect(b(1), "open") }`
  }
});
