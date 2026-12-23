window.LESSONS.push({
  id: 'sw-inside',
  title: 'How SwiftUI works inside',
  summary: 'The three ideas behind every surprise: identity (is this still the same view?), lifetime (how long does its state live?) and dependencies (who has to be asked again?). What happens between a tap and the new picture, why if and else can lose your text, and how to see it all in Xcode.',
  sections: [
    { heading: 'The problem', html: fm`
You type a message, tap a switch, and your text is gone. Or a view that never changed is calculated 60 times a second. Or an animation fades instead of moving.

It feels like magic that went wrong. But SwiftUI follows a few clear rules, and all three riddles have the same root. With this lesson you can predict what will happen.` },
    { heading: 'How it works', html: fm`
You write structs. They live for a moment. Behind them, SwiftUI keeps a **tree that lasts**. Each place in this tree is a **node**, and it stores the ‹@State› of the view at this place. Three questions decide everything:

**1. Identity: is this still the same view?**

SwiftUI knows two kinds of identity:

- **By place.** "The second child of the VStack." This is the normal case. The two branches of an ‹if … else› are two different places.
- **By name.** The id in a ‹ForEach›, or ‹.id(order.id)›.

**2. Lifetime: how long does the state live?** Exactly as long as the identity. The same identity: the state stays. A new identity: the old state is thrown away, and a new one starts with the first value.

**3. Dependencies: who has to be asked again?** While a ‹body› runs, SwiftUI notes what it reads: its own state, a property of an ‹@Observable› object, an environment value. If one of these changes, only the views that read it are asked again.

**From tap to picture:**

1. The button changes ‹count›.
2. SwiftUI marks all nodes that have read ‹count›.
3. It calls the ‹body› of these views and gets new descriptions.
4. It compares old and new. A child with the same input is left alone.
5. Only the differences go to the screen, all together, before the next picture.` },
    { heading: 'Under the hood', html: fm`
**Why ‹if … else› loses your text:**

~~~
if isGift {
    NoteField().background(.pink)      // place A
} else {
    NoteField()                        // place B
}
~~~

To you, it is one field that may be pink. To SwiftUI, they are two views in two places. When ‹isGift› changes, field B leaves with its text, and field A arrives empty. The repair is to have **one** view and change its value:

~~~
NoteField().background(isGift ? .pink : .clear)
~~~

Now the identity stays, the text stays, and the colour can even be animated.

**Sometimes you want the opposite.** ‹EditOrder(order: order).id(order.id)› says: another order is another view. The form starts fresh instead of showing the text of the previous order.

**What does "compare" cost?** SwiftUI compares the stored properties of a view struct. A number or a short text is quick. A closure is hard to compare, so a view with closures is asked again more often. Asking is not drawing: a ‹body› that returns the same result changes no pixel. It only costs time if you do real work in it.

**‹AnyView›** hides the type, and with it the place. SwiftUI then has less to go on. ‹@ViewBuilder› or a ‹Group› is almost always the better way.` },
    { heading: 'Worked example', html: fm`
A screen of the bakery app. A clock ticks every second, and the list stutters. Who reads what?

~~~
@Observable final class ShopModel {
    var now = Date.now              // changes every second
    var breads: [Bread] = []
}

struct ShopScreen: View {
    let model: ShopModel
    var body: some View {
        VStack {
            Text("It is \(model.now, format: .dateTime.hour().minute().second())")
            List(model.breads.sorted(by: { $0.price < $1.price })) { BreadRow(bread: $0) }
        }
    }
}
~~~

‹ShopScreen.body› reads both ‹now› and ‹breads›. So every second the whole body runs again, and sorts the list again. Move the reading to where it is needed:

~~~
struct ShopScreen: View {
    let model: ShopModel
    var body: some View {
        VStack {
            Clock(model: model)            // passes the object on, reads nothing
            BreadList(model: model)
        }
    }
}
struct Clock: View {
    let model: ShopModel
    var body: some View { Text("It is \(model.now, format: .dateTime.hour().minute().second())") }
}
~~~

Now one small text is asked again each second. ‹BreadList› is asked only when the breads change. Nothing became faster, less happens.` },
    { heading: 'In real tools', html: fm`
- **‹let _ = Self._printChanges()›** as the first line of a ‹body› prints why it was asked: ‹@self›, ‹@identity› or the name of a value. Only for debugging, never in a release.
- **A breakpoint in ‹body›** with "Automatically continue" counts the calls without stopping.
- **The SwiftUI instrument** draws the path from a cause to every view it reached. See lesson 22.23.
- **‹.background(Color(hue: .random(in: 0...1), saturation: 0.3, brightness: 1))›** is a quick trick: each new colour means the body ran.` },
    { heading: 'Common mistakes', html: fm`
- **Two branches for one view** that only looks different.
- **‹.id(UUID())›** to force an update. The state is lost, and everything is built again.
- **Copying a parameter into ‹@State›** and wondering why it does not follow. The first value counts, as long as the identity stays.
- **Sorting, filtering or formatting large data in ‹body›.**
- **One big model that every view reads.** One change wakes them all.` },
    { heading: 'Best practices', html: fm`
- Ask first: is it the same thing with another look, or another thing? Then choose value or branch.
- Read data as deep in the tree as possible.
- Give small views only the values they show.
- When you are surprised, ask the three questions: identity, lifetime, dependencies.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: build the gift note in both versions, side by side. Type a text in each, then switch. Add ‹_printChanges()› and read what Xcode says about the version that loses its text.` }
  ],
  recap: [
    'View structs are notes; the state lives in a lasting tree behind them.',
    'Same identity: the state stays. New identity: the state starts again.',
    'Two branches of an if are two identities.',
    'Only views that read a changed value are asked again.',
    'Asking a body is cheap, as long as you do no real work in it.'
  ],
  exercises: [
    { id: 'swz-identity', title: 'Keep or lose the state',
      instructions: '<p>Build the lasting tree. <code>createTree()</code> returns <code>{ render, state }</code>.</p><ul><li><code>render(views)</code> gets a flat list of <code>{ place, type, id?, initial }</code>. A view is <b>the same</b> as before if its place, type and id are all the same. Then its state stays. Otherwise it starts with <code>initial</code>. Nodes that are missing are forgotten.</li><li><code>state(place)</code> returns the state at this place, or <code>undefined</code>.</li><li><code>setState(place, value)</code> changes it.</li></ul>',
      starter: `function createTree() {
  let nodes = {};
  return {
    render(views) { nodes = {}; views.forEach(v => { nodes[v.place] = v.initial; }); },
    state(place) { return nodes[place]; },
    setState(place, value) { nodes[place] = value; }
  };
}`,
      solution: `function createTree() {
  let nodes = new Map();
  return {
    render(views) {
      const next = new Map();
      views.forEach(v => {
        const old = nodes.get(v.place);
        const same = old && old.type === v.type && old.id === v.id;
        next.set(v.place, { type: v.type, id: v.id, state: same ? old.state : v.initial });
      });
      nodes = next;
    },
    state(place) { const n = nodes.get(place); return n && n.state; },
    setState(place, value) { const n = nodes.get(place); if (n) n.state = value; }
  };
}`,
      tests: `
        test('the state survives a new render', () => { const t = createTree(); t.render([{ place: 'a', type: 'Field', initial: '' }]); t.setState('a', 'Hello'); t.render([{ place: 'a', type: 'Field', initial: '' }]); assertEqual(t.state('a'), 'Hello'); });
        test('if and else are two places', () => { const t = createTree(); t.render([{ place: 'if/false', type: 'Field', initial: '' }]); t.setState('if/false', 'Hello'); t.render([{ place: 'if/true', type: 'Field', initial: '' }]); assertEqual([t.state('if/true'), t.state('if/false')], ['', undefined]); });
        test('a new id starts again', () => { const t = createTree(); t.render([{ place: 'form', type: 'Edit', id: 1, initial: 'x' }]); t.setState('form', 'typed'); t.render([{ place: 'form', type: 'Edit', id: 2, initial: 'y' }]); assertEqual(t.state('form'), 'y'); });
        test('gone is gone', () => { const t = createTree(); t.render([{ place: 'a', type: 'T', initial: 0 }]); t.setState('a', 5); t.render([]); t.render([{ place: 'a', type: 'T', initial: 0 }]); assertEqual(t.state('a'), 0); });
        test('another type at the same place', () => { const t = createTree(); t.render([{ place: 'a', type: 'T', initial: 0 }]); t.setState('a', 5); t.render([{ place: 'a', type: 'U', initial: 1 }]); assertEqual(t.state('a'), 1); });
      `,
      hint: 'Build a new map at each render, and take over the old state only if place, type and id match.' },
    { kind: 'scenario', type: 'sort', id: 'swz-keep', title: 'Does the typed text survive?',
      instructions: '<p>A field with <code>@State private var text</code> is on the screen, and someone has typed into it. Then the change on each card happens.</p>',
      buckets: ['The text stays', 'The text is gone'],
      items: [
        { text: 'The parent is asked again because its title changed', bucket: 'The text stays', why: 'Place and type are the same.' },
        { text: 'The switch from the if branch to the else branch', bucket: 'The text is gone', why: 'Two branches, two identities.' },
        { text: '.opacity(isHidden ? 0 : 1) changes', bucket: 'The text stays', why: 'Only a value changed.' },
        { text: '.id(order.id), and another order is chosen', bucket: 'The text is gone', why: 'A new name is a new view. Here it is on purpose.' },
        { text: 'The phone changes to dark mode', bucket: 'The text stays', why: 'An environment value changed, the identity did not.' },
        { text: '.id(UUID()) in a parent that is asked again', bucket: 'The text is gone', why: 'A new name each time.' }
      ],
      hint: 'Is it the same place and the same name as before?' },
    { kind: 'scenario', type: 'choice', id: 'swz-why', title: 'A form with old data',
      instructions: '<p>On an iPad, you choose order 7 and then order 8 in the list. The form on the right still shows the note of order 7. The form has <code>@State private var note: String</code>, set in <code>init(order:)</code>. What is the cleanest repair?</p>',
      options: [
        { text: 'EditOrder(order: order).id(order.id)', why: 'Another order gets another identity, so the state starts with the right note.' },
        { text: 'Make note a global variable', why: 'Then all forms share one note.' },
        { text: '.id(UUID())', why: 'The form would start again at every update, even while you type.' },
        { text: 'Restart the app after each choice', why: 'It would work, but nobody would use it.' }
      ],
      answer: 0,
      hint: 'The place did not change. What else can give a view a new identity?' }
  ],
  quiz: [
    { q: 'Where does the value of @State live?', options: ['In a lasting tree behind the view structs', 'In the struct', 'In a file'], answer: 0, explain: 'The structs come and go.' },
    { q: 'When does the state of a view start again?', options: ['When its identity changes', 'At each update', 'After one minute'], answer: 0, explain: 'State lives as long as the identity.' },
    { q: 'Which views are asked again when model.now changes?', options: ['Those whose body has read model.now', 'All that know the model', 'The whole screen'], answer: 0, explain: 'Passing an object on is not reading it.' },
    { q: 'A view only changes its colour. What do you write?', options: ['One view with .background(isOn ? .pink : .clear)', 'if isOn with two copies of the view', '.id(isOn)'], answer: 0, explain: 'The other two throw the state away.' },
    { q: 'Is it bad if a body runs often?', options: ['Not if it is cheap', 'Yes, always', 'It can run only once'], answer: 0, explain: 'Only the differences reach the screen.' }
  ],
  project: { id: 'swz-project', title: 'Explain three riddles', kind: 'decision',
    instructions: '<p>Three reports from testers: <b>(1)</b> "When I turn on dark cards in the settings, my half-written review is empty." <b>(2)</b> "The menu stutters since we show the delivery car on the map above it." <b>(3)</b> "I edit bread A, then bread B, and see A\'s price." Explain each one with identity, lifetime or dependencies, and repair it.</p>',
    prompts: [{ label: '1. The empty review', rows: 3 }, { label: '2. The stuttering menu', rows: 3 }, { label: '3. The wrong price', rows: 3 }],
    checklist: ['1 is about identity: two branches.', 'The repair keeps one view and changes a value.', '2 is about dependencies: the parent reads the position.', 'The repair moves the reading into the map view.', '3 is about lifetime: the state outlived the bread.', 'The repair gives each bread its own identity.'],
    model: '<p>1. The card is written twice, in if and else. The switch changes the identity, and the review leaves with the old view. One card with .background(isDark ? … : …). 2. The parent\'s body reads car.position many times per second and builds the menu again. A CarMap view takes the car and reads the position itself. 3. The form stays in the same place, so its @State keeps the first price. .id(bread.id) on the form.</p>',
    hint: 'Ask the three questions in order for each report.' }
});
