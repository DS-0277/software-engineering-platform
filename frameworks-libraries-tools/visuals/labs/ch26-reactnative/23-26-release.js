// 26.23 to 26.26 · find the failing test, read the start-up timeline, one project and two stores, a fix reaches the phone
(function () {
  var C = FW3D.C;

  /* ----------------------------------------------------------- 26.23 find the failing test */
  var LABEL = ' accessibilityLabel="Add Croissant"', FIND = "await screen.findByText('Saved')";
  FWIDE.labs.push({
    id: 'rn-test-ide', lesson: 'rn-testing', after: 'How it works', kicker: 'Simulated VS Code · npx jest --watch', title: 'Find the failing test',
    brief: 'Three tests, and not all of them are right. Read the output below: one failure is a mistake in the app, one is a button that nobody can find, and one is a mistake in the test itself.',
    ide: 'vscode', project: 'bakery-app', device: 'iPhone', labels: { preview: 'The component', sim: 'The component' },
    files: [
      { name: 'basket.tsx', code: [
        "import { useState } from 'react';",
        "import { Pressable, Text, View } from 'react-native';",
        "import { save } from './storage';",
        '',
        '// Delivery is free from £10 on.',
        'export function Basket() {',
        '  const [sum, setSum] = useState(5);',
        '  const [saved, setSaved] = useState(false);',
        '',
        '  async function add() {',
        '    setSum(sum + 5);',
        '    await save(sum + 5);',
        '    setSaved(true);',
        '  }',
        '',
        '  const free = {{free}};',
        '  return (',
        '    <View>',
        '      <Pressable accessibilityRole="button"{{label}} onPress={add}>',
        '        <Text>＋</Text>',
        '      </Pressable>',
        "      <Text>{free ? 'Free delivery' : 'Delivery £2.50'}</Text>",
        '      {saved && <Text>Saved</Text>}',
        '    </View>',
        '  );',
        '}'].join('\n') },
      { name: 'basket.test.tsx', code: [
        "import { fireEvent, render, screen } from '@testing-library/react-native';",
        "import { Basket } from './basket';",
        '',
        "const plus = () => screen.getByRole('button', { name: 'Add Croissant' });",
        '',
        "test('£5: delivery costs money', async () => {",
        '  await render(<Basket />);',
        "  expect(screen.getByText('Delivery £2.50')).toBeOnTheScreen();",
        '});',
        '',
        "test('£10: delivery is free', async () => {",
        '  await render(<Basket />);',
        '  await fireEvent.press(plus());',
        "  expect(screen.getByText('Free delivery')).toBeOnTheScreen();",
        '});',
        '',
        "test('says when it is saved', async () => {",
        '  await render(<Basket />);',
        '  await fireEvent.press(plus());',
        '  expect({{saved}}).toBeOnTheScreen();',
        '});'].join('\n') },
      { name: 'storage.ts' }, { name: 'package.json' }
    ],
    slots: {
      free: { options: ['sum > 10', 'sum >= 10', 'sum > 0'], value: 'sum > 10' },
      label: { options: [' /* no name */', LABEL, ' testID="plus"'], value: ' /* no name */' },
      saved: { options: ["screen.getByText('Saved')", FIND, "screen.queryByText('Saved')"], value: "screen.getByText('Saved')" }
    },
    init: function () { return { sum: 5, saved: false }; },
    onChange: function (s) { s.sum = 5; s.saved = false; },
    tap: function (s, a) { if (a === 'add') { s.sum += 5; s.saved = true; } },
    results: function (s) {
      var none = s.v.label === LABEL ? null : "Unable to find an element with role: button, name: Add Croissant";
      return [
        ['£5: delivery costs money', s.v.free === 'sum > 0' ? 'Unable to find an element with text: Delivery £2.50   basket.test.tsx:8' : null],
        ['£10: delivery is free', none ? none + '   basket.test.tsx:13' : s.v.free === 'sum > 10' ? 'Unable to find an element with text: Free delivery   basket.test.tsx:14' : null],
        ['says when it is saved', none ? none + '   basket.test.tsx:19' : s.v.saved === FIND ? null : s.v.saved.indexOf('query') >= 0 ? 'received value must be a host element. Received: null   basket.test.tsx:20' : 'Unable to find an element with text: Saved   basket.test.tsx:20']
      ];
    },
    screen: function (s) {
      var free = s.v.free === 'sum > 10' ? s.sum > 10 : s.v.free === 'sum > 0' ? s.sum > 0 : s.sum >= 10;
      return '<div class="ph-status"></div><div class="ph-body" style="padding:14px;display:grid;gap:12px;align-content:start"><b style="font-size:21px">Basket £' + s.sum + '</b><span class="ph-btn" data-tap="add" style="font-size:22px">＋</span><span>' + (free ? 'Free delivery' : 'Delivery £2.50') + '</span>' + (s.saved ? '<span class="ph-muted">Saved</span>' : '') + '</div>';
    },
    log: function (s) {
      var r = this.results(s), bad = r.filter(function (x) { return x[1]; }).length;
      return [(bad ? 'FAIL' : 'PASS') + '  ./basket.test.tsx'].concat(r.map(function (x) { return (x[1] ? '  ✕ ' : '  ✓ ') + x[0] + (x[1] ? '   ' + x[1] : ''); }), ['Tests: ' + (bad ? bad + ' failed, ' : '') + (3 - bad) + ' passed, 3 total']);
    },
    missions: [
      { text: 'Give the button a name that people and tests can find', done: function (s) { return s.v.label === LABEL; } },
      { text: 'Repair the rule: free from £10 on', done: function (s) { return s.v.free === 'sum >= 10'; } },
      { text: 'The test must wait until "Saved" appears. Then all three pass', done: function (s) { return s.v.label === LABEL && s.v.free === 'sum >= 10' && s.v.saved === FIND; } }
    ],
    solution: [{ set: { label: LABEL } }, { set: { free: 'sum >= 10' } }, { set: { saved: FIND } }]
  });

  /* ------------------------------------------------------------- 26.24 the start, as a timeline */
  VIS.list.push({ lesson: 'rn-performance', after: 'Under the hood', kind: 'widget', name: 'rn-start', title: 'Read the timeline: why does the start take so long?' });
  VIS.widgets['rn-start'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w rn-rc rn-st'; host.appendChild(w);
    var fix = { less: false, saved: false, both: false, small: false };
    var FIX = [['less', 'Remove two large libraries'], ['both', 'Ask for both at the same time'], ['small', 'Smaller pictures'], ['saved', 'Show the saved menu first']];
    function parts() {
      var l = fix.less ? 0.5 : 1.0, t1 = 0.5 + l, t2 = t1 + 0.4, menu = fix.both ? t2 : t2 + 0.6, end = menu + 1.1, pics = fix.small ? 0.2 : 0.9;
      var list = [['System starts the app', 0, 0.5, '#5c6f86'], ['Hermes loads your code', 0.5, l, '#a8481c'], ['First components', t1, 0.4, '#7a4a8c'], ['Who is signed in?', t2, 0.6, '#b07a12'], ['Get the menu', menu, 1.1, '#1d766f'], ['Unpack the pictures', end, pics, '#a8495a']];
      return { list: list, tap: fix.saved ? t2 : end + pics, all: end + pics };
    }
    function draw() {
      var p = parts(), X = function (t) { return 190 + t / 5 * 430; }, s = '';
      for (var i = 0; i <= 5; i++) s += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="24" y2="232" stroke="#dcc8a6"/><text x="' + X(i) + '" y="250" text-anchor="middle" font-size="13" fill="#5c4a38">' + i + ' s</text>';
      p.list.forEach(function (b, k) { var y = 32 + k * 33; s += '<text x="180" y="' + (y + 17) + '" text-anchor="end" font-size="13.5" fill="#3a2a1c">' + b[0] + '</text><rect x="' + X(b[1]).toFixed(1) + '" y="' + y + '" width="' + (b[2] / 5 * 430).toFixed(1) + '" height="24" rx="5" fill="' + b[3] + '"/><text x="' + (X(b[1] + b[2]) + 6).toFixed(1) + '" y="' + (y + 17) + '" font-size="12.5" fill="#5c4a38">' + b[2].toFixed(1) + '</text>'; });
      s += '<line x1="' + X(p.tap) + '" x2="' + X(p.tap) + '" y1="20" y2="232" stroke="#3f5b4b" stroke-width="3"/><text x="' + X(p.tap) + '" y="14" text-anchor="' + (p.tap > 4 ? 'end' : 'middle') + '" font-size="13.5" font-weight="700" fill="#33513f">first tap works: ' + p.tap.toFixed(1) + ' s</text>';
      w.innerHTML = '<div class="rn-rc-b"></div><svg viewBox="0 0 640 256" role="img" aria-label="Timeline of the start. The first tap works after ' + p.tap.toFixed(1) + ' seconds">' + s + '</svg><p></p>';
      FIX.forEach(function (f) { var e = document.createElement('button'); e.type = 'button'; e.textContent = (fix[f[0]] ? '✓ ' : '') + f[1]; e.setAttribute('aria-pressed', String(fix[f[0]])); e.onclick = function () { fix[f[0]] = !fix[f[0]]; draw(); w.querySelectorAll('button')[FIX.indexOf(f)].focus(); }; w.querySelector('.rn-rc-b').appendChild(e); });
      var n = FIX.filter(function (f) { return fix[f[0]]; }).length;
      w.querySelector('p').textContent = fix.saved ? 'With the menu of yesterday on the screen, people can start at once. The new one comes while they are reading. The bars behind the line disturb nobody.' : n === 0 ? 'Each bar waits for the one before. Which one would you repair first? Try each repair alone, and compare the green line.' : p.tap <= 3 ? 'Under 3 seconds. Now try the last repair, too.' : 'Better: ' + (4.5 - p.tap).toFixed(1) + ' seconds less. The goal is 3 seconds.';
    }
    draw();
  };

  /* ---------------------------------------------------------------- 26.25 one project, two stores */
  FW3D.labs.push({
    id: 'rn-stores-3d', lesson: 'rn-ship', after: 'How it works', kicker: '3D lab · the way to the stores', title: 'One project, two stores',
    brief: 'Send version 1.0 on its way: once to Apple, once to Google. Then look at what stops most first versions.',
    stats: ['File', 'Now at', 'Signed by'],
    stations: [
      { id: 'proj', name: 'PROJECT', sub: 'one commit', color: C.persimmon, model: 'laptop', x: -12, z: 0 },
      { id: 'eas', name: 'BUILD', sub: 'EAS or your computer', color: C.mustard, model: 'gears', x: -6, z: 0 },
      { id: 'key', name: 'KEYS', sub: 'who are you?', color: C.plum, model: 'lock', x: 0, z: 0 },
      { id: 'asc', name: 'APP STORE CONNECT', sub: 'TestFlight', color: C.lake, model: 'desk', x: 3, z: -6 },
      { id: 'play', name: 'PLAY CONSOLE', sub: 'closed test', color: C.moss, model: 'desk', x: 3, z: 6 },
      { id: 'rev', name: 'REVIEW', sub: 'people and robots', color: C.rose, model: 'gate', x: 8, z: 0 },
      { id: 'ada', name: 'ADA', sub: 'Install', color: C.teal, model: 'phone', x: 13, z: 0 }
    ],
    tracks: [['proj', 'eas'], ['eas', 'key'], ['key', 'asc'], ['key', 'play'], ['asc', 'rev'], ['play', 'rev'], ['rev', 'ada']],
    code: [{ f: 'Terminal' }, { id: 'a', t: 'eas build --platform all --profile production' }, { id: 'b', t: 'eas submit --platform ios --latest' }, { id: 'c', t: 'eas submit --platform android --latest' }, { id: 'd', t: 'cd android && ./gradlew bundleRelease' }],
    scenarios: [
      { key: 'ios', label: 'To Apple', tone: 'ok', item: 'File', steps: [
        { at: 'proj', pk: 'req', tag: 'v1.0', result: '-', title: 'A commit with a tag', text: 'So you can still find out in a year what exactly was sent.' },
        { at: 'eas', pk: 'req', tag: 'v1.0 (12)', result: '-', title: 'The build', text: 'prebuild makes the Xcode project, and Xcode the app. autoIncrement gives it the number 12.', lines: ['a'] },
        { at: 'key', pk: 'req', tag: '.ipa', result: 'you', title: 'Signed', text: 'Certificate, App ID and profile must fit together. EAS takes care of it.' },
        { at: 'asc', pk: 'req', tag: '.ipa', result: 'you', title: 'App Store Connect', text: 'Your own team tests it with TestFlight, without waiting.', lines: ['b'] },
        { at: 'rev', pk: 'req', tag: '.ipa', result: 'you', title: 'The review', text: 'A person signs in with your test account and orders a croissant.' },
        { at: 'ada', pk: 'res', tag: '18 MB', result: 'Apple', title: 'Ada installs it', text: 'She gets only the part that her iPhone needs.' } ] },
      { key: 'and', label: 'To Google', tone: 'ok', item: 'File', steps: [
        { at: 'proj', pk: 'req', tag: 'v1.0', result: '-', title: 'The same commit', text: 'No second project, no copy.' },
        { at: 'eas', pk: 'req', tag: '.aab', result: '-', title: 'An App Bundle', text: 'It has everything for all Android phones. You can also make it yourself, with Gradle.', lines: ['a', 'd'] },
        { at: 'key', pk: 'req', tag: '.aab', result: 'upload key', title: 'Your upload key', text: 'It proves to Google that this file is from you.' },
        { at: 'play', pk: 'req', tag: '.aab', result: 'upload key', title: 'Play Console', text: 'New personal account? Then first 12 people test it, for 14 days.', lines: ['c'] },
        { at: 'rev', pk: 'req', tag: '.aab', result: 'Google', title: 'Google signs', text: 'With the final key, which stays with Google.' },
        { at: 'ada', pk: 'res', tag: '15 MB', result: 'Google', title: 'First to 5 percent', text: 'If the crashes stay low, to everybody.' } ] },
      { key: 'no', label: 'Rejected', tone: 'bad', item: 'File', steps: [
        { at: 'key', pk: 'req', tag: '.ipa', result: 'you', title: 'The build is fine', text: 'Compiled and signed. All tests are green.' },
        { at: 'asc', pk: 'req', tag: '.ipa', result: 'you', title: 'Quickly send it off', text: 'Pictures are there. The field "Sign-in information" stays empty.', lines: ['b'] },
        { at: 'rev', pk: 'stuck', tag: '.ipa', result: 'you', title: 'The reviewer sees a sign-in page', text: 'And nothing else.', pop: { kind: 'red', t: 'Flow broken: rejected, the reviewer cannot sign in', p: 'Add a test account with its password, keep your server running, and explain what is not obvious. Then answer in the same window.', fix: 'ios' } } ] }
    ]
  });

  /* ---------------------------------------------------------------- 26.26 a fix reaches the phone */
  FWFLOW.labs.push({
    id: 'rn-ota-flow', lesson: 'rn-updates', after: 'Under the hood', kicker: 'Step by step · an update over the air', title: 'A fix reaches the phone',
    brief: 'The price is wrong. Follow the repair from your desk to the phones, and see why one phone does not get it.',
    w: 790, h: 376,
    nodes: [
      { id: 'dev', x: 15, y: 155, w: 150, h: 66, label: 'Your repair', sub: '£24.0 → £2.40', color: '#c0522e', shape: 'pill' },
      { id: 'prev', x: 205, y: 20, w: 160, h: 66, label: 'Channel preview', sub: 'your own phone', color: '#7a4a8c' },
      { id: 'prod', x: 205, y: 155, w: 160, h: 66, label: 'Channel production', sub: 'runtime 2.1.0', color: '#3f7ea6' },
      { id: 'roll', x: 415, y: 155, w: 150, h: 66, label: 'Rollout', sub: '10 of 100 phones', color: '#b07a12' },
      { id: 'a', x: 625, y: 20, w: 150, h: 66, label: 'Ada', sub: 'app 2.1.0', color: '#17807a' },
      { id: 'b', x: 625, y: 155, w: 150, h: 66, label: 'Ben', sub: 'app 2.1.0', color: '#17807a' },
      { id: 'c', x: 625, y: 290, w: 150, h: 66, label: 'Cleo', sub: 'app 2.0.0', color: '#5c6f86' },
      { id: 'sen', x: 415, y: 20, w: 150, h: 66, label: 'Crash reports', sub: '99.8% without', color: '#6f7f3a' },
      { id: 'store', x: 205, y: 290, w: 160, h: 66, label: 'The store', sub: 'version 2.1.1', color: '#a8495a' }
    ],
    edges: [{ from: 'dev', to: 'prev' }, { from: 'prev', to: 'prod' }, { from: 'prod', to: 'roll' }, { from: 'roll', to: 'a' }, { from: 'roll', to: 'b' }, { from: 'roll', to: 'c', bad: true }, { from: 'a', to: 'sen' }, { from: 'dev', to: 'store' }, { from: 'store', to: 'c' }],
    steps: [
      { title: 'One line is changed', text: 'Only JavaScript, no new native package. So it can go over the air.', on: ['dev'] },
      { title: 'First to yourself', text: 'eas update --channel preview. You look at it on your own phone, in a real build.', on: ['dev', 'prev'], go: [['dev', 'prev']] },
      { title: 'The same update for production', text: 'eas update:republish takes exactly what you have tried. Nothing is built again.', on: ['prev', 'prod'], go: [['prev', 'prod']] },
      { title: 'Only 10 percent', text: 'If you have overlooked something, 90 of 100 people never notice.', on: ['prod', 'roll'], go: [['prod', 'roll']] },
      { title: 'Ada starts the app', text: 'She still sees the old price. The update loads in the background, and runs at her next start.', on: ['roll', 'a'], go: [['roll', 'a']] },
      { title: 'An hour later', text: 'No new crashes. The source maps for this update are uploaded, so any report would be readable.', on: ['a', 'sen'], go: [['a', 'sen']] },
      { title: 'Now 100 percent', text: 'eas update:edit. Ben gets it, too.', on: ['roll', 'b'], go: [['roll', 'b']] },
      { title: 'Cleo gets nothing', text: 'She still has version 2.0.0. Another native part, another runtime version. This is right: the new code might call something that her app does not have.', on: ['roll'], bad: ['c'], go: [['roll', 'c']] },
      { title: 'The repair also goes to the store', text: 'Version 2.1.1 has it built in. As soon as Cleo updates her app, her price is right as well.', on: ['dev', 'store', 'c'], go: [['dev', 'store'], ['store', 'c']] }
    ]
  });
})();
