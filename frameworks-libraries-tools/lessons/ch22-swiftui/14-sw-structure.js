window.LESSONS.push({
  id: 'sw-structure',
  title: 'Structuring a real app',
  summary: 'How to keep an app understandable when it grows: views that only show, models that decide, services that talk to the outside, passing dependencies in so previews and tests can swap them, folders by feature, Swift packages, and when an architecture framework is worth it.',
  sections: [
    { heading: 'The problem', html: fm`
The first version of the bakery app is one file. It loads, calculates, checks and shows. Six months later, that file has 1,400 lines. Nobody dares to touch the price calculation, because it is mixed with colours. There is no test, because a test would need a real server. And the preview shows a spinner, because it is waiting for the internet.

None of this is SwiftUI's fault. The app needs a few walls.` },
    { heading: 'How it works', html: fm`
Three layers are enough for most apps:

<table><tr><th>Layer</th><th>Job</th><th>Example</th></tr><tr><td>**View**</td><td>Shows values, passes on taps</td><td>‹BasketScreen›</td></tr><tr><td>**Model**</td><td>Knows the state and the rules</td><td>‹Basket›, ‹Checkout›</td></tr><tr><td>**Service**</td><td>Talks to the outside</td><td>‹MenuService›, ‹OrderStore›</td></tr></table>

One rule keeps them apart: **each layer knows only the one below.** A model never mentions a colour. A service never mentions a screen.

**Do I need a view model for each screen?** You will read a lot of arguments about "MVVM". A practical answer:

- **No logic**, only showing? The view with its ‹@State› is enough.
- **Rules or several steps**, such as a checkout? Give it an ‹@Observable› class.
- **Shared by many screens**, such as the basket? One ‹@Observable› class, handed down through the environment.

**Pass dependencies in.** Do not let a model fetch its own service. Hand it over. Then a preview and a test can hand over something else:

~~~
protocol MenuLoading: Sendable {
    func breads() async throws -> [Bread]
}

@Observable
final class MenuModel {
    private(set) var phase = Phase.loading
    private let service: any MenuLoading

    init(service: any MenuLoading) { self.service = service }
}
~~~

‹private(set)› means: everybody may look, only the model may change.` },
    { heading: 'Under the hood', html: fm`
**Why does the direction matter?** If a model knows a screen, you cannot use it in a widget, on a watch or in a test. If it knows nothing about its users, you can. Dependencies that point down keep the lower parts free.

**The environment is a delivery service.** Instead of passing the basket through six views that do not need it, you put it in at the top and take it out where it is used:

~~~
@main
struct BakeryApp: App {
    @State private var basket = Basket()

    var body: some Scene {
        WindowGroup {
            RootTabs().environment(basket)
        }
    }
}

struct BasketBadge: View {
    @Environment(Basket.self) private var basket
    var body: some View { Text("\(basket.count)") }
}
~~~

The price: the compiler cannot see if you forgot to put it in. The app then stops with a clear message when the view appears. So use it for the few things that really are shared.

**Folders or packages?** Folders help people. A **Swift package** also helps the compiler: only what is marked ‹public› can be used from outside. A layer that must not know SwiftUI simply does not import it. And after a change, Xcode builds only the affected package.` },
    { heading: 'Worked example', html: fm`
The checkout, first in one piece, then in layers.

~~~
// The rule. No SwiftUI, no network. Easy to test.
struct Discount {
    static func total(for lines: [BasketLine]) -> Decimal {
        let sum = lines.reduce(Decimal(0)) { $0 + $1.price * Decimal($1.count) }
        let pieces = lines.reduce(0) { $0 + $1.count }
        return pieces >= 12 ? sum * Decimal(string: "0.9")! : sum
    }
}

// The model. Knows the steps, not the look.
@Observable
final class Checkout {
    enum Step: Equatable { case editing, sending, done(orderID: Int), failed }

    private(set) var step = Step.editing
    private let orders: any OrderSending

    init(orders: any OrderSending) { self.orders = orders }

    func send(_ basket: Basket) async {
        guard step != .sending else { return }          // no second order
        step = .sending
        do {
            step = .done(orderID: try await orders.send(basket.lines))
            basket.empty()
        } catch {
            step = .failed
        }
    }
}

// The view. Shows and passes on.
struct CheckoutButton: View {
    let checkout: Checkout
    let basket: Basket

    var body: some View {
        Button(checkout.step == .sending ? "Sending…" : "Order now") {
            Task { await checkout.send(basket) }
        }
        .disabled(checkout.step == .sending)
    }
}

#Preview("It fails") {
    CheckoutButton(checkout: Checkout(orders: AlwaysFails()), basket: .sample)
}
~~~

The preview shows a failure without pulling out a cable.

**Folders by feature**, not by kind:

~~~
Bakery/
  App/          BakeryApp.swift, RootTabs.swift
  Menu/         MenuScreen.swift, MenuModel.swift, BreadRow.swift
  Checkout/     CheckoutScreen.swift, Checkout.swift, Discount.swift
  Shared/       CrustButton.swift, Assets.xcassets
  Services/     MenuService.swift, OrderService.swift
~~~

If you work on the checkout, everything is in one place. If a feature goes, you delete one folder.` },
    { heading: 'In real tools', html: fm`
- **A local package**: File › New › Package, then drag it into the project. Good first candidates: the design parts and the services.
- **The Composable Architecture (TCA)** is a popular package with strict rules: all changes go through one place, which makes them easy to test. It costs time to learn, and your whole app is built on it. It pays off for big teams.
- **Build settings per environment** (test server, real server) belong in ‹.xcconfig› files and schemes, not in ‹if› lines.
- **SwiftLint** and the formatter built into Xcode keep the style the same for all.` },
    { heading: 'Common mistakes', html: fm`
- **‹static let shared› everywhere.** Such singletons hide who needs what, and tests influence each other.
- **A view model for each tiny view.** More files, no more clarity.
- **Copying shared state** into each model. Then two baskets drift apart.
- **Folders named Views, Models and Helpers** with 80 files each.
- **Twelve packages on day one.** Split when it hurts, not before.` },
    { heading: 'Best practices', html: fm`
- Put rules about money, time and permissions into plain types without any framework.
- Hand dependencies over in ‹init›.
- One owner for each piece of state.
- If a preview is hard to write, the view knows too much.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: take the menu page of the last lesson. Move the loading into a ‹MenuModel›, and write three previews: loaded, empty, failed. None of them may use the network.` }
  ],
  recap: [
    'Views show, models decide, services talk to the outside.',
    'Each layer knows only the one below.',
    'Hand dependencies over in init, so previews and tests can swap them.',
    'Use the environment for the few things that are really shared.',
    'Sort files by feature, and split into packages when it helps.'
  ],
  exercises: [
    { id: 'swr-checkout', title: 'A checkout without a server',
      instructions: '<p>Write <code>createCheckout(orders)</code>. <code>orders.send(lines)</code> is handed in and returns a promise with an order number. The checkout has:</p><ul><li><code>step</code>: starts as <code>\'editing\'</code></li><li><code>orderID</code>: starts as <code>null</code></li><li><code>send(lines)</code>: sets <code>\'sending\'</code> at once, then <code>\'done\'</code> and the number, or <code>\'failed\'</code>. It never throws.</li></ul><p>While it is sending, further calls do nothing. With an empty basket, <code>send</code> does nothing. After a failure, it can be tried again.</p>',
      starter: `function createCheckout(orders) {
  return {
    step: 'editing', orderID: null,
    async send(lines) { this.orderID = await orders.send(lines); this.step = 'done'; }
  };
}`,
      solution: `function createCheckout(orders) {
  const c = {
    step: 'editing', orderID: null,
    async send(lines) {
      if (c.step === 'sending' || !lines.length) return;
      c.step = 'sending';
      try {
        c.orderID = await orders.send(lines);
        c.step = 'done';
      } catch (e) {
        c.step = 'failed';
      }
    }
  };
  return c;
}`,
      tests: `
        const fake = (...answers) => { const o = { calls: 0, async send() { const a = answers[o.calls++]; if (a instanceof Error) throw a; return a; } }; return o; };
        test('sending, then done', async () => { const c = createCheckout(fake(42)); const p = c.send(['rye']); assertEqual(c.step, 'sending'); await p; assertEqual([c.step, c.orderID], ['done', 42]); });
        test('a double tap sends once', async () => { const o = fake(1, 2), c = createCheckout(o); await Promise.all([c.send(['rye']), c.send(['rye'])]); assertEqual([o.calls, c.orderID], [1, 1]); });
        test('failure, then a second try', async () => { const c = createCheckout(fake(new Error('offline'), 7)); await c.send(['rye']); assertEqual([c.step, c.orderID], ['failed', null]); await c.send(['rye']); assertEqual([c.step, c.orderID], ['done', 7]); });
        test('an empty basket is not sent', async () => { const o = fake(1), c = createCheckout(o); await c.send([]); assertEqual([o.calls, c.step], [0, 'editing']); });
      `,
      hint: 'Check first, then change the step before the await. Everything after it goes into try and catch.' },
    { kind: 'scenario', type: 'sort', id: 'swr-layer', title: 'Which layer?',
      instructions: '<p>Where does each piece of code belong?</p>',
      buckets: ['View', 'Model', 'Service'],
      items: [
        { text: 'The button is grey while sending', bucket: 'View', why: 'It shows a step that the model knows.' },
        { text: '10% off from 12 pieces', bucket: 'Model', why: 'A rule of the shop, true without any screen.' },
        { text: 'The JSON of the server becomes [Bread]', bucket: 'Service', why: 'The outside world ends here.' },
        { text: 'After a failure, the basket stays full', bucket: 'Model', why: 'It is about the steps of the checkout.' },
        { text: 'The price is written in the local currency format', bucket: 'View', why: 'The number is the same, only its look differs.' },
        { text: 'The login token is read from the Keychain', bucket: 'Service', why: 'It talks to the system.' }
      ],
      hint: 'Would it still be true if the app had no screen? Would it change with another server?' },
    { kind: 'scenario', type: 'choice', id: 'swr-need', title: 'Do we need TCA?',
      instructions: '<p>Two people build a bakery app with eight screens. One of them wants to start with The Composable Architecture, "because serious apps use it". What do you advise?</p>',
      options: [
        { text: 'Start with views, @Observable models and services that are handed in. Look again when there is real pain', why: 'It is simple, easy to test, and does not block a later step.' },
        { text: 'Use TCA from the first day', why: 'Possible, but both have to learn it first, and eight screens hardly need it.' },
        { text: 'No structure at all until version 2', why: 'Then the 1,400 lines arrive quickly.' },
        { text: 'A view model, a coordinator and a repository for each screen', why: 'That is 24 extra files without a reason.' }
      ],
      answer: 0,
      hint: 'What does it cost today, and what problem does it solve today?' }
  ],
  quiz: [
    { q: 'What may a model know about?', options: ['Services, but no screens', 'Screens and colours', 'Everything'], answer: 0, explain: 'Each layer knows only the one below.' },
    { q: 'Why hand the service over in init?', options: ['Previews and tests can use another one', 'It is faster', 'SwiftUI demands it'], answer: 0, explain: 'No server is needed to test a failure.' },
    { q: 'What does private(set) var step mean?', options: ['Everyone can read it, only the type itself can change it', 'Nobody can read it', 'It never changes'], answer: 0, explain: 'So all changes go through the model\'s functions.' },
    { q: 'What happens if @Environment(Basket.self) finds no basket?', options: ['The app stops with a message', 'It makes a new one', 'It shows zero'], answer: 0, explain: 'The compiler cannot check this for you.' },
    { q: 'What is the advantage of folders by feature?', options: ['Everything for one change is in one place', 'The app starts faster', 'Xcode requires them'], answer: 0, explain: 'And a removed feature is one deleted folder.' }
  ],
  project: { id: 'swr-project', title: 'Tidy up 1,400 lines', kind: 'decision',
    instructions: '<p><code>ContentView.swift</code> has 1,400 lines: menu, basket, discounts, network calls, login and colours. The app is live, and new features are expected every two weeks. Plan how to tidy up without stopping.</p>',
    prompts: [{ label: 'The target: layers and folders', rows: 4 }, { label: 'The order of the steps', rows: 5 }, { label: 'How you notice if something breaks', rows: 3 }],
    checklist: ['Small steps, each one can be released.', 'The rules about money come first and get tests.', 'Services are handed in.', 'One owner for the basket.', 'No rewrite from zero.', 'Previews for each new view.'],
    model: '<p>Target: App, Menu, Basket, Checkout, Account, Shared, Services. Order: 1. Move the discount rules into a plain type with tests. 2. Move network calls into MenuService and OrderService with protocols. 3. One @Observable Basket in the environment instead of five @State values. 4. Cut the views by feature, one per week, each with previews. 5. Colours into the asset catalog, buttons into a style. New features go into the new structure from the start. Breaks show up in the tests of the rules, in the previews, and in one UI test for a whole order.</p>',
    hint: 'Which part would hurt most if it broke? Protect that first.' }
});
