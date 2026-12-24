// 23.6 to 23.9 · take a screen apart, boxes inside boxes, one page on three sizes, who is redrawn, the counter, the lazy shelf
(function () {
  var C = FW3D.C;
  FWMAP.apart({ lesson: 'composebasics', after: 'How it works', name: 'an-take-apart', title: 'Take a screen apart', what: 'composable',
    parts: {
      screen: ['Column', 'The whole screen: three parts, one below the other, with 16 dp between them.', 'Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {'],
      photo: ['Box', 'Two layers: first the photo, then the badge on top. align puts the badge into a corner.', '    Box {'],
      img: ['Image', 'The photo. Crop fills the area and cuts off what is too much.', '        Image(painterResource(R.drawable.croissant), "Croissant", contentScale = ContentScale.Crop)'],
      badge: ['Text', 'First the colour with its round shape, inside it the padding. The other way round, the shape would stick to the letters.', '        Text("New", Modifier.align(Alignment.TopStart).background(gold, CircleShape).padding(6.dp))'],
      info: ['Row', 'Two things next to each other: the texts on the left, the price on the right.', '    Row(verticalAlignment = Alignment.CenterVertically) {'],
      names: ['Column', 'The name above the subtitle. weight(1f) gives it all the width that the price leaves.', '        Column(Modifier.weight(1f)) {'],
      name: ['Text', 'A text style from the theme. It grows with the settings.', '            Text("Croissant", style = MaterialTheme.typography.titleLarge)'],
      sub: ['Text', 'onSurfaceVariant is the quieter text colour, in light and in dark mode.', '            Text("Butter, 24 hours", color = MaterialTheme.colorScheme.onSurfaceVariant)'],
      spacer: ['Spacer', 'You cannot see it. It keeps at least 8 dp free between a long name and the price.', '        Spacer(Modifier.width(8.dp))'],
      price: ['Text', 'The price, formatted by a function of ours.', '        Text(2.40.asPounds())'],
      button: ['Button', 'The modifier makes the button itself wide. In SwiftUI you would have to stretch the label.', '    Button(onClick = onAdd, Modifier.fillMaxWidth()) { Text("Add to basket") }']
    },
    close: { badge: '    }', sub: '        }', price: '    }', button: '}' },
    screen: '<div class="sw-ap" data-p="screen"><div data-p="photo" class="sw-ap-photo"><span data-p="img">🥐</span><b data-p="badge">New</b></div><div data-p="info" class="sw-ap-info"><div data-p="names" style="flex:2"><b data-p="name">Croissant</b><small data-p="sub">Butter, 24 hours</small></div><i data-p="spacer"></i><span data-p="price">£2.40</span></div><div data-p="button" class="sw-ap-btn" style="border-radius:24px">Add to basket</div></div>' });

  /* ------------------------------------------------ 23.7 constraints */
  FW3D.labs.push({
    id: 'an-boxes-3d', lesson: 'an-layout', after: 'How it works', kicker: '3D lab · boxes inside boxes', title: 'How wide may I be?',
    brief: 'A row with a bread name and a price. Follow the question "how wide may you be?" down and the answers back up. Then see what happens without a weight, and why a list inside a scrolling column crashes.',
    stats: ['Element', 'Now at', 'Width'],
    stations: [
      { id: 'screen', name: 'WINDOW', sub: '360 dp wide', color: C.lake, model: 'phone', x: -12, z: 0 },
      { id: 'pad', name: 'PADDING', sub: '16 dp each side', color: C.oak, model: 'crate', x: -6, z: -3 },
      { id: 'row', name: 'ROW', sub: 'shares the width', color: C.walnut, model: 'shelf', x: 0, z: 0 },
      { id: 'price', name: 'PRICE', sub: 'no weight', color: C.mustard, model: 'box', x: 6, z: -5 },
      { id: 'name', name: 'NAME', sub: 'the long one', color: C.persimmon, model: 'sign', x: 7, z: 2 },
      { id: 'scroll', name: 'SCROLL AREA', sub: 'endless height', color: C.plum, model: 'tower', x: -4, z: 6 },
      { id: 'lazy', name: 'LAZY LIST', sub: 'wants the height', color: C.teal, model: 'stack', x: 4, z: 7 }
    ],
    tracks: [['screen', 'pad'], ['pad', 'row'], ['row', 'price'], ['row', 'name'], ['screen', 'scroll'], ['scroll', 'lazy']],
    code: [{ f: 'BreadRow.kt' }, { id: 'a', t: 'Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {' }, { id: 'b', t: '    Text(name, Modifier.weight(1f))' }, { id: 'c', t: '    Text(name)' }, { id: 'd', t: '    Text(price)' }, { id: 'e', t: '}' }, { id: 'f', t: 'Column(Modifier.verticalScroll(state)) { LazyColumn { … } }' }],
    scenarios: [
      { key: 'ok', label: 'Name with weight', tone: 'ok', item: 'Row', steps: [
        { at: 'screen', pk: 'req', tag: '0 to 360', result: '360', title: 'The window offers 360 dp', text: 'That is the widest anything can be.' },
        { at: 'pad', pk: 'req', tag: '0 to 328', result: '328', title: 'Padding takes its part', text: '16 dp on the left and 16 on the right. 328 are left for the inside.', lines: ['a'] },
        { at: 'row', pk: 'req', tag: '328', result: '328', title: 'The row asks those without weight first', text: 'They get what they need.', lines: ['a'] },
        { at: 'price', pk: 'res', tag: 'I need 48', result: '48', title: 'The price takes 48', text: 'It is as wide as its digits.', lines: ['d'] },
        { at: 'name', pk: 'res', tag: 'exactly 280', result: '280', title: 'The name gets the rest', text: '328 minus 48 is 280. The long name breaks into two lines.', lines: ['b'] },
        { at: 'row', pk: 'res', tag: 'place', result: '328', title: 'The row puts them in place', text: 'Name at 0, price at 280. Everybody was measured once.', lines: ['e'] } ] },
      { key: 'squeeze', label: 'Without weight', tone: 'warn', item: 'Row', bad: ['c'], steps: [
        { at: 'row', pk: 'req', tag: '328', result: '328', title: 'The same row', text: 'But now nobody has a weight, so it goes from left to right.', lines: ['a'] },
        { at: 'name', pk: 'res', tag: 'I need 310', result: '310', title: 'The name comes first', text: 'It takes 310, because it is allowed to.', lines: ['c'] },
        { at: 'price', pk: 'warn', tag: '18 left', result: '18', title: 'The price gets the crumbs', text: '18 dp. The digits stand below each other.', lines: ['d'], pop: { kind: 'warn', t: 'The price is squeezed', p: 'Give the long text Modifier.weight(1f). Then the price is measured first.', fix: 'ok' } } ] },
      { key: 'endless', label: 'A list in a scroll area', tone: 'bad', item: 'List', bad: ['f'], steps: [
        { at: 'screen', pk: 'req', tag: 'up to 800 high', result: '800', title: 'This time it is about height', text: 'The window offers up to 800 dp.', lines: ['f'] },
        { at: 'scroll', pk: 'req', tag: 'up to ∞', result: '∞', title: 'The scroll area removes the limit', text: 'Its content may be as high as it likes. That is the point of scrolling.', lines: ['f'] },
        { at: 'lazy', pk: 'stuck', tag: '∞ rows?', result: 'crash', title: 'The lazy list cannot choose', text: 'It builds as many rows as fit into its height. Into an endless height fit all of them.', lines: ['f'], pop: { kind: 'red', t: 'Flow broken: infinity maximum height', p: 'Use one LazyColumn for the whole page, and put the other content into item { }.', fix: 'ok' } } ] }
    ]
  });

  var ROWY = 'if (wide) Row { Photo(Modifier.weight(1f)); Details(Modifier.weight(1f)) } else Column { Photo(); Details() }';
  FWIDE.labs.push({
    id: 'studio-sizes', lesson: 'an-layout', after: 'Under the hood', title: 'One page, three devices', kicker: 'Simulated Android Studio · window sizes',
    brief: 'The shop page was made on a phone. Choose the <b>foldable</b> and the <b>tablet</b> in the device list and look. Then use the width of the window, and keep the text readable. Do not forget to look at the phone again.',
    ide: 'studio', project: 'Bakery', forms: ['phone', 'foldable', 'tablet'],
    files: [
      { name: 'ShopPage.kt', code: [
        '@Composable',
        'fun ShopPage(shop: Shop) {',
        '    val wide = {{test}}',
        '',
        '    {{layout}}',
        '}',
        '',
        '@Composable',
        'fun Details(modifier: Modifier = Modifier) {',
        '    Column(modifier{{max}}) {',
        '        Text(shop.name, style = MaterialTheme.typography.headlineMedium)',
        '        Text(shop.story)',
        '        Button(onClick = onDirections) { Text("Directions") }',
        '    }',
        '}'].join('\n') },
      { name: 'Shop.kt' }, { name: 'build.gradle.kts' }
    ],
    slots: {
      test: { options: ['false', 'isTabletModel(Build.MODEL)', 'windowSizeClass.isWidthAtLeastBreakpoint(600)'], value: 'false' },
      layout: { options: ['Column { Photo(); Details() }', ROWY, 'Row { Photo(); Details() }'], value: 'Column { Photo(); Details() }' },
      max: { options: ['', '.widthIn(max = 520.dp)', '.width(520.dp)'], value: '' }
    },
    init: function () { return { seen: {} }; },
    build: function () { return []; },
    onEnv: function (s) { note(s); }, onChange: function (s) { s.seen = {}; note(s); },
    screen: function (s) {
      var form = s.form, narrow = form === 'phone' && !s.land, wide = s.v.test === 'false' ? false : s.v.test.indexOf('Tablet') > 0 ? form === 'tablet' : !narrow;
      var row = s.v.layout === ROWY ? wide : s.v.layout.indexOf('Row') === 0, big = form === 'phone' ? 1 : 1.7;
      var max = s.v.max === '' ? 'none' : form === 'phone' && !s.land ? (s.v.max.indexOf('widthIn') > 0 ? 'none' : '330px') : form === 'foldable' ? '330px' : '270px';
      var photo = '<div style="background:linear-gradient(135deg,#d9a56b,#b9713f);display:grid;place-items:center;font-size:' + 34 * big + 'px;border-radius:14px;' + (row ? 'flex:1;align-self:stretch;min-height:150px;min-width:0' : 'height:' + (form === 'phone' ? 130 : 210) + 'px') + '">🏡</div>';
      var text = '<div style="' + (row ? 'flex:1;min-width:0;' : '') + 'max-width:' + max + (s.v.max === '.width(520.dp)' && narrow ? ';width:330px;flex:none' : '') + '"><div style="font-size:' + 17 * big + 'px;font-weight:600">Old Mill Bakery</div><div style="font-size:' + 10.5 * big + 'px;margin:6px 0 10px">We bake with grain from three farms, and we have used the same oven since 1921. The bread rests for 24 hours.</div><button type="button" class="ph-btn" style="width:auto;padding:7px 16px;font-size:' + 10 * big + 'px">Directions</button></div>';
      return '<div class="ph-status"></div><div class="ph-body" style="padding:8px 14px"><div style="display:flex;gap:16px;flex-direction:' + (row ? 'row' : 'column') + '">' + photo + text + '</div></div>';
    },
    missions: [
      { text: 'Look at the page on the tablet', done: function (s) { return !!s.sawTablet; } },
      { text: 'Photo and text side by side when the window is wide', done: function (s) { return s.v.layout === ROWY && s.v.test.indexOf('600') > 0; } },
      { text: 'Limit the width of the text', done: function (s) { return s.v.max.indexOf('widthIn') > 0; } },
      { text: 'Check the finished page on all three devices', done: function (s) { return good(s) && s.seen.phone && s.seen.foldable && s.seen.tablet; } }
    ],
    solution: [{ env: { form: 'tablet' } }, { set: { layout: ROWY, test: 'windowSizeClass.isWidthAtLeastBreakpoint(600)' } }, { set: { max: '.widthIn(max = 520.dp)' } }, { env: { form: 'foldable' } }, { env: { form: 'phone' } }, { env: { form: 'tablet' } }]
  });
  function good(s) { return s.v.layout === ROWY && s.v.test.indexOf('600') > 0 && s.v.max.indexOf('widthIn') > 0; }
  function note(s) { if (s.form === 'tablet') s.sawTablet = true; if (good(s)) s.seen[s.form] = 1; }

  /* ------------------------------------------------ 23.8 who is redrawn */
  FW3D.labs.push({
    id: 'an-redraw-3d', lesson: 'composestate', after: 'Under the hood', kicker: '3D lab · state and its readers', title: 'Who is redrawn?',
    brief: 'One tap on plus. Watch how the state object finds its readers, and who is left in peace. Then try a plain variable, and a list that changes in secret.',
    stats: ['Value', 'Now at', 'On the screen'],
    stations: [
      { id: 'tap', name: 'PLUS BUTTON', sub: 'onClick', color: C.persimmon, model: 'press', x: -12, z: 0 },
      { id: 'state', name: 'STATE OBJECT', sub: 'mutableIntStateOf', color: C.teal, model: 'lamp', x: -5, z: 0 },
      { id: 'plain', name: 'PLAIN VALUE', sub: 'var or mutable list', color: C.rose, model: 'box', x: -5, z: 6 },
      { id: 'book', name: 'READERS LIST', sub: 'who has read it?', color: C.walnut, model: 'book', x: 1, z: -3 },
      { id: 'text', name: 'Text("$quantity")', sub: 'a reader', color: C.mustard, model: 'sign', x: 7, z: -6 },
      { id: 'button', name: 'Button "Add …"', sub: 'a reader', color: C.moss, model: 'crate', x: 9, z: 0 },
      { id: 'photo', name: 'PHOTO', sub: 'did not read it', color: C.lake, model: 'monitor', x: 7, z: 6 }
    ],
    tracks: [['tap', 'state'], ['state', 'book'], ['book', 'text'], ['book', 'button'], ['book', 'photo'], ['tap', 'plain'], ['plain', 'photo']],
    code: [{ f: 'ProductPage.kt' }, { id: 'a', t: 'var quantity by remember { mutableIntStateOf(1) }' }, { id: 'b', t: 'var quantity = 1' }, { id: 'c', t: 'val items by remember { mutableStateOf(mutableListOf<Bread>()) }' }, { id: 'd', t: 'ProductPhoto(product)' }, { id: 'e', t: 'Text("$quantity")' }, { id: 'f', t: 'IconButton(onClick = { quantity++ }) { … }' }, { id: 'g', t: 'Button(onClick = onAdd) { Text("Add $quantity to basket") }' }],
    scenarios: [
      { key: 'ok', label: 'A state object', tone: 'ok', item: 'quantity', steps: [
        { at: 'text', pk: 'res', tag: 'reads', result: '1', title: 'At the first run, the text reads the value', text: 'The state object writes down who has read it.', lines: ['a', 'e'] },
        { at: 'button', pk: 'res', tag: 'reads', result: '1', title: 'The button label reads it too', text: 'The photo does not. So there are two names on the list.', lines: ['g'] },
        { at: 'tap', pk: 'req', tag: 'quantity++', result: '1', title: 'Somebody taps plus', text: 'onClick changes the value. It draws nothing itself.', lines: ['f'] },
        { at: 'state', pk: 'req', tag: '1 to 2', result: '1', title: 'The state object speaks up', text: '"I am 2 now."', lines: ['a'] },
        { at: 'book', pk: 'req', tag: '2 readers', result: '1', title: 'Compose looks at the list', text: 'Only the readers are called again in the next frame.' },
        { at: 'text', pk: 'res', tag: '2', result: '2', title: 'The text runs again', text: 'It shows 2.', lines: ['e'] },
        { at: 'button', pk: 'res', tag: '2', result: '2', title: 'So does the label', text: '"Add 2 to basket".', lines: ['g'] },
        { at: 'photo', pk: 'res', tag: 'skipped', result: '2', title: 'The photo is left in peace', text: 'Its arguments are the same, so it is skipped.', lines: ['d'] } ] },
      { key: 'plain', label: 'A plain variable', tone: 'bad', item: 'quantity', bad: ['b'], steps: [
        { at: 'tap', pk: 'req', tag: 'quantity++', result: '1', title: 'The same tap', text: 'But quantity is an ordinary variable.', lines: ['b', 'f'] },
        { at: 'plain', pk: 'warn', tag: '1 to 2', result: '1', title: 'The value changes in silence', text: 'It really is 2. Nobody was told.', lines: ['b'] },
        { at: 'text', pk: 'stuck', tag: 'still 1', result: '1', title: 'The screen says 1', text: 'And if something else redraws the page, the function starts with 1 again.', lines: ['e'], pop: { kind: 'red', t: 'Flow broken: nobody was told', p: 'Use remember { mutableIntStateOf(1) }: an object that speaks up, kept between the runs.', fix: 'ok' } } ] },
      { key: 'secret', label: 'A list that changes in secret', tone: 'warn', item: 'items', bad: ['c'], steps: [
        { at: 'tap', pk: 'req', tag: 'items.add(…)', result: '0', title: 'A bread is added', text: 'The list stands in a state object. So this should work?', lines: ['c'] },
        { at: 'state', pk: 'warn', tag: 'same list', result: '0', title: 'The box still holds the same list', text: 'The contents have changed, but not the box.', lines: ['c'] },
        { at: 'book', pk: 'warn', tag: 'silence', result: '0', title: 'Nobody is called', text: 'Compose has not noticed anything.', pop: { kind: 'warn', t: 'Changed in secret', p: 'Set a new list: items = items + bread. Or use mutableStateListOf(), which speaks up itself.', fix: 'ok' } } ] }
    ]
  });

  var KEEP = { plain: 'var quantity = 1', rem: 'var quantity by remember { mutableIntStateOf(1) }', save: 'var quantity by rememberSaveable { mutableIntStateOf(1) }', val: 'val quantity by rememberSaveable { mutableIntStateOf(1) }' };
  FWIDE.labs.push({
    id: 'studio-state', lesson: 'composestate', after: 'Worked example', kicker: 'Simulated Android Studio · state and rotation', title: 'A counter that survives rotation',
    brief: 'Run the picker and tap +. Then <b>rotate</b> the phone with the button under it. Find both classic bugs, and choose the line that survives. A look into the <b>Layout Inspector</b> on the left edge shows who runs again.',
    ide: 'studio', project: 'Bakery', rotates: true,
    files: [
      { name: 'QuantityPicker.kt', code: [
        '@Composable',
        'fun QuantityPicker() {',
        '    {{store}}',
        '',
        '    Column(horizontalAlignment = Alignment.CenterHorizontally) {',
        '        Text("Croissant", style = MaterialTheme.typography.headlineSmall)',
        '        Row(verticalAlignment = Alignment.CenterVertically) {',
        '            IconButton(onClick = { quantity-- }, enabled = quantity > 1) { Icon(Icons.Default.Remove, "Less") }',
        '            Text("$quantity")',
        '            IconButton(onClick = { quantity++ }) { Icon(Icons.Default.Add, "More") }',
        '        }',
        '        Button(onClick = onAdd) { Text("Add $quantity to basket") }',
        '    }',
        '}'].join('\n') },
      { name: 'MainActivity.kt' }
    ],
    slots: { store: { options: [KEEP.plain, KEEP.rem, KEEP.save, KEEP.val], value: KEEP.plain } },
    init: function () { return { q: 1, real: 1, dead: false, lost: false, kept: false, turns: 0, redraws: 0 }; },
    build: function (s) { return s.v.store === KEEP.val ? [{ line: 8, msg: '\'val\' cannot be reassigned.' }, { line: 10, msg: '\'val\' cannot be reassigned.' }] : []; },
    onChange: function (s) { s.q = s.real = 1; s.redraws = 0; }, onRun: function (s) { s.q = s.real = 1; s.redraws = 0; s.turns = 0; },
    onEnv: function (s, what) {
      if (what === 'big' || !s.running) return;
      s.turns++; s.redraws = 0;
      if (s.v.store === KEEP.save) { if (s.q > 1) s.kept = true; } else { if (s.v.store === KEEP.rem && s.q > 1) s.lost = true; s.q = s.real = 1; }
    },
    tap: function (s, a) {
      if (a !== 'plus' && a !== 'minus') return;
      var d = a === 'plus' ? 1 : -1;
      if (s.v.store === KEEP.plain) { s.real = Math.max(1, s.real + d); if (s.running) s.dead = true; } else { s.q = Math.max(1, s.q + d); s.redraws++; }
    },
    screen: function (s) {
      var pic = '<div class="ph-img" style="width:110px;height:' + (s.land ? 90 : 90) + 'px;font-size:36px">🥐</div>';
      var body = '<div style="font-size:18px;font-weight:600">Croissant</div><div class="ph-hstack"><button type="button" class="ph-btn alt" style="width:38px" data-tap="minus">−</button><b style="min-width:26px;text-align:center">' + s.q + '</b><button type="button" class="ph-btn alt" style="width:38px" data-tap="plus">+</button></div><button type="button" class="ph-btn" style="width:auto;padding:9px 16px" data-tap="add">Add ' + s.q + ' to basket</button>';
      return '<div class="ph-body" style="justify-content:center;align-items:center;gap:14px;flex-direction:' + (s.land ? 'row' : 'column') + '">' + pic + '<div style="display:grid;justify-items:center;gap:12px">' + body + '</div></div>';
    },
    log: function (s) {
      var out = ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity'];
      if (s.turns) out.push('D/MainActivity: onDestroy, then onCreate (the phone was rotated or its theme changed)');
      if (s.v.store === KEEP.plain && s.real > 1) out.push('W/QuantityPicker: quantity is ' + s.real + ', but nobody was told');
      return out;
    },
    tree: function (s) { return [{ d: 0, name: 'QuantityPicker', n: s.redraws, skip: 0 }, { d: 1, name: 'Column', n: s.redraws, skip: 0 }, { d: 2, name: 'Text "Croissant"', n: 0, skip: s.redraws }, { d: 2, name: 'Row', n: s.redraws, skip: 0 }, { d: 3, name: 'Text "' + s.q + '"', n: s.redraws, skip: 0 }, { d: 2, name: 'Button', n: s.redraws, skip: 0 }]; },
    missions: [
      { text: 'Run, tap +, and see that nothing happens', done: function (s) { return s.dead; } },
      { text: 'Get + to work, then rotate and lose the number', done: function (s) { return s.lost; } },
      { text: 'Count to 2 or more and keep it when you rotate', done: function (s) { return s.kept; } }
    ],
    solution: [{ run: true }, { tap: 'plus' }, { set: { store: KEEP.rem } }, { run: true }, { tap: 'plus' }, { rotate: true }, { set: { store: KEEP.save } }, { run: true }, { tap: 'plus' }, { rotate: true }]
  });

  /* ------------------------------------------------ 23.9 the lazy shelf */
  FW3D.labs.push({
    id: 'an-lazy-shelf-3d', lesson: 'an-lists', after: 'How it works', kicker: '3D lab · lazy rows', title: 'The lazy bakery shelf',
    brief: 'A list with 2,000 breads. See which rows are built while you scroll and which are taken apart. Then try a Column, and a list without keys.',
    stats: ['Row', 'Now at', 'Rows built'],
    stations: [
      { id: 'data', name: '2,000 BREADS', sub: 'your list', color: C.walnut, model: 'drum', x: -12, z: -2 },
      { id: 'plan', name: 'items(…)', sub: 'describes, builds nothing', color: C.plum, model: 'gate', x: -5, z: -2 },
      { id: 'lazy', name: 'LazyColumn', sub: 'builds what is near', color: C.teal, model: 'shelf', x: 2, z: -4 },
      { id: 'screen', name: 'SCREEN', sub: '8 rows visible', color: C.lake, model: 'phone', x: 10, z: -2 },
      { id: 'pool', name: 'REUSE BOX', sub: 'rows that left', color: C.moss, model: 'crate', x: 9, z: 6 },
      { id: 'keys', name: 'KEYS', sub: 'whose state is it?', color: C.mustard, model: 'lock', x: 1, z: 4 },
      { id: 'col', name: 'Column', sub: 'builds everything', color: C.persimmon, model: 'stack', x: -6, z: 6 }
    ],
    tracks: [['data', 'plan'], ['plan', 'lazy'], ['lazy', 'screen'], ['screen', 'pool'], ['pool', 'lazy'], ['lazy', 'keys'], ['data', 'col'], ['col', 'screen'], ['keys', 'screen']],
    code: [{ f: 'MenuList.kt' }, { id: 'a', t: 'LazyColumn {' }, { id: 'b', t: '    items(breads, key = { it.id }) { BreadRow(it) }' }, { id: 'c', t: '    items(breads) { BreadRow(it) }  // no key: the position' }, { id: 'd', t: '}' }, { id: 'e', t: 'Column(Modifier.verticalScroll(state)) { breads.forEach { BreadRow(it) } }' }],
    scenarios: [
      { key: 'ok', label: 'LazyColumn with keys', tone: 'ok', item: 'Rye loaf', steps: [
        { at: 'data', pk: 'req', tag: '2,000', result: '0', title: 'All breads are in memory', text: 'The data itself is small: names, prices, ids.' },
        { at: 'plan', pk: 'req', tag: 'a plan', result: '0', title: 'items describes the rows', text: 'It says how a row would look. Nothing is built yet.', lines: ['b'] },
        { at: 'lazy', pk: 'req', tag: 'near', result: '10', title: 'The list builds ten rows', text: 'Eight are visible, and two more wait at the edge.', lines: ['a'] },
        { at: 'screen', pk: 'res', tag: 'shown', result: '10', title: 'The page is there at once', text: 'It does not matter if there are 20 or 20,000 breads.' },
        { at: 'pool', pk: 'res', tag: 'leaves', result: '10', title: 'You scroll, a row leaves', text: 'Its parts go into a box. What was in its remember is gone.' },
        { at: 'lazy', pk: 'req', tag: 'reused', result: '10', title: 'The next row takes the parts', text: 'That is cheaper than building from zero. There are never more than about ten rows.' },
        { at: 'keys', pk: 'res', tag: 'id 7', result: '10', title: 'A bread is deleted', text: 'The keys say: only this one is gone. All others keep their state and glide into place.', lines: ['b'] } ] },
      { key: 'eager', label: 'Column: everything at once', tone: 'warn', item: 'Rye loaf', bad: ['e'], steps: [
        { at: 'data', pk: 'req', tag: '2,000', result: '0', title: 'The same data', text: 'But the container is a Column with a loop.', lines: ['e'] },
        { at: 'col', pk: 'warn', tag: '2,000 rows', result: '2,000', title: 'It builds all of them', text: 'A Column has to measure every child before it can place one.', lines: ['e'] },
        { at: 'screen', pk: 'warn', tag: 'late', result: '2,000', title: 'The page opens late', text: 'You see eight rows and have paid for 2,000.', pop: { kind: 'warn', t: 'The page freezes while it opens', p: 'Use a LazyColumn. It builds about ten.', fix: 'ok' } } ] },
      { key: 'nokey', label: 'Without keys', tone: 'bad', item: 'Rye loaf', bad: ['c'], steps: [
        { at: 'keys', pk: 'res', tag: 'position 1', result: '10', title: 'You unfold the rye loaf', text: 'It is in second place. Without a key, "open" belongs to position 1.', lines: ['c'] },
        { at: 'data', pk: 'req', tag: 'remove 0', result: '10', title: 'The first bread is sold out', text: 'It is removed. The rye loaf moves up to position 0.' },
        { at: 'screen', pk: 'stuck', tag: 'wrong row', result: '10', title: 'Now the baguette is unfolded', text: 'It has moved to position 1, and there the state was waiting.', pop: { kind: 'red', t: 'Flow broken: state on the wrong row', p: 'Give each row an identity: key = { it.id }.', fix: 'ok' } } ] }
    ]
  });
})();
