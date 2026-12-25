window.LESSONS.push({
  id: 'exclusivity',
  title: 'Exclusive Access',
  summary: 'While somebody writes, nobody else may look.',
  sections: [
    {
      heading: 'The rule',
      html: `
        <p>As long as one part of a program changes a variable, nobody else may read or change <b>the same</b> variable. Reading at the same time is fine. This is the <b>law of exclusivity</b>. It makes your code predictable, and it lets the compiler optimise more.</p>
        <p>Usually you do not notice it, because an access lasts just for a moment. It becomes interesting when an access lasts longer: with <code>inout</code> and with <code>mutating</code> methods.</p>`,
      examples: [
        { expectError: true, code: sw`
var depths = [3, 7]
func raise(_ a: inout Int, _ b: inout Int) { a += 1; b += 1 }
raise(&depths[0], &depths[1])         // two accesses to the same array
print(depths)` }
      ]
    },
    {
      heading: 'Why the compiler is so strict',
      html: `
        <p><code>depths[0]</code> and <code>depths[1]</code> are different places. But both go through <code>depths</code>, and a subscript can do anything, for example copy the whole array. So take one after the other, or use a method that knows both places.</p>`,
      examples: [
        { code: sw`
var depths = [3, 7]
depths[0] += 1
depths[1] += 1
depths.swapAt(0, 1)
print(depths)

func raise(_ a: inout Int, _ b: inout Int) { a += 1; b += 1 }
func example() {
    var position = (x: 1, y: 2)       // stored parts of a local tuple or struct are fine
    raise(&position.x, &position.y)
    print(position)
}
example()` }
      ]
    },
    {
      heading: 'The hidden conflict',
      html: `
        <p>Here a function changes <code>step</code>, and at the same time looks at <code>step</code> from outside. The compiler cannot always see that. Then the check happens while the program runs.</p>`,
      examples: [
        { expectError: true, code: sw`
final class Clock {
    var step = 2
    func increase(_ n: inout Int) { n += step }      // reads step...
}
let clock = Clock()
clock.increase(&clock.step)                          // ...while step is being changed
print(clock.step)` }
      ]
    },
    {
      heading: 'The way out: a copy',
      html: `
        <p>Make the access short. Read first, write afterwards.</p>`,
      examples: [
        { code: sw`
final class Clock {
    var step = 2
    func increase(_ n: inout Int) { n += step }
}
let clock = Clock()
var copy = clock.step
clock.increase(&copy)
clock.step = copy
print(clock.step)` }
      ]
    },
    {
      heading: 'Closures and mutating methods',
      html: `
        <p>A <code>mutating</code> method holds <code>self</code> for the whole time it runs. If you give it a closure that looks at the same value, that is a conflict too.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Pile {
    var crates = [4, 8]
    mutating func change(_ work: (Int) -> Int) { for i in crates.indices { crates[i] = work(crates[i]) } }
}
var pile = Pile()
pile.change { $0 + pile.crates.count }
print(pile.crates)` }
      ],
      tip: 'The message *Overlapping accesses* always has the same answer: read what you need into a constant first.'
    }
  ],
  exercises: [
    {
      id: 'xc-copy',
      title: 'Read first',
      instructions: `<p>Repair the last line but one, so that <code>[6, 10]</code> is printed. The struct stays as it is.</p>`,
      starter: sw`
struct Pile {
    var crates = [4, 8]
    mutating func change(_ work: (Int) -> Int) { for i in crates.indices { crates[i] = work(crates[i]) } }
}
var pile = Pile()
pile.change { $0 + pile.crates.count }
print(pile.crates)`,
      hint: 'let n = pile.crates.count',
      solution: sw`
struct Pile {
    var crates = [4, 8]
    mutating func change(_ work: (Int) -> Int) { for i in crates.indices { crates[i] = work(crates[i]) } }
}
var pile = Pile()
let n = pile.crates.count
pile.change { $0 + n }
print(pile.crates)`,
      tests: sw`
test("the output") { expect(output, "[6, 10]") }`
    },
    {
      id: 'xc-move',
      title: 'From one lane to the other',
      instructions: `<p><code>move</code> should take cars from one place of the array to another. Write it without two <code>inout</code> accesses to the same array.</p>`,
      starter: sw`
func shift(_ a: inout Int, _ b: inout Int, _ n: Int) { a -= n; b += n }

func move(_ lanes: inout [Int], from: Int, to: Int, _ n: Int) {
    shift(&lanes[from], &lanes[to], n)
}`,
      hint: 'Two short accesses, one after the other.',
      solution: sw`
func move(_ lanes: inout [Int], from: Int, to: Int, _ n: Int) {
    lanes[from] -= n
    lanes[to] += n
}`,
      tests: sw`
test("moved") { var l = [5, 1, 0]; move(&l, from: 0, to: 2, 3); expect(l, [2, 1, 3]) }
test("the same lane") { var l = [5]; move(&l, from: 0, to: 0, 2); expect(l, [5]) }`
    }
  ],
  quiz: [
    { q: 'What does the law of exclusivity say?', options: ['Only one variable per function', 'While something is being changed, nobody else may read or change it', 'Only one task may exist', 'Constants are forbidden'], answer: 1, explain: 'Several readers at once are fine.' },
    { q: 'Why is <code>swap(&amp;a[0], &amp;a[1])</code> not allowed?', options: ['0 and 1 are too close', 'Both are long accesses to the same array', '<code>swap</code> only works for texts', 'It is allowed'], answer: 1, explain: 'Use <code>a.swapAt(0, 1)</code>.' },
    { q: 'How do you solve almost every overlapping access?', options: ['With <code>weak</code>', 'Read the value into a constant first', 'With <code>try</code>', 'With a class'], answer: 1, explain: 'Then the reading is over before the writing begins.' },
    { q: 'When does Swift check this?', options: ['Never', 'While compiling where possible, otherwise while running', 'Only in tests', 'Only on phones'], answer: 1, explain: 'The rest is found at run time, for properties of classes for example.' }
  ],
  project: {
    id: 'xc-balance',
    title: 'Project: even out the lanes',
    instructions: `<p>Write a struct <code>Lanes</code> with <code>cars: [Int]</code> and these methods, without any overlapping access:</p>
      <ul><li><code>mutating update(_ lane: Int, _ work: (inout Int) -&gt; Void)</code>: does nothing for an unknown lane</li><li><code>mutating update(_ a: Int, _ b: Int, _ work: (inout Int, inout Int) -&gt; Void)</code>: changes <b>two</b> lanes in one step; does nothing if they are the same or unknown</li><li><code>mutating balance()</code>: moves one car at a time from the fullest to the emptiest lane, until they differ by at most 1. If several are equally full or empty, the first one counts.</li></ul>`,
    starter: sw`
struct Lanes {
    var cars: [Int]
}`,
    hint: 'For two lanes: var x = cars[a], y = cars[b]; work(&x, &y); then write both back.',
    solution: sw`
struct Lanes {
    var cars: [Int]

    mutating func update(_ lane: Int, _ work: (inout Int) -> Void) {
        guard cars.indices.contains(lane) else { return }
        work(&cars[lane])
    }
    mutating func update(_ a: Int, _ b: Int, _ work: (inout Int, inout Int) -> Void) {
        guard a != b, cars.indices.contains(a), cars.indices.contains(b) else { return }
        var x = cars[a], y = cars[b]
        work(&x, &y)
        cars[a] = x
        cars[b] = y
    }
    mutating func balance() {
        while let high = cars.max(), let low = cars.min(), high - low > 1,
              let from = cars.firstIndex(of: high), let to = cars.firstIndex(of: low) {
            update(from, to) { $0 -= 1; $1 += 1 }
        }
    }
}`,
    tests: sw`
test("one lane") { var l = Lanes(cars: [3, 4]); l.update(1) { $0 *= 2 }; l.update(9) { $0 = 0 }; expect(l.cars, [3, 8]) }
test("two lanes") { var l = Lanes(cars: [3, 4, 5]); l.update(0, 2) { swap(&$0, &$1) }; expect(l.cars, [5, 4, 3]); l.update(1, 1) { a, b in a = 9 }; expect(l.cars, [5, 4, 3]) }
test("balance") { var l = Lanes(cars: [7, 0, 2]); l.balance(); expect(l.cars, [3, 3, 3]); var m = Lanes(cars: [4, 1]); m.balance(); expect(m.cars, [3, 2]); var e = Lanes(cars: []); e.balance(); expect(e.cars, []) }`
  }
});
