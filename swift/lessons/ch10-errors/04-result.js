window.LESSONS.push({
  id: 'result',
  title: 'Result',
  summary: 'Success or failure as a value that you can keep, pass on and sort later.',
  sections: [
    {
      heading: 'An error that waits',
      html: `
        <p><code>throw</code> acts at once. Sometimes you want to <b>keep</b> the outcome: collect the results of ten bookings, store one in a property, give it to somebody else. <code>Result</code> is an enum for this: <code>.success(value)</code> or <code>.failure(error)</code>.</p>`,
      examples: [
        { code: sw`
enum BookingError: Error { case full }
let results: [Result<Int, BookingError>] = [.success(12), .failure(.full), .success(14)]

for result in results {
    switch result {
    case .success(let seat): print("seat", seat)
    case .failure(let error): print("no seat:", error)
    }
}` }
      ]
    },
    {
      heading: 'There and back',
      html: `
        <p><code>Result { try … }</code> catches the outcome of a throwing call. <code>get()</code> turns it into a normal value or an error again.</p>`,
      examples: [
        { code: sw`
struct Bad: Error { let text: String }
func parse(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw Bad(text: text) }
    return n
}
let good = Result { try parse("12") }
let bad = Result { try parse("x") }
print(good, bad)
do {
    print(try good.get() + 1)
    print(try bad.get())
} catch { print("caught:", error) }` }
      ]
    },
    {
      heading: 'Working inside',
      html: `
        <p>As with optionals, <code>map</code> changes only a success, <code>mapError</code> only a failure, and <code>flatMap</code> lets the next step fail too.</p>`,
      examples: [
        { code: sw`
enum ShopError: Error { case notANumber, tooExpensive }
func number(_ s: String) -> Result<Int, ShopError> { Int(s).map { .success($0) } ?? .failure(.notANumber) }
func afford(_ n: Int) -> Result<Int, ShopError> { n <= 100 ? .success(n) : .failure(.tooExpensive) }

for text in ["60", "x", "500"] {
    print(number(text).flatMap(afford).map { "buy for \($0)" })
}` }
      ]
    },
    {
      heading: 'Splitting a list of results',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
enum E: Error { case full }
let results: [Result<Int, E>] = [.success(12), .failure(.full), .success(14)]
let seats = results.compactMap { try? $0.get() }
print(seats, "\(results.count - seats.count) failed")` }
      ]
    },
    {
      heading: 'throws or Result?',
      html: `
        <p>For a normal function, <code>throws</code> is shorter and easier to read. <code>Result</code> was very common before Swift had <code>async</code>, for callbacks: <code>completion(.success(data))</code>. You still meet it in older code. Today it is good when an outcome has to <b>wait</b> or when you want <b>all</b> of them, not only the first error.</p>`
    }
  ],
  exercises: [
    {
      id: 're-make',
      title: 'Make a Result',
      instructions: `<p><code>divide</code> should return <code>.failure(.byZero)</code> instead of crashing.</p>`,
      starter: sw`
enum MathError: Error { case byZero }
func divide(_ a: Int, by b: Int) -> Result<Int, MathError> {
    .success(a / b)
}`,
      hint: 'b == 0 ? .failure(.byZero) : .success(a / b)',
      solution: sw`
enum MathError: Error { case byZero }
func divide(_ a: Int, by b: Int) -> Result<Int, MathError> {
    b == 0 ? .failure(.byZero) : .success(a / b)
}`,
      tests: sw`
test("both") { expect(divide(8, by: 2) == .success(4), "8 / 2 should be a success with 4."); expect(divide(8, by: 0) == .failure(.byZero), "Dividing by 0 should be a failure.") }`
    },
    {
      id: 're-wrap',
      title: 'From throws to Result',
      instructions: `<p>Turn a list of texts into a list of results, with <code>parse</code> and <code>Result { }</code>.</p>`,
      starter: sw`
struct Bad: Error {}
func parse(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw Bad() }
    return n
}
func parseAll(_ texts: [String]) -> [Result<Int, any Error>] {
    return []
}`,
      hint: 'texts.map { text in Result { try parse(text) } }',
      solution: sw`
struct Bad: Error {}
func parse(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw Bad() }
    return n
}
func parseAll(_ texts: [String]) -> [Result<Int, any Error>] {
    texts.map { text in Result { try parse(text) } }
}`,
      tests: sw`
test("three") { let r = parseAll(["1", "x", "3"]); expect(r.map { (try? $0.get()) ?? -1 }, [1, -1, 3]) }`
    }
  ],
  quiz: [
    { q: 'What is <code>Result</code>?', options: ['A function', 'An enum with <code>.success</code> and <code>.failure</code>', 'A kind of optional without a value', 'A protocol'], answer: 1, explain: 'Both cases carry their cargo.' },
    { q: 'How do you get the value out, with an error if there is none?', options: ['<code>result!</code>', '<code>try result.get()</code>', '<code>result.value</code>', '<code>result ?? 0</code>'], answer: 1, explain: 'A failure is thrown at that moment.' },
    { q: 'What does <code>.map</code> do with a failure?', options: ['It throws', 'It passes it on unchanged', 'It makes <code>nil</code> of it', 'It deletes it'], answer: 1, explain: '<code>mapError</code> would change the failure.' },
    { q: 'When is <code>Result</code> better than <code>throws</code>?', options: ['Always', 'When you want to keep outcomes and look at them later', 'When nothing can fail', 'For short functions'], answer: 1, explain: 'For a direct call, <code>throws</code> is simpler.' }
  ],
  project: {
    id: 're-report',
    title: 'Project: the evening report',
    instructions: `<p>All bookings of a day are tried, and in the evening somebody wants to know what happened. Write:</p>
      <ul><li><code>partition(_ results: [Result&lt;Value, Failure&gt;]) -&gt; (values: [Value], errors: [Failure])</code>, generic</li><li><code>allOrFirst(_ results:) -&gt; Result&lt;[Value], Failure&gt;</code>: all values, or the first failure</li><li><code>report(_ results: [Result&lt;Int, BookingError&gt;]) -&gt; String</code>: <code>2 booked (12, 14), 1 failed: full x1</code>, or without the end when nothing failed: <code>1 booked (3)</code>. The errors are sorted by name with their number: <code>closed x2, full x1</code></li></ul>`,
    starter: sw`
enum BookingError: String, Error { case full, closed }`,
    hint: 'func partition<Value, Failure: Error>(…). Count the errors in a dictionary with rawValue as the key.',
    solution: sw`
enum BookingError: String, Error { case full, closed }

func partition<Value, Failure: Error>(_ results: [Result<Value, Failure>]) -> (values: [Value], errors: [Failure]) {
    var values: [Value] = [], errors: [Failure] = []
    for result in results {
        switch result {
        case .success(let value): values.append(value)
        case .failure(let error): errors.append(error)
        }
    }
    return (values, errors)
}
func allOrFirst<Value, Failure: Error>(_ results: [Result<Value, Failure>]) -> Result<[Value], Failure> {
    let (values, errors) = partition(results)
    if let first = errors.first { return .failure(first) }
    return .success(values)
}
func report(_ results: [Result<Int, BookingError>]) -> String {
    let (seats, errors) = partition(results)
    var text = "\(seats.count) booked (\(seats.map(String.init).joined(separator: ", ")))"
    if !errors.isEmpty {
        let counts = errors.reduce(into: [String: Int]()) { $0[$1.rawValue, default: 0] += 1 }
        text += ", \(errors.count) failed: "
        text += counts.sorted { $0.key < $1.key }.map { "\($0.key) x\($0.value)" }.joined(separator: ", ")
    }
    return text
}`,
    tests: sw`
let day: [Result<Int, BookingError>] = [.success(12), .failure(.full), .success(14), .failure(.closed), .failure(.closed)]
test("partition") { let p = partition(day); expect(p.values, [12, 14]); expect(p.errors, [.full, .closed, .closed]) }
test("all or first") { expect(allOrFirst(day) == .failure(.full), "The first failure is full."); expect(allOrFirst([.success(1), .success(2)] as [Result<Int, BookingError>]) == .success([1, 2]), "Two successes give both values.") }
test("report") { expect(report(day), "2 booked (12, 14), 3 failed: closed x2, full x1"); expect(report([.success(3)]), "1 booked (3)") }`
  }
});
