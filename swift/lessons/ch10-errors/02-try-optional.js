window.LESSONS.push({
  id: 'try-optional',
  title: 'try? and try!',
  summary: 'When you do not care why it failed, and when it cannot fail.',
  sections: [
    {
      heading: 'try?: an optional instead of an error',
      html: `
        <p><code>try?</code> turns an error into <code>nil</code>. That is good when the reason does not matter, and there is a sensible way on.</p>
        <p>If the function already returns an optional, the result stays a <b>single</b> optional.</p>`,
      examples: [
        { code: sw`
enum ChartError: Error { case notFound }
func chart(_ name: String) throws -> String {
    guard name == "north" else { throw ChartError.notFound }
    return "chart of the north"
}
print((try? chart("north")) ?? "blank paper")
print((try? chart("east")) ?? "blank paper")

if let c = try? chart("north") { print("using", c) }` }
      ]
    },
    {
      heading: 'What you lose',
      html: `
        <p>The reason is gone. For a person who waits, "something did not work" is not much. If the reason matters, catch the error, at least to write it down.</p>`,
      examples: [
        { code: sw`
struct NoSignal: Error { let bar: Int }
func radio() throws -> String { throw NoSignal(bar: 0) }

let quiet = try? radio()
print(quiet as Any)                              // why? nobody knows

do { _ = try radio() } catch { print("log:", error) }` }
      ]
    },
    {
      heading: 'try!: I promise',
      html: `
        <p><code>try!</code> crashes when an error comes after all. It is only for things that belong to your own program, for example a pattern that you wrote yourself.</p>`,
      examples: [
        { code: sw`
let digits = try! Regex("[0-9]+")
print("pier 12".firstMatch(of: digits)?.0 ?? "-")` },
        { expectError: true, code: sw`
struct Broken: Error {}
func start() throws { throw Broken() }
print("starting")
try! start()` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <ul><li>Somebody should learn about it: <code>do</code> and <code>catch</code></li><li>The caller should decide: <code>try</code> and <code>throws</code></li><li>There is a good way without the result: <code>try?</code></li><li>It would be a mistake in the program itself: <code>try!</code></li></ul>`,
      tip: 'Do not write <code>try?</code> in front of something that <b>does</b> something, such as <code>save()</code>. If it fails, nobody will ever know.'
    }
  ],
  exercises: [
    {
      id: 'to-default',
      title: 'A spare value',
      instructions: `<p><code>speed(_ text:)</code> gives the parsed number, or 10 if parsing fails. Use <code>try?</code>.</p>`,
      starter: sw`
enum ParseError: Error { case bad }
func parse(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw ParseError.bad }
    return n
}
func speed(_ text: String) -> Int {
    return 0
}`,
      hint: '(try? parse(text)) ?? 10',
      solution: sw`
enum ParseError: Error { case bad }
func parse(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw ParseError.bad }
    return n
}
func speed(_ text: String) -> Int {
    (try? parse(text)) ?? 10
}`,
      tests: sw`
test("both") { expect(speed("25"), 25); expect(speed("fast"), 10) }
test("try?") { uses(#"try\?"#, "Use try?.") }`
    },
    {
      id: 'to-all',
      title: 'Only what can be read',
      instructions: `<p><code>readAll</code> gives all numbers from a list that <code>parse</code> accepts and skips the rest. One line is enough.</p>`,
      starter: sw`
struct Bad: Error {}
func parse(_ text: String) throws -> Int {
    guard let n = Int(text), n >= 0 else { throw Bad() }
    return n
}
func readAll(_ texts: [String]) -> [Int] {
    return []
}`,
      hint: 'compactMap and try?',
      solution: sw`
struct Bad: Error {}
func parse(_ text: String) throws -> Int {
    guard let n = Int(text), n >= 0 else { throw Bad() }
    return n
}
func readAll(_ texts: [String]) -> [Int] {
    texts.compactMap { try? parse($0) }
}`,
      tests: sw`
test("mixed") { expect(readAll(["4", "-1", "x", "7"]), [4, 7]) }`
    }
  ],
  quiz: [
    { q: 'What does <code>try? f()</code> give when <code>f</code> throws?', options: ['The error', '<code>nil</code>', 'A crash', '0'], answer: 1, explain: 'The reason is lost.' },
    { q: 'What does <code>try!</code> do when an error comes?', options: ['Nothing', 'It gives <code>nil</code>', 'It stops the program', 'It tries again'], answer: 2, explain: 'Use it only when an error would be your own mistake.' },
    { q: '<code>try? document.save()</code>. What is the problem?', options: ['It is too slow', 'If saving fails, nobody finds out', 'It does not compile', '<code>save</code> cannot throw'], answer: 1, explain: 'The result is not used, so the failure is silent.' },
    { q: 'The caller should decide what to do about the error. What do you write?', options: ['<code>throws</code> in your signature and <code>try</code> at the call', '<code>try?</code>', '<code>try!</code>', 'An empty <code>catch</code>'], answer: 0, explain: 'The error simply travels on.' }
  ],
  project: {
    id: 'to-sources',
    title: 'Project: ask one after the other',
    instructions: `<p>A chart can come from memory, from a disk or from the network. Each source may throw. Write <code>firstChart(_ sources: [Source]) -&gt; (chart: String, tried: [String])?</code>:</p>
      <ul><li>it tries the sources in order and stops at the first one that works</li><li><code>tried</code> contains one line for each source that failed: <code>disk: notFound</code></li><li>if all of them fail, it returns <code>nil</code></li></ul>
      <p>Then <code>describe(_ sources:)</code>, which gives the chart, or <code>no chart (3 tried)</code>.</p>`,
    starter: sw`
enum SourceError: Error { case notFound, offline }
struct Source {
    let name: String
    let load: () throws -> String
}`,
    hint: 'try? would lose the reason, so this needs do and catch inside the loop.',
    solution: sw`
enum SourceError: Error { case notFound, offline }
struct Source {
    let name: String
    let load: () throws -> String
}
func firstChart(_ sources: [Source]) -> (chart: String, tried: [String])? {
    var tried: [String] = []
    for source in sources {
        do {
            return (try source.load(), tried)
        } catch {
            tried.append("\(source.name): \(error)")
        }
    }
    return nil
}
func describe(_ sources: [Source]) -> String {
    firstChart(sources)?.chart ?? "no chart (\(sources.count) tried)"
}`,
    tests: sw`
let memory = Source(name: "memory") { throw SourceError.notFound }
let net = Source(name: "net") { throw SourceError.offline }
let disk = Source(name: "disk") { "chart" }
test("the third one works") { let r = firstChart([memory, net, disk]); expect(r?.chart, "chart"); expect(r?.tried ?? [], ["memory: notFound", "net: offline"]) }
test("it stops early") { var asked = false; _ = firstChart([disk, Source(name: "x") { asked = true; return "" }]); expect(asked, false) }
test("none") { expect(firstChart([memory]) == nil, "Nobody has the chart."); expect(describe([memory, net]), "no chart (2 tried)"); expect(describe([disk]), "chart") }`
  }
});
