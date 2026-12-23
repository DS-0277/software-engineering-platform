window.LESSONS.push({
  id: 'swiftuiviews',
  title: 'Views and modifiers',
  summary: 'The building blocks of every SwiftUI screen: small views with a body, stacks that put them together, modifiers that wrap them one after the other, how to split a screen into parts, and how to make a view and a style of your own.',
  sections: [
    { heading: 'The problem', html: fm`
You have a drawing of a screen: a photo, a name, a price, a round button. How does it become code?

In older toolkits you create objects and change them one by one. In SwiftUI you **describe** the screen. That is short and pleasant, until the first surprise: you add an orange background and a bit of padding, and the orange is the wrong size. This lesson clears up the surprise.` + MOBILE_NOTE },
    { heading: 'How it works', html: fm`
**A view is a small struct with a ‹body›.** The body says what the view consists of. Small views build bigger ones.

~~~
struct PriceTag: View {
    let price: Double

    var body: some View {
        Text(price, format: .currency(code: "GBP"))
            .font(.headline)
            .padding(8)
            .background(.orange, in: .capsule)
    }
}
~~~

**Stacks put views together:**

- ‹VStack›: one below the other
- ‹HStack›: side by side
- ‹ZStack›: on top of each other, like sheets of paper

**The views you need every day:** ‹Text›, ‹Image›, ‹Label› (symbol and text), ‹Button›, ‹Divider›, ‹Spacer›, and shapes such as ‹Circle› and ‹RoundedRectangle›.

**A modifier wraps a view.** ‹.padding(8)› does not change the text. It returns a **new** view: a box with the text inside and 8 points of air. The next modifier wraps that box. So the order matters:

<table><tr><th>Code</th><th>What is orange?</th></tr><tr><td>‹.padding(8).background(.orange)›</td><td>The text and the air around it</td></tr><tr><td>‹.background(.orange).padding(8)›</td><td>Only the text. The air stays empty</td></tr></table>

Change the order in the widget below. Then take a real screen apart.` },
    { heading: 'Under the hood', html: fm`
**What does ‹some View› mean?** Each modifier adds a layer to the type. The real type of ‹PriceTag›'s body is something like ‹ModifiedContent<ModifiedContent<Text, …>, …>›. Nobody wants to write that. ‹some View› says: "one certain kind of view; the compiler knows which."

**Views are cheap.** A view struct is not the thing on the screen. It is a note that describes it. SwiftUI makes thousands of these, compares the new note with the old one, and changes only what is different. So splitting a screen into many small views costs almost nothing.

**A style travels down.** ‹.font(.headline)› on a ‹VStack› applies to every text in it, unless a text has its own font. Such values go into the **environment**, which each view hands to its children. ‹.padding› and ‹.background› do not travel. They wrap the stack once.` },
    { heading: 'Worked example', html: fm`
One row of the bakery's menu, first as a drawing in words, then as code.

> Photo on the left. Next to it, the name above the price. A plus button at the right edge. A soft orange card behind everything.

"Next to" is an ‹HStack›. "Above" is a ‹VStack›. "At the right edge" is a ‹Spacer› in front. "Behind" is a background.

~~~
struct ProductRow: View {
    let product: Product
    let add: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            Image(product.imageName)
                .resizable()                       // allowed to change its size
                .scaledToFill()                    // fill the frame, keep the shape
                .frame(width: 56, height: 56)
                .clipShape(.rect(cornerRadius: 10))

            VStack(alignment: .leading, spacing: 2) {
                Text(product.name).font(.headline)
                Text(product.price, format: .currency(code: "GBP"))
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Button("Add", systemImage: "plus.circle.fill", action: add)
                .labelStyle(.iconOnly)
                .font(.title2)
        }
        .padding(12)
        .background(.orange.opacity(0.1), in: .rect(cornerRadius: 14))
    }
}

#Preview { ProductRow(product: .croissant) { } }
~~~

The button has a text although only the symbol is visible. VoiceOver reads it aloud.

**A look you use often gets a name.** Then you change it in one place:

~~~
struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(12)
            .background(.orange.opacity(0.1), in: .rect(cornerRadius: 14))
    }
}
extension View {
    func card() -> some View { modifier(CardStyle()) }
}

ProductRow(product: bread) { }.card()
~~~` },
    { heading: 'In real tools', html: fm`
- **The library** (the + in Xcode's toolbar) lists all views, modifiers and symbols. Drag one into the code.
- **Extract Subview** in the editor's context menu moves the selected part into a view of its own.
- **The SF Symbols app** from Apple contains thousands of symbols with their names.
- **The canvas** highlights the code of the view you click.` },
    { heading: 'Common mistakes', html: fm`
- **‹.background› before ‹.padding›.** Read the chain from top to bottom, box after box.
- **‹.frame› on an image without ‹.resizable()›.** The image keeps its natural size.
- **One ‹body› of 200 lines.** The compiler gets slow, and may even give up with "unable to type-check this expression in reasonable time".
- **Changing a variable in ‹body›.** The body describes. It does not act.
- **Own colours for grey text.** ‹.foregroundStyle(.secondary)› also works in dark mode.` },
    { heading: 'Best practices', html: fm`
- Describe the drawing in words first: next to, above, behind.
- If a part of the screen has a name in your head, make it a view with this name.
- Give a view only the data it shows. ‹PriceTag(price:)› is easier to reuse than ‹PriceTag(order:)›.
- Write a ‹#Preview› for each view, with a long and a short text.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: make a new iOS app project, add ‹ProductRow› and look at it in the canvas. Drag a photo into ‹Assets.xcassets› and name it "croissant". Then move ‹.padding(12)› below ‹.background› and watch the card.` }
  ],
  recap: [
    'A view is a small struct with a body that describes what to show.',
    'VStack goes down, HStack goes across, ZStack goes on top.',
    'Each modifier wraps everything above it, so the order matters.',
    'Fonts and colours travel down to the children; padding and background do not.',
    'Many small views cost almost nothing.'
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
      kind: 'scenario', type: 'sort', id: 'sui-stack', title: 'From words to stacks',
      instructions: '<p>Each sentence describes a part of a drawing. Which stack builds it?</p>',
      buckets: ['HStack', 'VStack', 'ZStack'],
      items: [
        { text: 'A price label in the corner of the photo', bucket: 'ZStack', why: 'It lies on top of the photo. An .overlay does the same.' },
        { text: 'The heart stands next to the name', bucket: 'HStack', why: 'Side by side.' },
        { text: 'The subtitle is below the title', bucket: 'VStack', why: 'One below the other.' },
        { text: 'Five stars in a row', bucket: 'HStack', why: 'Across.' },
        { text: 'White text over a dark picture', bucket: 'ZStack', why: 'Two layers.' },
        { text: 'Three buttons, each as wide as the screen', bucket: 'VStack', why: 'Wide buttons need to stand below each other.' }
      ],
      hint: 'Next to, below, or on top?'
    },
    {
      kind: 'scenario', type: 'choice', id: 'sui-travel', title: 'One line for four texts',
      instructions: '<p>Four texts in a <code>VStack</code> should all use <code>.font(.callout)</code>, and the whole group needs one common background. What do you write?</p>',
      options: [
        { text: 'Both modifiers once, on the VStack', why: 'The font travels down to each text. The background wraps the stack once.' },
        { text: 'Both modifiers on each text', why: 'Four backgrounds with gaps in between, and four places to change.' },
        { text: 'The background on the VStack, the font must be on each text', why: 'The font is part of the environment and travels down.' },
        { text: 'The font on the VStack, the background on the last text', why: 'Then only the last text has a background.' }
      ],
      answer: 0,
      hint: 'Which of the two is handed down to the children?'
    }
  ],
  quiz: [
    { q: 'Text("Hi").background(.orange).padding() colours:', options: ['Only the text\'s own area', 'The text plus the padding', 'The whole screen'], answer: 0, explain: 'The background was applied before the padding.' },
    { q: 'What does a modifier do?', options: ['It returns a new view that wraps the old one', 'It changes the view on the screen', 'It changes the data'], answer: 0, explain: 'That is why the order matters.' },
    { q: 'Which stack puts views on top of each other?', options: ['ZStack', 'HStack', 'VStack'], answer: 0, explain: 'Z for depth.' },
    { q: 'What does some View promise?', options: ['One certain kind of view that the compiler knows', 'Any view, a different one each time', 'A view that may be missing'], answer: 0, explain: 'It hides a long type name.' },
    { q: 'A body has grown to 200 lines. What now?', options: ['Move named parts into views of their own', 'Nothing, one big view is faster', 'Put it into an image'], answer: 0, explain: 'Views are cheap descriptions, and small ones are easier to read and to preview.' }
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

