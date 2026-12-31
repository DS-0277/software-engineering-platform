/* Pictures and small labs of chapter 26 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
function drawIn(box, txt) { box.innerHTML = UX.s(txt, { rough: true }); }

UX.hot('figma-window', {
screen: 's frame w=640 pad=0 gap=0 title="Figma, simplified"\n  top frame dir=row justify=between align=center fill=edge pad="8 14" w=fill\n    tt text "Lantern Ferries / Booking" weight=600\n    ts text "Share" weight=700 color=teal\n  mid frame dir=row gap=0 w=fill align=start\n    left frame w=150 pad=12 gap=8 fill=sand h=300\n      l0 text "Pages" size=13 color=soft\n      l1 text "Booking" weight=700 size=14\n      l2 text "Try-outs" size=14\n      l3 line\n      l4 text "Layers" size=13 color=soft\n      l5 text "Home" weight=700 size=14\n      l6 text "   Title" size=14\n      l7 text "   Button" size=14 color=teal\n    canvas frame w=330 pad=20 gap=10 fill=card h=300 align=center\n      ph frame w=170 pad=12 gap=10 fill=paper border=ink radius=10\n        p1 text "Where to?" size=18 weight=700\n        p2 frame fill=sand h=40 w=fill radius=8\n        p3 button "Continue" w=fill kind=main\n    right frame w=160 pad=12 gap=8 fill=sand h=300\n      r0 text "Button" weight=700 size=14\n      r1 text "W  Fill" size=14\n      r2 text "H  48" size=14\n      r3 line\n      r4 text "Auto layout" size=13 color=soft\n      r5 text "Gap 8, pad 12" size=14\n      r6 line\n      r7 text "Fill  accent" size=14\n  bar frame dir=row gap=18 justify=center fill=edge pad="8 14" w=fill\n    b1 text "Move" size=14 weight=700\n    b2 text "Frame" size=14\n    b3 text "Shape" size=14\n    b4 text "Pen" size=14\n    b5 text "Text" size=14\n    b6 text "Comment" size=14\n    b7 text "Dev Mode" size=14',
parts: { top: ['File name and Share', 'Where am I, and who may look? "Share" gives out a link: can view, can comment, can edit.'], left: ['Pages and layers', 'At the top the <b>pages</b> of the file. Below them, the <b>layers</b>: what lies inside what. Whoever gives them names finds things again.'], canvas: ['The canvas', 'An endless table. Every screen is a <b>frame</b>. Space and drag moves the table, Ctrl or Cmd and the wheel zooms.'], right: ['The properties', 'Everything about the selected part: width, height, layout, colour, letters. The same things as below the design board here.'], bar: ['The tools', 'V move, F frame, R rectangle, O circle, L line, P pen, T text, C comment. On the far right, there\'s the switch to Dev Mode for developers.'] },
all: 'Left: what\'s there. Middle: what it looks like. Right: what it\'s like exactly. Below: what you draw with.', o: { rough: true }
});

UX.tabs('frame-or-shape', {
tabs: [
 ['Rectangle, text on top', 's frame w=340 pad=0 h=100 dir=free\n  r frame x=16 y=16 w=300 h=64 fill=sand radius=10\n  t text "Alder" x=30 y=26 weight=700\n  p text "09:40, pier 2" x=30 y=50', 'It fits as long as nothing changes. Three separate things that happen to lie on top of each other.', ''],
 ['A longer text comes', 's frame w=340 pad=0 h=100 dir=free\n  r frame x=16 y=16 w=300 h=64 fill=sand radius=10\n  t text "Alder" x=30 y=26 weight=700\n  p text "09:40, pier 2, please be there 10 minutes early with your bicycle" x=30 y=50 w=270', 'The text runs out of the rectangle. The rectangle knows nothing about the text. Now you push things around by hand, on all 40 screens.', 'bad'],
 ['Text inside a frame', 's frame w=340 pad=16\n  r frame pad=14 gap=4 fill=sand radius=10 w=fill\n    t text "Alder" weight=700\n    p text "09:40, pier 2, please be there 10 minutes early with your bicycle"', 'The text is inside, and the frame grows along. You haven\'t touched anything.', 'good']
], o: { rough: true }
});

UX.lab('auto-lab', function (b) {
  var v = { dir: 'col', gap: 8, pad: 12, just: 'start', n: 2 }, box = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), T = ['Alder', '09:40', 'Pier 2', 'Heron'];
  function draw() { var t = 's frame w=340 pad=12 h=' + (v.dir === 'col' ? 250 : 130) + ' fill=card\n  f frame fill=peach border=persimmon w=fill radius=8 pad=' + v.pad + ' gap=' + v.gap + ' dir=' + v.dir + ' justify=' + v.just; for (var i = 0; i < v.n; i++) t += '\n    a' + i + ' frame fill=' + ['mint', 'sky', 'butter', 'blush'][i] + ' pad="6 8" radius=6\n      b' + i + ' text "' + T[i] + '" size=15'; drawIn(box, t);
    var css = 'display: flex; flex-direction: ' + (v.dir === 'col' ? 'column' : 'row') + '; gap: ' + v.gap + 'px; padding: ' + v.pad + 'px;' + (v.just === 'between' ? ' justify-content: space-between;' : ''); say.innerHTML = '<b>In CSS:</b> <code style="white-space:normal;overflow-wrap:anywhere">' + css + '</code>'; }
  function rng(l, k, a, z, s) { var o = el('b', { text: String(v[k]) }), i = el('input', { type: 'range', min: a, max: z, step: s, value: v[k], 'aria-label': l, style: 'width:100%', oninput: function () { v[k] = +i.value; o.textContent = i.value; draw(); } }); return el('label', { style: 'display:block' }, [l + ': ', o, i]); }
  var s1 = UX.seg(['Downwards', 'Sideways'], function (i) { v.dir = i ? 'row' : 'col'; draw(); }, 'Direction'), s2 = UX.seg(['Packed together', 'Spread out'], function (i) { v.just = i ? 'between' : 'start'; draw(); }, 'Distribution'), s3 = UX.seg(['2 parts', '3 parts', '4 parts'], function (i) { v.n = i + 2; draw(); }, 'Number');
  [s1, s2, s3, el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:6px 18px;margin:8px 0' }, [rng('Gap between the parts', 'gap', 0, 24, 4), rng('Padding at the edge', 'pad', 0, 28, 4)]), box, say].forEach(function (x) { b.appendChild(x); }); s1.go(0); s2.go(0); s3.go(0);
});

UX.lab('stretch', function (b) {
  var v = { w: 320, m: 'hug', t: 'fill', long: 0 }, box = el('div', { style: 'width:100%;contain:inline-size;overflow-x:auto' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() { var word = v.long ? 'Buy ticket for the family' : 'Buy', bw = v.m === 'fixed' ? '90 wrap=none' : v.m, tw = v.t; drawIn(box, 's frame w=' + v.w + ' pad=14 gap=12\n  r frame dir=row gap=10 align=center w=fill border=edge pad=8 radius=8\n    i icon name=ferry size=24\n    t text "Tern, 10:15" w=' + tw + '\n    k icon name=next size=20\n  z button "' + word + '" kind=main w=' + bw);
    say.className = 'sf-r ' + (v.m === 'fixed' && v.long ? 'bad' : ''); say.innerHTML = (v.m === 'fixed' ? (v.long ? '<b>Fixed:</b> the word is longer than the button. It doesn\'t care.' : '<b>Fixed:</b> 90 pixels, whatever happens.') : v.m === 'hug' ? '<b>Hug:</b> the button is as wide as its word, plus padding.' : '<b>Fill:</b> the button takes all the room there is.') + ' ' + (v.t === 'fill' ? 'The title <b>fills</b>, so it pushes the arrow to the far right.' : 'The title <b>hugs</b>, so the arrow sticks close to it.'); }
  var i = el('input', { type: 'range', min: 260, max: 560, step: 10, value: 320, 'aria-label': 'Width of the screen', style: 'width:100%', oninput: function () { v.w = +i.value; o.textContent = i.value + ' pixels'; draw(); } }), o = el('b', { text: '320 pixels' }), s1 = UX.seg(['Button hugs', 'Button fills', 'Button fixed'], function (k) { v.m = ['hug', 'fill', 'fixed'][k]; draw(); }, 'Button'), s2 = UX.seg(['Title fills', 'Title hugs'], function (k) { v.t = ['fill', 'hug'][k]; draw(); }, 'Title'), s3 = UX.seg(['Short word', 'Long word'], function (k) { v.long = k; draw(); }, 'Word');
  [s1, s2, s3, el('label', { style: 'display:block;margin:8px 0' }, ['Width of the screen: ', o, i]), box, say].forEach(function (x) { b.appendChild(x); }); s1.go(0); s2.go(0); s3.go(0);
});

BENCH.dials('tidy-file', {
controls: [{ id: 'n', label: 'Screens', min: 5, max: 120, step: 5, value: 40 }, { id: 'k', label: 'Teal parts per screen', min: 1, max: 12, step: 1, value: 6 }, { id: 's', label: 'Use styles', options: [['no', 'no'], ['half', 'for half'], ['yes', 'for all']] }],
run: function (v) { var all = v.n * v.k, hand = v.s === 'yes' ? 0 : v.s === 'half' ? all / 2 : all, t = hand * 20 / 60 + (v.s === 'no' ? 0 : .5), miss = Math.round(hand / 25); return { t: t, miss: miss, all: all, bars: [['Minutes', t, t < 5 ? 'teal' : t < 40 ? 'mustard' : 'persimmon', t < 1 ? '30 seconds' : Math.round(t) + ' min'], ['Overlooked', miss, 'rose', String(miss)]], say: '<b>' + all + ' places.</b> ' + (v.s === 'yes' ? 'One change, everywhere. Then you have a coffee.' : v.s === 'half' ? 'Half a tidy file is only half as nice: now there are two shades.' : 'And next week: "No, a bit lighter after all."') }; },
goals: [['Change more than 500 places in under a minute', function (v, r) { return r.all > 500 && r.t < 1; }], ['See what it costs by hand: more than 2 hours', function (v, r) { return r.t > 120; }]], tries: [{ n: 100, k: 8, s: 'yes' }, { n: 100, k: 8, s: 'no' }]
});

BENCH.judge('which-tool', {
items: [
  { q: 'A public authority. All data has to stay on its own servers, and the software should be open.', options: [['Figma', 'Runs in Figma\'s cloud.'], ['Penpot', 'Open source, can be run on your own server.'], ['Framer', 'That\'s for websites, in Framer\'s cloud.']], answer: 1 },
  { q: 'A studio for signs builds its own website with moving headings, without a developer.', options: [['Framer', 'Design it and put it on the web directly.'], ['Sketch', 'Draws, but doesn\'t publish.'], ['A whiteboard', 'For the ideas, yes.']], answer: 0 },
  { q: 'A product team of 12, half on Windows, half on Mac, with developers who want to inspect everything.', options: [['Sketch', 'The editor only runs on the Mac.'], ['Figma', 'Browser, all together, Dev Mode.'], ['PowerPoint', 'Please don\'t.']], answer: 1 },
  { q: 'A designer working alone, only on a Mac, often without internet, wants to buy instead of rent.', options: [['Sketch', 'Mac app, works offline, there\'s a one-time licence.'], ['Figma', 'Needs the internet most of the time.'], ['Penpot in the browser', 'Possible, but not offline.']], answer: 0 },
  { q: 'Tomorrow at 9, a workshop with 20 people from all departments.', options: [['An empty Figma design file', 'The first 30 minutes would go on "Where do I click?".'], ['Paper, sticky notes, thick pens', 'Everybody can do it at once.'], ['A code editor', 'For Theo perhaps.']], answer: 1 }
],
end: 'Begin with the question "Who works with it, and what comes out at the end?" and not with the list of features.'
});
})();
