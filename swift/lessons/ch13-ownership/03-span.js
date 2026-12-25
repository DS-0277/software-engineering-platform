window.LESSONS.push({
  id: 'span',
  title: 'Span and InlineArray',
  summary: 'A safe window into memory, and an array without a yard.',
  sections: [
    {
      heading: 'InlineArray: a fixed number, right here',
      html: `
        <p>A normal array keeps its elements in the heap. <code>InlineArray</code> (Swift 6.2) has a <b>fixed</b> number that belongs to the type, and the elements lie directly in the value. No heap, no counting. The short way to write it is <code>[4 of Int]</code>.</p>
        <p>It has no <code>append</code>, and it is copied as a whole. Use it for small, fixed things: a colour, a matrix, a buffer on a chip.</p>`,
      examples: [
        { code: sw`
var lanes: InlineArray<4, Int> = [3, 0, 7, 2]
lanes[1] = 5
var sum = 0
for i in lanes.indices { sum += lanes[i] }
print(lanes.count, sum, MemoryLayout<[4 of Int]>.size)

let zeros: [8 of UInt8] = .init(repeating: 0)
print(zeros.count)` },
        { caption: 'The number is part of the type:', expectError: true, code: sw`
let lanes: [4 of Int] = [3, 0, 7]
print(lanes[0])` }
      ]
    },
    {
      heading: 'Span: a window that is checked',
      html: `
        <p>A <code>Span</code> looks at elements that lie in a row, without copying them. It is as fast as an unsafe pointer, but it knows its length, and the compiler makes sure that it does <b>not live longer</b> than what it looks at.</p>
        <p>One function for arrays, inline arrays and other storage. No generic code is needed.</p>`,
      examples: [
        { code: sw`
func total(_ depths: Span<Int>) -> Int {
    var sum = 0
    for i in depths.indices { sum += depths[i] }
    return sum
}
let list = [3, 7, 12]
let fixed: [2 of Int] = [10, 20]
print(total(list.span), total(fixed.span))` }
      ]
    },
    {
      heading: 'It cannot escape',
      html: `
        <p>A span is <code>~Escapable</code>. You cannot store it in a property or return it just like that. Otherwise it could look at memory that no longer exists.</p>`,
      examples: [
        { expectError: true, code: sw`
func window() -> Span<Int> {
    let list = [3, 7, 12]
    return list.span
}
print(window().count)` }
      ]
    },
    {
      heading: 'Changing through a window',
      html: `
        <p><code>MutableSpan</code> may also write. While it exists, nobody else can touch the array.</p>`,
      examples: [
        { code: sw`
var depths = [3, 7, 12]
func deepen(_ list: inout [Int]) {
    var window = list.mutableSpan
    for i in window.indices { window[i] += 1 }
}
deepen(&depths)
print(depths)` }
      ]
    },
    {
      heading: 'When do I need this?',
      html: `
        <p>In code that handles many bytes: pictures, sound, files, networks. In an ordinary app, an <code>Array</code> is right. But when you meet <code>withUnsafeBufferPointer</code> in old code, think of <code>Span</code>.</p>`
    }
  ],
  exercises: [
    {
      id: 'sp-max',
      title: 'Through the window',
      instructions: `<p>Write <code>deepest(_ depths: Span&lt;Int&gt;) -&gt; Int</code>, 0 for an empty span. Do not make an array of it.</p>`,
      starter: sw`
`,
      hint: 'for i in depths.indices { … }',
      solution: sw`
func deepest(_ depths: Span<Int>) -> Int {
    var best = 0
    for i in depths.indices where depths[i] > best { best = depths[i] }
    return best
}`,
      tests: sw`
test("arrays") { let a = [3, 12, 7]; expect(deepest(a.span), 12); let e: [Int] = []; expect(deepest(e.span), 0) }
test("an inline array") { let f: [3 of Int] = [1, 9, 2]; expect(deepest(f.span), 9) }`
    },
    {
      id: 'sp-inline',
      title: 'Three colours',
      instructions: `<p>A colour is red, green and blue. Change <code>parts</code> to a fixed array of three <code>UInt8</code>, and complete <code>inverted</code>.</p>`,
      starter: sw`
struct Colour {
    var parts: [UInt8]
    func inverted() -> Colour {
        self
    }
}`,
      hint: 'var parts: [3 of UInt8]. In inverted: var copy = self; for i in 0..<3 { copy.parts[i] = 255 - parts[i] }',
      solution: sw`
struct Colour {
    var parts: [3 of UInt8]
    func inverted() -> Colour {
        var copy = self
        for i in 0..<3 { copy.parts[i] = 255 - parts[i] }
        return copy
    }
}`,
      tests: sw`
test("inverted") { let c = Colour(parts: [0, 100, 255]).inverted(); expect([c.parts[0], c.parts[1], c.parts[2]], [255, 155, 0]) }
test("three bytes") { expect(MemoryLayout<Colour>.size, 3, "The three numbers should lie directly in the struct.") }`
    }
  ],
  quiz: [
    { q: 'What is special about <code>InlineArray</code>?', options: ['It can grow forever', 'Its length belongs to the type, and it lies directly in the value', 'It is a class', 'It is always sorted'], answer: 1, explain: 'No heap and no counting.' },
    { q: 'What is a <code>Span</code>?', options: ['A copy of an array', 'A checked window onto elements that lie in a row', 'A pointer without rules', 'A range'], answer: 1, explain: 'It knows its length, and it cannot outlive its source.' },
    { q: 'Why can you not return a span of a local array?', options: ['Because it is too long', 'The array would be gone, and the window would look at nothing', 'Because it is private', 'You can'], answer: 1, explain: 'The compiler prevents what used to be a dangerous bug.' },
    { q: 'What does <code>Span</code> replace in many places?', options: ['<code>Array</code>', '<code>UnsafeBufferPointer</code>', '<code>String</code>', '<code>Dictionary</code>'], answer: 1, explain: 'As fast, but safe.' }
  ],
  project: {
    id: 'sp-frame',
    title: 'Project: read a message from bytes',
    instructions: `<p>A message on the radio has the form: one byte for the kind, one byte for the length, then the text, and at the end one check byte (all bytes before it added up, <code>% 256</code>). Write with a <code>Span&lt;UInt8&gt;</code> and without making an array of the whole message:</p>
      <ul><li><code>checksum(_ bytes: Span&lt;UInt8&gt;, upTo n: Int) -&gt; UInt8</code></li><li><code>read(_ bytes: Span&lt;UInt8&gt;) throws(FrameError) -&gt; (kind: UInt8, text: String)</code>: throws <code>tooShort</code> when bytes are missing, and <code>damaged</code> when the check byte is wrong. Extra bytes at the end are ignored.</li><li><code>build(kind: UInt8, _ text: String) -&gt; [UInt8]</code>: the other direction</li></ul>`,
    starter: sw`
enum FrameError: Error { case tooShort, damaged }`,
    hint: 'Add with &+, which wraps around by itself. For the text, collect the bytes from 2 to 2 + length and use String(decoding: part, as: UTF8.self).',
    solution: sw`
enum FrameError: Error { case tooShort, damaged }

func checksum(_ bytes: Span<UInt8>, upTo n: Int) -> UInt8 {
    var sum: UInt8 = 0
    for i in 0..<n { sum &+= bytes[i] }
    return sum
}
func read(_ bytes: Span<UInt8>) throws(FrameError) -> (kind: UInt8, text: String) {
    guard bytes.count >= 3 else { throw .tooShort }
    let end = 2 + Int(bytes[1])
    guard bytes.count > end else { throw .tooShort }
    guard checksum(bytes, upTo: end) == bytes[end] else { throw .damaged }
    var part: [UInt8] = []
    for i in 2..<end { part.append(bytes[i]) }
    return (bytes[0], String(decoding: part, as: UTF8.self))
}
func build(kind: UInt8, _ text: String) -> [UInt8] {
    let body = Array(text.utf8)
    var all = [kind, UInt8(body.count)] + body
    all.append(checksum(all.span, upTo: all.count))
    return all
}`,
    tests: sw`
func outcome(_ b: [UInt8]) -> String { do { let r = try read(b.span); return "\(r.kind) \(r.text)" } catch { return "\(error)" } }
test("build") { expect(build(kind: 1, "Hi"), [1, 2, 72, 105, 180]) }
test("there and back") { expect(outcome(build(kind: 7, "Blåfjell")), "7 Blåfjell"); expect(outcome(build(kind: 3, "")), "3 "); expect(outcome(build(kind: 1, "Hi") + [9, 9]), "1 Hi") }
test("broken ones") { expect(outcome([1]), "tooShort"); expect(outcome([1, 5, 72, 105]), "tooShort"); expect(outcome([1, 2, 72, 105, 181]), "damaged") }`
  }
});
