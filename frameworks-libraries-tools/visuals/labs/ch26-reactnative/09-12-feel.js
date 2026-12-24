// 26.9 to 26.12 · the trip of a link, restyle the menu, one screen on two phones, and the trip of a tap
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWFLOW.labs.push({
    id: 'rn-link-flow', lesson: 'rn-navigation', after: 'Under the hood', kicker: 'Step by step · from a message to a screen', title: 'Where does the link go?',
    brief: 'A message says "Your rye loaf is ready", with a link to the website of the bakery. Follow it through the phone, step by step, also when somebody is not signed in or has no app.',
    w: 900, h: 420,
    nodes: [
      { id: 'msg', x: 15, y: 175, w: 165, h: 70, label: 'Tap on the link', sub: '…example/bread/2', color: '#7a4a8c', shape: 'pill' },
      { id: 'sys', x: 235, y: 175, w: 165, h: 70, label: 'iOS or Android', sub: 'whose link is it?', color: '#3f7ea6' },
      { id: 'web', x: 235, y: 320, w: 165, h: 70, label: 'Website', sub: 'in the browser', color: '#6f7f3a' },
      { id: 'proof', x: 235, y: 25, w: 165, h: 70, label: 'File on the server', sub: 'this app is ours', color: '#b07a12' },
      { id: 'router', x: 460, y: 175, w: 165, h: 70, label: 'Expo Router', sub: 'file for /bread/2?', color: '#c0522e' },
      { id: 'guard', x: 460, y: 25, w: 165, h: 70, label: 'Stack.Protected', sub: 'signed in?', color: '#a8495a' },
      { id: 'screen', x: 710, y: 175, w: 170, h: 70, label: 'bread/[id].tsx', sub: 'id is "2"', color: '#17807a' },
      { id: 'signin', x: 710, y: 25, w: 170, h: 70, label: 'sign-in.tsx', sub: 'the way in', color: '#a8495a' },
      { id: 'none', x: 710, y: 320, w: 170, h: 70, label: '+not-found.tsx', sub: 'a friendly answer', color: '#8a5a34' }
    ],
    edges: [{ from: 'msg', to: 'sys' }, { from: 'proof', to: 'sys' }, { from: 'sys', to: 'web' }, { from: 'sys', to: 'router' }, { from: 'router', to: 'guard' }, { from: 'router', to: 'screen' }, { from: 'guard', to: 'signin' }, { from: 'router', to: 'none' }],
    steps: [
      { title: 'When the app was installed', text: 'The phone read a small file on littleoven.example. It says: links to this site may be opened by this app. Nobody else can claim that.', on: ['proof', 'sys'], go: [['proof', 'sys']] },
      { title: 'A tap on the link', text: 'It is a normal web address. The phone looks in its list: this one belongs to the bakery app.', on: ['msg', 'sys'], go: [['msg', 'sys']] },
      { title: 'No app on this phone?', text: 'Then the same link opens the website. That is the advantage over littleoven://bread/2, which would do nothing at all.', on: ['sys', 'web'], go: [['sys', 'web']] },
      { title: 'The app starts', text: 'Expo Router gets the address and compares it with your files. There is bread/[id].tsx, so 2 is the id.', on: ['sys', 'router'], go: [['sys', 'router']] },
      { title: 'Is this person allowed?', text: 'The screen lies inside of Stack.Protected. The guard is asked first.', on: ['router', 'guard'], go: [['router', 'guard']] },
      { title: 'Not signed in', text: 'For the router, the bread page does not exist now. The first allowed screen is the sign-in.', on: ['guard', 'signin'], go: [['guard', 'signin']] },
      { title: 'Signed in', text: 'The screen opens and loads bread 2. Below it, the anchor has put the tabs, so "back" leads to the menu.', on: ['router', 'screen'], go: [['router', 'screen']] },
      { title: 'A wrong link', text: '…example/pizza fits no file. +not-found.tsx says so, and offers the way to the start.', on: ['router', 'none'], go: [['router', 'none']] },
      { title: 'Without the file on the server', text: 'The phone does not know that the link belongs to the app. It opens the browser, although the app is installed. Nine of ten "deep link does not work" have this reason.', on: ['msg', 'sys', 'web'], bad: ['proof'], go: [['msg', 'sys'], ['sys', 'web']] }
    ]
  });

  /* --------------------------------------------------------------- 26.10 restyle the menu */
  var SKINS = { Paper: [['#efe4d2', '#fbf4e8', '#3a2a1c', '#5c4a38'], ['#241b14', '#35291f', '#f3e8d8', '#cbb99f']], Rye: [['#e3d3bb', '#f1e4cf', '#33241a', '#584431'], ['#1f1812', '#2f251c', '#efe2cd', '#c3b091']], Sage: [['#dfe0cb', '#f0eedd', '#2b3126', '#4d5644'], ['#1a201a', '#2a322a', '#e9ecdb', '#b7bfa8']] };
  var ACC = { Crust: ['#a8481c', '#e39a6b'], Moss: ['#45603f', '#a3c294'], Berry: ['#8f3550', '#e59ab0'], Butter: ['#d9a441', '#e8c275'] };
  function bright(h) { var v = [1, 3, 5].map(function (i) { var x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  function ratio(a, b) { a = bright(a); b = bright(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
  VIS.list.push({ lesson: 'rn-look', after: 'Under the hood', kind: 'widget', name: 'rn-restyle', title: 'Lab: restyle the menu' });
  VIS.widgets['rn-restyle'] = function (host) {
    var st = { skin: 'Paper', acc: 'Crust', on: 'Light', round: 14, text: 1, fixed: false };
    var w = document.createElement('div'); w.className = 'fw-w rn-re'; host.appendChild(w);
    w.innerHTML = '<p>One theme, two phones: light and dark. Change the names in the theme, and make sure that everything stays readable. Try the <b>Butter</b> accent, then the largest text with fixed heights.</p><div class="rn-re-c"></div><div class="rn-re-g"><div data-n="0"></div><div data-n="1"></div><pre></pre></div><div class="sw-ap-say" aria-live="polite"></div>';
    function group(name, key, list, now) { return '<span class="g"><i>' + name + '</i>' + list.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o[1] + '" aria-pressed="' + (String(o[1]) === String(now)) + '">' + o[0] + '</button>'; }).join('') + '</span>'; }
    function same(o) { return Object.keys(o).map(function (k) { return [k, k]; }); }
    function draw() {
      w.querySelector('.rn-re-c').innerHTML = group('Colours', 'skin', same(SKINS), st.skin) + group('Accent', 'acc', same(ACC), st.acc) + group('Words on it', 'on', [['Light', 'Light'], ['Dark', 'Dark']], st.on) + group('Corners', 'round', [['4', 4], ['14', 14], ['24', 24]], st.round) + group('Text', 'text', [['Normal', 1], ['Large', 1.35], ['Largest', 1.8]], st.text) + group('Button', 'fixed', [['minHeight: 44', false], ['height: 44', true]], st.fixed);
      var bad = [];
      [0, 1].forEach(function (n) {
        var c = SKINS[st.skin][n], a = ACC[st.acc][n], on = (st.on === 'Light') === (n === 0) ? '#fff6e8' : '#2a1a0e', f = function (x) { return Math.round(x * st.text) + 'px'; }, r1 = ratio(c[2], c[1]), r2 = ratio(c[3], c[1]), r3 = ratio(on, a), who = n ? 'dark' : 'light';
        if (r3 < 4.5) bad.push('In ' + who + ' mode, the words on the button have ' + r3.toFixed(1) + ' to 1. They need 4.5.');
        w.querySelector('[data-n="' + n + '"]').innerHTML = '<div class="p" style="background:' + c[0] + ';color:' + c[2] + '"><b style="font-size:' + f(17) + '">Good morning</b>' + [['Rye loaf', '£4.80'], ['Croissant', '£2.40']].map(function (b, i) {
          return '<div class="cd" style="background:' + c[1] + ';border-radius:' + st.round + 'px"><span style="font-size:' + f(14) + '"><b>' + b[0] + '</b><em style="color:' + c[3] + '">' + b[1] + '</em></span>' + (i ? '' : '<span class="bt" style="background:' + a + ';color:' + on + ';border-radius:' + Math.min(st.round, 22) + 'px;font-size:' + f(14) + ';' + (st.fixed ? 'height:34px;overflow:hidden' : 'min-height:34px') + '">Add to my basket</span>') + '</div>';
        }).join('') + '</div><dl>' + [['ink on card', r1], ['soft on card', r2], ['onAccent on accent', r3]].map(function (x) { return '<dt>' + x[0] + '</dt><dd class="' + (x[1] < 4.5 ? 're-no' : 're-ok') + '">' + x[1].toFixed(1) + ' ' + (x[1] < 4.5 ? '✗' : '✓') + '</dd>'; }).join('') + '</dl>';
      });
      var L = SKINS[st.skin][0], D = SKINS[st.skin][1], A = ACC[st.acc];
      w.querySelector('pre').textContent = 'const light = {\n  bg: \'' + L[0] + '\',\n  card: \'' + L[1] + '\',\n  ink: \'' + L[2] + '\',\n  soft: \'' + L[3] + '\',\n  accent: \'' + A[0] + '\',\n};\nconst dark = {\n  bg: \'' + D[0] + '\',\n  card: \'' + D[1] + '\',\n  ink: \'' + D[2] + '\',\n  soft: \'' + D[3] + '\',\n  accent: \'' + A[1] + '\',\n};\nconst radius = ' + st.round + ';';
      if (st.fixed && st.text > 1.3) bad.push('height: 44 cuts off the words on the button. minHeight lets it grow.');
      w.querySelector('.sw-ap-say').innerHTML = bad.length ? '<b>Not yet.</b> ' + bad.join(' ') : '<b>Readable everywhere.</b> All pairs have at least 4.5 to 1, and nothing is cut off.';
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
      st[k] = k === 'fixed' ? v === 'true' : k === 'round' || k === 'text' ? +v : v; draw();
      var n = w.querySelector('[data-k="' + k + '"][data-v="' + v + '"]'); if (n) n.focus({ preventScroll: true });
    });
    draw();
  };

  /* --------------------------------------------------------------- 26.11 one screen, two phones */
  var TWO = [
    ['Switch', '<span class="r">Slice the bread<i class="sw-i on"></i></span><span class="r">Offers<i class="sw-i"></i></span>', '<span class="r">Slice the bread<i class="sw-a on"></i></span><span class="r">Offers<i class="sw-a"></i></span>', '<Switch label="Slice the bread" value={sliced} onValueChange={setSliced} />', 'The same line of code. SwiftUI draws the left one, Jetpack Compose the right one.', 'Expo UI'],
    ['Tab bar', '<span class="tb i"><u>🥐<s>Menu</s></u><u>🧺<s>Basket</s></u><u>👤<s>Me</s></u></span>', '<span class="tb a"><u class="on">🥐<s>Menu</s></u><u>🧺<s>Basket</s></u><u>👤<s>Me</s></u></span>', '<NativeTabs>…</NativeTabs>', 'On the iPhone a floating bar, like glass. On Android a wide bar, with a pill behind the active icon.', 'Expo Router'],
    ['Back', '<span class="hd i">‹ Menu<b>Rye loaf</b></span><span class="nt">👉 swipe from the left edge</span>', '<span class="hd a">←<b>Rye loaf</b></span><span class="nt">👉 swipe from either edge 👈</span>', '<Stack.Screen options={{ title: \'Rye loaf\' }} />', 'The Stack does both. Never add a back arrow to the content: on Android, the phone always has its own way back.', 'Expo Router'],
    ['Question', '<span class="al i"><b>Cancel this order?</b><span><u>Keep it</u><u class="d">Cancel order</u></span></span>', '<span class="al a"><b>Cancel this order?</b><span><u>No</u><u>Yes</u></span></span>', 'Alert.alert(\'Cancel this order?\', undefined, buttons)', 'One call, two looks. Choose the words for each side with Platform.select.', 'React Native'],
    ['Date', '<span class="dt i">Pick-up<em>24 Dec</em><em>8:00</em></span>', '<span class="dt a">Pick-up<em>24/12/2026 📅</em></span>', '<DateTimePicker value={date} mode="date" onValueChange={(_, d) => setDate(d)} />', 'Small fields on the left, a calendar in the middle of the screen on the right. Both know leap years and every language.', 'Expo UI'],
    ['Sheet', '<span class="sh i"><i></i><b>Opening hours</b>Monday to Saturday, 6 to 18</span>', '<span class="sh a"><i></i><b>Opening hours</b>Monday to Saturday, 6 to 18</span>', '<BottomSheet isPresented={open} onDismiss={close}>…</BottomSheet>', 'Down with a finger on both. On Android, also with the back gesture.', 'Expo UI'],
    ['Touch', '<span class="to i">Add to basket</span><span class="nt">gets lighter while it is pressed</span>', '<span class="to a">Add to basket<i></i></span><span class="nt">a wave runs out from the finger</span>', '<Pressable android_ripple={{ color: \'#d9b98a\' }} style={({ pressed }) => pressed && ios && s.dim}>', 'Android people expect the wave (ripple). iPhone people do not know it.', 'React Native'],
    ['Letters', '<span class="le i">Fresh at 6 <small>San Francisco</small></span>', '<span class="le a">Fresh at 6 <small>Roboto</small></span>', 'fontFamily: undefined', 'If you name no font, each phone takes its own. Your brand font is better only for headings.', 'React Native']
  ];
  VIS.list.push({ lesson: 'rn-platforms', after: 'Under the hood', kind: 'widget', name: 'rn-two-phones', title: 'Lab: one screen, two phones' });
  VIS.widgets['rn-two-phones'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w rn-two'; host.appendChild(w);
    w.innerHTML = '<div class="fl-cmp-t" role="tablist">' + TWO.map(function (p, i) { return '<button type="button" role="tab" data-k="' + i + '" style="--c:' + ['#c0522e', '#17807a', '#7a4b78', '#b07a12'][i % 4] + '">' + p[0] + '</button>'; }).join('') + '</div><div class="rn-two-g"><figure><figcaption>iPhone</figcaption><div class="ph"></div></figure><figure><figcaption>Android</figcaption><div class="ph a"></div></figure></div><pre></pre><div class="sw-ap-say" aria-live="polite"></div>';
    function show(i) {
      var p = TWO[i], ph = w.querySelectorAll('.ph');
      w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-k') === i)); });
      ph[0].innerHTML = p[1]; ph[1].innerHTML = p[2]; w.querySelector('pre').textContent = p[3]; w.querySelector('.sw-ap-say').innerHTML = '<b>' + p[5] + '</b> ' + E(p[4]);
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(+b.getAttribute('data-k')); }); show(0);
  };

  /* --------------------------------------------------------------- 26.12 the trip of a tap */
  FW3D.labs.push({
    id: 'rn-tap-3d', lesson: 'rn-inside', after: 'Under the hood', kicker: '3D lab · two threads', title: 'From a finger to a new picture',
    brief: 'Follow one tap on "Add" through both threads. Then see what happens when the kitchen (JavaScript) is busy, and when an old value is changed in place of a new one.',
    stats: ['Tap', 'Thread', 'Time'],
    stations: [
      { id: 'glass', name: 'SCREEN', sub: 'finger and picture', color: C.lake, model: 'phone', x: -12, z: 0 },
      { id: 'ui', name: 'UI THREAD', sub: 'draws and feels', color: C.teal, model: 'desk', x: -5, z: 5 },
      { id: 'js', name: 'HERMES', sub: 'runs your onPress', color: C.mustard, model: 'gears', x: 3, z: 6 },
      { id: 'react', name: 'REACT', sub: 'compares old and new', color: C.plum, model: 'scale', x: 10, z: 2 },
      { id: 'fabric', name: 'FABRIC', sub: 'its own copy of the screen', color: C.persimmon, model: 'shelf', x: 4, z: -5 },
      { id: 'yoga', name: 'YOGA', sub: 'places the boxes', color: C.moss, model: 'crate', x: -4, z: -5 }
    ],
    tracks: [['glass', 'ui'], ['ui', 'js'], ['js', 'react'], ['react', 'fabric'], ['fabric', 'yoga'], ['yoga', 'glass']],
    code: [{ f: 'basket.tsx' }, { id: 'a', t: '<Pressable onPress={add}>' }, { id: 'b', t: 'const add = () => setBasket([...basket, bread]);' }, { id: 'x', t: 'const add = () => { basket.push(bread); setBasket(basket); };' }, { id: 'c', t: '<Text>{basket.length} in the basket</Text>' }],
    scenarios: [
      { key: 'ok', label: 'A normal tap', tone: 'ok', item: 'Tap', steps: [
        { at: 'glass', pk: 'req', tag: 'finger down', result: '0 ms', title: 'A finger touches "Add"', text: 'The phone reports it to the UI thread.' },
        { at: 'ui', pk: 'req', tag: 'press!', result: '1 ms', title: 'Which view is it?', text: 'The UI thread finds the button and tells the JavaScript thread. Then it goes on drawing.', lines: ['a'] },
        { at: 'js', pk: 'req', tag: 'onPress()', result: '2 ms', title: 'Your function runs', text: 'Hermes calls add(). It makes a new list and gives it to setBasket.', lines: ['b'] },
        { at: 'react', pk: 'req', tag: '2 → 3', result: '4 ms', title: 'What has changed?', text: 'React calls the component again and compares. Only one text is different.', lines: ['c'] },
        { at: 'fabric', pk: 'req', tag: 'text 7', result: '5 ms', title: 'A new version of the copy', text: 'Fabric takes over everything that is the same and replaces one text.' },
        { at: 'yoga', pk: 'req', tag: '"3" fits', result: '6 ms', title: 'Does anything move?', text: 'Yoga calculates only what can have changed. Then the orders go to the UI thread.' },
        { at: 'glass', pk: 'res', tag: '3', result: '8 ms', title: 'The new picture', text: 'All changes appear at once, in the next picture. 8 milliseconds: for a person, that is immediately.', lines: ['c'] } ] },
      { key: 'busy', label: 'The kitchen is busy', tone: 'warn', item: 'Tap', steps: [
        { at: 'glass', pk: 'req', tag: 'finger down', result: '0 ms', title: 'A tap, during a long calculation', text: 'The app is just sorting 5,000 orders.' },
        { at: 'ui', pk: 'req', tag: 'press!', result: '1 ms', title: 'The counter is awake', text: 'The UI thread takes the tap and passes it on. Scrolling still works.', lines: ['a'] },
        { at: 'js', pk: 'stuck', tag: 'wait…', result: '900 ms', title: 'The kitchen does not answer', text: 'Hermes does one thing at a time. The tap waits in the queue.',
          pop: { kind: 'warn', t: 'The app does not answer for 900 ms', p: 'The person taps again, and again. All taps are kept and arrive together: three breads. Split the work into small pieces, or let the server sort.', fix: 'ok' } } ] },
      { key: 'same', label: 'The same list again', tone: 'bad', item: 'Tap', steps: [
        { at: 'glass', pk: 'req', tag: 'finger down', result: '0 ms', title: 'A tap on "Add"', text: 'Nothing special so far.' },
        { at: 'ui', pk: 'req', tag: 'press!', result: '1 ms', title: 'Passed on', text: 'To the JavaScript thread, as always.', lines: ['a'] },
        { at: 'js', pk: 'warn', tag: 'push', result: '2 ms', title: 'The old list is changed', text: 'The bread is in the list. But it is still the same list.', lines: ['x'] },
        { at: 'react', pk: 'stuck', tag: 'same as before', result: '3 ms', title: 'React sees no difference', text: 'It compares: old list, new list, the same object. So there is nothing to do.', lines: ['x'],
          pop: { kind: 'red', t: 'Flow broken: no new picture', p: 'The bread is in the basket, but the screen still says 2. Always make a new list: setBasket([...basket, bread]).', fix: 'ok' } } ] }
    ]
  });
})();
