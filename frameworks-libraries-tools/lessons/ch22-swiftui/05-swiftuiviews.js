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
    { heading: 'In real tools', html: `<ul><li>The Xcode <b>canvas</b> updates as you type; in selectable mode, clicking a view in the preview highlights its code, and the Attributes inspector adds modifiers for you.</li><li>The <b>SF Symbols</b> app lists thousands of icons with their names and variants.</li><li>Apple\'s Human Interface Guidelines describe spacing, tap target sizes (44 pt) and typography.</li><li>UIKit is still inside: <code>List</code> is backed by collection views, and you can embed either toolkit in the other (<a href="#/lesson/iosship">UIKit and SwiftUI together</a>).</li></ul>` },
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

