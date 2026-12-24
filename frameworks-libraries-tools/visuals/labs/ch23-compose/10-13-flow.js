// 23.10 to 23.13 · the order form, a back stack in your hand, from link to screen, restyle for everyone, three phases
(function () {
  var C = FW3D.C, esc = FWIDE.esc;

  var KB = 'keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)', LEFT = 'isError = wasLeft && !emailOk', ALL = 'isError = !emailOk', NEVER = 'isError = false';
  FWIDE.labs.push({
    id: 'studio-form', lesson: 'an-forms', after: 'How it works', title: 'A form that does not annoy', kicker: 'Simulated Android Studio · the order form',
    brief: 'Run the form and tap through it as a customer: <b>type one letter</b>, leave the field, press Order. Every tap shows what the form would do. Then choose better lines until all four missions are done.',
    ide: 'studio', project: 'Bakery',
    files: [
      { name: 'OrderForm.kt', code: [
        '@Composable',
        'fun OrderForm(onOrder: (String) -> Unit) {',
        '    val email = rememberTextFieldState()',
        '    val emailOk = isEmail(email.text)',
        '    Column(Modifier.verticalScroll(rememberScrollState()){{ime}}) {',
        '        OutlinedTextField(',
        '            state = email,',
        '            {{label}},',
        '            {{error}},',
        '            {{keyboard}}',
        '        )',
        '        Button(',
        '            onClick = { if (emailOk) onOrder(email.text.toString()) else showWhatIsMissing() },',
        '            {{enabled}}',
        '        ) { Text("Order") }',
        '    }',
        '}'].join('\n') },
      { name: 'strings.xml' }
    ],
    slots: {
      ime: { options: ['', '.imePadding()'], value: '' },
      label: { options: ['placeholder = { Text("Email") }', 'label = { Text("Email") }'], value: 'placeholder = { Text("Email") }' },
      error: { options: [ALL, LEFT, NEVER], value: ALL },
      keyboard: { options: ['// standard keyboard', KB], value: '// standard keyboard' },
      enabled: { options: ['enabled = emailOk', 'enabled = true'], value: 'enabled = emailOk' }
    },
    init: function () { return { at: 'start', text: '', left: false, pressed: false, bought: false, tried: false }; },
    onRun: function (s) { s.at = 'start'; s.text = ''; s.left = s.pressed = s.bought = false; },
    tap: function (s, a) {
      if (a === 'field') { s.at = 'typing'; } if (a === 'one') { s.at = 'typing'; s.text = 'a'; s.tried = true; } if (a === 'all') { s.at = 'typing'; s.text = 'ana@example.com'; }
      if (a === 'done') { s.at = 'left'; s.left = true; }
      if (a === 'order') { s.at = 'left'; if (s.text.length > 1) s.bought = true; else { s.pressed = true; s.left = true; } }
    },
    screen: function (s) {
      var ok = s.text.length > 1, typing = s.at === 'typing', label = s.v.label.indexOf('label') === 0, mail = s.v.keyboard === KB, err = !ok && (s.v.error === ALL || (s.v.error === LEFT && s.left)), active = s.v.enabled === 'enabled = true' || ok;
      if (s.bought) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;text-align:center"><div style="font-size:40px">✓</div><b>Thank you, Ana</b><div class="ph-muted">Your bread is ready at 8:00.</div></div>';
      var field = '<div class="ph-field" data-tap="field" style="cursor:pointer;border-color:' + (err ? '#b3392f' : typing ? '#17807a' : '#cdb894') + ';border-width:' + (typing ? 2 : 1) + 'px;background:none">' + (label ? '<div style="font-size:10px;color:' + (err ? '#b3392f' : '#17807a') + '">Email</div>' : '') + '<div style="color:#2b2219;min-height:17px">' + (s.text ? esc(s.text) : label ? '' : '<span style="color:#7a6a58">Email</span>') + (typing ? '<b style="color:#17807a">|</b>' : '') + '</div></div>' + (err ? '<div style="color:#b3392f;font-size:11px;margin-top:-4px">Enter an address like ana@example.com</div>' : '');
      var button = '<button type="button" class="ph-btn"' + (active ? ' data-tap="order"' : ' disabled style="background:#d9cbb4;color:#8f8069"') + '>Order</button>';
      var hidden = typing && !s.v.ime ? '<div class="ph-muted" style="text-align:center">(The button is under the keyboard)</div>' : button;
      var keys = !typing ? '' : '<div class="an-keys"><div>' + (mail ? 'q w e r t y u i o p' : 'Q W E R T Y U I O P') + '</div><div class="row"><button type="button" data-tap="one">type "a"</button><button type="button" data-tap="all">type the address</button></div><div class="row"><span>' + (mail ? '@' : ',') + '</span><span style="flex:1">' + (mail ? 'ana@example.com ↵ autofill' : 'space') + '</span><button type="button" data-tap="done">Done</button></div></div>';
      return '<div class="ph-status"></div><div class="ph-nav">Your order</div><div class="ph-body">' + '<div class="ph-text">1 rye loaf, £3.20</div>' + field + hidden + (s.pressed && !ok ? '<div class="ph-muted">The form scrolled to the field that is missing.</div>' : '') + '</div>' + keys;
    },
    missions: [
      { text: 'No red text after the first letter', done: function (s) { return s.v.error === LEFT && s.tried; } },
      { text: 'The name of the field stays visible', done: function (s) { return s.v.label.indexOf('label') === 0; } },
      { text: 'Email keyboard, and the button above it', done: function (s) { return s.v.keyboard === KB && s.v.ime !== ''; } },
      { text: 'The button can always be pressed. Order the bread', done: function (s) { return s.v.enabled === 'enabled = true' && s.bought; } }
    ],
    solution: [{ set: { error: LEFT, label: 'label = { Text("Email") }', keyboard: KB, ime: '.imePadding()', enabled: 'enabled = true' } }, { run: true }, { tap: 'field' }, { tap: 'one' }, { tap: 'all' }, { tap: 'done' }, { tap: 'order' }]
  });

  /* ------------------------------------------------ 23.11 the back stack in your hand */
  VIS.list.push({ lesson: 'an-navigation', after: 'How it works', kind: 'widget', name: 'an-back-stack', title: 'Lab: the back stack is a list' });
  VIS.widgets['an-back-stack'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w an-bs'; host.appendChild(w);
    var NAME = { MenuKey: 'Menu', 'ProductKey(7)': 'Rye loaf', BasketKey: 'Basket', ThanksKey: 'Thank you', OrdersKey: 'Orders', 'OrderKey(12)': 'Order 12' };
    var tabs, tab, said;
    function reset() { tabs = { menu: ['MenuKey'], orders: ['OrdersKey'] }; tab = 'menu'; said = 'Tap on the phone, or use the buttons below. The list beside the phone is the whole truth.'; }
    function st() { return tabs[tab]; }
    var DO = {
      product: function () { st().push('ProductKey(7)'); said = 'backStack.add(ProductKey(7))'; },
      twice: function () { st().push('ProductKey(7)', 'ProductKey(7)'); said = 'A quick double tap added two entries. dropUnlessResumed { } around the click lets only one through.'; },
      basket: function () { st().push('BasketKey'); said = 'backStack.add(BasketKey)'; },
      pay: function () { tabs.menu = ['MenuKey', 'ThanksKey']; said = 'The list was replaced: [MenuKey, ThanksKey]. There is no way back to the basket.'; },
      order: function () { st().push('OrderKey(12)'); said = 'backStack.add(OrderKey(12))'; },
      back: function () { if (st().length > 1) { st().pop(); said = 'backStack.removeLastOrNull()'; } else if (tab !== 'menu') { tab = 'menu'; said = 'First screen of this tab: back goes to the start tab.'; } else said = 'First screen of the start tab: back leaves the app.'; },
      menu: function () { tab = 'menu'; said = 'The other list is shown. Nothing was deleted.'; },
      orders: function () { tab = 'orders'; said = 'Orders has a list of its own. The menu waits as you left it.'; },
      link: function () { tab = 'orders'; tabs.orders = ['OrdersKey', 'OrderKey(12)']; said = 'example.com/order/12 became two keys, so back leads to the list of orders.'; },
      reset: function () { reset(); }
    };
    var ON = { MenuKey: [['product', 'Rye loaf'], ['basket', 'Basket']], 'ProductKey(7)': [['basket', 'To the basket']], BasketKey: [['pay', 'Pay £3.20']], ThanksKey: [], OrdersKey: [['order', 'Order 12, ready']], 'OrderKey(12)': [] };
    function draw() {
      var top = st()[st().length - 1];
      w.innerHTML = '<div class="an-bs-g"><div class="mk-phone an-bs-ph"><div class="an-bs-top">' + (st().length > 1 ? '<button type="button" data-d="back" aria-label="Back">←</button>' : '') + '<b>' + NAME[top] + '</b></div><div class="an-bs-in">' + (ON[top].map(function (o) { return '<button type="button" data-d="' + o[0] + '">' + o[1] + '</button>'; }).join('') || '<small>Swipe back, or choose a tab.</small>') + '</div><div class="an-bs-tabs"><button type="button" data-d="menu" class="' + (tab === 'menu' ? 'on' : '') + '">Menu</button><button type="button" data-d="orders" class="' + (tab === 'orders' ? 'on' : '') + '">Orders</button></div></div>' +
        '<div class="an-bs-l">' + ['menu', 'orders'].map(function (t) { return '<section class="' + (t === tab ? 'on' : '') + '"><h4>' + t + ' backStack</h4>' + tabs[t].slice().reverse().map(function (k, i) { return '<div class="' + (i === 0 ? 'top' : '') + '"><code>' + k + '</code>' + (i === 0 ? '<span>' + (t === tab ? 'visible' : 'waiting') + '</span>' : '') + '</div>'; }).join('') + '</section>'; }).join('') + '</div></div>' +
        '<div class="row"><button type="button" data-d="back">Swipe back</button><button type="button" data-d="twice">Double tap by mistake</button><button type="button" data-d="link">Link from an email</button><button type="button" data-d="reset">Start over</button></div><div class="sw-ap-say" aria-live="polite">' + said + '</div>';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; DO[b.getAttribute('data-d')](); draw(); });
    reset(); draw();
  };

  FWFLOW.labs.push({
    id: 'an-link-flow', lesson: 'an-navigation', after: 'Under the hood', kicker: 'Workflow · a deep link', title: 'From an email to the right order',
    brief: 'A customer taps "Your cake is ready" in an email. Follow the address until the order is on the screen. The last two steps show what goes wrong most often.',
    w: 960, h: 400,
    nodes: [
      { id: 'mail', x: 15, y: 60, w: 140, h: 66, label: 'Email', sub: 'Your cake is ready', color: '#d9622b', shape: 'pill' },
      { id: 'android', x: 205, y: 60, w: 130, h: 66, label: 'Android', sub: 'finds the app', color: '#5a3f2a' },
      { id: 'web', x: 205, y: 260, w: 130, h: 66, label: 'Website', sub: 'if no app', color: '#a8957a', shape: 'cloud' },
      { id: 'act', x: 385, y: 60, w: 140, h: 66, label: 'MainActivity', sub: 'intent.data', color: '#3f7fb3' },
      { id: 'keys', x: 575, y: 60, w: 140, h: 66, label: 'keysFor(link)', sub: 'checks it', color: '#17807a' },
      { id: 'stack', x: 575, y: 260, w: 140, h: 66, label: 'Back stack', sub: 'Orders, Order 12', color: '#7a4b78', shape: 'drum' },
      { id: 'nav', x: 790, y: 60, w: 155, h: 66, label: 'NavDisplay', sub: 'shows the last key', color: '#5f8a2e' },
      { id: 'screen', x: 790, y: 260, w: 155, h: 66, label: 'OrderScreen(12)', sub: 'loads the order', color: '#d99a12' }
    ],
    edges: [{ from: 'mail', to: 'android' }, { from: 'android', to: 'web', dashed: true }, { from: 'android', to: 'act' }, { from: 'act', to: 'keys' }, { from: 'keys', to: 'stack' }, { from: 'stack', to: 'nav' }, { from: 'nav', to: 'screen' }],
    steps: [
      { title: 'A tap in the email', text: 'It opens https://example.com/order/12. Nothing special so far: an ordinary web address.', on: ['mail'] },
      { title: 'Android looks for the app', text: 'The manifest of the bakery app says "I open example.com", and a file on the website confirms it. So the app opens, without a question.', on: ['mail', 'android'], go: [['mail', 'android']] },
      { title: 'No app? No problem', text: 'On a phone without the app, the browser shows the same order on the website.', on: ['android', 'web'], go: [['android', 'web']] },
      { title: 'The activity gets the address', text: 'In intent.data at the start, or in onNewIntent if the app was already open.', on: ['android', 'act'], go: [['android', 'act']] },
      { title: 'Your function checks and translates', text: '"order" is known, and 12 is a number. The answer is a list with two keys.', on: ['act', 'keys'], go: [['act', 'keys']] },
      { title: 'The list is filled', text: '[OrdersKey, OrderKey(12)]. No screen was opened by hand.', on: ['keys', 'stack'], go: [['keys', 'stack']] },
      { title: 'NavDisplay follows', text: 'It shows the last key. The screen loads the newest state of the order. Back leads to the list of orders.', on: ['stack', 'nav', 'screen'], go: [['stack', 'nav'], ['nav', 'screen']] },
      { title: 'Broken: only one key', text: 'The list was [OrderKey(12)]. The order is open, but back closes the app, and the customer lands in the email.', on: ['keys'], bad: ['stack'] },
      { title: 'Broken: the address was trusted', text: 'Someone sends …/order/99, an order of another customer. The app may ask for it, but the server must refuse.', on: ['act'], bad: ['keys', 'screen'] }
    ]
  });

  /* ------------------------------------------------ 23.12 restyle for everyone */
  FWIDE.labs.push({
    id: 'studio-restyle', lesson: 'an-look', after: 'Under the hood', kicker: 'Simulated Android Studio · look and accessibility', title: 'Restyle the menu for everyone',
    brief: 'The row looks fine at first sight. Switch the preview to <b>Dark</b> and to <b>Large text</b>, then tap <b>TalkBack</b> and hear what a blind customer hears. Repair what you find.',
    ide: 'studio', project: 'Bakery',
    files: [
      { name: 'MenuRow.kt', code: [
        '@Composable',
        'fun MenuRow(bread: Bread, liked: Boolean, onLike: () -> Unit) {',
        '    Row(',
        '        Modifier.fillMaxWidth(){{height}}.padding(horizontal = 16.dp),',
        '        verticalAlignment = Alignment.CenterVertically',
        '    ) {',
        '        Column(Modifier.weight(1f)) {',
        '            Text(bread.name, color = {{name}})',
        '            Text(bread.price.asPounds(), color = {{price}})',
        '        }',
        '        IconToggleButton(checked = liked, onCheckedChange = { onLike() }) {',
        '            Icon(Icons.Default.Favorite, contentDescription = {{desc}})',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'Theme.kt', code: 'val bakeryLight = lightColorScheme(\n    primary = Color(0xFF17645F),\n    surface = Color(0xFFF6EEE2),\n    onSurface = Color(0xFF2B2219),\n    onSurfaceVariant = Color(0xFF5F503F)\n)\nval bakeryDark = darkColorScheme(\n    primary = Color(0xFF6FC9C0),\n    surface = Color(0xFF1C1816),\n    onSurface = Color(0xFFF2E9DC),\n    onSurfaceVariant = Color(0xFFC9B9A4)\n)' },
      { name: 'strings.xml', code: '<resources>\n    <string name="favourite">%1$s as favourite</string>\n</resources>' }
    ],
    slots: {
      height: { options: ['.height(48.dp)', '.heightIn(min = 48.dp)'], value: '.height(48.dp)' },
      name: { options: ['Color(0xFF2B2219)', 'MaterialTheme.colorScheme.onSurface', 'Color.White'], value: 'Color(0xFF2B2219)' },
      price: { options: ['Color(0xFFB9A88F)', 'MaterialTheme.colorScheme.onSurfaceVariant'], value: 'Color(0xFFB9A88F)' },
      desc: { options: ['null', '"icon"', 'stringResource(R.string.favourite, bread.name)'], value: 'null' }
    },
    init: function () { return { talk: false, looked: false, sawDark: false, sawBig: false }; },
    onEnv: function (s) { if (s.dark) s.sawDark = true; if (s.big) s.sawBig = true; },
    tap: function (s, a) { if (a === 'talk') { s.talk = !s.talk; s.looked = true; } },
    screen: function (s) {
      var ink = s.v.name === 'Color.White' ? '#fff' : s.v.name.indexOf('0x') > 0 ? '#2b2219' : s.dark ? '#f2e9dc' : '#2b2219', pale = s.v.price.indexOf('0x') > 0 ? '#b9a88f' : s.dark ? '#c9b9a4' : '#5f503f';
      var fixed = s.v.height === '.height(48.dp)', heard = s.v.desc === 'null' ? 'Switched off, toggle button.' : s.v.desc === '"icon"' ? 'icon, switched off, toggle button.' : null;
      var rows = [['Sourdough rye with sunflower seeds', '£4.20'], ['Baguette', '£2.10'], ['Walnut loaf', '£3.90']].map(function (b) {
        return '<div style="display:flex;align-items:center;gap:6px;padding:0 12px;' + (fixed ? 'height:44px;overflow:hidden' : 'min-height:44px;padding-top:5px;padding-bottom:5px') + '"><div style="flex:1;min-width:0"><div style="color:' + ink + ';font-size:' + (s.big ? 15 : 13) + 'px">' + b[0] + '</div><div style="color:' + pale + ';font-size:' + (s.big ? 14 : 11.5) + 'px">' + b[1] + '</div></div><span style="font-size:18px;color:' + (s.dark ? '#6fc9c0' : '#17645f') + '">♥</span></div>'; }).join('');
      return '<div class="ph-status"></div><div class="ph-nav" style="' + (s.dark ? 'background:#2f2824' : '') + '">Menu</div><div class="ph-body" style="padding:4px 0;gap:4px">' + rows + '<div style="padding:0 12px"><button type="button" class="ph-btn alt" data-tap="talk">' + (s.talk ? 'TalkBack off' : 'TalkBack on') + '</button>' +
        (s.talk ? '<div class="ph-card" style="margin-top:8px;font-size:11.5px">🔊 "Baguette. 2 pounds 10. ' + (heard || 'Baguette as favourite, switched off, toggle button.') + '"</div>' : '') + '</div></div>';
    },
    missions: [
      { text: 'Readable in the dark', done: function (s) { return s.sawDark && s.v.name.indexOf('onSurface') > 0; } },
      { text: 'A price that is not too pale', done: function (s) { return s.v.price.indexOf('Variant') > 0; } },
      { text: 'Nothing cut off with large text', done: function (s) { return s.sawBig && s.v.height.indexOf('heightIn') > 0; } },
      { text: 'TalkBack says what the heart is for', done: function (s) { return s.looked && s.v.desc.indexOf('stringResource') === 0; } }
    ],
    solution: [{ env: { dark: true } }, { set: { name: 'MaterialTheme.colorScheme.onSurface', price: 'MaterialTheme.colorScheme.onSurfaceVariant' } }, { env: { big: true } }, { set: { height: '.heightIn(min = 48.dp)' } }, { tap: 'talk' }, { set: { desc: 'stringResource(R.string.favourite, bread.name)' } }]
  });

  /* ------------------------------------------------ 23.13 three phases */
  FW3D.labs.push({
    id: 'an-phases-3d', lesson: 'an-inside', after: 'How it works', kicker: '3D lab · one frame', title: 'Three phases, sixty times per second',
    brief: 'Follow a change through composition, layout and drawing. Then read a value later, and see how two phases fall away. The third trip shows a request that is sent far too often.',
    stats: ['Change', 'Now at', 'Phases run'],
    stations: [
      { id: 'value', name: 'STATE', sub: 'a value changes', color: C.persimmon, model: 'lamp', x: -12, z: 0 },
      { id: 'comp', name: '1 COMPOSITION', sub: 'what is there?', color: C.teal, model: 'book', x: -5, z: -5 },
      { id: 'layout', name: '2 LAYOUT', sub: 'how large, and where?', color: C.mustard, model: 'scale', x: 1, z: 0 },
      { id: 'draw', name: '3 DRAWING', sub: 'which pixels?', color: C.plum, model: 'press', x: 7, z: -5 },
      { id: 'screen', name: 'SCREEN', sub: 'a new frame', color: C.lake, model: 'phone', x: 12, z: 1 },
      { id: 'effect', name: 'LaunchedEffect', sub: 'once per key', color: C.moss, model: 'gate', x: -4, z: 6 },
      { id: 'server', name: 'SERVER', sub: 'answers requests', color: C.walnut, model: 'server', x: 5, z: 7 }
    ],
    tracks: [['value', 'comp'], ['comp', 'layout'], ['layout', 'draw'], ['draw', 'screen'], ['value', 'layout'], ['value', 'draw'], ['comp', 'effect'], ['effect', 'server'], ['comp', 'server']],
    code: [{ f: 'ShopPage.kt' }, { id: 'a', t: 'Text("$quantity")  // read in composition' }, { id: 'b', t: 'Modifier.offset { IntOffset(x, 0) }  // read in layout' }, { id: 'c', t: 'Modifier.graphicsLayer { alpha = fade }  // read in drawing' }, { id: 'd', t: 'LaunchedEffect(shop.id) { track("viewed") }  // once' }, { id: 'e', t: 'track("viewed")  // at every run!' }],
    scenarios: [
      { key: 'ok', label: 'A text changes', tone: 'ok', item: 'quantity', steps: [
        { at: 'value', pk: 'req', tag: '1 to 2', result: '0', title: 'quantity becomes 2', text: 'It was read in the composable itself.', lines: ['a'] },
        { at: 'comp', pk: 'req', tag: 'run again', result: '1', title: 'Composition', text: 'The function runs again and writes down a new text. Everything with the same arguments is skipped.', lines: ['a'] },
        { at: 'layout', pk: 'req', tag: 'measure', result: '2', title: 'Layout', text: '"2" is a little wider than "1". Sizes and places are worked out.' },
        { at: 'draw', pk: 'req', tag: 'paint', result: '3', title: 'Drawing', text: 'The pixels are painted.' },
        { at: 'screen', pk: 'res', tag: 'frame', result: '3', title: 'The new frame', text: 'All three phases together have 16 milliseconds, on many phones only 8.' } ] },
      { key: 'late', label: 'Read late: only drawing', tone: 'ok', item: 'fade', steps: [
        { at: 'value', pk: 'req', tag: '0.8 to 0.7', result: '0', title: 'The photo fades while scrolling', text: 'The value is read in a lambda for drawing.', lines: ['c'] },
        { at: 'draw', pk: 'req', tag: 'paint', result: '1', title: 'Straight to drawing', text: 'What is there and where it stands has not changed. Two phases fall away.', lines: ['c'] },
        { at: 'screen', pk: 'res', tag: 'frame', result: '1', title: 'Smooth', text: 'A third of the work, 60 times per second.' } ] },
      { key: 'effect', label: 'Work in the wrong place', tone: 'bad', item: 'track()', bad: ['e'], steps: [
        { at: 'value', pk: 'req', tag: 'scrolling', result: '0', title: 'Somebody scrolls', text: 'The page reads the scroll position, so it is composed again and again.', lines: ['e'] },
        { at: 'comp', pk: 'warn', tag: '40 times', result: '40', title: 'track() stands between the texts', text: 'So it runs with every composition.', lines: ['e'] },
        { at: 'server', pk: 'stuck', tag: '40 requests', result: '40', title: 'The server counts 40 visits', text: 'There was one.', pop: { kind: 'red', t: 'Flow broken: side effect in a composable', p: 'Put it into LaunchedEffect(shop.id). It runs once for each shop.', fix: 'once' } } ] },
      { key: 'once', label: 'The same with an effect', tone: 'ok', item: 'track()', steps: [
        { at: 'comp', pk: 'req', tag: 'first run', result: '1', title: 'The page appears', text: 'Compose finds an effect with the key shop.id.', lines: ['d'] },
        { at: 'effect', pk: 'req', tag: 'start', result: '1', title: 'The effect starts', text: 'Once. At the next 39 compositions the key is the same, and nothing happens.', lines: ['d'] },
        { at: 'server', pk: 'res', tag: '1 request', result: '1', title: 'One visit, one request', text: 'If another shop is shown, the key changes, and the effect starts again.' } ] }
    ]
  });
})();
