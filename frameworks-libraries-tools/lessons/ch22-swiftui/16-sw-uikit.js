window.LESSONS.push({
  id: 'sw-uikit',
  title: 'UIKit, and mixing it with SwiftUI',
  summary: 'The older toolkit that still carries most big apps: how UIKit thinks, how to read a view controller, how to use UIKit parts in SwiftUI with representables and a coordinator, how to put SwiftUI into a UIKit app, how to move over step by step, and when AppKit is the one you need.',
  sections: [
    { heading: 'The problem', html: fm`
You start a new job. The app is ten years old, and there is not one ‹body› in it. Everything is called ‹UIViewController›. Or you build a new app in SwiftUI, and the payment company gives you a screen that exists only in UIKit.

You do not have to become a UIKit expert. But you should be able to read it, and to build a bridge in both directions.` },
    { heading: 'How it works', html: fm`
**Two ways of thinking.**

<table><tr><th></th><th>UIKit (2008)</th><th>SwiftUI (2019)</th></tr><tr><td>You write</td><td>Commands: make a label, change its text</td><td>A description of the result</td></tr><tr><td>Parts</td><td>Objects that live long: ‹UILabel›, ‹UIButton›</td><td>Structs that live for a moment</td></tr><tr><td>Who updates?</td><td>You, at each change</td><td>SwiftUI</td></tr><tr><td>Answers come back</td><td>Through a **delegate** object</td><td>Through bindings and closures</td></tr></table>

**Reading a view controller.** It manages one screen and is called at certain moments:

~~~
final class PriceViewController: UIViewController {
    private let label = UILabel()
    var price = 2.40 { didSet { label.text = "£\(price)" } }      // update by hand

    override func viewDidLoad() {                                 // once
        super.viewDidLoad()
        view.addSubview(label)
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([                             // rules instead of stacks
            label.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }
    override func viewWillAppear(_ animated: Bool) { … }          // before each showing
}
~~~

**UIKit in SwiftUI.** Make a ‹UIViewRepresentable› with two functions. ‹makeUIView› builds the object **once**. ‹updateUIView› passes new values on, as often as needed. For whole screens there is ‹UIViewControllerRepresentable›.

**Answers from UIKit** need somebody who listens: the **coordinator**. It is an object that lives as long as the view, and works as the delegate.

**SwiftUI in UIKit** is one line: ‹UIHostingController(rootView: MenuScreen())›. It is a normal view controller with a SwiftUI view inside.` },
    { heading: 'Under the hood', html: fm`
**Why two functions?** Your representable is a struct that is made anew all the time. The UIKit object must stay, because it holds the cursor, the scroll position or the running camera. So SwiftUI keeps the object in its lasting tree, next to your ‹@State›, and only brings new values.

**The circle that never ends.** The user types. The delegate changes the binding. SwiftUI calls ‹updateUIView›. That sets the text. In some views, this calls the delegate again. Two rules prevent it: change the object only if the value is **really different**, and never write to the binding in ‹updateUIView›.

**SwiftUI uses UIKit itself.** On an iPhone, a ‹List› and a ‹TextField› still have UIKit objects behind them. That is why both fit together so well, and why the look is the same.

**AppKit** is the counterpart on the Mac: ‹NSView›, ‹NSViewController›, ‹NSViewRepresentable›, ‹NSHostingController›. The idea is the same.` },
    { heading: 'Worked example', html: fm`
A payment company delivers ‹CardEntryController›, a UIKit screen with a delegate. We want to use it like any SwiftUI view.

~~~
struct CardEntry: UIViewControllerRepresentable {
    let amount: Decimal
    let onFinish: (Result<String, Error>) -> Void

    func makeUIViewController(context: Context) -> CardEntryController {
        let controller = CardEntryController()
        controller.delegate = context.coordinator          // who gets the answers
        return controller
    }

    func updateUIViewController(_ controller: CardEntryController, context: Context) {
        context.coordinator.onFinish = onFinish            // always the newest closure
        if controller.amount != amount { controller.amount = amount }
    }

    func makeCoordinator() -> Coordinator { Coordinator(onFinish: onFinish) }

    final class Coordinator: NSObject, CardEntryDelegate {
        var onFinish: (Result<String, Error>) -> Void
        init(onFinish: @escaping (Result<String, Error>) -> Void) { self.onFinish = onFinish }

        func cardEntry(_ c: CardEntryController, didPayWith token: String) { onFinish(.success(token)) }
        func cardEntry(_ c: CardEntryController, didFail error: Error) { onFinish(.failure(error)) }
    }
}

// Nobody can tell that this is UIKit
.sheet(isPresented: $isPaying) {
    CardEntry(amount: basket.total) { result in
        isPaying = false
        checkout.finish(result)
    }
}
~~~` },
    { heading: 'In real tools', html: fm`
- **Previews also work for UIKit**: ‹#Preview { PriceViewController() }›. Great for old projects.
- **SwiftUI in a table cell**: ‹cell.contentConfiguration = UIHostingConfiguration { BreadRow(bread: bread) }›.
- **Storyboards** (‹.storyboard›) are screens drawn with the mouse. They work, but two people can hardly change the same one at the same time. New projects avoid them.
- **View Debugging** shows both worlds in one 3D picture.
- **Before you build a bridge**, look if SwiftUI has the part by now: web pages, maps, photo picker, camera preview and rich text once needed one, and most do not any more.` },
    { heading: 'Common mistakes', html: fm`
- **Making the object in ‹updateUIView›.** It is built anew at each change, and the cursor jumps.
- **Forgetting the coordinator** and wondering why no answer comes.
- **Setting the text each time**, even if it is the same.
- **Keeping an old closure** in the coordinator. It then changes a state that is no longer shown.
- **"We rewrite everything."** Ten years of small repairs are lost, and for a year nobody gets a new feature.` },
    { heading: 'Best practices', html: fm`
- One small bridge file per UIKit part. The rest of the app does not notice it.
- Move an old app screen by screen. New screens in SwiftUI, old ones when you have to change them anyway.
- Start with leaf screens, such as settings and details. Leave the main navigation for last.
- Let both worlds share the same models. ‹@Observable› objects work in UIKit too.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: wrap a ‹UITextView› as a ‹NoteEditor› with ‹@Binding var text: String›. Type in the middle of the text. If the cursor jumps to the end, you set the text too often.` }
  ],
  recap: [
    'UIKit works with long-lived objects and commands, SwiftUI with descriptions.',
    'A representable builds the object once and passes new values on.',
    'The coordinator receives the answers as the delegate.',
    'UIHostingController puts SwiftUI into a UIKit app.',
    'Move an old app screen by screen, not all at once.'
  ],
  exercises: [
    { id: 'swu-bridge', title: 'Build the bridge',
      instructions: '<p>Write <code>createBridge(make)</code> for a text object of the old world. <code>make()</code> returns <code>{ text, onType }</code>. Setting <code>text</code> is expensive, so tests count it.</p><ul><li><code>render(value, onChange)</code> is called at each update. The object is made only the first time. Its <code>text</code> is set only if it is different.</li><li>When the user types, the object calls <code>onType(newText)</code>. The bridge passes this to the <b>newest</b> <code>onChange</code>.</li><li><code>render</code> returns the object.</li></ul>',
      starter: `function createBridge(make) {
  return {
    render(value, onChange) {
      const view = make();
      view.text = value;
      view.onType = onChange;
      return view;
    }
  };
}`,
      solution: `function createBridge(make) {
  let view = null, newest = null;
  return {
    render(value, onChange) {
      newest = onChange;
      if (!view) {
        view = make();
        view.onType = t => newest(t);
      }
      if (view.text !== value) view.text = value;
      return view;
    }
  };
}`,
      tests: `
        function lab() { const n = { made: 0, set: 0 }; const make = () => { n.made++; let t = ''; return { onType: null, get text() { return t; }, set text(v) { n.set++; t = v; }, type(v) { t = v; this.onType(v); } }; }; return { n, bridge: createBridge(make) }; }
        test('made once', () => { const l = lab(); const a = l.bridge.render('a', () => {}); const b = l.bridge.render('b', () => {}); assertEqual([l.n.made, a === b, b.text], [1, true, 'b']); });
        test('the same text is not set again', () => { const l = lab(); l.bridge.render('a', () => {}); l.bridge.render('a', () => {}); assertEqual(l.n.set, 1); });
        test('typing arrives', () => { const l = lab(); let got = ''; const v = l.bridge.render('', t => { got = t; }); v.type('rye'); assertEqual(got, 'rye'); });
        test('the newest closure wins', () => { const l = lab(); const log = []; const v = l.bridge.render('', t => log.push('old ' + t)); l.bridge.render('', t => log.push('new ' + t)); v.type('x'); assertEqual(log, ['new x']); });
        test('typing does not come back as a change', () => { const l = lab(); let value = ''; const change = t => { value = t; l.bridge.render(value, change); }; const v = l.bridge.render(value, change); v.type('rye'); assertEqual([value, l.n.set], ['rye', 0]); });
      `,
      hint: 'The object calls a small function of yours, and that one looks up the newest onChange.' },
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
    },
    { kind: 'scenario', type: 'sort', id: 'swu-where', title: 'Which function?',
      instructions: '<p>You wrap a UIKit text view. Where does each line go?</p>',
      buckets: ['makeUIView', 'updateUIView', 'Coordinator'],
      items: [
        { text: 'let view = UITextView()', bucket: 'makeUIView', why: 'Once.' },
        { text: 'view.delegate = context.coordinator', bucket: 'makeUIView', why: 'The connection is made once.' },
        { text: 'if view.text != text { view.text = text }', bucket: 'updateUIView', why: 'New values from SwiftUI, only if they differ.' },
        { text: 'func textViewDidChange(_ view: UITextView) { … }', bucket: 'Coordinator', why: 'The answer from UIKit.' },
        { text: 'view.isEditable = isEnabled', bucket: 'updateUIView', why: 'It can change at any time.' }
      ],
      hint: 'Once, at each change, or as an answer?' }
  ],
  quiz: [
    { q: 'How often is makeUIView called?', options: ['Once in the life of the view', 'At each update', 'Never'], answer: 0, explain: 'updateUIView is called again and again.' },
    { q: 'What is the coordinator for?', options: ['It receives the answers of the UIKit object', 'It draws the view', 'It loads images'], answer: 0, explain: 'It works as the delegate.' },
    { q: 'How do you show a SwiftUI view in a UIKit app?', options: ['UIHostingController(rootView:)', 'UIViewRepresentable', 'It is not possible'], answer: 0, explain: 'It is a normal view controller.' },
    { q: 'In UIKit, who changes the label when the price changes?', options: ['Your code', 'UIKit by itself', 'SwiftUI'], answer: 0, explain: 'That is the biggest difference.' },
    { q: 'What is AppKit?', options: ['The counterpart of UIKit on the Mac', 'A newer SwiftUI', 'A package manager'], answer: 0, explain: 'NSView instead of UIView.' }
  ],
  project: { id: 'swu-project', title: 'Move a ten-year-old app', kind: 'decision',
    instructions: '<p>A UIKit app has 60 screens, 200,000 users and a team of four. The boss asks: "Should we rewrite it in SwiftUI?" Write your answer as a plan.</p>',
    prompts: [{ label: 'Your answer in two sentences', rows: 2 }, { label: 'The order of the screens', rows: 4 }, { label: 'Rules for the time with both', rows: 4 }],
    checklist: ['No rewrite in one go.', 'New screens are in SwiftUI.', 'Simple leaf screens come first, the main navigation last.', 'Both use the same models and services.', 'The minimum iOS version is part of the plan.', 'There is a point where you measure if it pays off.'],
    model: '<p>Not as a rewrite, but step by step: users get new features all the time, and each step can be taken back. Order: settings and profile (simple, low risk), then all new screens, then details and lists that have to change anyway, the tab bar and navigation at the end. Some screens may stay UIKit forever. Rules: UIHostingController for the new ones, one bridge file per UIKit part in SwiftUI, shared @Observable models, the same colours from one catalog, minimum iOS 18. After three months we compare: time per screen, crashes and scrolling.</p>',
    hint: 'What do the users get in the first month?' }
});
