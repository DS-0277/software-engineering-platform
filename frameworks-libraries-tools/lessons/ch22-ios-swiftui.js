// Frameworks, Libraries & Tools · Chapter 22 · iOS with Swift and SwiftUI

window.LESSONS.push({
  id: 'swiftuidata',
  title: 'Navigation, lists and networking in SwiftUI',
  summary: 'Building real screens: NavigationStack with value-based links and a navigation path for deep links, List and ForEach with stable identity, loading data with .task and async/await, decoding JSON with Codable, loading and error states, pull to refresh, and where SwiftData fits.',
  sections: [
    { heading: 'The problem', html: `<p>Real apps are lists that load from a server, open a detail screen, and sometimes need to jump straight to a screen from a notification. Each step has a trap: a list that shows the wrong row because two items share an id, a <code>try!</code> that crashes the moment the train enters a tunnel, a detail screen that can\'t be opened from a link because navigation is hard-wired into buttons.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>NavigationStack</b> holds a stack of screens. <code>NavigationLink(value: product)</code> pushes a value; <code>.navigationDestination(for: Product.self) { ProductScreen(product: $0) }</code> decides which screen shows it. Bind a <code>path</code> (<code>@State var path = NavigationPath()</code> or an array) to push, pop or jump in code, which is how deep links work.</li><li>Other presentations: <code>.sheet</code>, <code>.fullScreenCover</code>, <code>TabView</code>, and <code>NavigationSplitView</code> for iPad and Mac.</li><li><b>Lists</b>: <code>List(products) { ProductRow(product: $0) }</code> needs each element to be <code>Identifiable</code> with a <b>stable, unique</b> <code>id</code>. Using <code>id: \\.name</code> on non-unique names confuses rows, animations and taps.</li><li><b>Loading</b>: <code>.task { await load() }</code> runs when the view appears and is cancelled when it disappears. Use <code>.refreshable</code> for pull to refresh.</li><li><b>Networking</b>: <code>URLSession.shared.data(from:)</code> with <code>async</code>/<code>await</code>; decode with <code>JSONDecoder</code> into <code>Codable</code> structs (<code>.convertFromSnakeCase</code> maps <code>unit_price</code> to <code>unitPrice</code>).</li><li><b>States</b>: model loading, loaded, empty and failed explicitly (an enum) and show <code>ProgressView</code>, the list, <code>ContentUnavailableView</code> or an error with a Retry button.</li></ul><p>Build the menu list in the simulated Xcode: fix a crash when offline and a wrong-row bug.</p>` },
    { heading: 'Under the hood', html: `<p><code>.task</code> attaches a Swift concurrency task to the view\'s lifetime: leaving the screen cancels it, and <code>URLSession</code> stops the request. Code after <code>await</code> in a <code>@MainActor</code> view resumes on the main thread, so assigning to <code>@State</code> is safe. <code>JSONDecoder</code> uses the <code>Codable</code> conformance the compiler generated for your struct: each stored property becomes a <code>CodingKey</code>; a missing required key throws <code>keyNotFound</code>, a wrong type throws <code>typeMismatch</code>, and an optional property quietly becomes nil. <code>List</code> uses each row\'s id to diff old and new data: duplicate ids mean SwiftUI cannot tell rows apart, so it may reuse the wrong row\'s state.</p>` },
    { heading: 'Worked example', html: `<pre><code>struct Product: Identifiable, Codable, Hashable {
    let id: Int
    let name: String
    let unitPrice: Double        // "unit_price" in JSON
}

struct MenuScreen: View {
    enum Phase { case loading, loaded([Product]), failed(String) }
    @State private var phase = Phase.loading
    @State private var path: [Product] = []

    var body: some View {
        NavigationStack(path: $path) {
            Group {
                switch phase {
                case .loading: ProgressView()
                case .loaded(let products):
                    List(products) { p in NavigationLink(p.name, value: p) }
                case .failed(let message):
                    ContentUnavailableView {
                        Label("Can't load the menu", systemImage: "wifi.slash")
                    } description: { Text(message) } actions: {
                        Button("Retry") { Task { await load() } }
                    }
                }
            }
            .navigationTitle("Menu")
            .navigationDestination(for: Product.self) { ProductScreen(product: $0) }
            .task { await load() }
            .refreshable { await load() }
        }
    }

    func load() async {
        do {
            let (data, _) = try await URLSession.shared.data(from: .menu)
            let d = JSONDecoder(); d.keyDecodingStrategy = .convertFromSnakeCase
            phase = .loaded(try d.decode([Product].self, from: data))
        } catch { phase = .failed(error.localizedDescription) }
    }
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>The <b>Network Link Conditioner</b> (Xcode\'s Additional Tools) and the Simulator\'s offline testing show how screens behave on bad networks.</li><li>Deep links: <code>.onOpenURL { url in path = route(url) }</code> handles <code>bakery://product/12</code> and universal links.</li><li>Popular libraries: Alamofire (networking), Kingfisher or Nuke (image loading), though <code>URLSession</code> and <code>AsyncImage</code> cover a lot.</li><li><b>SwiftData</b>: <code>@Model</code> classes saved on device and queried with <code>@Query(sort: \\.name)</code>; a good cache for offline-first apps.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li><code>try!</code> on network calls: the first timeout crashes the app.</li><li>Non-unique ids (<code>id: \\.name</code>, <code>id: \\.self</code> on duplicates).</li><li>Starting requests in <code>init</code> or <code>onAppear</code> without cancellation, so leaving the screen still updates it.</li><li>No empty or error state: a blank screen when there is nothing to show.</li><li>Navigation decided by many nested <code>NavigationLink(destination:)</code>s, which can\'t be driven from a deep link.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Value-based navigation with a path you own; route deep links by building that path.</li><li>Server ids (or UUIDs) as <code>id</code>, never display text.</li><li>Model loading as an enum and design every state, including empty and failed.</li><li>Use <code>.task</code> for loading and <code>.refreshable</code> for refresh; handle <code>CancellationError</code> quietly.</li><li>Decode into small <code>Codable</code> structs and map to your app\'s models at the edge.</li></ul>` }
  ],
  recap: [
    'NavigationStack + NavigationLink(value:) + navigationDestination; a path makes deep links easy.',
    'List/ForEach need stable, unique ids.',
    '.task + async/await + Codable; never try! on the network.',
    'Design loading, empty and error states.'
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
    {
      id: 'cod-decode', title: 'Decode like Codable',
      instructions: '<p>Model <code>JSONDecoder</code> with <code>.convertFromSnakeCase</code>. <code>decode(json, schema)</code> takes a JSON object and a schema like <code>{ id: \'number\', unitPrice: \'number\', note: \'string?\' }</code>:</p><ul><li>Each schema key is camelCase; read it from the JSON key in snake_case (<code>unitPrice</code> ← <code>unit_price</code>).</li><li>A type ending in <code>?</code> is optional: missing or <code>null</code> gives <code>null</code>.</li><li>A missing (or null) required key throws <code>Error(\'keyNotFound: unit_price\')</code> (the JSON key).</li><li>A value of the wrong type (<code>typeof</code>) throws <code>Error(\'typeMismatch: unit_price expected number\')</code>.</li><li>Extra JSON keys are ignored. Return the decoded object with camelCase keys in schema order.</li></ul>',
      starter: `function decode(json, schema) {
  return { ...json };
}`,
      solution: `function decode(json, schema) {
  const out = {};
  for (const key of Object.keys(schema)) {
    const jsonKey = key.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
    let type = schema[key];
    const optional = type.endsWith('?');
    if (optional) type = type.slice(0, -1);
    const v = json[jsonKey];
    if (v === undefined || v === null) {
      if (optional) { out[key] = null; continue; }
      throw new Error('keyNotFound: ' + jsonKey);
    }
    if (typeof v !== type) throw new Error('typeMismatch: ' + jsonKey + ' expected ' + type);
    out[key] = v;
  }
  return out;
}`,
      tests: `
        test('snake case and optional', () => assertEqual(decode({ id: 1, name: 'Croissant', unit_price: 2.4 }, { id: 'number', name: 'string', unitPrice: 'number', note: 'string?' }), { id: 1, name: 'Croissant', unitPrice: 2.4, note: null }));
        test('missing key', () => assertThrows(() => decode({ id: 1 }, { id: 'number', unitPrice: 'number' }), 'keyNotFound: unit_price'));
        test('null required', () => assertThrows(() => decode({ id: null }, { id: 'number' }), 'keyNotFound: id'));
        test('type mismatch', () => assertThrows(() => decode({ id: 1, unit_price: '2.40' }, { id: 'number', unitPrice: 'number' }), 'typeMismatch: unit_price expected number'));
        test('extra keys ignored, schema order', () => assertEqual(Object.keys(decode({ z: 1, is_vegan: true, id: 3 }, { id: 'number', isVegan: 'boolean' })), ['id', 'isVegan']));
        test('optional present', () => assertEqual(decode({ allergen_note: 'nuts' }, { allergenNote: 'string?' }), { allergenNote: 'nuts' }));
      `,
      hint: 'Turn each capital letter into "_" plus its lowercase.'
    }
  ],
  quiz: [
    { q: 'What makes deep links easy in SwiftUI navigation?', options: ['Binding a navigation path you can set in code', 'Hard-coding NavigationLink destinations', 'Using sheets only'], answer: 0, explain: 'Build the path from the URL.' },
    { q: 'Two products named "Croissant" with ForEach(products, id: \\.name):', options: ['Rows can be confused, so taps and animations go wrong', 'Works perfectly', 'Does not compile'], answer: 0, explain: 'Ids must be unique and stable.' },
    { q: 'Why .task instead of starting a Task in init?', options: ['It is cancelled automatically when the view disappears', 'It is faster', 'It works without async'], answer: 0, explain: 'Tied to the view\'s lifetime.' },
    { q: 'A missing optional property in JSON decodes to:', options: ['nil', 'A crash', 'An empty string'], answer: 0, explain: 'Required keys throw keyNotFound.' },
    { q: 'The safest way to call a throwing network function:', options: ['do { try await … } catch { show an error }', 'try!', 'Ignore the error with try? everywhere without telling the user'], answer: 0, explain: 'Handle and show it.' }
  ],
  project: {
    id: 'nst-project', title: 'Design the menu flow',
    kind: 'decision',
    instructions: '<p>Plan the bakery menu: categories, a product list per category, product detail and reviews. Notifications can link straight to a product\'s reviews. Describe the navigation, the data loading and the states each screen shows.</p>',
    prompts: [{ label: 'Navigation (stack, path, deep links).', rows: 4 }, { label: 'Loading and states per screen.', rows: 4 }],
    checklist: ['NavigationStack with a path of enum Route values.', '.onOpenURL builds the path for bakery://product/12/reviews.', 'Identifiable models with server ids.', '.task loads, .refreshable refreshes, errors caught.', 'Loading, empty, failed (with Retry) and loaded states.'],
    model: '<p><code>enum Route: Hashable { case category(Int), product(Int), reviews(Int) }</code>, <code>@State var path: [Route]</code> in the root <code>NavigationStack</code>, one <code>navigationDestination(for: Route.self)</code> switch. <code>.onOpenURL</code> parses the link and sets <code>path = [.product(12), .reviews(12)]</code>. Each screen owns a <code>Phase</code> enum, loads in <code>.task</code> with <code>do/catch</code>, supports <code>.refreshable</code>, and shows <code>ProgressView</code>, <code>ContentUnavailableView</code> for empty and failed (with Retry), or the list. Models are <code>Codable</code> and <code>Identifiable</code> by server id; SwiftData caches the last menu for offline use.</p>',
    hint: 'If a notification can open it, it must be reachable by setting the path.'
  }
});

window.LESSONS.push({
  id: 'iosship',
  title: 'UIKit interop, testing and shipping an iOS app',
  summary: 'Finishing an iOS app: using UIKit views and controllers from SwiftUI (and the other way round), unit tests with Swift Testing and XCTest, UI tests with XCUITest, profiling with Instruments, and the path from archive to TestFlight and the App Store, by hand, with Xcode Cloud or with fastlane.',
  sections: [
    { heading: 'The problem', html: `<p>SwiftUI covers most screens, but some features still live in UIKit (a mature map view setup, a camera screen, a third-party SDK that gives you a <code>UIViewController</code>), and most large apps mix both. Then the app has to be trustworthy: tests that run on every change, a check for slow screens, and a repeatable way to get a signed build to testers and the App Store.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>UIKit inside SwiftUI</b>: wrap a view with <code>UIViewRepresentable</code> (or a controller with <code>UIViewControllerRepresentable</code>): <code>makeUIView</code> creates it once, <code>updateUIView</code> pushes SwiftUI state into it, and a <code>Coordinator</code> receives delegate callbacks.</li><li><b>SwiftUI inside UIKit</b>: <code>UIHostingController(rootView: ProductRow(…))</code> drops a SwiftUI view into an existing UIKit app, screen by screen.</li><li><b>Unit tests</b>: <b>Swift Testing</b> (<code>import Testing</code>, <code>@Test</code>, <code>#expect(total == 4.80)</code>, parameterised tests with <code>arguments:</code>) or the older <b>XCTest</b> (<code>XCTestCase</code>, <code>XCTAssertEqual</code>). Both run with ⌘U and in CI.</li><li><b>UI tests</b>: XCUITest launches the app and taps through it using accessibility identifiers: <code>app.buttons["addToBasket"].tap()</code>.</li><li><b>Profiling</b>: Instruments on a real device before release.</li><li><b>Shipping</b>: Product › Archive builds a Release archive; the Organizer validates and uploads it to <b>App Store Connect</b>; <b>TestFlight</b> sends it to testers; then you submit for <b>App Review</b> with screenshots, privacy details ("nutrition labels") and a demo login. Automate with <b>Xcode Cloud</b> or <b>fastlane</b> (<code>fastlane beta</code>).</li></ul><p>Run the tests and ship a TestFlight build in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>A representable is a bridge object that SwiftUI keeps in its graph: the UIKit view is created once and then updated, never recreated on each redraw, so <code>updateUIView</code> must be cheap and idempotent. Unit tests run inside a test host (your app process) or as a standalone bundle; <code>@testable import Bakery</code> exposes <code>internal</code> types. Swift Testing runs tests in parallel by default, so tests must not share mutable state. An archive is a Release build plus debug symbols (dSYMs) so crash reports from users can be symbolicated back to file and line. Uploading re-signs nothing: the archive must already be signed with a distribution identity and a profile matching the bundle id and capabilities.</p>` },
    { heading: 'Worked example', html: `<pre><code>// UIKit map inside SwiftUI
struct ShopMap: UIViewRepresentable {
    var shops: [Shop]
    func makeUIView(context: Context) -&gt; MKMapView { MKMapView() }
    func updateUIView(_ map: MKMapView, context: Context) {
        map.removeAnnotations(map.annotations)
        map.addAnnotations(shops.map(\\.annotation))
    }
}

// Swift Testing
import Testing
@testable import Bakery

@Test("Basket total", arguments: [(1, 2.40), (3, 7.20), (12, 25.92)])
func total(quantity: Int, expected: Double) {
    var basket = Basket()
    basket.add(.croissant, quantity: quantity)   // 10% off a dozen
    #expect(basket.total == expected)
}

// fastlane/Fastfile
lane :beta do
  build_app(scheme: "Bakery")
  upload_to_testflight
end</code></pre>` },
    { heading: 'In real tools', html: `<ul><li><b>Xcode Cloud</b> (in App Store Connect) builds, tests and ships on Apple\'s machines from your Git repo; GitHub Actions or Bitrise with fastlane is the common alternative.</li><li><b>Crash reports</b> arrive in Xcode\'s Organizer and in tools like Firebase Crashlytics or Sentry.</li><li><b>Snapshot tests</b> (swift-snapshot-testing) compare rendered views with reference images.</li><li><b>Privacy manifests</b> (<code>PrivacyInfo.xcprivacy</code>) declare data collected and "required reason" APIs; App Store Connect rejects uploads that miss them for listed SDKs.</li><li>Phased release spreads an update over seven days and can be paused.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Creating the UIKit view in <code>updateUIView</code>, so it is rebuilt on every state change.</li><li>Tests that depend on the network or on each other\'s state, and fail randomly in parallel.</li><li>UI tests that find buttons by visible text, which breaks with every translation.</li><li>Uploading a build with the same build number as the last one (rejected).</li><li>Submitting without a demo account or with placeholder screenshots; App Review rejects it.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Migrate screen by screen with <code>UIHostingController</code> and representables instead of a big rewrite.</li><li>Put logic in plain types and unit test it; keep UI tests for a few critical journeys (login, checkout).</li><li>Use accessibility identifiers in UI tests.</li><li>Automate archive and upload from CI with an incrementing build number and secrets in the CI store.</li><li>Ship to TestFlight first, then a phased release while watching crash-free users.</li></ul>` }
  ],
  recap: [
    'UIViewRepresentable / UIViewControllerRepresentable bring UIKit in; UIHostingController takes SwiftUI out.',
    'Swift Testing (@Test, #expect) or XCTest for units; XCUITest for journeys.',
    'Archive → App Store Connect → TestFlight → App Review → phased release.',
    'Automate with Xcode Cloud or fastlane.'
  ],
  exercises: [
    {
      id: 'swt-runner', title: 'A tiny Swift Testing runner',
      instructions: '<p>Model Swift Testing. <code>createSuite()</code> returns <code>{ test, run }</code>:</p><ul><li><code>test(name, fn)</code> registers a test; <code>test(name, args, fn)</code> registers a <b>parameterised</b> test that runs once per argument.</li><li>Each run gets an <code>expect(condition, message)</code> function as its last parameter: <code>fn(expect)</code>, or <code>fn(arg, expect)</code>. A failed expect is <b>recorded</b> (like <code>#expect</code>) and the test keeps running. A thrown error is recorded as <code>\'threw: &lt;message&gt;\'</code> and ends that run.</li><li><code>run()</code> returns <code>{ passed, failed, issues }</code>: counts of runs and a list of issues as <code>\'name: message\'</code>, or <code>\'name(arg): message\'</code> for parameterised runs (the arg via <code>JSON.stringify</code>).</li></ul>',
      starter: `function createSuite() {
  const tests = [];
  return { test(name, a, b) { tests.push({ name, fn: b || a }); }, run() { return { passed: tests.length, failed: 0, issues: [] }; } };
}`,
      solution: `function createSuite() {
  const tests = [];
  return {
    test(name, a, b) { if (typeof a === 'function') tests.push({ name, fn: a }); else tests.push({ name, args: a, fn: b }); },
    run() {
      let passed = 0, failed = 0;
      const issues = [];
      const once = (label, call) => {
        let ok = true;
        const expect = (cond, msg) => { if (!cond) { ok = false; issues.push(label + ': ' + msg); } };
        try { call(expect); } catch (e) { ok = false; issues.push(label + ': threw: ' + e.message); }
        if (ok) passed++; else failed++;
      };
      for (const t of tests) {
        if (t.args) t.args.forEach(arg => once(t.name + '(' + JSON.stringify(arg) + ')', ex => t.fn(arg, ex)));
        else once(t.name, ex => t.fn(ex));
      }
      return { passed, failed, issues };
    }
  };
}`,
      tests: `
        test('simple pass and fail', () => { const s = createSuite(); s.test('adds', ex => ex(1 + 1 === 2, 'math')); s.test('total', ex => ex(2.4 * 2 === 5, 'total should be 4.8')); assertEqual(s.run(), { passed: 1, failed: 1, issues: ['total: total should be 4.8'] }); });
        test('expect does not stop the test', () => { const s = createSuite(); let reached = false; s.test('t', ex => { ex(false, 'a'); ex(false, 'b'); reached = true; }); const r = s.run(); assertEqual([r.issues, reached], [['t: a', 't: b'], true]); });
        test('parameterised', () => { const s = createSuite(); s.test('even', [2, 3, 4], (n, ex) => ex(n % 2 === 0, 'not even')); assertEqual(s.run(), { passed: 2, failed: 1, issues: ['even(3): not even'] }); });
        test('throwing', () => { const s = createSuite(); s.test('boom', () => { throw new Error('offline'); }); assertEqual(s.run().issues, ['boom: threw: offline']); });
        test('object args', () => { const s = createSuite(); s.test('price', [{ q: 1 }], (a, ex) => ex(false, 'x')); assertEqual(s.run().issues, ['price({"q":1}): x']); });
      `,
      hint: 'Write one helper that runs a single labelled call and counts it; use it for both kinds of tests.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ios-bridge', title: 'A UIKit SDK in a SwiftUI app',
      instructions: '<p>Your SwiftUI app must show a payment provider\'s card-entry screen, which its SDK ships only as a <code>UIViewController</code> subclass with a delegate that reports success or failure. What do you do?</p>',
      options: [
        { text: 'Wrap it in UIViewControllerRepresentable with a Coordinator as the delegate, and present it in a .sheet', why: 'The standard bridge; the coordinator turns delegate calls into SwiftUI state changes.' },
        { text: 'Rewrite the app in UIKit', why: 'Far too much; bridging is built in.' },
        { text: 'Rebuild the payment screen yourself in SwiftUI', why: 'You would lose the SDK\'s compliance and updates.' },
        { text: 'Use UIHostingController', why: 'That goes the other way: SwiftUI inside UIKit.' }
      ],
      answer: 0,
      hint: 'Which direction is the bridge going?'
    }
  ],
  quiz: [
    { q: 'To use a UIKit view in SwiftUI, conform a type to:', options: ['UIViewRepresentable', 'UIHostingController', 'Codable'], answer: 0, explain: 'make + update.' },
    { q: 'In Swift Testing, a failed #expect:', options: ['Is recorded and the test continues', 'Stops the whole suite', 'Is ignored'], answer: 0, explain: '#require stops the test.' },
    { q: 'UI tests should find elements by:', options: ['Accessibility identifiers', 'Pixel coordinates', 'Translated button text'], answer: 0, explain: 'Stable across languages.' },
    { q: 'What do testers install before the App Store release?', options: ['TestFlight builds', 'The Xcode project', 'A .dmg'], answer: 0, explain: 'TestFlight.' },
    { q: 'Why keep dSYMs from an archive?', options: ['To symbolicate crash reports to file and line', 'To make the app smaller', 'To sign the app'], answer: 0, explain: 'Debug symbols.' }
  ],
  project: {
    id: 'ios-project', title: 'A release pipeline for the Bakery iOS app',
    kind: 'decision',
    instructions: '<p>Design how code gets from a merged pull request to the App Store for the Bakery app: tests, signing, build numbers, TestFlight groups, review, release and monitoring.</p>',
    prompts: [{ label: 'Pipeline steps and tools.', rows: 5 }, { label: 'Safety nets.', rows: 3 }],
    checklist: ['Unit tests (Swift Testing) on every PR; a few UI tests for checkout.', 'CI: Xcode Cloud or fastlane on GitHub Actions; secrets in CI.', 'Auto-incrementing build numbers.', 'TestFlight internal then external testers.', 'Phased release + crash monitoring; pause on regressions.'],
    model: '<p>Every PR runs <code>xcodebuild test</code> (unit tests plus a checkout UI test) on CI. Merges to <code>release/*</code> run <code>fastlane beta</code>: set the build number from the CI run, <code>build_app</code>, <code>upload_to_testflight</code> for the internal group (instant) and an external group after beta review. After a few days, submit with a demo account and current screenshots; release with a 7-day phased release while watching crash-free users in Crashlytics; pause and ship a fix if it drops. Signing uses an App Store Connect API key and match (or Xcode Cloud\'s managed signing), never a developer\'s laptop.</p>',
    hint: 'Assume the person who knows the signing setup is on holiday.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which Swift unwrap is safe when the value may be nil?', options: ['if let / guard let / ??', 'value!', 'as!'], answer: 0, explain: '! crashes on nil.' },
  { q: 'In SwiftUI, .padding().background(.orange) colours:', options: ['The padded area too', 'Only the text', 'Nothing'], answer: 0, explain: 'Modifiers wrap in order.' },
  { q: 'A child view that must edit its parent\'s value declares:', options: ['@Binding', '@State', '@Environment'], answer: 0, explain: 'The parent passes $value.' },
  { q: 'What should List rows be identified by?', options: ['A stable, unique id such as the server id', 'The display name', 'The row index after sorting'], answer: 0, explain: 'Identifiable.' },
  { q: 'Which command-line tool builds and tests Xcode projects in CI?', options: ['xcodebuild', 'gradlew', 'npm'], answer: 0, explain: 'fastlane wraps it.' }
);
