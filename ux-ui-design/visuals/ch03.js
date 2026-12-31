/* Pictures and small labs of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

UX.tabs('after-tap', {
tabs: [
  ['Silent', P('t text "Alder, 09:40" size=22 weight=700\nb button "Buy for $12" w=fill fill=teal'), 'It looks exactly as before. Was I pressed? People tap again. That\'s how three tickets are made.', 'bad'],
  ['A wheel', P('t text "Alder, 09:40" size=22 weight=700\nb button "..." w=fill fill=teal opacity=0.7'), 'Better: something has happened. But what, and for how long?', ''],
  ['Says it', P('t text "Alder, 09:40" size=22 weight=700\nb button "Paying ..." w=fill fill=sand color=ink\nn text "Your bank usually needs 5 to 10 seconds. You\'ll pay only once." size=15 color=soft'), 'The button has changed, can\'t be pressed twice, and takes away the fear of paying twice.', 'good']
]
});

UX.lab('hide-or-tell', function (b) {
  var on = {}, art = el('div', { class: 'fr-art hit' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite', html: 'Tap the parts that can be pressed, on both screens.' }), REAL = ['tab', 'more', 'go', 'help'];
  var A = `s1 frame w=300 pad=16 gap=12 title="Flat"
  h text "Sailings" size=20 weight=700
  tab text "Tomorrow" weight=600
  info text "Pier 2" weight=600
  more text "All prices" weight=600
  go text "Buy" weight=600
  help text "Help" color=soft`, B = `s2 frame w=300 pad=16 gap=12 title="With signs"
  h_ text "Sailings" size=20 weight=700
  tab_ button "Tomorrow" kind=second
  info_ text "Pier 2"
  more_ text "All prices" color=teal under=yes
  go_ button "Buy" w=fill fill=teal
  help_ text "Help" color=teal under=yes`;
  function draw(show) { var m = {}; Object.keys(on).forEach(function (k) { m[k] = 'note'; }); if (show) REAL.forEach(function (k) { m[k] = m[k + '_'] = 'good'; }); art.innerHTML = SCREEN.svg(A + '\n' + B, { marks: m }); }
  art.addEventListener('click', function (e) { var g = e.target.closest('[data-id]'); if (!g) return; var k = g.getAttribute('data-id'); if (/^s\d$/.test(k)) return; if (on[k]) delete on[k]; else on[k] = 1; draw(); });
  b.appendChild(art); b.appendChild(el('button', { type: 'button', class: 'btn small run', text: 'Show what can be pressed', onclick: function () { var f = REAL.filter(function (k) { return on[k]; }).length, g = REAL.filter(function (k) { return on[k + '_']; }).length, w = ['h', 'info'].filter(function (k) { return on[k]; }).length; draw(true); say.innerHTML = '<b>Flat: ' + f + ' of 4 found' + (w ? ', and ' + w + ' wrong' : '') + '. With signs: ' + g + ' of 4.</b> On both screens, the same four can be pressed: Tomorrow, All prices, Buy and Help. On the first one, nothing says so.'; } })); b.appendChild(say); draw();
});

STUDIO.bench('translate', [
  ['On the screen: "Passenger was a no-show."', [['The passenger did not present for boarding', 'Longer, and still from the office.'], ['You missed this ferry', 'That\'s what happened, said to the person it happened to.'], ['Status: NS', 'Even shorter, and even less.']], 1],
  ['On the screen: "Service suspended due to adverse conditions."', [['No ferries now: the wind is too strong', 'What and why, in words from everyday life.'], ['Operations are temporarily interrupted', 'Whose operations?'], ['Adverse weather event', 'Sounds like an insurance letter.']], 0],
  ['On the screen: "Concession fare applicable with valid ID."', [['Reduced fare (ID required)', 'Better, but who gets it?'], ['Concession', 'Many passengers thought it was a kiosk.'], ['Students and people over 65 pay half. Please bring your card.', 'It says who, how much and what to bring.']], 2]
]);

UX.tabs('one-word', {
tabs: [
  ['Before', P(`
a text "Your order" size=20 weight=700
a1 text "Your booking has been received."
a2 button "Show reservation" kind=second w=fill
l line
b text "My travel documents" size=20 weight=700
b1 text "You have no tickets."`), 'Order, booking, reservation, travel document, ticket. And at the bottom, it even says that there are none.', 'bad'],
  ['After', P(`
a text "Your ticket" size=20 weight=700
a1 text "You've bought a ticket to Alder."
a2 button "Show ticket" kind=second w=fill
l line
b text "My tickets" size=20 weight=700
b1 text "Alder, today 09:40"`), 'One word. Whoever has understood it on the first page doesn\'t need to think again.', 'good']
]
});

BENCH.steps('prevention', {
steps: [
  { t: '5. Ask', p: 'Everybody has learned to tap "Yes". It looks like safety and is hardly any.', html: UX.s(P('t text "Are you sure?" size=20 weight=700\nr frame dir=row gap=10\n  a button "Yes" fill=teal\n  b button "No" kind=second')) },
  { t: '4. Warn', p: 'Good if the warning is rare and says something new.', html: UX.s(P('w frame pad=12 fill=butter radius=10\n  t text "On Saturdays, the first ferry back leaves at 11:00."')) },
  { t: '3. Show the result', p: 'The day of the week makes the error visible. "7.6." wouldn\'t.', html: UX.s(P('t text "Saturday, 7 June" size=24 weight=700\nb button "Buy for Saturday, $12" w=fill fill=teal')) },
  { t: '2. Suggest', p: 'Most people travel today or tomorrow. So both are one tap away.', html: UX.s(P('r frame dir=row gap=8\n  a button "Today, Fri" fill=teal\n  b button "Tomorrow" kind=second\n  c button "Other" kind=second')) },
  { t: '1. Make it impossible', p: 'Days without sailings are grey and can\'t be chosen. This error doesn\'t exist any more.', html: UX.s(P('t text "June" size=20 weight=700\nr frame cols=4 gap=6\n' + [5, 6, 7, 8].map(function (d) { return '  d' + d + ' button "' + d + '" kind=second pad=4' + (d === 8 ? ' opacity=0.4 strike=yes' : ''); }).join('\n') + '\nn text "No sailings on 8 June" size=14 color=soft')) }
]
});

BENCH.deck('ten-poster', {
cards: [
  { topic: '1', q: 'Visibility of system status', points: ['Does it say what\'s going on?', 'Harbour: "Paying, about 10 seconds"', 'Broken: a machine that stays silent for eight seconds'], say: 'People should never have to guess whether something worked.' },
  { topic: '2', q: 'Match between system and the real world', points: ['Does it speak people\'s language?', 'Harbour: "Who\'s travelling?"', 'Broken: "Pax type: ADT"'], say: 'Words, order and pictures from the life of the passengers.' },
  { topic: '3', q: 'User control and freedom', points: ['Is there a way out?', 'Harbour: "Change sailing", free until 09:30', 'Broken: "Changes only in writing"'], say: 'Undo, back and cancel at every step.' },
  { topic: '4', q: 'Consistency and standards', points: ['Is the same thing always the same?', 'Harbour: it\'s always "ticket"', 'Broken: order, booking, reservation'], say: 'Inside the product, and compared with others.' },
  { topic: '5', q: 'Error prevention', points: ['Can the error happen at all?', 'Harbour: past sailings can\'t be chosen', 'Broken: a free text field for the date'], say: 'The best error message is the one nobody needs.' },
  { topic: '6', q: 'Recognition rather than recall', points: ['Is what I need visible?', 'Harbour: a list of three islands', 'Broken: "Enter the destination code"'], say: 'Show it, so that nobody has to know it by heart.' },
  { topic: '7', q: 'Flexibility and efficiency of use', points: ['Do experts have a short cut?', 'Harbour: "The same as last time", one tap for Leila', 'Broken: six steps every morning'], say: 'Newcomers get guidance, regulars get speed, on the same screen.' },
  { topic: '8', q: 'Aesthetic and minimalist design', points: ['Is there anything here that nobody needs now?', 'Harbour: time, pier, price', 'Broken: the history of the company above the timetable'], say: 'Every extra line competes with the important ones.' },
  { topic: '9', q: 'Help users recognize, diagnose, and recover from errors', points: ['Does the message say what, why and what next?', 'Harbour: "The card has expired. Please use another one."', 'Broken: "ERR 40"'], say: 'Plain words, the exact place, a way out.' },
  { topic: '10', q: 'Help and documentation', points: ['Is there help where the question comes up?', 'Harbour: "Under 4: free" beside the choice', 'Broken: a PDF with 24 pages'], say: 'Best is when no help is needed. Second best is short help in the right place.' }
]
});

UX.pair('same-again', {
left: ['For newcomers only', P(`
t text "Where to?" size=24 weight=700
a button "Alder" kind=second w=fill
b button "Rowan" kind=second w=fill
c button "Tern" kind=second w=fill`), 'Clear, and the same four steps every morning.'],
right: ['For both', P(`
q frame gap=2 pad=12 fill=mint radius=12
  q1 text "Again: Alder, 09:40, $12" weight=700
  q2 text "Your last ticket" size=14 color=soft
t text "Where to?" size=24 weight=700
a button "Alder" kind=second w=fill
b button "Rowan" kind=second w=fill
c button "Tern" kind=second w=fill`), 'Leila taps once. Marek doesn\'t see the line at all on the first visit.'],
end: 'A short cut that disturbs nobody. That\'s principle 7.'
});

BENCH.dials('severity', {
controls: [
  { id: 'many', label: 'How many are affected', options: [['1', 'few'], ['2', 'some'], ['3', 'nearly all']], value: '1' },
  { id: 'hard', label: 'What it does to them', options: [['1', 'they frown'], ['2', 'they lose time'], ['4', 'they can\'t go on']], value: '1' },
  { id: 'often', label: 'How often', options: [['1', 'once'], ['2', 'each time']], value: '1' }
],
run: function (v) { var x = v.many * 1 + v.hard * 1.6 + v.often * 1, r = v.hard === '4' && v.many !== '1' ? 4 : v.hard === '4' ? 3 : x >= 7 ? 3 : x >= 4.7 ? 2 : 1; return { cards: [['rating', r + ' ' + ['', 'cosmetic', 'small', 'serious', 'disaster'][r], r > 3 ? 'red' : r > 2 ? 'persimmon' : r > 1 ? 'mustard' : 'moss']], say: r === 4 ? 'Stop. This has to be repaired before anybody uses it.' : v.hard === '4' ? 'Few people, but they\'re shut out completely. That\'s serious, and it may be unlawful: think of people who use a screen reader.' : r === 3 ? 'It belongs at the top of the list.' : r === 2 ? 'Repair it when you\'re working there anyway.' : 'It may wait.', tone: r > 2 ? 'bad' : 'good', r: r }; },
goals: [['Find a disaster', function (v, r) { return r.r === 4; }], ['Find a serious problem that affects only a few', function (v, r) { return r.r === 3 && v.many === '1'; }]], tries: [{ many: '3', hard: '4' }, { many: '1', hard: '4' }]
});

FLOW.fold('review-sheet', { text: 'Three notes from a review of the ticket machine.', items: [
  ['"The machine is slow."', '<b>Where:</b> after choosing the island. <b>What:</b> four seconds without any reaction. <b>Consequence:</b> people press again and land on the next page by accident. <b>Rating:</b> 3. <b>Idea:</b> the button changes its colour at once.', 'moss'],
  ['"Too much text."', '<b>Where:</b> the first page. <b>What:</b> eleven lines of terms above the buttons. <b>Consequence:</b> the queue waits while newcomers read. <b>Rating:</b> 2. <b>Idea:</b> "Terms" as a button at the bottom.', 'lake'],
  ['"I like the big numbers."', '<b>Where:</b> the list of sailings. <b>What:</b> times in 40 millimetres, readable from two metres. <b>Keep it!</b> It belongs in the report, so that nobody makes them smaller.', 'mustard']
] });

BENCH.talk('rewrite-feedback', {
cases: [{ title: 'In the meeting room', who: 'Grace, Priya, Theo and Noor', intro: 'On the wall hangs the new page for buying tickets.', turns: [
  { say: 'Grace: "It looks somehow empty."', options: [['"Empty is modern."', '"Aha," says Grace, and says nothing more. The remark is gone, the feeling isn\'t.', 0], ['"What do you miss when you look for a ticket?"', '"The ferry! I don\'t see that it\'s us." That\'s something you can work with.', 2], ['"I\'ll add something."', 'What? You\'ll guess, and next time it looks "too full".', 1]], best: 1 },
  { say: 'Priya: "Can the logo be bigger?"', options: [['"Of course."', 'The logo grows, and the time of the ferry moves down.', 0], ['"No, logos should be small."', 'A rule without a reason. Priya is annoyed.', 0], ['"What should happen when the logo is bigger?"', '"People should see that the ticket is real." Then perhaps a line about payment helps more than a logo.', 2]], best: 2 },
  { say: 'Theo: "Nobody understands this icon."', options: [['"Did that happen in the test, or is it your impression?"', '"My impression." Good. Then you write it down as a question for the test.', 2], ['"I understand it."', 'Two opinions, no result.', 0], ['"Then I\'ll draw another one."', 'Perhaps it was fine. You don\'t know.', 1]], best: 0 },
  { say: 'Noor: "The two buttons look the same. I don\'t know which one to press."', options: [['"Matter of taste."', 'It wasn\'t one. Noor named an effect.', 0], ['"Good point. Buying is the goal, so the other one has to step back."', 'Observation, effect, goal. That\'s how it goes.', 2], ['"The left one, that\'s obvious."', 'To you. You drew it.', 0]], best: 1 }
], end: 'The trick is always the same: from the opinion back to the effect, and from there to the goal.' }]
});
})();
