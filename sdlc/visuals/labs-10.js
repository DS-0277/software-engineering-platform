/* Tools inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('agree-the-contract', {
    kind: 'code',
    text: `<p>The app shows "Booked: undefined at NaN". Compare what the server sends and what the app reads. The contract in <code>contract.js</code> says what's right: finish it, then change the other two so that all tests pass.</p>`,
    files: {
      'contract.js': `// What an answer to POST /visits looks like: name of the field and its type
const visitAnswer = {
  id: 'string',
  start: 'string',      // clinic time, for example "2027-05-04T09:20"
  // plant is missing here. It's a text, too.
};

function keepsTo(answer, contract) {
  return Object.keys(contract).every(k => typeof answer[k] === contract[k]);
}`,
      'server.js': `function bookVisit(request) {
  return { visit_id: 42, startTime: 1809501600, plant: request.plant };
}`,
      'app.js': `function showBooking(answer) {
  return 'Booked: ' + answer.plantName + ' at ' + answer.start.slice(11);
}`,
      'contract.test.js': `const answer = bookVisit({ slotId: 's-0504-0920', start: '2027-05-04T09:20', plant: 'Fern' });

test('the server keeps to the contract', () => expect(keepsTo(answer, visitAnswer)).toBe(true));
test('the start is the time at the clinic', () => expect(answer.start).toBe('2027-05-04T09:20'));
test('the app shows plant and time', () => expect(showBooking({ id: 'v-7', start: '2027-05-04T09:20', plant: 'Fern' })).toBe('Booked: Fern at 09:20'));`
    },
    lock: ['contract.test.js'],
    goals: [
      { t: 'The contract names the field <code>plant</code> with its type', js: `return visitAnswer.plant === 'string';` },
      { t: 'The server answers with <code>id</code>, <code>start</code> and <code>plant</code>, and nothing else', js: `return same(Object.keys(bookVisit({ start: '2027-05-05T10:00', plant: 'Ivy' })).sort(), ['id', 'plant', 'start']) && typeof bookVisit({ start: 'x', plant: 'Ivy' }).id === 'string';` },
      { t: 'All three tests pass', js: `return T.length === 3 && T.every(t => t.ok);` }
    ],
    ask: [
      { q: 'The app team says: "Our app could simply also accept <code>visit_id</code>." Would that be better?', options: [['No. There\'s one contract, and both sides change until they keep to it.', 'Otherwise the contract is only a suggestion.'], ['Yes, if it\'s written in the wiki', 'The machine checks the contract, not the wiki.'], ['Yes, then it works right away', 'And the front desk? And in a year, both names are everywhere.']], answer: 0 }
    ],
    hint: 'The contract is right about the names: <code>id</code>, <code>start</code>, <code>plant</code>. The server has to send a text for the start: <code>request.start</code>. The app reads <code>answer.plant</code>.',
    solution: `=== contract.js
const visitAnswer = {
  id: 'string',
  start: 'string',      // clinic time, for example "2027-05-04T09:20"
  plant: 'string',
};

function keepsTo(answer, contract) {
  return Object.keys(contract).every(k => typeof answer[k] === contract[k]);
}
=== server.js
function bookVisit(request) {
  return { id: 'v-42', start: request.start, plant: request.plant };
}
=== app.js
function showBooking(answer) {
  return 'Booked: ' + answer.plant + ' at ' + answer.start.slice(11);
}`
  });

  DESK.lab('the-review', {
    kind: 'sim',
    who: 'The review', meters: { found: ['Found', 10], mood: ['Priya\'s mood', 60], time: ['Minutes left', 60, '', 0, 60] },
scenes: {
  a: { t: 'The beginning', p: 'Five people around the table. Priya has sent the page two days before.', c: [
    { a: '"Priya, please present it." 25 minutes of slides.', e: 'time-25 found+5', r: 'Everybody had read it already. Now there are 35 minutes left.' },
    { a: '"All of you have read it. Which part worries you most? Everybody one sentence, Priya last."', e: 'time-5 found+20 mood+5', r: 'Elif: "Two people, one slot." Kofi: "Old copies." Theo: "How does Paul notice it?"' },
    { a: '"Has anybody got anything to say?"', e: 'time-3', r: 'Silence. Then Jonas talks about the font.' } ] },
  b: { t: 'The question', p: 'You look at the drawing: Paul\'s computer keeps the bookings and sends them later. How do you ask about it?', c: [
    { a: '"This won\'t work."', e: 'mood-25', r: 'Priya folds her arms. From now on she defends it.' },
    { a: '"Let\'s play it through: the internet is gone from 10 to 11. At 10:20 Paul books 15:00. At 10:30 a customer does the same on the web page. What happens at 11?"', e: 'found+35 time-10', r: 'Priya draws, stops, laughs. "Oh. The later one wins. And that\'s Paul\'s."' },
    { a: '"Nice. Looks good."', e: 'mood+5', r: 'It looked good until May.' } ] },
  c: { t: 'The discussion', p: 'Now everybody has a solution. Three people are talking at the same time.', c: [
    { a: 'Let them. It\'s creative.', e: 'time-25 mood-5', r: 'Half an hour later there are five solutions and a headache.' },
    { a: '"We\'ve found the problem. The solution isn\'t for all of us. Priya and Elif, can you do that afterwards? Two ideas are on the board."', e: 'mood+15 time-5 found+5', r: 'Priya already has one: a few times a day are kept for the desk.' },
    { a: 'Decide it yourself right away.', e: 'mood-15 time-3', r: 'It was the second-best idea. Priya knew the best one.' } ] },
  d: { t: 'The end', p: 'Eight minutes left.', c: [
    { a: '"Thanks, that was good!" Everybody leaves.', e: 'mood+3', r: 'A week later nobody knows any more what Priya wanted to change.' },
    { a: '"To sum up: slots kept for the desk, Priya, by Thursday. Show how old the list is, Theo. The rest stays as it is. Priya, may you begin after that?"', e: 'found+15 mood+10', r: 'Three lines in the decision folder. Priya begins on Friday.' },
    { a: '"We\'ll meet again next week, all of us."', e: 'mood-10', r: 'Everybody sighs.' } ] },
  z: { t: 'After the review', p: 'What remains?' }
},
ends: [[function (m) { return m.found >= 75 && m.mood >= 65; }, 'good', 'An eraser was enough', 'The worst mistake of the design was found by a single example. Priya would present something again next week, and that\'s at least as important.'], [function (m) { return m.found >= 45; }, 'mixed', 'Found, but', 'The mistake has been found. Was there time and goodwill left as well?'], [function () { return true; }, 'bad', '"Looks good"', 'In May, two people stand there at 15:00, each with a confirmation. The drawing had shown it.']],
    goals: [
      { t: 'Reach the end at which the mistake is found and Priya would like to come again', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Let everybody name their worry first. Then play through a concrete case. Leave the solution to those who build it.',
    solution: `2 2 2 2`
  });

  DESK.lab('choose-diagram-tool', {
    kind: 'stack',
    crits: [['stay', 'Stays up to date', 'How easily is it changed together with the code?'], ['quick', 'Quick', 'From the head onto the page'], ['nice', 'Free to design', 'Can it look exactly as you want?'], ['all', 'Everybody can', 'Also people who don\'t write code'], ['zoom', 'Several levels', 'From the overview to the detail']],
options: [
  { id: 'mermaid', n: 'Mermaid', note: 'Text in the code folder, GitHub shows it as a picture', s: { stay: 5, quick: 4, nice: 2, all: 2, zoom: 2 } },
  { id: 'struct', n: 'Structurizr', note: 'One model as text, several views (C4)', s: { stay: 5, quick: 2, nice: 2, all: 1, zoom: 5 } },
  { id: 'drawio', n: 'draw.io', note: 'Drawing with the mouse, the file can be kept with the code', s: { stay: 3, quick: 4, nice: 5, all: 4, zoom: 3 } },
  { id: 'miro', n: 'Miro', note: 'A large shared board in the browser', s: { stay: 1, quick: 5, nice: 4, all: 5, zoom: 2 } },
  { id: 'photo', n: 'Photo of the whiteboard', note: 'A minute of work', s: { stay: 1, quick: 5, nice: 3, all: 5, zoom: 1 } }
],
needs: [
  { id: 'pr', t: 'A change to the drawing is part of the same pull request as the code', no: { miro: 'The board lives somewhere else, and nobody thinks of it.', photo: 'You can\'t change a photo, only take a new one.' }, yes: { drawio: 'The file can be in the folder and is changed with it.' } }
],
weights: { stay: 1, quick: 4, nice: 4, all: 4, zoom: 1 }, can: ['out', 'weight', 'pick'], why: 'Why this one, and what do you use for the first idea?',
    goals: [
      { t: 'What can\'t be part of a pull request is ruled out', f: function (s, h) { return (h.needsDone); } },
      { t: '"Stays up to date" is the most important', f: function (s, h) { return (h.weight('stay') >= 4 && ['quick','nice','all','zoom'].every(c => h.weight(c) < h.weight('stay'))); } },
      { t: 'You\'ve chosen one that\'s left, with a reason of at least ten words', f: function (s, h) { return (h.pick && h.left.includes(h.pick) && h.why >= 10); } }
    ],
    hint: 'Two of the five can\'t be changed together with the code. Then set the weight "Stays up to date" to 5 and the others lower.',
    solution: `out miro pr
out photo pr
weight stay 5
weight quick 3
weight nice 1
weight all 2
weight zoom 2
pick mermaid
why text It's text beside the code and is changed in the same pull request. For the first idea we still use the whiteboard.`
  });
})();
