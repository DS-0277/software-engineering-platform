// CourseKit: what the Swift course adds to every program in its pages.
//  1. The checks of the exercises: test, expect, output, captured, uses, avoids.
//  2. Shorter forms of a few concurrency functions. The compiler in the page cannot expand #isolation,
//     so these fill in `isolation: nil`. They are called exactly like the real ones.
import WASILibc
@_exported import _Concurrency
@_exported import _StringProcessing

// ---------------------------------------------------------------- talking to the page
func tell(_ fields: String...) {
  fflush(stdout)
  let text = fields.joined(separator: "\u{1}") + "\u{2}"
  var bytes = Array(text.utf8)
  var at = 0
  while at < bytes.count {
    let n = bytes.withUnsafeMutableBytes { write(3, $0.baseAddress! + at, $0.count - at) }
    if n <= 0 { return }
    at += n
  }
}
func ask(_ fields: String...) -> String {
  fflush(stdout)
  tell(fields.joined(separator: "\u{1}"))
  var all: [UInt8] = []
  var part = [UInt8](repeating: 0, count: 4096)
  while true {
    let n = part.withUnsafeMutableBytes { read(4, $0.baseAddress!, $0.count) }
    if n <= 0 { break }
    all += part[0..<n]
  }
  return String(decoding: all, as: UTF8.self)
}

// ---------------------------------------------------------------- checks
struct CheckFailed: Error { let message: String }
@MainActor var checks: [(String, @MainActor () async throws -> Void)] = []
@MainActor var problem: String?

public func __mainEnded() { tell("mainEnded") }
@MainActor public func test(_ name: String, _ body: @escaping @MainActor () async throws -> Void) { checks.append((name, body)) }
@MainActor public func __runChecks() async {
  for (name, body) in checks {
    problem = nil
    do { try await body() } catch { if problem == nil { problem = "It threw an error: \(error)" } }
    tell("result", name, problem == nil ? "1" : "0", problem ?? "")
  }
  tell("checked")
}
@MainActor func fail(_ message: String) { if problem == nil { problem = message } }
func show<T>(_ value: T) -> String {
  if let s = value as? String { return s.isEmpty ? "an empty text" : s.debugDescription }
  let m = Mirror(reflecting: value)
  if m.displayStyle == .optional { return m.children.first.map { show($0.value) } ?? "nil" }
  return String(describing: value)
}
@MainActor public func expect<T: Equatable>(_ actual: T, _ expected: T, _ hint: String = "") {
  if actual != expected { fail("Expected \(show(expected)), but got \(show(actual)).\(hint.isEmpty ? "" : " " + hint)") }
}
@MainActor public func expect(_ ok: Bool, _ message: String) { if !ok { fail(message) } }
@MainActor public func expectClose(_ actual: Double, _ expected: Double, _ hint: String = "") {
  if !((actual - expected).magnitude < 0.0001) { fail("Expected about \(expected), but got \(actual).\(hint.isEmpty ? "" : " " + hint)") }
}
@MainActor public func expectError(_ hint: String = "It should throw an error, but it did not.", _ body: () async throws -> Void) async {
  do { try await body(); fail(hint) } catch {}
}
@MainActor public func expectError<E: Error & Equatable>(_ expected: E, _ body: () async throws -> Void) async {
  do { try await body(); fail("It should throw \(expected), but it did not.") }
  catch let e as E { if e != expected { fail("It should throw \(expected), but it threw \(e).") } }
  catch { fail("It should throw \(expected), but it threw \(error).") }
}
/// Everything the program printed before the checks began
public var output: String { ask("output") }
public var outputLines: [String] { output.split(separator: "\n", omittingEmptySubsequences: false).map(String.init) }
/// What a piece of code prints
@MainActor public func captured(_ body: @MainActor () throws -> Void) rethrows -> String {
  tell("capture")
  do { try body() } catch { _ = ask("captured"); throw error }
  return ask("captured")
}
@MainActor public func capturedAsync(_ body: @MainActor () async throws -> Void) async rethrows -> String {
  tell("capture")
  do { try await body() } catch { _ = ask("captured"); throw error }
  return ask("captured")
}
/// The learner's text must match a pattern, or must not
@MainActor public func uses(_ pattern: String, _ message: String) { if ask("matches", pattern) != "1" { fail(message) } }
@MainActor public func avoids(_ pattern: String, _ message: String) { if ask("matches", pattern) != "0" { fail(message) } }

// ---------------------------------------------------------------- concurrency without #isolation
nonisolated(nonsending) public func withTaskGroup<Child: Sendable, Result>(of: Child.Type = Child.self, returning: Result.Type = Result.self, body: (inout TaskGroup<Child>) async -> Result) async -> Result {
  await _Concurrency.withTaskGroup(of: Child.self, returning: Result.self, isolation: nil, body: body)
}
nonisolated(nonsending) public func withThrowingTaskGroup<Child: Sendable, Result>(of: Child.Type = Child.self, returning: Result.Type = Result.self, body: (inout ThrowingTaskGroup<Child, any Error>) async throws -> Result) async rethrows -> Result {
  try await _Concurrency.withThrowingTaskGroup(of: Child.self, returning: Result.self, isolation: nil, body: body)
}
nonisolated(nonsending) public func withDiscardingTaskGroup<Result>(returning: Result.Type = Result.self, body: (inout DiscardingTaskGroup) async -> Result) async -> Result {
  await _Concurrency.withDiscardingTaskGroup(returning: Result.self, isolation: nil, body: body)
}
nonisolated(nonsending) public func withCheckedContinuation<T>(function: String = #function, _ body: (CheckedContinuation<T, Never>) -> Void) async -> sending T {
  await _Concurrency.withCheckedContinuation(isolation: nil, function: function, body)
}
nonisolated(nonsending) public func withCheckedThrowingContinuation<T>(function: String = #function, _ body: (CheckedContinuation<T, any Error>) -> Void) async throws -> sending T {
  try await _Concurrency.withCheckedThrowingContinuation(isolation: nil, function: function, body)
}
nonisolated(nonsending) public func withTaskCancellationHandler<T>(operation: () async throws -> T, onCancel handler: @Sendable () -> Void) async rethrows -> T {
  try await _Concurrency.withTaskCancellationHandler(operation: operation, onCancel: handler, isolation: nil)
}
extension TaskGroup {
  nonisolated(nonsending) public mutating func next() async -> ChildTaskResult? { await next(isolation: nil) }
  nonisolated(nonsending) public mutating func waitForAll() async { await waitForAll(isolation: nil) }
}
extension ThrowingTaskGroup {
  nonisolated(nonsending) public mutating func next() async throws -> ChildTaskResult? { try await next(isolation: nil) }
  nonisolated(nonsending) public mutating func waitForAll() async throws { try await waitForAll(isolation: nil) }
}
nonisolated(nonsending) public func withUnsafeContinuation<T>(_ body: (UnsafeContinuation<T, Never>) -> Void) async -> sending T {
  await _Concurrency.withUnsafeContinuation(isolation: nil, body)
}
extension ContinuousClock {
  nonisolated(nonsending) public func measure(_ work: () async throws -> Void) async rethrows -> Duration {
    let start = now
    try await work()
    return start.duration(to: now)
  }
}
extension TaskLocal {
  @discardableResult nonisolated(nonsending) public func withValue<R>(_ value: Value, operation: () async throws -> R) async rethrows -> R {
    try await withValue(value, operation: operation, isolation: nil)
  }
}
