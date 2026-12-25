window.LESSONS.push({
  id: 'arrays',
  title: 'Arrays and Slices',
  summary: 'A list with an order, and windows into it.',
  sections: [
    {
      heading: 'Making, reading, changing',
      html: `
        <p>An array holds values of <b>one</b> type in a fixed order. The first one has the number 0.</p>`,
      examples: [
        { code: sw`
var piers = ["North", "South"]
piers.append("West")
piers += ["East", "Old"]
piers.insert("New", at: 0)
print(piers.count, piers[0], piers.last ?? "-")

piers[1] = "Main"
piers.remove(at: 2)
piers.removeAll { $0 == "Old" }
print(piers)
print(Array(repeating: 0, count: 4), [Int]().isEmpty)` }
      ]
    },
    {
      heading: 'A number that is not there',
      html: `
        <p><code>piers[9]</code> stops the program. <code>first</code> and <code>last</code> give an optional, and <code>indices</code> tells you which numbers exist.</p>`,
      examples: [
        { expectError: true, code: sw`
let piers = ["North", "South"]
print(piers.indices)
print(piers.indices.contains(9))
print(piers[9])` }
      ]
    },
    {
      heading: 'Several at once',
      html: `
        <p>A range gives a part of the array. You can also replace a part, and the new part may be longer or shorter.</p>`,
      examples: [
        { code: sw`
var depths = [3, 7, 12, 9, 4]
print(depths[1...3], depths.prefix(2), depths.suffix(2))
depths[1...2] = [70]
print(depths)
depths.swapAt(0, 1)
print(depths, depths.contains(9), depths.firstIndex(of: 9) ?? -1)` }
      ]
    },
    {
      heading: 'A slice is a window',
      html: `
        <p><code>depths[1...3]</code> does not copy. It is an <code>ArraySlice</code> that looks into the old array, and <b>keeps the old numbers</b>. A slice therefore often does not start at 0.</p>`,
      examples: [
        { code: sw`
let depths = [3, 7, 12, 9, 4]
let middle = depths[1...3]
print(middle.startIndex, middle[1], middle.first ?? 0)

let own = Array(middle)          // a new array, counted from 0
print(own[0])` },
        { caption: 'The classic mistake:', expectError: true, code: sw`
let depths = [3, 7, 12, 9, 4]
let end = depths.suffix(2)
print(end[0])` }
      ]
    },
    {
      heading: 'Arrays are values',
      html: `
        <p>Like every struct, an array is copied when you assign it. The next lessons show why that is not slow.</p>`,
      examples: [
        { code: sw`
let old = [1, 2, 3]
var new = old
new.append(4)
print(old, new)
print(old == [1, 2, 3], old == new)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ar-middle',
      title: 'Without the ends',
      instructions: `<p><code>middle</code> gives the array without its first and last element. For fewer than three elements it is empty. The result is an <code>[Int]</code>, not a slice.</p>`,
      starter: sw`
func middle(_ list: [Int]) -> [Int] {
    return list
}
print(middle([1, 2, 3, 4]))`,
      hint: 'Array(list.dropFirst().dropLast()) never crashes.',
      solution: sw`
func middle(_ list: [Int]) -> [Int] {
    return Array(list.dropFirst().dropLast())
}
print(middle([1, 2, 3, 4]))`,
      tests: sw`
test("four") { expect(middle([1, 2, 3, 4]), [2, 3]) }
test("short ones") { expect(middle([1, 2]), []); expect(middle([1]), []); expect(middle([]), []) }`
    },
    {
      id: 'ar-safe',
      title: 'Ask before you read',
      instructions: `<p>Write an extension: <code>list[safe: 9]</code> gives <code>nil</code> when the number does not exist.</p>`,
      starter: sw`
extension Array {
    subscript(safe index: Int) -> Element? {
        return self[index]
    }
}`,
      hint: 'indices.contains(index) ? self[index] : nil',
      solution: sw`
extension Array {
    subscript(safe index: Int) -> Element? {
        indices.contains(index) ? self[index] : nil
    }
}`,
      tests: sw`
test("inside") { expect(["a", "b"][safe: 1], "b") }
test("outside") { expect(["a", "b"][safe: 2] == nil, "There is no number 2."); expect(["a"][safe: -1] == nil, "There is no number -1.") }`
    }
  ],
  quiz: [
    { q: '<code>let s = [3, 7, 12, 9][2...]</code>. What is <code>s[2]</code>?', options: ['An error', '<code>12</code>', '<code>9</code>', '<code>3</code>'], answer: 1, explain: 'A slice keeps the numbers of the old array.' },
    { q: 'What does <code>list.first</code> give for an empty array?', options: ['A crash', '0', '<code>nil</code>', 'An empty array'], answer: 2, explain: '<code>list[0]</code> would crash.' },
    { q: 'How do you make an independent array out of a slice?', options: ['<code>Array(slice)</code>', '<code>slice.copy()</code>', '<code>slice[0...]</code>', '<code>slice as Array</code>'], answer: 0, explain: 'It also lets go of the big old array.' },
    { q: '<code>var b = a; b.append(4)</code>. What about <code>a</code>?', options: ['It also has a 4', 'It stays the same', 'It is empty', 'An error'], answer: 1, explain: 'Arrays are values.' }
  ],
  project: {
    id: 'ar-queue',
    title: 'Project: the ferry lanes',
    instructions: `<p>Cars wait in lanes. Write three functions:</p>
      <ul><li><code>lanes(_ cars: [String], size: Int) -&gt; [[String]]</code>: the list in pieces of <code>size</code>; the last piece may be shorter</li><li><code>rotate(_ cars: [String], by n: Int) -&gt; [String]</code>: the first <code>n</code> cars go to the end; <code>n</code> may be larger than the number of cars</li><li><code>zigzag(_ a: [String], _ b: [String]) -&gt; [String]</code>: one from a, one from b, and at the end what is left of the longer lane</li></ul>`,
    starter: sw`
func lanes(_ cars: [String], size: Int) -> [[String]] {
    return []
}
func rotate(_ cars: [String], by n: Int) -> [String] {
    return cars
}
func zigzag(_ a: [String], _ b: [String]) -> [String] {
    return []
}`,
    hint: 'stride(from: 0, to: cars.count, by: size) and min(start + size, cars.count). For rotate: n % cars.count, but not with an empty list. zigzag: go through 0..<max(a.count, b.count).',
    solution: sw`
func lanes(_ cars: [String], size: Int) -> [[String]] {
    stride(from: 0, to: cars.count, by: size).map { start in
        Array(cars[start..<min(start + size, cars.count)])
    }
}
func rotate(_ cars: [String], by n: Int) -> [String] {
    guard !cars.isEmpty else { return [] }
    let shift = n % cars.count
    return Array(cars[shift...] + cars[..<shift])
}
func zigzag(_ a: [String], _ b: [String]) -> [String] {
    var result: [String] = []
    for i in 0..<max(a.count, b.count) {
        if i < a.count { result.append(a[i]) }
        if i < b.count { result.append(b[i]) }
    }
    return result
}`,
    tests: sw`
test("lanes") { expect(lanes(["a", "b", "c", "d", "e"], size: 2), [["a", "b"], ["c", "d"], ["e"]]); expect(lanes([], size: 3), []) }
test("rotate") { expect(rotate(["a", "b", "c"], by: 1), ["b", "c", "a"]); expect(rotate(["a", "b", "c"], by: 5), ["c", "a", "b"]); expect(rotate([], by: 2), []) }
test("zigzag") { expect(zigzag(["a", "b", "c"], ["1"]), ["a", "1", "b", "c"]); expect(zigzag([], []), []) }`
  }
});
