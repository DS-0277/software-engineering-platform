// Chapter 24 · labs: KMP in 3D, React Native in a simulated VS Code with Expo, Flutter in a simulated VS Code,
// Electron IPC and a service worker as workflows, and two pictures
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWPICS.push({ lesson: 'reactnative', file: 'ch24-cross-platform.jpg', title: 'One codebase, four ways',
    alt: 'A warm infographic titled "ONE CODEBASE, FOUR WAYS". Four columns, each showing code at the top flowing down to two phones: "React Native" (JavaScript → native views), "Flutter" (Dart → its own engine paints pixels), "Compose Multiplatform" (Kotlin → Compose on Android, Skia on iOS), "Kotlin Multiplatform" (shared Kotlin logic → SwiftUI and Compose screens). Takeaway banner: "Know who draws the pixels."',
    caption: 'React Native maps components to native views, Flutter and Compose Multiplatform draw their own pixels, and Kotlin Multiplatform shares only the logic: the key question is who draws the UI.' });

  FWPICS.push({ lesson: 'desktopapps', file: 'ch24-desktop-shells.jpg', title: 'Two ways to wrap a web app',
    alt: 'A cosy isometric diorama on a wooden desk comparing two little workshops. Left, labelled "Electron": a large crate labelled "Chromium" and a box labelled "Node.js" behind a web page window, with a small door labelled "preload" between them. Right, labelled "Tauri": a slim window using the house\'s own window frame labelled "System WebView" and a small sturdy engine labelled "Rust core", connected by a narrow hatch labelled "commands". Size tags read "≈100 MB" on the left and "≈5 MB" on the right. Warm oak, cream, terracotta, teal and moss.',
    caption: 'Electron ships its own browser and Node.js; Tauri borrows the system\'s WebView and adds a small Rust core. Both put a narrow, checked doorway between the web page and the operating system.' });

  /* --------------------------------------------------------------- 3D: KMP */
  FW3D.labs.push({
    id: 'kmp-shared-3d', lesson: 'kmpshared', kicker: '3D lab · Kotlin Multiplatform', title: 'One rule, two apps',
    brief: 'Change the dozen-discount rule once in common code and follow it through both compilers into the Android and iOS apps. Then see what the compiler does when common code reaches for a Java-only API.',
    stats: ['Change', 'Now at', 'Result'],
    stations: [
      { id: 'common', name: 'commonMain', sub: 'shared Kotlin', color: C.plum, model: 'gears', x: -12, z: 0 },
      { id: 'jvm', name: 'Kotlin/JVM', sub: 'bytecode → DEX', color: C.moss, model: 'press', x: -4, z: -5 },
      { id: 'native', name: 'Kotlin/Native', sub: 'LLVM → arm64', color: C.lake, model: 'press', x: -4, z: 5 },
      { id: 'aar', name: 'shared module', sub: 'Gradle dependency', color: C.moss, model: 'package', x: 3, z: -6 },
      { id: 'fw', name: 'Shared.xcframework', sub: 'via SPM', color: C.lake, model: 'package', x: 3, z: 6 },
      { id: 'android', name: 'ANDROID APP', sub: 'Jetpack Compose UI', color: C.teal, model: 'phone', x: 11, z: -4 },
      { id: 'ios', name: 'iOS APP', sub: 'SwiftUI UI', color: C.persimmon, model: 'phone', x: 11, z: 4 },
      { id: 'tests', name: 'commonTest', sub: 'runs on both', color: C.mustard, model: 'scale', x: -12, z: -7 }
    ],
    tracks: [['common', 'jvm'], ['common', 'native'], ['jvm', 'aar'], ['native', 'fw'], ['aar', 'android'], ['fw', 'ios'], ['tests', 'common']],
    code: [
      { f: 'shared/src/commonMain/kotlin/Basket.kt' },
      { id: 'l1', t: 'val total get() = items.sumOf { (p, q) -> p.price * q * if (q >= 12) 0.9 else 1.0 }' },
      { id: 'l2', t: '@Test fun dozenGetsTenPercentOff() = assertEquals(25.92, basket(12).total, 0.001)' },
      { id: 'l3', t: 'import java.time.LocalDate            // JVM-only API in common code' },
      { id: 'l4', t: 'import kotlinx.datetime.LocalDate     // multiplatform' },
      { id: 'l5', t: 'Text(String(format: "£%.2f", basket.total))   // Swift' }
    ],
    scenarios: [
      { key: 'ok', label: 'Change the rule once', tone: 'ok', item: 'dozen discount', steps: [
        { at: 'common', pk: 'req', tag: 'edit', result: '10% off 12+', title: 'Edit the rule in common code', text: 'One implementation of the dozen discount.', lines: ['l1'] },
        { at: 'tests', pk: 'res', tag: 'commonTest ✓', result: 'tests pass', title: 'Shared tests', text: 'The same test runs on the JVM and on the iOS simulator.', lines: ['l2'] },
        { at: 'jvm', pk: 'req', tag: 'compile', result: 'bytecode', title: 'Android back end', text: 'Kotlin/JVM compiles it to bytecode like any Android module.' },
        { at: 'native', pk: 'req', tag: 'compile', result: 'arm64', title: 'iOS back end', text: 'Kotlin/Native compiles the same source through LLVM to machine code with an Objective-C header.' },
        { at: 'aar', pk: 'res', tag: 'dependency', result: 'ready', title: 'Android depends on :shared', text: 'A normal Gradle module dependency.' },
        { at: 'fw', pk: 'res', tag: 'framework', result: 'ready', title: 'iOS gets a framework', text: 'Published as an XCFramework in a Swift package.' },
        { at: 'android', pk: 'res', tag: '£25.92', result: '£25.92', title: 'Compose shows £25.92', text: 'Android UI unchanged; it just calls basket.total.' },
        { at: 'ios', pk: 'res', tag: '£25.92', result: '£25.92 on both', title: 'SwiftUI shows £25.92 too', text: 'Swift calls the same Kotlin code. The two apps can no longer disagree.', lines: ['l5'] }
      ] },
      { key: 'java', label: 'Java API in common code', tone: 'bad', item: 'pickup date', bad: ['l3'], steps: [
        { at: 'common', pk: 'req', tag: 'import java.time', result: '…', title: 'A developer adds a pickup date', text: 'They reach for the Java date API they know from Android.', lines: ['l3'] },
        { at: 'jvm', pk: 'res', tag: 'compiles', result: '…', title: 'The JVM side is happy', text: 'java.time exists on the JVM, so Android alone would build.' },
        { at: 'native', pk: 'stuck', tag: 'Unresolved reference', result: 'build failed',
          title: 'iOS can\'t compile it',
          text: 'Unresolved reference: java. There is no Java on iOS.',
          pop: { kind: 'red', t: 'Flow broken: platform API in common code', p: 'commonMain may only use APIs that exist on every target. Use a multiplatform library (kotlinx-datetime) or move the code behind an interface implemented in androidMain and iosMain.', fix: 'fixed', fixStep: 0 } }
      ] },
      { key: 'fixed', label: 'Multiplatform library', tone: 'ok', item: 'pickup date', steps: [
        { at: 'common', pk: 'req', tag: 'kotlinx-datetime', result: '…', title: 'Use kotlinx-datetime', text: 'The same LocalDate API on every target.', lines: ['l4'] },
        { at: 'native', pk: 'res', tag: 'compiles', result: 'ok', title: 'iOS compiles', text: 'The library has a native implementation.' },
        { at: 'ios', pk: 'res', tag: 'pickup ✓', result: 'both apps', title: 'Both apps show the pickup date', text: 'Shared, tested once.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- IDE: React Native with Expo */
  FWIDE.labs.push({
    id: 'rn-expo', lesson: 'reactnative', kicker: 'Simulated VS Code · React Native + Expo', title: 'Fix a React Native menu',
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
      if (rb) { s.redSeen = true; return '<div style="background:#b3261e;color:#fff3ec;height:100%;padding:44px 14px 14px;display:grid;align-content:start;gap:10px;font-size:12px"><b style="font-size:15px">Render Error</b><span>' + E(rb[0]) + '</span><code style="background:#8f1d17;padding:6px;border-radius:6px;color:#ffe4d6">' + E(rb[1]) + '</code><span style="opacity:.8">Fix the code; Fast Refresh reloads automatically.</span></div>'; }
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

  /* --------------------------------------------------------------- IDE: Flutter */
  FWIDE.labs.push({
    id: 'flutter-menu', lesson: 'flutterdart', kicker: 'Simulated VS Code · Flutter', title: 'Stripes, stale counters and setState',
    brief: 'A Flutter menu page running on the iOS Simulator with hot reload. Fix the yellow-and-black overflow, then make the + button update the title. Press ▶ to hot reload after each change.',
    ide: 'vscode', project: 'bakery_flutter', device: 'iPhone 16 (flutter run)', labels: { preview: 'Flutter · iOS Simulator', sim: 'Flutter · iOS Simulator (hot reload)', issues: 'Problems · Dart Analysis' },
    files: [
      { name: 'lib/menu_page.dart', code: [
        'class MenuPage extends StatefulWidget {',
        '  const MenuPage({super.key});',
        '  @override',
        '  State<MenuPage> createState() => _MenuPageState();',
        '}',
        '',
        'class _MenuPageState extends State<MenuPage> {',
        '  int basket = 0;',
        '',
        '  @override',
        '  Widget build(BuildContext context) {',
        '    return Scaffold(',
        '      appBar: AppBar(title: Text(\'Menu · basket $basket\')),',
        '      body: {{body}}(',
        '        children: [',
        '          for (final p in products)',
        '            ListTile(',
        '              title: Text(p.name),',
        '              trailing: IconButton(',
        '                icon: const Icon(Icons.add_circle),',
        '                onPressed: {{press}},',
        '              ),',
        '            ),',
        '        ],',
        '      ),',
        '    );',
        '  }',
        '}'].join('\n') },
      { name: 'lib/main.dart' }, { name: 'lib/products.dart' }, { name: 'pubspec.yaml' }
    ],
    slots: {
      body: { options: ['Column', 'ListView'], value: 'Column' },
      press: { options: ['() => basket++', '() => setState(basket++)', '() => setState(() => basket++)'], value: '() => basket++' }
    },
    init: function () { return { basket: 0, shown: 0, staleSeen: false, fixed: false, scrolled: false }; },
    build: function (s) { return s.v.press === '() => setState(basket++)' ? [{ line: 21, msg: 'The argument type \'int\' can\'t be assigned to the parameter type \'VoidCallback\'.' }] : []; },
    onRun: function (s) { s.shown = s.basket; },   // hot reload rebuilds the widget and keeps state
    onChange: function () {},
    tap: function (s, a) {
      if (a === 'add') {
        s.basket++;
        if (s.v.press.indexOf('setState(() =>') > 0) { s.shown = s.basket; if (s.shown >= 3 && s.v.body === 'ListView') s.fixed = true; }
        else if (s.basket !== s.shown) s.staleSeen = true;
      }
    },
    screen: function (s) {
      var items = ['Croissant', 'Pain au chocolat', 'Sourdough', 'Rye loaf', 'Cinnamon bun', 'Almond croissant', 'Baguette', 'Focaccia', 'Brioche', 'Scone', 'Eclair', 'Macaron', 'Danish', 'Bagel'];
      var col = s.v.body === 'Column';
      var rows = items.map(function (n) { return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 14px;flex:none"><span>' + n + '</span><span data-tap="add" style="color:#17807a;font-size:18px;cursor:pointer">⊕</span></div>'; }).join('');
      var bar = '<div style="background:#efe2cf;padding:40px 14px 10px;font-size:16px;font-weight:600;flex:none">Menu · basket ' + s.shown + '</div>';
      var body = col ? '<div style="flex:1;overflow:hidden;position:relative;display:flex;flex-direction:column">' + rows + '<div style="position:absolute;left:0;right:0;bottom:0;height:14px;background:repeating-linear-gradient(45deg,#e6c200 0 8px,#2b2219 8px 16px)"></div><div style="position:absolute;right:6px;bottom:16px;background:#2b2219cc;color:#ffe680;font-size:9.5px;padding:2px 5px;border-radius:4px">BOTTOM OVERFLOWED BY 312 PIXELS</div></div>' : '<div style="flex:1;overflow:auto">' + rows + '</div>';
      return '<div style="display:flex;flex-direction:column;height:100%">' + bar + body + '</div>';
    },
    log: function (s) {
      var out = [];
      if (s.v.body === 'Column') out.push('══╡ EXCEPTION CAUGHT BY RENDERING LIBRARY ╞══', 'A RenderFlex overflowed by 312 pixels on the bottom.', 'The relevant error-causing widget was: Column  lib/menu_page.dart:14:13');
      if (s.ran) out.push('Performing hot reload... Reloaded 1 of 612 libraries in 284ms.');
      if (s.basket !== s.shown) out.push('(basket is ' + s.basket + ' in memory, but no rebuild was requested)');
      return out;
    },
    missions: [
      { text: 'Fix the overflow so the menu scrolls', done: function (s) { return s.v.body === 'ListView'; } },
      { text: 'Tap + and notice the title doesn\'t change (until a hot reload)', done: function (s) { return s.staleSeen; } },
      { text: 'Use setState so + updates the title straight away, up to 3', done: function (s) { return s.fixed; } }
    ],
    solution: [{ set: { body: 'ListView' } }, { run: true }, { tap: 'add' }, { set: { press: '() => setState(() => basket++)' } }, { run: true }, { tap: 'add' }, { tap: 'add' }]
  });

  /* --------------------------------------------------------------- workflow: Electron IPC */
  FWFLOW.labs.push({
    id: 'electron-ipc-flow', lesson: 'desktopapps', kicker: 'Workflow · Electron processes', title: 'Print a label safely',
    brief: 'Follow a "Print label" click from the web page through the preload bridge and IPC to the main process and the printer, then see an injected script try to escape the page.',
    w: 940, h: 340,
    nodes: [
      { id: 'page', x: 20, y: 40, w: 190, h: 64, label: 'Renderer (React page)', sub: 'no Node.js', color: '#3f7fb3' },
      { id: 'pre', x: 250, y: 40, w: 190, h: 64, label: 'Preload', sub: 'contextBridge: printLabel()', color: '#7a4a8c' },
      { id: 'ipc', x: 480, y: 40, w: 170, h: 64, label: 'IPC', sub: 'invoke("print-label")', color: '#d99a12', shape: 'pill' },
      { id: 'main', x: 700, y: 40, w: 220, h: 64, label: 'Main process (Node.js)', sub: 'ipcMain.handle + validate', color: '#17807a' },
      { id: 'printer', x: 700, y: 230, w: 220, h: 64, label: 'Receipt printer', sub: 'USB, OS driver', color: '#5f8a2e' },
      { id: 'xss', x: 20, y: 230, w: 260, h: 64, label: 'Injected script', sub: 'require("child_process")?', color: '#c8372d', shape: 'doc' }
    ],
    edges: [{ from: 'page', to: 'pre' }, { from: 'pre', to: 'ipc' }, { from: 'ipc', to: 'main' }, { from: 'main', to: 'printer' }, { from: 'xss', to: 'page' }],
    steps: [
      { title: 'Click "Print label"', text: 'The React page calls window.bakery.printLabel(order). It has no require, no fs, no Node.', on: ['page'] },
      { title: 'Through the bridge', text: 'The preload exposed exactly one function with contextBridge. It forwards the order with ipcRenderer.invoke.', on: ['page', 'pre'], go: [['page', 'pre']] },
      { title: 'Across IPC', text: 'The message crosses from the sandboxed renderer process to the main process.', on: ['pre', 'ipc'], go: [['pre', 'ipc']] },
      { title: 'Validate in main', text: 'ipcMain.handle checks the order shape (a numeric id, at most 50 items) before doing anything.', on: ['ipc', 'main'], go: [['ipc', 'main']] },
      { title: 'Print', text: 'Main formats the label and sends it to the printer. The result travels back as the promise\'s value.', on: ['main', 'printer'], go: [['main', 'printer']] },
      { title: 'An attacker injects script', text: 'A product name contains <img onerror=…>. The script runs in the page and tries require("child_process") and finds nothing there, because contextIsolation is on and nodeIntegration is off. All it can call is printLabel, which validates its input.', on: ['xss', 'page'], go: [['xss', 'page']], bad: ['xss'] }
    ]
  });

  /* --------------------------------------------------------------- workflow: service worker */
  FWFLOW.labs.push({
    id: 'sw-fetch-flow', lesson: 'pwaapps', kicker: 'Workflow · a service worker', title: 'Opening the PWA in a tunnel',
    brief: 'Follow requests from an installed PWA through its service worker: the app shell from the cache, the menu from the network, then the same requests with no signal.',
    w: 940, h: 330,
    nodes: [
      { id: 'page', x: 20, y: 130, w: 170, h: 64, label: 'PWA page', sub: 'installed, standalone', color: '#3f7fb3' },
      { id: 'sw', x: 250, y: 130, w: 190, h: 64, label: 'Service worker', sub: 'fetch event', color: '#7a4a8c' },
      { id: 'cache', x: 520, y: 30, w: 200, h: 64, label: 'Cache Storage', sub: 'shell-v3 · menu', color: '#17807a', shape: 'doc' },
      { id: 'net', x: 520, y: 230, w: 200, h: 64, label: 'Network', sub: 'api.bakery.example', color: '#d99a12' },
      { id: 'off', x: 760, y: 130, w: 160, h: 64, label: 'offline.html', sub: 'cached fallback', color: '#8a7560' }
    ],
    edges: [{ from: 'page', to: 'sw' }, { from: 'sw', to: 'cache' }, { from: 'sw', to: 'net' }, { from: 'net', to: 'cache' }, { from: 'cache', to: 'off' }],
    steps: [
      { title: 'Open the app', text: 'Every request from the page goes to the service worker first.', on: ['page', 'sw'], go: [['page', 'sw']] },
      { title: 'App shell: cache first', text: 'HTML, JS and CSS come straight from shell-v3: instant start, even on a slow network.', on: ['sw', 'cache'], go: [['sw', 'cache']] },
      { title: 'Menu: network first', text: 'GET /api/menu goes to the network; the fresh response is shown and a copy is saved in the menu cache.', on: ['sw', 'net', 'cache'], go: [['sw', 'net'], ['net', 'cache']] },
      { title: 'In a tunnel: no signal', text: 'The menu request fails, so the worker answers with yesterday\'s cached menu and the page shows "You\'re offline".', on: ['sw', 'cache', 'net'], go: [['sw', 'cache']], bad: ['net'] },
      { title: 'A page never cached', text: 'The checkout page isn\'t in any cache and the network is down: the worker returns offline.html instead of the browser\'s error page.', on: ['cache', 'off'], go: [['cache', 'off']] }
    ]
  });
})();
