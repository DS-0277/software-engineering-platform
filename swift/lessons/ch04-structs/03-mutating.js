window.LESSONS.push({
  id: 'mutating',
  title: 'Mutating Methods',
  summary: 'A method that changes the value has to say so.',
  sections: [
    {
      heading: 'A method may not change its value',
      html: `
        <p>In a struct, methods promise to leave everything as it is. If one changes something, it is marked with <code>mutating</code>.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Tank {
    var litres = 0
    func fill(_ more: Int) {
        litres += more
    }
}
var tank = Tank()
tank.fill(20)
print(tank.litres)` },
        { code: sw`
struct Tank {
    var litres = 0
    mutating func fill(_ more: Int) {
        litres += more
    }
}
var tank = Tank()
tank.fill(20)
tank.fill(15)
print(tank.litres)` }
      ]
    },
    {
      heading: 'It needs a var',
      html: `
        <p>A mutating method writes the changed value back to where it came from. So it cannot be called on a constant.</p>`,
      examples: [
        { expectError: true, code: sw`
struct Tank {
    var litres = 0
    mutating func fill(_ more: Int) { litres += more }
}
let tank = Tank()
tank.fill(20)
print(tank.litres)` }
      ]
    },
    {
      heading: 'Replacing all of self',
      html: `
        <p>A mutating method may even assign a completely new value to <code>self</code>. With enums this is handy.</p>`,
      examples: [
        { code: sw`
enum Light {
    case red, green
    mutating func change() {
        self = self == .red ? .green : .red
    }
}
var light = Light.red
light.change()
print(light)

struct Tank {
    var litres = 40
    mutating func empty() { self = Tank(litres: 0) }
}
var tank = Tank()
tank.empty()
print(tank.litres)` }
      ]
    },
    {
      heading: 'Two forms: do it, or give me a new one',
      html: `
        <p>Swift's own types often offer both. <code>sort()</code> changes the array, <code>sorted()</code> returns a new one. The verb does it, the "-ed" or "-ing" form gives it back. Follow this in your own types.</p>`,
      examples: [
        { code: sw`
var depths = [7, 3, 5]
print(depths.sorted(), depths)
depths.sort()
print(depths)

struct Position {
    var x = 0, y = 0
    mutating func move(x dx: Int, y dy: Int) { x += dx; y += dy }
    func moved(x dx: Int, y dy: Int) -> Position {
        var copy = self
        copy.move(x: dx, y: dy)
        return copy
    }
}
let start = Position()
print(start.moved(x: 3, y: 1), start)` }
      ],
      tip: 'Classes do not have <code>mutating</code>. Every method of a class may change its object.'
    }
  ],
  exercises: [
    {
      id: 'mu-counter',
      title: 'A passenger counter',
      instructions: `<p>Add <code>enter(_ n: Int)</code> and <code>leave(_ n: Int)</code>. <code>leave</code> never goes below 0.</p>`,
      starter: sw`
struct Counter {
    var people = 0
}
var c = Counter()`,
      hint: 'people = max(0, people - n)',
      solution: sw`
struct Counter {
    var people = 0
    mutating func enter(_ n: Int) { people += n }
    mutating func leave(_ n: Int) { people = max(0, people - n) }
}
var c = Counter()`,
      tests: sw`
test("in and out") { var x = Counter(); x.enter(5); x.leave(2); expect(x.people, 3) }
test("never below 0") { var x = Counter(); x.enter(1); x.leave(9); expect(x.people, 0) }`
    },
    {
      id: 'mu-pair',
      title: 'The other form',
      instructions: `<p><code>Price</code> has <code>raise(by:)</code>. Add <code>raised(by:)</code>, which returns a new price and leaves the old one alone. Use the existing method.</p>`,
      starter: sw`
struct Price {
    var kr: Int
    mutating func raise(by percent: Int) {
        kr += kr * percent / 100
    }
}`,
      hint: 'var copy = self, change it, return copy',
      solution: sw`
struct Price {
    var kr: Int
    mutating func raise(by percent: Int) {
        kr += kr * percent / 100
    }
    func raised(by percent: Int) -> Price {
        var copy = self
        copy.raise(by: percent)
        return copy
    }
}`,
      tests: sw`
test("a new price") { let p = Price(kr: 200); expect(p.raised(by: 10).kr, 220); expect(p.kr, 200) }
test("the old method") { var p = Price(kr: 100); p.raise(by: 5); expect(p.kr, 105) }`
    }
  ],
  quiz: [
    { q: 'When does a method need <code>mutating</code>?', options: ['When it returns something', 'When it changes a property of a struct or enum', 'When it is in a class', 'Always'], answer: 1, explain: 'Methods of classes do not need it.' },
    { q: 'Can you call a mutating method on a <code>let</code> struct?', options: ['No', 'Yes', 'Yes, once', 'Only from inside'], answer: 0, explain: 'It would have to change a constant.' },
    { q: 'What is the difference between <code>sort()</code> and <code>sorted()</code>?', options: ['None', '<code>sorted()</code> is slower', '<code>sort()</code> changes the array, <code>sorted()</code> gives a new one', '<code>sort()</code> is only for numbers'], answer: 2, explain: 'The verb acts, the participle gives something back.' },
    { q: 'May a mutating method assign to <code>self</code>?', options: ['Yes, the whole value is replaced', 'No, never', 'Only in classes', 'Only in initializers'], answer: 0, explain: 'Enums use it to go from one case to another.' }
  ],
  project: {
    id: 'mu-dock',
    title: 'Project: the waiting line',
    instructions: `<p>Write a struct <code>Line</code> for boats that wait:</p>
      <ul><li><code>join(_ name: String)</code>: at the end; a name that is already waiting is ignored</li><li><code>next() -&gt; String?</code>: takes the first one out and gives it back</li><li><code>letPast(_ name: String)</code>: moves this boat to the very front, if it is there</li><li><code>description() -&gt; String</code>: <code>Heron &lt; Tern</code>, or <code>empty</code></li></ul>`,
    starter: sw`
struct Line {
    private var names: [String] = []
    init() {}
}`,
    hint: 'names.contains(name), names.removeFirst(), names.firstIndex(of: name), names.remove(at:), names.insert(_:at:)',
    solution: sw`
struct Line {
    private var names: [String] = []
    init() {}

    mutating func join(_ name: String) {
        guard !names.contains(name) else { return }
        names.append(name)
    }
    mutating func next() -> String? {
        names.isEmpty ? nil : names.removeFirst()
    }
    mutating func letPast(_ name: String) {
        guard let index = names.firstIndex(of: name) else { return }
        names.remove(at: index)
        names.insert(name, at: 0)
    }
    func description() -> String {
        names.isEmpty ? "empty" : names.joined(separator: " < ")
    }
}`,
    tests: sw`
test("join") { var l = Line(); l.join("Heron"); l.join("Tern"); l.join("Heron"); expect(l.description(), "Heron < Tern") }
test("next") { var l = Line(); l.join("Heron"); l.join("Tern"); expect(l.next(), "Heron"); expect(l.next(), "Tern"); expect(l.next() == nil, "Nobody is left."); expect(l.description(), "empty") }
test("let past") { var l = Line(); l.join("Heron"); l.join("Tern"); l.join("Osprey"); l.letPast("Osprey"); l.letPast("Nobody"); expect(l.description(), "Osprey < Heron < Tern") }`
  }
});
