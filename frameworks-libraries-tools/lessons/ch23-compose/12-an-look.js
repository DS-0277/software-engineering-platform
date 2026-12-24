window.LESSONS.push({
  id: 'an-look',
  title: 'Look, feel and accessibility',
  summary: 'An app that looks right for everyone: Material 3 themes with colour roles, dynamic colour and dark mode, the expressive style, drawing behind the system bars, very large text, the screen reader TalkBack, and texts in several languages.',
  sections: [
    { heading: 'The problem', html: fm`
You choose a nice brown and a pale beige. On your phone it looks warm. In dark mode, brown text stands on black. A customer with weak eyes has set the text to double size, and the price is gone. A blind customer hears "button, button, button". And in German, "Basket" is "Warenkorb" and does not fit.

Around one person in six lives with a disability, and everybody uses a phone in bright sun at some time. The repairs are small if you make them early.` },
    { heading: 'How it works', html: fm`
**Colours have jobs.** In a Material 3 theme you do not say "brown", you say what the colour is **for**:

<table><tr><th>Role</th><th>For</th><th>On it stands</th></tr><tr><td>‹primary›</td><td>The most important button</td><td>‹onPrimary›</td></tr><tr><td>‹primaryContainer›</td><td>Areas that belong to it, softer</td><td>‹onPrimaryContainer›</td></tr><tr><td>‹surface›</td><td>The background</td><td>‹onSurface›, quieter: ‹onSurfaceVariant›</td></tr><tr><td>‹error›</td><td>Something is wrong</td><td>‹onError›</td></tr></table>

Every role has a partner with "on" that is readable on it. There is one set for light and one for dark. If you only use roles, dark mode is finished.

~~~
@Composable
fun BakeryTheme(content: @Composable () -> Unit) {
    val dark = isSystemInDarkTheme()
    MaterialExpressiveTheme(
        colorScheme = if (dark) bakeryDark else bakeryLight,
        typography = bakeryType,
        content = content
    )
}
~~~

**Dynamic colour.** From Android 12, the phone can make a colour scheme from the wallpaper: ‹dynamicLightColorScheme(context)›. That suits a calendar. A brand with its own colours usually keeps its own.

**Material 3 Expressive** (stable since version 1.5) is the current style: livelier shapes, springy movement, larger type, and new parts such as button groups and floating toolbars. ‹MaterialExpressiveTheme› switches it on for all components.

**Four checks for everyone:**

1. **Contrast.** Text needs at least 4.5 : 1 against its background, large text 3 : 1.
2. **Large text.** People can set up to 200%. Nothing may be cut off.
3. **Touch areas** of at least 48 × 48 dp.
4. **TalkBack**, the screen reader, must say something useful for each element.` },
    { heading: 'Under the hood', html: fm`
**What does TalkBack read?** Next to the visible tree, Compose builds a second one, the **semantics tree**: texts, descriptions, "this is a button", "this is switched on". TalkBack reads it, and so do your tests ([[#an-testing|lesson 23.24]]). Material components fill it in themselves. For your own elements you add what is missing:

- ‹contentDescription› for an icon that means something
- ‹Modifier.semantics(mergeDescendants = true) { }› makes one element of a whole row: "Rye loaf, 3 pounds 20"
- ‹onClickLabel = "open the details"› says what a double tap will do
- ‹Modifier.semantics { heading() }› lets people jump from title to title

**Large text is not simply times two.** Since Android 14 small text grows more than large text, so that a title does not burst. That only works if you use ‹sp› and no fixed heights.

**Edge to edge.** Your app draws under the clock and the navigation line. On current Android versions this cannot be switched off. The areas are called **window insets**. ‹Scaffold› passes them to you as ‹innerPadding›. Colours may go to the edge, texts and buttons may not.

**Languages.** ‹stringResource(R.string.basket)› looks into ‹values/strings.xml›, or into ‹values-km/strings.xml› on a phone in Khmer. For numbers of things there is ‹pluralStringResource›, because languages count differently: Khmer has one form, English two, Arabic six.` },
    { heading: 'Worked example', html: fm`
A menu row, before and after:

~~~
// Before: fine on your phone, bad for many others
Row(Modifier.height(48.dp).clickable { onOpen() }) {
    Text(bread.name, color = Color(0xFF4A3A2C), fontSize = 16.sp)
    Text("£" + bread.price, color = Color(0xFFB9A88F))
    Icon(Icons.Default.Favorite, null, Modifier.size(24.dp).clickable { onLike() })
}
~~~

~~~
// After
@Composable
fun MenuRow(bread: Bread, liked: Boolean, onOpen: () -> Unit, onLike: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClickLabel = stringResource(R.string.open_details), onClick = onOpen)
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(Modifier.weight(1f)) {
            Text(bread.name, style = MaterialTheme.typography.bodyLarge)
            Text(
                bread.price.asPounds(),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        IconToggleButton(checked = liked, onCheckedChange = { onLike() }) {
            Icon(
                if (liked) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                contentDescription = stringResource(R.string.favourite, bread.name)
            )
        }
    }
}
~~~

- Colour roles: right in light, dark and high contrast.
- No fixed height: the row grows with the text.
- ‹IconToggleButton› is 48 dp large, and TalkBack says "Rye loaf as favourite, switched on".
- "Liked" is shown by a filled **shape**, not only by a colour.` },
    { heading: 'In real tools', html: fm`
- **[Material Theme Builder](https://material-foundation.github.io/material-theme-builder/)** makes both colour schemes from one brand colour and exports them as Kotlin.
- **‹@PreviewLightDark›, ‹@PreviewFontScale›, ‹@PreviewDynamicColors›** draw all versions next to each other.
- **Accessibility Scanner**, an app from Google, finds small touch areas and weak contrast. Android Studio marks many of them in the preview.
- **Pseudo-locales** (‹en-XA›) make every text longer and add accents. You see at once what does not fit and what was never put into ‹strings.xml›.
- **‹locales_config.xml›** lets people choose the language for your app only.` },
    { heading: 'Common mistakes', html: fm`
- **‹Color.White› and ‹Color.Black› in the code.** They do not know about dark mode.
- **Information by colour alone:** green for available, red for sold out. Add a word or a symbol.
- **‹maxLines = 1› everywhere.** With large text it becomes "Rye l…".
- **A description for everything.** "Picture of a decorative line" is noise. Use ‹null› for decoration.
- **Sentences glued together:** ‹"You have " + n + " breads"›. In other languages the order is different. Use ‹%1$d› in one text.
- **Text under the camera hole**, because ‹innerPadding› was ignored.` },
    { heading: 'Best practices', html: fm`
- Colour roles and text styles from the theme, everywhere.
- Look at every new screen in dark mode, at 200% and with TalkBack. It takes three minutes.
- Texts in ‹strings.xml› from the first day.
- If the bakery has a brand colour, let the tool make the scheme, and check the contrast.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: take a screen of yours, add ‹@PreviewLightDark› and ‹@PreviewFontScale›, and repair what you see. Then switch on TalkBack and buy a bread without looking.` }
  ],
  recap: [
    'Use colour roles: what a colour is for, not what it is.',
    'Each role has an "on" partner that is readable on it.',
    'Text up to 200%, contrast of 4.5 : 1, touch areas of 48 dp.',
    'TalkBack reads the semantics tree; your own elements need words.',
    'Texts live in strings.xml, plurals have their own resource.'
  ],
  exercises: [
    { id: 'cj-contrast', title: 'Calculate the contrast',
      instructions: '<p>Write <code>contrast(a, b)</code> for two colours like <code>\'#4A3A2C\'</code>, rounded to one decimal.</p><ol><li>Take red, green and blue from 0 to 255 and divide by 255. Call it <code>c</code>.</li><li>If <code>c &lt;= 0.04045</code>, use <code>c / 12.92</code>, otherwise <code>((c + 0.055) / 1.055) ** 2.4</code>.</li><li>Brightness: <code>0.2126 R + 0.7152 G + 0.0722 B</code>.</li><li>Contrast: <code>(lighter + 0.05) / (darker + 0.05)</code>.</li></ol><p>Also write <code>readable(a, b, large)</code>: true from 4.5, for large text from 3.</p>',
      starter: `function contrast(a, b) {
  return 1;
}
function readable(a, b, large) {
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
function readable(a, b, large) {
  return contrast(a, b) >= (large ? 3 : 4.5);
}`,
      tests: `
        test('black on white', () => assertEqual(contrast('#000000', '#FFFFFF'), 21));
        test('the order does not matter', () => assertEqual(contrast('#FFFFFF', '#000000'), 21));
        test('the same colour', () => assertEqual(contrast('#B9A88F', '#B9A88F'), 1));
        test('pale beige on cream is not readable', () => assertEqual(readable('#B9A88F', '#F6EEE2', false), false));
        test('dark brown on cream is readable', () => assertEqual(readable('#4A3A2C', '#F6EEE2', false), true));
        test('a middle grey is enough only for large text', () => assertEqual([readable('#808080', '#FFFFFF', false), readable('#808080', '#FFFFFF', true)], [false, true]));
      `,
      hint: 'A helper for the brightness of one colour makes the rest short.' },
    { kind: 'scenario', type: 'sort', id: 'cj-talkback', title: 'What should TalkBack hear?',
      instructions: '<p>Choose the right treatment for each element.</p>',
      buckets: ['contentDescription = null', 'A description', 'Nothing to do'],
      items: [
        { text: 'A wavy line between two sections', bucket: 'contentDescription = null', why: 'Decoration only.' },
        { text: 'A bin icon that deletes a row', bucket: 'A description', why: '"Delete rye loaf". Without it, one hears only "button".' },
        { text: 'Text("Add to basket") on a Button', bucket: 'Nothing to do', why: 'The text is read, and "button" is added.' },
        { text: 'A photo of the bread next to its name', bucket: 'contentDescription = null', why: 'The name is already read.' },
        { text: 'A photo of the finished cake that the customer must approve', bucket: 'A description', why: 'Here the picture is the content.' },
        { text: 'A Material Switch in a toggleable row with text', bucket: 'Nothing to do', why: 'Text and state are read together.' }
      ],
      hint: 'If the picture were missing, would information be lost?' },
    { kind: 'scenario', type: 'choice', id: 'cj-dark-text', title: 'Invisible in the dark',
      instructions: '<p>In dark mode the name of the bread cannot be seen. The code says <code>Text(name, color = Color(0xFF2B2219))</code>. What is the best repair?</p>',
      options: [
        { text: 'Remove the colour, or use MaterialTheme.colorScheme.onSurface', why: 'The role is dark on light and light on dark.' },
        { text: 'if (isSystemInDarkTheme()) Color.White else Color(0xFF2B2219)', why: 'It works here, and you will write it two hundred times.' },
        { text: 'Switch off dark mode for the app', why: 'Many people need it, and at night everybody likes it.' },
        { text: 'Use a grey that can be seen on both', why: 'It is weak on both.' }
      ],
      answer: 0,
      hint: 'Who should know whether it is dark: this line or the theme?' }
  ],
  quiz: [
    { q: 'What is onPrimary?', options: ['The colour for text on a primary area', 'A click event', 'The second brand colour'], answer: 0, explain: 'Each role has an "on" partner.' },
    { q: 'What contrast does normal text need?', options: ['4.5 : 1', '2 : 1', '21 : 1'], answer: 0, explain: 'For large text, 3 : 1 is enough.' },
    { q: 'What does TalkBack read?', options: ['The semantics tree', 'The pixels', 'The Kotlin code'], answer: 0, explain: 'Your UI tests read the same tree.' },
    { q: 'Why pluralStringResource?', options: ['Languages count in different ways', 'It is faster', 'It adds an s'], answer: 0, explain: 'Arabic has six forms.' },
    { q: 'What do you do with innerPadding from Scaffold?', options: ['Apply it to the content', 'Ignore it', 'Double it'], answer: 0, explain: 'Otherwise the content stands under the bars.' }
  ],
  project: { id: 'cj-look-project', title: 'Inspect a screen', kind: 'decision',
    instructions: '<p>Take a screen of any app on your phone. Look at it in dark mode, with the largest text, and with the screen reader. Write down what you find, and how you would repair it in Compose.</p>',
    prompts: [{ label: 'Dark mode and contrast', rows: 3 }, { label: 'Large text', rows: 3 }, { label: 'Screen reader', rows: 3 }, { label: 'Repairs in Compose', rows: 4 }],
    checklist: ['All three were really tried.', 'At least one finding for each.', 'The repairs name concrete parts: roles, sp, semantics.', 'Information that is only shown by colour was looked for.', 'The most important repair is named first.'],
    model: '<p>A parking app. Dark mode: the price is dark blue on black: use onSurface. Large text: the end of "Extend parking" is cut off because the button has a fixed height: use heightIn(min = 48.dp). Screen reader: the plus and minus are read as "unlabelled button": contentDescription "15 minutes more". The free places are green, the full ones red, without a word: add "Full". First repair: the plus and minus, because without them a blind person cannot park at all.</p>',
    hint: 'On Android: Settings, Accessibility. On an iPhone the screen reader is called VoiceOver.' }
});
