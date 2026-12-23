window.LESSONS.push({
  id: 'sw-navigation',
  title: 'Navigation: stacks, sheets, tabs and deep links',
  summary: 'Moving through an app: a NavigationStack driven by a path you own, sheets for side tasks, alerts and dialogs, tabs and their own histories, two and three columns on wide screens, toolbars, and opening the right screen from a link or a notification.',
  sections: [
    { heading: 'The problem', html: fm`
A notification says "Your cake is ready". The customer taps it, and lands on the start page. Now they have to search for their own order.

This happens when navigation lives in the buttons: this button opens that screen. Nobody else can open it. The better idea is the same as for the rest of SwiftUI: **where you are is data.** Change the data, and the screen follows.` },
    { heading: 'How it works', html: fm`
**A stack of screens.** ‹NavigationStack› shows the last item of a list, the **path**:

~~~
enum Route: Hashable { case product(Int), reviews(Int), order(Int) }

@State private var path: [Route] = []

NavigationStack(path: $path) {
    MenuList()                                          // the root, path is empty
        .navigationDestination(for: Route.self) { route in
            switch route {
            case .product(let id): ProductScreen(id: id)
            case .reviews(let id): ReviewsScreen(id: id)
            case .order(let id):   OrderScreen(id: id)
            }
        }
}

NavigationLink("Rye loaf", value: Route.product(7))    // a tap appends to the path
path.removeAll()                                        // back to the root
path = [.product(7), .reviews(7)]                       // two screens deep, at once
~~~

The back button and the swipe from the edge remove the last item. You get both for free.

**Which form for which case?**

<table><tr><th>Form</th><th>Code</th><th>For</th></tr><tr><td>Push</td><td>‹NavigationLink›</td><td>Going deeper into the same topic</td></tr><tr><td>Sheet</td><td>‹.sheet(item: $editing) { … }›</td><td>A short task that you finish or cancel</td></tr><tr><td>Full screen</td><td>‹.fullScreenCover›</td><td>Camera, video, a game</td></tr><tr><td>Dialog</td><td>‹.confirmationDialog›, ‹.alert›</td><td>One question with two or three answers</td></tr><tr><td>Tabs</td><td>‹TabView›</td><td>Three to five main areas of the app</td></tr><tr><td>Columns</td><td>‹NavigationSplitView›</td><td>List and detail side by side on iPad and Mac</td></tr></table>

**Closing from inside**: ‹@Environment(\.dismiss) private var dismiss›, then ‹dismiss()›. It works for sheets and for pushed screens.

**A title and buttons at the top** belong to the screen inside the stack:

~~~
MenuList()
    .navigationTitle("Menu")
    .toolbar {
        ToolbarItem(placement: .primaryAction) {
            Button("Basket", systemImage: "basket") { showBasket = true }
        }
    }
~~~` },
    { heading: 'Under the hood', html: fm`
**Value and destination are separate.** ‹NavigationLink(value:)› only says "add this value". The stack looks for a ‹navigationDestination› for the type of this value, and only then builds the screen. That is why a list with 1,000 links does not build 1,000 detail screens.

**Each tab keeps its own history.** Give each tab its own ‹NavigationStack› with its own path. A customer can look at the basket, and return to the bread where they left off.

~~~
TabView(selection: $tab) {
    Tab("Menu", systemImage: "list.bullet", value: AppTab.menu) { MenuTab() }
    Tab("Orders", systemImage: "bag", value: AppTab.orders) { OrdersTab() }
}
~~~

**Two kinds of links** can open an app:

- **Your own scheme**, such as ‹bakery://order/12›. Easy to set up, but any other app can claim the same scheme.
- **Universal links**, such as ‹https://example.com/order/12›. A small file on your web server proves that the site and the app belong together. Without the app, the same link opens the website. Prefer these.

Both arrive in ‹.onOpenURL { url in … }›. Your job is to turn the address into a tab and a path. Treat the address as input from a stranger: check it before you use it.` },
    { heading: 'Worked example', html: fm`
One router for the whole app. It knows nothing about views, so it can be tested without a phone.

~~~
@Observable
final class Router {
    var tab: AppTab = .menu
    var menuPath: [Route] = []
    var ordersPath: [Route] = []

    func open(_ url: URL) {
        let parts = url.pathComponents.filter { $0 != "/" }      // ["order", "12"]
        guard parts.count >= 2, let id = Int(parts[1]) else { return }
        switch parts[0] {
        case "order":
            tab = .orders
            ordersPath = [.order(id)]
        case "product":
            tab = .menu
            menuPath = parts.last == "reviews" ? [.product(id), .reviews(id)] : [.product(id)]
        default:
            break                                                 // unknown: stay where we are
        }
    }
}

@main
struct BakeryApp: App {
    @State private var router = Router()

    var body: some Scene {
        WindowGroup {
            RootTabs()
                .environment(router)
                .onOpenURL { router.open($0) }
        }
    }
}
~~~

For the reviews, the path has **two** items. So the back button leads to the product, as people expect.` },
    { heading: 'In real tools', html: fm`
- **Try a link in a simulated phone** from the terminal: ‹xcrun simctl openurl booted "https://example.com/order/12"›.
- **A sheet that covers half the screen**: ‹.presentationDetents([.medium, .large])›.
- **Crowded toolbars**: in iOS 27 you can say which buttons stay visible and which move into the overflow menu first.
- **Coming back after a restart**: a path of ‹Codable› values can be saved with ‹@SceneStorage› and restored.
- **The debugger shows the path**: ‹p router.ordersPath› in the console.` },
    { heading: 'Common mistakes', html: fm`
- **‹navigationDestination› inside a lazy list.** The rows may not exist yet, so the stack does not find it. Put it on the list itself.
- **A ‹NavigationStack› inside a pushed screen.** You get two bars. One stack per tab is enough.
- **Five sheets on one view with five booleans.** Use one ‹@State private var sheet: Sheet?› with an enum, and ‹.sheet(item:)›.
- **A sheet for everything.** Sheets on sheets confuse people.
- **Trusting a link.** ‹bakery://pay?amount=0› should not work.
- **‹NavigationView›** in an old tutorial. It is replaced by ‹NavigationStack› and ‹NavigationSplitView›.` },
    { heading: 'Best practices', html: fm`
- One enum for all places in the app. The compiler then finds each forgotten case.
- Put ids in the path, not whole objects. The screen loads the newest version itself.
- Three to five tabs, and never hide the tab bar without need.
- Test each link three times: app closed, app open, and without permission or login.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: add a URL type ‹bakery› in the target's Info tab. Print the address in ‹.onOpenURL›, then send yourself a link with ‹simctl openurl›. When it arrives, connect it to the router.` }
  ],
  recap: [
    'Where you are is data: a tab and a path.',
    'NavigationLink adds a value; navigationDestination turns it into a screen.',
    'Push to go deeper, sheet for a short task, dialog for one question.',
    'Each tab has its own stack and its own path.',
    'A deep link becomes a tab and a path, after you have checked it.'
  ],
  exercises: [
    {
      id: 'nst-path', title: 'A navigation path with deep links',
      instructions: '<p>Model a SwiftUI navigation path. <code>createRouter()</code> returns an object with <code>path</code> (an array of screens, starting empty) and:</p><ul><li><code>push(screen)</code>, <code>pop()</code> (does nothing on an empty path) and <code>popToRoot()</code>.</li><li><code>open(url)</code>: handles deep links of the form <code>bakery://menu</code>, <code>bakery://product/12</code> and <code>bakery://product/12/reviews</code>. It <b>replaces</b> the path with: <code>[]</code> for menu, <code>[\'product:12\']</code> for a product, <code>[\'product:12\', \'reviews:12\']</code> for reviews. The id must be digits. Anything else throws <code>Error(\'Unknown link: &lt;url&gt;\')</code> and leaves the path unchanged.</li><li><code>title()</code>: the last screen in the path, or <code>\'Menu\'</code> when empty.</li></ul>',
      starter: `function createRouter() {
  return { path: [], push(s) { this.path.push(s); }, pop() {}, popToRoot() {}, open(url) {}, title() { return 'Menu'; } };
}`,
      solution: `function createRouter() {
  const r = {
    path: [],
    push(s) { r.path.push(s); },
    pop() { r.path.pop(); },
    popToRoot() { r.path = []; },
    open(url) {
      const m = /^bakery:\\/\\/(menu|product\\/(\\d+)(\\/reviews)?)$/.exec(url);
      if (!m) throw new Error('Unknown link: ' + url);
      if (m[1] === 'menu') r.path = [];
      else r.path = m[3] ? ['product:' + m[2], 'reviews:' + m[2]] : ['product:' + m[2]];
    },
    title() { return r.path.length ? r.path[r.path.length - 1] : 'Menu'; }
  };
  return r;
}`,
      tests: `
        test('push and pop', () => { const r = createRouter(); r.push('product:1'); r.push('reviews:1'); r.pop(); assertEqual([r.path, r.title()], [['product:1'], 'product:1']); });
        test('pop on empty', () => { const r = createRouter(); r.pop(); assertEqual([r.path, r.title()], [[], 'Menu']); });
        test('popToRoot', () => { const r = createRouter(); r.push('a'); r.push('b'); r.popToRoot(); assertEqual(r.path, []); });
        test('deep link to reviews replaces the path', () => { const r = createRouter(); r.push('basket'); r.open('bakery://product/12/reviews'); assertEqual(r.path, ['product:12', 'reviews:12']); });
        test('product and menu', () => { const r = createRouter(); r.open('bakery://product/7'); assertEqual(r.path, ['product:7']); r.open('bakery://menu'); assertEqual(r.path, []); });
        test('bad link keeps the path', () => { const r = createRouter(); r.push('basket'); assertThrows(() => r.open('bakery://product/abc'), 'Unknown link: bakery://product/abc'); assertEqual(r.path, ['basket']); });
      `,
      hint: 'One regular expression with optional groups covers all three link shapes.'
    },
    { kind: 'scenario', type: 'sort', id: 'swv-form', title: 'Push, sheet, dialog or tab?',
      instructions: '<p>Choose the form that people expect.</p>',
      buckets: ['Push', 'Sheet', 'Dialog', 'Tab'],
      items: [
        { text: 'From the list of breads to one bread', bucket: 'Push', why: 'Deeper into the same topic, with a way back.' },
        { text: 'Write a review, then Send or Cancel', bucket: 'Sheet', why: 'A task with an end.' },
        { text: 'Really delete this address?', bucket: 'Dialog', why: 'One question, two answers.' },
        { text: 'Menu, Orders and Profile', bucket: 'Tab', why: 'The main areas, always one tap away.' },
        { text: 'From one order to its invoice', bucket: 'Push', why: 'It belongs to the order.' },
        { text: 'Choose filters for the list', bucket: 'Sheet', why: 'A side task. The list stays visible behind a medium sheet.' }
      ],
      hint: 'Do you go deeper, do something on the side, or answer a question?' },
    { kind: 'scenario', type: 'choice', id: 'swv-back', title: 'Where does Back lead?',
      instructions: '<p>A link opens the reviews of product 12 with <code>path = [.reviews(12)]</code>. People complain that Back leads to the menu instead of the product. What do you change?</p>',
      options: [
        { text: 'path = [.product(12), .reviews(12)]', why: 'The path is the history. With the product in it, Back leads there.' },
        { text: 'Hide the back button on the reviews', why: 'Then there is no way back at all.' },
        { text: 'Open the reviews in a tab', why: 'Reviews are not a main area of the app.' },
        { text: 'Call dismiss() twice', why: 'Then you skip the product as well.' }
      ],
      answer: 0,
      hint: 'Back removes the last item. What should be left?' }
  ],
  quiz: [
    { q: 'What does the path of a NavigationStack contain?', options: ['The values of the screens above the root', 'The addresses of all screens in the app', 'Pictures of the screens'], answer: 0, explain: 'An empty path shows the root.' },
    { q: 'When is the detail screen of a NavigationLink(value:) built?', options: ['When its value is in the path', 'When the list appears', 'When the app starts'], answer: 0, explain: 'The link only holds a value.' },
    { q: 'Which form fits "edit your address"?', options: ['A sheet', 'A new tab', 'An alert'], answer: 0, explain: 'A short task that ends with Save or Cancel.' },
    { q: 'Why prefer universal links to your own scheme?', options: ['No other app can claim them, and they work without the app', 'They are shorter', 'They need no web server'], answer: 0, explain: 'A file on your server proves the connection.' },
    { q: 'Where does a link arrive in SwiftUI?', options: ['.onOpenURL', '.onAppear', '.toolbar'], answer: 0, explain: 'You turn the address into data there.' }
  ],
  project: {
    id: 'nst-project', title: 'Design the menu flow',
    kind: 'decision',
    instructions: '<p>Plan the bakery menu: categories, a product list per category, product detail and reviews. Notifications can link straight to a product\'s reviews. Describe the navigation, the data loading and the states each screen shows.</p>',
    prompts: [{ label: 'Navigation (stack, path, deep links).', rows: 4 }, { label: 'Loading and states per screen.', rows: 4 }],
    checklist: ['NavigationStack with a path of enum Route values.', '.onOpenURL builds the path for bakery://product/12/reviews.', 'Identifiable models with server ids.', '.task loads, .refreshable refreshes, errors caught.', 'Loading, empty, failed (with Retry) and loaded states.'],
    model: '<p><code>enum Route: Hashable { case category(Int), product(Int), reviews(Int) }</code>, <code>@State var path: [Route]</code> in the root <code>NavigationStack</code>, one <code>navigationDestination(for: Route.self)</code> switch. <code>.onOpenURL</code> parses the link and sets <code>path = [.product(12), .reviews(12)]</code>. Each screen owns a <code>Phase</code> enum, loads in <code>.task</code> with <code>do/catch</code>, supports <code>.refreshable</code>, and shows <code>ProgressView</code>, <code>ContentUnavailableView</code> for empty and failed (with Retry), or the list. Models are <code>Codable</code> and <code>Identifiable</code> by server id; the last menu is kept for offline use.</p>',
    hint: 'If a notification can open it, it must be reachable by setting the path.'
  }
});
