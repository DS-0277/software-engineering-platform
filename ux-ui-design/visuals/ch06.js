/* Pictures and small labs of chapter 6 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

UX.tabs('topic-or-sentence', {
tabs: [
  ['A drawer', '<div class="uk-side"><b>Weather</b><p>"Kaya writes to the whole street."</p><p>Leila looks at the phone 7 times in 2 hours.</p><p>"The website always says all fine."</p></div>', '"Weather" is a drawer. You close it, and nobody knows what\'s in it.', 'bad'],
  ['A statement', '<div class="uk-side"><b>Islanders have built their own warning system, because ours comes too late</b><p>"Kaya writes to the whole street."</p><p>Leila looks at the phone 7 times in 2 hours.</p><p>"The website always says all fine."</p></div>', 'Whoever reads only the heading already knows the most important thing. And they can disagree, which is good.', 'good']
]
});

STUDIO.bench('finding-parts', [
  ['"Four of six regulars check the weather with neighbours, because our website is updated two hours too late."', [['To whom it happens', 'It says so: four of six regulars.'], ['Why it matters', 'Right. So what? Add: "They don\'t trust the website any more, and 40 of them ring us every windy day."'], ['The reason', 'It\'s there: two hours too late.']], 1],
  ['"People can\'t read the ticket at the gate, and boarding takes four minutes longer."', [['Who, and how many', 'Right. All? In the sun? Three of ten we watched?'], ['The consequence', 'It\'s there: four minutes.'], ['What happens', 'It\'s there: they can\'t read it.']], 0],
  ['"Two of three cyclists stood on the wrong side of the pier and had to push through the queue."', [['What happens', 'It\'s there, and one can really see it.'], ['A solution', 'It doesn\'t belong there. Not yet.'], ['The reason', 'Right. The sign hangs behind the flag: nobody sees it when coming from the town.']], 2]
]);

BENCH.dials('finding-builder', {
controls: [
  { id: 'who', label: 'Whom', options: [['0', '"users"'], ['1', '3 of 4 families']], value: '0' },
  { id: 'what', label: 'What', options: [['0', '"have problems"'], ['1', 'leave the price list and go to the window']], value: '0' },
  { id: 'why', label: 'Why', options: [['0', 'left out'], ['1', 'no age limit for children is given']], value: '0' },
  { id: 'so', label: 'Consequence', options: [['0', 'left out'], ['1', 'one family missed the ferry']], value: '0' }
],
run: function (v) { var n = +v.who + +v.what + +v.why + +v.so; return { html: '<p style="font-size:18px;line-height:1.5"><b>' + (v.who === '1' ? 'Three of four families' : 'Users') + ' ' + (v.what === '1' ? 'leave the price list and go to the window' : 'have problems with the prices') + (v.why === '1' ? ', because it doesn\'t say from which age children pay' : '') + '.' + (v.so === '1' ? ' One family missed the ferry that way.' : '') + '</b></p>', say: 'Theo: ' + (n === 4 ? '"Ah. Then I\'ll write the age beside the price. I can do that today."' : n === 3 ? '"Nearly. One question is still open."' : n >= 1 ? '"Sounds important. But what exactly should I look at?"' : '"Which ones? What sort? Should I do something?"'), tone: n === 4 ? 'good' : 'bad', n: n }; },
goals: [['Write a finding that Theo can work with', function (v, r) { return r.n === 4; }]], tries: [{ who: '1', what: '1', why: '1', so: '1' }]
});

UX.hot('persona-card', {
screen: `s frame w=440 pad=20 gap=12
  top frame dir=row gap=14 align=center
    pic img kind=person w=72 h=72 radius=36 alt="Portrait of a person in a coat"
    who frame gap=2 w=fill
      n text "Leila, the commuter" size=20 weight=700
      sub text "Travels 5 times a week, often after a night shift" size=15 color=soft
  quote text "I just want to know if it's sailing. Everything else I know by heart." size=17 font=serif
  goal text "Wants: to be home on time, without having to think" size=15
  now text "Today: looks at the phone 7 times on windy days, trusts the neighbour's message" size=15
  block text "In the way: news too late, unclear if the ticket is valid for the next ferry" size=15
  sit text "Situation: one hand, tired, poor signal at the pier" size=15
  src text "From 6 talks with regulars and 2 afternoons at the pier, June" size=13 color=soft`,
parts: { who: ['Name and role', 'A name that\'s easy to say, and what makes this group special: <b>often and tired</b>. Not "nurse, 34". That\'s only the costume.'], quote: ['A real sentence', 'One regular said exactly this. It sounds different from anything one would make up.'], goal: ['The goal', 'What does Leila want to achieve in life, not in the app?'], now: ['Today', 'What people do now is the competitor of your design.'], block: ['In the way', 'Comes straight from the themes on the wall.'], sit: ['The situation', 'For the design, it\'s the most valuable line: one hand, tired, poor signal.'], src: ['The source', 'Without it, a persona is a fairy tale. With it, everybody can check.'] },
all: 'There\'s no age on it. Would it change anything?'
});

BENCH.steps('job-rivals', {
steps: [
  { t: 'Leila: know whether it sails', p: 'The app competes with a neighbour who writes to 31 people. Kaya is faster, free, and has a sense of humour.', table: { head: ['Hired today', 'Good', 'Bad'], rows: [['Kaya\'s message', 'early, trusted', 'not on holiday weeks'], ['Our website', 'official', 'two hours late'], ['A look out of the window', 'immediate', 'the wind is different at sea']] } },
  { t: 'Marek: a good day for the children', p: 'The rival isn\'t another ferry. It\'s the swimming pool, where one knows exactly what it costs.', table: { head: ['Hired today', 'Good', 'Bad'], rows: [['Swimming pool', 'one price, no plan needed', 'known already'], ['Trip to Tern', 'an adventure', 'many open questions'], ['Staying at home', 'free', 'you know how that ends']] } },
  { t: 'What follows', p: 'For Leila, the message has to come earlier than Kaya\'s. For Marek, the page has to be as clear as the entrance to the pool: one price, one time to be back.', cards: [['new functions', '0', 'moss'], ['better understood', '2 jobs', 'teal']] }
]
});

UX.journey('marek-journey', {
steps: [
  ['The idea', 4, '<b>Tuesday.</b> A colleague shows a photo of the lighthouse on Tern. <b>Touchpoint:</b> none of ours.', '<b>Chance:</b> none, and that\'s fine. Not every step belongs to us.'],
  ['Planning', 2, '<b>Wednesday to Friday.</b> Prices for children? Bicycles? Last ferry back? Marek has five pages open. <b>Touchpoint:</b> website.', '<b>Chance:</b> one page "A day with children" with one price for everybody.'],
  ['Buying', 1.5, '<b>Friday, 21:40.</b> The form asks for a code. The children should have been in bed long ago. <b>Touchpoint:</b> website.', '<b>Chance:</b> three islands to choose from, and the price worked out.'],
  ['Getting there', 3, '<b>Saturday, 08:05.</b> Where do the bicycles go? Someone points to the left. <b>Touchpoint:</b> signs, crew.', '<b>Chance:</b> "Bicycles: left ramp, from 08:10" on the ticket.'],
  ['The crossing', 5, 'Jan is allowed to blow the horn. <b>Touchpoint:</b> crew.', 'Don\'t change <b>anything</b> here. It also belongs on the map, so that nobody saves it away.'],
  ['On Tern', 4, 'Lighthouse, ice cream, a flat tyre. Marek looks at the clock every ten minutes. <b>Touchpoint:</b> the ticket.', '<b>Chance:</b> "Last ferry back: 17:20" in big letters.'],
  ['The way back', 1, 'At 17:05, 70 people stand at the pier for 60 places. Nobody had said that it could be full. <b>Touchpoint:</b> crew.', '<b>Chance:</b> free places on the way back, shown already while buying.'],
  ['Afterwards', 3, 'Jan tells everyone about the horn. Marek tells everyone about the queue. <b>Touchpoint:</b> an e-mail with a survey.', '<b>Chance:</b> ask one question, and only on Monday.']
]
});

UX.lab('blueprint', function (b) {
  var L = ['Passenger', 'Front stage', 'Backstage', 'Support'], C = ['teal', 'lake', 'persimmon', 'plum'], T = [['06:00', ['Looks at the website', 'Website: "All on schedule"', 'Nobody is at work', 'Timetable from yesterday'], 'The website says something that nobody has checked. It would be more honest to say: "We decide at 7."'], ['07:05', ['Is still asleep or on the bus', '', 'Sunil decides: the Puffin stays', 'Weather service'], 'The most important information of the day exists, and only one person has it.'], ['07:10', ['Rings up: engaged', '', 'Sunil phones Bea. Bea writes it down', 'Telephone'], 'From here on, the news travels by hand.'], ['08:00', ['On the way to the harbour', 'App still sells the 10:15', 'Bea has six people at the window', 'Booking system doesn\'t know anything'], 'This is where new damage is done: tickets for a ferry that doesn\'t sail.'], ['09:20', ['Reads the sign, is annoyed', 'Sign made of cardboard', 'Bea finally has a free minute', ''], 'Two hours and fifteen minutes after the decision.'], ['09:30', ['Asks for the money back', 'Website: "Puffin cancelled"', 'Priya edits the website', 'Password for the website, only Priya has it'], 'One password decides when 300 people find out.']];
  var box = el('div', { style: 'display:grid;gap:7px' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), s = UX.seg(T.map(function (t) { return t[0]; }), function (i) { box.replaceChildren.apply(box, L.map(function (l, k) { return el('div', { class: 'uk-side', style: 'border-top:0;border-left:7px solid ' + UX.COL[C[k]] + (k === 2 ? ';margin-top:12px' : '') }, [el('small', { text: l + (k === 2 ? ' (invisible to the passenger)' : ''), style: 'color:#5a4833;display:block' }), el('b', { text: T[i][1][k] || 'nothing' })]); })); say.innerHTML = T[i][2]; });
  b.appendChild(s); b.appendChild(box); b.appendChild(say); s.go(0);
});

UX.axes('problem-map', {
x: ['few people, mildly', 'many people, badly'], y: ['hard for us to change', 'we can change it'],
items: [
  ['Nobody learns early that a ferry is cancelled', .9, .78, 'Up to 300 people a day, and the consequences are bad. And we could change it with one button for Sunil. <b>That\'s the one.</b>', 'red'],
  ['The booking form speaks in codes', .8, .9, 'Everybody who books. Easy to change. A strong second place.', 'persimmon'],
  ['The way back is full', .55, .55, 'On sunny Saturdays only, but then badly.', 'mustard'],
  ['The machine stands in the sun', .5, .32, 'Turning it round costs $4,000 and a permit.', 'walnut'],
  ['The Puffin can\'t sail in strong wind', .72, .06, 'Hurts many people. But that\'s physics and no design problem.', 'plum'],
  ['Two different teals', .06, .94, 'Done in five minutes. It helps nobody. Tempting!', 'teal'],
  ['No oat milk in the café', .12, .5, 'Passed on to the café.', 'lake']
]
});

STUDIO.bench('hmw', [
  ['For the problem with the prices for families:', [['How might we improve everything for families?', 'Where would you start?'], ['How might we make the price table two-coloured?', 'That\'s one solution, with a question mark.'], ['How might we help families to be sure of the price before the queue?', 'A need, a moment, and many ways to get there.']], 2],
  ['For Henrik at the machine:', [['How might we make it possible to buy without reading anything small?', 'Voice, big letters, a card, a person: everything is still open.'], ['How might we move Henrik to the window?', 'Then the machine stays bad for everybody else.'], ['How might we enlarge the font to 24?', 'Good, and it\'s one of many ideas.']], 0]
]);

UX.lab('story-builder', function (b) {
  var S = { who: [['a user', 0, 'Who? Leila or Marek?'], ['a parent on a first visit', 1, ''], ['a system', 0, 'Systems don\'t want anything.']], what: [['a price calculator with sliders', 0, 'Then I\'ll build sliders. Would one sentence have been enough?'], ['to see the whole price for all of us', 1, ''], ['a better page', 0, 'Better in what way?']], why: [['the page looks modern', 0, 'And what does the parent get out of it?'], ['I can see the price', 0, 'That\'s the same as the middle part.'], ['I don\'t have to ask with a queue behind me', 1, '']] }, v = { who: 0, what: 0, why: 0 }, out = el('p', { class: 'bn-q', 'aria-live': 'polite' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() { out.textContent = 'As ' + S.who[v.who][0] + ', I want ' + S.what[v.what][0] + ', so that ' + S.why[v.why][0] + '.'; var bad = ['who', 'what', 'why'].filter(function (k) { return !S[k][v[k]][1]; }); say.className = 'sf-r ' + (bad.length ? 'bad' : 'good'); say.innerHTML = 'Theo: ' + (bad.length ? '"' + S[bad[0]][v[bad[0]]][2] + '"' : '"Ah! Then perhaps I\'d simply add it up when they choose how many they are. That\'s half a day." <b>Thanks to the why, Theo found a simpler way.</b>'); }
  [['who', 'As ...'], ['what', 'I want ...'], ['why', 'so that ...']].forEach(function (k) { b.appendChild(el('b', { text: k[1] })); var s = UX.seg(S[k[0]].map(function (x) { return x[0]; }), function (i) { v[k[0]] = i; draw(); }, k[1]); b.appendChild(s); s.go(0); });
  b.appendChild(out); b.appendChild(say); draw();
});
})();
