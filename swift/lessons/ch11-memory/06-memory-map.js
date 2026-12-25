window.LESSONS.push({
  id: 'memory-map',
  title: 'Where Values Live',
  summary: 'Stack, heap, sizes, and the pointers you hardly ever need.',
  sections: [
    {
      heading: 'Two places',
      html: `
        <p>The <b>stack</b> is like a pile of trays: each call puts one on top and takes it away at the end. That costs almost nothing. The <b>heap</b> is a big yard, where any size fits and things stay as long as they are needed. Finding a place there and tidying up take time.</p>
        <p>Local numbers, structs and enums usually live on the stack. Objects of classes live in the heap. So do the <b>contents</b> of arrays, dictionaries and longer texts: a small struct on the stack points to them.</p>
        <p>(Here a reference has 4 bytes. On a Mac or iPhone it has 8.)</p>`,
      examples: [
        { code: sw`
struct Position { var x: Int32 = 0; var y: Int32 = 0 }
final class Boat { var x: Int32 = 0 }

print("Position:", MemoryLayout<Position>.size)
print("a reference to a Boat:", MemoryLayout<Boat>.size)
print("[Int] itself:", MemoryLayout<[Int]>.size, "with 5 or 5000 elements")` }
      ]
    },
    {
      heading: 'Order and gaps',
      html: `
        <p>Every type wants to start at a certain step (its <b>alignment</b>). That leaves gaps. If you put large properties first, a struct can get smaller. You need to know this only if you have millions of them.</p>
        <p><code>size</code> is what it needs, <code>stride</code> is the distance from one to the next in an array. An optional <code>Bool</code> costs nothing extra, because a free pattern is used for <code>nil</code>.</p>`,
      examples: [
        { code: sw`
struct Loose { var a: Bool = true; var b: Int64 = 0; var c: Bool = true }
struct Tight { var b: Int64 = 0; var a: Bool = true; var c: Bool = true }
print(MemoryLayout<Loose>.size, MemoryLayout<Loose>.stride)
print(MemoryLayout<Tight>.size, MemoryLayout<Tight>.stride)
print(MemoryLayout<Int64?>.size, MemoryLayout<Bool?>.size)` }
      ]
    },
    {
      heading: 'Unsafe pointers',
      html: `
        <p>Everything until now is safe: Swift knows how long each thing lives. For work with C or very fast code, there are pointers. The word <code>Unsafe</code> in their names is a warning: here <b>you</b> are responsible.</p>`,
      examples: [
        { code: sw`
let depths = [3, 7, 12]
let sum = depths.withUnsafeBufferPointer { buffer in
    var sum = 0
    for i in 0..<buffer.count { sum += buffer[i] }
    return sum                 // give back the result, never the pointer
}
print(sum)

let place = UnsafeMutablePointer<Int>.allocate(capacity: 2)
place.initialize(repeating: 0, count: 2)
place[1] = 9
print(place[0], place[1])
place.deinitialize(count: 2)
place.deallocate()              // nobody does this for you` }
      ]
    },
    {
      heading: 'Four rules, if it has to be',
      html: `
        <ol><li>The pointer is valid <b>only inside</b> the <code>with…</code> closure. Never store it or return it.</li><li>Everything you <code>allocate</code>, you also <code>deallocate</code>, exactly once.</li><li>Never read a place that has not been initialised.</li><li>Stay inside the bounds. Nobody checks them.</li></ol>
        <p>Since Swift 6.2 there is a better way for most cases: <code>Span</code> (Chapter 13). It is as fast, and the compiler checks it. With the setting *strict memory safety*, the compiler marks every unsafe place, and you have to write <code>unsafe</code> in front of it.</p>`,
      examples: [
        { code: sw`
let bytes = Array("Hei".utf8)
let hex = bytes.map { String($0, radix: 16) }.joined(separator: " ")
print(hex)
print(String(decoding: bytes, as: UTF8.self))     // no pointer needed` }
      ]
    }
  ],
  exercises: [
    {
      id: 'mm-size',
      title: 'Smaller, please',
      instructions: `<p>Change only the <b>order</b> of the properties, so that the stride of <code>Reading</code> becomes 16 instead of 24.</p>`,
      starter: sw`
struct Reading {
    var isValid = true
    var value = 0.0
    var isNight = false
}
print(MemoryLayout<Reading>.stride)`,
      hint: 'The largest one first.',
      solution: sw`
struct Reading {
    var value = 0.0
    var isValid = true
    var isNight = false
}
print(MemoryLayout<Reading>.stride)`,
      tests: sw`
test("16 bytes") { expect(MemoryLayout<Reading>.stride, 16) }
test("all three are there") { let r = Reading(); expect(r.isValid, true); expect(r.isNight, false); expect(r.value, 0) }`
    },
    {
      id: 'mm-pointer',
      title: 'Return the value',
      instructions: `<p>This function returns the pointer, and that is a serious mistake. Let it return the largest <b>value</b> (0 for an empty array).</p>`,
      starter: sw`
func largest(_ list: [Int]) -> Int {
    let pointer = list.withUnsafeBufferPointer { $0.baseAddress }
    return pointer?.pointee ?? 0
}`,
      hint: 'Do the whole work inside the closure: list.withUnsafeBufferPointer { $0.max() ?? 0 }',
      solution: sw`
func largest(_ list: [Int]) -> Int {
    list.withUnsafeBufferPointer { $0.max() ?? 0 }
}`,
      tests: sw`
test("values") { expect(largest([3, 12, 7]), 12); expect(largest([]), 0) }
test("no pointer leaves") { avoids("baseAddress", "Do not take the address out of the closure.") }`
    }
  ],
  quiz: [
    { q: 'Where do the elements of an array live?', options: ['On the stack', 'In the heap, the array itself only points to them', 'On the disk', 'In the class'], answer: 1, explain: 'That is why <code>[Int]</code> is always the same small size.' },
    { q: 'What does <code>stride</code> say?', options: ['The speed', 'The distance between two neighbours in an array', 'The number of properties', 'The age'], answer: 1, explain: 'It contains the gaps for the alignment.' },
    { q: 'How long is the pointer in <code>withUnsafeBufferPointer { p in … }</code> valid?', options: ['Forever', 'Only inside the closure', 'Until the end of the program', 'Until you change it'], answer: 1, explain: 'Never store it, never return it.' },
    { q: 'What is usually better than an unsafe pointer today?', options: ['<code>Span</code>', '<code>Any</code>', 'A global variable', '<code>weak</code>'], answer: 0, explain: 'As fast, and checked by the compiler.' }
  ],
  project: {
    id: 'mm-buffer',
    title: 'Project: a safe box around unsafe memory',
    instructions: `<p>Write a class <code>Buffer</code> for a fixed number of <code>Int</code> values that hides everything unsafe:</p>
      <ul><li><code>init(count: Int)</code>: gets its own memory, all zeros</li><li><code>deinit</code>: gives it back</li><li>a subscript for reading and writing, with a <code>precondition</code> for the bounds</li><li><code>sum</code></li><li><code>copy() -&gt; Buffer</code>: independent memory with the same content</li></ul>`,
    starter: sw`
final class Buffer {
}`,
    hint: 'private let storage: UnsafeMutablePointer<Int>; init: allocate and initialize(repeating: 0, count: count)',
    solution: sw`
final class Buffer {
    let count: Int
    private let storage: UnsafeMutablePointer<Int>

    init(count: Int) {
        self.count = count
        storage = .allocate(capacity: count)
        storage.initialize(repeating: 0, count: count)
    }
    deinit {
        storage.deinitialize(count: count)
        storage.deallocate()
    }
    subscript(i: Int) -> Int {
        get {
            precondition(i >= 0 && i < count, "no place \(i)")
            return storage[i]
        }
        set {
            precondition(i >= 0 && i < count, "no place \(i)")
            storage[i] = newValue
        }
    }
    var sum: Int {
        var total = 0
        for i in 0..<count { total += storage[i] }
        return total
    }
    func copy() -> Buffer {
        let new = Buffer(count: count)
        for i in 0..<count { new[i] = self[i] }
        return new
    }
}`,
    tests: sw`
test("read and write") { let b = Buffer(count: 3); expect(b.sum, 0); b[0] = 4; b[2] = 6; expect(b.sum, 10); expect(b[1], 0) }
test("a real copy") { let a = Buffer(count: 2); a[0] = 1; let b = a.copy(); b[0] = 9; expect(a[0], 1); expect(b[0], 9) }
test("cleaned up") { uses("deallocate", "Give the memory back in deinit."); uses("precondition", "Check the bounds.") }`
  }
});
