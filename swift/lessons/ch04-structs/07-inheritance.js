window.LESSONS.push({
  id: 'inheritance',
  title: 'Classes, Inheritance and deinit',
  summary: 'Building one thing on top of another, and the last words of an object.',
  sections: [
    {
      heading: 'A class',
      html: `
        <p>A class has properties and methods like a struct, but it is shared, needs an <code>init</code>, and can have a parent.</p>`,
      examples: [
        { code: sw`
class Vessel {
    let name: String
    init(name: String) { self.name = name }
    func signal() -> String { "one long blast" }
}
let v = Vessel(name: "Heron")
print(v.name, v.signal())` }
      ]
    },
    {
      heading: 'The parent\'s parts, and your own',
      html: `
        <p>A <b>subclass</b> has everything its parent has. <code>override</code> replaces a method, and the word is required, so nothing is replaced by accident. <code>super</code> calls the parent's version.</p>`,
      examples: [
        { code: sw`
class Vessel {
    let name: String
    init(name: String) { self.name = name }
    func signal() -> String { "one long blast" }
}
class Ferry: Vessel {
    var cars = 0
    override func signal() -> String {
        super.signal() + ", then two short ones"
    }
}
let ferry = Ferry(name: "Tern")      // the init came along
ferry.cars = 12
print(ferry.name, ferry.signal())` },
        { caption: 'Without the word override:', expectError: true, code: sw`
class Vessel {
    func signal() -> String { "one long blast" }
}
class Ferry: Vessel {
    func signal() -> String { "two" }
}
print(Ferry().signal())` }
      ]
    },
    {
      heading: 'One list, many kinds',
      html: `
        <p>A subclass fits wherever its parent is expected. Which method runs is decided by the real object, not by the type of the list.</p>`,
      examples: [
        { code: sw`
class Vessel { func signal() -> String { "long" } }
class Ferry: Vessel { override func signal() -> String { "long, short, short" } }
class Tug: Vessel { override func signal() -> String { "short, short" } }

let harbour: [Vessel] = [Ferry(), Vessel(), Tug()]
for vessel in harbour { print(vessel.signal()) }
print(harbour.filter { $0 is Tug }.count, "tug")` }
      ]
    },
    {
      heading: 'final: no children please',
      html: `
        <p><code>final</code> forbids subclasses. Most classes in Swift are <code>final</code>. It tells the reader "this is all there is", and calls get a little faster.</p>`,
      examples: [
        { expectError: true, code: sw`
final class Lighthouse { func shine() { print("*") } }
class Tower: Lighthouse {}
Tower().shine()` }
      ]
    },
    {
      heading: 'deinit: the last words',
      html: `
        <p>When nobody holds an object any more, it goes away at once, and <code>deinit</code> runs. Structs do not have this. Chapter 11 tells the whole story.</p>`,
      examples: [
        { code: sw`
class Rope {
    let boat: String
    init(boat: String) { self.boat = boat; print("\(boat) tied up") }
    deinit { print("\(boat) let go") }
}
var rope: Rope? = Rope(boat: "Heron")
print("coffee break")
rope = nil
print("end")` }
      ],
      tip: 'Before you write a parent class, look at protocols (Chapter 8). They let structs share abilities too, and a type may follow many of them.'
    }
  ],
  exercises: [
    {
      id: 'ih-over',
      title: 'A tug with a price',
      instructions: `<p><code>Tug</code> should cost 50 per hour more than any other vessel. Override <code>price(hours:)</code> with the help of <code>super</code>.</p>`,
      starter: sw`
class Vessel {
    func price(hours: Int) -> Int { hours * 200 }
}
class Tug: Vessel {
}
print(Tug().price(hours: 2))`,
      hint: 'super.price(hours: hours) + hours * 50',
      solution: sw`
class Vessel {
    func price(hours: Int) -> Int { hours * 200 }
}
class Tug: Vessel {
    override func price(hours: Int) -> Int {
        super.price(hours: hours) + hours * 50
    }
}
print(Tug().price(hours: 2))`,
      tests: sw`
test("two hours") { expect(Tug().price(hours: 2), 500) }
test("the parent") { expect(Vessel().price(hours: 2), 400) }
test("super") { uses(#"super\.price"#, "Use super, so that a new base price counts for tugs too.") }`
    },
    {
      id: 'ih-deinit',
      title: 'Say goodbye',
      instructions: `<p>Add a <code>deinit</code> to <code>Guest</code> that prints <code>Ada leaves</code>. The program should print <code>Ada arrives</code>, <code>Ada leaves</code>, <code>closed</code>.</p>`,
      starter: sw`
class Guest {
    let name: String
    init(name: String) { self.name = name; print("\(name) arrives") }
}
var guest: Guest? = Guest(name: "Ada")
guest = nil
print("closed")`,
      hint: 'deinit has no brackets: deinit { … }',
      solution: sw`
class Guest {
    let name: String
    init(name: String) { self.name = name; print("\(name) arrives") }
    deinit { print("\(name) leaves") }
}
var guest: Guest? = Guest(name: "Ada")
guest = nil
print("closed")`,
      tests: sw`
test("the order") { expect(outputLines, ["Ada arrives", "Ada leaves", "closed"]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>override</code> do?', options: ['Makes a method faster', 'Marks that a method of the parent is replaced', 'Calls the parent', 'Forbids children'], answer: 1, explain: 'Without the word, the compiler reports an error.' },
    { q: 'A list <code>[Vessel]</code> holds a <code>Ferry</code>. Whose <code>signal()</code> runs?', options: ['That of <code>Vessel</code>', 'That of <code>Ferry</code>', 'Both', 'Neither'], answer: 1, explain: 'The real object decides, at run time.' },
    { q: 'When does <code>deinit</code> run?', options: ['When you call it', 'At the end of the program', 'As soon as nobody holds the object any more', 'Never for <code>final</code> classes'], answer: 2, explain: 'You cannot call it yourself.' },
    { q: 'How many parents can a Swift class have?', options: ['At most one', 'As many as you like', 'Exactly two', 'None'], answer: 0, explain: 'For more shared abilities there are protocols.' }
  ],
  project: {
    id: 'ih-yard',
    title: 'Project: the shipyard',
    instructions: `<p>Write a class <code>Hull</code> with <code>name</code> and <code>length</code>, a computed property <code>crew</code> (1), and a method <code>describe()</code>: <code>Heron, 12 m, crew 1</code>. Then two final subclasses:</p>
      <ul><li><code>Sailboat</code>: gets <code>masts</code> in its init. The crew is 1 plus one for each mast.</li><li><code>Freighter</code>: gets <code>containers</code>. The crew is 5 plus one for every full 100 containers. <code>describe()</code> adds <code>, 250 containers</code> to the parent's text.</li></ul>`,
    starter: sw`
class Hull {
}`,
    hint: 'override var crew: Int { 1 + masts }. describe() in Hull uses crew, so the subclasses\' numbers appear by themselves.',
    solution: sw`
class Hull {
    let name: String
    let length: Int
    init(name: String, length: Int) {
        self.name = name
        self.length = length
    }
    var crew: Int { 1 }
    func describe() -> String { "\(name), \(length) m, crew \(crew)" }
}
final class Sailboat: Hull {
    let masts: Int
    init(name: String, length: Int, masts: Int) {
        self.masts = masts
        super.init(name: name, length: length)
    }
    override var crew: Int { 1 + masts }
}
final class Freighter: Hull {
    let containers: Int
    init(name: String, length: Int, containers: Int) {
        self.containers = containers
        super.init(name: name, length: length)
    }
    override var crew: Int { 5 + containers / 100 }
    override func describe() -> String { super.describe() + ", \(containers) containers" }
}`,
    tests: sw`
test("hull") { expect(Hull(name: "Heron", length: 12).describe(), "Heron, 12 m, crew 1") }
test("sailboat") { expect(Sailboat(name: "Tern", length: 15, masts: 2).describe(), "Tern, 15 m, crew 3") }
test("freighter") { expect(Freighter(name: "Osprey", length: 90, containers: 250).describe(), "Osprey, 90 m, crew 7, 250 containers") }
test("one list") { let all: [Hull] = [Sailboat(name: "a", length: 1, masts: 1), Freighter(name: "b", length: 1, containers: 0)]; expect(all.map { $0.crew }, [2, 5]) }`
  }
});
