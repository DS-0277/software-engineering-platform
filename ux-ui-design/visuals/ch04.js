/* Pictures and small labs of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

KTLAB.sort('fact-guess', {
bins: ['Fact', 'Guess', 'Open question'],
items: [
  ['40 of 60 calls yesterday were about the weather', 'Fact', 'Bea counted them.'],
  ['Families don\'t book on the phone, they use a computer', 'Guess', 'Plausible. But who has seen it?'],
  ['Where do the 54 who don\'t finish go?', 'Open question', 'Nobody claims to know. That\'s honest.'],
  ['Passengers want a loyalty card', 'Guess', 'It\'s Priya\'s wish. Whether it\'s the passengers\' wish is open.'],
  ['The app has 2.4 stars from 312 ratings', 'Fact', 'You can look it up.'],
  ['What does Leila do when the ferry is cancelled?', 'Open question', 'A good one: about what somebody does.'],
  ['Henrik\'s generation is afraid of technology', 'Guess', 'And an unfriendly one. Henrik video-calls the grandchildren every day.']
]
});

UX.axes('guess-map', {
x: ['we know a lot', 'we know little'], y: ['harmless if wrong', 'bad if wrong'],
items: [
  ['There\'s a connection at the pier', .78, .9, 'Nobody has measured it. If it\'s wrong, no ticket can be shown at the gate. Check it <b>this week</b>, with a phone and a walk.', 'red'],
  ['People decide on the way to the harbour', .7, .72, 'If it\'s true, the phone matters more than the computer. Ask at the pier.', 'persimmon'],
  ['Commuters know the times by heart', .3, .62, 'Bea sees it every day. Look at it when you\'re there anyway.', 'mustard'],
  ['A picture of the ferry sells more tickets', .72, .2, 'Unknown, and hardly important. Leave it.', 'lake'],
  ['Most people pay by card', .15, .55, 'It\'s in the accounts: 91%. Done.', 'moss'],
  ['Teal is a popular colour', .2, .12, 'It doesn\'t matter.', 'teal']
]
});

UX.axes('method-map', {
x: ['what people do', 'what people say'], y: ['why? (few people)', 'how many? (many people)'],
items: [
  ['Interview', .82, .16, 'An hour with one person. You hear reasons, stories and words. Chapter 5.', 'teal'],
  ['Watching on site', .16, .14, 'You see what nobody would mention, because it\'s so normal.', 'moss'],
  ['Survey', .84, .84, 'Many answers to simple questions. Only as good as the questions.', 'persimmon'],
  ['Website numbers', .14, .88, 'What thousands really did. Not why.', 'lake'],
  ['Usability test', .3, .3, 'People do a task with a design. You see where they get stuck. Chapter 12.', 'plum'],
  ['Diary', .58, .32, 'People write down over days what happens to them.', 'rose'],
  ['A/B test', .22, .74, 'Two versions, many people, one number. Chapter 32.', 'mustard'],
  ['Card sorting', .66, .54, 'How do people group things? Chapter 8.', 'walnut']
]
});

STUDIO.bench('method-choice', [
  ['"On which page do most people leave the booking?"', [['Interviews with five passengers', 'Five people can\'t tell you about thousands.'], ['The numbers of the website', 'It\'s all recorded there. You don\'t have to ask anybody.'], ['A survey', 'Who remembers the page on which they gave up?']], 1],
  ['"Why do they leave there?"', [['Watch some people buying a ticket', 'You see the moment, and you can ask right after it.'], ['Look at the numbers for longer', 'Numbers don\'t say why, however long you look.'], ['Ask Theo', 'Theo knows how it was built, not how it feels.']], 0],
  ['"How many passengers have a bicycle with them?"', [['Interview cyclists', 'They\'ll all say: I do.'], ['Look at the sales and count for a day at the pier', 'A number needs counting. An hour with a pencil is enough to check the sales.'], ['Estimate it', 'A guess, dressed up as a number.']], 1],
  ['"Would people use a wake-up service for the early ferry?"', [['Ask them: "Would you use it?"', 'They say yes, politely. Statements about the future aren\'t worth much.'], ['Send a wake-up text to ten volunteers by hand for a week', 'Then you see what they do. That\'s much more than an opinion.'], ['Build it and see', 'That costs weeks, and you can find out in one.']], 1]
]);

UX.lab('five-people', function (b) {
  var N = 24, svg = el('div'), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), out = el('b'), s = el('input', { type: 'range', min: 1, max: 15, value: 1, 'aria-label': 'People', style: 'width:100%', oninput: draw });
  function draw() { var n = +s.value, f = 0, h = ''; for (var i = 0; i < N; i++) { var p = .12 + (i * 7 % 10) / 18, seen = (i * 37 % 100) / 100 < 1 - Math.pow(1 - p, n); if (seen) f++; h += '<rect x="' + (8 + (i % 12) * 50) + '" y="' + (8 + Math.floor(i / 12) * 50) + '" width="42" height="42" rx="9" fill="' + (seen ? '#17695f' : '#e8d9ba') + '" stroke="#8a6a4a"/>'; } svg.innerHTML = '<svg viewBox="0 0 608 108" style="width:100%;height:auto;display:block">' + h + '</svg>'; out.textContent = n + (n === 1 ? ' person' : ' people'); say.innerHTML = '<b>' + f + ' of ' + N + ' problems found.</b> ' + (n < 3 ? 'Every new person shows you a lot.' : n < 7 ? 'Most of the frequent ones are there. Now repair them, and test again with new people.' : 'You\'re hearing the same things again and again. Better spend the money on a second round.'); }
  b.appendChild(out); b.appendChild(s); b.appendChild(svg); b.appendChild(say); b.appendChild(el('p', { class: 'sc-date', text: 'A model calculation. In real life, some problems are much rarer, and those need more people.' })); draw();
});

UX.hot('consent-form', {
screen: `s frame w=440 pad=20 gap=12
  t text "May we talk with you?" size=22 weight=700
  who text "We're Mai Sok and colleagues from Lantern Ferries. We'd like to know how people find out whether their ferry sails."
  time text "It takes about 45 minutes, here at the café."
  stop text "You can stop at any time, without a reason. You keep the $40 in any case." weight=600
  data text "We take notes and record the sound. Only our team of five hears it. We delete it after three months. Your name won't appear in any report."
  c1 check "You may record the sound"
  c2 check "You may use sentences of mine without my name"
  ask text "Questions or changed your mind? Mai Sok, 555 0142" size=14 color=soft`,
parts: { t: ['A question', 'Not "Declaration of consent pursuant to". A question can be answered with no.'], who: ['Who and what for', 'In two sentences. Nothing that sounds bigger than it is.'], stop: ['The way out', 'It stands in bold, and money doesn\'t depend on it. Otherwise people stay although they want to leave.'], data: ['What happens to the recording', 'Who, how long, and in which form. Exactly these three.'], c1: ['Two boxes instead of one', 'Somebody may agree to talk and not to be recorded. The boxes are empty at the start.'], ask: ['Afterwards, too', 'Consent can be withdrawn next week as well.'] },
all: 'Half a page. If your form is longer, nobody reads it, and then it isn\'t real consent.'
});

BENCH.steps('one-week', {
steps: [
  { t: 'Monday: questions', p: 'An hour with the whole team: facts, guesses, questions. Three questions remain. Bea hangs up a note at window 1: "$40 for 45 minutes".', cards: [['hours', '6', 'teal']] },
  { t: 'Tuesday: numbers and watching', p: 'In the morning, the numbers of the website: most people leave on the page "Date". From four to six in the afternoon, two people stand at the pier.', cards: [['hours', '9', 'teal']] },
  { t: 'Wednesday: talks', p: 'Three interviews, 45 minutes each, always in pairs: one asks, one writes. Half an hour between them, to sort the notes.', cards: [['hours', '10', 'teal'], ['spent', '$120', 'mustard']] },
  { t: 'Thursday: more talks', p: 'Three more. By the fifth, things begin to repeat. In the evening, all the notes hang on the wall.', cards: [['hours', '10', 'teal'], ['spent', '$240', 'mustard']] },
  { t: 'Friday: findings', p: 'Until noon, the notes are grouped. At two, Grace, Theo and Priya come and look at the wall. At three, the most important problem is chosen.', cards: [['hours', '7', 'teal'], ['findings', '5', 'moss'], ['spent', '$262 with coffee', 'mustard']] }
]
});

BENCH.dials('plan-calc', {
controls: [
  { id: 'n', label: 'Interviews', min: 0, max: 14, step: 1, value: 12 },
  { id: 'watch', label: 'Hours of watching', min: 0, max: 16, step: 1, value: 12 },
  { id: 'pair', label: 'Interviews in pairs', options: [['1', 'alone'], ['2', 'in pairs']], value: '2' },
  { id: 'team', label: 'Friday with the whole team', options: [['0', 'no'], ['1', 'yes']], value: '0' }
],
run: function (v) { var h = v.n * .75 * +v.pair + v.n * 1.5 + v.watch * 2 + v.watch * .5 + 8 + (v.team === '1' ? 6 : 0), $ = v.n * 40 + 22; h = Math.round(h); return { chart: { type: 'bar', horizontal: true, x: 'h', y: 'what', color: 'what', height: 190, data: [{ what: 'interviews', h: Math.round(v.n * .75 * +v.pair + v.n * 1.5) }, { what: 'watching', h: Math.round(v.watch * 2.5) }, { what: 'planning', h: 8 }, { what: 'Friday', h: v.team === '1' ? 6 : 0 }] }, cards: [['hours', h + ' of 70', h > 70 ? 'red' : 'moss'], ['thank-you money', '$' + $, 'mustard']], say: h > 70 ? 'Too much. Something will be left undone, and it\'s usually the thinking.' : v.team === '0' ? 'It fits. But nobody from the team has seen it. Will they believe you?' : v.n < 4 ? 'It fits, but with so few talks, one odd person tips the result.' : 'A plan that can work.', tone: h <= 70 && v.team === '1' && v.n >= 4 ? 'good' : 'bad', h: h }; },
goals: [['Stay within 70 hours', function (v, r) { return r.h <= 70; }], ['At least 5 interviews in pairs, 4 hours of watching, and Friday with the team', function (v, r) { return r.h <= 70 && v.n >= 5 && v.watch >= 4 && v.pair === '2' && v.team === '1'; }]], tries: [{ n: 6, watch: 5, pair: '2', team: '1' }]
});
})();
