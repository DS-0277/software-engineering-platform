// 26.13 to 26.17 · leave the app and keep the basket, one order and one cake, layers of an app, four places on the phone, JavaScript meets native
(function () {
  var C = FW3D.C;

  FW3D.labs.push({
    id: 'rn-leave-3d', lesson: 'rn-lifecycle', after: 'Under the hood', kicker: '3D lab · leaving and coming back', title: 'Leave the app, keep the basket',
    brief: 'Ada has three breads in the basket and answers a call. Follow the basket: a short break, the system closes the app, and an app that saves nothing.',
    stats: ['Basket', 'Where', 'Breads'],
    stations: [
      { id: 'app', name: 'APP IN FRONT', sub: 'active', color: C.persimmon, model: 'phone', x: -12, z: 0 },
      { id: 'mem', name: 'MEMORY', sub: 'quick, but not lasting', color: C.mustard, model: 'desk', x: -4, z: 5 },
      { id: 'disk', name: 'STORAGE', sub: 'AsyncStorage', color: C.teal, model: 'crate', x: -4, z: -5 },
      { id: 'back', name: 'BACKGROUND', sub: 'frozen', color: C.lake, model: 'bench', x: 5, z: 5 },
      { id: 'sys', name: 'SYSTEM', sub: 'needs memory', color: C.plum, model: 'robot', x: 12, z: 0 },
      { id: 'start', name: 'NEW START', sub: 'reads first', color: C.moss, model: 'gate', x: 5, z: -5 }
    ],
    tracks: [['app', 'mem'], ['mem', 'disk'], ['mem', 'back'], ['back', 'sys'], ['back', 'mem'], ['sys', 'start'], ['start', 'disk'], ['start', 'app'], ['mem', 'app'], ['disk', 'app']],
    code: [{ f: 'basket-store.ts' }, { id: 'a', t: 'create<Basket>()(' }, { id: 'b', t: '  persist(' }, { id: 'c', t: '    set => ({ items: {}, add: … }),' }, { id: 'd', t: '    { name: \'basket\', version: 1, storage }' }, { id: 'e', t: '  ))' }],
    scenarios: [
      { key: 'call', label: 'A short call', tone: 'ok', item: 'Basket', steps: [
        { at: 'app', pk: 'req', tag: '3 breads', result: '3', title: 'Three breads in the basket', text: 'The app is active.' },
        { at: 'mem', pk: 'req', tag: '3 breads', result: '3', title: 'The basket is in memory', text: 'The store holds it there, for all screens.', lines: ['c'] },
        { at: 'disk', pk: 'res', tag: 'a copy', result: '3', title: 'And a copy is written', text: 'persist does so after each change. It takes a few milliseconds.', lines: ['b', 'd'] },
        { at: 'mem', pk: 'req', tag: '3 breads', result: '3', title: 'A call comes in', text: 'AppState reports inactive, then background.' },
        { at: 'back', pk: 'warn', tag: 'zzz', result: '3', title: 'After a few seconds, frozen', text: 'No code runs any more. The memory stays, for now.' },
        { at: 'mem', pk: 'res', tag: '3 breads', result: '3', title: 'Ada comes back', text: 'The app wakes up. Nothing was lost, and nothing had to be read.' },
        { at: 'app', pk: 'res', tag: '3 breads', result: '3', title: 'Active again', text: 'A good moment to freshen the menu.' } ] },
      { key: 'kill', label: 'Closed by the system', tone: 'ok', item: 'Basket', steps: [
        { at: 'mem', pk: 'req', tag: '3 breads', result: '3', title: 'The basket is in memory', text: 'Three breads.', lines: ['c'] },
        { at: 'disk', pk: 'res', tag: 'a copy', result: '3', title: 'A copy lies in the storage', text: 'It was written when the third bread was added.', lines: ['b', 'd'] },
        { at: 'back', from: 'mem', pk: 'warn', tag: 'zzz', result: '3', title: 'In the background', text: 'Ada opens the camera. It needs much memory.' },
        { at: 'sys', pk: 'warn', tag: 'closed', result: '0', title: 'The system closes the app', text: 'It tells nobody. The memory of the app is gone.' },
        { at: 'start', pk: 'req', tag: 'start', result: '0', title: 'Ada taps on the app', text: 'It looks like coming back, but it is a new start.' },
        { at: 'disk', pk: 'req', tag: 'basket?', result: '3', title: 'persist reads the copy', text: 'The splash screen stays until this is done.', lines: ['d'] },
        { at: 'app', pk: 'res', tag: '3 breads', result: '3', title: 'All breads are there', text: 'Ada has not noticed anything. That is the goal.' } ] },
      { key: 'lost', label: 'Without persist', tone: 'bad', item: 'Basket', steps: [
        { at: 'mem', pk: 'req', tag: '3 breads', result: '3', title: 'The basket is only in memory', text: 'It works in every test at the desk.', lines: ['a', 'c'] },
        { at: 'back', pk: 'warn', tag: 'zzz', result: '3', title: 'In the background', text: 'Ada opens the camera.' },
        { at: 'sys', pk: 'stuck', tag: 'closed', result: '0', title: 'The system closes the app', text: 'And with it the only copy of the basket.' },
        { at: 'start', pk: 'stuck', tag: 'start', result: '0', title: 'A new start', text: 'There is nothing to read.', pop: { kind: 'red', t: 'Flow broken: the basket is empty', p: 'What is only in memory ends with the app. Wrap the store in persist, so that it is written at each change.', fix: 'kill' } } ] }
    ]
  });

  FWFLOW.labs.push({
    id: 'rn-once-flow', lesson: 'rn-data', after: 'Under the hood', kicker: 'Step by step · an answer gets lost', title: 'One order, one cake',
    brief: 'In the tunnel, the order arrives, but the answer does not come back. Follow what happens when the app tries again, with and without an id for the order.',
    w: 900, h: 390,
    nodes: [
      { id: 'tap', x: 15, y: 160, w: 140, h: 66, label: '"Order"', sub: 'one tap', color: '#7a4a8c', shape: 'pill' },
      { id: 'key', x: 205, y: 160, w: 155, h: 66, label: 'Make an id', sub: 'key: 7f3a…', color: '#b07a12' },
      { id: 'send', x: 205, y: 20, w: 155, h: 66, label: 'Send', sub: 'POST /orders', color: '#c0522e' },
      { id: 'server', x: 460, y: 20, w: 165, h: 66, label: 'Server', sub: 'seen this id?', color: '#3f7ea6' },
      { id: 'bake', x: 715, y: 20, w: 165, h: 66, label: 'Bake', sub: 'order 1042', color: '#6f7f3a' },
      { id: 'lost', x: 460, y: 160, w: 165, h: 66, label: 'Tunnel', sub: 'the answer is lost', color: '#a8495a' },
      { id: 'old', x: 715, y: 160, w: 165, h: 66, label: 'Known order', sub: 'send the old answer', color: '#17807a' },
      { id: 'ok', x: 205, y: 300, w: 155, h: 66, label: '"In the oven"', sub: 'order 1042', color: '#17807a' },
      { id: 'two', x: 715, y: 300, w: 165, h: 66, label: 'A second cake', sub: 'order 1043', color: '#a8495a' }
    ],
    edges: [{ from: 'tap', to: 'key' }, { from: 'key', to: 'send' }, { from: 'send', to: 'server' }, { from: 'server', to: 'bake' }, { from: 'server', to: 'lost' }, { from: 'lost', to: 'key' }, { from: 'server', to: 'old' }, { from: 'old', to: 'ok' }, { from: 'server', to: 'two', bad: true }],
    steps: [
      { title: 'Before anything is sent', text: 'The app makes an id for this order and keeps it. For the next order, there will be a new one.', on: ['tap', 'key'], go: [['tap', 'key']] },
      { title: 'First attempt', text: 'The order travels with the header Idempotency-Key: 7f3a…', on: ['key', 'send', 'server'], go: [['key', 'send'], ['send', 'server']] },
      { title: 'The server does not know this id', text: 'So it is a new order. It bakes, and remembers: 7f3a… is number 1042.', on: ['server', 'bake'], go: [['server', 'bake']] },
      { title: 'The answer gets lost', text: 'The train is in the tunnel. For the app, this looks exactly like "never arrived".', on: ['lost'], bad: ['lost'], go: [['server', 'lost']] },
      { title: 'Second attempt, same id', text: 'The app sends 7f3a… again. It is allowed to, because nothing bad can happen.', on: ['key', 'send', 'server'], go: [['lost', 'key'], ['key', 'send'], ['send', 'server']] },
      { title: 'The server recognises it', text: 'No second cake. It sends the answer from before.', on: ['server', 'old'], go: [['server', 'old']] },
      { title: 'Everybody is happy', text: 'One tap, one cake, one payment.', on: ['old', 'ok'], go: [['old', 'ok']] },
      { title: 'Without an id', text: 'The second attempt looks like a new order. Two cakes, paid twice, and an angry call.', on: ['send', 'server'], bad: ['two'], go: [['send', 'server'], ['server', 'two']] }
    ]
  });

  /* --------------------------------------------------------------- 26.15 four layers */
  var LAY = [
    ['Screens', 'src/app', '#c0522e', ['(tabs)/index.tsx', 'bread/[id].tsx', 'basket.tsx'], 'Read the address and put parts together. If a screen is longer than 40 lines, something in it belongs one layer down.', 'export default function HomeScreen() {\n  return <><MenuList /><BasketBar /></>;\n}'],
    ['Features', 'src/features', '#17807a', ['menu/', 'basket/', 'orders/', 'account/'], 'One folder per subject, with components, hooks and the store. Others may only use what stands in its index.ts.', 'export { BasketBar } from \'./basket-bar\';\nexport { useBasket } from \'./basket-store\';'],
    ['Rules', 'totals.ts, hours.ts', '#7a4b78', ['total()', 'isOpen()', 'pickupTimes()'], 'Plain functions in the folder of their feature. No React, no phone, no network. A test needs 2 milliseconds, and the website can use them too.', 'export function total(prices: number[]) {\n  const sum = prices.reduce((a, p) => a + p, 0);\n  return sum >= 10 ? sum * 0.9 : sum;\n}'],
    ['Base', 'src/ui, src/lib', '#b07a12', ['button.tsx', 'theme.ts', 'api.ts', 'money.ts'], 'Knows nothing about bread. You could take it along to your next app.', 'export const money = (n: number) => \'£\' + n.toFixed(2);']
  ];
  VIS.list.push({ lesson: 'rn-structure', after: 'How it works', kind: 'widget', name: 'rn-layers', title: 'Infographic: four layers, one direction' });
  VIS.widgets['rn-layers'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w rn-ly'; host.appendChild(w);
    w.innerHTML = '<div class="rn-ly-g"><div class="st">' + LAY.map(function (l, i) { return '<button type="button" data-k="' + i + '" style="--c:' + l[2] + '"><b>' + l[0] + '</b><small>' + l[1] + '</small><span>' + l[3].map(function (f) { return '<i>' + f + '</i>'; }).join('') + '</span></button>' + (i < 3 ? '<div class="ar">▼ may use</div>' : ''); }).join('') + '</div><div class="de"><h4></h4><p></p><pre></pre><p class="up">▲ Never upwards: a button that knows the basket fits only in this one place.</p></div></div>';
    function show(i) {
      w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-k') === i)); });
      w.querySelector('h4').textContent = LAY[i][0]; w.querySelector('.de p').textContent = LAY[i][4]; w.querySelector('pre').textContent = LAY[i][5];
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(+b.getAttribute('data-k')); }); show(0);
  };

  FW3D.labs.push({
    id: 'rn-pantry-3d', lesson: 'rn-saving', after: 'How it works', kicker: '3D lab · the pantry of the phone', title: 'Which shelf for what?',
    brief: 'Four places to keep things on a phone. Follow a theme, a token, a delivery and a photo to the right place. Then see what happens when everything goes into one box.',
    stats: ['Thing', 'Now at', 'Size'],
    stations: [
      { id: 'app', name: 'YOUR APP', sub: 'wants to keep it', color: C.persimmon, model: 'phone', x: -11, z: 0 },
      { id: 'kv', name: 'SETTINGS', sub: 'AsyncStorage, MMKV', color: C.mustard, model: 'box', x: -1, z: 7 },
      { id: 'safe', name: 'SAFE', sub: 'SecureStore', color: C.plum, model: 'lock', x: 5, z: 3 },
      { id: 'db', name: 'DATABASE', sub: 'SQLite', color: C.teal, model: 'shelf', x: 5, z: -3 },
      { id: 'fs', name: 'FILES', sub: 'expo-file-system', color: C.moss, model: 'crate', x: -1, z: -7 },
      { id: 'srv', name: 'SERVER', sub: 'when there is a signal', color: C.lake, model: 'server', x: 13, z: -3 }
    ],
    tracks: [['app', 'kv'], ['app', 'safe'], ['app', 'db'], ['app', 'fs'], ['fs', 'db'], ['db', 'srv'], ['db', 'app']],
    code: [{ f: 'saving.ts' }, { id: 'a', t: 'await AsyncStorage.setItem(\'theme\', \'dark\')' }, { id: 'b', t: 'await SecureStore.setItemAsync(\'token\', token)' }, { id: 'c', t: 'await db.runAsync(\'UPDATE … WHERE id = ?\', id)' }, { id: 'd', t: 'new File(Paths.document, \'proof-7.jpg\')' }, { id: 'e', t: 'setItem(\'deliveries\', JSON.stringify(all300))' }],
    scenarios: [
      { key: 'small', label: 'A theme and a token', tone: 'ok', item: 'Thing', steps: [
        { at: 'app', pk: 'req', tag: 'dark', result: '4 letters', title: '"Dark mode, please"', text: 'Small, with a name, and no secret.' },
        { at: 'kv', pk: 'res', tag: 'theme: dark', result: '4 letters', title: 'Into the settings', text: 'One text for each name. MMKV would even answer at once.', lines: ['a'] },
        { at: 'app', pk: 'req', tag: 'token', result: '200 letters', title: 'Then somebody signs in', text: 'The token is like a key to the account.', from: 'kv' },
        { at: 'safe', pk: 'res', tag: '🔑', result: '200 letters', title: 'Into the safe', text: 'The keychain or keystore of the phone locks it with a key of its own.', lines: ['b'] } ] },
      { key: 'van', label: 'A delivery with a photo', tone: 'ok', item: 'Thing', steps: [
        { at: 'app', pk: 'req', tag: 'photo', result: '2 MB', title: 'The driver takes a photo as proof', text: 'And ticks the delivery as done.' },
        { at: 'fs', pk: 'req', tag: 'proof-7.jpg', result: '2 MB', title: 'The photo becomes a file', text: 'In the folder "document", which the system does not empty.', lines: ['d'] },
        { at: 'db', pk: 'req', tag: 'done = 1', result: '1 row', title: 'The database gets one row', text: 'With the file name, not with the photo. The outbox entry is in the same transaction.', lines: ['c'] },
        { at: 'srv', pk: 'res', tag: 'later', result: '1 row', title: 'When the van leaves the tunnel', text: 'The outbox is worked off. The driver did not have to wait.' } ] },
      { key: 'one', label: 'All in one text', tone: 'bad', item: 'Thing', steps: [
        { at: 'app', pk: 'req', tag: '1 tick', result: '1 tick', title: 'The driver ticks one delivery', text: 'The app keeps all 300 as one long text.' },
        { at: 'kv', pk: 'stuck', tag: '300 deliveries', result: '3 MB', title: 'Everything is written again', text: 'Every tick writes 3 MB. The app stutters.', lines: ['e'], pop: { kind: 'red', t: 'Flow broken: the text is only half there', p: 'The battery died in the middle of writing. A database changes one row, and a transaction is done completely or not at all.', fix: 'van' } } ] }
    ]
  });

  FW3D.labs.push({
    id: 'rn-native-3d', lesson: 'rn-native', after: 'Under the hood', kicker: '3D lab · JavaScript meets native', title: 'The way to the label printer',
    brief: 'Follow printer.print(\'Rye loaf\', 2) from your component to the paper, and the answer back. Then try a phone whose build is older than your JavaScript.',
    stats: ['Call', 'Now at', 'Language'],
    stations: [
      { id: 'js', name: 'YOUR SCREEN', sub: 'React', color: C.persimmon, model: 'phone', x: -12, z: 0 },
      { id: 'ts', name: 'INDEX.TS', sub: 'one face for both', color: C.mustard, model: 'book', x: -6, z: 0 },
      { id: 'jsi', name: 'EXPO MODULES', sub: 'finds it, translates', color: C.plum, model: 'gate', x: 0, z: 0 },
      { id: 'swift', name: 'SWIFT', sub: 'on the iPhone', color: C.lake, model: 'gears', x: 6, z: 5 },
      { id: 'kotlin', name: 'KOTLIN', sub: 'on Android', color: C.teal, model: 'gears', x: 6, z: -5 },
      { id: 'dev', name: 'PRINTER', sub: 'LabelKit', color: C.moss, model: 'press', x: 12, z: 0 }
    ],
    tracks: [['js', 'ts'], ['ts', 'jsi'], ['jsi', 'swift'], ['jsi', 'kotlin'], ['swift', 'dev'], ['kotlin', 'dev'], ['dev', 'swift'], ['swift', 'jsi'], ['jsi', 'js']],
    code: [{ f: 'on the way' }, { id: 'a', t: 'await printer.print(\'Rye loaf\', 2)' }, { id: 'b', t: 'requireNativeModule(\'LabelPrinter\')' }, { id: 'c', t: 'AsyncFunction("print") { (text: String, copies: Int) in' }, { id: 'd', t: 'AsyncFunction("print") Coroutine { text: String, copies: Int ->' }, { id: 'e', t: 'sendEvent("onPaperLow", ["labelsLeft": 5])' }],
    scenarios: [
      { key: 'ios', label: 'On an iPhone', tone: 'ok', item: 'Call', steps: [
        { at: 'js', pk: 'req', tag: 'print()', result: 'TypeScript', title: 'A tap on "Print label"', text: 'Your component calls a normal function with await.', lines: ['a'] },
        { at: 'ts', pk: 'req', tag: 'print()', result: 'TypeScript', title: 'One face for both systems', text: 'The types say: a text and a number go in, a Promise comes out.', lines: ['b'] },
        { at: 'jsi', pk: 'req', tag: '"Rye loaf", 2', result: 'C++', title: 'Over the border', text: 'The text becomes a String of Swift, the 2 becomes an Int. No JSON, no letters back and forth.' },
        { at: 'swift', pk: 'req', tag: 'String, Int', result: 'Swift', title: 'Your Swift function', text: 'It runs beside your JavaScript, which goes on working.', lines: ['c'] },
        { at: 'dev', pk: 'req', tag: '2 labels', result: 'Swift', title: 'LabelKit prints', text: 'This takes two seconds.' },
        { at: 'swift', pk: 'res', tag: '5 left', result: 'Swift', title: 'Paper is running low', text: 'The module sends an event, without being asked.', lines: ['e'] },
        { at: 'jsi', pk: 'res', tag: 'done', result: 'C++', title: 'Back over the border', text: 'The Promise is fulfilled.' },
        { at: 'js', pk: 'res', tag: '✓', result: 'TypeScript', title: '"Two labels printed"', text: 'If LabelKit had thrown an error, you would now be in catch.', lines: ['a'] } ] },
      { key: 'android', label: 'On Android', tone: 'ok', item: 'Call', steps: [
        { at: 'js', pk: 'req', tag: 'print()', result: 'TypeScript', title: 'The same line of code', text: 'Your component does not know which phone it is on.', lines: ['a'] },
        { at: 'ts', pk: 'req', tag: 'print()', result: 'TypeScript', title: 'The same face', text: 'Same name, same types.', lines: ['b'] },
        { at: 'jsi', pk: 'req', tag: '"Rye loaf", 2', result: 'C++', title: 'Over the border', text: 'This time into the types of Kotlin.' },
        { at: 'kotlin', pk: 'req', tag: 'String, Int', result: 'Kotlin', title: 'Your Kotlin function', text: 'A coroutine: it may wait without blocking anybody.', lines: ['d'] },
        { at: 'dev', pk: 'res', tag: '2 labels', result: 'Kotlin', title: 'LabelKit prints', text: 'The other library, the same paper.' } ] },
      { key: 'old', label: 'The build is too old', tone: 'bad', item: 'Call', steps: [
        { at: 'js', pk: 'req', tag: 'print()', result: 'TypeScript', title: 'New JavaScript', text: 'It came with Metro or with an update over the air.', lines: ['a'] },
        { at: 'ts', pk: 'warn', tag: 'LabelPrinter?', result: 'TypeScript', title: 'It looks for the native half', text: 'The name is right.', lines: ['b'] },
        { at: 'jsi', pk: 'stuck', tag: 'not here', result: 'C++', title: 'This build has no such module', text: 'The app on the phone was built before you wrote the module.', pop: { kind: 'red', t: 'Flow broken: Cannot find native module \'LabelPrinter\'', p: 'Native code comes only with a new build: npx expo run:ios. For older apps, use requireOptionalNativeModule and say what does not work yet.', fix: 'ios' } } ] }
    ]
  });
})();
