window.LESSONS.push({
  id: 'composebasics',
  title: 'Composables and modifiers',
  summary: 'How a screen is made in Jetpack Compose: small functions that describe parts, the ready-made ones for text, pictures and buttons, modifiers and why their order matters, and how to cut a large screen into pieces that can be reused.',
  sections: [
    { heading: 'The problem', html: fm`
In the older way of building Android screens, you described a layout in XML, searched for its parts in Kotlin, and changed them by hand: "find the price label, set its text, hide the badge". With every new state of the screen there were more lines, and one was always forgotten.

Compose turns it around. You write down **what the screen looks like for the current data**. When the data changes, Compose calls your function again and changes only what is different.` },
    { heading: 'How it works', html: fm`
**A composable** is a function with ‹@Composable› that describes a part of the screen. It calls other composables:

~~~
@Composable
fun BreadRow(name: String, price: String) {
    Row {
        Text(name)
        Text(price)
    }
}
~~~

**The ones you need every day:**

<table><tr><th>Composable</th><th>For</th><th>Good to know</th></tr><tr><td>‹Text›</td><td>Words</td><td>Set the look with ‹style = MaterialTheme.typography.titleLarge›</td></tr><tr><td>‹Image›, ‹Icon›</td><td>Pictures, one-coloured symbols</td><td>‹contentDescription› is read aloud to blind people. ‹null› means "only decoration".</td></tr><tr><td>‹Button›, ‹TextButton›, ‹IconButton›</td><td>Actions</td><td>The label is a lambda: anything can stand on a button</td></tr><tr><td>‹Card›, ‹Surface›</td><td>An area with colour and shape</td><td>They also choose a text colour that is readable on it</td></tr><tr><td>‹Column›, ‹Row›, ‹Box›</td><td>Below, beside, on top of each other</td><td>The next lesson</td></tr></table>

**A modifier** changes one composable: its size, space, background, or what happens at a tap. Modifiers are chained:

~~~
Text(
    "New",
    modifier = Modifier
        .clip(RoundedCornerShape(50))
        .background(Color(0xFFD99A12))
        .padding(horizontal = 12.dp, vertical = 4.dp)
)
~~~

**The order matters.** Read from top to bottom as **from outside to inside**. Each step wraps everything that comes after it:

- ‹.background(orange).padding(12.dp)›: first the colour, inside it the space. You get an orange box with air around the text.
- ‹.padding(12.dp).background(orange)›: first the space, inside it the colour. The orange sticks to the letters.

If you know SwiftUI: there it is the other way round. A SwiftUI modifier wraps what comes **before** it.` },
    { heading: 'Under the hood', html: fm`
**Composables do not return pictures.** Each call writes an entry into a table that Compose keeps for the screen. When a value changes, Compose calls the functions again that used it and compares. An entry that is the same stays. So calling a composable a hundred times is normal, and it must have **no side effects**: no saving, no loading, no counting inside.

**A modifier is a chain of wrappers** around one element. At measuring time, each wrapper sees the space that the one outside gives it, and passes a smaller one on. ‹padding(12.dp)› takes 12 off each side. ‹size(56.dp)› passes exactly 56 on. That is why ‹.size(56.dp).padding(8.dp)› is a 56 box with 40 inside, and ‹.padding(8.dp).size(56.dp)› is a 72 box with 56 inside.

**dp and sp.** Screens have different numbers of pixels per centimetre. A **dp** is the same size on all of them, about 1/160 of an inch. **sp** is used for text and also grows with the text size that people choose in their settings.` },
    { heading: 'Worked example', html: fm`
A product card, cut into small functions:

~~~
@Composable
fun ProductCard(product: Product, onAdd: () -> Unit, modifier: Modifier = Modifier) {
    Card(modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            ProductPhoto(product)
            Text(product.name, style = MaterialTheme.typography.titleLarge)
            Text(product.price.asPounds(), color = MaterialTheme.colorScheme.onSurfaceVariant)
            Button(onClick = onAdd, modifier = Modifier.fillMaxWidth()) {
                Text("Add to basket")
            }
        }
    }
}

@Composable
private fun ProductPhoto(product: Product) {
    Box {
        Image(
            painter = painterResource(product.photo),
            contentDescription = product.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .fillMaxWidth()
                .height(180.dp)
                .clip(RoundedCornerShape(12.dp))
        )
        if (product.isNew) NewBadge(Modifier.align(Alignment.TopStart).padding(8.dp))
    }
}

@Composable
private fun NewBadge(modifier: Modifier = Modifier) {
    Text(
        "New",
        modifier = modifier
            .background(MaterialTheme.colorScheme.tertiaryContainer, RoundedCornerShape(50))
            .padding(horizontal = 12.dp, vertical = 4.dp)
    )
}
~~~

- ‹ProductCard› gives the ‹modifier› it receives to its **outermost** element. So the caller can place it: ‹ProductCard(p, onAdd, Modifier.weight(1f))›.
- The badge does not know where it stands. ‹ProductPhoto› decides.
- ‹if› is an ordinary if. Without "new", there is no badge, not an invisible one.
- Colours come from the theme, so dark mode works without extra code.` },
    { heading: 'In real tools', html: fm`
- **Split view** in Android Studio shows code and preview side by side. Click a part of the preview, and the editor jumps to its line.
- **‹@Preview(widthDp = 320, fontScale = 2f)›** shows the card on a small phone with very large text.
- **Layout Inspector** shows the finished tree of the running app with sizes and modifiers.
- **Material 3** has many more ready-made parts. Look at the [catalogue of components](https://developer.android.com/develop/ui/compose/components) before you build your own.` },
    { heading: 'Common mistakes', html: fm`
- **‹padding› after ‹clickable›, or before?** ‹.clickable { }.padding(12.dp)› makes the space part of the tap area. That is what you want.
- **Using the received ‹modifier› twice**, for the outer and an inner element. Padding is then added two times. Inside, start with a new ‹Modifier›.
- **Forgetting ‹clip›.** The corner of a photo stays sharp even if its background is round.
- **Doing work in a composable:** ‹saveToDisk()› between two texts runs again and again.
- **Fixed heights around text.** With large text, half a line is cut off.` },
    { heading: 'Best practices', html: fm`
- One composable, one job. If you need a comment to separate two parts, make two functions.
- Data in, events out: the card gets a product and reports ‹onAdd›.
- Every public composable has a ‹modifier: Modifier = Modifier›.
- Colours, text styles and shapes from ‹MaterialTheme›, not typed in by hand.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: type in ‹NewBadge› with a preview. Then swap ‹background› and ‹padding›, and compare. Give it to somebody else to guess the order from the picture.` }
  ],
  recap: [
    'A composable describes a part of the screen for the current data.',
    'Modifiers wrap from outside to inside, in the order you write them.',
    'background, then padding: the space is coloured. The other way round it is not.',
    'Composables may run at any time, so they must not have side effects.',
    'Pass the received modifier to the outermost element, once.'
  ],
  exercises: [
    { id: 'cj-chain', title: 'Measure a chain of modifiers',
      instructions: '<p>Write <code>measure(chain, text)</code>. <code>chain</code> is a list from outside to inside:</p><ul><li><code>[\'padding\', 12]</code>: 12 on every side.</li><li><code>[\'size\', 56]</code>: everything from here on is exactly 56 × 56.</li><li><code>[\'background\', \'orange\']</code>: colours everything from here on.</li></ul><p><code>text</code> is <code>{ w, h }</code>, the natural size of the innermost element. Return <code>{ w, h, coloured }</code>: the outer size, and the size <code>[w, h]</code> of the coloured area (or <code>null</code>). There is at most one background.</p>',
      starter: `function measure(chain, text) {
  return { w: text.w, h: text.h, coloured: null };
}`,
      solution: `function measure(chain, text) {
  if (chain.length === 0) return { w: text.w, h: text.h, coloured: null };
  const [[kind, value], ...rest] = chain;
  if (kind === 'size') {
    const inner = measure(rest, text);
    const coloured = rest[0] && rest[0][0] === 'background' ? [value, value] : inner.coloured;
    return { w: value, h: value, coloured };
  }
  const inner = measure(rest, text);
  if (kind === 'padding') return { w: inner.w + 2 * value, h: inner.h + 2 * value, coloured: inner.coloured };
  return { ...inner, coloured: [inner.w, inner.h] };
}`,
      tests: `
        const T = { w: 40, h: 20 };
        test('nothing', () => assertEqual(measure([], T), { w: 40, h: 20, coloured: null }));
        test('background, then padding', () => assertEqual(measure([['background', 'orange'], ['padding', 12]], T), { w: 64, h: 44, coloured: [64, 44] }));
        test('padding, then background', () => assertEqual(measure([['padding', 12], ['background', 'orange']], T), { w: 64, h: 44, coloured: [40, 20] }));
        test('padding on both sides of the colour', () => assertEqual(measure([['padding', 10], ['background', 'orange'], ['padding', 5]], T), { w: 70, h: 50, coloured: [50, 30] }));
        test('padding, then size', () => assertEqual(measure([['padding', 8], ['size', 56]], T), { w: 72, h: 72, coloured: null }));
        test('size, then background', () => assertEqual(measure([['size', 56], ['background', 'orange']], T), { w: 56, h: 56, coloured: [56, 56] }));
      `,
      hint: 'Work from the inside out: a function that measures the rest of the chain first, and then adds its own step.' },
    {
      kind: 'scenario', type: 'choice', id: 'cpb-order', title: 'Which chain draws this?',
      instructions: '<p>The design: a 56×56 dp product photo with rounded corners and a 2 dp brown border that follows the rounded corners. Which modifier chain is right?</p>',
      options: [
        { text: 'Modifier.size(56.dp).clip(RoundedCornerShape(10.dp)).border(2.dp, Brown, RoundedCornerShape(10.dp))', why: 'Size, then clip the image, then draw a border with the same shape.' },
        { text: 'Modifier.border(2.dp, Brown).clip(RoundedCornerShape(10.dp)).size(56.dp)', why: 'The square border is drawn outside the clip, so its corners stay sharp.' },
        { text: 'Modifier.clip(RoundedCornerShape(10.dp))', why: 'No size and no border.' },
        { text: 'Modifier.padding(2.dp).background(Brown).size(56.dp)', why: 'A brown fill, not a border.' }
      ],
      answer: 0,
      hint: 'The first modifier is the outermost layer.'
    },
    { kind: 'scenario', type: 'sort', id: 'cj-composable-job', title: 'May it happen inside a composable?',
      instructions: '<p>A composable can run many times. Which of these may stand directly in it, between the texts?</p>',
      buckets: ['Fine', 'Not here'],
      items: [
        { text: 'if (basket.isEmpty()) Text("Nothing here yet")', bucket: 'Fine', why: 'It describes the screen for the current data.' },
        { text: 'api.sendOrder(order)', bucket: 'Not here', why: 'The order would be sent again and again.' },
        { text: 'val label = if (count == 1) "1 bread" else "$count breads"', bucket: 'Fine', why: 'Quick, and without side effects.' },
        { text: 'visits = visits + 1', bucket: 'Not here', why: 'It counts redraws, not visits.' },
        { text: 'breads.forEach { BreadRow(it.name, it.price) }', bucket: 'Fine', why: 'A loop over a few items is fine. For many, use a lazy list.' },
        { text: 'File("log.txt").appendText("shown")', bucket: 'Not here', why: 'Slow, and a side effect.' }
      ],
      hint: 'Ask: does it hurt if this line runs a hundred times?' }
  ],
  quiz: [
    { q: 'Modifier.background(orange).padding(12.dp): what is orange?', options: ['The space as well', 'Only the letters', 'Nothing'], answer: 0, explain: 'The background is outside, the padding inside it.' },
    { q: 'What does contentDescription = null say?', options: ['The picture is only decoration', 'The picture is missing', 'The text comes later'], answer: 0, explain: 'A screen reader then skips it.' },
    { q: 'Why should a composable have no side effects?', options: ['Compose may run it at any time, and often', 'They are too slow to compile', 'Kotlin forbids it'], answer: 0, explain: 'You do not control when and how often.' },
    { q: 'What is sp for?', options: ['Text, because it follows the text size in the settings', 'Spacing', 'Speed'], answer: 0, explain: 'Everything else uses dp.' },
    { q: 'Where does the modifier parameter of your composable go?', options: ['To its outermost element', 'To every element inside', 'Nowhere'], answer: 0, explain: 'The caller places the whole thing.' }
  ],
  project: { id: 'cpb-project', title: 'Take an order screen apart', kind: 'decision',
    instructions: '<p>The screen of an order shows: a photo with the badge "Ready", the name, the pick-up time, a row with two buttons (Directions, Call), and a list of three products. Cut it into composables. For each: name, parameters, events, and which parts can be used on other screens.</p>',
    prompts: [{ label: 'The composables with parameters', rows: 6 }, { label: 'Which one places what?', rows: 3 }, { label: 'What can be reused?', rows: 2 }],
    checklist: ['Each composable has one job.', 'Events as functions: onDirections, onCall.', 'A modifier parameter on the reusable ones.', 'The badge does not decide where it stands.', 'No loading or saving in them.'],
    model: '<p>OrderScreen(order, onDirections, onCall) puts everything together. OrderPhoto(photo, status) is a Box that places StatusBadge(status, modifier) at the top left. PickUpTime(time). OrderActions(onDirections, onCall): a Row with two buttons. ProductLine(product, amount, modifier) three times. Reusable: StatusBadge, because the order list needs it too, and ProductLine, which the basket shows as well. OrderScreen gets a finished order; loading it is the job of somebody else.</p>',
    hint: 'Start with the parts that you could describe to somebody over the phone.' }
});
