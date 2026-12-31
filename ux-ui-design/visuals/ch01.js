/* Pictures and small labs of chapter 1 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
UX.old = {
  home: P(`
t text "LANTERN FERRIES ONLINE SERVICES" size=15 weight=700
n text "Welcome to our new booking portal. Please note that the portal is optimised for desktop use. For fares see tariff table B." size=13
a button "Portal login" kind=second w=fill
b button "Reservations" kind=second w=fill
c button "Tariffs" kind=second w=fill
d button "Company" kind=second w=fill`),
  form: P(`
t text "Reservation request" size=18 weight=700
a field "Origin code*" value=""
b field "Destination code*" value=""
c field "Date (YYYY-MM-DD)*" value=""
d field "Pax type*" value=""
go button "Submit" kind=second`),
  error: P(`
t text "Reservation request" size=18 weight=700
e text "ERR 40: INVALID INPUT" size=14 color=red weight=700
a field "Origin code*" value=""
b field "Destination code*" value=""
c field "Date (YYYY-MM-DD)*" value=""
d field "Pax type*" value=""
go button "Submit" kind=second`)
};
UX.fresh = P(`
t text "Where to?" size=26 weight=700
r frame gap=8 fill=card pad=14 radius=14 border=edge
  a text "Saltmere to Alder" size=18 weight=600
  b text "Today, next at 09:40" color=soft
who frame dir=row justify=between align=center fill=card pad=14 radius=14 border=edge
  w1 text "1 adult"
  w2 button "Change" kind=quiet
buy button "Buy for $12" w=fill fill=teal`);

BENCH.steps('bad-booking', {
steps: [
  { t: '07:20 The first page', p: 'Four grey buttons. Which one is "buy a ticket"? Leila tries "Tariffs", because a ticket costs money. That is a table with prices. Back. One minute gone.', html: UX.s(UX.old.home) },
  { t: '07:21 Four empty fields', p: 'Origin <b>code</b>? Leila has lived on Alder for ten years and has never seen a code. It is on page 3 of a PDF. Three minutes.', html: UX.s(UX.old.form) },
  { t: '07:24 "Pax type"', p: 'Pax is what people in the travel business say for passengers. Leila types "nurse". Then "1". Then "adult". Two minutes.', html: UX.s(UX.old.form, { sel: 'd' }) },
  { t: '07:26 Something is wrong', p: 'An error, and all four fields are empty again. Which one was it? The date: Leila wrote 4/12. Three minutes for doing everything once more.', html: UX.s(UX.old.error, { sel: 'e' }) },
  { t: '07:29 Done', p: 'Leila has a ticket and a bad mood, and tells two colleagues at work: "Just buy it at the window."', cards: [['Time', '9 min', 'red'], ['Wanted', '1 ticket', 'teal'], ['Fields filled in', '9', 'mustard']] }
]
});

UX.pair('first-better', {
text: 'Both screens sell the same ticket for the same price.',
left: ['Before', UX.old.form, 'Four questions in the language of the company.'],
right: ['After', UX.fresh, 'The likely answers are there already. Leila checks them and buys.'],
end: '<b>What changed?</b> The company still learns the same four things: from where, to where, when and who. But the phone knows the time, most trips start in Saltmere, and most people travel alone. So the screen <b>suggests</b> and Leila only corrects.'
});

UX.tabs('three-tickets', {
tabs: [
  ['Pretty but useless', UX.phone(`
pic img kind=ferry h=130 radius=14 alt="A ferry on a calm sea"
t text "Discover the islands" size=24 weight=700
b button "Buy ticket" w=fill fill=teal`), '<b>Good UI, bad UX.</b> Clear, friendly, easy to use, and nothing on it says that no ferry sails today. Leila buys, walks to the harbour and stands in the wind.', 'bad'],
  ['Plain but helpful', UX.phone(`
t text "NO SAILINGS TODAY" size=20 weight=700
u text "Wind force 9. We decide again at 14:00. A bus over the bridge to Rowan leaves at 10:00 from stop 4."`), '<b>Plain UI, good UX.</b> Nobody would hang it on a wall. Everybody knows what to do.', 'good'],
  ['Both', UX.phone(`
w frame gap=8 fill=butter pad=14 radius=14
  h frame dir=row gap=8 align=center
    i icon name=warn color=ink
    t text "No sailings today" size=20 weight=700
  u text "The wind is too strong. We decide again at 14:00."
c button "Tell me when you know" w=fill fill=teal
d button "Other ways to travel" kind=second w=fill`), '<b>Good UI and good UX.</b> The same facts, quick to see, and the next step is one tap away.', 'good']
]
});

UX.axes('neighbours', {
x: ['closer to people', 'closer to the screen'], y: ['making it', 'finding out'],
items: [
  ['User research', .14, .88, 'Talks with passengers, watches them, and brings back what they need. No drawing required.', 'teal'],
  ['Product management', .36, .62, 'Decides with everybody what comes first. Looks at people, at money and at time.', 'mustard'],
  ['Service design', .2, .3, 'Looks at everything around the screen: the window, the crew, the phone line, the sign at the pier.', 'moss'],
  ['Interaction design', .56, .42, 'Decides what happens after each tap, and in which order.', 'persimmon'],
  ['UX writing', .68, .24, 'Finds the words. Half of every interface is made of them.', 'lake'],
  ['Visual design', .86, .16, 'Letters, colours, space, pictures. Makes the important things look important.', 'rose'],
  ['Usability testing', .74, .8, 'Shows a design to people and watches where they get stuck. It belongs to research, but there is a screen on the table.', 'plum']
]
});

KTLAB.sort('useful-sort', {
bins: ['Not useful', 'Not usable', 'Not pleasant'],
items: [
  ['The app shows sailings, but not whether they are cancelled today', 'Not useful', 'It leaves out the one thing people need on a windy day.'],
  ['The button "Continue" is below the edge of the screen, and nobody finds it', 'Not usable', 'The function exists. People don\'t get to it.'],
  ['Every step makes a loud beep', 'Not pleasant', 'It works, and it\'s embarrassing on the bus.'],
  ['You can order a T-shirt, but not a return ticket', 'Not useful', 'Nobody opens a ferry app for a T-shirt.'],
  ['The price appears only after you have typed your address', 'Not usable', 'People can\'t compare, so they start again and again.'],
  ['The thank-you page looks like an error message', 'Not pleasant', 'You got your ticket, and it feels as if something broke.'],
  ['To change the date, you have to begin again', 'Not usable', 'It\'s possible, but much harder than it has to be.']
]
});

BENCH.dials('usable-dials', {
controls: [
  { id: 'who', label: 'Who', options: [['leila', 'Leila, buys every week'], ['marek', 'Marek, first visit'], ['henrik', 'Henrik, sees badly']], value: 'leila' },
  { id: 'when', label: 'When', options: [['calm', 'a quiet morning'], ['sun', 'sun on the screen'], ['late', 'the ferry leaves in 3 minutes']], value: 'calm' }
],
run: function (v) {
  var base = { leila: [97, 40, 4], marek: [78, 150, 3], henrik: [52, 260, 2] }[v.who], k = { calm: [1, 1, 0], sun: [.86, 1.3, -.5], late: [.8, .9, -1] }[v.when], e = Math.round(base[0] * k[0]), t = Math.round(base[1] * k[1]), s = Math.max(1, base[2] + k[2]);
  return { cards: [['get a ticket', e + ' of 100', e > 85 ? 'moss' : e > 60 ? 'mustard' : 'red'], ['time', t + ' seconds', t < 90 ? 'moss' : t < 170 ? 'mustard' : 'red'], ['satisfied', s + ' of 5', s >= 4 ? 'moss' : s >= 3 ? 'mustard' : 'red']], say: 'Always the same machine. The numbers are made up for practice, but the pattern is real: the answer depends on who asks, and when.', tone: e > 85 ? 'good' : 'bad' };
},
goals: [['Find a situation in which fewer than half of the people get a ticket', function (v, r) { return parseInt(r.cards[0][1], 10) < 50; }], ['Find the best case', function (v, r) { return v.who === 'marek' && v.when === 'calm' || v.who === 'leila' && v.when === 'late'; }]],
tries: [{ who: 'henrik', when: 'late' }, { who: 'marek', when: 'calm' }]
});

UX.lab('double-diamond', function (b) {
  var T = [['Discover', 'teal', 'You ride along, talk with nine passengers and read 60 notes from the phone line. You don\'t solve anything yet. That is hard to stand.'], ['Define', 'mustard', 'From many problems you choose one: "People don\'t find out in time whether their ferry sails." Now everybody works on the same thing.'], ['Develop', 'persimmon', 'Sixteen sketches in one afternoon: a text message, a light at the harbour, a line at the top of the app, a call. Most of them are bad, and that is fine.'], ['Deliver', 'lake', 'Three ideas are tried out with passengers. One stays, gets better twice and goes live.']];
  var W = 640, x = function (p) { return 20 + p * 600; }, svg = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), sl = el('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': 'Time', style: 'width:100%', oninput: draw });
  function draw() {
    var p = +sl.value / 100, k = Math.min(3, Math.floor(p * 4)), h = function (q) { var z = (q * 2) % 1; return 78 * (z < .5 ? z * 2 : 2 - z * 2); }, dots = '';
    for (var i = 0; i < 46; i++) { var q = (i * 37 % 100) / 100, s = ((i * 53 % 100) / 50 - 1) * .8; if (q <= p) dots += '<circle cx="' + x(q) + '" cy="' + (100 + s * h(q)) + '" r="4.5" fill="' + UX.COL[T[Math.min(3, Math.floor(q * 4))][1]] + '"/>'; }
    svg.innerHTML = '<svg viewBox="0 0 ' + W + ' 200" style="width:100%;height:auto;display:block"><path d="M20 100L170 22L320 100L170 178Z" fill="#f3e2ae" stroke="#b98512" stroke-width="2"/><path d="M320 100L470 22L620 100L470 178Z" fill="#cfe0ea" stroke="#2f6791" stroke-width="2"/>' + dots + '<line x1="' + x(p) + '" x2="' + x(p) + '" y1="14" y2="186" stroke="#33281f" stroke-width="3"/></svg>';
    say.innerHTML = '<b>' + (k + 1) + '. ' + T[k][0] + '</b> ' + T[k][2];
  }
  b.appendChild(svg); b.appendChild(sl); b.appendChild(say); draw();
});

BENCH.dials('cost-of-change', {
controls: [{ id: 'when', label: 'Noticed', options: [['sketch', 'on a sketch'], ['proto', 'in a clickable prototype'], ['code', 'when it is built'], ['live', 'after the release']], value: 'live' }],
run: function (v) { var d = { sketch: [1, 'You take a new sheet of paper.'], proto: [8, 'Two days of drawing are gone. It hurts a little.'], code: [60, 'Three people have worked for three weeks. Now everybody defends the idea, because it was expensive.'], live: [160, 'Passengers have learned the wrong way, the phone line is ringing, and the repair comes on top.'] }[v.when]; return { cards: [['hours lost', String(d[0]), d[0] < 10 ? 'moss' : 'red']], say: d[1] + ' (An example calculation for a small team.)', tone: d[0] < 10 ? 'good' : 'bad' }; },
goals: [['Lose fewer than 10 hours', function (v, r) { return +r.cards[0][1] < 10; }], ['Lose only one hour', function (v, r) { return +r.cards[0][1] === 1; }]], tries: [{ when: 'proto' }, { when: 'sketch' }]
});

KT3D.lab('harbour-tour', { set: 'harbour', view: { dist: 12.6, y: 1.1, z: -0.8, pitch: 0.34 },
  actors: {
    ferry: ['t_ferry', { x: -3.6, z: 0.9, ry: 0.4, tint: 'teal', tag: 'Heron', info: ['The Heron', '120 places. It sails to Alder and back all day.'] }],
    puffin: ['t_ferry', { x: 3.6, z: 0.7, ry: -0.5, s: 0.75, tint: 'persimmon', tag: 'Puffin', info: ['The Puffin', '60 places. Small, and the first one that stays at home in strong wind.'] }],
    chart: ['t_chart', { x: 0.75, y: 0.44, z: -2.3, s: 1.15, tint: 'butter', tag: 'timetable', info: ['The timetable', 'On paper, behind glass. Half of the passengers take a photo of it.'] }],
    machine: ['t_kiosk', { x: -1.7, y: 0.44, z: -2.45, s: 0.78, tint: 'teal', tag: 'ticket machine', info: ['The ticket machine', 'Bought in 2011. In the afternoon, the sun shines on its screen.'] }],
    leila: ['t_person', { x: -0.85, y: 0.44, z: -2.3, ry: -0.7, s: 0.8, tint: 'mustard', tag: 'Leila', info: ['Leila Haddad', 'A nurse who lives on Alder and sails to work.'] }],
    sunil: ['t_person', { x: 3.1, y: 0.44, z: -2.3, ry: 0.3, s: 0.8, tint: 'plum', tag: 'Sunil', info: ['Sunil Perera', 'The harbour master. Decides which ferry sails.'] }],
    flag: ['t_flag', { x: 3.75, y: 0.44, z: -2.4, tint: 'red', tag: 'wind', info: ['The flag', 'Sunil Perera, the harbour master, looks at it more often than at the app.'] }]
  },
  scenes: [
    { tab: 'A normal day', start: ['Saltmere harbour', 'Click the things with a label, then go on.'], steps: [
      { t: 'The ferries', p: 'The Heron leaves for Alder at 09:40, the Puffin at 10:15. Regulars like Leila know that by heart.', do: { ferry: { x: -2.4, idle: 'bob' } } },
      { t: 'The timetable', p: 'It hangs behind glass. It changes four times a year, and the photos on people\'s phones don\'t.', do: { chart: { idle: 'glow' } } },
      { t: 'The ticket machine', p: 'There is a queue in front of it, and next to it stands Bea Costa from window 1, who explains it. Again.', do: { machine: { idle: 'glow' }, chart: { idle: 'none' }, leila: { hop: 0.2 } } }
    ] },
    { tab: 'A windy day', start: ['The same harbour, wind force 8', 'What do the passengers know, and from whom?'], steps: [
      { t: 'The decision', p: 'At 07:05, Sunil Perera decides: the Puffin stays in the harbour. The Heron sails for now.', do: { flag: { idle: 'shake' }, puffin: { idle: 'shake' } } },
      { t: 'The message', p: 'Sunil rings the ticket office. Bea writes a sign by hand. The website finds out at 09:30, when somebody has time.', do: { chart: { idle: 'glow' } } },
      { t: 'The passengers', p: 'Eleven people wait for the Puffin at 10:15 with valid tickets from the app.', do: { machine: { idle: 'shake' } }, pop: ['red', 'Flow broken', 'The app sells tickets for a ferry that doesn\'t sail. Nobody told it.', 'close', 'I see'] }
    ] }
  ] });

UX.tabs('brief-two', {
tabs: [
  ['The e-mail', '<div class="uk-side bad"><p>Hi, our website is really old. We need something modern, with an app like the big airlines have. It should be simple, but with everything in it. Before summer please! Grace</p></div>', 'Modern, simple, everything. Nobody can say in September whether it worked. And <b>whom</b> it is for isn\'t mentioned.', 'bad'],
  ['The brief', '<div class="uk-side good"><p><b>Goal:</b> passengers know whether their ferry sails and buy a ticket without help.</p><p><b>People:</b> commuters in a hurry, families on their first visit, older islanders. On the phone, outdoors, often with a poor connection.</p><p><b>Limits:</b> $90,000, five people, live on 1 June. The payment provider stays.</p><p><b>Not included:</b> freight, a chat, a new logo.</p><p><b>Success:</b> 70 of 100 finish a booking (today 46). Fewer than 30 calls a day (today 60).</p></div>', 'One page. Everybody can now say "that\'s not in the brief", politely.', 'good']
]
});

STUDIO.bench('so-that', [
  ['Which one is a goal?', [['A chatbot for the website', 'A thing. What would be different for whom?'], ['Passengers hear about a cancelled ferry before they leave home', 'Right: a change in somebody\'s day. A text message, the radio or a light at the harbour could all do it.'], ['Use artificial intelligence', 'That is a tool, not even a thing yet.']], 1],
  ['Which one can be checked in September?', [['The booking is much easier', 'Easier than what, and who says so?'], ['People love the app', 'Lovely. How do you count that?'], ['70 of 100 people finish a booking they start', 'Yes. Today it is 46, and in September you count again.']], 2],
  ['Which one is a useful limit?', [['It should look good', 'That is a wish. Nobody would write the opposite.'], ['The payment provider can\'t be changed before next year', 'Good to know on day one, and painful in week ten.'], ['We don\'t have much money', 'How much is "not much"? A number lets you plan.']], 1]
]);
})();
