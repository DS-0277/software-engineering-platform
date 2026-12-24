// 27.5 to 27.10 · two kitchens, one rule on two phones, a request, the pantry, from tap to state, and who may know whom
(function () {
  var C = FW3D.C;

  /* --------------------------------------------------------------- 27.5 one recipe, two kitchens */
  FW3D.labs.push({
    id: 'km-kitchens-3d', lesson: 'km-expect', after: 'How it works', kicker: '3D lab · expect and actual', title: 'One recipe, two kitchens',
    brief: 'The recipe card in the middle says "tell me the name of the phone". Watch how each kitchen fills the gap while the app is built. Then see what happens if one kitchen forgets, and how a visitor with an interface comes in.',
    stats: ['Building for', 'Now at', 'Result'],
    stations: [
      { id: 'card', name: 'COMMON MAIN', sub: 'expect fun deviceName()', color: C.persimmon, model: 'book', x: -11, z: 0 },
      { id: 'comp', name: 'KOTLIN COMPILER', sub: 'one platform at a time', color: C.plum, model: 'gears', x: -3, z: 0 },
      { id: 'ak', name: 'ANDROID MAIN', sub: 'actual: Build.MODEL', color: C.moss, model: 'bench', x: -3, z: -6 },
      { id: 'ik', name: 'IOS MAIN', sub: 'actual: UIDevice', color: C.lake, model: 'bench', x: -3, z: 6 },
      { id: 'a', name: 'ANDROID APP', sub: 'Pixel 10', color: C.moss, model: 'phone', x: 8, z: -5 },
      { id: 'i', name: 'IPHONE APP', sub: 'iPhone', color: C.lake, model: 'phone', x: 8, z: 5 },
      { id: 'sw', name: 'SWIFT', sub: 'passes an object in', color: C.mustard, model: 'package', x: 12, z: 0 }
    ],
    tracks: [['card', 'comp'], ['ak', 'comp'], ['ik', 'comp'], ['comp', 'a'], ['comp', 'i'], ['sw', 'i']],
    code: [{ f: 'commonMain/Device.kt' }, { id: 'e', t: 'expect fun deviceName(): String' }, { id: 'n', t: 'interface Messenger { fun send(text: String) }' }, { f: 'androidMain' }, { id: 'aa', t: 'actual fun deviceName() = Build.MODEL' }, { f: 'iosMain' }, { id: 'ia', t: 'actual fun deviceName() = UIDevice.currentDevice.name' }],
    scenarios: [
      { key: 'android', label: 'Build for Android', tone: 'ok', item: 'Android', steps: [
        { at: 'card', pk: 'req', tag: 'who has a name?', result: 'open', title: 'The recipe has a gap', text: 'expect says: every platform brings this function.', lines: ['e'] },
        { at: 'ak', pk: 'req', tag: 'Build.MODEL', result: 'found', title: 'The Android kitchen has it', text: 'The compiler looks only into androidMain. It does not even open iosMain.', lines: ['aa'] },
        { at: 'comp', pk: 'res', tag: 'joined', result: 'one function', title: 'Two halves, one function', text: 'In the finished app, nothing is left of expect and actual.' },
        { at: 'a', pk: 'res', tag: '"Pixel 10"', result: 'Pixel 10', title: 'The app runs', text: 'No question at run time, no if for the platform.' } ] },
      { key: 'ios', label: 'Build for the iPhone', tone: 'ok', item: 'iPhone', steps: [
        { at: 'card', pk: 'req', tag: 'who has a name?', result: 'open', title: 'The same recipe', text: 'Not one letter has changed in commonMain.', lines: ['e'] },
        { at: 'ik', pk: 'req', tag: 'UIDevice', result: 'found', title: 'The other kitchen, another oven', text: 'iosMain may use Apple\'s frameworks, from Kotlin.', lines: ['ia'] },
        { at: 'comp', pk: 'res', tag: 'joined', result: 'one function', title: 'Joined again', text: 'This time for the processor of the iPhone.' },
        { at: 'i', pk: 'res', tag: '"iPhone"', result: 'iPhone', title: 'The app runs', text: 'Both phones got a name, each in its own way.' } ] },
      { key: 'forgot', label: 'The iPhone kitchen forgot', tone: 'bad', item: 'iPhone', bad: ['ia'], steps: [
        { at: 'card', pk: 'req', tag: 'who has a name?', result: 'open', title: 'A new line in commonMain', text: 'Somebody added the expect and tried it on Android, where it worked.', lines: ['e'] },
        { at: 'ik', pk: 'warn', tag: 'nothing here', result: '?', title: 'The kitchen is empty', text: 'There is no actual function in iosMain.', lines: ['ia'] },
        { at: 'comp', pk: 'stuck', tag: 'no actual', result: 'stopped', title: 'The compiler stops', text: 'It does not build half an app.', pop: { kind: 'red', t: 'Flow broken: no \'actual\' for the iPhone', p: 'You see it now, and not when a customer taps the button. Write the missing function in iosMain.', fix: 'ios' } } ] },
      { key: 'iface', label: 'With an interface', tone: 'ok', item: 'iPhone', steps: [
        { at: 'card', pk: 'req', tag: 'I need a Messenger', result: 'open', title: 'The recipe asks for a helper', text: 'It describes what the helper can do, and not who it is.', lines: ['n'] },
        { at: 'comp', pk: 'req', tag: 'fine', result: 'builds', title: 'The compiler is content', text: 'An interface needs no second half while building.' },
        { at: 'sw', pk: 'req', tag: 'AppleMessenger', result: 'passed in', title: 'Swift brings the helper', text: 'For Swift, the interface is a protocol. The iPhone team writes the class itself.' },
        { at: 'i', pk: 'res', tag: 'send(…)', result: 'works', title: 'The shared code uses it', text: 'In a test, you pass in a fake helper. With expect, you could not.' } ] }
    ]
  });

  /* --------------------------------------------------------------- 27.6 one rule, two phones */
  var CENT = [['Cinnamon bun', 325], ['Pretzel', 145], ['Rye roll', 85]];
  function eur(c) { return '€' + Math.floor(c / 100) + '.' + ('0' + c % 100).slice(-2); }
  VIS.list.push({ lesson: 'km-models', after: 'The problem', kind: 'widget', name: 'km-rule', title: 'Lab: one bag, two prices' });
  VIS.widgets['km-rule'] = function (host) {
    var n = [3, 4, 1], shared = false, w = document.createElement('div'); w.className = 'fw-w km-rule'; host.appendChild(w);
    w.innerHTML = '<p>From six pieces on, there is 10 % off. Change the bag until the two phones disagree. Then switch to the shared rule.</p><div class="km-rule-b"></div><label class="km-rule-t"><input type="checkbox"> Both apps call the shared rule</label><div class="km-rule-g"></div><p class="km-rule-s" role="status"></p>';
    function draw() {
      w.querySelector('.km-rule-b').innerHTML = CENT.map(function (c, i) { return '<div><span><b>' + c[0] + '</b> ' + eur(c[1]) + '</span><button type="button" data-i="' + i + '" data-d="-1" aria-label="One ' + c[0] + ' less">−</button><output>' + n[i] + '</output><button type="button" data-i="' + i + '" data-d="1" aria-label="One ' + c[0] + ' more">+</button></div>'; }).join('');
      var all = n[0] + n[1] + n[2], off = all >= 6, full = 0, lines = 0;
      n.forEach(function (k, i) { var line = k * CENT[i][1]; full += line; lines += off ? Math.round(line * 0.9) : line; });
      var once = off ? full - Math.floor((full * 10 + 50) / 100) : full, a = shared ? once : lines, b = once;
      function phone(cls, name, code, sum) { return '<section class="' + cls + '"><h4>' + name + '</h4><pre>' + code + '</pre><div class="sum"><span>' + all + ' pieces</span><b>' + eur(sum) + '</b></div></section>'; }
      w.querySelector('.km-rule-g').innerHTML = phone('a', 'Android', shared ? 'total(lines)' : 'lines.sumOf {\n  round(it.cents * 0.9)\n}', a) + phone('i', 'iPhone', shared ? 'total(lines: lines)' : 'let full = lines.sum()\nround(full * 0.9)', b);
      w.classList.toggle('bad', a !== b);
      w.querySelector('.km-rule-s').innerHTML = shared ? '<b>One rule, one price.</b> Whatever the bag contains, the two phones agree, because there is only one calculation.' : a !== b ? '<b>The same bag, and ' + Math.abs(a - b) + ' cent difference.</b> Android rounds each line. The iPhone rounds the sum. Both developers read the same sentence: "10 % off".' : 'Both prices are equal, this time. Try other numbers.';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; var i = +b.getAttribute('data-i'); n[i] = Math.max(0, Math.min(12, n[i] + +b.getAttribute('data-d'))); draw(); });
    w.querySelector('input').addEventListener('change', function (e) { shared = e.target.checked; draw(); });
    draw();
  };

  /* --------------------------------------------------------------- 27.7 a request */
  FWFLOW.labs.push({
    id: 'km-request-flow', lesson: 'km-ktor', after: 'Under the hood', kicker: 'Step by step · one request, two phones', title: 'From client.get("menu") to a result',
    brief: 'Follow one request through the shared code, out through the engine of the phone, and back again. The last steps show the four ways in which it can go wrong.',
    w: 900, h: 430,
    nodes: [
      { id: 'vm', x: 15, y: 180, w: 150, h: 70, label: 'ViewModel', sub: 'wants the menu', color: '#c0522e' },
      { id: 'repo', x: 205, y: 180, w: 150, h: 70, label: 'Repository', sub: 'shared', color: '#c0522e' },
      { id: 'ktor', x: 395, y: 180, w: 150, h: 70, label: 'Ktor client', sub: 'shared', color: '#c0522e' },
      { id: 'ok', x: 585, y: 60, w: 150, h: 70, label: 'OkHttp', sub: 'on Android', color: '#6f7f3a' },
      { id: 'dar', x: 585, y: 300, w: 150, h: 70, label: 'URLSession', sub: 'on the iPhone', color: '#3f7ea6' },
      { id: 'srv', x: 765, y: 180, w: 125, h: 70, label: 'Server', sub: 'GET /menu', color: '#7a4a8c', shape: 'cloud' },
      { id: 'json', x: 395, y: 330, w: 150, h: 70, label: 'JSON → BunDto', sub: 'serialization', color: '#b07a12', shape: 'doc' },
      { id: 'res', x: 205, y: 330, w: 150, h: 70, label: 'MenuResult', sub: 'Ready or a reason', color: '#17807a', shape: 'pill' }
    ],
    edges: [{ from: 'vm', to: 'repo' }, { from: 'repo', to: 'ktor' }, { from: 'ktor', to: 'ok' }, { from: 'ktor', to: 'dar' }, { from: 'ok', to: 'srv' }, { from: 'dar', to: 'srv' }, { from: 'ktor', to: 'json' }, { from: 'json', to: 'res' }, { from: 'res', to: 'vm' }],
    steps: [
      { title: 'The screen needs the menu', text: 'The ViewModel calls repository.load(). It does not know if the answer comes from a server or from the phone.', on: ['vm', 'repo'], go: [['vm', 'repo']] },
      { title: 'The repository asks the client', text: 'client.get("menu"). Address, waiting time and login were decided once, when the client was made.', on: ['repo', 'ktor'], go: [['repo', 'ktor']] },
      { title: 'On Android, OkHttp takes over', text: 'The engine is the only part that differs. It keeps the connection open for the next request.', on: ['ktor', 'ok', 'srv'], go: [['ktor', 'ok'], ['ok', 'srv']] },
      { title: 'On the iPhone, URLSession does', text: 'So Apple\'s rules for networks apply, for example "no http without s". Your code is the same.', on: ['ktor', 'dar', 'srv'], go: [['ktor', 'dar'], ['dar', 'srv']] },
      { title: 'The answer is text', text: 'kotlinx.serialization reads the JSON and fills the BunDto objects. Fields that it does not know are skipped.', on: ['ktor', 'json'], go: [['ktor', 'json']] },
      { title: 'Your own model, and a result', text: 'The repository makes Bun out of BunDto, and packs the list into Ready.', on: ['json', 'res', 'vm'], go: [['json', 'res'], ['res', 'vm']] },
      { title: 'Broken: no connection', text: 'The engine can\'t reach anybody. Result: Offline. Show the saved menu and a small line.', on: ['ktor', 'dar'], bad: ['srv'], go: [['ktor', 'dar']] },
      { title: 'Broken: the server says 503', text: 'It has too much to do. This is the one case where another try after a short pause makes sense.', on: ['ktor'], bad: ['srv'] },
      { title: 'Broken: a field has another name', text: 'cents is now price_cents. The JSON doesn\'t fit any more, and no number of tries helps. Report it to yourselves, and show a kind message.', on: ['ktor'], bad: ['json'], go: [['ktor', 'json']] },
      { title: 'Not broken: the screen was closed', text: 'The coroutine is cancelled, and the engine drops the request. That is not an error. Nobody needs a message.', on: ['vm', 'repo', 'ktor'] }
    ]
  });

  /* --------------------------------------------------------------- 27.8 the pantry */
  FW3D.labs.push({
    id: 'km-pantry-3d', lesson: 'km-saving', after: 'How it works', kicker: '3D lab · the shared pantry', title: 'Which shelf keeps it?',
    brief: 'Four things want to be kept: a setting, an order, a login token, and the menu while there is no connection. Watch where each one goes, and what happens to a secret on the wrong shelf.',
    stats: ['What', 'Now at', 'Result'],
    stations: [
      { id: 'app', name: 'SHARED CODE', sub: 'the repository', color: C.persimmon, model: 'desk', x: -11, z: 0 },
      { id: 'ds', name: 'DATASTORE', sub: 'a few small values', color: C.mustard, model: 'box', x: -2, z: -6 },
      { id: 'room', name: 'ROOM', sub: 'tables and questions', color: C.teal, model: 'shelf', x: -2, z: 0 },
      { id: 'safe', name: 'THE SAFE', sub: 'Keystore, Keychain', color: C.plum, model: 'lock', x: -2, z: 6 },
      { id: 'a', name: 'ANDROID FOLDER', sub: 'from the Context', color: C.moss, model: 'phone', x: 8, z: -5 },
      { id: 'i', name: 'IPHONE FOLDER', sub: 'from NSFileManager', color: C.lake, model: 'phone', x: 8, z: 5 },
      { id: 'net', name: 'SERVER', sub: 'if there is a connection', color: C.walnut, model: 'cloud', x: -11, z: 6 }
    ],
    tracks: [['app', 'ds'], ['app', 'room'], ['app', 'safe'], ['ds', 'a'], ['room', 'a'], ['room', 'i'], ['safe', 'i'], ['net', 'app']],
    code: [{ f: 'commonMain' }, { id: 'd', t: 'store.edit { it[DARK] = true }' }, { id: 'o', t: 'orderDao.save(OrderRow(1042, "Rye bread", 480))' }, { id: 't', t: 'tokenSafe.write(token)' }, { id: 'x', t: 'store.edit { it[TOKEN] = token }' }, { id: 'm', t: 'menuDao.all()   // a Flow' }],
    scenarios: [
      { key: 'set', label: 'A setting', tone: 'ok', item: 'Dark mode', steps: [
        { at: 'app', pk: 'req', tag: 'dark = true', result: 'chosen', title: 'Somebody switches to dark', text: 'One value, yes or no.', lines: ['d'] },
        { at: 'ds', pk: 'req', tag: 'write', result: 'written', title: 'DataStore writes it safely', text: 'It writes a new file and then swaps it, so a crash in between can\'t destroy the old one.' },
        { at: 'a', pk: 'res', tag: 'bakery.preferences_pb', result: 'kept', title: 'One small file', text: 'The same format on both phones. Only the folder differs.' } ] },
      { key: 'order', label: 'An order', tone: 'ok', item: 'Order 1042', steps: [
        { at: 'app', pk: 'req', tag: 'order 1042', result: 'new', title: 'A new order', text: 'There are two hundred others already, and people search in them.', lines: ['o'] },
        { at: 'room', pk: 'req', tag: 'INSERT', result: 'a row', title: 'Room puts a row into the table', text: 'And it tells everybody who listens to the list.' },
        { at: 'i', pk: 'res', tag: 'bakery.db', result: 'kept', title: 'A database file on the iPhone', text: 'With the bundled SQLite, a query gives the same answer as on Android.' } ] },
      { key: 'token', label: 'A login token', tone: 'ok', item: 'Token', steps: [
        { at: 'app', pk: 'req', tag: 'token', result: 'secret', title: 'A secret', text: 'With it, somebody could order in your name.', lines: ['t'] },
        { at: 'safe', pk: 'req', tag: 'encrypted', result: 'locked', title: 'The system has a safe', text: 'Keychain on the iPhone, a key in the Keystore on Android. Behind one small interface.' },
        { at: 'i', pk: 'res', tag: 'only for this app', result: 'safe', title: 'Other apps can\'t open it', text: 'A backup of the phone doesn\'t give it away either.' } ] },
      { key: 'offline', label: 'No connection', tone: 'ok', item: 'Menu', steps: [
        { at: 'room', pk: 'res', tag: 'menu of yesterday', result: 'shown', title: 'First the shelf', text: 'The screen shows what is there, at once.', lines: ['m'] },
        { at: 'net', pk: 'warn', tag: 'no answer', result: 'shown', title: 'The server can\'t be reached', text: 'That is all right. Nothing on the screen disappears.' },
        { at: 'app', pk: 'res', tag: '"from yesterday"', result: 'honest', title: 'One line tells the truth', text: 'When the connection is back, the new menu goes to the shelf first, and from there to the screen.' } ] },
      { key: 'wrong', label: 'The token in DataStore', tone: 'bad', item: 'Token', bad: ['x'], steps: [
        { at: 'app', pk: 'req', tag: 'token', result: 'secret', title: 'It is quicker this way', text: 'DataStore is there already, and it is one line.', lines: ['x'] },
        { at: 'ds', pk: 'warn', tag: 'plain text', result: 'readable', title: 'A normal file', text: 'Nothing in it is encrypted.' },
        { at: 'a', pk: 'stuck', tag: 'copied', result: 'stolen', title: 'The file is in a backup', text: 'Whoever has the backup has the login.', pop: { kind: 'red', t: 'Flow broken: a secret in a normal file', p: 'Use the safe of the system for tokens and passwords, and DataStore for things that anybody may read.', fix: 'token' } } ] }
    ]
  });

  /* --------------------------------------------------------------- 27.9 tap to state */
  FWFLOW.labs.push({
    id: 'km-state-flow', lesson: 'km-viewmodel', after: 'How it works', kicker: 'Step by step · one ViewModel, two screens', title: 'From a tap to a new picture',
    brief: 'Somebody taps "Add" on an iPhone. Follow the tap down into the shared code, and the new state back up. Then see what happens if nobody owns the ViewModel.',
    w: 900, h: 420,
    nodes: [
      { id: 'sw', x: 15, y: 40, w: 165, h: 70, label: 'SwiftUI screen', sub: 'iPhone', color: '#3f7ea6' },
      { id: 'co', x: 15, y: 300, w: 165, h: 70, label: 'Compose screen', sub: 'Android', color: '#6f7f3a' },
      { id: 'vm', x: 270, y: 170, w: 170, h: 74, label: 'BagViewModel', sub: 'add("rye")', color: '#c0522e' },
      { id: 'rule', x: 520, y: 170, w: 160, h: 74, label: 'Bag', sub: 'rules and total', color: '#b07a12' },
      { id: 'repo', x: 730, y: 170, w: 155, h: 74, label: 'Repository', sub: 'saves the bag', color: '#17807a', shape: 'drum' },
      { id: 'st', x: 270, y: 325, w: 170, h: 74, label: 'StateFlow', sub: 'BagState(3 pieces)', color: '#a8495a', shape: 'pill' },
      { id: 'own', x: 270, y: 20, w: 170, h: 74, label: 'The owner', sub: 'when does it end?', color: '#7a4a8c' }
    ],
    edges: [{ from: 'sw', to: 'vm' }, { from: 'co', to: 'vm' }, { from: 'vm', to: 'rule' }, { from: 'rule', to: 'repo' }, { from: 'vm', to: 'st' }, { from: 'st', to: 'sw', bend: -60 }, { from: 'st', to: 'co' }, { from: 'own', to: 'vm' }],
    steps: [
      { title: 'A tap on "Add"', text: 'The screen calls vm.add("rye"). It does not calculate anything itself.', on: ['sw', 'vm'], go: [['sw', 'vm']] },
      { title: 'The rule decides', text: 'The ViewModel asks the Bag. It is the sixth piece, so 10 % are taken off.', on: ['vm', 'rule'], go: [['vm', 'rule']] },
      { title: 'It is saved', text: 'In viewModelScope, without holding up the screen.', on: ['rule', 'repo'], go: [['rule', 'repo']] },
      { title: 'One new state', text: 'A completely new BagState with list, total and canOrder. The old one is not changed.', on: ['vm', 'st'], go: [['vm', 'st']] },
      { title: 'The iPhone draws it', text: 'SwiftUI gets the new value and changes only what is different.', on: ['st', 'sw'], go: [['st', 'sw']] },
      { title: 'And Android would do the same', text: 'collectAsStateWithLifecycle() in the Compose screen. The way below is identical.', on: ['co', 'vm', 'st'], go: [['co', 'vm'], ['st', 'co']] },
      { title: 'The screen is closed', text: 'The owner calls clear. viewModelScope ends, and with it everything that was still loading.', on: ['own', 'vm'], go: [['own', 'vm']] },
      { title: 'Broken: nobody owns it', text: 'In SwiftUI there is no owner by itself. The ViewModel lives on after the screen is gone, and asks the server again and again.', on: ['vm', 'repo'], bad: ['own'] }
    ]
  });

  /* --------------------------------------------------------------- 27.10 who may know whom */
  var LAYERS = [['ui', '#d9622b', ['BagViewModel', 'MenuScreen']], ['data', '#17807a', ['MenuRepository', 'BunDto', 'HttpClient']], ['domain', '#b07a12', ['Bag', 'checkPickup()']], ['platform', '#7a4b78', ['TokenSafe', 'IosDatabasePath']]];
  var MAY = {
    'ui>domain': 'Fine. A ViewModel works with Bag and its rules.', 'data>domain': 'Fine. The repository turns a BunDto into a Bun, so it must know Bun.', 'ui>data': 'Common in small apps. In larger ones, the ViewModel knows only an interface of the repository, which lives in domain.',
    'domain>ui': 'No. A price rule that knows a screen can\'t be tested alone, and SwiftUI screens could not use it.', 'domain>data': 'No. Then the rules would depend on Ktor and on the server. Turn it round: data knows domain.', 'domain>platform': 'No. A rule gets values. Whoever calls it can ask the phone.',
    'data>ui': 'No. A repository doesn\'t know who looks at its data. It offers a Flow, and screens listen.', 'platform>domain': 'Fine, but rarely needed. An actual should do one small thing.', 'platform>ui': 'No. Platform code answers questions. It does not steer screens.', 'platform>data': 'Only to fulfil an interface that data has defined, such as DatabasePath.',
    'ui>platform': 'Better not directly. Let a ViewModel use the interface, so that a test can pass in a fake.', 'data>platform': 'Yes, through an interface: "give me the folder", "give me the token".'
  };
  VIS.list.push({ lesson: 'km-structure', after: 'How it works', kind: 'widget', name: 'km-layers', title: 'Infographic: who may know whom?' });
  VIS.widgets['km-layers'] = function (host) {
    var a = 'ui', b = 'domain', w = document.createElement('div'); w.className = 'fw-w km-lay'; host.appendChild(w);
    w.innerHTML = '<p>Choose who imports, then who is imported. The answer is below.</p><div class="km-lay-g"></div><div class="km-lay-s" role="status"></div>';
    function draw() {
      function col(side, now) { return '<section><h4>' + (side === 'a' ? 'This layer…' : '…wants to use this one') + '</h4>' + LAYERS.map(function (l) { return '<button type="button" data-s="' + side + '" data-l="' + l[0] + '" aria-pressed="' + (now === l[0]) + '" style="--c:' + l[1] + '"><b>' + l[0] + '</b><span>' + l[2].join(', ') + '</span></button>'; }).join('') + '</section>'; }
      w.querySelector('.km-lay-g').innerHTML = col('a', a) + col('b', b);
      var t = a === b ? 'Inside one layer, everything may know each other. If it gets confusing, split it by topic.' : MAY[a + '>' + b], no = /^No\./.test(t);
      w.querySelector('.km-lay-s').className = 'km-lay-s ' + (no ? 'no' : /^(Better|Common|Only)/.test(t) ? 'hm' : 'ok'); w.querySelector('.km-lay-s').innerHTML = '<b>' + a + (no ? ' ✕ ' : ' → ') + b + '</b><span>' + t + '</span>';
    }
    w.addEventListener('click', function (e) { var x = e.target.closest('[data-l]'); if (!x) return; if (x.getAttribute('data-s') === 'a') a = x.getAttribute('data-l'); else b = x.getAttribute('data-l'); draw(); });
    draw();
  };
})();
