window.LESSONS.push({
  id: 'retain-cycles',
  title: 'Retain Cycles',
  summary: 'Two boats tied to each other never drift away.',
  sections: [
    {
      heading: 'The knot',
      html: `
        <p>A captain knows their boat, and the boat knows its captain. Each holds the other. When you let go of both, each still has <b>one</b> rope: the one from the other. Nobody can reach them any more, and yet they stay in memory. That is a <b>retain cycle</b>, or a memory leak.</p>`,
      examples: [
        { code: sw`
final class Captain {
    var boat: Boat?
    deinit { print("captain gone") }
}
final class Boat {
    var captain: Captain?
    deinit { print("boat gone") }
}
var ada: Captain? = Captain()
var heron: Boat? = Boat()
ada?.boat = heron
heron?.captain = ada
ada = nil
heron = nil
print("did you see a deinit? no.")` }
      ]
    },
    {
      heading: 'What is so bad about it?',
      html: `
        <p>One forgotten object does not hurt. But if every visit to a screen leaves one behind, the app gets bigger and slower until the system closes it. And what the object does, such as playing sound or listening to a sensor, goes on.</p>`
    },
    {
      heading: 'Where cycles come from',
      html: `
        <ul><li><b>Parent and child</b>: the folder knows its files, and each file knows its folder.</li><li><b>Delegate</b>: a view knows its helper, and the helper owns the view.</li><li><b>Closure</b>: an object stores a closure that uses the object itself (lesson 4 of this chapter).</li><li><b>Timers and listeners</b> that nobody signs off.</li></ul>
        <p>A tree without a way back never makes a cycle. As soon as an arrow goes back up, look closely.</p>`
    },
    {
      heading: 'Finding them',
      html: `
        <p>The simplest trick is a <code>print</code> in <code>deinit</code>. If it never comes, something is still holding on. In a test, a weak reference tells you whether the object is really gone.</p>
        <p>In Xcode, the <b>Memory Graph</b> button shows all living objects with their arrows, and the *Leaks* tool in Instruments looks for cycles.</p>`,
      examples: [
        { code: sw`
final class Screen {
    var onClose: (() -> Void)?
    func open() { onClose = { print(self) } }      // the closure holds the screen, the screen the closure
}
func leaks() -> Bool {
    weak var check: Screen?
    do {
        let screen = Screen()
        screen.open()
        check = screen
    }
    return check != nil
}
print("leak:", leaks())` }
      ]
    },
    {
      heading: 'Opening the knot by hand',
      html: `
        <p>You could set one side to <code>nil</code> before you let go. That works, but everybody has to remember it. The next lesson shows a rope that does not count.</p>`,
      examples: [
        { code: sw`
final class Node { var next: Node?; let n: Int; init(_ n: Int) { self.n = n }; deinit { print("node \(n) gone") } }
var a: Node? = Node(1), b: Node? = Node(2)
a?.next = b; b?.next = a
a?.next = nil                  // opened by hand
a = nil; b = nil` }
      ]
    }
  ],
  exercises: [
    {
      id: 'rc-open',
      title: 'Open the knot',
      instructions: `<p>Both should disappear, so that the program prints <code>folder gone</code> and <code>file gone</code>. Add <b>one line</b> before the last two.</p>`,
      starter: sw`
final class Folder { var file: File?; deinit { print("folder gone") } }
final class File { var folder: Folder?; deinit { print("file gone") } }

var folder: Folder? = Folder()
var file: File? = File()
folder?.file = file
file?.folder = folder

folder = nil
file = nil`,
      hint: 'Set one of the two arrows to nil.',
      solution: sw`
final class Folder { var file: File?; deinit { print("folder gone") } }
final class File { var folder: Folder?; deinit { print("file gone") } }

var folder: Folder? = Folder()
var file: File? = File()
folder?.file = file
file?.folder = folder

file?.folder = nil
folder = nil
file = nil`,
      tests: sw`
test("both are gone") { expect(outputLines.sorted(), ["file gone", "folder gone"]) }`
    },
    {
      id: 'rc-detect',
      title: 'A leak detector',
      instructions: `<p>Complete <code>isLeaking</code>. It makes an object with the closure, lets go of it, and says whether it is still there.</p>`,
      starter: sw`
func isLeaking(_ make: () -> AnyObject) -> Bool {
    return false
}`,
      hint: 'weak var check: AnyObject?, and inside do { let x = make(); check = x }',
      solution: sw`
func isLeaking(_ make: () -> AnyObject) -> Bool {
    weak var check: AnyObject?
    do {
        let object = make()
        check = object
    }
    return check != nil
}`,
      tests: sw`
final class Fine {}
final class Loop { var me: Loop? }
test("no leak") { expect(isLeaking { Fine() }, false) }
test("a leak") { expect(isLeaking { let l = Loop(); l.me = l; return l }, true) }`
    }
  ],
  quiz: [
    { q: 'What is a retain cycle?', options: ['A loop with <code>for</code>', 'Objects that hold each other, so that none of them goes away', 'Two equal objects', 'A fast way to copy'], answer: 1, explain: 'Nobody can reach them, and their counters never become zero.' },
    { q: 'Can structs make a cycle with each other?', options: ['Yes, easily', 'No, they are copied, but objects inside them can', 'Only in arrays', 'Only with <code>mutating</code>'], answer: 1, explain: 'Only references can go in a circle.' },
    { q: 'You leave a screen, and its <code>deinit</code> does not run. What does that tell you?', options: ['Everything is fine', 'Somebody still holds the screen', '<code>deinit</code> is broken', 'The memory is full'], answer: 1, explain: 'Look for a closure or an object that points back.' },
    { q: 'Which relation is suspicious?', options: ['A folder that knows its files', 'A file that also knows its folder', 'Two numbers in a tuple', 'A function with a loop'], answer: 1, explain: 'The arrow back up closes the circle.' }
  ],
  project: {
    id: 'rc-tree',
    title: 'Project: the chart room',
    instructions: `<p>A room has shelves, and a shelf has charts. Every chart can say where it lies: <code>Room A / shelf 2 / north</code>. For now, all arrows are strong, and <code>close()</code> has to open every knot. Write the classes <code>Room(name:)</code>, <code>Shelf(number:)</code> and <code>Chart(name:)</code>:</p>
      <ul><li><code>room.add(_ shelf:)</code> and <code>shelf.add(_ chart:)</code> set the arrows in both directions</li><li><code>chart.place</code>: the text above, or just the name when it lies nowhere</li><li><code>room.close()</code>: cuts all arrows back up and empties the lists</li></ul>`,
    starter: sw`
final class Room {
    let name: String
    init(name: String) { self.name = name }
}`,
    hint: 'In close: for shelf in shelves { for chart in shelf.charts { chart.shelf = nil }; shelf.charts = []; shelf.room = nil }, then shelves = []',
    solution: sw`
final class Room {
    let name: String
    private(set) var shelves: [Shelf] = []
    init(name: String) { self.name = name }

    func add(_ shelf: Shelf) {
        shelf.room = self
        shelves.append(shelf)
    }
    func close() {
        for shelf in shelves {
            for chart in shelf.charts { chart.shelf = nil }
            shelf.charts = []
            shelf.room = nil
        }
        shelves = []
    }
}
final class Shelf {
    let number: Int
    var room: Room?
    var charts: [Chart] = []
    init(number: Int) { self.number = number }

    func add(_ chart: Chart) {
        chart.shelf = self
        charts.append(chart)
    }
}
final class Chart {
    let name: String
    var shelf: Shelf?
    init(name: String) { self.name = name }
    var place: String {
        guard let shelf, let room = shelf.room else { return name }
        return "\(room.name) / shelf \(shelf.number) / \(name)"
    }
}`,
    tests: sw`
test("the place") { let r = Room(name: "Room A"), s = Shelf(number: 2), c = Chart(name: "north"); expect(c.place, "north"); r.add(s); s.add(c); expect(c.place, "Room A / shelf 2 / north"); r.close(); expect(c.place, "north") }
test("nothing is left") {
    weak var w1: Room?, w2: Shelf?, w3: Chart?
    do { let r = Room(name: "B"), s = Shelf(number: 1), c = Chart(name: "x"); r.add(s); s.add(c); w1 = r; w2 = s; w3 = c; r.close() }
    expect(w1 == nil && w2 == nil && w3 == nil, "After close() something still holds on.")
}`
  }
});
