window.LESSONS.push({
  id: 'codable',
  title: 'Codable and JSON',
  summary: 'Pack a value into text, and unpack it safely.',
  sections: [
    {
      heading: 'One word is enough',
      html: `
        <p><code>Codable</code> means <code>Encodable</code> and <code>Decodable</code>. If all properties are <code>Codable</code>, the compiler writes everything itself. <code>JSONEncoder</code> and <code>JSONDecoder</code> come from Foundation.</p>`,
      examples: [
        { code: sw`
import Foundation

struct Ferry: Codable {
    var name: String
    var seats: Int
    var piers: [Int]
}
let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
let data = try encoder.encode(Ferry(name: "Heron", seats: 4, piers: [1, 4]))
print(String(decoding: data, as: UTF8.self))

let json = #"{"name": "Tern", "seats": 9, "piers": []}"#
let ferry = try JSONDecoder().decode(Ferry.self, from: Data(json.utf8))
print(ferry)` }
      ]
    },
    {
      heading: 'What is missing, what is extra',
      html: `
        <p>Unknown keys are ignored. A missing key is an error, unless the property is <b>optional</b>. A default value does not help here: the generated <code>init(from:)</code> still insists on the key.</p>`,
      examples: [
        { code: sw`
import Foundation

struct Boat: Decodable { let name: String; let captain: String? }
let decoder = JSONDecoder()
print(try decoder.decode(Boat.self, from: Data(#"{"name": "Tern", "colour": "red"}"#.utf8)))
do {
    _ = try decoder.decode(Boat.self, from: Data(#"{"captain": "Ada"}"#.utf8))
} catch let DecodingError.keyNotFound(key, _) {
    print("missing:", key.stringValue)
}` }
      ]
    },
    {
      heading: 'Different names',
      html: `
        <p><code>CodingKeys</code> says what a property is called in JSON. For <code>snake_case</code> everywhere, a strategy is enough.</p>`,
      examples: [
        { code: sw`
import Foundation

struct Trip: Codable {
    let id: Int
    let departure: String
    enum CodingKeys: String, CodingKey {
        case id = "trip_id"
        case departure
    }
}
print(try JSONDecoder().decode(Trip.self, from: Data(#"{"trip_id": 7, "departure": "08:15"}"#.utf8)))

struct Guest: Decodable { let firstName: String }
let decoder = JSONDecoder()
decoder.keyDecodingStrategy = .convertFromSnakeCase
print(try decoder.decode(Guest.self, from: Data(#"{"first_name": "Ada"}"#.utf8)))` }
      ]
    },
    {
      heading: 'Four errors',
      html: `
        <p><code>DecodingError</code> tells you exactly what was wrong and where. Never throw that away with <code>try?</code> while you are still developing.</p>`,
      examples: [
        { code: sw`
import Foundation

struct Berth: Decodable { let pier: Int }
struct Plan: Decodable { let berths: [Berth] }
func problem(_ json: String) -> String {
    do { _ = try JSONDecoder().decode(Plan.self, from: Data(json.utf8)); return "fine" }
    catch let DecodingError.typeMismatch(type, c) { return "not a \(type) at \(c.codingPath.map(\.stringValue))" }
    catch let DecodingError.keyNotFound(key, c) { return "no \(key.stringValue) at \(c.codingPath.map(\.stringValue))" }
    catch let DecodingError.valueNotFound(type, _) { return "null instead of \(type)" }
    catch DecodingError.dataCorrupted { return "this is not JSON" }
    catch { return "\(error)" }
}
print(problem(#"{"berths": [{"pier": 1}, {"pier": "two"}]}"#))
print(problem(#"{"berths": [{}]}"#))
print(problem(#"{"berths": null}"#))
print(problem("<html>"))` }
      ]
    },
    {
      heading: 'By hand',
      html: `
        <p>If the outside looks quite different from your type, write <code>init(from:)</code> yourself. Here a missing number becomes 0, and a list inside is flattened.</p>
        <p>Enums with a raw value are <code>Codable</code> too: <code>enum Kind: String, Codable</code>.</p>`,
      examples: [
        { code: sw`
import Foundation

struct Port: Decodable {
    let name: String, depth: Int, boats: [String]
    enum Keys: String, CodingKey { case name, depth, harbour }
    enum Inner: String, CodingKey { case boats }

    init(from decoder: any Decoder) throws {
        let c = try decoder.container(keyedBy: Keys.self)
        name = try c.decode(String.self, forKey: .name)
        depth = try c.decodeIfPresent(Int.self, forKey: .depth) ?? 0
        let inner = try c.nestedContainer(keyedBy: Inner.self, forKey: .harbour)
        boats = try inner.decode([String].self, forKey: .boats)
    }
}
let json = #"{"name": "Bergen", "harbour": {"boats": ["Heron", "Tern"]}}"#
print(try JSONDecoder().decode(Port.self, from: Data(json.utf8)))` }
      ],
      tip: 'In this page, a small stand-in for Foundation does the work. It follows the real one, but the texts of errors may differ a little.'
    }
  ],
  exercises: [
    {
      id: 'cd-read',
      title: 'Read the weather',
      instructions: `<p>Define <code>Weather</code>, so that this JSON can be read. <code>wind</code> may be missing. <code>{"city": "Bergen", "temperature": 7.5, "wind": 12}</code></p>`,
      starter: sw`
import Foundation

func read(_ json: String) throws -> Weather {
    try JSONDecoder().decode(Weather.self, from: Data(json.utf8))
}`,
      hint: 'temperature is a Double, wind an Int?',
      solution: sw`
import Foundation

struct Weather: Decodable {
    let city: String
    let temperature: Double
    let wind: Int?
}
func read(_ json: String) throws -> Weather {
    try JSONDecoder().decode(Weather.self, from: Data(json.utf8))
}`,
      tests: sw`
test("all three") { let w = try read(#"{"city": "Bergen", "temperature": 7.5, "wind": 12}"#); expect(w.city, "Bergen"); expect(w.temperature, 7.5); expect(w.wind, 12) }
test("no wind") { let w = try read(#"{"city": "Oslo", "temperature": -3}"#); expect(w.wind == nil, "There was no wind."); expect(w.temperature, -3) }`
    },
    {
      id: 'cd-keys',
      title: 'Other people\'s names',
      instructions: `<p>The service sends <code>ferry_name</code> and <code>is_late</code>. Your properties are called <code>name</code> and <code>isLate</code>. Do not rename them.</p>`,
      starter: sw`
import Foundation

struct Status: Codable, Equatable {
    let name: String
    let isLate: Bool
}`,
      hint: 'enum CodingKeys: String, CodingKey { case name = "ferry_name" … }',
      solution: sw`
import Foundation

struct Status: Codable, Equatable {
    let name: String
    let isLate: Bool
    enum CodingKeys: String, CodingKey {
        case name = "ferry_name"
        case isLate = "is_late"
    }
}`,
      tests: sw`
test("reading") { expect(try JSONDecoder().decode(Status.self, from: Data(#"{"ferry_name": "Heron", "is_late": true}"#.utf8)), Status(name: "Heron", isLate: true)) }
test("writing") { let e = JSONEncoder(); e.outputFormatting = .sortedKeys; expect(String(decoding: try e.encode(Status(name: "A", isLate: false)), as: UTF8.self), #"{"ferry_name":"A","is_late":false}"#) }`
    }
  ],
  quiz: [
    { q: 'A key is missing in the JSON. When is that all right?', options: ['When the property has a default value', 'When the property is optional', 'Always', 'Never'], answer: 1, explain: 'For other cases, write <code>init(from:)</code> with <code>decodeIfPresent</code>.' },
    { q: 'What are <code>CodingKeys</code> for?', options: ['For encryption', 'To say what properties are called in JSON', 'For sorting', 'For passwords'], answer: 1, explain: 'Properties that you leave out are not packed.' },
    { q: 'The JSON contains a key you do not know. What happens?', options: ['An error', 'It is ignored', 'A warning', 'The program stops'], answer: 1, explain: 'So a service can add something without breaking old apps.' },
    { q: 'Why is <code>try?</code> a bad idea when decoding during development?', options: ['It is slow', 'You lose the precise message that says which field is wrong', 'It does not compile', 'It changes the JSON'], answer: 1, explain: '<code>DecodingError</code> contains the way to the field.' }
  ],
  project: {
    id: 'cd-events',
    title: 'Project: a list with different things',
    instructions: `<p>A harbour service sends a list of events. The <code>type</code> decides what else is inside:</p>
      <p><code>[{"type": "arrival", "boat": "Heron", "pier": 4}, {"type": "weather", "wind": 12}, {"type": "party"}]</code></p>
      <ul><li><code>enum Event: Decodable, Equatable</code>: <code>arrival(boat: String, pier: Int)</code>, <code>weather(wind: Int)</code> and <code>unknown(String)</code> for types you do not know (your app must not break when something new comes)</li><li>also <code>Encodable</code>, in the same form as above</li><li><code>func load(_ json: String) -&gt; Result&lt;[Event], LoadError&gt;</code>: <code>notJSON</code>, or <code>badField("1.pier")</code>: the way to the wrong or missing field, joined by dots. For places in a list, the number counts.</li></ul>`,
    starter: sw`
import Foundation

enum LoadError: Error, Equatable {
    case notJSON
    case badField(String)
}`,
    hint: 'In codingPath, a place in a list has intValue: c.codingPath.map { $0.intValue.map(String.init) ?? $0.stringValue }. For keyNotFound, append the key itself.',
    solution: sw`
import Foundation

enum LoadError: Error, Equatable {
    case notJSON
    case badField(String)
}
enum Event: Codable, Equatable {
    case arrival(boat: String, pier: Int)
    case weather(wind: Int)
    case unknown(String)

    enum Keys: String, CodingKey { case type, boat, pier, wind }

    init(from decoder: any Decoder) throws {
        let c = try decoder.container(keyedBy: Keys.self)
        let type = try c.decode(String.self, forKey: .type)
        switch type {
        case "arrival":
            self = .arrival(boat: try c.decode(String.self, forKey: .boat), pier: try c.decode(Int.self, forKey: .pier))
        case "weather":
            self = .weather(wind: try c.decode(Int.self, forKey: .wind))
        default:
            self = .unknown(type)
        }
    }
    func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: Keys.self)
        switch self {
        case .arrival(let boat, let pier):
            try c.encode("arrival", forKey: .type)
            try c.encode(boat, forKey: .boat)
            try c.encode(pier, forKey: .pier)
        case .weather(let wind):
            try c.encode("weather", forKey: .type)
            try c.encode(wind, forKey: .wind)
        case .unknown(let type):
            try c.encode(type, forKey: .type)
        }
    }
}
func way(_ path: [any CodingKey]) -> String {
    path.map { $0.intValue.map(String.init) ?? $0.stringValue }.joined(separator: ".")
}
func load(_ json: String) -> Result<[Event], LoadError> {
    do {
        return .success(try JSONDecoder().decode([Event].self, from: Data(json.utf8)))
    } catch let DecodingError.keyNotFound(key, c) {
        return .failure(.badField(way(c.codingPath + [key])))
    } catch let DecodingError.typeMismatch(_, c) {
        return .failure(.badField(way(c.codingPath)))
    } catch let DecodingError.valueNotFound(_, c) {
        return .failure(.badField(way(c.codingPath)))
    } catch {
        return .failure(.notJSON)
    }
}`,
    tests: sw`
let good = #"[{"type": "arrival", "boat": "Heron", "pier": 4}, {"type": "weather", "wind": 12}, {"type": "party"}]"#
test("reading") { expect(try load(good).get(), [.arrival(boat: "Heron", pier: 4), .weather(wind: 12), .unknown("party")]) }
test("there and back") { let all = try load(good).get(); let text = String(decoding: try JSONEncoder().encode(all), as: UTF8.self); expect(try load(text).get(), all) }
test("mistakes") { expect(load("hello"), .failure(.notJSON)); expect(load(#"[{"type": "weather", "wind": 1}, {"type": "arrival", "boat": "A"}]"#), .failure(.badField("1.pier"))); expect(load(#"[{"type": "weather", "wind": "strong"}]"#), .failure(.badField("0.wind"))); expect(load("[{}]"), .failure(.badField("0.type"))) }`
  }
});
