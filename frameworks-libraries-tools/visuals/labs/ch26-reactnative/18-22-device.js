// 26.18 to 26.22 · two threads race, the trip of a push, a cake on the lock screen, from a sentence to an order, one app on many devices
(function () {
  var C = FW3D.C;

  /* ------------------------------------------------------- 26.18 who moves the bread? */
  var CURVES = {
    timing: { t: 'withTiming', c: 'x.value = withTiming(1, { duration: 900 });', f: function (t) { t = Math.min(1, t / 0.9); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; } },
    spring: { t: 'withSpring', c: 'x.value = withSpring(1);', f: function (t) { return 1 - Math.exp(-2.6 * t) * Math.cos(5.2 * t); } },
    seq: { t: 'withSequence', c: 'x.value = withSequence(withTiming(0.4), withTiming(1));', f: function (t) { return t < 0.45 ? 0.4 * Math.sin(t / 0.45 * Math.PI / 2) : Math.min(1, 0.4 + 0.6 * (1 - Math.cos(Math.min(1, (t - 0.45) / 0.7) * Math.PI)) / 2); } }
  };
  VIS.list.push({ lesson: 'rn-motion', after: 'Under the hood', kind: 'widget', name: 'rn-race', title: 'Animation timeline: two threads race' });
  VIS.widgets['rn-race'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w rn-rc'; host.appendChild(w);
    w.innerHTML = '<div class="rn-rc-b"></div><pre></pre><svg viewBox="0 0 640 250" role="img" aria-label="Position over time, for the UI thread and for setState"><rect x="50" y="12" width="570" height="200" rx="8" fill="#f8efdf"/><rect class="busy" y="12" height="200" fill="#e7b9a4" opacity="0"/><text class="busyt" y="206" font-size="13" fill="#7c2b1c" opacity="0">JavaScript is busy</text>' +
      '<g font-size="13" fill="#5c4a38"><text x="42" y="200" text-anchor="end">start</text><text x="42" y="66" text-anchor="end">goal</text><text x="50" y="236">0 s</text><text x="335" y="236" text-anchor="middle">0.75 s</text><text x="620" y="236" text-anchor="end">1.5 s</text></g><path class="js" fill="none" stroke="#a8481c" stroke-width="3"/><path class="ui" fill="none" stroke="#1d766f" stroke-width="3" stroke-dasharray="7 5"/><circle class="pj" r="6" fill="#a8481c"/><circle class="pu" r="6" fill="#1d766f"/></svg>' +
      '<div class="lane"><b style="color:#17615b">UI thread, with Reanimated</b><span><i class="du">🥐</i></span></div><div class="lane"><b style="color:#8f3b14">JavaScript thread, with setState</b><span><i class="dj">🥐</i></span></div><p></p>';
    var kind = 'spring', busy = true, raf = 0, box = w.querySelector('.rn-rc-b');
    function b(text, on, fn) { var e = document.createElement('button'); e.type = 'button'; e.textContent = text; e.setAttribute('aria-pressed', String(on)); e.onclick = fn; box.appendChild(e); }
    function ui(t) { return CURVES[kind].f(t); }
    // while JavaScript is busy, setState changes nothing; afterwards the bread jumps to where it should be
    function js(t) { var k = Math.floor(t * 30) / 30; if (busy && t > 0.12 && t < 0.65) k = 0.1; return CURVES[kind].f(k); }
    function X(t) { return 50 + t / 1.5 * 570; } function Y(v) { return 195 - v * 135; }
    function path(f) { var d = ''; for (var i = 0; i <= 300; i++) { var t = i / 200; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); } return d; }
    function at(t) {
      [['u', ui], ['j', js]].forEach(function (p) { var v = p[1](t), c = w.querySelector('.p' + p[0]); c.setAttribute('cx', X(t)); c.setAttribute('cy', Y(v)); w.querySelector('.d' + p[0]).style.left = 'calc((100% - 34px) * ' + (v * 0.82).toFixed(4) + ')'; });
    }
    function play() { cancelAnimationFrame(raf); var t0 = performance.now(); (function f() { var t = (performance.now() - t0) / 1500 * 1.5; at(Math.min(1.5, t)); if (t < 1.5 && document.contains(w)) raf = requestAnimationFrame(f); })(); }
    function draw() {
      box.innerHTML = ''; Object.keys(CURVES).forEach(function (k) { b(CURVES[k].t, k === kind, function () { kind = k; draw(); play(); }); }); b(busy ? '✓ JavaScript is busy' : 'JavaScript is busy', busy, function () { busy = !busy; draw(); play(); }); b('▶ Play again', false, play);
      w.querySelector('pre').textContent = CURVES[kind].c; w.querySelector('.ui').setAttribute('d', path(ui)); w.querySelector('.js').setAttribute('d', path(js));
      var r = w.querySelector('.busy'), t = w.querySelector('.busyt'); r.setAttribute('x', X(0.12)); r.setAttribute('width', X(0.65) - X(0.12)); r.setAttribute('opacity', busy ? 0.55 : 0); t.setAttribute('x', X(0.12) + 8); t.setAttribute('opacity', busy ? 1 : 0);
      w.querySelector('p').textContent = busy ? 'The menu is being sorted, for half a second. The red line stands still and then jumps. The green one does not notice anything.' : 'With nothing else to do, both look almost the same. That is why the problem does not show on your desk.';
    }
    draw(); at(1.5);
  };

  FWFLOW.labs.push({
    id: 'rn-push-flow', lesson: 'rn-device', after: 'Under the hood', kicker: 'Step by step · the trip of a push', title: '"Your bread is ready"',
    brief: 'Follow a message from the bakery to a locked phone, and a tap back into the right screen.',
    w: 900, h: 400,
    nodes: [
      { id: 'app', x: 15, y: 20, w: 165, h: 66, label: 'Your app', sub: '"Tell me when ready"', color: '#c0522e', shape: 'pill' },
      { id: 'perm', x: 15, y: 165, w: 165, h: 66, label: 'Permission', sub: 'allow, or not', color: '#7a4a8c' },
      { id: 'server', x: 260, y: 20, w: 165, h: 66, label: 'Your server', sub: 'keeps the token', color: '#3f7ea6' },
      { id: 'oven', x: 260, y: 165, w: 165, h: 66, label: 'Bakery', sub: '1042 is ready', color: '#b07a12' },
      { id: 'expo', x: 500, y: 20, w: 165, h: 66, label: 'Expo', sub: 'push service', color: '#17807a' },
      { id: 'apple', x: 720, y: 20, w: 165, h: 66, label: 'Apple or Google', sub: 'APNs or FCM', color: '#6f7f3a' },
      { id: 'phone', x: 720, y: 165, w: 165, h: 66, label: 'The phone', sub: 'locked, app closed', color: '#5c6f86' },
      { id: 'screen', x: 500, y: 310, w: 165, h: 66, label: 'Order 1042', sub: '/orders/1042', color: '#c0522e' },
      { id: 'gone', x: 260, y: 310, w: 165, h: 66, label: 'Old token', sub: 'DeviceNotRegistered', color: '#a8495a' }
    ],
    edges: [{ from: 'app', to: 'perm' }, { from: 'app', to: 'server' }, { from: 'oven', to: 'server' }, { from: 'server', to: 'expo' }, { from: 'expo', to: 'apple' }, { from: 'apple', to: 'phone' }, { from: 'phone', to: 'screen' }, { from: 'expo', to: 'gone', bad: true }],
    steps: [
      { title: 'Ada wants a message', text: 'She taps "Tell me when it is ready". Now is the right moment to ask for the permission.', on: ['app', 'perm'], go: [['app', 'perm']] },
      { title: 'The address of this phone', text: 'getExpoPushTokenAsync() returns the token. The app sends it to your server, together with the order.', on: ['app', 'server'], go: [['app', 'server']] },
      { title: 'Ada puts the phone away', text: 'The app is closed. Nothing of your code runs on the phone from here on.', on: ['phone'] },
      { title: 'The bread is ready', text: 'The baker taps "ready". Your server looks for the token of order 1042.', on: ['oven', 'server'], go: [['oven', 'server']] },
      { title: 'One request to Expo', text: 'Token, title, text, and data with the address /orders/1042.', on: ['server', 'expo'], go: [['server', 'expo']] },
      { title: 'On to Apple or Google', text: 'Expo knows which one belongs to this phone, and has the keys of your app for it.', on: ['expo', 'apple'], go: [['expo', 'apple']] },
      { title: 'The phone shows it', text: 'The system does this itself. Your app is still closed.', on: ['apple', 'phone'], go: [['apple', 'phone']] },
      { title: 'A tap', text: 'The app starts, reads data.url from the response, and opens the order. Not the start page.', on: ['phone', 'screen'], go: [['phone', 'screen']] },
      { title: 'If Ada has deleted the app', text: 'Then the answer is "DeviceNotRegistered". Delete this token on your server.', on: ['expo'], bad: ['gone'], go: [['expo', 'gone']] }
    ]
  });

  FW3D.labs.push({
    id: 'rn-lock-3d', lesson: 'rn-widgets', after: 'Under the hood', kicker: '3D lab · the lock screen', title: 'Who updates the cake?',
    brief: 'The Live Activity stands on the lock screen, while your app sleeps. Follow the new state on its way. Then try it with a timer in the app.',
    stats: ['State', 'Now at', 'App'],
    stations: [
      { id: 'app', name: 'YOUR APP', sub: 'starts the activity', color: C.persimmon, model: 'phone', x: -11, z: 0 },
      { id: 'lay', name: 'LAYOUT', sub: "marked with 'widget'", color: C.mustard, model: 'book', x: -4, z: 5 },
      { id: 'lock', name: 'LOCK SCREEN', sub: 'drawn by the system', color: C.plum, model: 'lock', x: 4, z: 5 },
      { id: 'srv', name: 'YOUR SERVER', sub: 'has the token', color: C.lake, model: 'server', x: -4, z: -5 },
      { id: 'apns', name: 'APPLE', sub: 'APNs', color: C.moss, model: 'tower', x: 4, z: -5 },
      { id: 'ada', name: 'ADA', sub: 'one look', color: C.teal, model: 'flag', x: 11, z: 0 }
    ],
    tracks: [['app', 'lay'], ['lay', 'lock'], ['app', 'srv'], ['srv', 'apns'], ['apns', 'lock'], ['lock', 'ada'], ['app', 'lock']],
    code: [{ f: 'order-status.tsx' }, { id: 'a', t: "createLiveActivity('OrderStatus', layout)" }, { id: 'b', t: 'OrderStatus.start({ step, part })' }, { id: 'c', t: 'await live.getPushToken()' }, { id: 'd', t: 'await live.update({ step, part })' }, { id: 'e', t: 'setInterval(() => live.update(…), 60_000)' }],
    scenarios: [
      { key: 'front', label: 'App is open', tone: 'ok', item: 'State', steps: [
        { at: 'app', pk: 'req', tag: 'mixing', result: 'awake', title: 'Ada orders the cake', text: 'start() creates the activity with its first state.', lines: ['b'] },
        { at: 'lay', pk: 'req', tag: 'mixing', result: 'awake', title: 'The layout gets the props', text: 'It runs in a process of its own, without your app.', lines: ['a'] },
        { at: 'lock', pk: 'res', tag: 'mixing', result: 'awake', title: 'On the lock screen', text: 'SwiftUI draws text, picture and bar.' },
        { at: 'app', pk: 'req', tag: 'in the oven', result: 'awake', title: 'A new state', text: 'As long as the app is open, it can call update() itself.', lines: ['d'] },
        { at: 'lock', pk: 'res', tag: 'in the oven', result: 'awake', title: 'It changes at once', text: 'With a small movement, without your doing.' } ] },
      { key: 'sleep', label: 'App is asleep', tone: 'ok', item: 'State', steps: [
        { at: 'app', pk: 'req', tag: 'token', result: 'awake', title: 'The token of this activity', text: 'It is not the normal push token. Each activity has its own.', lines: ['c'] },
        { at: 'srv', pk: 'req', tag: 'token', result: 'asleep', title: 'The server keeps it', text: 'Ada locks the phone. Your app falls asleep.' },
        { at: 'srv', pk: 'req', tag: 'cooling', result: 'asleep', title: 'The cake comes out of the oven', text: 'The baker taps a button. The server knows the new state.' },
        { at: 'apns', pk: 'req', tag: 'cooling', result: 'asleep', title: 'Only the new data', text: 'Apple delivers it to exactly this activity.' },
        { at: 'lock', pk: 'res', tag: 'cooling', result: 'asleep', title: 'The lock screen changes', text: 'Your app has not run for a single moment.' },
        { at: 'ada', pk: 'res', tag: '5 min', result: 'asleep', title: 'Ada looks once', text: 'And puts on her coat.' } ] },
      { key: 'timer', label: 'With a timer', tone: 'bad', item: 'State', steps: [
        { at: 'app', pk: 'req', tag: 'every minute', result: 'awake', title: '"We update it each minute"', text: 'On the desk it works, because the app is open.', lines: ['e'] },
        { at: 'lock', pk: 'warn', tag: 'mixing', result: 'asleep', title: 'Ada locks the phone', text: 'Ten seconds later, the app is frozen.' },
        { at: 'ada', pk: 'stuck', tag: 'mixing', result: 'asleep', title: '"Still mixing, after an hour?"', text: 'The timer stands still, together with the app.', lines: ['e'], pop: { kind: 'red', t: 'Flow broken: nobody updates the lock screen', p: 'In the background, no JavaScript runs. Send getPushToken() to your server, and let it send the new states.', fix: 'sleep' } } ] }
    ]
  });

  FWFLOW.labs.push({
    id: 'rn-ai-flow', lesson: 'rn-ai', after: 'Under the hood', kicker: 'Step by step · AI proposes, people decide', title: 'From a sentence to an order',
    brief: '"Two croissants, but no rye loaf." Follow the sentence through the app, on a phone with a model and on one without.',
    w: 900, h: 390,
    nodes: [
      { id: 'say', x: 15, y: 155, w: 150, h: 66, label: 'A sentence', sub: '"2 croissants, …"', color: '#7a4a8c', shape: 'pill' },
      { id: 'have', x: 200, y: 155, w: 155, h: 66, label: 'Model here?', sub: 'getAvailabilityAsync', color: '#b07a12' },
      { id: 'local', x: 390, y: 20, w: 160, h: 66, label: 'On the phone', sub: 'free, private', color: '#17807a' },
      { id: 'server', x: 390, y: 290, w: 160, h: 66, label: 'Your server', sub: 'holds the key', color: '#3f7ea6' },
      { id: 'big', x: 600, y: 290, w: 160, h: 66, label: 'Large model', sub: 'costs per question', color: '#5c6f86' },
      { id: 'check', x: 600, y: 20, w: 160, h: 66, label: 'Check', sub: 'on the menu? how many?', color: '#6f7f3a' },
      { id: 'person', x: 600, y: 155, w: 160, h: 66, label: '"Is this right?"', sub: 'change, remove', color: '#c0522e' },
      { id: 'order', x: 790, y: 155, w: 95, h: 66, label: 'Order', sub: '£4.80', color: '#c0522e' }
    ],
    edges: [{ from: 'say', to: 'have' }, { from: 'have', to: 'local' }, { from: 'have', to: 'server' }, { from: 'server', to: 'big' }, { from: 'big', to: 'person' }, { from: 'local', to: 'check' }, { from: 'check', to: 'person' }, { from: 'person', to: 'order' }],
    steps: [
      { title: 'Somebody writes a sentence', text: 'The menu with the plus buttons is still there. This is only the shorter way.', on: ['say'] },
      { title: 'First ask: is there a model?', text: 'Newer phones bring one. On others it must first be loaded, or does not exist.', on: ['say', 'have'], go: [['say', 'have']] },
      { title: 'The small model on the phone', text: 'With a schema, it must answer in the form { bread, count }. The sentence does not leave the phone.', on: ['have', 'local'], go: [['have', 'local']] },
      { title: 'Your own code checks', text: 'Is there such a bread? Is the number possible? How many are left? The model does not know this.', on: ['local', 'check'], go: [['local', 'check']] },
      { title: 'It has understood something wrong', text: 'The model says: 2 croissants and 1 rye loaf. It has overlooked the word "no". The form was right, the content was not.', on: ['check'], bad: ['person'], go: [['check', 'person']] },
      { title: 'The person corrects it', text: 'One tap on ✕ and the rye loaf is gone. Because nothing was ordered by itself, nothing bad has happened.', on: ['person'] },
      { title: 'Now it is an order', text: 'With the prices from your database, not from the model.', on: ['person', 'order'], go: [['person', 'order']] },
      { title: 'A phone without a model', text: 'The sentence goes to your server. It checks who asks and how often, and holds the key for the large model.', on: ['have', 'server', 'big'], go: [['have', 'server'], ['server', 'big'], ['big', 'person']] }
    ]
  });

  FW3D.labs.push({
    id: 'rn-many-3d', lesson: 'rn-devices', after: 'How it works', kicker: '3D lab · one app, many devices', title: 'The same screen, five places',
    brief: 'One menu screen travels to different devices. Look at what it asks on the way, and what happens to an app that believes in one size only.',
    stats: ['Screen', 'Now on', 'Width'],
    stations: [
      { id: 'code', name: 'ONE SCREEN', sub: 'index.tsx', color: C.persimmon, model: 'laptop', x: -12, z: 0 },
      { id: 'ask', name: 'HOW WIDE?', sub: 'useWindowDimensions', color: C.mustard, model: 'gate', x: -5, z: 0 },
      { id: 'phone', name: 'PHONE', sub: 'closed', color: C.teal, model: 'phone', x: 1, z: 6 },
      { id: 'fold', name: 'UNFOLDED', sub: 'the same phone', color: C.moss, model: 'book', x: 7, z: 6 },
      { id: 'tab', name: 'TABLET', sub: 'three columns', color: C.lake, model: 'sign', x: 12, z: 0 },
      { id: 'web', name: 'WEBSITE', sub: 'a real address', color: C.plum, model: 'monitor', x: 1, z: -6 },
      { id: 'tv', name: 'TELEVISION', sub: 'remote control', color: C.walnut, model: 'monitor', x: 7, z: -6 }
    ],
    tracks: [['code', 'ask'], ['ask', 'phone'], ['phone', 'fold'], ['ask', 'tab'], ['ask', 'web'], ['web', 'tv'], ['fold', 'tab'], ['ask', 'fold'], ['ask', 'tv'], ['code', 'phone']],
    code: [{ f: 'index.tsx' }, { id: 'a', t: 'const { width } = useWindowDimensions();' }, { id: 'b', t: 'const wide = width >= 600;' }, { id: 'c', t: "<View style={[s.list, wide && s.listWide]}>" }, { id: 'd', t: 'onFocus={() => setFocus(true)}' }, { id: 'e', t: "const W = Dimensions.get('window').width;" }],
    scenarios: [
      { key: 'fold', label: 'Unfolding', tone: 'ok', item: 'Screen', steps: [
        { at: 'code', pk: 'req', tag: 'menu', result: '?', title: 'One screen, one file', text: 'It does not know where it will be shown.' },
        { at: 'ask', pk: 'req', tag: 'width?', result: '360', title: 'It asks for the width', text: 'Not: "Which phone are you?"', lines: ['a', 'b'] },
        { at: 'phone', pk: 'res', tag: '1 column', result: '360', title: 'One column', text: 'Ada searches for "loaf" and taps on the walnut loaf.' },
        { at: 'fold', pk: 'req', tag: '2 columns', result: '660', title: 'She opens the phone', text: 'The app goes on running. React draws again with the new width.', lines: ['a', 'c'] },
        { at: 'fold', pk: 'res', tag: '"loaf"', result: '660', title: 'Nothing is lost', text: 'Search text and bread are still there, because only the styles have changed.' } ] },
      { key: 'big', label: 'Tablet, web and TV', tone: 'ok', item: 'Screen', steps: [
        { at: 'ask', pk: 'req', tag: 'width?', result: '1024', title: 'The same question', text: 'A tablet gives a large answer. With three apps side by side, a small one.', lines: ['a'] },
        { at: 'tab', pk: 'res', tag: '3 columns', result: '1024', title: 'Navigation, list, details', text: 'No second app was needed.' },
        { at: 'web', from: 'ask', pk: 'req', tag: '/bread/3', result: '1280', title: 'A website', text: 'expo export writes real pages. Each screen already has an address.' },
        { at: 'tv', pk: 'warn', tag: 'focus?', result: '960', title: 'On the television', text: 'There is no finger. The remote control moves from element to element.', lines: ['d'] },
        { at: 'tv', pk: 'res', tag: 'green border', result: '960', title: 'The focus is visible', text: 'The same border helps people who use a keyboard on the web.', lines: ['d'] } ] },
      { key: 'one', label: 'Only one size', tone: 'bad', item: 'Screen', steps: [
        { at: 'code', pk: 'req', tag: 'W = 360', result: '360', title: 'The width at the top of the file', text: 'It is read once, when the app starts.', lines: ['e'] },
        { at: 'phone', pk: 'req', tag: '360', result: '360', title: 'On the closed phone, all is well', text: 'So nobody notices it in the test.' },
        { at: 'fold', pk: 'stuck', tag: '360', result: '660', title: 'The phone is opened', text: 'The app still believes in 360. Half of the screen stays empty.', lines: ['e'], pop: { kind: 'red', t: 'Flow broken: the layout does not follow', p: 'Dimensions.get at the top of a file never changes. Use the hook useWindowDimensions inside of the component.', fix: 'fold' } } ] }
    ]
  });
})();
