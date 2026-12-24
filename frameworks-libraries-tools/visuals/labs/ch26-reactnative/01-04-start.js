// 26.1 to 26.4 · library map, web and phone side by side, the tour of an Expo project, and the red screens
(function () {
  FWMAP.jobs({ lesson: 'rn-libraries', after: 'How it works', name: 'rn-library-map', title: 'Infographic: which library for which job?', groups: [
    ['Screens', '#d9622b', [['Text, boxes, touch', 'Core components', 'View, Text, Pressable, TextInput. Part of React Native.', 'Lesson 26.5', 'now'], ['From screen to screen', 'Expo Router', 'Files in src/app become screens and links.', 'Lesson 26.9', 'now'], ['Real iOS and Android parts', 'Expo UI', 'Switches, menus and sheets of the system itself.', 'Lesson 26.11', 'now'], ['The same in older apps', 'React Navigation', 'Navigators in code. Expo Router grew out of it.', 'Lesson 26.9', 'old']]],
    ['Lists and pictures', '#17807a', [['Long lists', 'FlatList, FlashList', 'Only the visible rows exist.', 'Lesson 26.7', 'now'], ['Pictures from the internet', 'Expo Image', 'Loads, keeps and fades them in.', 'Lesson 26.7', 'now'], ['Classes in place of styles', 'NativeWind, Uniwind', 'Tailwind\'s short names for React Native.', 'Lesson 26.10', 'now']]],
    ['Data', '#7a4b78', [['Data from a server', 'TanStack Query', 'Loads, keeps and refreshes it. The same as on the web.', 'Lesson 26.14', 'now'], ['A basket for all screens', 'Zustand', 'A small store.', 'Lesson 26.13', 'now'], ['Much data on the phone', 'Expo SQLite', 'A database that you can search in.', 'Lesson 26.16', 'now'], ['Small settings', 'AsyncStorage, MMKV', 'One text for each name.', 'Lesson 26.16', 'now']]],
    ['Movement', '#b07a12', [['Smooth animation', 'Reanimated', 'Moves things even when your code is busy.', 'Lesson 26.18', 'now'], ['Swipe, drag, pinch', 'Gesture Handler', 'Touch, the way the system does it.', 'Lesson 26.8', 'now'], ['Drawings and charts', 'React Native Skia', 'A canvas on the graphics chip.', 'Lesson 26.18', 'now']]],
    ['The phone', '#3f7ea6', [['Camera, place, sensors', 'Expo SDK', 'One library for each part, with the same style.', 'Lesson 26.19', 'now'], ['"Your bread is ready"', 'Expo Notifications', 'Messages, from the phone or from a server.', 'Lesson 26.19', 'now'], ['On the lock screen', 'Expo Widgets', 'Small views outside of the app.', 'Lesson 26.20', 'now'], ['Your own Swift or Kotlin', 'Expo Modules', 'For everything that nobody has written yet.', 'Lesson 26.17', 'now']]],
    ['Quality', '#6f7f3a', [['Tests of rules and screens', 'Jest, Testing Library', 'Taps through a screen in milliseconds.', 'Lesson 26.23', 'now'], ['Tests on a real phone', 'Maestro', 'Taps like a person, from start to order.', 'Lesson 26.23', 'now'], ['Finding mistakes', 'React Native DevTools', 'Console, breakpoints, network.', 'Lesson 26.4', 'now'], ['The same in older guides', 'Flipper, remote debugging', 'Gone. Close the page.', 'Lesson 26.4', 'old']]],
    ['To the stores', '#a8495a', [['Build and send', 'EAS Build and Submit', 'Builds on Expo\'s servers, iPhone too, without a Mac.', 'Lesson 26.25', 'now'], ['Repairs without the store', 'EAS Update', 'Sends new JavaScript to installed apps.', 'Lesson 26.26', 'now'], ['Selling in the app', 'RevenueCat', 'Purchases in both stores with one library.', 'Lesson 26.25', 'now']]]
  ] });

  /* --------------------------------------------------------------- 26.2 web and phone, side by side */
  var PAIRS = [
    ['Box and text', '<div>\n  <h2>Rye loaf</h2>\n  <p>Baked at 6</p>\n</div>', '<View>\n  <Text style={s.title}>Rye loaf</Text>\n  <Text>Baked at 6</Text>\n</View>', '<b>Rye loaf</b><span>Baked at 6</span>', 'There is only one element for text. A heading is a Text with a larger font, and accessibilityRole="header" says so to screen readers.'],
    ['Button', '<button onClick={add}>\n  Add\n</button>', '<Pressable onPress={add}>\n  <Text>Add</Text>\n</Pressable>', '<i class="bt">Add</i>', 'A Pressable has no look of its own. That is good: you decide how it looks, also while a finger is on it.'],
    ['Input', '<input\n  value={name}\n  onChange={e =>\n    setName(e.target.value)}\n/>', '<TextInput\n  value={name}\n  onChangeText={setName}\n/>', '<i class="in">Ada|</i>', 'You get the text itself. And the keyboard comes up, which covers the lower half of the screen.'],
    ['Picture', '<img src="/rye.jpg"\n  alt="A rye loaf" />', '<Image\n  source={{ uri: \'https://…/rye.jpg\' }}\n  style={{ width: 90, height: 60 }}\n  accessibilityLabel="A rye loaf"\n/>', '<i class="pi">🍞</i>', 'Without a size, a picture from the internet is 0 by 0. A web page has an answer for that. A phone does not guess.'],
    ['Row', '.row {\n  display: flex;\n  gap: 12px;\n}', 'row: {\n  flexDirection: \'row\',\n  gap: 12,\n}', '<span class="ro"><i>🥐</i><i>🥖</i><i>🥨</i></span>', 'Everything is flex already. You only say that it should be a row. Numbers have no "px".'],
    ['Long page', '<main>\n  …longer than the window\n</main>', '<ScrollView>\n  …longer than the screen\n</ScrollView>', '<span class="sc"><i>Croissant</i><i>Baguette</i><i>Rye loaf</i><i>Pretzel</i></span>', 'A browser scrolls by itself. A View does not: what does not fit is cut off.']
  ];
  VIS.list.push({ lesson: 'rn-from-web', after: 'How it works', kind: 'widget', name: 'rn-pairs', title: 'Infographic: the same thing on the web and on the phone' });
  VIS.widgets['rn-pairs'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w rn-pr'; host.appendChild(w); var E = FWIDE.esc;
    w.innerHTML = '<div class="fl-cmp-t" role="tablist">' + PAIRS.map(function (p, i) { return '<button type="button" role="tab" data-k="' + i + '" style="--c:' + (i % 2 ? '#17807a' : '#c0522e') + '">' + p[0] + '</button>'; }).join('') + '</div><div class="rn-pr-g"><section><h4>React on the web</h4><pre></pre><div class="br"><u></u><div></div></div></section><section><h4>React Native</h4><pre></pre><div class="ph"><div></div></div></section></div><div class="sw-ap-say" aria-live="polite"></div>';
    function show(i) {
      var p = PAIRS[i], pre = w.querySelectorAll('pre');
      w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-k') === i)); });
      pre[0].innerHTML = E(p[1]); pre[1].innerHTML = E(p[2]); w.querySelector('.br div').innerHTML = p[3]; w.querySelector('.ph div').innerHTML = p[3]; w.querySelector('.sw-ap-say').innerHTML = '<b>' + p[0] + '</b> ' + E(p[4]);
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(+b.getAttribute('data-k')); }); show(0);
  };

  /* --------------------------------------------------------------- 26.3 the tour */
  FWIDE.labs.push({
    id: 'rn-tour-ide', lesson: 'rn-tour', after: 'Under the hood', kicker: 'Simulated VS Code · Expo', title: 'Three kinds of changes',
    brief: 'A new project, with a development build on the phone. Repair the import first. Then change a text, the name of the app, and add the camera, and watch what each change needs. ▶ stands for "build and install the app again".',
    ide: 'vscode', project: 'little-oven', device: 'Little Oven (dev)', startsBroken: true, labels: { sim: 'Phone · new build installed', preview: 'Phone · connected to Metro' },
    files: [
      { name: 'src/app/index.tsx', code: [
        'import { Pressable, StyleSheet, Text, View } from \'react-native\';',
        'import { colors } from \'{{path}}\';',
        'import { scanCard } from \'@/features/loyalty\';',
        '',
        'export default function Home() {',
        '  return (',
        '    <View style={s.screen}>',
        '      <Text style={s.title}>{{hello}}</Text>',
        '      <Pressable onPress={scanCard}>',
        '        <Text>Scan my loyalty card</Text>',
        '      </Pressable>',
        '    </View>',
        '  );',
        '}',
        '',
        'const s = StyleSheet.create({',
        '  screen: { flex: 1, justifyContent: \'center\', gap: 16, padding: 20 },',
        '  title: { fontSize: 24, color: colors.brown },',
        '});'].join('\n') },
      { name: 'src/constants/theme.ts', code: ['export const colors = {', '  brown: \'#6b3f1f\',', '  cream: \'#f3eadb\',', '};'].join('\n') },
      { name: 'app.json', code: ['{', '  "expo": {', '    "name": "{{name}}",', '    "slug": "little-oven",', '    "scheme": "littleoven",', '    "plugins": ["expo-router"{{camera}}]', '  }', '}'].join('\n') },
      { name: 'package.json' }, { name: 'tsconfig.json' }
    ],
    slots: {
      path: { options: ['./theme', '@/constants/theme', '@constants/theme'], value: './theme' },
      hello: { options: ['Welcome', 'Good morning! The oven is on.'], value: 'Welcome' },
      name: { options: ['HelloWorld', 'Little Oven'], value: 'HelloWorld' },
      camera: { options: ['', ', "expo-camera"'], value: '' }
    },
    init: function () { return { home: false, icon: 'HelloWorld', cam: false, scan: '', crashed: false, scanned: false, seenName: false, note: 'Metro waiting on exp+little-oven://192.168.1.20:8081' }; },
    build: function (s) { return s.v.path === '@/constants/theme' ? [] : [{ line: 2, msg: 'Cannot find module \'' + s.v.path + '\' or its corresponding type declarations. ts(2307)' }]; },
    onChange: function (s, k) {
      s.scan = '';
      s.note = k === 'hello' || k === 'path' ? 'iOS Bundled 41ms src/app/index.tsx (1 module)  → Fast Refresh, no restart' : k === 'name' ? 'app.json changed. The name is part of the native half: build the app again (▶).' : 'app.json changed. The camera plugin is native code: build the app again (▶).';
    },
    onRun: function (s) { s.icon = s.v.name; s.cam = s.v.camera !== ''; s.home = false; s.scan = ''; s.note = '› Build Succeeded. Installing on the phone…  "' + s.icon + '"' + (s.cam ? ' with ExpoCamera' : ''); },
    tap: function (s, a) {
      if (a === 'home') { s.home = true; if (s.icon === 'Little Oven') s.seenName = true; } else if (a === 'open') s.home = false; else if (a === 'ok') s.scan = '';
      else if (a === 'scan') { s.scan = s.cam ? 'cam' : 'red'; if (s.cam) s.scanned = true; else s.crashed = true; }
    },
    screen: function (s) {
      if (s.home) return '<div class="as-home" style="grid-template-columns:repeat(3,1fr);height:100%;box-sizing:border-box"><i></i><i></i><i></i><button type="button" data-tap="open" style="border:0;background:none;display:grid;gap:4px;justify-items:center;font:600 11px system-ui;color:#fff8ec;cursor:pointer;grid-column:1/-1"><span style="font-size:34px;background:#f6eee2;border-radius:14px;padding:6px 9px">🥖</span>' + FWIDE.esc(s.icon) + '</button></div>';
      if (s.scan === 'red') return '<div style="background:#2a1412;color:#ffe9e4;height:100%;box-sizing:border-box;padding:46px 14px 14px;display:grid;align-content:start;gap:12px;font-size:12px"><b style="font-size:15px;color:#ff8d7e">Uncaught Error</b><span>Cannot find native module \'ExpoCamera\'</span><span style="color:#ffc9a8">The JavaScript is here, but the native half on this phone was built without the camera.</span><button type="button" class="ph-btn" data-tap="ok">Dismiss</button></div>';
      return '<div class="ph-status"></div><div class="ph-body" style="padding:14px;justify-content:center"><b style="font-size:20px;color:#6b3f1f">' + s.v.hello + '</b><button type="button" class="ph-btn" data-tap="scan">Scan my loyalty card</button>' + (s.scan === 'cam' ? '<div class="ph-card" style="text-align:center">📷 <b>Card 0042</b><br>9 of 10 stamps</div>' : '') + '<button type="button" class="ph-btn alt" data-tap="home" style="margin-top:20px">Home screen</button></div>';
    },
    log: function (s) { return [s.note]; },
    missions: [
      { text: 'Repair the import in the short form for src/', done: function (s) { return s.v.path === '@/constants/theme'; } },
      { text: 'Change the greeting, without a build', done: function (s) { return s.v.hello !== 'Welcome'; } },
      { text: 'Tap "Scan" and see what a missing native half looks like', done: function (s) { return s.crashed; } },
      { text: 'Add the camera, build again, and scan the card', done: function (s) { return s.scanned; } },
      { text: 'Name the app Little Oven, and see it on the home screen', done: function (s) { return s.seenName; } }
    ],
    solution: [{ set: { path: '@/constants/theme' } }, { set: { hello: 'Good morning! The oven is on.' } }, { tap: 'scan' }, { tap: 'ok' }, { set: { camera: ', "expo-camera"' } }, { set: { name: 'Little Oven' } }, { run: true }, { tap: 'scan' }, { tap: 'home' }]
  });

  /* --------------------------------------------------------------- 26.4 the red screens */
  FWIDE.labs.push({
    id: 'rn-expo', lesson: 'rn-debugging', after: 'How it works', kicker: 'Simulated VS Code · red screens', title: 'Catch the crash',
    brief: 'An Expo app written by a web developer. The phone shows Expo\'s red error screen. Fix it, lay out each row, and make the + button add to the basket. TypeScript problems appear in the Problems panel.',
    ide: 'vscode', project: 'bakery-app', device: 'Expo Go · iPhone',
    files: [
      { name: 'app/index.tsx', code: [
        'import { useState } from \'react\';',
        'import { FlatList, Pressable, Text, View, StyleSheet } from \'react-native\';',
        'import { products } from \'../data/products\';',
        '',
        'export default function Menu() {',
        '  const [basket, setBasket] = useState(0);',
        '  return (',
        '    <View style={s.screen}>',
        '      {{title}}',
        '      <FlatList',
        '        data={products}',
        '        keyExtractor={p => String(p.id)}',
        '        renderItem={({ item }) => (',
        '          <View style={s.row}>',
        '            <Text style={s.name}>{item.name}</Text>',
        '            <Pressable onPress={{press}}>',
        '              <Text style={s.add}>＋</Text>',
        '            </Pressable>',
        '          </View>',
        '        )}',
        '      />',
        '    </View>',
        '  );',
        '}',
        '',
        'const s = StyleSheet.create({',
        '  screen: { flex: 1, padding: 16 },',
        '  title: { fontSize: 24, fontWeight: \'800\', marginBottom: 8 },',
        '  row: { {{rowStyle}}, padding: 12 },',
        '  name: { fontSize: 16 },',
        '  add: { fontSize: 22, color: \'#d9622b\' },',
        '});'].join('\n') },
      { name: 'data/products.ts' }, { name: 'app.json' }, { name: 'package.json' }
    ],
    slots: {
      title: { options: ['Menu · basket {basket}', '<h1>Menu · basket {basket}</h1>', '<Text style={s.title}>Menu · basket {basket}</Text>'], value: 'Menu · basket {basket}' },
      press: { options: ['{setBasket(basket + 1)}', '{() => setBasket(basket + \'1\')}', '{() => setBasket(basket + 1)}'], value: '{() => setBasket(basket + 1)}' },
      rowStyle: { options: ['display: \'flex\'', 'flexDirection: \'row\', justifyContent: \'space-between\''], value: 'display: \'flex\'' }
    },
    init: function () { return { basket: 0, redSeen: false, counted: false }; },
    build: function (s) { return s.v.press.indexOf('\'1\'') > 0 ? [{ line: 16, msg: 'Argument of type \'string\' is not assignable to parameter of type \'SetStateAction<number>\'. ts(2345)' }] : []; },
    onChange: function (s) { s.basket = 0; if (this.redbox(s)) s.redSeen = true; },
    redbox: function (s) {
      if (s.v.title === 'Menu · basket {basket}') return ['Text strings must be rendered within a <Text> component.', 'app/index.tsx (9:7)'];
      if (s.v.title.indexOf('<h1>') === 0) return ['Invariant Violation: View config not found for component `h1`. React Native has no HTML elements: use <Text> and <View>.', 'app/index.tsx (9:7)'];
      if (s.v.press === '{setBasket(basket + 1)}') return ['Too many re-renders. React limits the number of renders to prevent an infinite loop.', 'app/index.tsx (16:32): setBasket is called while rendering'];
      return null;
    },
    tap: function (s, a) { if (a === 'add' && !this.redbox(s)) { s.basket++; if (s.basket >= 2 && s.v.rowStyle.indexOf('row') > 0) s.counted = true; } if (a === 'dismiss') s.redSeen = true; },
    screen: function (s) {
      var rb = this.redbox(s);
      if (rb) { s.redSeen = true; return '<div style="background:#b3261e;color:#fff3ec;height:100%;padding:44px 14px 14px;display:grid;align-content:start;gap:10px;font-size:12px"><b style="font-size:15px">Render Error</b><span>' + FWIDE.esc(rb[0]) + '</span><code style="background:#8f1d17;padding:6px;border-radius:6px;color:#ffe4d6">' + FWIDE.esc(rb[1]) + '</code><span style="opacity:.8">Fix the code; Fast Refresh reloads automatically.</span></div>'; }
      var row = s.v.rowStyle.indexOf('row') > 0;
      var rows = [['Croissant'], ['Sourdough'], ['Cinnamon bun']].map(function (r) { return '<div style="display:flex;flex-direction:' + (row ? 'row;justify-content:space-between;align-items:center' : 'column;align-items:flex-start') + ';padding:9px 12px;border-bottom:1px solid #eadcc4"><span style="font-size:14px">' + r[0] + '</span><span data-tap="add" style="font-size:20px;color:#d9622b;cursor:pointer">＋</span></div>'; }).join('');
      return '<div class="ph-status"></div><div class="ph-body" style="padding:4px 14px"><b style="font-size:21px">Menu · basket ' + s.basket + '</b><div class="ph-list">' + rows + '</div><span class="ph-muted" style="text-align:center;margin-top:auto">Expo Go · Fast Refresh on</span></div>';
    },
    log: function (s) { var rb = this.redbox(s); return rb ? ['ERROR  ' + rb[0]] : ['iOS Bundled 412ms app/index.tsx (1 module)', 'LOG  basket = ' + s.basket]; },
    missions: [
      { text: 'Get rid of the red error screen', done: function (s) { return s.redSeen && s.v.title.indexOf('<Text') === 0 && s.v.press === '{() => setBasket(basket + 1)}'; } },
      { text: 'Put each name and its + on one line', done: function (s) { return s.v.rowStyle.indexOf('row') > 0; } },
      { text: 'Tap + twice and see "Menu · basket 2"', done: function (s) { return s.counted; } }
    ],
    solution: [{ set: { title: '<h1>Menu · basket {basket}</h1>' } }, { set: { title: '<Text style={s.title}>Menu · basket {basket}</Text>' } }, { set: { rowStyle: 'flexDirection: \'row\', justifyContent: \'space-between\'' } }, { tap: 'add' }, { tap: 'add' }]
  });
})();
