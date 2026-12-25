window.LESSONS.push({
  id: 'arc',
  title: 'ARC: Who Holds the Boat?',
  summary: 'Every object counts its ropes. When the last one is untied, it goes away.',
  sections: [
    {
      heading: 'Ropes on a boat',
      html: `
        <p>An object of a class lies in memory like a boat at a pier. Every name that refers to it is a rope. When the last rope is untied, the boat drifts away, and its memory is free again. Nobody has to remember to do it.</p>
        <p>Swift calls this <b>Automatic Reference Counting</b>, or <b>ARC</b>. The compiler puts the counting into your program: plus one when a new name is tied, minus one when a name ends.</p>`,
      examples: [
        { code: sw`
final class Boat {
    let name: String
    init(name: String) { self.name = name; print("\(name) arrives") }
    deinit { print("\(name) drifts away") }
}
var first: Boat? = Boat(name: "Heron")     // 1 rope
var second = first                         // 2 ropes
first = nil                                // 1 rope
print("still here:", second?.name ?? "-")
second = nil                               // 0 ropes
print("quiet harbour")` }
      ]
    },
    {
      heading: 'At once, and always at the same place',
      html: `
        <p>Some languages have a garbage collector, which comes by from time to time and cleans up. With ARC, an object goes away <b>exactly</b> when the last rope is untied. So <code>deinit</code> is a good place to close a file or a connection.</p>`,
      examples: [
        { code: sw`
final class Lamp {
    init() { print("on") }
    deinit { print("off") }
}
func work() {
    let lamp = Lamp()
    print("working")
    _ = lamp
}
work()
print("after work")` }
      ]
    },
    {
      heading: 'Who ties a rope?',
      html: `
        <p>Variables, properties, elements of an array, and what closures have captured. Structs and enums have no counter of their own. They are copied, but the objects <b>inside</b> them get one more rope with each copy.</p>
        <p>(At the end of a program, everything stops at once. Objects that are still there do not get a <code>deinit</code> any more.)</p>`,
      examples: [
        { code: sw`
final class Engine { deinit { print("engine gone") } }
struct Ferry { let engine = Engine() }

var fleet = [Ferry()]
let copy = fleet[0]          // the same engine, one more rope
fleet.removeAll()
print("list is empty")
_ = copy` }
      ]
    },
    {
      heading: 'An object may go early',
      html: `
        <p>ARC looks at the <b>last use</b> of a name, not at the closing bracket. An optimised program may let go right after it. If something has to live until a certain point, say so with <code>withExtendedLifetime</code>.</p>`,
      examples: [
        { code: sw`
final class Rope { deinit { print("rope off") } }
let rope = Rope()
withExtendedLifetime(rope) {
    print("the rope is certainly there")
}` }
      ],
      tip: 'For structs, enums and simple values, you never have to think about any of this. One more reason to start with a struct.'
    }
  ],
  exercises: [
    {
      id: 'ar-order',
      title: 'Say when',
      instructions: `<p>Change the program so that it prints <code>made</code>, <code>gone</code>, <code>done</code>. Add one line, and do not change the class.</p>`,
      starter: sw`
final class Crate {
    init() { print("made") }
    deinit { print("gone") }
}
var crate: Crate? = Crate()
print("done")`,
      hint: 'Untie the only rope before the last print.',
      solution: sw`
final class Crate {
    init() { print("made") }
    deinit { print("gone") }
}
var crate: Crate? = Crate()
crate = nil
print("done")`,
      tests: sw`
test("the order") { expect(outputLines, ["made", "gone", "done"]) }`
    },
    {
      id: 'ar-count',
      title: 'Living objects',
      instructions: `<p>Let the class count how many of its objects are alive. <code>alive</code> belongs to a <code>Counter</code> that is handed in.</p>`,
      starter: sw`
final class Counter { var alive = 0 }
final class Guest {
    let counter: Counter
    init(_ counter: Counter) {
        self.counter = counter
    }
}`,
      hint: 'counter.alive += 1 in init, -= 1 in deinit',
      solution: sw`
final class Counter { var alive = 0 }
final class Guest {
    let counter: Counter
    init(_ counter: Counter) {
        self.counter = counter
        counter.alive += 1
    }
    deinit { counter.alive -= 1 }
}`,
      tests: sw`
test("two guests") {
    let c = Counter()
    var guests = [Guest(c), Guest(c)]
    expect(c.alive, 2)
    guests.removeLast()
    expect(c.alive, 1)
    guests = []
    expect(c.alive, 0)
}`
    }
  ],
  quiz: [
    { q: 'When does an object disappear?', options: ['At night', 'As soon as nobody holds it any more', 'When the garbage collector comes', 'At the end of the file'], answer: 1, explain: 'ARC counts the strong references. At zero, it is gone.' },
    { q: 'What does a struct count?', options: ['Nothing, but the objects inside it are counted', 'Its copies', 'Its properties', 'Its methods'], answer: 0, explain: 'With each copy, the objects inside get one more reference.' },
    { q: '<code>var a = Boat(); var b = a; a = nil</code>. Is the boat still there?', options: ['No', 'Yes, <code>b</code> still holds it', 'Only until the next line', 'Only in a debug build'], answer: 1, explain: 'One rope is enough.' },
    { q: 'What is <code>deinit</code> good for?', options: ['Setting starting values', 'Closing files and connections when the object goes', 'Counting to ten', 'Copying the object'], answer: 1, explain: 'It runs exactly once, at a known moment.' }
  ],
  project: {
    id: 'ar-pool',
    title: 'Project: borrowed boats',
    instructions: `<p>A rental has a few boats. Who borrows one gets a <code>Loan</code>. When the loan disappears, the boat is free again by itself. Write:</p>
      <ul><li>class <code>Rental(boats: Int)</code> with <code>free</code> and <code>borrow() -&gt; Loan?</code> (<code>nil</code> when nothing is free)</li><li>class <code>Loan</code>, which gives the boat back in its <code>deinit</code></li><li><code>returned</code>, a counter in <code>Rental</code> of how many boats came back</li></ul>`,
    starter: sw`
final class Rental {
}`,
    hint: 'The Loan keeps a reference to the rental. In deinit: rental.takeBack(). fileprivate keeps others away from takeBack.',
    solution: sw`
final class Rental {
    private(set) var free: Int
    private(set) var returned = 0
    init(boats: Int) { free = boats }

    func borrow() -> Loan? {
        guard free > 0 else { return nil }
        free -= 1
        return Loan(self)
    }
    fileprivate func takeBack() {
        free += 1
        returned += 1
    }
}
final class Loan {
    private let rental: Rental
    fileprivate init(_ rental: Rental) { self.rental = rental }
    deinit { rental.takeBack() }
}`,
    tests: sw`
test("borrow and return") {
    let r = Rental(boats: 2)
    var a = r.borrow()
    var b = r.borrow()
    expect(a != nil && b != nil, "There are two boats.")
    expect(r.borrow() == nil, "The third loan should be nil.")
    expect(r.free, 0)
    a = nil
    expect(r.free, 1); expect(r.returned, 1)
    let again = b
    b = nil
    expect(r.free, 1, "Somebody still holds the loan.")
    _ = again
}`
  }
});
