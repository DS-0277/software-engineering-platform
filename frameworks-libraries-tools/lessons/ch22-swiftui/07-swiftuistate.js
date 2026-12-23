window.LESSONS.push({
  id: 'swiftuistate',
  title: 'State: where the data lives',
  summary: 'Where data lives in a SwiftUI app and how changes redraw the screen: @State for a view\'s own values, @Binding to let a child edit a parent\'s value, @Observable model classes (the Observation framework) with @Bindable, @Environment for shared values, and why there should be one source of truth.',
  sections: [
    { heading: 'The problem', html: `<p>SwiftUI makes a new copy of a view struct whenever something changes, so a plain <code>var count = 0</code> inside it can\'t hold anything: the compiler even refuses to let <code>body</code> change it. SwiftUI needs to know which values the screen depends on, where each one is stored, and who is allowed to change it. Get that wrong and you see the classic bugs: a stepper that changes but the basket total doesn\'t, or two copies of the same value drifting apart.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>@State</b>: a value the view owns (<code>@State private var quantity = 1</code>). SwiftUI stores it outside the struct, keeps it while the view is on screen, and redraws when it changes.</li><li><b>@Binding</b>: a two-way reference to someone else\'s state. The parent passes <code>$quantity</code>; the child declares <code>@Binding var quantity: Int</code>. Built-in controls take bindings: <code>Toggle(isOn: $isGift)</code>, <code>TextField("Note", text: $note)</code>.</li><li><b>@Observable</b> (iOS 17+): mark a model class <code>@Observable</code> and any view that <b>reads</b> a property redraws when that property changes. The view that creates it keeps it in <code>@State</code>; children receive it as a plain parameter, or <code>@Bindable</code> when they need <code>$model.property</code> bindings.</li><li><b>@Environment</b>: values handed down the whole tree, such as <code>\\.colorScheme</code>, <code>\\.dismiss</code>, or your own model via <code>.environment(basket)</code> and <code>@Environment(Basket.self)</code>.</li><li>Code for iOS 16 and older uses <code>ObservableObject</code> with <code>@Published</code>, <code>@StateObject</code>, <code>@ObservedObject</code> and <code>@EnvironmentObject</code>; the ideas are the same.</li><li><b>One source of truth</b>: every piece of data has one owner; everyone else gets a binding or reads the model.</li></ul><p>Pick the right wrapper in the widget, watch a redraw in the 3D lab, then wire a basket counter in the simulated Xcode.</p>` },
    { heading: 'Under the hood', html: `<p>SwiftUI keeps a long-lived graph of your views, separate from the throwaway structs. Each <code>@State</code> is a slot in that graph, keyed by the view\'s <b>identity</b> (its position in the tree, or an explicit <code>.id</code>). When a slot changes, SwiftUI calls <code>body</code> on the views that depend on it, compares the new description with the old one, and updates only what differs on screen. <code>@Observable</code> is a macro that rewrites each stored property to record "who read me" during <code>body</code> and to notify only those readers on change, which is why it redraws less than <code>ObservableObject</code> (where any <code>@Published</code> change redraws every observer). If a view\'s identity changes (for example an <code>if/else</code> swaps two branches), its state is thrown away. <a href="#/lesson/sw-inside">How SwiftUI works inside</a> looks at this in detail.</p><p>In Xcode 27, <code>@State</code> is a macro: it writes the storage code for you. One useful effect: <code>@State private var basket = Basket()</code> now creates the class only when the view really appears, and only once. Before, Swift made a new object each time the struct was made, and threw it away.</p>` },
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
    { heading: 'In real tools', html: `<ul><li>Xcode previews accept <code>@Previewable @State var quantity = 3</code> inside <code>#Preview</code> so a binding-based view is interactive in the canvas.</li><li>Instruments has a SwiftUI template that counts how often each view\'s <code>body</code> runs; <code>Self._printChanges()</code> inside <code>body</code> logs which property triggered a redraw.</li><li>Persistence: SwiftData models are <code>@Model</code> classes that are observable in the same way, read with <code>@Query</code> (<a href="#/lesson/sw-saving">Saving data</a>).</li><li>Larger apps add an architecture on top: <a href="#/lesson/sw-structure">Structuring a real app</a>.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Passing <code>quantity</code> (a copy) where a <code>Binding</code> was needed, or declaring <code>@State</code> in the child so it edits its own copy.</li><li>Setting <code>@State</code> from a parameter and expecting it to follow later changes of that parameter (it only uses the first value).</li><li>Creating the model inside <code>body</code> or as a plain property, so it is made again on every redraw. Put it in <code>@State</code>.</li><li>Doing slow work in <code>body</code>; it runs often.</li><li>Mutating UI state from a background thread; mark models <code>@MainActor</code>.</li></ul>` },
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

