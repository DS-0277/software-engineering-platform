window.LESSONS.push({
  id: 'foundation',
  title: 'Foundation Essentials',
  summary: 'Dates, files, addresses and texts: the toolbox next to the language.',
  sections: [
    {
      heading: 'What Foundation is',
      html: `
        <p>The standard library has numbers, texts and collections. <b>Foundation</b> adds dates, files, addresses, JSON, formatting and network. It is there on Apple's systems, on Linux, Windows and Android, since Swift 6 largely rewritten in Swift itself.</p>
        <p>This page uses a small stand-in with the most important parts. Files, network and languages are missing, so those programs are only shown.</p>`
    },
    {
      heading: 'Dates are points in time',
      html: `
        <p>A <code>Date</code> is a moment, the same for the whole world. Only a <code>Calendar</code> with a time zone makes "Tuesday, 24 December" of it.</p>
        <p><b>Never calculate with 86,400 seconds for a day.</b> When the clocks change, a day has 23 or 25 hours. The calendar knows this.</p>`,
      examples: [
        { code: sw`
import Foundation

var calendar = Calendar(identifier: .gregorian)
calendar.timeZone = .gmt
let start = calendar.date(from: DateComponents(year: 2026, month: 2, day: 27, hour: 22))!
print(start.ISO8601Format())

let later = calendar.date(byAdding: .day, value: 3, to: start)!
print(calendar.component(.month, from: later), calendar.component(.day, from: later))
let gap = calendar.dateComponents([.day, .hour], from: start, to: later)
print(gap.day!, "days", gap.hour!, "hours")` }
      ]
    },
    {
      heading: 'Showing something to people',
      html: `
        <p>Every country writes dates, numbers and prices differently. <code>formatted</code> does it correctly for the user's settings.</p>
        <p>For machines (files, services), use <code>ISO8601Format()</code> instead: it is always the same.</p>`,
      examples: [
        { caption: 'The output depends on the language of the device', noRun: true, code: sw`
let price = 1299.5
print(price.formatted(.currency(code: "NOK")))          // NOK 1,299.50
print(Date.now.formatted(date: .long, time: .shortened)) // December 24, 2026 at 8:15 AM
print(["Ada", "Bo", "Cleo"].formatted(.list(type: .and))) // Ada, Bo, and Cleo
print(Date.now.addingTimeInterval(-3600).formatted(.relative(presentation: .named))) // 1 hour ago` }
      ]
    },
    {
      heading: 'Texts and numbers',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
import Foundation

let line = "  Heron; 4; 60.5  "
let parts = line.trimmingCharacters(in: .whitespaces).components(separatedBy: "; ")
print(parts)
print(String(format: "%05.1f | %3d | %@", 60.549, 4, "kr"))
print("harbour of bergen".capitalized)
print(UUID().uuidString.count)` }
      ]
    },
    {
      heading: 'Addresses and files',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
import Foundation

let url = URL(string: "https://harbour.example/ferries/list.json?day=2#top")!
print(url.host()!, url.path(), url.pathExtension, url.query!)
print(URL(string: "https://harbour.example")!.appending(path: "ferries").absoluteString)` },
        { caption: 'Files and network, in a real project', noRun: true, code: sw`
let folder = URL.documentsDirectory
let file = folder.appending(path: "ferries.json")
try Data("[]".utf8).write(to: file, options: .atomic)
let text = try String(contentsOf: file, encoding: .utf8)

let (data, response) = try await URLSession.shared.data(from: url)
guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw LoadError.server }` }
      ],
      tip: 'On Linux and small devices, <code>import FoundationEssentials</code> is enough for much of it, and it makes the program a lot smaller, because the language data is left out.'
    }
  ],
  exercises: [
    {
      id: 'fo-days',
      title: 'How many days?',
      instructions: `<p>Write <code>days(from:to:)</code> for two texts such as <code>2026-02-27</code> (add <code>T00:00:00Z</code> to read them). Use the calendar, not seconds. A wrong text gives <code>nil</code>.</p>`,
      starter: sw`
import Foundation

func days(from a: String, to b: String) -> Int? {
    nil
}`,
      hint: 'try? Date(a + "T00:00:00Z", strategy: .iso8601), then calendar.dateComponents([.day], from:, to:).day',
      solution: sw`
import Foundation

func days(from a: String, to b: String) -> Int? {
    func read(_ text: String) -> Date? { try? Date(text + "T00:00:00Z", strategy: .iso8601) }
    guard let start = read(a), let end = read(b) else { return nil }
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = .gmt
    return calendar.dateComponents([.day], from: start, to: end).day
}`,
      tests: sw`
test("over the end of a month") { expect(days(from: "2026-02-27", to: "2026-03-02"), 3); expect(days(from: "2028-02-27", to: "2028-03-02"), 4) }
test("backwards and wrong") { expect(days(from: "2026-01-02", to: "2026-01-01"), -1); expect(days(from: "soon", to: "2026-01-01") == nil, "soon is not a date.") }`
    },
    {
      id: 'fo-table',
      title: 'A neat table',
      instructions: `<p>Write <code>row(_ name: String, _ kr: Double) -&gt; String</code>: the name filled up to 8 characters on the right, then the price with two decimals, 8 wide and aligned to the right: <code>Tea        25.00</code>.</p>`,
      starter: sw`
import Foundation

func row(_ name: String, _ kr: Double) -> String {
    ""
}`,
      hint: 'name + String(repeating: " ", count: max(0, 8 - name.count)) + String(format: "%8.2f", kr)',
      solution: sw`
import Foundation

func row(_ name: String, _ kr: Double) -> String {
    name + String(repeating: " ", count: max(0, 8 - name.count)) + String(format: "%8.2f", kr)
}`,
      tests: sw`
test("two rows") { expect(row("Tea", 25), "Tea        25.00"); expect(row("Juice", 1234.5), "Juice    1234.50") }`
    }
  ],
  quiz: [
    { q: 'What is a <code>Date</code>?', options: ['A day in a calendar', 'A moment, the same in every time zone', 'A text', 'A number of days'], answer: 1, explain: 'Only the calendar makes a day and an hour of it.' },
    { q: 'Tomorrow at the same time: how?', options: ['Add 86,400 seconds', '<code>calendar.date(byAdding: .day, value: 1, to: date)</code>', 'Change the text', '<code>date + 1</code>'], answer: 1, explain: 'Because of the clock change, not every day has 24 hours.' },
    { q: 'Which format belongs into a file or a request to a server?', options: ['<code>formatted()</code>', 'ISO 8601', 'The user\'s format', 'It does not matter'], answer: 1, explain: 'It is the same everywhere and can be read again.' },
    { q: 'What is <code>FoundationEssentials</code>?', options: ['A course', 'The smaller part of Foundation without language data', 'An old version', 'Only for the iPhone'], answer: 1, explain: 'It makes programs for Linux and the web much smaller.' }
  ],
  project: {
    id: 'fo-timetable',
    title: 'Project: the next departures',
    instructions: `<p>A ferry leaves at fixed times every day (all times are UTC). Write <code>struct Timetable</code> with <code>init(times: [String])</code> (<code>"08:15"</code>; wrong ones are left out, the order does not matter) and:</p>
      <ul><li><code>next(after date: Date, count: Int) -&gt; [Date]</code>: the next departures, over midnight if necessary. A departure at exactly this time does not count.</li><li><code>text(for date: Date, now: Date) -&gt; String</code>: <code>08:15 (in 45 min)</code>, from an hour on <code>09:15 (in 1 h 45 min)</code>, on a later day <code>08:15 (tomorrow)</code></li></ul>`,
    starter: sw`
import Foundation

struct Timetable {
}`,
    hint: 'Store minutes since midnight, sorted. calendar.date(from: components of the day) gives midnight; go through the days until you have enough. Without any times, return [].',
    solution: sw`
import Foundation

struct Timetable {
    private let minutes: [Int]
    private var calendar: Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .gmt
        return c
    }
    init(times: [String]) {
        minutes = times.compactMap { text in
            let p = text.split(separator: ":").compactMap { Int($0) }
            guard p.count == 2, (0...23).contains(p[0]), (0...59).contains(p[1]) else { return nil }
            return p[0] * 60 + p[1]
        }.sorted()
    }
    private func midnight(_ date: Date) -> Date {
        calendar.date(from: DateComponents(year: calendar.component(.year, from: date), month: calendar.component(.month, from: date), day: calendar.component(.day, from: date)))!
    }
    func next(after date: Date, count: Int) -> [Date] {
        guard !minutes.isEmpty else { return [] }
        var found: [Date] = [], day = midnight(date)
        while found.count < count {
            for m in minutes {
                let time = calendar.date(byAdding: .minute, value: m, to: day)!
                if time > date && found.count < count { found.append(time) }
            }
            day = calendar.date(byAdding: .day, value: 1, to: day)!
        }
        return found
    }
    func text(for date: Date, now: Date) -> String {
        let clock = String(format: "%02d:%02d", calendar.component(.hour, from: date), calendar.component(.minute, from: date))
        guard calendar.isDate(date, inSameDayAs: now) else { return "\(clock) (tomorrow)" }
        let wait = Int(date.timeIntervalSince(now)) / 60
        return wait < 60 ? "\(clock) (in \(wait) min)" : "\(clock) (in \(wait / 60) h \(wait % 60) min)"
    }
}`,
    tests: sw`
func at(_ s: String) -> Date { try! Date("2026-12-31T" + s + ":00Z", strategy: .iso8601) }
let t = Timetable(times: ["17:30", "08:15", "25:00", "x"])
test("today and tomorrow") { expect(t.next(after: at("07:30"), count: 3).map { $0.ISO8601Format() }, ["2026-12-31T08:15:00Z", "2026-12-31T17:30:00Z", "2027-01-01T08:15:00Z"]); expect(t.next(after: at("08:15"), count: 1).map { $0.ISO8601Format() }, ["2026-12-31T17:30:00Z"]) }
test("texts") { let now = at("07:30"); let n = t.next(after: now, count: 3); expect(n.map { t.text(for: $0, now: now) }, ["08:15 (in 45 min)", "17:30 (in 10 h 0 min)", "08:15 (tomorrow)"]) }
test("no times") { expect(Timetable(times: []).next(after: at("07:30"), count: 2), []) }`
  }
});
