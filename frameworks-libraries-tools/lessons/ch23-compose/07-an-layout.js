window.LESSONS.push({
  id: 'an-layout',
  title: 'Layout and screen sizes',
  summary: 'Placing things on every screen from a small phone to a tablet: Column, Row and Box, arrangement and alignment, weight, how sizes are negotiated with constraints, Grid and FlexBox, and screens that change their shape with the space they have.',
  sections: [
    { heading: 'The problem', html: fm`
On your phone the screen is perfect. On a colleague's phone the price has slipped out of view. On a foldable everything clings to the left edge, and on a tablet a button is 1,200 dp wide.

You cannot design for every device. You can say how things share the space, whatever its size. For that you need three containers and one rule.` },
    { heading: 'How it works', html: fm`
**Three containers:**

- ‹Column› puts its children below each other.
- ‹Row› puts them beside each other.
- ‹Box› puts them on top of each other, for example a badge on a photo.

**Two directions of placing.** A ‹Row› distributes its children along itself with ‹horizontalArrangement›, and across itself with ‹verticalAlignment›. A ‹Column› has the same two the other way round.

~~~
Row(
    horizontalArrangement = Arrangement.spacedBy(12.dp),
    verticalAlignment = Alignment.CenterVertically
) { … }
~~~

**‹weight› shares what is left.** First, all children without a weight get their size. The rest is divided among those with a weight:

~~~
Row {
    Text("A very long name of a very good bread", Modifier.weight(1f))
    Text("£3.20")
}
~~~

The price gets its place first. The name takes the rest and breaks into two lines if necessary. This one line repairs most rows that fall apart.

**Grid and FlexBox** (stable since Compose 1.13) are for more than one direction:

<table><tr><th>You want</th><th>Take</th></tr><tr><td>Things in one line, or one below the other</td><td>‹Row›, ‹Column›</td></tr><tr><td>Tags that go on in the next line when it is full</td><td>‹FlexBox› with ‹wrap(FlexWrap.Wrap)›</td></tr><tr><td>Rows and columns that line up, like a table</td><td>‹Grid›</td></tr><tr><td>Hundreds of items</td><td>A lazy list or grid, [[#an-lists|lesson 23.9]]</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**The one rule: constraints go down, sizes come up, the parent places.** The parent tells the child: "you may be between 0 and 360 wide". This pair of minimum and maximum is called **constraints**. The child chooses a size within them and reports it. Then the parent decides where it stands. Each child is measured **once**, so that even deep screens are fast.

- ‹fillMaxWidth()› raises the minimum to the maximum: the child has no choice but the full width.
- ‹width(200.dp)› narrows both to 200, but only as far as the parent allows. On a 160 wide parent the child gets 160.
- ‹requiredWidth(200.dp)› ignores the parent. It is rarely what you want.
- In a scrolling column the maximum height is **infinite**. "Fill the height" makes no sense there, and a lazy list inside a scrolling column in the same direction crashes for this reason.

**Window size classes.** Do not ask "is it a tablet?". A tablet can show your app in a narrow window, and a phone can be unfolded. Ask how much room the **window** has:

<table><tr><th>Width of the window</th><th>Name</th><th>Typical</th></tr><tr><td>under 600 dp</td><td>Compact</td><td>Phone held upright</td></tr><tr><td>600 to 839 dp</td><td>Medium</td><td>Foldable, small tablet upright</td></tr><tr><td>840 dp and more</td><td>Expanded, and above it Large</td><td>Tablet, desktop window</td></tr></table>

Since Android 17, large screens ignore an app's wish to stay upright or to have a fixed size. So every app has to cope with every width.` },
    { heading: 'Worked example', html: fm`
A shop page that works everywhere: one column on a phone, photo and text side by side when there is room.

~~~
@Composable
fun ShopPage(shop: Shop, modifier: Modifier = Modifier) {
    val window = currentWindowAdaptiveInfoV2().windowSizeClass
    val wide = window.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_MEDIUM_LOWER_BOUND)

    if (wide) {
        Row(modifier.padding(24.dp), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            ShopPhoto(shop, Modifier.weight(1f))
            ShopDetails(shop, Modifier.weight(1f))
        }
    } else {
        Column(modifier.verticalScroll(rememberScrollState()).padding(16.dp)) {
            ShopPhoto(shop, Modifier.fillMaxWidth())
            ShopDetails(shop)
        }
    }
}

@Composable
fun ShopDetails(shop: Shop, modifier: Modifier = Modifier) {
    Column(modifier.widthIn(max = 520.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(shop.name, style = MaterialTheme.typography.headlineMedium)

        FlexBox(config = { wrap(FlexWrap.Wrap); gap(8.dp) }) {       // tags: next line when full
            shop.tags.forEach { AssistChip(onClick = {}, label = { Text(it) }) }
        }

        Grid(config = { column(GridTrackSize.Auto); column(1.fr); gap(row = 4.dp, column = 16.dp) }) {
            shop.hours.forEach { (day, time) ->                       // days line up, times line up
                Text(day, fontWeight = FontWeight.Medium)
                Text(time)
            }
        }
    }
}
~~~

- ‹ShopPhoto› and ‹ShopDetails› exist once. Only their arrangement changes.
- ‹widthIn(max = 520.dp)› keeps lines of text readable on a wide window.
- ‹GridTrackSize.Auto› is as wide as the longest day. ‹1.fr› is one share of what is left.` },
    { heading: 'In real tools', html: fm`
- **‹@PreviewScreenSizes›** draws a composable as phone, foldable, tablet and desktop at once.
- **The resizable emulator** switches between these sizes while the app runs.
- **Layout Inspector** shows the constraints and the size of every element. It answers "why is this so wide?".
- **‹ConstraintLayout› for Compose** is deprecated. Rows, columns, Grid and FlexBox do its job.
- **Ready-made adaptive screens**, such as a list next to its details, come in [[#an-navigation|lesson 23.11]] and [[#an-devices|lesson 23.23]].` },
    { heading: 'Common mistakes', html: fm`
- **No ‹weight› on the long text.** On a small phone the price has no room left.
- **‹fillMaxSize()› on a child in a ‹Row›.** The first child takes everything, and the others get a width of 0.
- **Spacer after Spacer**, where ‹Arrangement.spacedBy› does it for all children.
- **Asking for the device instead of the window.** In split screen a tablet window is as narrow as a phone.
- **Forgetting the system bars.** Content stands under the clock. ‹Scaffold› and ‹safeDrawingPadding()› keep it free.` },
    { heading: 'Best practices', html: fm`
- Start with the narrow layout. Then ask what more room could be used for.
- Limit the width of text and of buttons on large windows.
- Fixed sizes only for icons and photos.
- Look at every screen in three widths and with 200% text before you call it done.` }
  ],
  recap: [
    'Column below, Row beside, Box on top of each other.',
    'Constraints go down, sizes come up, the parent places. Each child is measured once.',
    'weight shares the space that is left after the others.',
    'FlexBox wraps into the next line; Grid lines up rows and columns.',
    'Decide by the size of the window, not by the kind of device.'
  ],
  exercises: [
    { id: 'cj-weights', title: 'Share out a row',
      instructions: '<p>Write <code>layoutRow(width, children, gap)</code> as a Compose <code>Row</code> does it. A child is <code>{ want }</code> with its natural width, or <code>{ weight }</code>.</p><ol><li>Children without weight come first, from left to right. Each gets what it wants, but not more than is left.</li><li>The rest, after subtracting all gaps, is shared by weight.</li></ol><p>Return the list of widths, in the order of the children. No width is below 0.</p>',
      starter: `function layoutRow(width, children, gap) {
  return children.map(c => c.want || 0);
}`,
      solution: `function layoutRow(width, children, gap) {
  let left = Math.max(0, width - gap * (children.length - 1));
  const out = children.map(c => {
    if (c.weight) return 0;
    const w = Math.min(c.want, left);
    left -= w;
    return w;
  });
  const total = children.reduce((sum, c) => sum + (c.weight || 0), 0);
  return children.map((c, i) => c.weight ? left * c.weight / total : out[i]);
}`,
      tests: `
        test('name with weight, price without', () => assertEqual(layoutRow(300, [{ weight: 1 }, { want: 60 }], 0), [240, 60]));
        test('without weight the price is squeezed', () => assertEqual(layoutRow(300, [{ want: 280 }, { want: 60 }], 0), [280, 20]));
        test('with gaps', () => assertEqual(layoutRow(300, [{ want: 40 }, { weight: 1 }, { want: 60 }], 10), [40, 180, 60]));
        test('two weights', () => assertEqual(layoutRow(320, [{ weight: 1 }, { weight: 3 }], 20), [75, 225]));
        test('nothing left', () => assertEqual(layoutRow(100, [{ want: 200 }, { weight: 1 }], 0), [100, 0]));
      `,
      hint: 'Two passes: first the children without weight, then divide what is left.' },
    { kind: 'scenario', type: 'sort', id: 'cpb-layout', title: 'Choose the container',
      instructions: '<p>Which container fits best?</p>',
      buckets: ['Row or Column', 'Box', 'FlexBox', 'Grid'],
      items: [
        { text: 'A "Sold out" banner across a photo', bucket: 'Box', why: 'One thing lies on top of another.' },
        { text: 'Icon, name and price in one line', bucket: 'Row or Column', why: 'A Row, with weight on the name.' },
        { text: 'Between two and fifteen allergy tags of different lengths', bucket: 'FlexBox', why: 'With wrap they go on in the next line.' },
        { text: 'A table of nutrition values: name, per 100 g, per slice', bucket: 'Grid', why: 'The columns have to line up across the rows.' },
        { text: 'A form with four fields', bucket: 'Row or Column', why: 'A Column that can scroll.' }
      ],
      hint: 'One direction, layers, a line that wraps, or a table?' },
    { kind: 'scenario', type: 'choice', id: 'cj-tablet-check', title: 'Is it a tablet?',
      instructions: '<p>The app should show list and details side by side when there is room. Which test is right?</p>',
      options: [
        { text: 'Is the window at least 600 dp wide?', why: 'It is true for a tablet, an unfolded phone and a wide desktop window, and false for a tablet in split screen.' },
        { text: 'Is the model name one of these 40 tablets?', why: 'Next month there are 45. And a tablet can show a narrow window.' },
        { text: 'Is the device in landscape?', why: 'A small phone in landscape is wide, but very low.' },
        { text: 'Does the screen have more than 2,000 pixels?', why: 'Many small phones do. Pixels say nothing about centimetres.' }
      ],
      answer: 0,
      hint: 'What matters is the room for your app at this moment.' }
  ],
  quiz: [
    { q: 'What does Modifier.weight(1f) do in a Row?', options: ['Takes a share of the space the others leave', 'Makes the text bold', 'Moves the element to the front'], answer: 0, explain: 'The others are measured first.' },
    { q: 'Who decides where a child stands?', options: ['Its parent', 'The child', 'The screen'], answer: 0, explain: 'The child only chooses its size.' },
    { q: 'How often does Compose measure a child in one pass?', options: ['Once', 'Twice', 'Until it fits'], answer: 0, explain: 'That keeps deep layouts fast.' },
    { q: 'What is the maximum height inside a verticalScroll column?', options: ['Infinite', 'The height of the screen', 'Zero'], answer: 0, explain: 'That is why fillMaxHeight has no effect there.' },
    { q: 'When is a window "medium" wide?', options: ['From 600 to 839 dp', 'From 300 to 599 dp', 'From 1,200 dp'], answer: 0, explain: 'Typical for an unfolded phone.' }
  ],
  project: { id: 'cj-layout-project', title: 'One page, three widths', kind: 'decision',
    instructions: '<p>Plan the product page of the bakery for 360, 700 and 1,100 dp: photo, name, price, ingredients (tags), nutrition table, "Add to basket". Say what stands where at each width, which containers you use, and what stays the same.</p>',
    prompts: [{ label: '360 dp', rows: 3 }, { label: '700 dp', rows: 3 }, { label: '1,100 dp', rows: 3 }, { label: 'What stays the same', rows: 2 }],
    checklist: ['The narrow layout scrolls.', 'Weight on texts next to fixed parts.', 'FlexBox for tags, Grid for the table.', 'Text does not get wider than about 600 dp.', 'The parts exist once and are only arranged differently.'],
    model: '<p>360: a scrolling Column with photo, name and price in a Row (name with weight), tags in a FlexBox, table in a Grid; the button stays at the bottom of the Scaffold. 700: a Row, photo left and everything else right, each with weight 1. 1,100: the same Row, but the photo at most 480 dp, texts at most 560 dp, and similar products in a third column. The functions Photo, Title, Tags, Nutrition and AddButton are the same everywhere.</p>',
    hint: 'What becomes possible with more width, not only larger?' }
});
