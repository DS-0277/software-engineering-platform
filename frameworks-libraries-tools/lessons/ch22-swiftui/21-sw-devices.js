window.LESSONS.push({
  id: 'sw-devices',
  title: 'Mac, iPad, Watch, TV and Vision Pro',
  summary: 'One project for many devices: which parts you share, what each device is good at, targets and #if os, scenes and windows, menus and keyboard on the Mac, columns and windows on the iPad, glances on the watch, focus on the TV, and windows, volumes and spaces on the Vision Pro.',
  sections: [
    { heading: 'The problem', html: fm`
"We have the iPhone app. Can we have it on the Mac by Friday?" In SwiftUI, a tick in the project settings is enough to make it **run**. A giant phone in a window, with tiny buttons and no menu. It runs, but nobody likes it.

The same views on each device are not the goal. The goal is the same **data and rules**, with a face that fits the device: finger, mouse, crown, remote control or eyes.` },
    { heading: 'How it works', html: fm`
**What do people do there?**

<table><tr><th>Device</th><th>Distance and time</th><th>Input</th><th>The bakery on it</th></tr><tr><td>iPhone</td><td>30 cm, a minute</td><td>Finger</td><td>Order, collect</td></tr><tr><td>iPad</td><td>40 cm, half an hour</td><td>Finger, pencil, keyboard, mouse</td><td>The till in the shop</td></tr><tr><td>Mac</td><td>60 cm, the whole day</td><td>Mouse, keyboard</td><td>Plan orders and stock</td></tr><tr><td>Watch</td><td>A second</td><td>Finger, crown</td><td>Is it ready?</td></tr><tr><td>TV</td><td>3 metres, together</td><td>Remote control</td><td>The menu on the wall</td></tr><tr><td>Vision Pro</td><td>In the room</td><td>Eyes and hands</td><td>Look at a wedding cake in 3D</td></tr></table>

**What you share**: models, services, small views, colours, intents. **What is different**: navigation, sizes and the way of input.

**Three tools for differences**, from good to last resort:

1. **SwiftUI adapts by itself.** ‹NavigationSplitView›, ‹Form›, ‹Picker›, ‹.toolbar› look right on each device.
2. **Ask for the space**, not for the device: size classes and ‹ViewThatFits› ([[#sw-layout|lesson 22.6]]).
3. **Tell the compiler**, if something exists only on one system:

~~~
#if os(macOS)
    .frame(minWidth: 700, minHeight: 450)
#elseif os(watchOS)
    .containerBackground(.orange.gradient, for: .navigation)
#endif
~~~

**Scenes** describe windows. The app file is the place for them:

~~~
@main
struct BakeryApp: App {
    var body: some Scene {
        WindowGroup { RootView() }
            .commands { CommandMenu("Orders") { NewOrderButton().keyboardShortcut("n") } }
        #if os(macOS)
        Settings { SettingsView() }                              // ⌘ ,
        MenuBarExtra("Bakery", systemImage: "birthday.cake") { TodayView() }
        #endif
    }
}
~~~` },
    { heading: 'Under the hood', html: fm`
**One target or several?** iPhone, iPad, Mac, Vision Pro and TV can share **one multiplatform target**. The watch app is a target of its own, usually delivered together with the iPhone app. Shared code goes into a local Swift package, and both use it.

**‹#if› is decided when building.** The compiler removes the other branches. So there are several apps in the end, and an error in the watch branch shows up only when you build for the watch. Let your build server build **all** targets.

**Three ways to the Mac**: a real SwiftUI Mac app; **Mac Catalyst**, which brings a UIKit iPad app to the Mac; or the unchanged iPad app on a Mac with an Apple chip. The first one feels best.

**The iPad has had real windows** since iPadOS 26: people drag them to any size, several apps side by side, with a menu bar at the top. Your ‹.commands› appear there as well.

**On the TV, nobody can tap.** There is always one element in **focus**, and the remote moves it. ‹Button› can do that by itself. A view with ‹onTapGesture› cannot be reached.

**visionOS knows three kinds of places**: a **window** (flat, floats in the room), a **volume** (a 3D object you can walk around), and an **immersive space** (your app fills the room). 3D content comes from RealityKit: ‹Model3D(named: "WeddingCake")› or ‹RealityView›.

**The watch is alone.** It may be out of reach of the phone. It should load its data itself or get it early. ‹WatchConnectivity› sends small things between both.` },
    { heading: 'Worked example', html: fm`
The orders of the day: one model, three faces.

~~~
// Shared by all
@Observable final class OrderBook { var today: [Order] = []; func load() async { … } }

// iPhone, iPad, Mac: columns that collapse by themselves on narrow screens
struct OrdersView: View {
    let book: OrderBook
    @State private var chosen: Order.ID?

    var body: some View {
        NavigationSplitView {
            List(book.today, selection: $chosen) { OrderRow(order: $0) }
        } detail: {
            if let order = book.today.first(where: { $0.id == chosen }) {
                OrderDetail(order: order)
            } else {
                ContentUnavailableView("Choose an order", systemImage: "bag")
            }
        }
    }
}

// Watch: one number, one list
struct WatchOrders: View {
    let book: OrderBook
    var body: some View {
        NavigationStack {
            List(book.today.filter(\.isOpen)) { Text("\($0.number) · \($0.readyAt, style: .time)") }
                .navigationTitle("\(book.today.filter(\.isOpen).count) open")
        }
    }
}

// Mac: a table, because there is space and a mouse
Table(book.today, selection: $chosen) {
    TableColumn("No.") { Text($0.number, format: .number) }
    TableColumn("Customer", value: \.customer)
    TableColumn("Ready") { Text($0.readyAt, style: .time) }
}
~~~

‹OrderBook› does not know on which device it lives. That is what makes this cheap.` },
    { heading: 'In real tools', html: fm`
- **Add a device**: target settings, General, Supported Destinations, and the +.
- **Device Hub** has simulated iPads, watches, TVs and the Vision Pro. A Mac app runs directly on your Mac.
- **Files for one system only**: choose the platforms in the file inspector, or name them clearly, such as ‹OrdersView+Mac.swift›.
- **Previews for several devices**: change the device below the canvas, or write one ‹#Preview› each.
- **Reality Composer Pro** arranges 3D scenes for the Vision Pro.` },
    { heading: 'Common mistakes', html: fm`
- **"One layout for all"**: a huge phone on the Mac.
- **‹#if os› in the middle of each view.** After a while nobody can read it. Make small views per platform.
- **No keyboard shortcuts on the Mac.** ⌘N, ⌘F and ⌘, are expected.
- **The whole app on the watch.** One question, one answer.
- **Gestures on the TV.** Only focus and the buttons of the remote.
- **All devices at once.** Six half apps are worse than two good ones.` },
    { heading: 'Best practices', html: fm`
- Ask for each device: what does somebody want here in the first ten seconds?
- Keep models and services free of SwiftUI and ‹#if›.
- Start with iPhone and iPad together. It keeps your layout honest.
- Test on the Mac without a mouse, and on the iPad with a very narrow window.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: add the Mac to your project, run it there, and write down the first five things that feel wrong. Most of them can be repaired with ‹NavigationSplitView›, ‹.commands› and a minimum size.` }
  ],
  recap: [
    'Share data and rules, not the whole face.',
    'First let SwiftUI adapt, then ask for the space, and use #if os last.',
    'The Mac wants menus, shortcuts and tables; the watch one answer.',
    'On the TV everything needs focus.',
    'visionOS has windows, volumes and immersive spaces.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'swy-share', title: 'Share or separate?',
      instructions: '<p>The bakery app gets a Mac and a watch version. What do you share?</p>',
      buckets: ['Share', 'Write for each device'],
      items: [
        { text: 'The calculation of the discount', bucket: 'Share', why: 'A rule is a rule on each device.' },
        { text: 'The menu bar with ⌘N', bucket: 'Write for each device', why: 'The watch has none.' },
        { text: 'OrderService with its requests', bucket: 'Share', why: 'The server does not care who asks.' },
        { text: 'The main navigation', bucket: 'Write for each device', why: 'Columns here, a short list there.' },
        { text: 'The colours in the asset catalog', bucket: 'Share', why: 'One brand.' },
        { text: 'The size of the order table', bucket: 'Write for each device', why: 'The watch shows three lines.' }
      ],
      hint: 'Would the code change if the screen were ten times smaller?' },
    { id: 'swy-adapt', title: 'Choose the face by the space',
      instructions: '<p>Write <code>face({ width, input, textScale })</code>. Do not look at the name of the device.</p><ul><li>The usable width is <code>width / textScale</code>.</li><li>Below 220: <code>\'glance\'</code>. Below 600: <code>\'stack\'</code>. Below 1000: <code>\'two columns\'</code>. Otherwise <code>\'three columns\'</code>.</li><li>With <code>input</code> <code>\'remote\'</code> it is always <code>\'focus grid\'</code>.</li><li>The smallest target is 44 for <code>\'finger\'</code>, 28 for <code>\'mouse\'</code>, 60 for <code>\'eyes\'</code> and 66 for <code>\'remote\'</code>.</li></ul><p>Return <code>{ layout, target }</code>.</p>',
      starter: `function face({ width, input, textScale }) {
  return { layout: 'stack', target: 44 };
}`,
      solution: `function face({ width, input, textScale }) {
  const target = { finger: 44, mouse: 28, eyes: 60, remote: 66 }[input];
  if (input === 'remote') return { layout: 'focus grid', target };
  const w = width / textScale;
  const layout = w < 220 ? 'glance' : w < 600 ? 'stack' : w < 1000 ? 'two columns' : 'three columns';
  return { layout, target };
}`,
      tests: `
        test('phone', () => assertEqual(face({ width: 393, input: 'finger', textScale: 1 }), { layout: 'stack', target: 44 }));
        test('watch', () => assertEqual(face({ width: 205, input: 'finger', textScale: 1 }).layout, 'glance'));
        test('Mac window', () => assertEqual(face({ width: 1200, input: 'mouse', textScale: 1 }), { layout: 'three columns', target: 28 }));
        test('a narrow window on an iPad', () => assertEqual(face({ width: 400, input: 'mouse', textScale: 1 }).layout, 'stack'));
        test('large text needs more room', () => assertEqual(face({ width: 820, input: 'finger', textScale: 1.5 }).layout, 'stack'));
        test('television', () => assertEqual(face({ width: 1920, input: 'remote', textScale: 1 }), { layout: 'focus grid', target: 66 }));
      `,
      hint: 'Divide first, then go from the narrowest to the widest.' },
    { kind: 'scenario', type: 'choice', id: 'swy-tv', title: 'The remote control does nothing',
      instructions: '<p>On the TV, the menu shows large pictures of breads. The remote cannot reach any of them. Each picture has <code>.onTapGesture { open(bread) }</code>. What do you change?</p>',
      options: [
        { text: 'Make each picture the label of a Button', why: 'Buttons can receive the focus, and they show it.' },
        { text: 'Make the pictures larger', why: 'The remote still cannot reach them.' },
        { text: 'Ask people to touch the TV', why: 'Please do not.' },
        { text: 'Use #if os(tvOS) and hide the pictures', why: 'Then there is no menu at all.' }
      ],
      answer: 0,
      hint: 'Which view knows about focus by itself?' }
  ],
  quiz: [
    { q: 'When is #if os(macOS) decided?', options: ['When the app is built', 'When the app starts', 'At each update'], answer: 0, explain: 'The other branches are not in the finished app.' },
    { q: 'What should an iPhone and a watch app share?', options: ['Models and services', 'All screens', 'Nothing'], answer: 0, explain: 'The rules are the same, the faces are not.' },
    { q: 'Where do you add menus with shortcuts?', options: ['.commands on the scene', 'In the asset catalog', 'In Info.plist'], answer: 0, explain: 'On the iPad they appear in the menu bar as well.' },
    { q: 'What is a volume in visionOS?', options: ['A 3D object that people can walk around', 'The loudness', 'A flat window'], answer: 0, explain: 'Besides it there are windows and immersive spaces.' },
    { q: 'Which question should a watch app answer?', options: ['One, in a second', 'All that the phone can answer', 'None without a phone'], answer: 0, explain: 'For example: is my order ready?' }
  ],
  project: { id: 'swy-project', title: 'Where does the bakery go next?', kind: 'decision',
    instructions: '<p>The iPhone app runs well. There is time for <b>two</b> more devices this year. Choose, and describe the first ten seconds on each one.</p>',
    prompts: [{ label: 'Your two devices, and who uses them', rows: 3 }, { label: 'The first ten seconds on each', rows: 4 }, { label: 'What is shared, what is new', rows: 4 }],
    checklist: ['The choice starts with people, not with technology.', 'Each device has a job of its own.', 'Models and services are shared.', 'The input fits: shortcuts, crown, focus or eyes.', 'You say what you will not build.', 'All targets are built by the build server.'],
    model: '<p>iPad and watch. iPad: the till in the shop. It opens with the open orders on the left and the first one on the right, big buttons for floury fingers, a scanner for the order code. Watch: for customers. It opens with "Order 12, ready in 8 minutes", nothing else, plus a complication. Shared: OrderBook, OrderService, colours and intents in a package. New: a split view for the till, one screen for the watch. Not built: ordering on the watch, and the TV. The build server builds iPhone, iPad and watch for each pull request.</p>',
    hint: 'Who would be happy about it on the first day?' }
});
