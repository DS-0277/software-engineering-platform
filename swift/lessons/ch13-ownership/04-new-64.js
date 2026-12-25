window.LESSONS.push({
  id: 'new-in-64',
  title: 'New in Swift 6.4',
  summary: 'Boxes, arrays and references for things that exist only once.',
  sections: [
    {
      heading: 'Read this first',
      html: `
        <p>The compiler in this page is Swift 6.3.3. The programs in this lesson need <b>Swift 6.4</b> (Xcode 27 or newer), so they are shown with the output that the documentation promises, and have no Run button. The exercises use tools you already have.</p>`
    },
    {
      heading: 'UniqueBox: one owner on the heap',
      html: `
        <p>A large value that is moved around often is better kept in the heap. A class would do, but it is shared and counted. <code>UniqueBox</code> has exactly <b>one</b> owner and tidies up by itself.</p>`,
      examples: [
        { caption: 'Swift 6.4. Prints [1, 2, 3] and then [3, 2, 1]', noRun: true, code: sw`
var box = UniqueBox<[3 of _]>([1, 2, 3])
print(box.value)
box.value.swapAt(0, 2)
print(box.value)` }
      ]
    },
    {
      heading: 'UniqueArray: a list of things that exist once',
      html: `
        <p>An <code>Array</code> copies its elements, so it cannot hold noncopyable ones. <code>UniqueArray</code> can, and grows like an array. <code>RigidArray</code> has a fixed number of places and stops the program when it is overfilled. Both live in the new module <code>Containers</code>.</p>`,
      examples: [
        { caption: 'Swift 6.4. Prints 2', noRun: true, code: sw`
import Containers

struct Key: ~Copyable { let pier: Int }
var keys = UniqueArray<Key>()
keys.append(Key(pier: 1))
keys.append(Key(pier: 2))
print(keys.count)` }
      ]
    },
    {
      heading: 'Ref and MutableRef: remember a place',
      html: `
        <p>Sometimes you want to change the same place in a dictionary many times. Each time, Swift looks for it anew. A <code>MutableRef</code> finds it once and remembers it. As with <code>Span</code>, the compiler makes sure that it does not live too long.</p>`,
      examples: [
        { caption: 'Swift 6.4', noRun: true, code: sw`
func count(_ values: [Int], into totals: inout [String: Int], for key: String) {
    var entry = MutableRef(&totals[key, default: 0])
    for value in values {
        entry.value += value          // no new search
    }
}` }
      ]
    },
    {
      heading: 'Iterable: a loop without copies',
      html: `
        <p>A <code>for</code> loop over a <code>Sequence</code> copies each element out. For noncopyable elements that is impossible. The new protocol <code>Iterable</code> hands out whole windows (<code>Span</code>) instead. You write the same <code>for … in</code>, and it works over a <code>Span</code> and a <code>UniqueArray</code> too.</p>`,
      examples: [
        { caption: 'Swift 6.4', noRun: true, code: sw`
let depths = [3, 7, 12]
for depth in depths.span {            // before: for i in depths.span.indices
    print(depth)
}` }
      ]
    },
    {
      heading: 'Small things that help every day',
      html: `
        <ul><li><code>defer</code> may contain <code>await</code> (Chapter 2).</li><li><code>withTaskCancellationShield</code> (Chapter 12).</li><li><code>~Sendable</code> says clearly that a type must not travel.</li><li><code>@diagnose</code> turns single warnings into errors or off (Chapter 14).</li><li><code>anyAppleOS 26</code> in availability checks, instead of five names.</li><li><code>Task { try … }</code> whose error nobody looks at gives a warning.</li></ul>`,
      examples: [
        { code: sw`
#if compiler(>=6.4)
print("You can use all of this")
#else
print("This compiler is older than 6.4")
#endif` }
      ],
      tip: '<code>#if compiler(&gt;=6.4)</code> lets one source file serve both old and new compilers.'
    }
  ],
  exercises: [
    {
      id: 'nw-box',
      title: 'A unique box today',
      instructions: `<p>Write your own small <code>Box&lt;Value&gt;</code> for 6.3: noncopyable, holds its value in the heap, and gives the memory back in <code>deinit</code>. <code>value</code> can be read and set.</p>`,
      starter: sw`
struct Box<Value>: ~Copyable {
    private let place: UnsafeMutablePointer<Value>
    init(_ value: Value) {
        place = .allocate(capacity: 1)
    }
}`,
      hint: 'place.initialize(to: value); in deinit: deinitialize(count: 1) and deallocate(); value with get { place.pointee } and nonmutating or mutating set',
      solution: sw`
struct Box<Value>: ~Copyable {
    private let place: UnsafeMutablePointer<Value>
    init(_ value: Value) {
        place = .allocate(capacity: 1)
        place.initialize(to: value)
    }
    deinit {
        place.deinitialize(count: 1)
        place.deallocate()
    }
    var value: Value {
        get { place.pointee }
        set { place.pointee = newValue }
    }
}`,
      tests: sw`
test("read and set") { var b = Box([1, 2]); b.value.append(3); expect(b.value, [1, 2, 3]) }
final class Probe { let done: () -> Void; init(_ d: @escaping () -> Void) { done = d }; deinit { done() } }
func useBox(_ d: @escaping () -> Void) { let b = Box(Probe(d)); _ = b.value }
test("tidies up") { var gone = false; useBox { gone = true }; expect(gone, true) }`
    },
    {
      id: 'nw-once',
      title: 'Look it up once',
      instructions: `<p>This function searches the dictionary for each value. Without <code>MutableRef</code>, a local variable does the job: search once, add up, write back once.</p>`,
      starter: sw`
func count(_ values: [Int], into totals: inout [String: Int], for key: String) {
    for value in values {
        totals[key, default: 0] += value
    }
}`,
      hint: 'var sum = totals[key, default: 0]',
      solution: sw`
func count(_ values: [Int], into totals: inout [String: Int], for key: String) {
    var sum = totals[key, default: 0]
    for value in values {
        sum += value
    }
    totals[key] = sum
}`,
      tests: sw`
test("the sums") { var t = ["a": 1]; count([2, 3], into: &t, for: "a"); count([4], into: &t, for: "b"); expect(t, ["a": 6, "b": 4]) }
test("one search") { avoids(#"for[\s\S]*\{[\s\S]*totals\[[^\]]*\]\s*\+="#, "Do not touch the dictionary inside the loop.") }`
    }
  ],
  quiz: [
    { q: 'How does <code>UniqueBox</code> differ from a class?', options: ['It cannot be changed', 'It has exactly one owner and no reference counting', 'It lives on the stack', 'It is slower'], answer: 1, explain: 'It gives its memory back when the owner ends.' },
    { q: 'Why can an <code>Array</code> not hold noncopyable elements?', options: ['They are too large', 'An array copies its elements, for example when it is shared', 'They have no type', 'It can'], answer: 1, explain: '<code>UniqueArray</code> never copies them.' },
    { q: 'What does <code>MutableRef</code> save?', options: ['Memory on the disk', 'Searching for the same place again and again', 'Typing', 'Errors'], answer: 1, explain: 'One search, many changes.' },
    { q: 'How do you write code for old and new compilers?', options: ['With two projects', 'With <code>#if compiler(&gt;=6.4)</code>', 'With <code>try?</code>', 'Not at all'], answer: 1, explain: 'The part that does not fit is not even compiled.' }
  ],
  project: {
    id: 'nw-pool',
    title: 'Project: a rack for unique keys',
    instructions: `<p>Until you have <code>UniqueArray</code>, you can build a fixed rack yourself. Write a noncopyable struct <code>Rack</code> with four hooks for the noncopyable <code>Key</code>:</p>
      <ul><li><code>mutating hang(_ key: consuming Key) -&gt; Bool</code>: takes the first free hook; <code>false</code> if all are taken (the key is then lost)</li><li><code>mutating take(pier: Int) -&gt; Key?</code>: takes the key for this pier off its hook</li><li><code>count</code>: how many keys are hanging</li></ul>
      <p>Each key exists exactly once: it is on the rack or with somebody.</p>`,
    starter: sw`
struct Key: ~Copyable { let pier: Int }`,
    hint: 'Four properties of the type Key?, for example var a: Key?. A helper: static func grab(_ hook: inout Key?, _ pier: Int) -> Key? { if hook?.pier == pier { return hook.take() } … }. hook.take() empties an optional and gives you its content.',
    solution: sw`
struct Key: ~Copyable { let pier: Int }

struct Rack: ~Copyable {
    private var a: Key?, b: Key?, c: Key?, d: Key?
    init() { a = nil; b = nil; c = nil; d = nil }

    var count: Int {
        (a != nil ? 1 : 0) + (b != nil ? 1 : 0) + (c != nil ? 1 : 0) + (d != nil ? 1 : 0)
    }
    mutating func hang(_ key: consuming Key) -> Bool {
        if a == nil { a = consume key; return true }
        if b == nil { b = consume key; return true }
        if c == nil { c = consume key; return true }
        if d == nil { d = consume key; return true }
        return false
    }
    mutating func take(pier: Int) -> Key? {
        if a?.pier == pier { return a.take() }
        if b?.pier == pier { return b.take() }
        if c?.pier == pier { return c.take() }
        if d?.pier == pier { return d.take() }
        return nil
    }
}`,
    tests: sw`
test("hang and take") { var r = Rack(); let one = r.hang(Key(pier: 1)), two = r.hang(Key(pier: 2)); expect([one, two], [true, true]); expect(r.count, 2); func pier(_ k: borrowing Key?) -> Int { switch k { case .some(let key): key.pier; case .none: 0 } }; let k = r.take(pier: 1); let p = pier(k); expect(p, 1); expect(r.count, 1); let again = r.take(pier: 1); let isGone = again == nil; expect(isGone, "The key is no longer on the rack.") }
test("full") { var r = Rack(); for i in 1...4 { let ok = r.hang(Key(pier: i)); expect(ok, true) }; let fifth = r.hang(Key(pier: 5)); expect(fifth, false); _ = r.take(pier: 3); let ok = r.hang(Key(pier: 6)); expect(ok, true); expect(r.count, 4) }`
  }
});
