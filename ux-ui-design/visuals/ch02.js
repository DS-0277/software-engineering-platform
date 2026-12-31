/* Pictures and small labs of chapter 2 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone, cards = function (o) { return P(`
t text "Sailings to Alder" size=22 weight=700
` + ['09:40 Heron 40 places', '10:15 Puffin 12 places', '11:30 Heron 88 places'].map(function (x, i) { var a = x.split(' '); return 'c' + i + ' frame ' + o.card + '\n  a' + i + ' text "' + a[0] + '" size=' + o.size + ' weight=' + o.weight + '\n  b' + i + ' text "' + a[1] + '" color=soft\n  d' + i + ' text "' + a[2] + ' places left" color=soft'; }).join('\n')); };

UX.glance('five-seconds', {
seconds: 5,
screen: P(`
top text "LANTERN FERRIES" size=13 weight=700 color=soft
t text "Next ferry to Alder" size=20 weight=700
big text "09:40" size=56 weight=700 color=teal
where text "Pier 2, Heron. Please be there ten minutes before departure." size=14 color=soft
buy button "Buy for $12" w=fill fill=teal
n text "Bicycles travel on the lower deck. Dogs need a lead. The café on board takes cards only." size=13 color=soft`),
ask: [
  ['When does the ferry leave?', [['09:40', 'Yes. It was the largest thing on the screen, so you saw it first.'], ['10:40', 'It said 09:40.'], ['I don\'t know', 'It was the big number in the middle.']], 0],
  ['Which pier?', [['Pier 1', 'It was pier 2.'], ['Pier 2', 'Well seen. Many people miss it, although it\'s important: it stood in small grey text.'], ['I don\'t know', 'You\'re in good company. It was there, in small grey text.']], 1],
  ['How do you pay in the café on board?', [['With a card only', 'Impressive. Hardly anybody reads the last line in five seconds.'], ['With cash', 'It said: cards only.'], ['There was something about a café?', 'Exactly. The information was on the screen, and it still didn\'t exist for you.']], 0]
],
end: '<b>What did you see first?</b> Probably the number, then the button. A designer decides that. Look again and ask: should the pier be so small?'
});

UX.tabs('scan-help', {
tabs: [
  ['A block of text', P('t text "Day trip to Tern. The ferry leaves at 08:30 from pier 1 and takes 75 minutes. Tickets cost $18 for adults and $9 for children from 4 to 15, and younger children travel free. The last ferry back leaves at 17:20. Bicycles cost $3." lh=1.4'), 'Everything is there. Try to find the last ferry back. How long did it take you?', 'bad'],
  ['With headings', P(`
t text "Day trip to Tern" size=22 weight=700
a text "There" weight=700
a1 text "08:30 from pier 1, 75 minutes"
b text "Back" weight=700
b1 text "Last ferry 17:20"
c text "Prices" weight=700
c1 text "Adults $18, children 4 to 15 $9, bicycles $3"`), 'The same words, nearly. Now the eye has places to land.', 'good'],
  ['Made for one question', P(`
t text "Day trip to Tern" size=22 weight=700
r frame dir=row gap=12
  l frame w=fill gap=2 pad=12 fill=card radius=12
    l1 text "There" size=14 color=soft
    l2 text "08:30" size=28 weight=700
  m frame w=fill gap=2 pad=12 fill=card radius=12
    m1 text "Last back" size=14 color=soft
    m2 text "17:20" size=28 weight=700
p text "Family of three with two bicycles: $33"
b button "Buy for $33" w=fill fill=teal`), 'The two times that matter are big. The price is worked out already. One adult $18, Jan $9, Ola free, two bicycles $6.', 'good']
]
});

BENCH.dials('gestalt', {
controls: [
  { id: 'inner', label: 'Space inside a sailing', min: 2, max: 24, step: 2, value: 14 },
  { id: 'outer', label: 'Space between sailings', min: 2, max: 32, step: 2, value: 14 },
  { id: 'big', label: 'The times', options: [['no', 'like the rest'], ['yes', 'big and bold']], value: 'no' },
  { id: 'box', label: 'Frames', options: [['no', 'none'], ['yes', 'around each sailing']], value: 'no' }
],
run: function (v) {
  var L = ['t text "Sailings to Alder" size=20 weight=700', 'list frame gap=' + v.outer]; [['09:40', 'Heron', '40'], ['10:15', 'Puffin', '12'], ['11:30', 'Heron', '88']].forEach(function (x, i) { L.push('  c' + i + ' frame gap=' + v.inner + (v.box === 'yes' ? ' fill=card radius=12 border=edge pad=12' : ''), '    a' + i + ' text "' + x[0] + '"' + (v.big === 'yes' ? ' size=22 weight=700' : ''), '    b' + i + ' text "' + x[1] + '"', '    d' + i + ' text "' + x[2] + ' places left"'); });
  var r = v.outer / v.inner; return { html: UX.s(P(L.join('\n'))), say: v.box === 'yes' ? 'A frame makes the group clear at once, even when the spaces are equal.' : r >= 2 ? 'Now the space says it: three groups of three.' : r > 1 ? 'You can guess the groups. More difference would help.' : 'Nine lines. Which time belongs to which ferry?', tone: v.box === 'yes' || r >= 2 ? 'good' : 'bad', r: r };
},
goals: [['Show three groups with space alone, without frames', function (v) { return v.box === 'no' && v.outer >= 2 * v.inner; }], ['Make the times easy to find', function (v) { return v.big === 'yes'; }], ['Show the groups with frames', function (v) { return v.box === 'yes'; }]],
tries: [{ inner: 4, outer: 24 }, { big: 'yes' }, { box: 'yes' }]
});

UX.pair('floating-labels', {
left: ['Equal space everywhere', P(`
f frame gap=14
  a text "First name" size=14 weight=600
  a1 frame h=44 w=fill fill=card border=soft radius=8
  b text "Surname" size=14 weight=600
  b1 frame h=44 w=fill fill=card border=soft radius=8
  c text "E-mail" size=14 weight=600
  c1 frame h=44 w=fill fill=card border=soft radius=8`), 'Does "Surname" belong to the box above or below it? You have to go to the top to find out.'],
right: ['Close to its own field', P(`
f frame gap=22
  a field "First name"
  b field "Surname"
  c field "E-mail"`), 'Label and field are close together, and the next pair is far away. Nobody has to think.'],
end: 'The same parts, the same order. Only the space has changed.'
});

UX.lab('memory-game', function (b) {
  var A = 'ALD ROW TER HER PUF CUR SAL PIE DEC BIK ADU CHI'.split(' '), N = 4, want = [], pick = [], best = 0, box = el('div', { class: 'uk-key', style: 'min-height:44px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'You start with 4 codes.' }), go = el('button', { type: 'button', class: 'btn small run', text: 'Show 4 codes', onclick: show });
  function show() { var L = A.slice(); want = []; for (var i = 0; i < N; i++) want.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); pick = []; go.disabled = true; box.replaceChildren.apply(box, want.map(function (w) { return el('span', { class: 'chip', text: w, style: 'font:700 20px system-ui;padding:6px 12px;background:#f3e2ae;border-radius:8px' }); })); say.textContent = 'Remember them.'; setTimeout(ask, 3000); }
  function ask() { say.textContent = 'Which ' + N + ' were they?'; box.replaceChildren.apply(box, A.map(function (a, i) { var x = el('button', { type: 'button', text: a, style: '--c:' + UX.COL.lake, 'aria-pressed': 'false', onclick: function () { var k = pick.indexOf(a); if (k >= 0) pick.splice(k, 1); else pick.push(a); x.setAttribute('aria-pressed', String(k < 0)); if (pick.length === N) end(); } }); return x; })); }
  function end() { var ok = pick.filter(function (x) { return want.indexOf(x) >= 0; }).length; if (ok === N) { best = N; N = Math.min(10, N + 1); } else N = Math.max(2, N - 1); say.innerHTML = '<b>' + ok + ' of ' + want.length + ' right.</b> They were: ' + want.join(', ') + '. ' + (best ? 'Your best so far: ' + best + '. ' : '') + 'And note: you only had to <b>recognise</b> them in a list. Writing them down from memory is much harder.'; go.disabled = false; go.textContent = 'Show ' + N + ' codes'; }
  b.appendChild(el('p', { text: 'Codes like the ones on the old booking page. Everybody\'s number is different, and practice changes it.' })); b.appendChild(go); b.appendChild(box); b.appendChild(say);
});

UX.tabs('carry-over', {
tabs: [
  ['Gone', P(`
t text "Step 3: payment" size=22 weight=700
q text "Please enter your card details." color=soft
c field "Card number"
b button "Pay" w=fill fill=teal`), 'Which sailing was it again? How much does it cost? People go back to check, and lose what they typed.', 'bad'],
  ['Still there', P(`
t text "Pay $30" size=26 weight=700
sum frame gap=4 fill=card pad=14 radius=12 border=edge
  a text "Saltmere to Alder and back" weight=600
  d text "Saturday 7 June, 09:40, back 17:05" size=15 color=soft
  p text "1 adult, 1 child" size=15 color=soft
c field "Card number"
b button "Pay $30" w=fill fill=teal`), 'Everything people would have to remember stands on the page. The amount is even on the button.', 'good']
]
});

UX.lab('choice-time', function (b) {
  var A = 'Alder Beck Corran Dunmor Eskay Fara Gorse Hollin Inver Jura Kelda Lundy Moss Norrey Orlo Pladda Quern Rowan Staffin Tern'.split(' '), R = [[4, 'mixed'], [16, 'mixed'], [16, 'from A to Z'], [4, 'mixed'], [16, 'mixed'], [16, 'from A to Z']], i = 0, T = {}, t0, want, say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Ready?' }), box = el('div', { class: 'uk-key', style: 'min-height:120px;align-content:start' }), go = el('button', { type: 'button', class: 'btn small run', text: 'Start round 1', onclick: round });
  function round() { var r = R[i], L = A.slice().sort(function () { return Math.random() - .5; }).slice(0, r[0]); want = L[Math.floor(Math.random() * L.length)]; if (r[1] !== 'mixed') L.sort(); go.disabled = true; say.innerHTML = 'Find <b style="font-size:20px">' + want + '</b>'; box.replaceChildren(); setTimeout(function () { t0 = Date.now(); box.replaceChildren.apply(box, L.map(function (x) { return el('button', { type: 'button', text: x, style: '--c:' + UX.COL.teal, onclick: function () { if (x === want) hit(); } }); })); }, 900); }
  function hit() { var r = R[i], k = r[0] + ' entries, ' + r[1]; (T[k] = T[k] || []).push((Date.now() - t0) / 1000); i++; box.replaceChildren(); go.disabled = false; if (i < R.length) { say.textContent = 'Round ' + i + ' of 6: ' + T[k][T[k].length - 1].toFixed(1) + ' seconds.'; go.textContent = 'Start round ' + (i + 1); return; } say.innerHTML = '<b>Your averages</b><br>' + Object.keys(T).map(function (k) { return k + ': <b>' + (T[k].reduce(function (a, x) { return a + x; }, 0) / T[k].length).toFixed(1) + ' s</b>'; }).join('<br>') + '<br>Usually, the long mixed list takes longest, and sorting it helps. With only two rounds each, chance plays a big part. So play again and see if it stays that way.'; i = 0; T = {}; go.textContent = 'Play again'; }
  b.appendChild(go); b.appendChild(say); b.appendChild(box);
});

UX.pair('choose-ticket', {
left: ['Four riddles', P(`
t text "Choose your fare" size=20 weight=700
a button "Standard Single" kind=second w=fill
b button "Standard Flex" kind=second w=fill
c button "Flex Return Plus" kind=second w=fill
d button "Multi 10" kind=second w=fill`), 'To choose, you have to find out what each name means.'],
right: ['Four situations', P(`
t text "What are you planning?" size=20 weight=700
a frame gap=2 pad=12 fill=mint radius=12
  a1 text "There and back today, $20" weight=700
  a2 text "What most people take" size=14 color=soft
b frame gap=2 pad=12 fill=card radius=12
  b1 text "One way, $12" weight=700
c frame gap=2 pad=12 fill=card radius=12
  c1 text "Ten trips, $84" weight=700
  c2 text "Pays off from the eighth trip" size=14 color=soft`), 'Names from the life of the passenger, the usual one first, and a reason for the big one.'],
end: 'It\'s hardly fewer options. They\'re just easier to tell apart. (Ten trips cost $84. Seven singles cost $84 too, so the eighth trip is where you begin to save.)'
});

UX.lab('fitts', function (b) {
  var S = [20, 44, 80], n = 0, T = {}, miss = {}, t0, s, area = el('div', { class: 'uk-arena' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'The first click starts the clock.' });
  function place() { s = S[n % 3]; var W = area.clientWidth || 300, side = n % 2, x = side ? W - s - 12 - Math.random() * W * .15 : 12 + Math.random() * W * .15, y = 14 + Math.random() * (300 - s - 28); area.replaceChildren(el('button', { type: 'button', 'aria-label': 'target', style: 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px', onclick: function (e) { e.stopPropagation(); if (t0) (T[s] = T[s] || []).push(Date.now() - t0); t0 = Date.now(); n++; if (n > 12) return end(); say.textContent = 'Caught: ' + Math.min(n, 12) + ' of 12'; place(); } })); }
  area.addEventListener('click', function () { if (t0) miss[s] = (miss[s] || 0) + 1; }); function end() { area.replaceChildren(el('button', { type: 'button', text: 'Once more', style: 'left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 18px', onclick: function (e) { e.stopPropagation(); n = 0; T = {}; miss = {}; t0 = 0; say.textContent = 'The first click starts the clock.'; place(); } })); say.innerHTML = '<b>Your average time</b><br>' + S.map(function (k) { var L = T[k] || [0]; return k + ' pixels: <b>' + (L.reduce(function (a, x) { return a + x; }, 0) / L.length / 1000).toFixed(2) + ' s</b>' + (miss[k] ? ', missed ' + miss[k] + ' times' : ''); }).join('<br>') + '<br>Usually, the step from 20 to 44 saves more than the step from 44 to 80.'; }
  b.appendChild(area); b.appendChild(say); place();
});

UX.tabs('target-area', {
tabs: [
  ['What people see', P(`
r frame dir=row justify=between align=center
  a icon name=back
  t text "My ticket" size=18 weight=700
  c icon name=trash
q img kind=plain h=150 radius=12 alt="The code on the ticket"`), 'It looks tidy. How large is the area behind each icon? You can\'t see it, and in this version it\'s only 24 pixels.', ''],
  ['Too small', P(`
r frame dir=row justify=between align=center
  a frame fill=peach border=red
    a1 icon name=back
  t text "My ticket" size=18 weight=700
  c frame fill=peach border=red
    c1 icon name=trash
q img kind=plain h=150 radius=12 alt="The code on the ticket"`), 'The area is as small as the drawing. On a moving ferry, every second try goes wrong.', 'bad'],
  ['Large enough', P(`
r frame dir=row justify=between align=center
  a frame w=44 h=44 fill=mint border=moss align=center justify=center
    a1 icon name=back
  t text "My ticket" size=18 weight=700
  c frame w=44 h=44 fill=mint border=moss align=center justify=center
    c1 icon name=trash
q img kind=plain h=150 radius=12 alt="The code on the ticket"`), 'The same drawing with an area of 44 by 44. Nobody sees a difference, and everybody feels it.', 'good']
]
});

UX.pair('two-models', {
both: true,
left: ['In Leila\'s head', '<p>A return ticket is like a train ticket or a cinema stub:</p><ul><li>I own two trips.</li><li>I choose the ferry when I\'m there.</li><li>If I miss one, I take the next.</li></ul>', '', ],
right: ['In the computer', '<p>A return ticket is a pair of reservations:</p><ul><li>One place on the 09:40.</li><li>One place on the 15:30.</li><li>If nobody comes, the place is lost.</li></ul>', ''],
lc: '', rc: '',
end: 'Neither of them is stupid. But one of them stands at a red gate. <b>Who should move?</b>'
});

STUDIO.bench('expectations', [
  ['The old app has a picture of a floppy disk to save a trip. Sophea, 27, asks what the "little square" is. What do you do?', [['Explain it in the help pages', 'Nobody opens the help for a little square.'], ['Write "Save" beside it', 'A word needs no explanation, for anybody.'], ['Use a cloud instead', 'Another riddle, only a more modern one.']], 1],
  ['A swipe to the left deletes a ticket at once. In other apps, it opens a menu.', [['Leave it, it\'s quick', 'Quick until the first ticket is gone at the pier.'], ['Do it like the others: a swipe shows "Delete"', 'People get what they expect, and have a moment to think.'], ['Write a hint on the first page', 'People close hints without reading them.']], 1],
  ['In the new design, the logo no longer leads to the first page.', [['Good, it\'s only a logo', 'Many people tap it to start again. Now nothing happens, and they think it\'s broken.'], ['Let it lead home, like everywhere else', 'It costs nothing and fits what people know.'], ['Remove the logo', 'Then nobody knows where they are.']], 1]
]);

KTLAB.sort('slip-sort', {
bins: ['Slip: the hand', 'Mistake: the head'],
items: [
  ['Tapped "Delete" instead of "Show", because they\'re side by side', 'Slip: the hand', 'The plan was "show". The thumb landed next to it.'],
  ['Bought two singles, because nobody said that a return exists', 'Mistake: the head', 'It was done exactly as planned, with half of the information.'],
  ['Typed 7.6. as the date and got the 6th of July', 'Mistake: the head', 'The person thought that the day comes first. The form thought otherwise.'],
  ['Took the wrong pier while on the phone', 'Slip: the hand', 'They knew the right one. The attention was somewhere else.'],
  ['Closed the app before the ticket was saved, believing it was paid', 'Mistake: the head', 'The screen didn\'t say that something was still missing.'],
  ['Pressed the button twice and has two tickets', 'Slip: the hand', 'One tap was planned. The second came from impatience or a shaking boat.']
]
});

BENCH.dials('repair-mix', {
controls: [
  { id: 'space', label: 'More space between sailings', options: [['0', 'off'], ['1', 'on']], value: '0' },
  { id: 'undo', label: '"Undo" for ten minutes', options: [['0', 'off'], ['1', 'on']], value: '0' },
  { id: 'info', label: 'Prices for children beside the choice', options: [['0', 'off'], ['1', 'on']], value: '0' },
  { id: 'warn', label: '"Are you sure?" at every step', options: [['0', 'off'], ['1', 'on']], value: '0' }
],
run: function (v) { var s = 60, m = 40; if (v.space === '1') s *= .5; if (v.undo === '1') s *= .3; if (v.info === '1') m *= .4; if (v.warn === '1') { s *= .95; } s = Math.round(s); m = Math.round(m); return { cards: [['from slips', String(s), s < 20 ? 'moss' : 'red'], ['from mistakes', String(m), m < 20 ? 'moss' : 'red'], ['taps per ticket', v.warn === '1' ? '14' : '9', v.warn === '1' ? 'red' : 'moss']], say: v.warn === '1' ? '"Are you sure?" costs everybody five taps and hardly prevents anything: after the third time, nobody reads it.' : s + m < 30 ? 'Both kinds have their own repair now.' : 'Look at which number doesn\'t move.', tone: s + m < 30 ? 'good' : 'bad', n: s + m }; },
goals: [['Get below 30 wrong tickets', function (v, r) { return r.n < 30; }], ['Do it without "Are you sure?"', function (v, r) { return r.n < 30 && v.warn === '0'; }]], tries: [{ space: '1', undo: '1', info: '1' }]
});

UX.lab('two-waits', function (b) {
  var box = el('div', { class: 'fr-art', style: 'min-height:190px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Choose one. Both take exactly 12 seconds.' }), seen = {}, timer;
  function draw(t, d, w) { box.innerHTML = SCREEN.svg(UX.phone('t text "' + t + '" size=20 weight=700\nd text "' + d + '" color=soft\n' + (w === undefined ? 'o button "Please wait" w=fill opacity=0.5' : 'bar frame h=10 w=fill radius=5 fill=sand\n  in frame h=10 w=' + Math.max(8, Math.round(300 * w)) + ' radius=5 fill=teal'))); }
  function run(k) { clearInterval(timer); var t = 0; function step() { if (k === 'a') draw('Processing ...', ' '); else draw(t < 4 ? 'We\'re asking your bank' : t < 9 ? 'Your bank has answered' : 'We\'re printing your ticket', t < 4 ? 'This usually takes 10 to 15 seconds. You can\'t pay twice.' : 'Your place on the 09:40 is held for you.', t / 12); if (t >= 12) { clearInterval(timer); seen[k] = 1; draw('Done', 'Alder, 09:40', 1); say.innerHTML = seen.a && seen.b ? '<b>Twelve seconds each.</b> The second one says how long, what is happening, and what you\'re afraid of: paying twice. Waiting without knowing feels longer.' : 'Now try the other one.'; } t++; } step(); timer = setInterval(step, 1000); say.textContent = 'Running ...'; }
  b.appendChild(el('div', { class: 'tw-seg' }, [el('button', { type: 'button', text: 'Pay in the old app', onclick: function () { run('a'); } }), el('button', { type: 'button', text: 'Pay in the new app', onclick: function () { run('b'); } })])); draw('Pay $12', 'Alder, 09:40'); b.appendChild(box); b.appendChild(say);
});

UX.hot('trust-page', {
screen: P(`
t text "Alder, today 09:40" size=22 weight=700
price frame dir=row justify=between
  p1 text "1 adult" 
  p2 text "$12 in total" weight=700
free text "Change it free of charge until 09:30." size=15 color=soft
buy button "Buy for $12" w=fill fill=teal
after text "You'll get the ticket here and by e-mail." size=15 color=soft
help text "Questions? Bea and colleagues, 555 0142, until 18:00" size=15 color=soft`),
parts: { price: ['The whole price', 'Nothing will be added on the next page. "In total" says so.'], free: ['The way out', 'What if the bus is late? The answer comes before the question.'], buy: ['The button', 'It says what happens and for how much. No surprise.'], after: ['What happens next', 'People know what to look for, so nobody taps twice.'], help: ['A person', 'Hardly anybody calls. Everybody feels better.'] },
all: 'Five small lines. None of them is needed for the technical process.'
});
})();
