window.LESSONS.push({
  id: 'generic-cost',
  title: 'What Generics Cost',
  summary: 'Made to measure, asked at run time, or packed in a box.',
  sections: [
    {
      heading: 'Three ways to run',
      html: `
        <p>The same idea, "works with every vessel", can become three different things in the finished program:</p>
        <ul><li><b>Specialised:</b> the compiler makes a copy for each type that is used, as if you had written it by hand. This is the fastest.</li><li><b>Not specialised:</b> one version for all. It gets a small table with the abilities of the type and looks things up in it.</li><li><b><code>any</code>, the box:</b> the value is packed, and each call looks up what to do. Big values also need their own memory.</li></ul>
        <p>The result is the same. In an optimised program, the first one is often several times faster in a tight loop. In a list of twenty boats, nobody will ever notice.</p>`,
      examples: [
        { code: sw`
protocol Vessel { var length: Int { get } }
struct Ferry: Vessel { let length: Int }

func total1(_ list: [some Vessel]) -> Int { list.reduce(0) { $0 + $1.length } }   // specialised for Ferry
func total2(_ list: [any Vessel]) -> Int { list.reduce(0) { $0 + $1.length } }    // boxes

let fleet = (1...1000).map { Ferry(length: $0) }
print(total1(fleet), total2(fleet))` }
      ]
    },
    {
      heading: 'The size of a box',
      html: `
        <p>A box has a fixed size, big enough for three numbers and some information about the type. Larger values are stored somewhere else.</p>
        <p>(In this page a number has 4 bytes. On a Mac or iPhone, <code>Int</code> has 8 and the box is 40 bytes.)</p>`,
      examples: [
        { code: sw`
protocol Vessel {}
struct Small: Vessel { let a: Int32 = 1 }
struct Large: Vessel { let a = (1, 2, 3, 4, 5, 6, 7, 8) }
print("Small:", MemoryLayout<Small>.size, "bytes")
print("Large:", MemoryLayout<Large>.size, "bytes")
print("a box:", MemoryLayout<any Vessel>.size, "bytes")` }
      ]
    },
    {
      heading: 'Across modules',
      html: `
        <p>The compiler can only make copies when it sees the source code. A generic function from another module stays general, unless the library marks it with <code>@inlinable</code>. <code>Array</code> and <code>Dictionary</code> do that.</p>`,
      examples: [
        { code: sw`
@inlinable
public func twice<T>(_ x: T) -> [T] { [x, x] }
print(twice("Tern"))` }
      ]
    },
    {
      heading: 'The other price: size',
      html: `
        <p>Every copy makes the program bigger. A huge generic function used with thirty types is there thirty times. The compiler weighs this for you, and with <code>-Osize</code> it decides for less code.</p>`
    },
    {
      heading: 'What to do',
      html: `
        <ol><li>Write <code>some</code> or a gap by default. That gives the compiler the choice.</li><li>Use <code>any</code> where different types really meet.</li><li>Build with optimisation (<code>-c release</code>) before you measure. In a debug build, generics are always slow.</li><li>Only then look at the hot spots (Chapter 13).</li></ol>`,
      tip: 'Clear signatures first. Most programs spend their time waiting for a network or a disk, not calling through a box.'
    }
  ],
  exercises: [
    {
      id: 'gc-some',
      title: 'Without boxes',
      instructions: `<p><code>longest</code> gets a list of one single type but packs everything into boxes. Change the signature, so that the compiler can specialise it. The result should be that type, not <code>any</code>.</p>`,
      starter: sw`
protocol Vessel { var length: Int { get } }
struct Ferry: Vessel { let name: String; let length: Int }

func longest(_ list: [any Vessel]) -> (any Vessel)? {
    list.max { $0.length < $1.length }
}`,
      hint: 'func longest<V: Vessel>(_ list: [V]) -> V?',
      solution: sw`
protocol Vessel { var length: Int { get } }
struct Ferry: Vessel { let name: String; let length: Int }

func longest<V: Vessel>(_ list: [V]) -> V? {
    list.max { $0.length < $1.length }
}`,
      tests: sw`
test("the type is kept") { let ferry: Ferry? = longest([Ferry(name: "Heron", length: 9), Ferry(name: "Tern", length: 12)]); expect(ferry?.name, "Tern") }
test("no any") { avoids(#"\bany\b"#, "Use a gap instead of any.") }`
    },
    {
      id: 'gc-size',
      title: 'How big is it?',
      instructions: `<p>Write a generic function <code>bytes(of:)</code> that gives the size of a type: <code>bytes(of: Bool.self)</code> is 1.</p>`,
      starter: sw`
func bytes<T>(of type: T.Type) -> Int {
    return 0
}`,
      hint: 'MemoryLayout<T>.size',
      solution: sw`
func bytes<T>(of type: T.Type) -> Int {
    MemoryLayout<T>.size
}`,
      tests: sw`
test("sizes") { expect(bytes(of: Bool.self), 1); expect(bytes(of: Int64.self), 8); expect(bytes(of: Double.self), 8) }`
    }
  ],
  quiz: [
    { q: 'What does "specialised" mean?', options: ['Only for experts', 'The compiler makes a version for one certain type', 'The function has a name', 'It runs in a box'], answer: 1, explain: 'That is as fast as code written by hand for this type.' },
    { q: 'Which form needs a box?', options: ['<code>some Vessel</code>', '<code>&lt;V: Vessel&gt;</code>', '<code>any Vessel</code>', '<code>Ferry</code>'], answer: 2, explain: 'It can hold different types at different times.' },
    { q: 'When should you measure speed?', options: ['In a debug build', 'In a release build', 'In the simulator only', 'Never'], answer: 1, explain: 'Without optimisation, generics are far slower than in the finished app.' },
    { q: 'What can make a generic function from another module faster?', options: ['<code>@escaping</code>', '<code>@inlinable</code>', '<code>@discardableResult</code>', '<code>final</code>'], answer: 1, explain: 'The compiler sees the code and can make its own copies.' }
  ],
  project: {
    id: 'gc-erase',
    title: 'Project: one box, made by hand',
    instructions: `<p>Sometimes you want one concrete type that can wrap <b>any</b> kind of alarm but is also <code>Equatable</code> and has a nice text. That is called type erasure. Write <code>AnyAlarm</code>, which is made from any <code>Alarm</code> and keeps only closures or values:</p>
      <ul><li><code>AnyAlarm(_ alarm: some Alarm)</code>, with <code>name</code> and <code>ring() -&gt; String</code></li><li>two of them are equal when their names are equal</li><li><code>description</code> gives <code>AnyAlarm(fire)</code></li><li>wrapping an <code>AnyAlarm</code> again must not change the text</li></ul>`,
    starter: sw`
protocol Alarm { var name: String { get }; func ring() -> String }
struct Fire: Alarm { let name = "fire"; func ring() -> String { "wooo" } }
struct Fog: Alarm { let name = "fog"; func ring() -> String { "tuut" } }`,
    hint: 'private let ringer: () -> String. In the init: name = alarm.name; ringer = { alarm.ring() } or alarm.ring',
    solution: sw`
protocol Alarm { var name: String { get }; func ring() -> String }
struct Fire: Alarm { let name = "fire"; func ring() -> String { "wooo" } }
struct Fog: Alarm { let name = "fog"; func ring() -> String { "tuut" } }

struct AnyAlarm: Alarm, Equatable, CustomStringConvertible {
    let name: String
    private let ringer: () -> String

    init(_ alarm: some Alarm) {
        name = alarm.name
        ringer = { alarm.ring() }
    }
    func ring() -> String { ringer() }
    static func == (a: AnyAlarm, b: AnyAlarm) -> Bool { a.name == b.name }
    var description: String { "AnyAlarm(\(name))" }
}`,
    tests: sw`
test("a mixed list") { let all = [AnyAlarm(Fire()), AnyAlarm(Fog())]; expect(all.map { $0.ring() }, ["wooo", "tuut"]); expect(all.contains(AnyAlarm(Fog())), true) }
test("the text") { expect("\(AnyAlarm(Fire()))", "AnyAlarm(fire)"); expect("\(AnyAlarm(AnyAlarm(Fire())))", "AnyAlarm(fire)") }`
  }
});
