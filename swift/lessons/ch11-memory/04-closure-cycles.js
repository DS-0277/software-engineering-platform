window.LESSONS.push({
  id: 'closure-cycles',
  title: 'Closures and Capture Lists',
  summary: 'When the packed bag holds the one who carries it.',
  sections: [
    {
      heading: 'How it happens',
      html: `
        <p>A closure takes along what it uses (Chapter 6). If it uses <code>self</code>, it holds the object. If the object <b>stores</b> this closure, the circle is closed.</p>`,
      examples: [
        { code: sw`
final class Radio {
    var name = "Heron"
    var onMessage: (() -> Void)?
    func start() { onMessage = { print(self.name) } }
    deinit { print("radio off") }
}
var radio: Radio? = Radio()
radio?.start()
radio?.onMessage?()
radio = nil
print("no deinit")` }
      ]
    },
    {
      heading: '[weak self]',
      html: `
        <p>In the capture list, you say that <code>self</code> is not to be held. Inside, <code>self</code> is then an optional. With <code>guard let self</code>, you hold it just for the time the closure runs.</p>`,
      examples: [
        { code: sw`
final class Radio {
    var name = "Heron"
    var onMessage: ((String) -> Void)?
    func start() {
        onMessage = { [weak self] text in
            guard let self else { return }
            print("\(name): \(text)")
        }
    }
    deinit { print("radio off") }
}
var radio: Radio? = Radio()
radio?.start()
radio?.onMessage?("fog ahead")
radio = nil` }
      ]
    },
    {
      heading: 'Only take what you need',
      html: `
        <p>Often you do not need <code>self</code> at all, but only a value from it. Then put that into the capture list. No circle, and no optional.</p>`,
      examples: [
        { code: sw`
final class Radio {
    let name = "Heron"
    var onMessage: (() -> Void)?
    func start() { onMessage = { [name] in print(name) } }
    deinit { print("radio off") }
}
var radio: Radio? = Radio()
radio?.start()
radio?.onMessage?()
radio = nil` }
      ]
    },
    {
      heading: 'When you do not need it',
      html: `
        <p><code>[weak self]</code> everywhere is not careful, it is noise. A closure that does not <b>escape</b> (<code>map</code>, <code>filter</code>, <code>forEach</code>) can never make a circle. Nor can one that is run once and then thrown away: it holds the object only until it is done, and that is often exactly what you want.</p>`,
      examples: [
        { code: sw`
final class Harbour {
    let fee = 10
    func bills(_ lengths: [Int]) -> [Int] { lengths.map { $0 * fee } }     // no self., no weak
    deinit { print("closed") }
}
var harbour: Harbour? = Harbour()
print(harbour?.bills([3, 5]) ?? [])
harbour = nil` }
      ]
    },
    {
      heading: 'The three questions',
      html: `
        <ol><li>Does the closure escape? If not: nothing to do.</li><li>Does the object (perhaps through a detour) hold the closure for a long time? If not: nothing to do.</li><li>Yes to both: <code>[weak self]</code>, or just the values you need.</li></ol>`,
      tip: 'A nested function captures <code>self</code> too and has no capture list. If it is stored, use a closure instead.'
    }
  ],
  exercises: [
    {
      id: 'cy-weak',
      title: 'Loosen it',
      instructions: `<p><code>timer gone</code> should appear when the timer is released. Change only the closure.</p>`,
      starter: sw`
final class Timer {
    var count = 0
    var tick: (() -> Void)?
    func start() {
        tick = { self.count += 1 }
    }
    deinit { print("timer gone") }
}
var timer: Timer? = Timer()
timer?.start()
timer?.tick?()
print(timer?.count ?? 0)
timer = nil`,
      hint: '{ [weak self] in self?.count += 1 }',
      solution: sw`
final class Timer {
    var count = 0
    var tick: (() -> Void)?
    func start() {
        tick = { [weak self] in self?.count += 1 }
    }
    deinit { print("timer gone") }
}
var timer: Timer? = Timer()
timer?.start()
timer?.tick?()
print(timer?.count ?? 0)
timer = nil`,
      tests: sw`
test("the output") { expect(outputLines, ["1", "timer gone"]) }`
    },
    {
      id: 'cy-value',
      title: 'Without self',
      instructions: `<p>This closure needs only the price. Write it so that it does not need <code>self</code> at all, not even weakly.</p>`,
      starter: sw`
final class Shop {
    let price = 30
    var total: ((Int) -> Int)?
    init() { total = { n in self.price * n } }
    deinit { print("shop gone") }
}
var shop: Shop? = Shop()
print(shop?.total?(3) ?? 0)
shop = nil`,
      hint: '{ [price] n in price * n }',
      solution: sw`
final class Shop {
    let price = 30
    var total: ((Int) -> Int)?
    init() { total = { [price] n in price * n } }
    deinit { print("shop gone") }
}
var shop: Shop? = Shop()
print(shop?.total?(3) ?? 0)
shop = nil`,
      tests: sw`
test("the output") { expect(outputLines, ["90", "shop gone"]) }
test("no self") { avoids("self", "self is not needed.") }`
    }
  ],
  quiz: [
    { q: 'When can a closure make a cycle?', options: ['Always', 'When it uses <code>self</code>, and the object stores it', 'When it is longer than one line', 'When it returns something'], answer: 1, explain: 'Both arrows are needed for a circle.' },
    { q: 'What is <code>self</code> inside <code>{ [weak self] in … }</code>?', options: ['The class', 'An optional', 'Always <code>nil</code>', 'A copy'], answer: 1, explain: '<code>guard let self</code> opens it for the rest of the closure.' },
    { q: 'Does <code>list.map { $0 * self.factor }</code> need <code>[weak self]</code>?', options: ['Yes, always', 'No, the closure does not escape', 'Only in structs', 'Only for long lists'], answer: 1, explain: 'It is gone when <code>map</code> has finished.' },
    { q: 'The closure needs only a constant from <code>self</code>. What is best?', options: ['<code>[unowned self]</code>', '<code>[name]</code> in the capture list', '<code>[weak self]</code> with <code>!</code>', 'A global variable'], answer: 1, explain: 'Then <code>self</code> is not needed at all.' }
  ],
  project: {
    id: 'cy-model',
    title: 'Project: a screen that lets go',
    instructions: `<p>A <code>Store</code> lives as long as the app and informs about changes. A <code>Screen</code> comes and goes. Write:</p>
      <ul><li>class <code>Store</code>: <code>items: [String]</code>, <code>add(_ item:)</code>, <code>onChange(_ work: @escaping ([String]) -&gt; Void) -&gt; Token</code>. All closures are called after each <code>add</code>.</li><li>class <code>Token</code>: as long as it lives, the closure stays registered. In its <code>deinit</code>, it signs off.</li><li>class <code>Screen(store:)</code>: registers itself in <code>init</code>, keeps the token, and sets <code>title</code> to <code>N items</code> after each change</li></ul>
      <p>A screen that is released must disappear, and the store must not call its closure any more.</p>`,
    starter: sw`
final class Store {
}`,
    hint: 'Three arrows need care: Token to Store (weak), closure to Screen ([weak self]), Store to closures (a dictionary with numbers).',
    solution: sw`
final class Store {
    private(set) var items: [String] = []
    private var listeners: [Int: ([String]) -> Void] = [:]
    private var lastID = 0
    init() {}

    var listenerCount: Int { listeners.count }

    func add(_ item: String) {
        items.append(item)
        for id in listeners.keys.sorted() { listeners[id]?(items) }
    }
    func onChange(_ work: @escaping ([String]) -> Void) -> Token {
        lastID += 1
        let id = lastID
        listeners[id] = work
        return Token { [weak self] in self?.listeners[id] = nil }
    }
}
final class Token {
    private let cancel: () -> Void
    init(_ cancel: @escaping () -> Void) { self.cancel = cancel }
    deinit { cancel() }
}
final class Screen {
    private(set) var title = "0 items"
    private var token: Token?
    init(store: Store) {
        token = store.onChange { [weak self] items in
            self?.title = "\(items.count) items"
        }
    }
}`,
    tests: sw`
test("the title follows") { let s = Store(), screen = Screen(store: s); s.add("rope"); s.add("tea"); expect(screen.title, "2 items") }
test("the screen goes away") { let s = Store(); weak var check: Screen?; do { let screen = Screen(store: s); check = screen; s.add("a") }; expect(check == nil, "Something still holds the screen."); s.add("b") }
test("signing off") { let s = Store(); var calls = 0; var token: Token? = s.onChange { _ in calls += 1 }; s.add("a"); token = nil; s.add("b"); expect(calls, 1); _ = token }`
  }
});
