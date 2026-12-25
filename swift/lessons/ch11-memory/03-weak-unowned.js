window.LESSONS.push({
  id: 'weak-unowned',
  title: 'weak and unowned',
  summary: 'Ropes that do not count.',
  sections: [
    {
      heading: 'weak: I know you, but I do not hold you',
      html: `
        <p>A <code>weak</code> reference does not count. The object may go away although you still have it. Then the reference becomes <code>nil</code> by itself. That is why it is always an optional.</p>`,
      examples: [
        { code: sw`
final class Captain {
    let name = "Ada"
    var boat: Boat?
    deinit { print("captain gone") }
}
final class Boat {
    weak var captain: Captain?          // does not count
    deinit { print("boat gone") }
}
var ada: Captain? = Captain()
var heron: Boat? = Boat()
ada?.boat = heron
heron?.captain = ada
print(heron?.captain?.name ?? "nobody")
ada = nil
print(heron?.captain?.name ?? "nobody")
heron = nil` }
      ]
    },
    {
      heading: 'Which side is weak?',
      html: `
        <p>Ask: <b>who owns whom?</b> The owner holds strongly, and the way back is weak. The folder owns its files, so the file's <code>folder</code> is weak. A screen owns its button, so the button's <code>delegate</code> is weak.</p>
        <p><code>weak</code> works only for classes. That is why the protocol says <code>AnyObject</code>.</p>`,
      examples: [
        { code: sw`
protocol GateDelegate: AnyObject { func gateOpened(_ n: Int) }
final class Gate {
    weak var delegate: (any GateDelegate)?
    func open() { delegate?.gateOpened(4) }
}
final class Office: GateDelegate {
    let gate = Gate()                              // the office owns the gate
    init() { gate.delegate = self }
    func gateOpened(_ n: Int) { print("gate \(n) is open") }
    deinit { print("office closed") }
}
var office: Office? = Office()
office?.gate.open()
office = nil` }
      ]
    },
    {
      heading: 'unowned: you certainly live longer than me',
      html: `
        <p><code>unowned</code> does not count either, but it is no optional. You promise that the other object is there as long as you use it. If the promise is broken, the program stops.</p>`,
      examples: [
        { code: sw`
final class Guest {
    let name: String
    var card: Card?
    init(name: String) { self.name = name; card = Card(owner: self) }
    deinit { print("\(name) leaves") }
}
final class Card {
    unowned let owner: Guest                 // a card never exists without its guest
    init(owner: Guest) { self.owner = owner }
    deinit { print("card destroyed") }
}
var guest: Guest? = Guest(name: "Ada")
print(guest?.card?.owner.name ?? "-")
guest = nil` },
        { caption: 'The broken promise:', expectError: true, code: sw`
final class Guest { let name = "Ada" }
final class Card { unowned let owner: Guest; init(_ g: Guest) { owner = g } }
var guest: Guest? = Guest()
let card = Card(guest!)
guest = nil
print(card.owner.name)` }
      ]
    },
    {
      heading: 'The three compared',
      html: `
        <ul><li>normal (strong): holds. For what belongs to me.</li><li><code>weak</code>: does not hold, becomes <code>nil</code>. For the way back, for delegates, for "if it is still there".</li><li><code>unowned</code>: does not hold, never <code>nil</code>. Only when the other one certainly lives longer.</li></ul>
        <p>If you are not sure, take <code>weak</code>. A check for <code>nil</code> is cheaper than a crash.</p>`,
      examples: [
        { code: sw`
final class Buoy: Sendable { let n = 7 }
final class Chart: Sendable {
    weak let buoy: Buoy?             // since Swift 6.3 also as a constant
    init(_ b: Buoy) { buoy = b }
}
let buoy = Buoy()
print(Chart(buoy).buoy?.n ?? 0)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'wk-child',
      title: 'Weak on the right side',
      instructions: `<p>Memory is lost here. Add one word, so that <code>line gone</code> and <code>stop gone</code> are printed.</p>`,
      starter: sw`
final class Line {
    var stops: [Stop] = []
    func add(_ stop: Stop) { stop.line = self; stops.append(stop) }
    deinit { print("line gone") }
}
final class Stop {
    var line: Line?
    deinit { print("stop gone") }
}
var line: Line? = Line()
line?.add(Stop())
line = nil`,
      hint: 'The line owns its stops. The way back must not hold.',
      solution: sw`
final class Line {
    var stops: [Stop] = []
    func add(_ stop: Stop) { stop.line = self; stops.append(stop) }
    deinit { print("line gone") }
}
final class Stop {
    weak var line: Line?
    deinit { print("stop gone") }
}
var line: Line? = Line()
line?.add(Stop())
line = nil`,
      tests: sw`
test("both are gone") { expect(outputLines, ["line gone", "stop gone"]) }`
    },
    {
      id: 'wk-box',
      title: 'A list that does not hold',
      instructions: `<p>An array holds its elements strongly. Write <code>WeakBox&lt;T&gt;</code>, which remembers an object weakly, and <code>alive</code>, which counts the boxes that still have something.</p>`,
      starter: sw`
final class WeakBox<T: AnyObject> {
    var value: T?
    init(_ value: T) { self.value = value }
}
func alive<T: AnyObject>(_ boxes: [WeakBox<T>]) -> Int {
    return 0
}`,
      hint: 'weak var value: T?, and count those with value != nil',
      solution: sw`
final class WeakBox<T: AnyObject> {
    weak var value: T?
    init(_ value: T) { self.value = value }
}
func alive<T: AnyObject>(_ boxes: [WeakBox<T>]) -> Int {
    boxes.filter { $0.value != nil }.count
}`,
      tests: sw`
final class Thing {}
test("one of two") {
    let keep = Thing()
    var drop: Thing? = Thing()
    let boxes = [WeakBox(keep), WeakBox(drop!)]
    expect(alive(boxes), 2)
    drop = nil
    expect(alive(boxes), 1)
    _ = keep
}`
    }
  ],
  quiz: [
    { q: 'What happens to a <code>weak</code> reference when the object goes away?', options: ['The program crashes', 'It becomes <code>nil</code>', 'It keeps the object', 'It points to a new object'], answer: 1, explain: 'That is why it must be an optional.' },
    { q: 'A folder knows its files, a file knows its folder. Which one is weak?', options: ['<code>folder.files</code>', '<code>file.folder</code>', 'Both', 'Neither'], answer: 1, explain: 'The owner holds, the way back does not.' },
    { q: 'What is the risk of <code>unowned</code>?', options: ['It is slow', 'If the object is gone, using it stops the program', 'It becomes <code>nil</code>', 'It makes cycles'], answer: 1, explain: 'Take it only if the other one certainly lives longer.' },
    { q: 'Why does a delegate protocol have <code>: AnyObject</code>?', options: ['<code>weak</code> works only with classes', 'It is prettier', 'Because of old iPhones', 'So that structs can follow it'], answer: 0, explain: 'Structs cannot be held weakly, because they are copied.' }
  ],
  project: {
    id: 'wk-news',
    title: 'Project: the news of the harbour',
    instructions: `<p>A class <code>News</code> informs its readers without holding them. Readers follow a protocol <code>Reader: AnyObject</code> with <code>read(_ text: String)</code>. Write:</p>
      <ul><li><code>news.subscribe(_ reader:)</code>: the same reader twice is counted once</li><li><code>news.publish(_ text:)</code>: all living readers get it, in the order they joined. Boxes whose reader is gone are thrown away.</li><li><code>news.readers</code>: the number of living readers</li></ul>
      <p>Then write a class <code>Diary: Reader</code> that collects the texts in <code>entries</code>.</p>`,
    starter: sw`
protocol Reader: AnyObject { func read(_ text: String) }`,
    hint: 'private struct Box { weak var reader: (any Reader)? }. The same object: boxes.contains { $0.reader === reader }',
    solution: sw`
protocol Reader: AnyObject { func read(_ text: String) }

final class News {
    private struct Box { weak var reader: (any Reader)? }
    private var boxes: [Box] = []
    init() {}

    var readers: Int { boxes.filter { $0.reader != nil }.count }

    func subscribe(_ reader: any Reader) {
        guard !boxes.contains(where: { $0.reader === reader }) else { return }
        boxes.append(Box(reader: reader))
    }
    func publish(_ text: String) {
        boxes.removeAll { $0.reader == nil }
        for box in boxes { box.reader?.read(text) }
    }
}
final class Diary: Reader {
    private(set) var entries: [String] = []
    init() {}
    func read(_ text: String) { entries.append(text) }
}`,
    tests: sw`
test("news") {
    let news = News(), a = Diary()
    var b: Diary? = Diary()
    news.subscribe(a); news.subscribe(b!); news.subscribe(a)
    expect(news.readers, 2)
    news.publish("fog")
    expect(a.entries, ["fog"]); expect(b?.entries, ["fog"])
    b = nil
    expect(news.readers, 1, "News must not hold its readers.")
    news.publish("sun")
    expect(a.entries, ["fog", "sun"])
}`
  }
});
