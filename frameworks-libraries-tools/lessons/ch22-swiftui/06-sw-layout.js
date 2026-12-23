window.LESSONS.push({
  id: 'sw-layout',
  title: 'Layout and screen sizes in SwiftUI',
  summary: 'How a parent and its child agree on a size, why some views hug their content and others fill the space, what frame really does, alignment, Grid, safe areas, and how one layout can serve a small iPhone, a foldable one and an iPad.',
  sections: [
    { heading: 'The problem', html: fm`
You ask for a wide button, but only an invisible area around it becomes wide. You add a ‹Spacer›, and the whole row jumps to the edges. A layout that is perfect on your phone breaks on an iPad, or as soon as somebody uses large text.

All of these come from one conversation between parent and child. Once you know it, layout stops being guesswork.` },
    { heading: 'How it works', html: fm`
Every layout is the same three steps, repeated from the outside to the inside:

1. The parent **offers** a size: "You may have 350 by 700 points."
2. The child **chooses** its own size, and the parent has to accept it.
3. The parent **places** the child, in the middle unless you say otherwise.

**Three characters of views**

<table><tr><th>Character</th><th>Examples</th><th>Chooses</th></tr><tr><td>Hugging</td><td>‹Text›, ‹Label›, ‹Button›, an ‹Image› as it is</td><td>What its content needs, not more</td></tr><tr><td>Filling</td><td>‹Color›, ‹Rectangle›, ‹ScrollView›, ‹List›, a ‹.resizable()› image</td><td>Everything it is offered</td></tr><tr><td>Depends on its children</td><td>‹VStack›, ‹HStack›, ‹ZStack›, ‹Grid›</td><td>As much as the children together</td></tr></table>

‹Spacer› is a filling view with nothing in it. In an ‹HStack› it takes all the width that is left.

**‹.frame› is a new parent, not a new size.** ‹.frame(width: 200)› wraps the view in an invisible box 200 points wide. The view inside is offered 200 points, and still chooses for itself. That explains the button from the beginning:

~~~
Button("Order") { }                      // the button hugs its text …
    .buttonStyle(.borderedProminent)
    .frame(maxWidth: .infinity)          // … in a wide invisible box

Button { } label: {
    Text("Order").frame(maxWidth: .infinity)   // the text is wide, so the button is too
}
.buttonStyle(.borderedProminent)
~~~

**Alignment** decides where a child goes when there is room to spare: ‹VStack(alignment: .leading)›, ‹.frame(maxWidth: .infinity, alignment: .leading)›.

**Rows and columns that line up** need ‹Grid›. Two separate ‹HStack›s know nothing about each other. ‹GridRow›s in one ‹Grid› share their column widths.

**The safe area** is the part of the screen without the camera, rounded corners and the home bar. Views stay in it by themselves. A background may leave it. For a bar that stays at the bottom, use ‹.safeAreaInset(edge: .bottom)›.` },
    { heading: 'Under the hood', html: fm`
**How does an ‹HStack› share its width?** It subtracts the spacing, then asks the least flexible child first. A text says what it needs. What remains is divided among the others. If two texts do not fit, both lose something, and one ends in "…". ‹.layoutPriority(1)› lets one of them choose first.

**Points, not pixels.** SwiftUI measures in points. On a current iPhone, one point is three pixels wide. Your numbers stay the same on every screen.

**One app, many sizes.** An app does not get "a phone". It gets a window, and its size can change while it runs: the phone is turned, a foldable is opened, or on an iPad someone pulls the edge of the window. SwiftUI describes the space with **size classes**, ‹.compact› or ‹.regular›:

~~~
@Environment(\.horizontalSizeClass) private var width

var body: some View {
    if width == .regular { TwoColumns() } else { OneColumn() }
}
~~~

**‹ViewThatFits›** goes one step further. It tries your versions in order and takes the first that fits. No size has to be named at all.

**Making your own.** A type that follows the ‹Layout› protocol answers two questions: how big are you for this offer, and where does each child go? That is enough for a circle of buttons or a wall of tags.` },
    { heading: 'Worked example', html: fm`
A price list. Names, sizes and prices should stand in columns, and the button should be as wide as the card.

~~~
struct PriceCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Bread").font(.title2.bold())

            Grid(alignment: .leading, horizontalSpacing: 16, verticalSpacing: 8) {
                GridRow {
                    Text("Rye loaf")
                    Text("800 g").foregroundStyle(.secondary)
                    Text("£4.10").gridColumnAlignment(.trailing)
                }
                GridRow {
                    Text("Baguette")
                    Text("250 g").foregroundStyle(.secondary)
                    Text("£1.90")
                }
            }

            ViewThatFits {
                HStack { orderButton; callButton }     // side by side, if there is room
                VStack { orderButton; callButton }     // otherwise one below the other
            }
        }
        .padding()
        .frame(maxWidth: 480)                          // not wider than this on an iPad
    }

    private var orderButton: some View {
        Button { } label: { Text("Order now").frame(maxWidth: .infinity) }
            .buttonStyle(.borderedProminent)
    }
    private var callButton: some View {
        Button { } label: { Text("Call the shop").frame(maxWidth: .infinity) }
            .buttonStyle(.bordered)
    }
}
~~~

‹maxWidth: 480› means "up to 480". On a phone the card takes what is there; on an iPad it stays readable.` },
    { heading: 'In real tools', html: fm`
- **‹.border(.red)›** shows the size a view really has. Put it before and after a ‹.frame› to see the two boxes.
- **Previews in several sizes**: ‹#Preview("Small", traits: .fixedLayout(width: 320, height: 500)) { PriceCard() }›. The canvas can also show all text sizes side by side.
- **Device Hub** offers a small iPhone, a foldable iPhone and an iPad without buying any of them.
- **Click a view in the canvas** in selection mode, and Xcode draws its frame and marks its code.` },
    { heading: 'Common mistakes', html: fm`
- **Setting the width of the phone**, such as ‹.frame(width: 390)›. There are many widths, and they change.
- **Reaching for ‹GeometryReader› first.** It tells you the size, but it also fills everything it is offered, and often breaks the layout around it. A flexible frame, ‹ViewThatFits› or ‹.containerRelativeFrame› usually does the job.
- **Giving a text a fixed height.** With large text, the letters are cut off.
- **Asking which device it is.** An iPad window can be as narrow as a phone. Ask for the space, not for the name.
- **Pushing things around with ‹.offset›.** It moves the picture, but the space stays where it was.` },
    { heading: 'Best practices', html: fm`
- Think from the outside in: who offers, who chooses?
- Use ‹maxWidth›, spacing and alignment instead of fixed numbers.
- Limit the width of text and forms on wide screens.
- Look at each screen in three previews: small phone, iPad, and the largest text size.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: make a new iOS app project, replace the body of ‹ContentView› with ‹PriceCard()›, and add the code from the worked example. Then change the text size in the canvas until the two buttons jump below each other.` }
  ],
  recap: [
    'The parent offers a size, the child chooses, the parent places.',
    'Texts and buttons hug their content; colours, shapes and Spacer fill the space.',
    'frame puts an invisible box around a view; the view still chooses for itself.',
    'Grid lines up columns; ViewThatFits takes the first version that fits.',
    'Design for the space you get, not for a device.'
  ],
  exercises: [
    { id: 'swl-hstack', title: 'Share the width of an HStack',
      instructions: '<p>Model how an <code>HStack</code> divides its width. Write <code>widths(offered, spacing, children)</code>. Each child is <code>{ hug: n }</code> (needs exactly <code>n</code> points) or <code>{ fill: true }</code> (a <code>Spacer</code> or a colour).</p><ul><li>Subtract the spacing between the children first.</li><li>Hugging children get what they need.</li><li>The rest is divided equally among the filling children. It is never below 0.</li></ul><p>Return the widths in order.</p>',
      starter: `function widths(offered, spacing, children) {
  return children.map(() => offered / children.length);
}`,
      solution: `function widths(offered, spacing, children) {
  let left = offered - spacing * Math.max(0, children.length - 1);
  children.forEach(c => { if (!c.fill) left -= c.hug; });
  const fills = children.filter(c => c.fill).length;
  const each = Math.max(0, left) / (fills || 1);
  return children.map(c => c.fill ? each : c.hug);
}`,
      tests: `
        test('a spacer takes the rest', () => assertEqual(widths(300, 0, [{ hug: 60 }, { fill: true }, { hug: 40 }]), [60, 200, 40]));
        test('spacing comes off first', () => assertEqual(widths(300, 10, [{ hug: 60 }, { fill: true }, { hug: 40 }]), [60, 180, 40]));
        test('two spacers share', () => assertEqual(widths(200, 0, [{ fill: true }, { hug: 100 }, { fill: true }]), [50, 100, 50]));
        test('only hugging children', () => assertEqual(widths(300, 8, [{ hug: 50 }, { hug: 70 }]), [50, 70]));
        test('never below zero', () => assertEqual(widths(100, 0, [{ hug: 120 }, { fill: true }]), [120, 0]));
      `,
      hint: 'First everything that is fixed: spacing and hugging children. Then divide what is left.' },
    { kind: 'scenario', type: 'sort', id: 'swl-kind', title: 'Hug or fill?',
      instructions: '<p>Both kinds get an offer of 300 points. Which views take it all?</p>',
      buckets: ['Hugs its content', 'Fills the offer'],
      items: [
        { text: 'Text("Rye")', bucket: 'Hugs its content', why: 'It takes the width of three letters.' },
        { text: 'Color.orange', bucket: 'Fills the offer', why: 'A colour has no size of its own.' },
        { text: 'Text("Rye").frame(maxWidth: .infinity)', bucket: 'Fills the offer', why: 'The invisible box around the text fills it. The letters do not grow.' },
        { text: 'HStack { Text("Rye"); Text("£4") }', bucket: 'Hugs its content', why: 'Both children hug, so the stack does too.' },
        { text: 'HStack { Text("Rye"); Spacer(); Text("£4") }', bucket: 'Fills the offer', why: 'One filling child is enough.' },
        { text: 'Button("Buy") { }', bucket: 'Hugs its content', why: 'It is as wide as its label and a little padding.' }
      ],
      hint: 'A stack takes on the character of its children.' },
    { kind: 'scenario', type: 'choice', id: 'swl-ipad', title: 'Too wide on the iPad',
      instructions: '<p>On an iPad, the order form is 1,000 points wide, and the labels stand far from their fields. What is the best repair?</p>',
      options: [
        { text: '.frame(maxWidth: 560) around the form', why: 'Up to 560 points: on a phone nothing changes, on an iPad it stays readable.' },
        { text: '.frame(width: 390), the width of a phone', why: 'Too wide for a small phone, and for a narrow window on the iPad.' },
        { text: 'if it is an iPad, show another form', why: 'The iPad window may be narrow. And you would have two forms to look after.' },
        { text: '.scaleEffect(0.5)', why: 'That only shrinks the picture, with tiny letters.' }
      ],
      answer: 0,
      hint: 'You want a limit, not a fixed size.' }
  ],
  quiz: [
    { q: 'Who decides the final size of a view?', options: ['The view itself, based on the offer', 'The parent alone', 'The screen'], answer: 0, explain: 'The parent offers and has to accept the answer.' },
    { q: 'What does .frame(width: 200) do to a Text?', options: ['It puts the text in a box 200 points wide', 'It stretches the letters to 200 points', 'It cuts the text after 200 letters'], answer: 0, explain: 'The text keeps its own size inside the box.' },
    { q: 'Prices in different rows should line up. What helps?', options: ['Grid with GridRow', 'Several HStacks', 'ZStack'], answer: 0, explain: 'Rows of a Grid share their column widths.' },
    { q: 'What does ViewThatFits do?', options: ['Shows the first of your versions that fits', 'Shrinks the text until it fits', 'Adds a scroll bar'], answer: 0, explain: 'You give it versions from large to small.' },
    { q: 'Why is "is this an iPad?" the wrong question?', options: ['Its window can be as narrow as a phone', 'iPads do not run SwiftUI', 'The answer takes too long'], answer: 0, explain: 'Look at the space, for example the size class.' }
  ],
  project: { id: 'swl-project', title: 'A shop page for every size', kind: 'decision',
    instructions: '<p>The page of a shop shows a photo, the address, opening hours in two columns, a map and a button for the route. Plan it for a small phone, an opened foldable and an iPad.</p>',
    prompts: [{ label: 'The order on a small phone', rows: 3 }, { label: 'What changes when there is more width', rows: 4 }, { label: 'How you check it', rows: 3 }],
    checklist: ['One column in a ScrollView for narrow windows.', 'Two columns when the width is regular, or with ViewThatFits.', 'Opening hours in a Grid.', 'A limit for the width of text.', 'The button stays reachable, for example with safeAreaInset.', 'Previews for small, wide and large text.'],
    model: '<p>Small phone: a ScrollView with photo, address, hours, map, and the button in a safeAreaInset at the bottom. With a regular width: photo and map on the left, address, hours and button on the right, each column up to 480 points. The hours are a Grid, so days and times line up in any text size. I decide by horizontalSizeClass, not by device. Checks: previews at 320 points, at 1,000 points and with the largest text size.</p>',
    hint: 'Start with the narrow version. Then ask what the extra width is good for.' }
});
