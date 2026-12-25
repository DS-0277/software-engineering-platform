window.LESSONS.push({
  id: 'other-languages',
  title: 'Working with Other Languages',
  summary: 'C without glue, C++ and Objective-C next to Swift, and Java from the other side.',
  sections: [
    {
      heading: 'C: simply import it',
      html: `
        <p>The Swift compiler reads C headers itself. A folder with C files is a target like any other, and its functions look like Swift functions. This page has a small C library on board, too.</p>`,
      examples: [
        { code: sw`
import WASILibc

print(abs(-4), sqrt(2.0) > 1.41)
let length = strlen("Heron")              // Swift passes a C text along
print(length)

var numbers: [Int32] = [30, 4, 12]
qsort(&numbers, numbers.count, MemoryLayout<Int32>.size) { a, b in
    let x = a!.load(as: Int32.self), y = b!.load(as: Int32.self)
    return x < y ? -1 : (x > y ? 1 : 0)
}
print(numbers)` }
      ]
    },
    {
      heading: 'Names and types',
      html: `
        <ul><li><code>int</code> becomes <code>Int32</code> (as <code>CInt</code>), <code>double</code> becomes <code>Double</code>, <code>char *</code> becomes <code>UnsafeMutablePointer&lt;CChar&gt;</code>.</li><li>A C <code>struct</code> becomes a Swift struct with all fields.</li><li>A C function that may give <code>NULL</code> returns an optional.</li><li>What you got with <code>malloc</code>, you give back with <code>free</code>. ARC does not know anything about it.</li></ul>`,
      examples: [
        { code: sw`
import WASILibc

func copyOf(_ text: String) -> String? {
    guard let pointer = strdup(text) else { return nil }    // C asks for memory
    defer { free(pointer) }                                 // and we give it back
    pointer.pointee = 72                                    // the letter H
    return String(cString: pointer)
}
print(copyOf("heron") ?? "nothing")` }
      ]
    },
    {
      heading: 'From C to Swift',
      html: `
        <p>The other way round, <code>@c</code> (Swift 6.3) makes a function visible for C. The compiler can also write the matching header.</p>`,
      examples: [
        { caption: 'Swift', noRun: true, code: sw`
@c(harbour_price)
public func price(age: CInt) -> CInt { age < 16 ? 30 : 60 }` },
        { caption: 'C sees', noRun: true, lang: 'text', code: sw`
int harbour_price(int age);` }
      ]
    },
    {
      heading: 'C++ and Objective-C',
      html: `
        <p><b>C++</b>: switch it on for the target, and then classes, methods and many templates can be used directly. <code>std::string</code> and <code>std::vector</code> work.</p>
        <p><b>Objective-C</b> is the older language of Apple's systems. Inside an app, both can live side by side: a *bridging header* shows Objective-C to Swift. <code>@objc</code> shows Swift to Objective-C, but only for classes that inherit from <code>NSObject</code>.</p>
        <p>Structs, enums with values and generics cannot be seen from Objective-C.</p>`,
      examples: [
        { caption: 'Package.swift', noRun: true, code: sw`
.target(name: "Engine", swiftSettings: [.interoperabilityMode(.Cxx)])` },
        { caption: 'For Objective-C', noRun: true, code: sw`
@objc class Harbour: NSObject {
    @objc func open() {}
}` }
      ]
    },
    {
      heading: 'Java and Kotlin',
      html: `
        <p>The project <b>swift-java</b> creates the code in between. It lets Java and Kotlin call Swift (for Android, for example) and Swift call Java. It is still young: look at its version before you build on it.</p>`,
      tip: 'Write <b>one</b> thin layer in Swift around foreign code: with proper names, optionals and errors. The rest of your program should not see any pointers.'
    }
  ],
  exercises: [
    {
      id: 'ol-wrap',
      title: 'A neat cover',
      instructions: `<p>Write <code>swiftLength(_ text: String) -&gt; Int</code> that uses C's <code>strlen</code>, and <code>random(upTo:)</code> that uses C's <code>rand()</code> and always gives 1 to n.</p>`,
      starter: sw`
import WASILibc`,
      hint: 'Int(strlen(text)) and Int(rand()) % n + 1',
      solution: sw`
import WASILibc

func swiftLength(_ text: String) -> Int { Int(strlen(text)) }
func random(upTo n: Int) -> Int { Int(rand()) % n + 1 }`,
      tests: sw`
test("length in bytes") { expect(swiftLength("Heron"), 5); expect(swiftLength("Blå"), 4, "C counts bytes, and å has two.") }
test("dice") { for _ in 0..<50 { expect((1...6).contains(random(upTo: 6)), "It must be between 1 and 6.") } }
test("from C") { uses("strlen", "Use strlen."); uses(#"rand\("#, "Use rand.") }`
    },
    {
      id: 'ol-leak',
      title: 'Give it back',
      instructions: `<p><code>shout</code> asks C for memory and never gives it back. Repair it, for every way out of the function.</p>`,
      starter: sw`
import WASILibc

func shout(_ text: String) -> String? {
    guard let p = strdup(text) else { return nil }
    if strlen(p) == 0 { return nil }
    var i = 0
    while p[i] != 0 { p[i] = CChar(toupper(CInt(p[i]))); i += 1 }
    return String(cString: p)
}`,
      hint: 'defer directly after the guard',
      solution: sw`
import WASILibc

func shout(_ text: String) -> String? {
    guard let p = strdup(text) else { return nil }
    defer { free(p) }
    if strlen(p) == 0 { return nil }
    var i = 0
    while p[i] != 0 { p[i] = CChar(toupper(CInt(p[i]))); i += 1 }
    return String(cString: p)
}`,
      tests: sw`
test("it still works") { expect(shout("ahoy"), "AHOY"); expect(shout("") == nil, "An empty text gives nil.") }
test("given back") { uses(#"defer\s*\{\s*free\(p\)\s*\}"#, "Write defer { free(p) }.") }`
    }
  ],
  quiz: [
    { q: 'What do you have to do to call a C function from Swift?', options: ['Write a translation by hand', 'Import its module. The compiler reads the header', 'Rewrite it in Swift', 'Start another program'], answer: 1, explain: 'For your own C files, a target in the package is enough.' },
    { q: 'Who gives back memory from <code>malloc</code>?', options: ['ARC', 'You, with <code>free</code>', 'C, when the function ends', 'Nobody'], answer: 1, explain: '<code>defer</code> makes sure that it happens on every way out.' },
    { q: 'What can Objective-C <b>not</b> see?', options: ['Classes with <code>NSObject</code>', 'Swift structs and enums with associated values', 'Methods with <code>@objc</code>', '<code>String</code>'], answer: 1, explain: 'For the border, use classes.' },
    { q: 'What does a thin Swift layer around C bring?', options: ['Speed', 'Pointers and strange rules stay in one place', 'Fewer files', 'Nothing'], answer: 1, explain: 'Everybody else uses clean types.' }
  ],
  project: {
    id: 'ol-buffer',
    title: 'Project: a safe wrapper around C memory',
    instructions: `<p>Wrap memory from <code>malloc</code> in a noncopyable <code>struct ByteBuffer</code>:</p>
      <ul><li><code>init?(size: Int)</code>: <code>nil</code> for sizes below 1 or when <code>malloc</code> gives nothing. All bytes start at 0 (<code>memset</code>).</li><li><code>subscript(i: Int) -&gt; UInt8</code> for reading and writing, with a <code>precondition</code> for the borders</li><li><code>mutating func write(_ text: String, at i: Int) -&gt; Bool</code>: <code>false</code> if it does not fit, and then nothing is changed</li><li><code>text(from: Int) -&gt; String</code>: everything up to the next 0 byte (or the end)</li><li><code>deinit</code> gives the memory back. Outside, no pointer may be visible.</li></ul>`,
    starter: sw`
import WASILibc`,
    hint: 'malloc(size)?.assumingMemoryBound(to: UInt8.self) or .bindMemory(to: UInt8.self, capacity: size)',
    solution: sw`
import WASILibc

struct ByteBuffer: ~Copyable {
    private let bytes: UnsafeMutablePointer<UInt8>
    let size: Int

    init?(size: Int) {
        guard size > 0, let memory = malloc(size) else { return nil }
        memset(memory, 0, size)
        bytes = memory.bindMemory(to: UInt8.self, capacity: size)
        self.size = size
    }
    deinit { free(bytes) }

    subscript(i: Int) -> UInt8 {
        get {
            precondition(i >= 0 && i < size, "outside of the buffer")
            return bytes[i]
        }
        set {
            precondition(i >= 0 && i < size, "outside of the buffer")
            bytes[i] = newValue
        }
    }
    mutating func write(_ text: String, at i: Int) -> Bool {
        let all = Array(text.utf8)
        guard i >= 0, i + all.count <= size else { return false }
        for (n, byte) in all.enumerated() { bytes[i + n] = byte }
        return true
    }
    func text(from start: Int) -> String {
        var end = start
        while end < size && bytes[end] != 0 { end += 1 }
        return String(decoding: UnsafeBufferPointer(start: bytes + start, count: end - start), as: UTF8.self)
    }
}`,
    tests: sw`
test("write and read") { if var b = ByteBuffer(size: 8) { let ok = b.write("Heron", at: 1); expect(ok, true); let first = b[0], h = b[1]; expect([first, h], [0, 72]); let t = b.text(from: 1), later = b.text(from: 3); expect([t, later], ["Heron", "ron"]); b[7] = 9; let last = b[7]; expect(last, 9) } else { expect(false, "A buffer with 8 bytes should be possible.") } }
test("too long") { if var b = ByteBuffer(size: 4) { let ok = b.write("Heron", at: 0); expect(ok, false); let t = b.text(from: 0); expect(t, ""); let full = b.write("Bird", at: 0); expect(full, true); let all = b.text(from: 0); expect(all, "Bird") } }
test("size 0") { let b = ByteBuffer(size: 0); let isNothing = b == nil; expect(isNothing, "Size 0 gives nil.") }
test("clean") { uses(#"free\("#, "Give the memory back."); uses(#"private\s+(let|var)\s+\w+\s*:?\s*[^\n]*Pointer"#, "Keep the pointer private.") }`
  }
});
