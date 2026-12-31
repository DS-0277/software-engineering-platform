/* Pictures and small labs of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;

STUDIO.bench('right-prototype', [
  ['"Do people understand that a ten-trip card can be shared?"', [['Paper: two sketches and a conversation', 'It\'s about understanding. Paper is enough, and tomorrow you\'ll know.'], ['Clickable mockups of all screens', 'Three days for one sentence.'], ['Real code with a database', 'Three weeks for one sentence.']], 0],
  ['"Can Marek buy tickets for four people and two bicycles in under three minutes?"', [['A photo of the start page', 'You can\'t do anything with a picture.'], ['Clickable wireframes with real texts', 'The way counts, not the green.'], ['A finished app', 'If the way is wrong, you\'ve built it for nothing.']], 1],
  ['"Does the text field show the right keyboard, and does the card number fill itself in?"', [['Paper', 'Paper has no keyboard.'], ['Clickable mockups', 'The fields in them are pictures. Nothing can be typed.'], ['A small form in real code', 'Only a real browser can answer that. One page is enough.']], 2],
  ['"Would Henrik talk to the machine?"', [['A cardboard machine with Bea\'s voice behind it', 'A Wizard of Oz with cardboard. You\'ll learn more than from any survey.'], ['Buy voice software', 'For what? First find out whether anyone wants it.'], ['A mockup of the microphone button', 'It looks nice and is silent.']], 0]
]);

BENCH.judge('rewrite-tasks', {
items: [
  { q: 'You want to find out whether people can find the last ferry back.', options: [['"Open the timetable and look for the last ferry."', 'The way is given away: open the timetable.'], ['"You\'re on Tern, and it\'s so lovely that you\'d like to stay as long as possible. When do you have to leave?"', '<b>Situation, goal, clear end:</b> 17:20.'], ['"How do you like our timetable?"', 'That isn\'t a task.']], answer: 1 },
  { q: 'You want to test the cancellation.', options: [['"Your child has a fever. You can\'t travel tomorrow. What do you do?"', '<b>No word from the screen.</b> Some people will look for "money back", others for "change".'], ['"Cancel your booking."', 'On the button it says "Cancel ticket". A search for words.'], ['"Imagine you\'re unhappy with us."', 'About what?']], answer: 0 },
  { q: 'You want to know whether the ten-trip card is understood.', options: [['"Buy a ten-trip card."', 'They search for the word, find it, done. You don\'t know whether they\'d have come up with it.'], ['"Find the cheapest fare."', 'Too vague: for whom, how often?'], ['"You\'ve found a job on Alder, three days a week. How will you pay for the ferry?"', '<b>The person has to come up with it.</b> That\'s what you want to know.']], answer: 2 }
], end: 'The best task sounds like the beginning of a story.'
});

BENCH.talk('henrik-session', {
cases: [
  { title: 'Task 2: to Rowan', who: 'Henrik', intro: 'Henrik wants to go home to Rowan. In front of Henrik there\'s a cardboard machine with a screen.', turns: [
    { say: '... (silence for 15 seconds, the finger hovers above "Other destinations")', options: [['"Rowan is at the top."', 'Henrik: "Oh, right." And you\'ll never know whether Henrik would have found it.', 0], ['Wait, and after a while: "What are you looking for just now?"', 'Henrik: "Rowan. But up there it says \'Popular destinations\'. I thought that was advertising." <b>That\'s</b> a finding!', 2], ['"Take your time, it isn\'t that easy."', 'Henrik now thinks it\'s a test of ability.', 1]], best: 1 },
    { say: '"I\'m probably just too old for this."', options: [['"Not at all, that happens to young people too!"', 'Kind. But it\'s still about Henrik.', 1], ['"That\'s our fault, not yours. This is exactly what we need to see. What would have helped you?"', 'Henrik laughs: "The word \'Rowan\' in big letters, that\'s all."', 2], ['"Shall we stop?"', 'Henrik feels like a failure.', 0]], best: 1 },
    { say: '"Is that right?" Henrik looks at you, the finger on "Pay".', options: [['"Yes, exactly."', 'From now on, Henrik will ask before every step.', 0], ['"What do you think?"', 'Henrik: "It says $15, that\'s what it costs. But does it take my card?" Another finding.', 2], ['Nod', 'Also an answer.', 0]], best: 1 },
    { say: '"There! It works. Very good, your machine."', options: [['"Thank you! What was the most difficult part?"', 'Henrik thinks: "The beginning. After that, it was fine." You note: the beginning.', 2], ['"Great, so you\'d use it?"', '"Yes, yes." Politeness. Worth nothing.', 0], ['"Then we\'re done."', 'And the best eight minutes are gone.', 1]], best: 0 }], end: 'Three findings: "Popular destinations" looks like advertising, the word Rowan has to be large, and nobody knows which cards the machine takes. All three from moments in which you kept quiet.' }
]
});

UX.tabs('test-kind', {
tabs: [
  ['Ticket machine', '<p><b>In person, at the pier.</b></p><p>The sun, the queue, the wet fingers: none of that is there in a video call.</p>', 'Two hours at the harbour, five people.'],
  ['Passengers abroad', '<p><b>By video call.</b></p><p>Nobody has to travel. They share the screen of their own phone.</p>', 'Plan ten minutes for the technology.'],
  ['Which of two?', '<p><b>On their own.</b></p><p>"Which of two start pages is understood faster?" One clear question, 40 people by tomorrow, times measured to the second.</p>', 'And no answer to "Why?".'],
  ['Henrik, 74', '<p><b>In person, at home.</b></p><p>You see the lamp, the magnifying glass and the real distance to the screen.</p>', 'And Henrik is relaxed there.'],
  ['A brand new idea', '<p><b>In person or by video.</b></p><p>You\'ll want to ask questions, and the person will want to as well.</p>', 'On their own, it goes wrong if nobody understands the idea.']
]
});

BENCH.dials('five-chart', {
controls: [{ id: 'p', label: 'Of 100 people, it hits', min: 2, max: 60, step: 1, value: 10 }, { id: 'n', label: 'People in the test', min: 1, max: 30, step: 1, value: 3 }],
run: function (v) { var f = function (n) { return Math.round((1 - Math.pow(1 - v.p / 100, n)) * 100); }, c = f(v.n); return { chart: { type: 'column', x: 'people', y: 'chance', h: 240, legend: false, data: [1, 3, 5, 8, 12, 20, 30].map(function (n) { return { people: n + '', chance: f(n) }; }) }, cards: [['seen at least once', c + '%', c >= 80 ? 'moss' : 'red'], ['time for the tests', (v.n * 1.5).toFixed(1).replace('.0', '') + ' h', v.n <= 10 ? 'moss' : 'mustard']], say: v.p < 8 ? 'A rare problem. You find this by reading complaints, figures and error logs rather than in a test.' : c >= 80 ? 'You\'ll probably see it.' : 'You might well miss it.', tone: c >= 80 ? 'good' : 'bad', c: c }; },
goals: [['A problem that hits a third: see it with at least 80%, with as few people as possible (at most 5)', function (v, r) { return v.p >= 30 && v.p <= 36 && v.n <= 5 && r.c >= 80; }], ['One that hits 15 of 100: how many for 80%? (at most 12)', function (v, r) { return v.p === 15 && v.n <= 12 && r.c >= 80; }]], tries: [{ p: 33, n: 5 }, { p: 15, n: 10 }]
});

UX.axes('findings-map', {
x: ['quickly repaired', 'much work'], y: ['small', 'serious'],
items: [
  ['"Popular destinations" looks like advertising', .1, .82, '4 of 5 looked past it. Two words changed: "Where to?" <b>First.</b>', 'teal'],
  ['The price is only shown at the end', .35, .75, '3 of 5 went back once more. The sum moves to the bottom of every screen. <b>First.</b>', 'teal'],
  ['The card reader isn\'t recognised', .85, .92, '2 of 5, but a 4: they couldn\'t pay. A new sign now, a new reader later. <b>Quick help first, then the big solution.</b>', 'persimmon'],
  ['Children under 4 forgotten', .28, .5, '2 of 5 bought a ticket for Ola. A line: "Under 4 travel free".', 'moss'],
  ['No Khmer', .7, .62, '1 of 5. Whom it hits, it blocks. Plan it.', 'persimmon'],
  ['"Funny green"', .15, .06, 'One person said so. Everybody could read it.', 'mustard'],
  ['The map doesn\'t turn', .92, .18, '1 of 5 tried. Leave it.', 'mustard']
]
});

BENCH.steps('three-rounds', {
steps: [
  { t: 'Round 1: a menu', p: '5 people. <b>1 of 5</b> gets the price for the family right. "Which one\'s the category for a nine-year-old?" Time: 2:40 for this one screen.', html: UX.s(P('t text "Fare category" size=21 weight=700\na field "Category" value="ADT Adult"\nb field "Number" value="1"\nc button "Add" kind=second w=fill\nd button "Continue" kind=main w=fill')), cards: [['right', '1 of 5', 'red'], ['time', '2:40', 'red']] },
  { t: 'Round 2: rows with plus and minus', p: '5 new people. <b>3 of 5</b>. Better! But two buy a ticket for Ola: "Three years old, that\'s a child, isn\'t it?" A new problem that was hidden behind the first one.', html: UX.s(P('t text "Who\'s travelling?" size=21 weight=700\na frame dir=row justify=between align=center\n  a1 text "Adults"\n  a2 button "−  1  +" kind=second\nb frame dir=row justify=between align=center\n  b1 text "Children"\n  b2 button "−  2  +" kind=second\nd button "Continue" kind=main w=fill')), cards: [['right', '3 of 5', 'mustard'], ['time', '1:10', 'mustard']] },
  { t: 'Round 3: ages and a running sum', p: '5 new people. <b>5 of 5</b>. The ages are written on it, under 4 is a row of its own with "free", and the sum moves along.', html: UX.s(P('t text "Who\'s travelling?" size=21 weight=700\na frame dir=row justify=between align=center\n  a1 text "Adults, $18"\n  a2 button "−  1  +" kind=second\nb frame dir=row justify=between align=center\n  b1 text "4 to 15 years, $9"\n  b2 button "−  1  +" kind=second\nc frame dir=row justify=between align=center\n  c1 text "Under 4, free"\n  c2 button "−  1  +" kind=second\nsum text "Together $27" size=19 weight=700\nd button "Pay $27" kind=main w=fill')), cards: [['right', '5 of 5', 'moss'], ['time', '0:35', 'moss']] },
  { t: 'What it cost', p: 'Three rounds, 15 people, 9 working days. After the launch, the same mistake would have cost: complaints, refunds, and Theo twice.', cards: [['days', '9', 'teal'], ['rounds', '3', 'teal']] }
]
});
})();
