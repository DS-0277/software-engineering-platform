/* Pictures and small labs of chapter 28 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

KT3D.lab('system-room', { set: 'designstudio', view: { dist: 9, y: 0.9, z: 0.6, pitch: 0.34, yaw: 0.1 },
  actors: { principles: ['t_note', { x: -3.2, z: 0.6, s: 1.7, tint: 'mustard', tag: 'principles', info: ['1. Principles', '"Clear before pretty." Three to five sentences that help with decisions.'] }],
    tokens: ['cards', { x: -1.7, z: 1.4, s: 1.3, tag: 'tokens', info: ['2. Tokens', 'Colours, distances, sizes with names. The smallest agreement.'] }],
    p1: ['t_block', { x: -0.2, z: 1.0, tint: 'teal', tag: 'parts', info: ['3. Parts', 'Button, field, card. In Figma and in the code, with the same names.'] }],
    p2: ['t_block', { x: 0.45, z: 1.35, ry: 0.4, tint: 'persimmon' }], p3: ['t_block', { x: 0.1, y: 0.62, z: 1.1, ry: 0.2, tint: 'gold' }],
    guide: ['t_note', { x: 1.6, z: 1.4, s: 1.7, tint: 'lake', tag: 'guidance', info: ['4. Guidance', 'When to use it, when not, with examples.'] }],
    noor: ['t_person', { x: 2.7, z: 0.9, ry: -0.5, tint: 'plum', tag: 'people', info: ['5. People', 'Somebody answers questions, checks requests and publishes new versions.'] }],
    theo: ['t_person', { x: 3.35, z: 0.5, ry: -0.6, tint: 'moss' }] },
  scenes: [
    { tab: 'The five things', start: ['A small workshop', 'Everything has its place.'], steps: [
      { t: 'Principles', p: 'What do we decide by if two solutions are possible?', do: { principles: { idle: 'glow', hop: 0.3 } } },
      { t: 'Tokens', p: 'The same teal, the same 16 pixels, everywhere.', do: { principles: { idle: 'none' }, tokens: { idle: 'spin' } } },
      { t: 'Parts', p: 'Finished, tested, accessible. Nobody builds the 24th button.', do: { tokens: { idle: 'none' }, p3: { hop: 0.5 }, p1: { idle: 'glow' } } },
      { t: 'Guidance', p: 'Which button when? Without that, everybody uses the prettiest one.', do: { p1: { idle: 'none' }, guide: { idle: 'glow', hop: 0.3 } } },
      { t: 'People', p: 'They listen, repair, say no, and publish. Without them, everything else is out of date in a year.', do: { guide: { idle: 'none' }, noor: { idle: 'nod' }, theo: { idle: 'nod' } } }
    ] },
    { tab: 'Nobody looks after it', start: ['The same workshop, one year later', 'Noor and Theo were needed "for more important things".'], steps: [
      { t: 'The people are gone', p: 'Questions remain without an answer.', do: { noor: { vis: 0, tag: '' }, theo: { vis: 0 } } },
      { t: 'The parts drift', p: 'The app gets a new button. The library doesn\'t.', do: { p1: { x: -1.2, z: 2.2, ry: 0.8, tint: 'red', idle: 'shake' }, p2: { x: 1.2, z: 2.3, ry: 1.2, tint: 'plum' }, p3: { x: 0.2, y: 0, z: 0.4 } } },
      { t: 'Everybody helps themselves', p: 'Every team builds its own again.', do: { guide: { rx: -1.4, y: 0.1 } }, pop: ['red', 'Flow broken', 'A system without people is a museum. After a year, nobody believes it any more.', 'close', 'I see'] }
    ] }
  ] });

UX.lab('token-chain', function (b) {
  var A = { 'teal-700': '#17695f', 'sand-200': '#e8d9ba', 'red-700': '#a5321f' }, S = { accent: 'teal-700', surface: 'sand-200', danger: 'red-700' }, C = { 'button-main-fill': 'accent', 'link-text': 'accent', 'card-fill': 'surface', 'button-danger-fill': 'danger' }, on = 'teal-700', box = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:10px 0' }), art = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), alt = false;
  function chain(a) { var s = Object.keys(S).filter(function (k) { return S[k] === a; }); return { s: s, c: Object.keys(C).filter(function (k) { return s.indexOf(C[k]) >= 0; }) }; }
  function tag(t, sub, hot, col, f) { return el(f ? 'button' : 'div', { type: f ? 'button' : null, onclick: f || null, 'aria-pressed': f ? String(hot) : null, style: 'display:block;width:100%;box-sizing:border-box;text-align:left;font:15px system-ui,sans-serif;color:#2e241b;border:2px solid ' + (hot ? '#17695f' : '#d8c59d') + ';border-radius:10px;padding:8px 10px;margin:6px 0 0;background:' + (hot ? '#d3e5d6' : '#f6ecd8') + (f ? ';cursor:pointer' : '') }, [col ? el('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #7a5637;vertical-align:-2px;margin-right:6px;background:' + col }) : null, el('b', { text: t, style: 'overflow-wrap:anywhere' }), el('span', { text: sub, style: 'display:block;font-size:14px' })]); }
  function draw() { var c = chain(on), col = function (t, k) { return el('div', {}, [el('div', { text: t, style: 'font-weight:700' })].concat(k)); };
    box.replaceChildren(col('1. Paint pots', Object.keys(A).map(function (k) { return tag(k, A[k], k === on, A[k], function () { on = k; draw(); }); })), col('2. Tasks', Object.keys(S).map(function (k) { return tag(k, 'uses ' + S[k], c.s.indexOf(k) >= 0, A[S[k]]); })), col('3. Parts', Object.keys(C).map(function (k) { return tag(k, 'uses ' + C[k], c.c.indexOf(k) >= 0); })));
    art.innerHTML = UX.s('s frame w=320 pad=16 gap=12\n  c frame fill=' + A['sand-200'] + ' pad=14 radius=10 w=fill\n    c1 text "Tern, 10:15" weight=700\n  m frame fill=' + A['teal-700'] + ' pad=12 radius=10 w=fill align=center\n    m1 text "Buy ticket" color=cream weight=700\n  l text "Other sailings" color=' + A['teal-700'] + ' weight=600\n  d frame fill=' + A['red-700'] + ' pad=12 radius=10 w=fill align=center\n    d1 text "Cancel ticket" color=cream weight=700', { rough: true });
    say.innerHTML = '<b>' + on + '</b> is used by the task <b>' + c.s.join(', ') + '</b>, and that by ' + c.c.length + (c.c.length === 1 ? ' part' : ' parts') + '. ' + (alt ? 'You turned the teal into plum: only one value has changed, and the button and the link followed.' : ''); }
  var t = UX.seg(['teal-700 is teal', 'Turn it into plum'], function (i) { alt = !!i; A['teal-700'] = i ? '#5c3559' : '#17695f'; draw(); }, 'Change'); [t, box, art, say].forEach(function (x) { b.appendChild(x); }); t.go(0);
});

BENCH.judge('rename-lab', {
items: [
  { q: '"red", for "Delete" and for errors', options: [['"tomato"', 'Prettier, but still a colour.'], ['"danger"', 'Stays right, even if the red becomes orange one day.'], ['"red-2"', 'And what was wrong with number 1?']], answer: 1 },
  { q: '"big-box", for the card of a sailing', options: [['"sailing-card"', 'What it is. Everybody understands it at once.'], ['"box-340"', 'And on the tablet, it\'s 480.'], ['"noor-card"', 'Who\'s Noor? the next team will ask.']], answer: 0 },
  { q: '"button-left", for "Back" on the machine', options: [['"button-second"', 'Describes its importance, not its place.'], ['"button-bottom-left"', 'Even more exact, even sooner wrong.'], ['"button-grey"', 'At night, it isn\'t.']], answer: 0 },
  { q: '"font-17", for running text', options: [['"font-medium"', 'Between what and what?'], ['"body"', 'The usual word for running text. May have 17 or 18.'], ['"font-seventeen"', 'Now in letters.']], answer: 1 },
  { q: '"banner-storm", for all messages at the top', options: [['"message", with the kinds "info", "warning", "error"', 'The storm is only one case.'], ['"banner-yellow"', 'The colour again.'], ['"banner-storm-2"', 'For the second storm?']], answer: 0 }
],
end: 'The question every time: what stays true if the look, the place or the cause changes?'
});

UX.hot('component-card', {
screen: 's frame w=480 pad=16 gap=14\n  h text "Message" size=24 weight=700\n  a frame fill=peach border=persimmon radius=10 pad=14 gap=8 w=fill\n    a0 frame dir=row gap=10 align=center w=fill\n      a1 icon name=warn size=24 color=red\n      a2 text "The 10:15 isn\'t sailing" weight=700 w=fill\n      a4 icon name=close size=20 alt="Close"\n    a3 text "Wind force 8. Your ticket is also valid at 14:00."\n    a5 button "Change ticket" kind=second\n  k frame dir=row gap=8 wrap=yes w=fill\n    k1 frame fill=sky pad="6 12" radius=8\n      k2 text "Info" size=15\n    k3 frame fill=mint pad="6 12" radius=8\n      k4 text "Success" size=15\n    k5 frame fill=butter pad="6 12" radius=8\n      k6 text "Warning" size=15\n    k7 frame fill=peach pad="6 12" radius=8\n      k8 text "Error" size=15\n  l text "Title: up to 60 characters. Text: up to 160." size=15 color=soft\n  r text "role=alert, focus stays where it is" size=15 color=soft',
parts: { a1: ['Icon', 'One for each kind. Never only the colour.'], a2: ['Title', 'Required. Says what has happened, in one sentence.'], a3: ['Text', 'Optional. What does it mean for me?'], a4: ['Close', 'Optional. Not for errors that one still has to repair.'], a5: ['Action', 'At most <b>one</b>, as button "second".'], k: ['Kinds', 'Four variants. Not "important", "very important" and "really very important".'], l: ['Limits', 'What if it\'s longer? It breaks and grows. What if there are two? Below each other, the most serious one first.'], r: ['Accessibility', 'An error is read out <b>at once</b> (<code>role="alert"</code>), the others politely (<code>role="status"</code>). The focus doesn\'t jump.'] },
all: 'Eight answers. That\'s the difference between a picture and a component.', o: { rough: true }
});

UX.tabs('guide-two', {
tabs: [
 ['Page A', '<div style="padding:4px 6px"><h4 style="margin:0 0 6px">Dialog</h4><p style="margin:0">The dialog component is a modal overlay based on our 8-point grid. It has been designed with a strong focus on usability. Its corner radius is 14 and its elevation is level 3. It was created in 2025 by the design team and has been continuously improved since then.</p></div>', 'All correct, and no help at all. Do I need it now or not?', 'bad'],
 ['Page B', '<div style="padding:4px 6px"><h4 style="margin:0 0 6px">Dialog</h4><p style="margin:0 0 8px"><b>For decisions that can\'t be undone.</b></p><p style="margin:0 0 4px"><b>Use it:</b> before cancelling a ticket, before deleting an account.</p><p style="margin:0 0 4px"><b>Rather not:</b> for news (take the <b>message</b>), for forms with more than two fields (take a <b>page</b>).</p><p style="margin:0 0 4px"><b>Words:</b> question as the title, the action on the button. "Cancel ticket?" "Yes, cancel" "Keep ticket"</p><p style="margin:0"><b>Not like this:</b> "Are you sure?" "OK" "Cancel"</p></div>', 'After ten seconds, you know. And if not this one, you know which one instead.', 'good']
]
});

BENCH.dials('release-sim', {
controls: [{ id: 'c', label: 'The change', options: [['new', 'new variant'], ['fix', 'repair a corner'], ['break', 'new names']] }, { id: 'v', label: 'Version number', options: [['patch', '3.4.1'], ['minor', '3.5.0'], ['major', '4.0.0']] }, { id: 'w', label: 'Weeks of notice', min: 0, max: 12, step: 1, value: 0 }, { id: 'g', label: 'Instructions for the move', options: [['no', 'no'], ['yes', 'yes']] }],
run: function (v) { var need = { fix: 'patch', new: 'minor', break: 'major' }[v.c], R = { patch: 0, minor: 1, major: 2 }, under = R[v.v] < R[need], over = R[v.v] > R[need], angry = v.c === 'break' ? Math.max(0, 4 - (under ? 0 : 1) - (v.w >= 4 ? 1 : 0) - (v.w >= 8 ? 1 : 0) - (v.g === 'yes' ? 1 : 0)) : under ? 1 : 0, hours = v.c === 'break' ? (v.g === 'yes' ? 12 : 40) : v.c === 'new' ? 2 : 1; return { angry: angry, ok: !under && !over, c: v.c, bars: [['Teams that are surprised', angry, angry ? 'persimmon' : 'teal', angry + ' of 4'], ['Hours of work for the teams', hours / 10, 'mustard', hours + ' h']], say: '<b>' + (under ? 'The number promises too little: the teams think it\'s harmless.' : over ? 'The number frightens people needlessly. They\'ll put off the update.' : 'The number fits the change.') + '</b> ' + (v.c === 'break' ? (angry ? 'Announce it earlier, explain the way.' : 'Nobody\'s happy about it, but nobody\'s surprised.') : 'Quickly taken over.') }; },
goals: [['Publish new names without surprising anybody', function (v, r) { return r.c === 'break' && r.angry === 0; }], ['Publish a repair with the right number', function (v, r) { return r.c === 'fix' && r.ok; }]], tries: [{ c: 'break', v: 'major', w: 8, g: 'yes' }, { c: 'fix', v: 'patch', w: 0, g: 'no' }]
});

UX.tabs('system-compare', {
tabs: [
 ['Material (Google)', P('f frame fill=mint radius="8" pad="8 14" gap=2 w=fill\n  f1 text "Email" size=13 color=teal\n  f2 text "leila@example.com"\nl frame fill=teal h=2 w=fill\nb frame fill=teal radius=24 pad="12 24"\n  b1 text "Continue" color=cream weight=600'), '<b>Material Design:</b> coloured surfaces, very round, lots of motion. Made for Android and apps that belong to everybody. Strong at: colour schemes made from one colour, sizes of screens.', ''],
 ['Carbon (IBM)', P('e text "Email" size=14 color=soft\nf frame fill=sand radius=0 pad="12 14" w=fill\n  f2 text "leila@example.com"\nl frame fill=ink h=1 w=fill\nb frame fill=lake radius=0 pad="14 60 14 16" dir=row\n  b1 text "Continue" color=cream'), '<b>Carbon:</b> square, calm, dense. Made for complicated business software. Strong at: tables, data, exact guidance.', ''],
 ['GOV.UK', P('e text "What is your email address?" size=22 weight=700\nh text "We\'ll only use this to send your ticket" color=soft\nf frame border=ink radius=0 h=44 w=fill\nb frame fill=moss radius=0 pad="10 18"\n  b1 text "Continue" color=cream weight=700'), '<b>GOV.UK Design System:</b> large, plain, one question per page. Tested with very many different people. Strong at: forms, plain language, accessibility, and the honest reasons ("We tried X, and it didn\'t work, because ...").', ''],
 ['Apple (HIG)', P('f frame fill=card radius=12 pad=14 w=fill dir=row justify=between\n  f1 text "Email"\n  f2 text "leila@example.com" color=soft\nb frame fill=teal radius=14 pad=14 w=fill align=center\n  b1 text "Continue" color=cream weight=600'), '<b>Human Interface Guidelines:</b> more a book of rules than a kit. Strong at: gestures, behaviour of the platforms, the feeling on the device.', '']
], o: { rough: true }
});
})();
