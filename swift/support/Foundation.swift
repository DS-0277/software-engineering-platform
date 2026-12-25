// Foundation: a small stand-in for the parts of Apple's Foundation that the Swift course uses. The real one is
// not part of the page's compiler. Names, results and error cases follow the real library.
import WASILibc
@_exported import _Concurrency

public typealias TimeInterval = Double
public func sqrt(_ x: Double) -> Double { x.squareRoot() }
public func pow(_ x: Double, _ y: Double) -> Double { WASILibc.pow(x, y) }
public func sin(_ x: Double) -> Double { WASILibc.sin(x) }
public func cos(_ x: Double) -> Double { WASILibc.cos(x) }
public func floor(_ x: Double) -> Double { x.rounded(.down) }
public func ceil(_ x: Double) -> Double { x.rounded(.up) }
public func round(_ x: Double) -> Double { x.rounded() }

public func exit(_ code: Int32) -> Never { WASILibc.exit(code) }
public struct FileHandle: Sendable {
  let number: Int32
  public static let standardOutput = FileHandle(number: 1), standardError = FileHandle(number: 2)
  public func write(_ data: Data) { data.bytes.withUnsafeBufferPointer { _ = WASILibc.write(number, $0.baseAddress, $0.count) } }
}

// ---------------------------------------------------------------- text
public struct CharacterSet: Sendable {
  let has: @Sendable (Unicode.Scalar) -> Bool
  public static let whitespaces = CharacterSet { $0 == " " || $0 == "\t" }
  public static let whitespacesAndNewlines = CharacterSet { $0.properties.isWhitespace }
  public static let decimalDigits = CharacterSet { $0.properties.numericType == .decimal }
  public static let punctuationCharacters = CharacterSet { ".,;:!?'\"()-".unicodeScalars.contains($0) }
  public init(charactersIn s: String) { let all = Set(s.unicodeScalars); has = { all.contains($0) } }
  init(_ f: @escaping @Sendable (Unicode.Scalar) -> Bool) { has = f }
}
extension StringProtocol {
  public func trimmingCharacters(in set: CharacterSet) -> String {
    let u = Array(String(self).unicodeScalars)
    var a = 0, b = u.count
    while a < b, set.has(u[a]) { a += 1 }
    while b > a, set.has(u[b - 1]) { b -= 1 }
    var s = String.UnicodeScalarView(); s.append(contentsOf: u[a..<b]); return String(s)
  }
  public func components(separatedBy separator: String) -> [String] { String(self).split(separator: separator, omittingEmptySubsequences: false).map(String.init) }
  public func replacingOccurrences(of a: String, with b: String) -> String { String(self).replacing(a, with: b) }
  public var capitalized: String { String(self).split(separator: " ", omittingEmptySubsequences: false).map { $0.prefix(1).uppercased() + $0.dropFirst().lowercased() }.joined(separator: " ") }
  public func data(using: String.Encoding) -> Data? { Data(self.utf8) }
}
extension String {
  public struct Encoding: Sendable { public static let utf8 = Encoding() }
  public init?(data: Data, encoding: Encoding) { self.init(validating: data.bytes, as: UTF8.self) }
  /// %d, %s, %@, %f, %x, with width, zeros and decimals
  public init(format: String, _ arguments: Any...) {
    var out = "", rest = arguments[...], it = Array(format)[...]
    while let c = it.popFirst() {
      guard c == "%" else { out.append(c); continue }
      if it.first == "%" { it.removeFirst(); out.append("%"); continue }
      var zero = false, left = false, plus = false, width = "", digits: String? = nil
      while let f = it.first, "-+0".contains(f) { it.removeFirst(); if f == "0" { zero = true } else if f == "-" { left = true } else { plus = true } }
      while let f = it.first, f.isNumber { width.append(f); it.removeFirst() }
      if it.first == "." { it.removeFirst(); digits = ""; while let f = it.first, f.isNumber { digits!.append(f); it.removeFirst() } }
      while it.first == "l" { it.removeFirst() }
      guard let kind = it.popFirst(), let value = rest.popFirst() else { break }
      var s: String
      switch kind {
      case "f": s = decimals((value as? Double) ?? Double("\(value)") ?? 0, digits.flatMap { Int($0) } ?? 6)
      case "x": s = String((value as? Int) ?? 0, radix: 16)
      case "X": s = String((value as? Int) ?? 0, radix: 16, uppercase: true)
      default: s = "\(value)"
      }
      if plus, !s.hasPrefix("-") { s = "+" + s }
      let missing = (Int(width) ?? 0) - s.count
      if missing > 0 {
        if left { s += String(repeating: " ", count: missing) }
        else if zero { let neg = s.hasPrefix("-"); s = (neg ? "-" : "") + String(repeating: "0", count: missing) + (neg ? String(s.dropFirst()) : s) }
        else { s = String(repeating: " ", count: missing) + s }
      }
      out += s
    }
    self = out
  }
}
func decimals(_ x: Double, _ n: Int) -> String {
  guard x.isFinite else { return "\(x)" }
  var scale = 1.0; for _ in 0..<n { scale *= 10 }
  let r = (x.magnitude * scale).rounded(.toNearestOrEven)
  let whole = (r / scale).rounded(.down), part = r - whole * scale
  let w = String(UInt64(whole)), p = String(UInt64(part))
  return (x < 0 && r > 0 ? "-" : "") + w + (n > 0 ? "." + String(repeating: "0", count: max(0, n - p.count)) + p : "")
}

// ---------------------------------------------------------------- Data, UUID, URL, Date
public struct Data: Hashable, Sendable, CustomStringConvertible, RandomAccessCollection {
  var bytes: [UInt8]
  public init() { bytes = [] }
  public init<S: Sequence>(_ s: S) where S.Element == UInt8 { bytes = Array(s) }
  public var startIndex: Int { 0 }
  public var endIndex: Int { bytes.count }
  public subscript(i: Int) -> UInt8 { bytes[i] }
  public mutating func append(_ b: UInt8) { bytes.append(b) }
  public var description: String { "\(bytes.count) bytes" }
}
public struct UUID: Hashable, Sendable, Codable, CustomStringConvertible {
  public let uuidString: String
  public init() {
    let h = Array("0123456789ABCDEF")
    uuidString = String("xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".map { $0 == "x" ? h.randomElement()! : $0 })
  }
  public init?(uuidString s: String) { if s.count != 36 { return nil }; uuidString = s.uppercased() }
  public var description: String { uuidString }
}
public struct URL: Hashable, Sendable, CustomStringConvertible {
  public let absoluteString: String
  public init?(string: String) { if string.isEmpty || string.contains(" ") { return nil }; absoluteString = string }
  public var scheme: String? { absoluteString.range("://").map { String(absoluteString[..<$0.lowerBound]) } }
  var rest: Substring { absoluteString.range("://").map { absoluteString[$0.upperBound...] } ?? absoluteString[...] }
  public var host: String? { scheme == nil ? nil : String(rest.prefix { !"/?#:".contains($0) }) }
  public func host(percentEncoded: Bool = true) -> String? { host }
  public var path: String { let r = scheme == nil ? rest : rest.drop { !"/?#".contains($0) }; return String(r.prefix { $0 != "?" && $0 != "#" }) }
  public func path(percentEncoded: Bool = true) -> String { path }
  public var query: String? { let r = rest.drop { $0 != "?" }; return r.isEmpty ? nil : String(r.dropFirst().prefix { $0 != "#" }) }
  public var lastPathComponent: String { path.split(separator: "/").last.map(String.init) ?? "/" }
  public var pathExtension: String { let l = lastPathComponent; return l.lastIndex(of: ".").map { String(l[l.index(after: $0)...]) } ?? "" }
  public func appending(path: String) -> URL { URL(string: absoluteString + (absoluteString.hasSuffix("/") ? "" : "/") + path)! }
  public var description: String { absoluteString }
}
extension String {
  func range(_ s: String) -> Range<Index>? { self.firstRange(of: s) }
}
public struct Date: Hashable, Comparable, Sendable, CustomStringConvertible, Codable {
  public var timeIntervalSince1970: TimeInterval
  public init() { var t = timeval(); gettimeofday(&t, nil); timeIntervalSince1970 = Double(t.tv_sec) + Double(t.tv_usec) / 1e6 }
  public init(timeIntervalSince1970 t: TimeInterval) { timeIntervalSince1970 = t }
  public static var now: Date { Date() }
  public func timeIntervalSince(_ o: Date) -> TimeInterval { timeIntervalSince1970 - o.timeIntervalSince1970 }
  public func addingTimeInterval(_ t: TimeInterval) -> Date { Date(timeIntervalSince1970: timeIntervalSince1970 + t) }
  public static func + (d: Date, t: TimeInterval) -> Date { d.addingTimeInterval(t) }
  public static func < (a: Date, b: Date) -> Bool { a.timeIntervalSince1970 < b.timeIntervalSince1970 }
  var parts: (y: Int, mo: Int, d: Int, h: Int, mi: Int, s: Int) {
    let total = Int64(timeIntervalSince1970.rounded(.down)), days = Int(total >= 0 ? total / 86400 : (total - 86399) / 86400), sec = Int(total - Int64(days) * 86400)
    let z = days + 719468, era = (z >= 0 ? z : z - 146096) / 146097, doe = z - era * 146097
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365, doy = doe - (365 * yoe + yoe / 4 - yoe / 100), mp = (5 * doy + 2) / 153
    let mo = mp < 10 ? mp + 3 : mp - 9
    return (yoe + era * 400 + (mo <= 2 ? 1 : 0), mo, doy - (153 * mp + 2) / 5 + 1, sec / 3600, sec / 60 % 60, sec % 60)
  }
  static func from(_ y: Int, _ mo: Int, _ d: Int, _ h: Int, _ mi: Int, _ s: Int) -> Date {
    let yy = mo <= 2 ? y - 1 : y, era = (yy >= 0 ? yy : yy - 399) / 400, yoe = yy - era * 400, doy = (153 * (mo > 2 ? mo - 3 : mo + 9) + 2) / 5 + d - 1
    let days = era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468
    return Date(timeIntervalSince1970: Double(days) * 86400 + Double(h * 3600 + mi * 60 + s))
  }
  func text(_ sep: String, _ end: String) -> String { let p = parts, t = { (n: Int) in n < 10 ? "0\(n)" : "\(n)" }; return "\(p.y)-\(t(p.mo))-\(t(p.d))\(sep)\(t(p.h)):\(t(p.mi)):\(t(p.s))\(end)" }
  public var description: String { text(" ", " +0000") }
  public struct ISO8601FormatStyle: Sendable { }
  public func ISO8601Format() -> String { text("T", "Z") }
  public func formatted(_ s: ISO8601FormatStyle) -> String { ISO8601Format() }
  static func iso(_ s: String) -> Date? {
    let n = s.split { !$0.isNumber }.compactMap { Int($0) }
    guard n.count >= 6, s.contains("T") else { return nil }
    return from(n[0], n[1], n[2], n[3], n[4], n[5])
  }
  public init(_ s: String, strategy: ISO8601FormatStyle) throws { guard let d = Date.iso(s) else { throw CocoaError(message: "Cannot parse \(s)") }; self = d }
  public init(from d: any Decoder) throws { timeIntervalSince1970 = try d.singleValueContainer().decode(Double.self) + 978307200 }
  public func encode(to e: any Encoder) throws { var c = e.singleValueContainer(); try c.encode(timeIntervalSince1970 - 978307200) }
}
// fixed to the Gregorian calendar and UTC, so every reader sees the same result
public struct TimeZone: Sendable, Equatable { public static let gmt = TimeZone(); public init?(identifier: String) { if identifier != "UTC" && identifier != "GMT" { return nil } }; init() {} }
extension Date.ISO8601FormatStyle { public static var iso8601: Self { Self() } }
public struct DateComponents: Hashable, Sendable {
  public var year: Int?, month: Int?, day: Int?, hour: Int?, minute: Int?, second: Int?, weekday: Int?
  public init(year: Int? = nil, month: Int? = nil, day: Int? = nil, hour: Int? = nil, minute: Int? = nil, second: Int? = nil) { self.year = year; self.month = month; self.day = day; self.hour = hour; self.minute = minute; self.second = second }
}
public struct Calendar: Sendable {
  public enum Identifier: Sendable { case gregorian }
  public enum Component: Hashable, Sendable { case year, month, day, hour, minute, second, weekday, weekOfYear }
  public var timeZone = TimeZone.gmt
  public init(identifier: Identifier) {}
  public static let current = Calendar(identifier: .gregorian)
  public func date(from c: DateComponents) -> Date? { Date.from(c.year ?? 1, c.month ?? 1, c.day ?? 1, c.hour ?? 0, c.minute ?? 0, c.second ?? 0) }
  public func component(_ c: Component, from d: Date) -> Int {
    let p = d.parts
    switch c { case .year: return p.y; case .month: return p.mo; case .day: return p.d; case .hour: return p.h; case .minute: return p.mi; case .second: return p.s
    case .weekday: let days = Int((d.timeIntervalSince1970 / 86400).rounded(.down)); return ((days % 7) + 7 + 4) % 7 + 1
    case .weekOfYear: return 0 }
  }
  public func date(byAdding c: Component, value n: Int, to d: Date) -> Date? {
    let p = d.parts
    switch c {
    case .day: return d + Double(n) * 86400
    case .weekday: return d + Double(n) * 86400
    case .weekOfYear: return d + Double(n) * 604800
    case .hour: return d + Double(n) * 3600
    case .minute: return d + Double(n) * 60
    case .second: return d + Double(n)
    case .month, .year:
      let m = p.mo - 1 + (c == .month ? n : n * 12), y = p.y + (m >= 0 ? m / 12 : (m - 11) / 12), mo = ((m % 12) + 12) % 12 + 1
      let last = Date.from(mo == 12 ? y + 1 : y, mo == 12 ? 1 : mo + 1, 1, 0, 0, 0).addingTimeInterval(-86400).parts.d
      return Date.from(y, mo, min(p.d, last), p.h, p.mi, p.s)
    }
  }
  public func dateComponents(_ set: Set<Component>, from a: Date, to b: Date) -> DateComponents {
    var r = DateComponents(), left = b.timeIntervalSince(a)
    if set.contains(.day) { r.day = Int(left / 86400); left -= Double(r.day!) * 86400 }
    if set.contains(.hour) { r.hour = Int(left / 3600); left -= Double(r.hour!) * 3600 }
    if set.contains(.minute) { r.minute = Int(left / 60) }
    return r
  }
  public func isDate(_ a: Date, inSameDayAs b: Date) -> Bool { a.parts.y == b.parts.y && a.parts.mo == b.parts.mo && a.parts.d == b.parts.d }
}
public struct CocoaError: Error { public let message: String }
public protocol LocalizedError: Error { var errorDescription: String? { get } }
extension LocalizedError { public var errorDescription: String? { nil } }
extension Error { public var localizedDescription: String { (self as? any LocalizedError)?.errorDescription ?? "The operation couldn’t be completed. (\(type(of: self)))" } }

// ---------------------------------------------------------------- JSON
enum JSON {
  case null, bool(Bool), number(String), string(String), array([JSON]), object([(String, JSON)])
}
struct JSONParser {
  var s: [UInt8], i = 0
  func bad(_ m: String) -> DecodingError { .dataCorrupted(.init(codingPath: [], debugDescription: "The given data was not valid JSON. " + m)) }
  mutating func space() { while i < s.count, s[i] == 32 || (s[i] >= 9 && s[i] <= 13) { i += 1 } }
  mutating func all() throws -> JSON { let v = try value(); space(); if i < s.count { throw bad("Unexpected text after the value.") }; return v }
  mutating func value() throws -> JSON {
    space()
    guard i < s.count else { throw bad("Unexpected end of file.") }
    switch s[i] {
    case UInt8(ascii: "{"):
      i += 1; var o: [(String, JSON)] = []; space()
      if i < s.count, s[i] == UInt8(ascii: "}") { i += 1; return .object(o) }
      while true {
        space(); guard i < s.count, s[i] == UInt8(ascii: "\"") else { throw bad("A key must be text in quotes.") }
        let k = try string(); space()
        guard i < s.count, s[i] == UInt8(ascii: ":") else { throw bad("Missing ':' after a key.") }
        i += 1; o.append((k, try value())); space()
        guard i < s.count else { throw bad("Unexpected end of file.") }
        if s[i] == UInt8(ascii: ",") { i += 1; continue }
        if s[i] == UInt8(ascii: "}") { i += 1; return .object(o) }
        throw bad("Missing ',' in an object.")
      }
    case UInt8(ascii: "["):
      i += 1; var a: [JSON] = []; space()
      if i < s.count, s[i] == UInt8(ascii: "]") { i += 1; return .array(a) }
      while true {
        a.append(try value()); space()
        guard i < s.count else { throw bad("Unexpected end of file.") }
        if s[i] == UInt8(ascii: ",") { i += 1; continue }
        if s[i] == UInt8(ascii: "]") { i += 1; return .array(a) }
        throw bad("Missing ',' in an array.")
      }
    case UInt8(ascii: "\""): return .string(try string())
    default:
      let a = i
      while i < s.count, !",]} \n\r\t".utf8.contains(s[i]) { i += 1 }
      let w = String(decoding: s[a..<i], as: UTF8.self)
      switch w { case "true": return .bool(true); case "false": return .bool(false); case "null": return .null
      default: if Double(w) != nil { return .number(w) }; throw bad("Unexpected '\(w)'.") }
    }
  }
  mutating func string() throws -> String {
    i += 1; var out: [UInt8] = []
    while i < s.count {
      let c = s[i]; i += 1
      if c == UInt8(ascii: "\"") { return String(decoding: out, as: UTF8.self) }
      if c != UInt8(ascii: "\\") { out.append(c); continue }
      guard i < s.count else { break }
      let e = s[i]; i += 1
      switch e {
      case UInt8(ascii: "n"): out.append(10)
      case UInt8(ascii: "t"): out.append(9)
      case UInt8(ascii: "r"): out.append(13)
      case UInt8(ascii: "u"):
        guard i + 4 <= s.count, let u = UInt32(String(decoding: s[i..<i + 4], as: UTF8.self), radix: 16) else { throw bad("A broken \\u escape.") }
        i += 4; if let sc = Unicode.Scalar(u) { out += Array(String(Character(sc)).utf8) }
      default: out.append(e)
      }
    }
    throw bad("A text is not closed.")
  }
}
func snake(_ s: String) -> String { s.reduce("") { $0 + ($1.isUppercase ? "_" + $1.lowercased() : String($1)) } }
func camel(_ s: String) -> String { let p = s.split(separator: "_"); return p.isEmpty ? s : String(p[0]) + p.dropFirst().map { $0.prefix(1).uppercased() + $0.dropFirst() }.joined() }

public final class JSONEncoder {
  public struct OutputFormatting: OptionSet, Sendable { public let rawValue: Int; public init(rawValue: Int) { self.rawValue = rawValue }
    public static let prettyPrinted = Self(rawValue: 1), sortedKeys = Self(rawValue: 2), withoutEscapingSlashes = Self(rawValue: 4) }
  public enum KeyEncodingStrategy: Sendable { case useDefaultKeys, convertToSnakeCase }
  public enum DateEncodingStrategy: Sendable { case deferredToDate, iso8601, secondsSince1970 }
  public var outputFormatting: OutputFormatting = [], keyEncodingStrategy = KeyEncodingStrategy.useDefaultKeys, dateEncodingStrategy = DateEncodingStrategy.deferredToDate
  public init() {}
  public func encode<T: Encodable>(_ value: T) throws -> Data {
    let box = Box(); try put(value, box, []); return Data(text(box.json, 0).utf8)
  }
  func put<T: Encodable>(_ v: T, _ box: Box, _ path: [any CodingKey]) throws {
    if let d = v as? Date { switch dateEncodingStrategy { case .iso8601: box.set(.string(d.ISO8601Format())); return; case .secondsSince1970: box.set(.number(num(d.timeIntervalSince1970))); return; default: break } }
    if let u = v as? URL { box.set(.string(u.absoluteString)); return }
    if let d = v as? [String: any Encodable] { let o = Box(); o.isObject = true; for (k, x) in d { let b = Box(); try put(x, b, path); o.fields.append((k, b)) }; box.take(o); return }
    try v.encode(to: Enc(e: self, box: box, codingPath: path))
  }
  func text(_ j: JSON, _ depth: Int) -> String {
    let pretty = outputFormatting.contains(.prettyPrinted), nl = pretty ? "\n" + String(repeating: "  ", count: depth + 1) : "", end = pretty ? "\n" + String(repeating: "  ", count: depth) : ""
    switch j {
    case .null: return "null"
    case .bool(let b): return "\(b)"
    case .number(let n): return n
    case .string(let s): return quoted(s)
    case .array(let a): return a.isEmpty ? (pretty ? "[\n\n" + String(repeating: "  ", count: depth) + "]" : "[]") : "[" + a.map { nl + text($0, depth + 1) }.joined(separator: ",") + end + "]"
    case .object(let o):
      let f = outputFormatting.contains(.sortedKeys) ? o.sorted { $0.0 < $1.0 } : o
      return f.isEmpty ? "{}" : "{" + f.map { nl + quoted($0.0) + (pretty ? " : " : ":") + text($0.1, depth + 1) }.joined(separator: ",") + end + "}"
    }
  }
  func quoted(_ s: String) -> String {
    var o = "\""
    for c in s.unicodeScalars { switch c { case "\"": o += "\\\""; case "\\": o += "\\\\"; case "\n": o += "\\n"; case "\t": o += "\\t"; case "/": o += outputFormatting.contains(.withoutEscapingSlashes) ? "/" : "\\/"; default: o.unicodeScalars.append(c) } }
    return o + "\""
  }
}
func num(_ d: Double) -> String { d == d.rounded() && d.magnitude < 1e15 ? String(Int64(d)) : "\(d)" }
final class Box {
  var one: JSON?, isObject = false, isArray = false, fields: [(String, Box)] = [], items: [Box] = []
  func set(_ j: JSON) { one = j }
  func take(_ b: Box) { one = b.one; isObject = b.isObject; isArray = b.isArray; fields = b.fields; items = b.items }
  var json: JSON { one ?? (isArray ? .array(items.map(\.json)) : .object(fields.map { ($0.0, $0.1.json) })) }
}
struct Enc: Encoder {
  let e: JSONEncoder, box: Box
  var codingPath: [any CodingKey]
  var userInfo: [CodingUserInfoKey: Any] { [:] }
  func container<K: CodingKey>(keyedBy: K.Type) -> KeyedEncodingContainer<K> { box.isObject = true; return KeyedEncodingContainer(EncKeyed<K>(e: e, box: box, codingPath: codingPath)) }
  func unkeyedContainer() -> any UnkeyedEncodingContainer { box.isArray = true; return EncList(e: e, box: box, codingPath: codingPath) }
  func singleValueContainer() -> any SingleValueEncodingContainer { EncOne(e: e, box: box, codingPath: codingPath) }
}
struct EncKeyed<Key: CodingKey>: KeyedEncodingContainerProtocol {
  let e: JSONEncoder, box: Box
  var codingPath: [any CodingKey]
  func slot(_ k: any CodingKey) -> Box { let b = Box(); let n = e.keyEncodingStrategy == .convertToSnakeCase ? snake(k.stringValue) : k.stringValue; box.fields.removeAll { $0.0 == n }; box.fields.append((n, b)); return b }
  mutating func encodeNil(forKey k: Key) throws { slot(k).set(.null) }
  mutating func encode<T: Encodable>(_ v: T, forKey k: Key) throws { try e.put(v, slot(k), codingPath + [k]) }
  mutating func nestedContainer<N: CodingKey>(keyedBy: N.Type, forKey k: Key) -> KeyedEncodingContainer<N> { let b = slot(k); b.isObject = true; return KeyedEncodingContainer(EncKeyed<N>(e: e, box: b, codingPath: codingPath + [k])) }
  mutating func nestedUnkeyedContainer(forKey k: Key) -> any UnkeyedEncodingContainer { let b = slot(k); b.isArray = true; return EncList(e: e, box: b, codingPath: codingPath + [k]) }
  mutating func superEncoder() -> any Encoder { Enc(e: e, box: box, codingPath: codingPath) }
  mutating func superEncoder(forKey k: Key) -> any Encoder { Enc(e: e, box: slot(k), codingPath: codingPath + [k]) }
}
struct EncList: UnkeyedEncodingContainer {
  let e: JSONEncoder, box: Box
  var codingPath: [any CodingKey]
  var count: Int { box.items.count }
  func slot() -> Box { let b = Box(); box.items.append(b); return b }
  mutating func encodeNil() throws { slot().set(.null) }
  mutating func encode<T: Encodable>(_ v: T) throws { try e.put(v, slot(), codingPath) }
  mutating func nestedContainer<N: CodingKey>(keyedBy: N.Type) -> KeyedEncodingContainer<N> { let b = slot(); b.isObject = true; return KeyedEncodingContainer(EncKeyed<N>(e: e, box: b, codingPath: codingPath)) }
  mutating func nestedUnkeyedContainer() -> any UnkeyedEncodingContainer { let b = slot(); b.isArray = true; return EncList(e: e, box: b, codingPath: codingPath) }
  mutating func superEncoder() -> any Encoder { Enc(e: e, box: slot(), codingPath: codingPath) }
}
struct EncOne: SingleValueEncodingContainer {
  let e: JSONEncoder, box: Box
  var codingPath: [any CodingKey]
  mutating func encodeNil() throws { box.set(.null) }
  mutating func encode(_ v: Bool) throws { box.set(.bool(v)) }
  mutating func encode(_ v: String) throws { box.set(.string(v)) }
  mutating func encode(_ v: Double) throws { if !v.isFinite { throw EncodingError.invalidValue(v, .init(codingPath: codingPath, debugDescription: "Unable to encode \(v) directly in JSON.")) }; box.set(.number(num(v))) }
  mutating func encode(_ v: Float) throws { box.set(.number(num(Double("\(v)")!))) }
  mutating func encode(_ v: Int) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: Int8) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: Int16) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: Int32) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: Int64) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: UInt) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: UInt8) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: UInt16) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: UInt32) throws { box.set(.number("\(v)")) }
  mutating func encode(_ v: UInt64) throws { box.set(.number("\(v)")) }
  mutating func encode<T: Encodable>(_ v: T) throws { try e.put(v, box, codingPath) }
}

public final class JSONDecoder {
  public enum KeyDecodingStrategy: Sendable { case useDefaultKeys, convertFromSnakeCase }
  public enum DateDecodingStrategy: Sendable { case deferredToDate, iso8601, secondsSince1970 }
  public var keyDecodingStrategy = KeyDecodingStrategy.useDefaultKeys, dateDecodingStrategy = DateDecodingStrategy.deferredToDate
  public init() {}
  public func decode<T: Decodable>(_ type: T.Type, from data: Data) throws -> T {
    var p = JSONParser(s: data.bytes); return try make(type, try p.all(), [])
  }
  func make<T: Decodable>(_ type: T.Type, _ j: JSON, _ path: [any CodingKey]) throws -> T {
    let ctx = { (m: String) in DecodingError.Context(codingPath: path, debugDescription: m) }
    if type == Date.self {
      switch (dateDecodingStrategy, j) {
      case (.iso8601, .string(let s)): if let d = Date.iso(s) { return d as! T }; throw DecodingError.dataCorrupted(ctx("Expected date string to be ISO8601-formatted."))
      case (.secondsSince1970, .number(let n)): return Date(timeIntervalSince1970: Double(n)!) as! T
      default: break }
    }
    if type == URL.self, case .string(let s) = j { if let u = URL(string: s) { return u as! T }; throw DecodingError.dataCorrupted(ctx("Invalid URL string.")) }
    return try T(from: Dec(d: self, j: j, codingPath: path))
  }
}
struct Dec: Decoder {
  let d: JSONDecoder, j: JSON
  var codingPath: [any CodingKey]
  var userInfo: [CodingUserInfoKey: Any] { [:] }
  func wrong(_ t: Any.Type, _ want: String) -> DecodingError {
    let got = switch j { case .null: "null"; case .bool: "bool"; case .number: "number"; case .string: "a string"; case .array: "an array"; case .object: "a dictionary" }
    let c = DecodingError.Context(codingPath: codingPath, debugDescription: "Expected to decode \(want) but found \(got) instead.")
    if case .null = j { return .valueNotFound(t, c) }
    return .typeMismatch(t, c)
  }
  func container<K: CodingKey>(keyedBy: K.Type) throws -> KeyedDecodingContainer<K> {
    guard case .object(let o) = j else { throw wrong([String: Any].self, "Dictionary<String, Any>") }
    return KeyedDecodingContainer(DecKeyed<K>(d: d, o: Dictionary(o.map { (d.keyDecodingStrategy == .convertFromSnakeCase ? camel($0.0) : $0.0, $0.1) }, uniquingKeysWith: { $1 }), codingPath: codingPath))
  }
  func unkeyedContainer() throws -> any UnkeyedDecodingContainer { guard case .array(let a) = j else { throw wrong([Any].self, "Array<Any>") }; return DecList(d: d, a: a, codingPath: codingPath) }
  func singleValueContainer() throws -> any SingleValueDecodingContainer { DecOne(dec: self) }
}
struct DecKeyed<Key: CodingKey>: KeyedDecodingContainerProtocol {
  let d: JSONDecoder, o: [String: JSON]
  var codingPath: [any CodingKey]
  var allKeys: [Key] { o.keys.sorted().compactMap { Key(stringValue: $0) } }
  func contains(_ k: Key) -> Bool { o[k.stringValue] != nil }
  func at(_ k: Key) throws -> JSON { guard let j = o[k.stringValue] else { throw DecodingError.keyNotFound(k, .init(codingPath: codingPath, debugDescription: "No value associated with key \(k) (\"\(k.stringValue)\").")) }; return j }
  func decodeNil(forKey k: Key) throws -> Bool { if case .null = try at(k) { return true }; return false }
  func decode<T: Decodable>(_ t: T.Type, forKey k: Key) throws -> T { try d.make(t, try at(k), codingPath + [k]) }
  func nestedContainer<N: CodingKey>(keyedBy t: N.Type, forKey k: Key) throws -> KeyedDecodingContainer<N> { try Dec(d: d, j: try at(k), codingPath: codingPath + [k]).container(keyedBy: t) }
  func nestedUnkeyedContainer(forKey k: Key) throws -> any UnkeyedDecodingContainer { try Dec(d: d, j: try at(k), codingPath: codingPath + [k]).unkeyedContainer() }
  func superDecoder() throws -> any Decoder { Dec(d: d, j: .object(Array(o).map { ($0.key, $0.value) }), codingPath: codingPath) }
  func superDecoder(forKey k: Key) throws -> any Decoder { Dec(d: d, j: try at(k), codingPath: codingPath + [k]) }
}
struct Index: CodingKey { let i: Int; var intValue: Int? { i }; var stringValue: String { "Index \(i)" }; init(_ i: Int) { self.i = i }; init?(intValue: Int) { i = intValue }; init?(stringValue: String) { nil } }
struct DecList: UnkeyedDecodingContainer {
  let d: JSONDecoder, a: [JSON]
  var codingPath: [any CodingKey], currentIndex = 0
  init(d: JSONDecoder, a: [JSON], codingPath: [any CodingKey]) { self.d = d; self.a = a; self.codingPath = codingPath }
  var count: Int? { a.count }
  var isAtEnd: Bool { currentIndex >= a.count }
  mutating func next() throws -> JSON { if isAtEnd { throw DecodingError.valueNotFound(Any.self, .init(codingPath: codingPath, debugDescription: "Unkeyed container is at end.")) }; currentIndex += 1; return a[currentIndex - 1] }
  mutating func decodeNil() throws -> Bool { if !isAtEnd, case .null = a[currentIndex] { currentIndex += 1; return true }; return false }
  mutating func decode<T: Decodable>(_ t: T.Type) throws -> T { let p = codingPath + [Index(currentIndex)]; return try d.make(t, try next(), p) }
  mutating func nestedContainer<N: CodingKey>(keyedBy t: N.Type) throws -> KeyedDecodingContainer<N> { try Dec(d: d, j: try next(), codingPath: codingPath).container(keyedBy: t) }
  mutating func nestedUnkeyedContainer() throws -> any UnkeyedDecodingContainer { try Dec(d: d, j: try next(), codingPath: codingPath).unkeyedContainer() }
  mutating func superDecoder() throws -> any Decoder { Dec(d: d, j: try next(), codingPath: codingPath) }
}
struct DecOne: SingleValueDecodingContainer {
  let dec: Dec
  var codingPath: [any CodingKey] { dec.codingPath }
  func decodeNil() -> Bool { if case .null = dec.j { return true }; return false }
  func decode(_ t: Bool.Type) throws -> Bool { if case .bool(let b) = dec.j { return b }; throw dec.wrong(t, "Bool") }
  func decode(_ t: String.Type) throws -> String { if case .string(let s) = dec.j { return s }; throw dec.wrong(t, "String") }
  func decode(_ t: Double.Type) throws -> Double { if case .number(let n) = dec.j { return Double(n)! }; throw dec.wrong(t, "Double") }
  func decode(_ t: Float.Type) throws -> Float { if case .number(let n) = dec.j { return Float(n)! }; throw dec.wrong(t, "Float") }
  func whole<I: FixedWidthInteger>(_ t: I.Type) throws -> I {
    guard case .number(let n) = dec.j else { throw dec.wrong(t, "\(t)") }
    if let i = I(n) ?? Double(n).flatMap({ I(exactly: $0) }) { return i }
    throw DecodingError.dataCorrupted(.init(codingPath: codingPath, debugDescription: "Number \(n) is not representable in Swift."))
  }
  func decode(_ t: Int.Type) throws -> Int { try whole(t) }
  func decode(_ t: Int8.Type) throws -> Int8 { try whole(t) }
  func decode(_ t: Int16.Type) throws -> Int16 { try whole(t) }
  func decode(_ t: Int32.Type) throws -> Int32 { try whole(t) }
  func decode(_ t: Int64.Type) throws -> Int64 { try whole(t) }
  func decode(_ t: UInt.Type) throws -> UInt { try whole(t) }
  func decode(_ t: UInt8.Type) throws -> UInt8 { try whole(t) }
  func decode(_ t: UInt16.Type) throws -> UInt16 { try whole(t) }
  func decode(_ t: UInt32.Type) throws -> UInt32 { try whole(t) }
  func decode(_ t: UInt64.Type) throws -> UInt64 { try whole(t) }
  func decode<T: Decodable>(_ t: T.Type) throws -> T { try dec.d.make(t, dec.j, codingPath) }
}
