window.LESSONS.push({
  id: 'an-devices',
  title: 'Tablets, foldables, watch, TV, car and glasses',
  summary: 'One app, many devices. Sort by the width of the window instead of the kind of device, show list and details side by side, react to the fold, and learn what is different on a watch, a TV, in a car and on glasses.',
  sections: [
    { heading: 'The problem', html: fm`
You open your app on a tablet. The list of breads stretches from one edge to the other: on the left a name, on the right a price, and 30 centimetres of nothing between them. On an unfolded phone, the "Order" button lies exactly in the fold.

In the past you could lock an app to portrait and forget about it. With Android 17 that is over: on large screens, Android ignores such locks for apps that target it. The window can have any size, and your app has to deal with it.` },
    { heading: 'How it works', html: fm`
**Do not ask "Is this a tablet?". Ask "How wide is my window?"** Two apps next to each other on a tablet each have a window as wide as a phone. Android sorts the widths into classes:

- **Compact:** below 600 dp. A phone in your hand.
- **Medium:** from 600 dp. A foldable, a small tablet.
- **Expanded:** from 840 dp. A tablet, a laptop. Above that there are Large (1,200) and Extra-large (1,600).

~~~
val window = currentWindowAdaptiveInfoV2().windowSizeClass
val roomForTwo = window.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_EXPANDED_LOWER_BOUND)
~~~

**Three layouts cover most apps:**

- **List and details:** the list on the left, the chosen bread on the right. On a phone it is two pages.
- **Main and side:** the text in the middle, help next to it.
- **A grid** with more columns when there is more room.

**The navigation moves too.** On a phone it is a bar at the bottom, on a wide window a rail at the left, because thumbs are there. ‹NavigationSuiteScaffold› does that by itself.

In [[#an-layout|lesson 23.7]] you have already built one page for three devices. In the 3D lab one order travels to six kinds of devices.` },
    { heading: 'Under the hood', html: fm`
**List and details with Navigation 3.** The back stack stays the same as on the phone: ‹[Menu, Product(7)]›. A **scene strategy** decides how many entries are shown at the same time. If there is room, it shows two of them next to each other:

~~~
val twoPanes = rememberListDetailSceneStrategy<NavKey>()

NavDisplay(
    backStack = backStack,
    onBack = { backStack.removeLastOrNull() },
    sceneStrategies = listOf(twoPanes),
    entryProvider = entryProvider {
        entry<MenuKey>(metadata = ListDetailSceneStrategy.listPane(
            detailPlaceholder = { Text("Choose a bread") }
        )) { MenuScreen(onOpen = { backStack.add(ProductKey(it)) }) }

        entry<ProductKey>(metadata = ListDetailSceneStrategy.detailPane()) { key -> ProductScreen(key.id) }
    }
)
~~~

The list and detail strategy is still marked as experimental. The compiler asks you to write ‹@OptIn(ExperimentalMaterial3AdaptiveApi::class)› above your function, which means: I know this can still change.

If you unfold the phone while the rye loaf is open, the list appears next to it. If you fold it, the rye loaf stays. Nothing is lost, because only the display has changed.

**The fold itself** is a line through your window. Android tells you where it is, and whether the device is half open, like a small laptop. Then put the picture on top and the buttons below, and nothing into the middle.

**With a mouse and a keyboard** (tablet with a cover, ChromeOS, a phone on a monitor) people expect a pointer that reacts, a right click, and the Tab key. Material components bring most of it with them. Your own ‹clickable› areas are also reachable. ‹pointerInput› alone is not.

**Other devices, other rules:**

<table><tr><th>Device</th><th>How is it used?</th><th>What you build it with</th></tr><tr><td>Watch (Wear OS)</td><td>two seconds, one finger</td><td>Compose for Wear OS, own components; tiles for a quick look</td></tr><tr><td>TV</td><td>from three metres, with a remote control</td><td>Compose with TV components; everything needs focus</td></tr><tr><td>Car (Android Auto)</td><td>while driving, almost without looking</td><td>templates of the Car App Library; you fill in texts, the car draws</td></tr><tr><td>Glasses and headsets (Android XR)</td><td>voice, eyes, hands</td><td>Jetpack XR, Compose Glimmer for glasses with a display; still a preview</td></tr></table>` },
    { heading: 'Worked example', html: fm`
The bakery with a navigation that moves, and a grid that uses its room:

~~~
@Composable
fun BakeryApp() {
    var place by rememberSaveable { mutableStateOf(Place.Menu) }

    NavigationSuiteScaffold(
        navigationSuiteItems = {
            Place.entries.forEach {
                item(
                    selected = it == place,
                    onClick = { place = it },
                    icon = { Icon(it.icon, contentDescription = null) },
                    label = { Text(stringResource(it.title)) }
                )
            }
        }
    ) {
        when (place) {
            Place.Menu -> LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = 180.dp),       // as many as fit
                contentPadding = PaddingValues(16.dp)
            ) { items(breads, key = { it.id }) { BreadCard(it) } }
            Place.Orders -> OrdersScreen()
        }
    }
}
~~~

- Nowhere does it say "tablet". ‹Adaptive(180.dp)› gives two columns on a phone and six on a large tablet.
- ‹place› is saveable, so folding and rotating do not change where you are.

**What do phone and watch share?** Everything without a screen: the repository, the rules, the database. That lives in modules of its own ([[#an-structure|lesson 23.16]]), and each device gets its own face:

~~~
:core:data   :core:pricing          // for all
:app         :wear        :tv       // one face each
~~~` },
    { heading: 'In real tools', html: fm`
- **The resizable emulator** in Android Studio changes between phone, foldable and tablet while the app is running.
- **‹@PreviewScreenSizes›** shows a composable in all widths next to each other.
- **Emulators** for Wear OS, TV and cars are in the Device Manager under "Create device".
- **Compose UI Check** in the preview finds text that is too wide, and buttons that are stretched over the whole tablet.
- **Google Play** lists apps higher on tablets if they follow the quality rules for large screens. For watch, TV and car, each app is checked before it appears.` },
    { heading: 'Common mistakes', html: fm`
- **‹Build.MODEL› or "is tablet"** in the code. In a split window, both are wrong.
- **Stretching everything:** a button that is 1,200 dp wide, lines with 200 letters.
- **Two back stacks,** one for the phone and one for the tablet. When you fold, the open bread disappears.
- **The phone app on the watch,** just smaller. Nobody types an address there.
- **On TV: ‹clickable› without a visible focus.** People do not know where they are.` },
    { heading: 'Best practices', html: fm`
- Phone first, but look at each page at 360, 700 and 1,200 dp.
- Limit the width of texts to about 600 dp.
- One state, several ways to show it.
- Take on a new kind of device only if it has a job there: the watch for "ready", the TV for the kitchen.` }
  ],
  recap: [
    'The width of the window decides, not the kind of device.',
    'Compact, medium, expanded: 600 and 840 dp are the borders.',
    'List and details: one back stack, one or two panes.',
    'NavigationSuiteScaffold and Adaptive columns do a lot by themselves.',
    'Share data and rules, and give each device its own face.'
  ],
  exercises: [
    { id: 'cj-panes', title: 'One pane or two?',
      instructions: '<p>Write <code>visible(backStack, width)</code>, a model of the list and details scene. <code>backStack</code> is a list of texts such as <code>[\'menu\', \'product/7\']</code>; <code>menu</code> is the list, everything that starts with <code>product/</code> is a detail.</p><ul><li>Below 840 dp: only the last entry.</li><li>From 840 dp on, if the last entry is a product and there is a <code>menu</code> anywhere before it: <code>[\'menu\', last]</code>.</li><li>From 840 dp on, if the last entry is <code>menu</code>: <code>[\'menu\', \'placeholder\']</code>.</li><li>Everything else, such as <code>basket</code>: only the last entry.</li></ul>',
      starter: `function visible(backStack, width) {
  return [backStack[backStack.length - 1]];
}`,
      solution: `function visible(backStack, width) {
  const last = backStack[backStack.length - 1];
  if (width >= 840) {
    if (last === 'menu') return ['menu', 'placeholder'];
    if (last.startsWith('product/') && backStack.includes('menu')) return ['menu', last];
  }
  return [last];
}`,
      tests: `
        test('phone', () => assertEqual(visible(['menu', 'product/7'], 412), ['product/7']));
        test('tablet: side by side', () => assertEqual(visible(['menu', 'product/7'], 1280), ['menu', 'product/7']));
        test('nothing chosen yet', () => assertEqual(visible(['menu'], 1280), ['menu', 'placeholder']));
        test('the basket fills the window', () => assertEqual(visible(['menu', 'basket'], 1280), ['basket']));
        test('from product to product', () => assertEqual(visible(['menu', 'product/7', 'product/9'], 900), ['menu', 'product/9']));
        test('a product from a link', () => assertEqual(visible(['product/7'], 1280), ['product/7']));
        test('exactly at the border', () => { assertEqual(visible(['menu'], 839), ['menu']); assertEqual(visible(['menu'], 840).length, 2); });
      `,
      hint: 'The list itself never changes. You only decide what is shown of it.' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-device', title: 'Which device for this job?',
      instructions: '<p>Where does each idea fit best?</p>',
      buckets: ['Watch', 'TV', 'Car', 'Tablet'],
      items: [
        { text: '"Your cake is ready", while your hands are full', bucket: 'Watch', why: 'One look is enough.' },
        { text: 'The list of orders on the wall of the bakery', bucket: 'TV', why: 'Large, from a distance.' },
        { text: 'The way to the shop, with voice', bucket: 'Car', why: 'Nobody may read there.' },
        { text: 'Orders on the left, details and notes on the right', bucket: 'Tablet', why: 'Room for two panes.' },
        { text: 'A tap on the wrist: "Dough is ready to knead"', bucket: 'Watch', why: 'The phone lies far away from the flour.' },
        { text: 'Plan the shifts of the week with a keyboard', bucket: 'Tablet', why: 'A lot of room, and typing.' }
      ], hint: 'How far away is the screen, and are the hands free?' },
    { kind: 'scenario', type: 'choice', id: 'cj-split', title: 'Half a tablet',
      instructions: '<p>On a tablet, a customer opens your app next to the calendar. Your code says <code>if (isTablet) TwoPanes() else OnePane()</code>, and now both panes are 200 dp wide. What do you change?</p>',
      options: [
        { text: 'Decide by the width of the window: two panes from 840 dp on', why: 'Half a tablet is as narrow as a phone, and should look like one.' },
        { text: 'Forbid split screen', why: 'On large screens Android ignores this wish.' },
        { text: 'Make the text smaller', why: 'Then nobody can read it, and the panes are still too narrow.' },
        { text: 'Add an exception for this tablet', why: 'There are hundreds of others, and foldables too.' }
      ], answer: 0, hint: 'What has changed: the device or the window?' }
  ],
  quiz: [
    { q: 'What decides about the layout?', options: ['The width of the window', 'The name of the device', 'The version of Android'], answer: 0, explain: 'A window can be narrow on a large device.' },
    { q: 'From which width on is there room for two panes?', options: ['840 dp', '400 dp', '2,000 dp'], answer: 0, explain: 'Expanded starts there.' },
    { q: 'What changes in Android 17 for large screens?', options: ['Locking the orientation or the size is ignored', 'Tablets are no longer supported', 'All apps get two panes'], answer: 0, explain: 'For apps that target it.' },
    { q: 'What does everything on a TV need?', options: ['A visible focus', 'Touch', 'A camera'], answer: 0, explain: 'The remote control moves the focus.' },
    { q: 'What do phone app and watch app share?', options: ['Data and rules', 'All screens', 'Nothing'], answer: 0, explain: 'Each device gets its own face.' }
  ],
  project: { id: 'an-devices-project', title: 'The bakery in three widths', kind: 'decision',
    instructions: '<p>Plan the pages Menu, Product and Basket for 400, 700 and 1,200 dp. Say what stands where, and what happens when somebody unfolds the phone while a product is open. Then choose one other device that would really help this bakery, and say why.</p>',
    prompts: [{ label: '400 dp', rows: 2 }, { label: '700 dp', rows: 2 }, { label: '1,200 dp', rows: 3 }, { label: 'While unfolding', rows: 2 }, { label: 'The other device and its one job', rows: 3 }],
    checklist: ['The navigation moves with the width.', 'At 1,200 dp something stands side by side.', 'Texts and buttons have a largest width.', 'Unfolding does not lose the open product.', 'The other device has exactly one clear job.'],
    model: '<p>400: a grid with two columns, bar at the bottom, product and basket as pages. 700: a grid with three columns, rail on the left, product still as a page with the photo next to the text. 1,200: list on the left, product on the right, and the basket as a narrow third column, because there is room. Texts are at most 600 dp wide, buttons at most 320. While unfolding, the back stack stays [Menu, Product(7)]. The list simply appears on the left. Other device: a TV in the kitchen, which shows the open orders in large letters, sorted by time, and turns a tile orange when it is late. A watch would be nice, but the bakers have dough on their hands and look up anyway.</p>',
    hint: 'For each width ask: what could stand next to it, so that people tap less?' }
});
