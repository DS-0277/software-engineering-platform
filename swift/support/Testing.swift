// Testing: a stand-in for Swift Testing in the page. The real one is made of macros, which the page's compiler
// cannot run. swengine.js finds the @Test functions and calls them through __Testing; #expect becomes __expect.
import WASILibc

public struct ExpectationFailedError: Error {}

@MainActor public enum __Testing {
  nonisolated(unsafe) static var problems: [String] = []
  static var passed = 0, failed = 0, last: String? = nil
  static func say(_ text: String) { print(text) }
  public static func begin() async { say("◇ Test run started.") }
  public static func skip(_ name: String, suite: String?) { say("➜ Test \(name) skipped.") }
  public static func run(_ name: String, suite: String?, argument: String? = nil, _ body: @MainActor () async throws -> Void) async {
    if suite != last, let suite { say("◇ Suite \(suite) started.") }
    last = suite
    problems = []
    do { try await body() } catch is ExpectationFailedError {} catch { problems.append("Caught error: \(error)") }
    let title = name + (argument.map { " with " + $0 } ?? "")
    if problems.isEmpty { passed += 1; say("✔ Test \(title) passed.") }
    else {
      failed += 1
      for p in problems { say("✘ Test \(title) recorded an issue: \(p)") }
      say("✘ Test \(title) failed with \(problems.count) issue\(problems.count == 1 ? "" : "s").")
    }
  }
  public static func end() {
    let n = passed + failed
    say(failed == 0 ? "✔ Test run with \(n) test\(n == 1 ? "" : "s") passed." : "✘ Test run with \(n) test\(n == 1 ? "" : "s") failed: \(failed) did not pass.")
  }
}
public func __expect(_ ok: Bool, _ comment: String? = nil, source: String) {
  if !ok { __Testing.problems.append("Expectation failed: \(source)" + (comment.map { " // " + $0 } ?? "")) }
}
/// #expect(a == b): keeps both values for the message, as the real macro does
public func __expect<T>(_ a: T, _ b: T, _ holds: (T, T) -> Bool, _ comment: String? = nil, parts: (String, String, String)) {
  if holds(a, b) { return }
  func shown(_ source: String, _ value: T) -> String {
    let first = source.first ?? " "
    if first == "\"" || first == "[" || first.isNumber || first == "-" || source == "nil" || source == "true" || source == "false" { return source }
    func flat(_ v: Any) -> String {
      let m = Mirror(reflecting: v)
      if m.displayStyle == .optional { return m.children.first.map { flat($0.value) } ?? "nil" }
      return (v as? String).map { $0.debugDescription } ?? String(describing: v)
    }
    return "(\(source) → \(flat(value)))"
  }
  __Testing.problems.append("Expectation failed: \(shown(parts.0, a)) \(parts.1) \(shown(parts.2, b))" + (comment.map { " // " + $0 } ?? ""))
}
@discardableResult public func __require<T>(_ value: T?, _ comment: String? = nil, source: String) throws -> T {
  guard let value else { __Testing.problems.append("Expectation failed: \(source) → nil"); throw ExpectationFailedError() }
  return value
}
public func __require(_ ok: Bool, _ comment: String? = nil, source: String) throws {
  if !ok { __Testing.problems.append("Expectation failed: \(source)"); throw ExpectationFailedError() }
}
@discardableResult public func __expect<E: Error, R>(throws type: E.Type, _ body: () throws -> R) -> E? {
  do { _ = try body() } catch let e as E { return e } catch { __Testing.problems.append("Expectation failed: expected error of type \(type), but \"\(error)\" was thrown instead"); return nil }
  __Testing.problems.append("Expectation failed: an error was expected but none was thrown"); return nil
}
public func __expect<E: Error & Equatable, R>(throws expected: E, _ body: () throws -> R) {
  do { _ = try body() } catch let e as E where e == expected { return } catch { __Testing.problems.append("Expectation failed: expected error \"\(expected)\", but \"\(error)\" was thrown instead"); return }
  __Testing.problems.append("Expectation failed: an error was expected but none was thrown")
}
@discardableResult public func __expect<E: Error, R>(throws type: E.Type, _ body: () async throws -> R) async -> E? {
  do { _ = try await body() } catch let e as E { return e } catch { __Testing.problems.append("Expectation failed: expected error of type \(type), but \"\(error)\" was thrown instead"); return nil }
  __Testing.problems.append("Expectation failed: an error was expected but none was thrown"); return nil
}
public final class Confirmation: Sendable {
  let counter = Counter()
  public func confirm(count: Int = 1) { counter.add(count) }
  public func callAsFunction(count: Int = 1) { counter.add(count) }
}
final class Counter: @unchecked Sendable { var n = 0; func add(_ k: Int) { n += k } }
public func confirmation<R>(_ comment: String? = nil, expectedCount: Int = 1, _ body: (Confirmation) async throws -> R) async rethrows -> R {
  let c = Confirmation(), r = try await body(c)
  if c.counter.n != expectedCount { __Testing.problems.append("Confirmation \(comment.map { "\"" + $0 + "\" " } ?? "")was confirmed \(c.counter.n) times, but expected to be confirmed \(expectedCount) time(s)") }
  return r
}
public enum Issue { public static func record(_ comment: String) { __Testing.problems.append("Issue recorded: " + comment) } }
