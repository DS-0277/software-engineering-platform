window.LESSONS.push({
  id: 'map-filter-reduce',
  title: 'map, filter and reduce',
  summary: 'Say what you want from a list, instead of how to walk through it.',
  sections: [
    {
      heading: 'Three stations',
      html: `
        <p>Goods come in on the quay. One station <b>changes</b> each piece (<code>map</code>), one <b>lets only some</b> through (<code>filter</code>), one <b>puts everything together</b> (<code>reduce</code>). The old array is never changed.</p>`,
      examples: [
        { code: sw`
let weights = [40, 5, 120, 60]
print(weights.map { $0 * 2 })
print(weights.filter { $0 >= 50 })
print(weights.reduce(0) { sum, w in sum + w })
print(weights.reduce(0, +))` }
      ]
    },
    {
      heading: 'One after the other',
      html: `
        <p>Each station gives a new array, so they can be joined. Read it from top to bottom like a recipe.</p>`,
      examples: [
        { code: sw`
struct Crate { let port: String; let weight: Int }
let crates = [Crate(port: "Oslo", weight: 40), Crate(port: "Bergen", weight: 90),
              Crate(port: "Oslo", weight: 75)]

let total = crates
    .filter { $0.port == "Oslo" }
    .map { $0.weight }
    .reduce(0, +)
print(total)` }
      ]
    },
    {
      heading: 'reduce(into:) for collections',
      html: `
        <p>If you collect into an array or a dictionary, <code>reduce(into:)</code> is better. The closure changes one container, instead of making a new one at every step.</p>`,
      examples: [
        { code: sw`
let ports = ["Oslo", "Bergen", "Oslo", "Voss", "Oslo"]
let count = ports.reduce(into: [:]) { result, port in
    result[port, default: 0] += 1
}
print(count["Oslo"] ?? 0, count.count)` }
      ]
    },
    {
      heading: 'The rest of the family',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
let depths = [7, 3, 12, 3]
print(depths.contains { $0 > 10 }, depths.allSatisfy { $0 > 1 })
print(depths.first { $0 < 5 } ?? 0, depths.firstIndex(of: 12) ?? -1)
print(depths.min() ?? 0, depths.max() ?? 0, depths.count { $0 == 3 })

let decks = [["A1", "A2"], ["B1"]]
print(decks.flatMap { $0 })             // one list out of many
print(depths.prefix { $0 != 12 }, depths.dropFirst(2))
depths.forEach { print($0, terminator: ";") }
print()` }
      ]
    },
    {
      heading: 'Loop or chain?',
      html: `
        <p>Take the chain when you change, choose and collect. Take a <code>for</code> loop when you do something (print, save), when you want to stop in the middle, or when the chain needs a comment to be understood. <code>return</code> inside <code>forEach</code> does not leave the loop. It only ends that round.</p>`,
      tip: '<code>reduce(0) { $0 + $1 }</code> is <code>reduce(0, +)</code>. And <code>map { $0.name }</code> can be written as <code>map(\\.name)</code>, as you will see in the next lesson.'
    }
  ],
  exercises: [
    {
      id: 'tf-long',
      title: 'Long names',
      instructions: `<p><code>shout</code> gives all names with more than four letters, in capitals.</p>`,
      starter: sw`
func shout(_ names: [String]) -> [String] {
    var result: [String] = []
    for name in names {
        if name.count > 4 {
            result.append(name.uppercased())
        }
    }
    return result
}`,
      hint: 'names.filter { … }.map { … }',
      solution: sw`
func shout(_ names: [String]) -> [String] {
    names.filter { $0.count > 4 }.map { $0.uppercased() }
}`,
      tests: sw`
test("the names") { expect(shout(["Heron", "Tern", "Osprey"]), ["HERON", "OSPREY"]) }
test("no loop") { avoids(#"\bfor\b"#, "Use filter and map.") }`
    },
    {
      id: 'tf-sum',
      title: 'The price of a booking',
      instructions: `<p><code>total</code> adds up seats times price for every line. Use <code>reduce</code>, or <code>map</code> and <code>reduce</code>.</p>`,
      starter: sw`
struct Line { let seats: Int; let price: Int }
func total(_ lines: [Line]) -> Int {
    return 0
}`,
      hint: 'lines.reduce(0) { $0 + $1.seats * $1.price }',
      solution: sw`
struct Line { let seats: Int; let price: Int }
func total(_ lines: [Line]) -> Int {
    lines.reduce(0) { $0 + $1.seats * $1.price }
}`,
      tests: sw`
test("two lines") { expect(total([Line(seats: 2, price: 60), Line(seats: 1, price: 30)]), 150) }
test("empty") { expect(total([]), 0) }
test("reduce") { uses("reduce", "Use reduce.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>filter</code> do with the array?', options: ['It deletes elements from it', 'It returns a new array with those that pass', 'It sorts it', 'It counts it'], answer: 1, explain: 'The old array stays as it was.' },
    { q: '<code>[1, 2, 3].reduce(10, +)</code> gives', options: ['<code>6</code>', '<code>16</code>', '<code>[11, 12, 13]</code>', '<code>10</code>'], answer: 1, explain: '10 is the starting value.' },
    { q: 'Which one turns <code>[[1], [2, 3]]</code> into <code>[1, 2, 3]</code>?', options: ['<code>map</code>', '<code>flatMap</code>', '<code>filter</code>', '<code>joined(separator:)</code>'], answer: 1, explain: 'It puts the inner lists one after another.' },
    { q: 'When is a <code>for</code> loop the better choice?', options: ['Never', 'When you want to stop early, or do something with each element', 'When the list is long', 'When you count'], answer: 1, explain: 'Chains are best for "give me a new list or a value".' }
  ],
  project: {
    id: 'tf-report',
    title: 'Project: the cargo report',
    instructions: `<p>For a list of <code>Crate</code> (port, weight, fragile) write three functions, each as <b>one</b> chain without a <code>for</code>:</p>
      <ul><li><code>heaviest(_ crates:) -&gt; String?</code>: the port of the heaviest crate</li><li><code>weights(_ crates:) -&gt; [String: Int]</code>: the total weight for each port</li><li><code>labels(_ crates:) -&gt; [String]</code>: for fragile crates only, <code>Oslo (40 kg)</code>, sorted by weight, light ones first</li></ul>`,
    starter: sw`
struct Crate { let port: String; let weight: Int; var fragile = false }`,
    hint: 'crates.max { $0.weight < $1.weight }?.port. For the dictionary: reduce(into: [:]) { $0[$1.port, default: 0] += $1.weight }',
    solution: sw`
struct Crate { let port: String; let weight: Int; var fragile = false }

func heaviest(_ crates: [Crate]) -> String? {
    crates.max { $0.weight < $1.weight }?.port
}
func weights(_ crates: [Crate]) -> [String: Int] {
    crates.reduce(into: [:]) { $0[$1.port, default: 0] += $1.weight }
}
func labels(_ crates: [Crate]) -> [String] {
    crates
        .filter { $0.fragile }
        .sorted { $0.weight < $1.weight }
        .map { "\($0.port) (\($0.weight) kg)" }
}`,
    tests: sw`
let load = [Crate(port: "Oslo", weight: 40, fragile: true), Crate(port: "Bergen", weight: 90), Crate(port: "Oslo", weight: 15, fragile: true)]
test("heaviest") { expect(heaviest(load), "Bergen"); expect(heaviest([]) == nil, "No crates, no port.") }
test("weights") { expect(weights(load), ["Oslo": 55, "Bergen": 90]) }
test("labels") { expect(labels(load), ["Oslo (15 kg)", "Oslo (40 kg)"]) }
test("no loops") { avoids(#"\bfor\s+\w+\s+in"#, "Use chains.") }`
  }
});
