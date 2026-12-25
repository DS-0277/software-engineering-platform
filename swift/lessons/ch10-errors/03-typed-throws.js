window.LESSONS.push({
  id: 'typed-throws',
  title: 'Typed Throws',
  summary: 'Say exactly which errors can come, and the compiler checks the catch blocks.',
  sections: [
    {
      heading: 'Which errors?',
      html: `
        <p><code>throws</code> alone means: some error, <code>any Error</code>. With a type in brackets, a function promises to throw only that.</p>
        <p>No last <code>catch</code> for "everything else": the compiler knows that there is nothing else.</p>`,
      examples: [
        { code: sw`
enum DockError: Error { case full, closed }

func dock(_ free: Int) throws(DockError) -> Int {
    guard free > 0 else { throw .full }           // the type is known: a dot is enough
    return free
}
do {
    print(try dock(0))
} catch {
    switch error {                                // error is a DockError here
    case .full: print("wait")
    case .closed: print("go home")
    }
}` }
      ]
    },
    {
      heading: 'When a case is missing',
      html: `
        <p>If the enum gets a new case, every <code>switch</code> like this one stops compiling until you have dealt with it.</p>`,
      examples: [
        { expectError: true, code: sw`
enum DockError: Error { case full, closed, onFire }
func dock() throws(DockError) { throw .onFire }
do {
    try dock()
} catch {
    switch error {
    case .full: print("wait")
    case .closed: print("go home")
    }
}` }
      ]
    },
    {
      heading: 'Passing on needs the same type',
      html: `
        <p>A function with a typed error can only pass on this type. Something else has to be translated.</p>`,
      examples: [
        { code: sw`
enum NetError: Error { case offline }
enum BookingError: Error { case noConnection, soldOut }

func fetch() throws(NetError) -> Int { throw .offline }
func book() throws(BookingError) -> Int {
    do {
        return try fetch()
    } catch {
        throw .noConnection          // translate it
    }
}
do { print(try book()) } catch { print(error) }` }
      ]
    },
    {
      heading: 'One signature for both worlds',
      html: `
        <p><code>throws(Never)</code> cannot throw at all. That makes generic functions possible that throw exactly when their closure does. <code>map</code> is written this way.</p>`,
      examples: [
        { code: sw`
func twice<E: Error>(_ work: () throws(E) -> Int) throws(E) -> Int {
    try work() + work()
}
print(twice { 4 })                    // nothing can fail: no try needed
struct Oops: Error {}
do { print(try twice { () throws(Oops) -> Int in throw Oops() }) } catch { print("caught", error) }` }
      ]
    },
    {
      heading: 'Should you always do this?',
      html: `
        <p>No. Swift's own advice: plain <code>throws</code> is right for most code, above all for libraries. There, new errors may come later, and most callers only show a message.</p>
        <p>Typed throws are good inside one module, where every case really gets its own answer, and on small chips, where <code>any Error</code> costs too much.</p>`
    }
  ],
  exercises: [
    {
      id: 'tt-typed',
      title: 'Make it typed',
      instructions: `<p>Give <code>open</code> a typed throw and write the <code>catch</code> without a leftover case: <code>wrong</code> gives <code>try again</code>, <code>blocked</code> gives <code>call the office</code>.</p>`,
      starter: sw`
enum LockError: Error { case wrong, blocked }
func open(_ code: Int) throws {
    if code == 0 { throw LockError.blocked }
    if code != 1234 { throw LockError.wrong }
}
func answer(_ code: Int) -> String {
    return "open"
}`,
      hint: 'throws(LockError). In answer: do { try open(code); return "open" } catch { switch error { … } }',
      solution: sw`
enum LockError: Error { case wrong, blocked }
func open(_ code: Int) throws(LockError) {
    if code == 0 { throw .blocked }
    if code != 1234 { throw .wrong }
}
func answer(_ code: Int) -> String {
    do {
        try open(code)
        return "open"
    } catch {
        switch error {
        case .wrong: return "try again"
        case .blocked: return "call the office"
        }
    }
}`,
      tests: sw`
test("all three") { expect([answer(1234), answer(1), answer(0)], ["open", "try again", "call the office"]) }
test("typed") { uses(#"throws\s*\(\s*LockError\s*\)"#, "Write throws(LockError)."); avoids("default", "The two cases are enough.") }`
    },
    {
      id: 'tt-translate',
      title: 'Translate the error',
      instructions: `<p><code>price</code> may only throw <code>ShopError</code>. Translate a <code>ParseError</code> into <code>ShopError.badPrice</code> with the text.</p>`,
      starter: sw`
enum ParseError: Error { case notANumber }
enum ShopError: Error { case badPrice(String) }

func parse(_ text: String) throws(ParseError) -> Int {
    guard let n = Int(text) else { throw .notANumber }
    return n
}
func price(_ text: String) throws(ShopError) -> Int {
    return 0
}`,
      hint: 'do { return try parse(text) } catch { throw .badPrice(text) }',
      solution: sw`
enum ParseError: Error { case notANumber }
enum ShopError: Error { case badPrice(String) }

func parse(_ text: String) throws(ParseError) -> Int {
    guard let n = Int(text) else { throw .notANumber }
    return n
}
func price(_ text: String) throws(ShopError) -> Int {
    do {
        return try parse(text)
    } catch {
        throw .badPrice(text)
    }
}`,
      tests: sw`
test("a number") { do throws(ShopError) { expect(try price("60"), 60) } catch { expect(false, "60 is a number.") } }
test("no number") { do throws(ShopError) { _ = try price("x"); expect(false, "x should throw.") } catch { switch error { case .badPrice(let t): expect(t, "x") } } }`
    }
  ],
  quiz: [
    { q: 'What does <code>throws(DockError)</code> promise?', options: ['The function always throws', 'Only errors of this type can come', 'The function never throws', 'The error is printed'], answer: 1, explain: 'In the <code>catch</code>, <code>error</code> then has this type.' },
    { q: 'What is the same as a plain <code>throws</code>?', options: ['<code>throws(any Error)</code>', '<code>throws(Never)</code>', '<code>throws(Error?)</code>', 'Nothing'], answer: 0, explain: 'And <code>throws(Never)</code> is a function that does not throw.' },
    { q: 'When is a plain <code>throws</code> better?', options: ['Never', 'In a library, when new kinds of errors may come later', 'When there is an enum', 'On small chips'], answer: 1, explain: 'Most callers only show a message and pass the rest on.' },
    { q: 'Your function throws <code>BookingError</code> and calls one that throws <code>NetError</code>. What now?', options: ['Nothing special', 'Catch it and throw a <code>BookingError</code> instead', 'Use <code>try!</code>', 'It is not possible'], answer: 1, explain: 'Typed errors have to be translated at such borders.' }
  ],
  project: {
    id: 'tt-machine',
    title: 'Project: the ticket machine',
    instructions: `<p>Write a struct <code>Machine</code> with <code>tickets</code> (how many are left) and <code>coins</code> (what is in it), and an enum <code>MachineError</code> with the cases <code>soldOut</code>, <code>tooLittle(missing: Int)</code> and <code>noChange</code>. A ticket costs 30.</p>
      <ul><li><code>mutating func buy(paying amount: Int) throws(MachineError) -&gt; Int</code>: gives back the change. It throws <code>soldOut</code>, then <code>tooLittle</code>, then <code>noChange</code> if <code>coins</code> (<b>before</b> the payment) is smaller than the change. After an error, nothing in the machine has changed.</li><li><code>message(for error: MachineError) -&gt; String</code> with a <code>switch</code> without <code>default</code>: <code>sold out</code>, <code>5 kr missing</code>, <code>exact money only</code></li><li><code>mutating func sell(_ payments: [Int]) -&gt; [String]</code>: for each payment <code>change 20</code> or the message</li></ul>`,
    starter: sw`
struct Machine {
    var tickets: Int
    var coins: Int
}`,
    hint: 'Check everything first, change the properties at the end.',
    solution: sw`
enum MachineError: Error { case soldOut, tooLittle(missing: Int), noChange }

func message(for error: MachineError) -> String {
    switch error {
    case .soldOut: "sold out"
    case .tooLittle(let missing): "\(missing) kr missing"
    case .noChange: "exact money only"
    }
}
struct Machine {
    var tickets: Int
    var coins: Int

    mutating func buy(paying amount: Int) throws(MachineError) -> Int {
        guard tickets > 0 else { throw .soldOut }
        guard amount >= 30 else { throw .tooLittle(missing: 30 - amount) }
        let change = amount - 30
        guard coins >= change else { throw .noChange }
        tickets -= 1
        coins += 30
        return change
    }
    mutating func sell(_ payments: [Int]) -> [String] {
        var lines: [String] = []
        for payment in payments {
            do {
                lines.append("change \(try buy(paying: payment))")
            } catch {
                lines.append(message(for: error))
            }
        }
        return lines
    }
}`,
    tests: sw`
test("a day") { var m = Machine(tickets: 2, coins: 0); expect(m.sell([25, 50, 30, 50, 30]), ["5 kr missing", "exact money only", "change 0", "change 20", "sold out"]); expect(m.tickets, 0); expect(m.coins, 60) }
test("nothing changes after an error") { var m = Machine(tickets: 1, coins: 5); _ = m.sell([100, 10]); expect(m.tickets, 1); expect(m.coins, 5) }
test("typed") { uses(#"throws\s*\(\s*MachineError\s*\)"#, "Write throws(MachineError).") }`
  }
});
