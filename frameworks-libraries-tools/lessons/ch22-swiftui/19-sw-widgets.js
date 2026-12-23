window.LESSONS.push({
  id: 'sw-widgets',
  title: 'Widgets, Live Activities and Siri',
  summary: 'Your app outside of your app: widgets and their timelines, buttons in a widget, a Live Activity that follows an order on the Lock Screen and in the Dynamic Island, App Intents as the one door for Siri, Shortcuts, Spotlight and controls, and how the parts share data.',
  sections: [
    { heading: 'The problem', html: fm`
A customer has ordered a cake and wants to know one thing: is it ready? Unlock the phone, find the app, open it, tap Orders. Twelve times this afternoon.

The answer could simply be on the Lock Screen. iOS offers many such places: Home Screen, Lock Screen, Dynamic Island, Control Center, Siri, the watch. You do not build each one anew. Two frameworks cover them all: **WidgetKit** shows, and **App Intents** acts.` },
    { heading: 'How it works', html: fm`
<table><tr><th>Part</th><th>For</th><th>Lives</th></tr><tr><td>**Widget**</td><td>A look at something: today's bread</td><td>Always there, changes now and then</td></tr><tr><td>**Live Activity**</td><td>Something that is happening right now: my order</td><td>Up to 8 hours</td></tr><tr><td>**Control**</td><td>One action in the Control Center: order the usual</td><td>Always there</td></tr><tr><td>**App Intent**</td><td>The action itself</td><td>Whenever somebody calls it</td></tr></table>

**A widget is not a small app.** It does not run all the time. You deliver a **timeline**: a list of pictures with times. The system takes the pictures, stores them and shows the right one:

~~~
struct Provider: TimelineProvider {
    func getTimeline(in context: Context, completion: @escaping (Timeline<BreadEntry>) -> Void) {
        let entries = [
            BreadEntry(date: today(at: 6),  text: "Fresh: rye"),
            BreadEntry(date: today(at: 11), text: "Fresh: focaccia"),
            BreadEntry(date: today(at: 18), text: "Closed")
        ]
        completion(Timeline(entries: entries, policy: .after(tomorrow(at: 6))))
    }
    // also: placeholder(in:) and getSnapshot(in:completion:)
}
~~~

All three pictures are made in the morning. Then the widget sleeps until tomorrow.

**A Live Activity** has a fixed part (the order number) and a part that changes (the step). Your app starts it. Your app or a push updates it:

~~~
struct OrderAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var step: String
        var readyAt: Date
    }
    let number: Int
}
~~~

**An App Intent** is an action with a name that the system knows:

~~~
struct OrderUsual: AppIntent {
    static let title: LocalizedStringResource = "Order the usual"

    func perform() async throws -> some IntentResult & ProvidesDialog {
        let order = try await OrderService.shared.orderUsual()
        return .result(dialog: "Done. Ready at \(order.readyAt.formatted(date: .omitted, time: .shortened)).")
    }
}
~~~

This one struct works in Shortcuts, in Spotlight, on the Action button, as a control, and as a button in a widget: ‹Button("The usual", intent: OrderUsual())›.` },
    { heading: 'Under the hood', html: fm`
**A widget is another program.** It is an **extension**, delivered inside your app, but it runs on its own. It cannot see the variables of your app. Both meet in a shared folder, the **App Group**: ‹UserDefaults(suiteName: "group.com.example.bakery")›, or a SwiftData store in it. After a change, the app calls ‹WidgetCenter.shared.reloadAllTimelines()›.

**There is a budget.** The system limits how often a widget may load new timelines each day. How often depends on how much it is looked at. While your app is open, reloads do not count. So plan ahead, instead of asking every five minutes. For a countdown you need no new picture at all: ‹Text(readyAt, style: .timer)› counts by itself.

**Limits of a Live Activity.** All data together may be 4 KB. After 8 hours the system ends it. It may stay on the Lock Screen for up to 4 more hours. The code has no network access: new values have to be brought to it. And you have to design all its forms: Lock Screen, and in the Dynamic Island compact, minimal and expanded.

**What about Siri?** For fixed sentences, you add an ‹AppShortcutsProvider› with phrases such as "Order the usual in \(.applicationName)". For free conversation, Siri needs to know what your action **means**. For common kinds, such as messages and photos, Apple offers **schemas**: ‹@AppIntent(schema: …)› and ‹@AppEntity(schema: …)›. If your action matches one, Siri understands requests that you never wrote down.` },
    { heading: 'Worked example', html: fm`
The order on the Lock Screen and in the Dynamic Island.

~~~
struct OrderActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: OrderAttributes.self) { context in
            HStack {                                             // Lock Screen
                VStack(alignment: .leading) {
                    Text("Order \(context.attributes.number)").font(.headline)
                    Text(context.state.step)
                }
                Spacer()
                Text(context.state.readyAt, style: .timer).monospacedDigit()
            }
            .padding()
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.bottom) { Text(context.state.step) }
            } compactLeading: {
                Image(systemName: "flame.fill")
            } compactTrailing: {
                Text(context.state.readyAt, style: .timer).frame(width: 44)
            } minimal: {
                Image(systemName: "flame.fill")
            }
        }
    }
}

// In the app, after the order
let activity = try Activity.request(
    attributes: OrderAttributes(number: 12),
    content: .init(state: .init(step: "In the oven", readyAt: readyAt), staleDate: readyAt),
    pushType: .token
)

// Later
await activity.update(.init(state: .init(step: "Ready!", readyAt: .now), staleDate: nil))
await activity.end(nil, dismissalPolicy: .after(.now + 600))
~~~

‹staleDate› is honest: if no update has arrived by then, ‹context.isStale› is true, and you can show "Last known: in the oven".` },
    { heading: 'In real tools', html: fm`
- **Make the extension**: File › New › Target › Widget Extension, with a tick for Live Activity.
- **Previews with a timeline**: ‹#Preview(as: .systemSmall) { BreadWidget() } timeline: { entry1; entry2 }›. The canvas lets you click through the pictures.
- **Your intents appear in the Shortcuts app** right after the first start.
- **Without a budget**: while Xcode is running your widget, reloads are not limited.
- **AppIntentsTesting**, new in iOS 27, runs intents in tests.` },
    { heading: 'Common mistakes', html: fm`
- **A widget as a small app** with scrolling and text fields. It cannot do that.
- **Reloading every minute.** The budget is gone by noon.
- **No App Group.** The widget shows sample data forever.
- **A Live Activity that never ends.** "In the oven" at midnight.
- **Private things on the Lock Screen.** Use ‹.privacySensitive()›.
- **Logic twice**, in the app and in the intent. Both should call the same service.` },
    { heading: 'Best practices', html: fm`
- One widget, one message. It should be understood in a second.
- Plan the pictures of the whole day at once.
- Write the most important actions of your app as App Intents. You will use them in five places.
- Link the widget to the right page with ‹.widgetURL›, not to the start page.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: write ‹OrderUsual› with a fixed answer, start the app once, and look for it in Shortcuts. Then put it on a button in a widget.` }
  ],
  recap: [
    'A widget shows a timeline of prepared pictures; it does not run all the time.',
    'A Live Activity follows one event for up to 8 hours.',
    'An App Intent is one action for Siri, Shortcuts, controls and widgets.',
    'App and widget are two programs that meet in an App Group.',
    'Plan ahead: reloads are limited, timers count by themselves.'
  ],
  exercises: [
    { id: 'swg-timeline', title: 'Which picture is shown?',
      instructions: '<p>Write <code>createWidget(provider)</code>. <code>provider(now)</code> returns <code>{ entries: [{ at, text }], reloadAt }</code>, with the times as minutes. The widget has:</p><ul><li><code>show(now)</code>: returns the text of the last entry whose time is not later than <code>now</code>. If there is none yet, <code>\'…\'</code>.</li><li>It asks the provider at the first call, and again when <code>now</code> has reached <code>reloadAt</code>. Not more often.</li><li><code>reload()</code>: the app says that something has changed. The next <code>show</code> asks again.</li><li><code>loads</code>: how often the provider was asked.</li></ul>',
      starter: `function createWidget(provider) {
  const w = {
    loads: 0,
    show(now) { w.loads++; return provider(now).entries[0].text; },
    reload() {}
  };
  return w;
}`,
      solution: `function createWidget(provider) {
  let line = null;
  const w = {
    loads: 0,
    show(now) {
      if (!line || now >= line.reloadAt) { line = provider(now); w.loads++; }
      const past = line.entries.filter(e => e.at <= now);
      return past.length ? past.reduce((a, b) => b.at >= a.at ? b : a).text : '…';
    },
    reload() { line = null; }
  };
  return w;
}`,
      tests: `
        const day = now => ({ entries: [{ at: 360, text: 'Rye' }, { at: 660, text: 'Focaccia' }, { at: 1080, text: 'Closed' }], reloadAt: Math.floor(now / 1440) * 1440 + 1800 });
        test('the right picture at each time', () => { const w = createWidget(day); assertEqual([w.show(400), w.show(660), w.show(1200)], ['Rye', 'Focaccia', 'Closed']); });
        test('asked only once', () => { const w = createWidget(day); [370, 400, 700, 1300].forEach(t => w.show(t)); assertEqual(w.loads, 1); });
        test('before the first entry', () => assertEqual(createWidget(day).show(100), '…'));
        test('a new timeline when the time has come', () => { const w = createWidget(day); w.show(400); w.show(1800); assertEqual(w.loads, 2); });
        test('the app asks for a reload', () => { let text = 'Rye'; const w = createWidget(() => ({ entries: [{ at: 0, text }], reloadAt: 9999 })); w.show(1); text = 'Sold out'; const before = w.show(2); w.reload(); assertEqual([before, w.show(3), w.loads], ['Rye', 'Sold out', 2]); });
      `,
      hint: 'Keep the last timeline. Ask again only if there is none, or if its reloadAt has been reached.' },
    { kind: 'scenario', type: 'sort', id: 'swg-which', title: 'Widget, Live Activity, control or notification?',
      instructions: '<p>Where does each message belong?</p>',
      buckets: ['Widget', 'Live Activity', 'Control', 'Notification'],
      items: [
        { text: 'The bread of the day', bucket: 'Widget', why: 'A quick look, changes a few times a day.' },
        { text: 'Your cake: kneaded, in the oven, ready', bucket: 'Live Activity', why: 'One event with a beginning and an end.' },
        { text: 'One tap: order the usual', bucket: 'Control', why: 'An action without opening the app.' },
        { text: 'Your order had to be cancelled', bucket: 'Notification', why: 'Something new that needs attention.' },
        { text: 'Collected stamps: 7 of 10', bucket: 'Widget', why: 'A state that is nice to see.' },
        { text: 'The driver is 5 minutes away', bucket: 'Live Activity', why: 'It changes all the time and is over soon.' }
      ],
      hint: 'A state, an event that is running, an action, or news?' },
    { kind: 'scenario', type: 'choice', id: 'swg-stale', title: 'The widget knows nothing',
      instructions: '<p>The customer changes the favourite shop in the app. The widget still shows the old one. App and widget each use <code>UserDefaults.standard</code>. What is missing?</p>',
      options: [
        { text: 'A shared App Group, and WidgetCenter.shared.reloadAllTimelines() after the change', why: 'Two programs need a common place and a sign that something has changed.' },
        { text: 'A faster timeline, once per minute', why: 'It would read the wrong place more often.' },
        { text: 'A global variable', why: 'Two programs do not share their memory.' },
        { text: 'Restart the phone', why: 'The widget would still look in its own defaults.' }
      ],
      answer: 0,
      hint: 'App and widget are two programs. Where can they meet?' }
  ],
  quiz: [
    { q: 'What does a widget deliver to the system?', options: ['A timeline of pictures with times', 'A running app', 'A video'], answer: 0, explain: 'The system shows the right one.' },
    { q: 'How long can a Live Activity be active?', options: ['Up to 8 hours', 'A week', 'As long as you like'], answer: 0, explain: 'It may stay on the Lock Screen for up to 4 more hours.' },
    { q: 'What is an App Intent?', options: ['An action that the system can call', 'A kind of push', 'A permission'], answer: 0, explain: 'Siri, Shortcuts, controls and widgets use the same one.' },
    { q: 'How does a countdown in a widget work best?', options: ['Text(date, style: .timer)', 'A reload each second', 'A push each second'], answer: 0, explain: 'The system counts by itself.' },
    { q: 'How do the app and its widget share data?', options: ['Through an App Group', 'Through global variables', 'They cannot'], answer: 0, explain: 'A folder that both may open.' }
  ],
  project: { id: 'swg-project', title: 'The bakery outside of the app', kind: 'decision',
    instructions: '<p>Choose three places outside of the app for the bakery and design them: what they show, when they change, and what a tap does.</p>',
    prompts: [{ label: 'Three places and why', rows: 4 }, { label: 'When does each one change, and who brings the news?', rows: 4 }, { label: 'What a tap does', rows: 3 }],
    checklist: ['Each place has one message.', 'The running order is a Live Activity.', 'The widget has a timeline for the whole day.', 'The Live Activity ends.', 'The same App Intent is used in several places.', 'A tap opens the right page.'],
    model: '<p>1. A small widget "Fresh now": three pictures per day at 6, 11 and 18, made in the morning; a tap opens this bread. 2. A Live Activity for the order: starts after the order, the server sends a push at each step, the timer counts by itself, it ends ten minutes after collection; a tap opens the order. 3. "Order the usual" as an App Intent: in the Control Center, for the Action button, as a phrase for Siri, and as a button in the widget. All of them call the same OrderService and read from the App Group.</p>',
    hint: 'What do customers open the app for most often, only to close it again?' }
});
