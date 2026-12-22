// Frameworks, Libraries & Tools · Chapter 22 · iOS with Swift and SwiftUI

window.LESSONS.push({
  id: 'swiftprimer',
  title: 'Swift in one sitting: the language behind iOS apps',
  summary: 'Enough Swift to read and write SwiftUI code: let and var, type inference, optionals and the ways to unwrap them, structs versus classes, enums with associated values and exhaustive switch, closures, protocols and extensions, and async/await with actors.',
  sections: [
    { heading: 'The problem', html: `<p>Every iOS framework in this chapter is written in Swift, and SwiftUI leans hard on its features: structs, protocols, closures, property wrappers and result builders. If Swift looks like "JavaScript with stricter types", SwiftUI code will look like magic. Ten core ideas cover most of what you will meet.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>let and var</b>: <code>let</code> is a constant, <code>var</code> can change. The compiler infers types: <code>let price = 2.40</code> is a <code>Double</code>.</li><li><b>Optionals</b>: <code>String?</code> means "a String or nil". You must unwrap before use: <code>if let name { … }</code>, <code>guard let name else { return }</code>, optional chaining <code>user?.address?.city</code>, a default with <code>??</code>. The force unwrap <code>name!</code> crashes when the value is nil.</li><li><b>Structs are values, classes are references</b>: assigning a struct copies it; assigning a class shares one object. SwiftUI views and most models are structs.</li><li><b>Enums with associated values</b>: <code>case shipped(tracking: String)</code>. A <code>switch</code> must cover every case, so adding a case breaks the build in every place that forgot it, which is a feature.</li><li><b>Closures</b>: <code>{ item in item.price &gt; 2 }</code>; a trailing closure goes after the call: <code>Button("Buy") { buy() }</code>.</li><li><b>Protocols and extensions</b>: a protocol is a contract (<code>Identifiable</code>, <code>Codable</code>, <code>View</code>); an extension adds methods to any type, even ones you didn't write.</li><li><b>Errors</b>: functions marked <code>throws</code> are called with <code>try</code> inside <code>do { } catch { }</code>.</li><li><b>Concurrency</b>: <code>async</code> functions are awaited; <code>actor</code> types protect their own state; <code>@MainActor</code> means "runs on the UI thread". Swift 6 checks data races at compile time.</li></ul>` },
    { heading: 'Under the hood', html: `<p>Swift compiles ahead of time to machine code through LLVM, so there is no JavaScript-style interpreter on the phone. Memory is managed by <b>automatic reference counting</b> (ARC) for classes: each object counts its strong references and is freed at zero, so two objects holding each other strongly leak; that is why closures that capture <code>self</code> sometimes use <code>[weak self]</code>. Structs live inline and are copied cheaply; arrays and strings use <b>copy-on-write</b>, so a copy only really duplicates storage when one side changes. Optionals are just an enum (<code>.none</code> / <code>.some(value)</code>) with syntax sugar on top.</p>` },
    { heading: 'Worked example', html: `<pre><code>struct Product: Identifiable, Codable {
    let id: Int
    var name: String
    var price: Double
    var allergens: [String]? = nil          // may be missing
}

enum OrderStatus {
    case placed, baking
    case ready(shelf: Int)
    case cancelled(reason: String)
}

func label(for status: OrderStatus) -&gt; String {
    switch status {                          // must be exhaustive
    case .placed: "Order placed"
    case .baking: "In the oven"
    case .ready(let shelf): "Collect from shelf \\(shelf)"
    case .cancelled(let reason): "Cancelled: \\(reason)"
    }
}

let croissant = Product(id: 1, name: "Croissant", price: 2.40)
let warning = croissant.allergens?.joined(separator: ", ") ?? "No allergens listed"

func loadMenu() async throws -&gt; [Product] {
    let (data, _) = try await URLSession.shared.data(from: menuURL)
    return try JSONDecoder().decode([Product].self, from: data)
}</code></pre><p>The <code>switch</code> returns a value from each branch (Swift 5.9+), the <code>\\(shelf)</code> syntax interpolates into a string, and <code>?.</code> plus <code>??</code> turn a missing list into a friendly default without a crash.</p>` },
    { heading: 'In real tools', html: `<ul><li><b>Xcode</b> shows the inferred type of anything when you Option-click it, and offers Fix-its for many errors (for example "insert '!'" — usually the wrong fix; prefer <code>if let</code> or <code>??</code>).</li><li><b>Swift Playgrounds</b> (Mac and iPad) and the Xcode playground template run Swift line by line, like a REPL with results in the margin.</li><li>Swift runs outside Apple platforms too: on Linux servers (Vapor) and Windows, and the open-source toolchain ships from swift.org.</li><li>Swift 6 language mode turns data-race warnings into errors; many projects move module by module.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Sprinkling <code>!</code> to silence the compiler; every <code>!</code> is a possible crash.</li><li>Expecting a struct to behave like a JavaScript object: changing a copy does not change the original.</li><li>Adding a <code>default:</code> to every switch, which hides new enum cases you should have handled.</li><li>Capturing <code>self</code> strongly in long-lived closures on classes and leaking the object.</li><li>Updating UI state from a background task instead of the main actor.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Prefer <code>let</code>, structs and enums; reach for classes when you need shared identity.</li><li>Unwrap with <code>guard let</code> early and keep the happy path unindented.</li><li>Model "one of several states" with an enum with associated values, not several optionals.</li><li>Mark UI-facing types <code>@MainActor</code> and use <code>async</code>/<code>await</code> instead of completion handlers in new code.</li><li>Turn on Swift 6 strict concurrency for new modules.</li></ul>` }
  ],
  recap: [
    'let/var with type inference; optionals must be unwrapped (if let, guard let, ?., ??).',
    'Structs copy, classes share; SwiftUI views are structs.',
    'Enums with associated values + exhaustive switch model states safely.',
    'Protocols, extensions, closures, throws/try, async/await and actors.'
  ],
  exercises: [
    {
      id: 'swf-enum', title: 'An enum with associated values and an exhaustive switch',
      instructions: '<p>Model Swift\'s <code>OrderStatus</code> in JavaScript. A status is an object <code>{ case: name, ...values }</code>. Write:</p><ul><li><code>Status</code>, an object of factory functions: <code>Status.placed()</code>, <code>Status.baking()</code>, <code>Status.ready(shelf)</code> (gives <code>{ case: \'ready\', shelf }</code>) and <code>Status.cancelled(reason)</code> (gives <code>{ case: \'cancelled\', reason }</code>).</li><li><code>CASES</code>, the array <code>[\'placed\', \'baking\', \'ready\', \'cancelled\']</code>.</li><li><code>makeSwitch(handlers)</code> that behaves like the compiler: if <code>handlers</code> is missing any case, throw <code>Error(\'Switch must be exhaustive: missing .ready\')</code> listing every missing case, comma separated in <code>CASES</code> order (e.g. <code>missing .ready, .cancelled</code>). A <code>default</code> handler counts for every case. It returns a function <code>(status) =&gt; result</code> that calls the matching handler with the status (or <code>default</code>).</li></ul>',
      starter: `const CASES = [];
const Status = {};
function makeSwitch(handlers) {
  return status => handlers[status.case](status);
}`,
      solution: `const CASES = ['placed', 'baking', 'ready', 'cancelled'];
const Status = {
  placed: () => ({ case: 'placed' }),
  baking: () => ({ case: 'baking' }),
  ready: shelf => ({ case: 'ready', shelf }),
  cancelled: reason => ({ case: 'cancelled', reason })
};
function makeSwitch(handlers) {
  if (!handlers.default) {
    const missing = CASES.filter(c => typeof handlers[c] !== 'function');
    if (missing.length) throw new Error('Switch must be exhaustive: missing ' + missing.map(c => '.' + c).join(', '));
  }
  return status => (handlers[status.case] || handlers.default)(status);
}`,
      tests: `
        test('factories', () => assertEqual([Status.ready(4), Status.cancelled('closed'), Status.placed()], [{ case: 'ready', shelf: 4 }, { case: 'cancelled', reason: 'closed' }, { case: 'placed' }]));
        test('cases', () => assertEqual(CASES, ['placed', 'baking', 'ready', 'cancelled']));
        test('exhaustive switch works', () => { const label = makeSwitch({ placed: () => 'Order placed', baking: () => 'In the oven', ready: s => 'Shelf ' + s.shelf, cancelled: s => 'Cancelled: ' + s.reason }); assertEqual([label(Status.ready(3)), label(Status.cancelled('sold out')), label(Status.baking())], ['Shelf 3', 'Cancelled: sold out', 'In the oven']); });
        test('one missing case', () => assertThrows(() => makeSwitch({ placed: () => 1, baking: () => 2, cancelled: () => 4 }), 'Switch must be exhaustive: missing .ready'));
        test('several missing, in order', () => assertThrows(() => makeSwitch({ baking: () => 2 }), 'Switch must be exhaustive: missing .placed, .ready, .cancelled'));
        test('default covers the rest', () => { const f = makeSwitch({ ready: s => 'go ' + s.shelf, default: () => 'wait' }); assertEqual([f(Status.ready(1)), f(Status.placed())], ['go 1', 'wait']); });
      `,
      hint: 'Check missing cases when the switch is built, not when it runs: that is what "compile time" means here.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'swf-copy', title: 'Struct or class?',
      instructions: '<p>What does this Swift code print?</p><pre><code>struct Basket { var items: [String] = [] }\nvar a = Basket()\nvar b = a\nb.items.append("Bun")\nprint(a.items.count, b.items.count)</code></pre>',
      options: [
        { text: '0 1', why: 'Structs are values: b is a copy, so a is unchanged.' },
        { text: '1 1', why: 'That would be true if Basket were a class.' },
        { text: '0 0', why: 'b did get the bun.' },
        { text: 'It does not compile', why: 'b is a var, so it can be changed.' }
      ],
      answer: 0,
      hint: 'Would it change if "struct" became "class"?'
    }
  ],
  quiz: [
    { q: 'What does String? mean in Swift?', options: ['A String or nil', 'A String that is being loaded', 'Any type'], answer: 0, explain: 'An optional.' },
    { q: 'Which unwrap crashes when the value is nil?', options: ['name!', 'if let name', 'name ?? "Guest"'], answer: 0, explain: 'The force unwrap.' },
    { q: 'Assigning a struct to a new variable:', options: ['Copies the value', 'Shares one object', 'Is not allowed'], answer: 0, explain: 'Value semantics.' },
    { q: 'Why avoid default: in a switch over your own enum?', options: ['So the compiler flags places that miss a newly added case', 'It is slower', 'Swift does not support it'], answer: 0, explain: 'Exhaustiveness checking.' },
    { q: 'How are Swift class instances freed?', options: ['Automatic reference counting', 'A tracing garbage collector', 'Manually with free()'], answer: 0, explain: 'ARC; watch for reference cycles.' }
  ],
  project: {
    id: 'swf-project', title: 'Model a bakery order in Swift',
    kind: 'decision',
    instructions: '<p>Sketch the Swift types for a bakery order: items with optional notes, a status that can be placed, baking, ready on a shelf or cancelled with a reason, and a function that loads orders from a server. Decide what is a struct, enum, class or actor, and where optionals belong.</p>',
    prompts: [{ label: 'Your types (names, kinds and key fields).', rows: 6 }, { label: 'Where you used optionals and why.', rows: 3 }],
    checklist: ['OrderItem and Order as structs (Identifiable, Codable).', 'OrderStatus as an enum with associated values.', 'Optional note: String? and maybe a pickup time.', 'A networking service as an actor or a struct with async throws functions.', 'No force unwraps.'],
    model: '<p><code>struct OrderItem: Identifiable, Codable { let id: UUID; var product: String; var quantity: Int; var note: String? }</code>; <code>enum OrderStatus: Codable { case placed, baking, ready(shelf: Int), cancelled(reason: String) }</code>; <code>struct Order: Identifiable, Codable { let id: UUID; var items: [OrderItem]; var status: OrderStatus; var pickupAt: Date? }</code>. <code>actor OrderService { func orders() async throws -&gt; [Order] }</code> keeps its cache safe across tasks. Optionals only where "missing" is a real state (note, pickup time); everything else is required so the decoder rejects broken data early.</p>',
    hint: 'If two optionals are never set together, it is probably an enum.'
  }
});

window.LESSONS.push({
  id: 'xcodetour',
  title: 'A tour of Xcode: projects, targets, previews, the Simulator and the debugger',
  summary: 'Where things live in Xcode: the project and its targets, schemes and run destinations, build settings, Signing & Capabilities, Swift Package Manager dependencies, the canvas preview, the Simulator, breakpoints with LLDB, the issue navigator and Instruments.',
  sections: [
    { heading: 'The problem', html: `<p>Xcode is the only way to build and ship an iOS app, and it is a big tool: five panes, dozens of settings and a build system that turns Swift, assets and entitlements into a signed app. Beginners lose hours to "which target?", "why is the preview broken?" and "where did that crash happen?". A map of the important parts saves those hours.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Project and targets</b>: a <code>.xcodeproj</code> holds one or more <b>targets</b>: the app, its unit tests, UI tests, a widget extension. Each target has its own build settings, files and Info.plist.</li><li><b>Schemes and destinations</b>: the toolbar\'s scheme picks which target to build and how (Debug or Release, test plans); the destination picks a Simulator or a connected iPhone. ⌘R runs, ⌘B builds, ⌘U tests.</li><li><b>Navigators (left)</b>: files, Find, the <b>issue navigator</b> (errors and warnings), tests, the debug navigator (threads, memory) and breakpoints.</li><li><b>Editor and canvas</b>: SwiftUI files show a live <b>preview</b> next to the code via <code>#Preview { ProductRow(product: .sample) }</code>. A compile error pauses the preview.</li><li><b>Inspectors (right)</b>: attributes of the selected view, file and help.</li><li><b>Signing &amp; Capabilities</b>: team, bundle identifier, and switches for push notifications, iCloud, App Groups, Sign in with Apple.</li><li><b>Packages</b>: File › Add Package Dependencies… uses Swift Package Manager; versions are pinned in <code>Package.resolved</code>.</li><li><b>Debug area (bottom)</b>: the console with <code>print</code> output and crash messages, and the LLDB prompt (<code>po product</code>, <code>p total</code>).</li></ul>` },
    { heading: 'Under the hood', html: `<p>Pressing Run compiles each Swift file with <code>swiftc</code>, compiles asset catalogs with <code>actool</code>, links everything, embeds frameworks, signs the bundle with your certificate and provisioning profile, installs it on the destination and attaches the debugger. The same work runs from the command line with <code>xcodebuild</code>, which is what CI uses. Previews compile your file into a small dynamic library that a preview host process renders, which is why a heavy <code>init</code> or missing sample data breaks them. Build products go to <b>DerivedData</b>; deleting it (or Product › Clean Build Folder) fixes many "impossible" build issues.</p>` },
    { heading: 'Worked example', html: `<pre><code>// 1. A crash in the console:
Thread 1: Fatal error: Unexpectedly found nil while unwrapping an Optional value
// The debugger stops on the line:
Text(user.nickname!)           // nickname was nil for a guest

// 2. Inspect in LLDB at a breakpoint:
(lldb) po user
▿ User
  - id : 42
  - nickname : nil

// 3. Fix: handle the nil case
Text(user.nickname ?? "Guest")

// A preview with sample data
#Preview("Guest") { ProfileHeader(user: .guest) }</code></pre><p>Read the red line in the console first, then the highlighted line in the editor, then the call stack in the debug navigator. Add a second <code>#Preview</code> for the edge case so you see it without running the app.</p>` },
    { heading: 'In real tools', html: `<ul><li><b>Simulator</b>: Features › Location, Device › Erase All Content and Settings (resets permissions), I/O › Keyboard, and slow animations to inspect transitions. It runs your Mac build of the app, so performance differs from a real phone.</li><li><b>Instruments</b> (Product › Profile): Time Profiler for slow code, Allocations and Leaks for memory, the SwiftUI instrument for views that update too often.</li><li><b>View Hierarchy Debugger</b> (the stacked-rectangles button) explodes the screen into 3D layers.</li><li><b>Environment overrides</b> in the debug bar switch Dark Mode and Dynamic Type sizes live.</li><li>Xcode can predict and complete whole lines of code with on-device models, and connect to chat-based coding assistants.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Adding a file to the wrong target, so the app "cannot find" a type that obviously exists.</li><li>Fixing a nil crash by accepting Xcode\'s "insert !" Fix-it.</li><li>Previews that call the real network or database and time out.</li><li>Editing the generated Info.plist keys in the wrong target (the widget extension instead of the app).</li><li>Never testing on a real device before release (camera, push and performance differ).</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Read errors top-down in the issue navigator; the first one often causes the rest.</li><li>Give every view a <code>#Preview</code> with sample data, including edge cases (long names, empty lists, Dark Mode, large text).</li><li>Use breakpoints and <code>po</code> instead of scattering <code>print</code>.</li><li>Keep build settings in shared <code>.xcconfig</code> files when the project grows, so changes show up in code review.</li><li>Run with Address and Thread Sanitizer occasionally (Scheme › Diagnostics).</li></ul>` }
  ],
  recap: [
    'Project → targets (app, tests, extensions); scheme + destination decide what runs where.',
    'Issue navigator, live #Preview canvas, Simulator, console with LLDB.',
    'Signing & Capabilities and SPM packages are part of the project.',
    'xcodebuild runs the same build from the command line.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'xc-where', title: 'Where in Xcode?',
      instructions: '<p>Sort each task into the part of Xcode where you would do it.</p>',
      buckets: ['Signing & Capabilities', 'Scheme and destination', 'Debug area (console, LLDB)', 'Issue navigator'],
      items: [
        { text: 'Turn on Push Notifications for the app', bucket: 'Signing & Capabilities', why: 'Capabilities add entitlements.' },
        { text: 'Run the app on an iPhone 16 Simulator in Release mode', bucket: 'Scheme and destination', why: 'Scheme = how, destination = where.' },
        { text: 'Print the value of an order at a breakpoint', bucket: 'Debug area (console, LLDB)', why: 'po order' },
        { text: 'See every compile error and warning in the project', bucket: 'Issue navigator', why: 'The ⚠ tab on the left.' },
        { text: 'Choose the development team and bundle identifier', bucket: 'Signing & Capabilities', why: 'Signing settings.' },
        { text: 'Read "Unexpectedly found nil while unwrapping" after a crash', bucket: 'Debug area (console, LLDB)', why: 'Runtime crashes print in the console.' }
      ],
      hint: 'Build-time problems and run-time problems show up in different places.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'xc-target', title: 'The type that "doesn\'t exist"',
      instructions: '<p>You add <code>PriceFormatter.swift</code> and use it in the app. The app builds, but the unit test target fails with "Cannot find \'PriceFormatter\' in scope". What is the most likely fix?</p>',
      options: [
        { text: 'Add @testable import Bakery at the top of the test file', why: 'Tests are a separate module; they import the app module to see its internal types.' },
        { text: 'Delete DerivedData', why: 'Sometimes useful, but this is a module visibility problem.' },
        { text: 'Make PriceFormatter a class', why: 'Struct or class doesn\'t matter here.' },
        { text: 'Rename the file', why: 'The file name is irrelevant to Swift.' }
      ],
      answer: 0,
      hint: 'Each target is its own module.'
    }
  ],
  quiz: [
    { q: 'A widget extension is:', options: ['A separate target in the same project', 'A Swift package', 'A scheme'], answer: 0, explain: 'Targets build products.' },
    { q: 'Why does a SwiftUI preview say "paused"?', options: ['The file has a compile error', 'The Mac is offline', 'The app is in Release mode'], answer: 0, explain: 'Fix the build and it resumes.' },
    { q: 'Which command builds and tests an Xcode project in CI?', options: ['xcodebuild', 'swift-format', 'pod install'], answer: 0, explain: 'xcodebuild test -scheme …' },
    { q: 'In LLDB, po order:', options: ['Prints a description of the order', 'Pushes the order to the server', 'Deletes a breakpoint'], answer: 0, explain: 'Print object.' },
    { q: 'Which tool finds slow code and memory leaks?', options: ['Instruments', 'TestFlight', 'App Store Connect'], answer: 0, explain: 'Time Profiler, Leaks.' }
  ],
  project: {
    id: 'xc-project', title: 'Set up a new app project properly',
    kind: 'decision',
    instructions: '<p>You are creating the Bakery app in Xcode for a team of three. List the targets, schemes, packages and project settings you would set up on day one, and the previews every screen should have.</p>',
    prompts: [{ label: 'Targets, schemes and packages.', rows: 4 }, { label: 'Settings and preview conventions.', rows: 4 }],
    checklist: ['App, unit test and UI test targets.', 'Debug and Release schemes (maybe Staging) with a test plan.', 'SPM packages pinned; Package.resolved committed.', 'Signing with the team account; capabilities only as needed.', 'Previews with sample data, Dark Mode and large text.'],
    model: '<p>Targets: Bakery (app), BakeryTests (unit), BakeryUITests (UI). Later a widget extension. Schemes: Bakery-Debug against a staging API and Bakery-Release; a test plan running unit tests on every PR. Packages via SPM only, with <code>Package.resolved</code> committed. Automatic signing with the team; capabilities added only when a feature needs them (Push, Sign in with Apple). Shared <code>.xcconfig</code> files for API URLs. Every view has <code>#Preview</code>s for normal, empty and error states, plus one with Dark Mode and an extra-large Dynamic Type size.</p>',
    hint: 'Think of what a new teammate needs to build and test on their first day.'
  }
});

window.LESSONS.push({
  id: 'swiftuiviews',
  title: 'SwiftUI views, modifiers and layout',
  summary: 'How SwiftUI builds screens: views as small structs with a body, modifiers that wrap views (and why their order matters), VStack, HStack, ZStack, Spacer and frames, lists and grids, images and SF Symbols, and how layout negotiates sizes between parent and child.',
  sections: [
    { heading: 'The problem', html: `<p>UIKit apps built screens by creating view objects and changing them over time. SwiftUI describes the screen as a function of data: you write what it should look like and SwiftUI keeps it up to date. It is shorter and safer, but it surprises people who expect CSS: modifiers are applied in order, stacks are not flexbox, and "why is my background the wrong size?" is everyone\'s first question.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li>A view is a struct that conforms to <code>View</code> and has a <code>body</code>. Small views compose into bigger ones.</li><li><b>Stacks</b>: <code>VStack</code> (vertical), <code>HStack</code> (horizontal), <code>ZStack</code> (layered), each with <code>alignment</code> and <code>spacing</code>. <code>Spacer()</code> pushes things apart.</li><li><b>Modifiers</b> return a new, wrapped view: <code>.padding()</code>, <code>.background(.orange)</code>, <code>.frame(width:height:)</code>, <code>.font(.headline)</code>, <code>.foregroundStyle(.secondary)</code>, <code>.clipShape(.rect(cornerRadius: 12))</code>. <b>Order matters</b>: <code>.padding().background(.orange)</code> colours the padded area; <code>.background(.orange).padding()</code> leaves the padding transparent.</li><li><b>Collections</b>: <code>List</code> (scrolling, swipe actions, sections), <code>ScrollView</code> with <code>LazyVStack</code>, and <code>LazyVGrid</code> for grids; <code>ForEach</code> needs identifiable data.</li><li><b>Images</b>: <code>Image("croissant")</code> from the asset catalog with <code>.resizable().scaledToFill()</code>, or SF Symbols with <code>Image(systemName: "cart")</code>.</li><li><b>Adaptivity</b>: Dynamic Type fonts, Dark Mode colours from the asset catalog and <code>ViewThatFits</code> for tight spaces.</li></ul><p>See modifier order in the widget, then build a product card in the simulated Xcode.</p>` },
    { heading: 'Under the hood', html: `<p>Layout is a negotiation: the parent <b>proposes</b> a size, the child <b>chooses</b> its own size, and the parent <b>places</b> it. <code>Text</code> takes only what its words need; <code>Color</code> and <code>Spacer</code> take everything offered; <code>.frame</code> proposes a new size to its child and then reports the frame size to its parent. That is why each modifier changes what later modifiers see. The <code>some View</code> return type hides a deeply nested generic type like <code>ModifiedContent&lt;ModifiedContent&lt;Text, _PaddingLayout&gt;, _BackgroundModifier&lt;Color&gt;&gt;</code>; SwiftUI uses that static structure to know which parts of the screen can change. Custom layouts conform to the <code>Layout</code> protocol and implement the same propose/place steps.</p>` },
    { heading: 'Worked example', html: `<pre><code>struct ProductRow: View {
    let product: Product

    var body: some View {
        HStack(spacing: 12) {
            Image(product.imageName)
                .resizable()
                .scaledToFill()
                .frame(width: 56, height: 56)
                .clipShape(.rect(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 2) {
                Text(product.name).font(.headline)
                Text(product.price, format: .currency(code: "GBP"))
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Image(systemName: "plus.circle.fill")
                .font(.title2)
                .foregroundStyle(.orange)
        }
        .padding(12)
        .background(.orange.opacity(0.1), in: .rect(cornerRadius: 14))
    }
}

#Preview { ProductRow(product: .croissant) }</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>The Xcode <b>canvas</b> updates as you type; in selectable mode, clicking a view in the preview highlights its code, and the Attributes inspector adds modifiers for you.</li><li>The <b>SF Symbols</b> app lists thousands of icons with their names and variants.</li><li>Apple\'s Human Interface Guidelines describe spacing, tap target sizes (44 pt) and typography.</li><li>UIKit is still inside: <code>List</code> is backed by collection views, and you can embed either toolkit in the other (lesson 22.6).</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Putting <code>.background</code> before <code>.padding</code> and wondering why the colour hugs the text.</li><li>Fixed widths everywhere (<code>.frame(width: 375)</code>), which break on other phones and large text.</li><li>Forgetting <code>.resizable()</code> before <code>.frame</code> on an image, so it stays at its natural size.</li><li>Giant <code>body</code> properties instead of small subviews.</li><li>Using <code>VStack</code> inside <code>ScrollView</code> for thousands of rows instead of <code>LazyVStack</code> or <code>List</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Read modifiers top to bottom as "wrap, then wrap again".</li><li>Prefer padding, spacing, alignment and flexible frames (<code>maxWidth: .infinity</code>) over fixed sizes.</li><li>Use semantic fonts and colours (<code>.headline</code>, <code>.secondary</code>) so Dynamic Type and Dark Mode just work.</li><li>Extract a subview when a block has its own name in your head.</li><li>Preview at the largest text size before shipping.</li></ul>` }
  ],
  recap: [
    'Views are structs with a body; stacks (V/H/Z), Spacer, List, grids.',
    'Modifiers wrap views in order: padding then background ≠ background then padding.',
    'Layout: parent proposes, child chooses, parent places.',
    'Semantic fonts/colours and flexible frames adapt to every device.'
  ],
  exercises: [
    {
      id: 'sui-order', title: 'Why modifier order matters',
      instructions: '<p>Model SwiftUI modifiers. <code>render(content, modifiers)</code> takes the content size <code>{ w, h }</code> and an array of modifiers, applied in order, each wrapping the result so far:</p><ul><li><code>[\'padding\', n]</code>: adds <code>n</code> on every side (width and height grow by <code>2n</code>).</li><li><code>[\'frame\', w, h]</code>: the size becomes exactly <code>w × h</code>.</li><li><code>[\'background\', colour]</code> and <code>[\'border\', colour]</code>: do not change the size, but record a layer.</li></ul><p>Return <code>{ size: { w, h }, layers }</code> where <code>layers</code> lists every background and border as <code>\'background orange 140x64\'</code> (the size it covers at that point). Unknown modifiers throw <code>Error(\'Unknown modifier: &lt;name&gt;\')</code>.</p>',
      starter: `function render(content, modifiers) {
  return { size: content, layers: [] };
}`,
      solution: `function render(content, modifiers) {
  let w = content.w, h = content.h;
  const layers = [];
  for (const [name, a, b] of modifiers) {
    if (name === 'padding') { w += 2 * a; h += 2 * a; }
    else if (name === 'frame') { w = a; h = b; }
    else if (name === 'background' || name === 'border') layers.push(name + ' ' + a + ' ' + w + 'x' + h);
    else throw new Error('Unknown modifier: ' + name);
  }
  return { size: { w, h }, layers };
}`,
      tests: `
        test('padding then background', () => assertEqual(render({ w: 100, h: 20 }, [['padding', 16], ['background', 'orange']]), { size: { w: 132, h: 52 }, layers: ['background orange 132x52'] }));
        test('background then padding', () => assertEqual(render({ w: 100, h: 20 }, [['background', 'orange'], ['padding', 16]]), { size: { w: 132, h: 52 }, layers: ['background orange 100x20'] }));
        test('frame resets the size', () => assertEqual(render({ w: 30, h: 30 }, [['frame', 56, 56], ['border', 'brown'], ['padding', 4]]).layers, ['border brown 56x56']));
        test('two backgrounds', () => assertEqual(render({ w: 10, h: 10 }, [['background', 'red'], ['padding', 5], ['background', 'teal']]).layers, ['background red 10x10', 'background teal 20x20']));
        test('unknown', () => assertThrows(() => render({ w: 1, h: 1 }, [['margin', 4]]), 'Unknown modifier: margin'));
        test('no modifiers', () => assertEqual(render({ w: 3, h: 4 }, []), { size: { w: 3, h: 4 }, layers: [] }));
      `,
      hint: 'Keep a running size and record each layer with the size at the moment it is applied.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'sui-stack', title: 'Pick the container',
      instructions: '<p>Sort each screen into the SwiftUI container you would reach for first.</p>',
      buckets: ['VStack / HStack', 'ZStack', 'List', 'LazyVGrid'],
      items: [
        { text: 'A price label on top of a product photo', bucket: 'ZStack', why: 'Layers.' },
        { text: 'An icon, name and price side by side in a row', bucket: 'VStack / HStack', why: 'HStack.' },
        { text: 'Settings with sections, toggles and swipe to delete', bucket: 'List', why: 'List gives sections and swipe actions.' },
        { text: 'A photo gallery of 300 cakes in three columns', bucket: 'LazyVGrid', why: 'Lazy grid in a ScrollView.' },
        { text: 'A title above a subtitle', bucket: 'VStack / HStack', why: 'VStack.' },
        { text: 'An order history of 2,000 orders you can delete from', bucket: 'List', why: 'Lazy, with swipe actions.' }
      ],
      hint: 'Few fixed items: stacks. Many items: lazy containers.'
    }
  ],
  quiz: [
    { q: 'Text("Hi").background(.orange).padding() colours:', options: ['Only the text\'s own area', 'The text plus the padding', 'The whole screen'], answer: 0, explain: 'Background was applied before padding.' },
    { q: 'Which stack layers views on top of each other?', options: ['ZStack', 'HStack', 'VStack'], answer: 0, explain: 'Z for depth.' },
    { q: 'An Image needs which modifier before .frame to scale?', options: ['.resizable()', '.bold()', '.id()'], answer: 0, explain: 'Otherwise it keeps its natural size.' },
    { q: 'In SwiftUI layout, the child:', options: ['Chooses its own size from the parent\'s proposal', 'Always fills the screen', 'Is sized only by CSS'], answer: 0, explain: 'Propose, choose, place.' },
    { q: 'For thousands of rows, use:', options: ['List or LazyVStack', 'A VStack', 'A ZStack'], answer: 0, explain: 'Lazy containers create rows on demand.' }
  ],
  project: {
    id: 'sui-project', title: 'Lay out a product detail screen',
    kind: 'decision',
    instructions: '<p>Describe, as a tree of SwiftUI views and modifiers, a product detail screen: a full-width photo with a "New" badge in a corner, the name and price, an allergen list, a quantity stepper and an "Add to basket" button pinned at the bottom. Say how it adapts to large text and small phones.</p>',
    prompts: [{ label: 'View tree (containers, views, key modifiers).', rows: 7 }, { label: 'How it adapts.', rows: 3 }],
    checklist: ['ScrollView with a VStack of content.', 'ZStack (or .overlay) for the badge on the image.', 'Semantic fonts and .foregroundStyle(.secondary).', 'Button in .safeAreaInset(edge: .bottom).', 'No fixed widths; image .resizable().scaledToFill() with a height and clipping.'],
    model: '<p><code>ScrollView { VStack(alignment: .leading, spacing: 16) { Image("croissant").resizable().scaledToFill().frame(height: 260).clipped().overlay(alignment: .topLeading) { Text("New").padding(6).background(.orange, in: .capsule).padding() }; Text(name).font(.title.bold()); Text(price, format: .currency(code: "GBP")).foregroundStyle(.secondary); AllergenList(items); Stepper("Quantity: \\(qty)", value: $qty, in: 1...12) }.padding() }.safeAreaInset(edge: .bottom) { Button("Add to basket") { … }.buttonStyle(.borderedProminent).frame(maxWidth: .infinity).padding() }</code>. Fonts are semantic, so the text grows with Dynamic Type and the scroll view makes room; nothing has a fixed width.</p>',
    hint: 'Start from the outside (scrolling, pinned button) and work inwards.'
  }
});

window.LESSONS.push({
  id: 'swiftuistate',
  title: 'State in SwiftUI: @State, @Binding, @Observable and the environment',
  summary: 'Where data lives in a SwiftUI app and how changes redraw the screen: @State for a view\'s own values, @Binding to let a child edit a parent\'s value, @Observable model classes (the Observation framework) with @Bindable, @Environment for shared values, and why there should be one source of truth.',
  sections: [
    { heading: 'The problem', html: `<p>A view struct is recreated many times a second, so a plain <code>var count = 0</code> inside it can\'t hold anything: the compiler even refuses to let <code>body</code> change it. SwiftUI needs to know which values the screen depends on, where each one is stored, and who is allowed to change it. Get that wrong and you see the classic bugs: a stepper that changes but the basket total doesn\'t, or two copies of the same value drifting apart.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>@State</b>: a value the view owns (<code>@State private var quantity = 1</code>). SwiftUI stores it outside the struct, keeps it while the view is on screen, and redraws when it changes.</li><li><b>@Binding</b>: a two-way reference to someone else\'s state. The parent passes <code>$quantity</code>; the child declares <code>@Binding var quantity: Int</code>. Built-in controls take bindings: <code>Toggle(isOn: $isGift)</code>, <code>TextField("Note", text: $note)</code>.</li><li><b>@Observable</b> (iOS 17+): mark a model class <code>@Observable</code> and any view that <b>reads</b> a property redraws when that property changes. The view that creates it keeps it in <code>@State</code>; children receive it as a plain parameter, or <code>@Bindable</code> when they need <code>$model.property</code> bindings.</li><li><b>@Environment</b>: values handed down the whole tree, such as <code>\\.colorScheme</code>, <code>\\.dismiss</code>, or your own model via <code>.environment(basket)</code> and <code>@Environment(Basket.self)</code>.</li><li>Older code uses <code>ObservableObject</code> with <code>@Published</code>, <code>@StateObject</code>, <code>@ObservedObject</code> and <code>@EnvironmentObject</code>; the ideas are the same.</li><li><b>One source of truth</b>: every piece of data has one owner; everyone else gets a binding or reads the model.</li></ul><p>Pick the right wrapper in the widget, watch a redraw in the 3D lab, then wire a basket counter in the simulated Xcode.</p>` },
    { heading: 'Under the hood', html: `<p>SwiftUI keeps a long-lived graph of your views, separate from the throwaway structs. Each <code>@State</code> is a slot in that graph, keyed by the view\'s <b>identity</b> (its position in the tree, or an explicit <code>.id</code>). When a slot changes, SwiftUI calls <code>body</code> on the views that depend on it, compares the new description with the old one, and updates only what differs on screen. <code>@Observable</code> is a macro that rewrites each stored property to record "who read me" during <code>body</code> and to notify only those readers on change, which is why it redraws less than <code>ObservableObject</code> (where any <code>@Published</code> change redraws every observer). If a view\'s identity changes (for example an <code>if/else</code> swaps two branches), its state is thrown away.</p>` },
    { heading: 'Worked example', html: `<pre><code>@Observable
final class Basket {
    var items: [Product: Int] = [:]
    var count: Int { items.values.reduce(0, +) }
    func add(_ p: Product, quantity: Int) { items[p, default: 0] += quantity }
}

struct ProductScreen: View {
    let product: Product
    @Environment(Basket.self) private var basket
    @State private var quantity = 1                  // owned here

    var body: some View {
        VStack {
            QuantityStepper(quantity: $quantity)     // child can edit it
            Button("Add \\(quantity) to basket") {
                basket.add(product, quantity: quantity)
            }
        }
    }
}

struct QuantityStepper: View {
    @Binding var quantity: Int                       // not a copy
    var body: some View { Stepper("Quantity: \\(quantity)", value: $quantity, in: 1...12) }
}

// at the root
@main struct BakeryApp: App {
    @State private var basket = Basket()
    var body: some Scene { WindowGroup { ContentView().environment(basket) } }
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Xcode previews accept <code>@Previewable @State var quantity = 3</code> inside <code>#Preview</code> so a binding-based view is interactive in the canvas.</li><li>Instruments has a SwiftUI template that counts how often each view\'s <code>body</code> runs; <code>Self._printChanges()</code> inside <code>body</code> logs which property triggered a redraw.</li><li>Persistence: SwiftData models are <code>@Model</code> classes that are observable in the same way, queried with <code>@Query</code>.</li><li>Larger apps add an architecture on top (plain MVVM with @Observable view models, or The Composable Architecture).</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Passing <code>quantity</code> (a copy) where a <code>Binding</code> was needed, or declaring <code>@State</code> in the child so it edits its own copy.</li><li>Initialising <code>@State</code> from a parameter and expecting it to follow later changes of that parameter (it only uses the first value).</li><li>Creating the model inside <code>body</code> or as a plain property, so it is recreated on every redraw.</li><li>Doing slow work in <code>body</code>; it runs often.</li><li>Mutating UI state from a background thread; mark models <code>@MainActor</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Ask "who owns this value?": that view uses <code>@State</code>; everyone else gets a binding or the model.</li><li>Keep <code>@State</code> <code>private</code>.</li><li>Prefer <code>@Observable</code> models for shared app data and inject them with <code>.environment</code>.</li><li>Derive values (totals, filtered lists) as computed properties instead of storing copies.</li><li>Keep <code>body</code> cheap and views small so redraws stay local.</li></ul>` }
  ],
  recap: [
    '@State: owned by the view; @Binding: edit someone else\'s value via $.',
    '@Observable models redraw only the views that read the changed property.',
    '@Environment shares values and models down the tree.',
    'One source of truth; derive everything else.'
  ],
  exercises: [
    {
      id: 'sst-observe', title: 'Redraw only the readers',
      instructions: '<p>Model the Observation framework. <code>createObservable(initial)</code> returns <code>{ model, view, renders }</code>:</p><ul><li><code>model</code> behaves like a plain object with the initial properties.</li><li><code>view(name, body)</code> registers a view: it runs <code>body(model)</code> immediately and records which properties <code>body</code> read. It returns what <code>body</code> returned.</li><li>Setting a property to a <b>different</b> value re-runs (immediately) only the views whose last run read that property, and re-records their reads. Setting the same value does nothing.</li><li><code>renders</code> is an object counting runs per view name, e.g. <code>{ header: 2, list: 1 }</code>.</li><li><code>lastOutput(name)</code>, also on the returned object, gives the most recent result of that view\'s body.</li></ul><p>Tip: a <code>Proxy</code> with <code>get</code> and <code>set</code> traps.</p>',
      starter: `function createObservable(initial) {
  const renders = {};
  const model = { ...initial };
  return { model, renders, view(name, body) { renders[name] = 1; return body(model); }, lastOutput() {} };
}`,
      solution: `function createObservable(initial) {
  const data = { ...initial };
  const renders = {}, views = {}, outputs = {};
  let current = null;
  const model = new Proxy(data, {
    get(t, k) { if (current && typeof k === 'string') views[current].reads.add(k); return t[k]; },
    set(t, k, v) {
      if (t[k] === v) return true;
      t[k] = v;
      Object.keys(views).forEach(n => { if (views[n].reads.has(k)) run(n); });
      return true;
    }
  });
  function run(name) {
    const prev = current;
    views[name].reads = new Set();
    current = name;
    try { outputs[name] = views[name].body(model); } finally { current = prev; }
    renders[name] = (renders[name] || 0) + 1;
    return outputs[name];
  }
  return {
    model, renders,
    view(name, body) { views[name] = { body, reads: new Set() }; return run(name); },
    lastOutput(name) { return outputs[name]; }
  };
}`,
      tests: `
        test('first render', () => { const o = createObservable({ count: 0, name: 'Ana' }); assertEqual(o.view('badge', m => 'Basket (' + m.count + ')'), 'Basket (0)'); assertEqual(o.renders, { badge: 1 }); });
        test('only readers redraw', () => { const o = createObservable({ count: 0, name: 'Ana' }); o.view('badge', m => m.count); o.view('hello', m => 'Hi ' + m.name); o.model.count = 3; assertEqual(o.renders, { badge: 2, hello: 1 }); assertEqual(o.lastOutput('badge'), 3); });
        test('same value does nothing', () => { const o = createObservable({ count: 1 }); o.view('badge', m => m.count); o.model.count = 1; assertEqual(o.renders.badge, 1); });
        test('reads are re-recorded', () => { const o = createObservable({ showName: false, name: 'Ana' }); o.view('v', m => m.showName ? m.name : '-'); o.model.name = 'Bo'; assertEqual(o.renders.v, 1); o.model.showName = true; assertEqual(o.lastOutput('v'), 'Bo'); o.model.name = 'Cy'; assertEqual([o.renders.v, o.lastOutput('v')], [3, 'Cy']); });
        test('model reads outside views are fine', () => { const o = createObservable({ a: 1 }); assertEqual(o.model.a, 1); o.model.a = 2; assertEqual(o.model.a, 2); });
      `,
      hint: 'While a body runs, remember which view is "current" so the get trap knows who is reading.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'sst-wrapper', title: 'Which property wrapper?',
      instructions: '<p>Sort each situation into the property wrapper (or attribute) that fits.</p>',
      buckets: ['@State', '@Binding', '@Observable class', '@Environment'],
      items: [
        { text: 'Whether this one screen\'s "Show allergens" section is expanded', bucket: '@State', why: 'Owned by the view.' },
        { text: 'A reusable QuantityStepper that edits the parent\'s quantity', bucket: '@Binding', why: 'Edits someone else\'s value.' },
        { text: 'The basket shared by the menu, the product screen and the checkout', bucket: '@Observable class', why: 'Shared app model (injected with .environment).' },
        { text: 'Reading the current colour scheme or the dismiss action', bucket: '@Environment', why: '\\.colorScheme, \\.dismiss.' },
        { text: 'The text the user is typing into this screen\'s search field', bucket: '@State', why: 'Local UI state.' },
        { text: 'A user session with login state and profile, read by many screens', bucket: '@Observable class', why: 'Shared model.' }
      ],
      hint: 'Owned here? Edited for someone else? Shared by many? Provided by the system?'
    }
  ],
  quiz: [
    { q: 'Where does SwiftUI keep a @State value?', options: ['In storage it manages outside the view struct', 'In the struct; it is recreated each time', 'In UserDefaults'], answer: 0, explain: 'That is why it survives redraws.' },
    { q: 'How does a parent pass a binding to quantity?', options: ['$quantity', 'quantity', '&quantity'], answer: 0, explain: 'The $ prefix projects a Binding.' },
    { q: 'With @Observable, which views redraw when basket.count changes?', options: ['Only views whose body read basket.count', 'Every view in the app', 'None until the app restarts'], answer: 0, explain: 'Property-level tracking.' },
    { q: 'A child declares @State var quantity initialised from the parent. What goes wrong?', options: ['It edits its own copy, so the parent never sees changes', 'Nothing', 'It does not compile'], answer: 0, explain: 'Use @Binding.' },
    { q: 'How is an @Observable model shared down the tree?', options: ['.environment(model) and @Environment(Model.self)', 'A global variable only', 'Info.plist'], answer: 0, explain: 'Environment injection.' }
  ],
  project: {
    id: 'sst-project', title: 'Find the sources of truth',
    kind: 'decision',
    instructions: '<p>A bakery app has: a signed-in user, a basket shown as a badge on the tab bar, a product screen with a quantity stepper and a gift toggle, a search field on the menu, and a settings screen with "Notify me when my order is ready". Decide the owner and wrapper for each value and how it reaches the views that need it.</p>',
    prompts: [{ label: 'Value → owner → wrapper.', rows: 6 }, { label: 'How shared models are injected.', rows: 3 }],
    checklist: ['Session and Basket as @Observable classes created at the app root with @State.', 'Injected with .environment and read with @Environment.', 'Quantity and gift toggle as @State in the product screen; stepper gets @Binding.', 'Search text as @State in the menu.', 'Notification preference persisted (@AppStorage or the user model).'],
    model: '<p><b>Session</b> and <b>Basket</b>: <code>@Observable</code> classes created once in <code>BakeryApp</code> as <code>@State</code> and injected with <code>.environment(…)</code>; the tab badge reads <code>basket.count</code> and redraws alone. Product screen: <code>@State private var quantity</code> and <code>isGift</code>; <code>QuantityStepper</code> takes <code>@Binding</code>; "Add" calls <code>basket.add</code>. Menu: <code>@State private var query</code> with <code>.searchable(text: $query)</code>, the filtered list is computed. Settings: <code>@AppStorage("notifyReady")</code> so it persists. Nothing is stored twice.</p>',
    hint: 'If two screens need it, it doesn\'t belong to either screen.'
  }
});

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
