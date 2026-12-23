window.LESSONS.push({
  id: 'sw-look',
  title: 'Look, feel and accessibility',
  summary: 'Making an app beautiful and usable for everyone: semantic colours and dark mode, text that grows, styles you write once, Liquid Glass, VoiceOver labels and grouping, contrast and touch sizes, and how to test all of it without special equipment.',
  sections: [
    { heading: 'The problem', html: fm`
Your app looks lovely on your desk. Then it meets the world. Outside in the sun, light grey text disappears. In dark mode, the logo is black on black. A customer with large text sees "Cinna…" on every row. A blind customer hears "button, button, button".

Good looks and accessibility are often treated as two jobs. In SwiftUI they are mostly **one**: use the system's building blocks, and both come together.` },
    { heading: 'How it works', html: fm`
**Colours with a meaning, not a number.**

- ‹.primary› and ‹.secondary› for text: they turn around in dark mode
- ‹.tint(.orange)› once at the root colours all buttons, switches and links
- Your brand's colours go into the asset catalog, each with a light and a dark version: ‹Color(.crust)›
- ‹.red› for danger, but never colour alone: add a word or a symbol

**Text that grows.** People choose their text size in Settings. ‹.font(.body)›, ‹.headline›, ‹.title› follow it. ‹.font(.system(size: 17))› does not. For your own font: ‹.font(.custom("Lora", size: 17, relativeTo: .body))›. For distances that should grow too: ‹@ScaledMetric private var icon = 24›.

**Styles** collect a look in one place. You can write your own for buttons, labels, toggles and more:

~~~
struct CrustButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .padding(.horizontal, 20)
            .frame(minHeight: 48)
            .background(.orange, in: .capsule)
            .opacity(configuration.isPressed ? 0.7 : 1)
    }
}

VStack { … }.buttonStyle(CrustButton())       // every button inside
~~~

**What does VoiceOver say?** It reads out the element under the finger. ‹Text› and ‹Button› explain themselves. You help where pictures speak:

<table><tr><th>Modifier</th><th>Meaning</th></tr><tr><td>‹.accessibilityLabel("Add rye loaf")›</td><td>The name of an element that has only a symbol</td></tr><tr><td>‹.accessibilityHidden(true)›</td><td>Pure decoration, skip it</td></tr><tr><td>‹.accessibilityElement(children: .combine)›</td><td>Read a row as one sentence</td></tr><tr><td>‹.accessibilityValue("3 of 5 stars")›</td><td>The current value</td></tr><tr><td>‹.accessibilityAddTraits(.isHeader)›</td><td>A heading that people can jump to</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**Dark mode, text size and "reduce motion" are environment values.** They travel down the view tree like a font. That is why every view can read them, and why a preview can change them:

~~~
@Environment(\.colorScheme) private var scheme
@Environment(\.dynamicTypeSize) private var textSize
@Environment(\.accessibilityReduceMotion) private var reduceMotion
~~~

**SwiftUI builds a second tree** besides the one you see: the accessibility tree. It contains names, values and actions, no pixels. VoiceOver reads it. So do Voice Control ("Tap Add rye loaf"), switch devices, and UI tests. One good label serves all of them.

**Contrast is a number.** It compares the brightness of text and background, from 1 to 1 (invisible) up to 21 to 1 (black on white). The usual rule: at least **4.5** for normal text and **3** for large text and symbols. You will calculate it in the exercise.

**Liquid Glass** is the see-through material that Apple's bars, buttons and sheets have had since iOS 26. Standard toolbars and tab bars use it by themselves. For your own floating button there is ‹.buttonStyle(.glass)› or ‹.glassEffect()›. Use it for controls that float above the content, not for the content itself. If someone turns on "Reduce Transparency", the system makes it solid.` },
    { heading: 'Worked example', html: fm`
A row of the menu. Before: pretty, for some people.

~~~
HStack {
    Image("rye").resizable().frame(width: 40, height: 40)
    Text("Rye loaf").font(.system(size: 15)).foregroundStyle(Color(white: 0.7))
    Spacer()
    Image(systemName: "leaf").foregroundStyle(.green)
    Image(systemName: "plus").onTapGesture { add() }
}
~~~

VoiceOver says: "rye, image. Rye loaf. leaf, image. plus, image". Nobody learns that something can be ordered here. After:

~~~
HStack {
    HStack {
        Image("rye").resizable().frame(width: 40, height: 40)
            .accessibilityHidden(true)                     // the name says it already
        Text("Rye loaf")                                   // .body, grows with the settings
        Image(systemName: "leaf").foregroundStyle(.green)
            .accessibilityLabel("vegan")
    }
    .accessibilityElement(children: .combine)              // "Rye loaf, vegan"
    Spacer()
    Button("Add rye loaf", systemImage: "plus", action: add)
        .labelStyle(.iconOnly)
        .frame(minWidth: 44, minHeight: 44)                // easy to hit
}
~~~

VoiceOver says: "Rye loaf, vegan. Add rye loaf, button." For everyone else, the row looks almost the same.` },
    { heading: 'In real tools', html: fm`
- **The canvas** shows light and dark, and all text sizes side by side.
- **The Accessibility Inspector** (in Xcode's menu under Open Developer Tool) reads any element of the simulated phone, and its audit lists low contrast, small targets and missing names.
- **In a UI test**, ‹try app.performAccessibilityAudit()› does the same check at each run.
- **On your own phone**, set a triple click of the side button to VoiceOver. Close your eyes and order a bread.
- **The App Store page** of an app can show which accessibility features it supports.` },
    { heading: 'Common mistakes', html: fm`
- **Fixed font sizes and fixed heights** for text.
- **Colour as the only sign**: red and green dots look the same to one in twelve men.
- **Labels with the type in it**: "Add button". VoiceOver says "button" by itself.
- **Glass on glass on a photo.** Nobody can read it.
- **Forcing light mode** because dark mode looks strange. Repair the colours instead.
- **Movement without a pause** for people who asked the phone for less of it.` },
    { heading: 'Best practices', html: fm`
- Start with the system's fonts, colours and controls. Replace only what your brand really needs.
- Collect the look in styles and an asset catalog, not in each view.
- Touch targets of at least 44 by 44 points.
- Try each new screen in dark mode, with the largest text and with VoiceOver. It takes three minutes.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: open one of your views, choose the variants button at the bottom of the canvas, and look at all text sizes at once. Repair the first one that breaks. Then run the audit of the Accessibility Inspector.` }
  ],
  recap: [
    'Use colours and fonts with a meaning; they follow dark mode and text size.',
    'Write a look once, as a style.',
    'Every symbol that does something needs a name; decoration is hidden.',
    'Contrast of at least 4.5 for text, targets of at least 44 points.',
    'Liquid Glass is for controls that float, not for content.'
  ],
  exercises: [
    { id: 'swk-contrast', title: 'Calculate the contrast',
      instructions: '<p>Write <code>contrast(a, b)</code> for two colours such as <code>\'#d9622b\'</code>. It returns the ratio, rounded to one decimal.</p><ol><li>For each of red, green and blue: <code>c = value / 255</code>. Then <code>c / 12.92</code> if <code>c</code> is at most 0.04045, otherwise <code>((c + 0.055) / 1.055) ** 2.4</code>.</li><li>Brightness = <code>0.2126 * r + 0.7152 * g + 0.0722 * b</code>.</li><li>Ratio = <code>(brighter + 0.05) / (darker + 0.05)</code>.</li></ol><p>Also write <code>readable(a, b, isLarge)</code>: at least 4.5, or 3 for large text.</p>',
      starter: `function contrast(a, b) {
  return 1;
}
function readable(a, b, isLarge) {
  return true;
}`,
      solution: `function brightness(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const x = brightness(a), y = brightness(b);
  return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 10) / 10;
}
function readable(a, b, isLarge) {
  return contrast(a, b) >= (isLarge ? 3 : 4.5);
}`,
      tests: `
        test('black on white is the maximum', () => assertEqual(contrast('#000000', '#ffffff'), 21));
        test('the order does not matter', () => assertEqual(contrast('#ffffff', '#000000'), 21));
        test('same colour', () => assertEqual(contrast('#d9622b', '#d9622b'), 1));
        test('light grey on white is not readable', () => assertEqual([contrast('#b3b3b3', '#ffffff'), readable('#b3b3b3', '#ffffff', true)], [2.1, false]));
        test('orange on cream: only for large text', () => assertEqual([readable('#d9622b', '#fbf4ea', false), readable('#d9622b', '#fbf4ea', true)], [false, true]));
        test('brown on cream', () => assertEqual(readable('#5a3f2a', '#fbf4ea', false), true));
      `,
      hint: 'Write a helper for the brightness of one colour. Then compare the two numbers.' },
    { kind: 'scenario', type: 'choice', id: 'swk-voice', title: 'What should VoiceOver say?',
      instructions: '<p>A heart symbol marks the rye loaf as a favourite. Which label is best for the button?</p>',
      options: [
        { text: '"Favourite rye loaf", with the trait .isSelected when it is on', why: 'You hear what it is, for which bread, and its state.' },
        { text: '"Heart"', why: 'It describes the picture, not the meaning.' },
        { text: '"Heart button, tap to add"', why: 'VoiceOver already says "button" and how to use it.' },
        { text: 'No label, the symbol is clear', why: 'Not if you cannot see it.' }
      ],
      answer: 0,
      hint: 'Imagine someone reads the screen to you over the phone.' },
    { kind: 'scenario', type: 'sort', id: 'swk-follow', title: 'Who follows the settings?',
      instructions: '<p>A person switches to dark mode and large text. Which lines adapt by themselves?</p>',
      buckets: ['Adapts', 'Stays as it is'],
      items: [
        { text: '.font(.headline)', bucket: 'Adapts', why: 'It follows the text size.' },
        { text: '.font(.system(size: 14))', bucket: 'Stays as it is', why: 'Always 14 points.' },
        { text: '.foregroundStyle(.secondary)', bucket: 'Adapts', why: 'It has a light and a dark version.' },
        { text: '.background(Color.white)', bucket: 'Stays as it is', why: 'White in the dark, with white text on it.' },
        { text: '@ScaledMetric var icon = 24', bucket: 'Adapts', why: 'The number grows with the text.' },
        { text: '.frame(height: 44) around a text', bucket: 'Stays as it is', why: 'Large text will be cut off. Use minHeight.' }
      ],
      hint: 'Numbers stay. Names with a meaning adapt.' }
  ],
  quiz: [
    { q: 'Why .font(.body) instead of a size in points?', options: ['It follows the text size a person has chosen', 'It is faster', 'It looks bolder'], answer: 0, explain: 'That is Dynamic Type.' },
    { q: 'What does VoiceOver need for a button with only a symbol?', options: ['A name', 'A bigger symbol', 'A sound'], answer: 0, explain: 'Button("Add", systemImage: …) has one, even with labelStyle(.iconOnly).' },
    { q: 'What contrast does normal text need at least?', options: ['4.5 to 1', '2 to 1', '21 to 1'], answer: 0, explain: '3 to 1 is enough for large text.' },
    { q: 'Where does Liquid Glass belong?', options: ['On controls that float above the content', 'Behind long texts', 'On every row of a list'], answer: 0, explain: 'Standard bars get it by themselves.' },
    { q: 'What does .accessibilityElement(children: .combine) do?', options: ['Reads several views as one element', 'Hides them all', 'Makes them larger'], answer: 0, explain: 'Fewer swipes, whole sentences.' }
  ],
  project: { id: 'swk-project', title: 'A look for the bakery', kind: 'decision',
    instructions: '<p>The bakery\'s colours are a warm orange and a dark brown. Plan the look of the app so that it works in light and dark mode, for large text and for VoiceOver.</p>',
    prompts: [{ label: 'Colours with names, light and dark', rows: 4 }, { label: 'Fonts and styles', rows: 3 }, { label: 'Your checklist for each new screen', rows: 4 }],
    checklist: ['Colours are named by their job, not by their shade.', 'Each colour has a dark version.', 'Orange is not used for small text on a light background, or it is darker there.', 'Text styles instead of point sizes.', 'A button style that is used everywhere.', 'The checklist contains dark mode, large text, VoiceOver and contrast.'],
    model: '<p>Colours in the asset catalog: Accent (orange, in the dark a little lighter), OnAccent (dark brown, because white on orange has too little contrast), Surface (linen / dark brown), text uses .primary and .secondary. Orange only for surfaces and large symbols. Fonts: Lora relative to .title for headings, the system font for the rest. Styles: CrustButton for the main action, .bordered for others, a card() modifier. Checklist: dark mode, largest text size, once with VoiceOver, the audit without findings, each target at least 44 points.</p>',
    hint: 'Calculate the contrast of orange and cream with your function from the exercise.' }
});
