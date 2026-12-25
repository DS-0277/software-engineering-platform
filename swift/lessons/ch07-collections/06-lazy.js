window.LESSONS.push({
  id: 'lazy-collections',
  title: 'Lazy Collections',
  summary: 'Do the work only for what is really taken.',
  sections: [
    {
      heading: 'Eager: every station finishes first',
      html: `
        <p>A normal chain handles the <b>whole</b> list at each station before the next one starts. If you only want the first result, that is a lot of wasted work.</p>`,
      examples: [
        { code: sw`
let crates = [3, 8, 5, 9, 2]
let first = crates
    .map { n -> Int in print("map \(n)"); return n * 10 }
    .first { $0 > 50 }
print("found", first ?? 0)` }
      ]
    },
    {
      heading: 'Lazy: piece by piece',
      html: `
        <p>With <code>.lazy</code> in front, each piece travels through the whole line before the next one starts. And when the end has enough, everything stops.</p>`,
      examples: [
        { code: sw`
let crates = [3, 8, 5, 9, 2]
let first = crates.lazy
    .map { n -> Int in print("map \(n)"); return n * 10 }
    .first { $0 > 50 }
print("found", first ?? 0)` }
      ]
    },
    {
      heading: 'Endless, no problem',
      html: `
        <p>A lazy chain can start with something endless, as long as something at the end stops it.</p>`,
      examples: [
        { code: sw`
let numbers = (1...).lazy.filter { $0 % 7 == 0 }.map { $0 * $0 }
print(Array(numbers.prefix(4)))` }
      ]
    },
    {
      heading: 'The price',
      html: `
        <p>A lazy chain remembers the <b>recipe</b>, not the result. If you walk through it twice, it works twice.</p>`,
      examples: [
        { code: sw`
var runs = 0
let doubled = [1, 2, 3].lazy.map { n -> Int in runs += 1; return n * 2 }
print(runs)
print(doubled.reduce(0, +), runs)
print(doubled.reduce(0, +), runs)
let done = Array(doubled)        // now it is a real array
print(done, runs)` }
      ]
    },
    {
      heading: 'When is it worth it?',
      html: `
        <ul><li>You take only the first few results.</li><li>The list is very long, and the arrays in between would be large.</li><li><b>Not</b> for short lists, and not when you need the result several times.</li></ul>`,
      tip: '<code>.lazy</code> helps only if something at the end stops early or builds no array. <code>Array(list.lazy.map { … })</code> wins nothing over <code>list.map { … }</code>.'
    }
  ],
  exercises: [
    {
      id: 'la-first',
      title: 'Stop as early as possible',
      instructions: `<p><code>firstDeep</code> works, but checks all depths. Make it stop at the first hit. Only one word is missing.</p>`,
      starter: sw`
var checks = 0
let isDeep = { (n: Int) -> Bool in checks += 1; return n > 10 }

let depths = [3, 12, 5, 40, 7]
let firstDeep = depths.filter(isDeep).first
print(firstDeep ?? 0, checks)`,
      hint: 'depths.lazy.filter(…)',
      solution: sw`
var checks = 0
let isDeep = { (n: Int) -> Bool in checks += 1; return n > 10 }

let depths = [3, 12, 5, 40, 7]
let firstDeep = depths.lazy.filter(isDeep).first
print(firstDeep ?? 0, checks)`,
      tests: sw`
test("found") { expect(firstDeep, 12) }
test("only two checks") { expect(output, "12 2") }`
    },
    {
      id: 'la-endless',
      title: 'The first five',
      instructions: `<p><code>squaresOver(100)</code> gives the first five square numbers above the limit, without knowing where to stop beforehand.</p>`,
      starter: sw`
func squaresOver(_ limit: Int) -> [Int] {
    return []
}`,
      hint: 'Array((1...).lazy.map { $0 * $0 }.filter { $0 > limit }.prefix(5))',
      solution: sw`
func squaresOver(_ limit: Int) -> [Int] {
    Array((1...).lazy.map { $0 * $0 }.filter { $0 > limit }.prefix(5))
}`,
      tests: sw`
test("over 100") { expect(squaresOver(100), [121, 144, 169, 196, 225]) }
test("over 0") { expect(squaresOver(0), [1, 4, 9, 16, 25]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>.lazy</code> change?', options: ['The order of the results', 'When the work is done: only when a result is taken', 'The type of the elements', 'Nothing'], answer: 1, explain: 'Each element runs through the whole chain before the next one.' },
    { q: 'You go through a lazy chain three times. How often do the closures run?', options: ['Once', 'Three times for each element', 'Never', 'It crashes'], answer: 1, explain: 'It stores the recipe, not the results. <code>Array(...)</code> keeps them.' },
    { q: '<code>(1...).filter { $0 &gt; 5 }</code> without <code>lazy</code>. What happens?', options: ['You get 6, 7, 8 …', 'It never ends, or runs until it crashes', 'An empty array', 'It does not compile'], answer: 1, explain: 'The eager version wants to look at all numbers first.' },
    { q: 'When is <code>.lazy</code> most useful?', options: ['For three elements', 'When you need only the first few results of a long list', 'When you use the result ten times', 'When sorting'], answer: 1, explain: 'It does no work for what nobody takes.' }
  ],
  project: {
    id: 'la-search',
    title: 'Project: search in a long log',
    instructions: `<p>A log has many lines such as <code>08:15 Heron arrived</code>. Parsing a line is expensive. Write <code>firstDelay(_ lines: [String], parse: (String) -&gt; Entry?) -&gt; Entry?</code>, which gives the first entry with a delay of more than 10 minutes and calls <code>parse</code> <b>no more often than needed</b>. Then <code>parseLine</code>: <code>Heron 25</code> becomes an <code>Entry</code>, everything else <code>nil</code>.</p>`,
    starter: sw`
struct Entry { let boat: String; let delay: Int }

func parseLine(_ line: String) -> Entry? {
    return nil
}
func firstDelay(_ lines: [String], parse: (String) -> Entry?) -> Entry? {
    return nil
}`,
    hint: 'A lazy chain would keep the closure, and it does not escape here. withoutActuallyEscaping would help, but a simple loop with return is lazy too: for line in lines { if let e = parse(line), e.delay > 10 { return e } }',
    solution: sw`
struct Entry { let boat: String; let delay: Int }

func parseLine(_ line: String) -> Entry? {
    let parts = line.split(separator: " ")
    guard parts.count == 2, let delay = Int(parts[1]) else { return nil }
    return Entry(boat: String(parts[0]), delay: delay)
}
func firstDelay(_ lines: [String], parse: (String) -> Entry?) -> Entry? {
    for line in lines {
        if let entry = parse(line), entry.delay > 10 { return entry }
    }
    return nil
}`,
    tests: sw`
test("parse") { expect(parseLine("Heron 25")?.delay, 25); expect(parseLine("Heron") == nil, "There is no number."); expect(parseLine("Heron late") == nil, "late is not a number.") }
test("the first delay") {
    var calls = 0
    let e = firstDelay(["Tern 3", "???", "Heron 25", "Kong 99", "Osprey 40"]) { calls += 1; return parseLine($0) }
    expect(e?.boat, "Heron"); expect(calls, 3)
}
test("no delay") { expect(firstDelay(["Tern 3"], parse: parseLine) == nil, "3 minutes are no delay.") }`
  }
});
