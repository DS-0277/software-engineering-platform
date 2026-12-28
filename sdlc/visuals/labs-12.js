/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('choose-backend', {
    kind: 'stack',
    from: 'backend', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'share', t: 'Cancelling and prices are the same rules in the backend, on the web page and at the front desk, written once', no: { django: 'The rules would have to be written a second time, in Python.', fastapi: 'The rules would have to be written a second time, in Python.', spring: 'The rules would have to be written a second time, in Java or Kotlin.', dotnet: 'The rules would have to be written a second time, in C#.', go: 'The rules would have to be written a second time, in Go.', rails: 'The rules would have to be written a second time, in Ruby.', laravel: 'The rules would have to be written a second time, in PHP.', rust: 'The rules would have to be written a second time, in Rust. (It would run in the browser, too, but nobody except Jonas can read it.)' }, yes: { node: 'TypeScript runs in all three places.' } }
],
weights: { learn: 3, hire: 3, ready: 3, fast: 3, safe: 3 }, why: 'What do we get, and what do we have to add ourselves?',
    goals: [
      { t: 'First, set weights that fit the clinic: "People" at 4 or 5, "Fast under load" at 0 or 1', f: function (s, h) { return (h.weight('hire') >= 4 && h.weight('fast') <= 1); } },
      { t: 'Then use the one hard need: eight fall out', f: function (s, h) { return (h.needsDone); } },
      { t: 'Choose, and write in at least twelve words what has to be added', f: function (s, h) { return (h.pick === 'node' && h.why >= 12); } }
    ],
    ask: [
      { q: 'Look at the table before you rule anything out: with these weights, Django is ahead of TypeScript. What does that teach you?', options: [['Django is always better', 'Only with these weights, and without this need.'], ['The table is wrong', 'It says exactly what you\'ve put into it.'], ['A single hard need can decide more than all weights. That\'s why you have to check whether it\'s real', 'If only the web page needed the rules, Django would be an excellent choice.']], answer: 2 }
    ],
    hint: '60 visits a week need no speed. Eight frameworks fall out because of one and the same need. TypeScript is left.',
    solution: `weight hire 5
weight fast 0
weight ready 4
weight learn 4
weight safe 3
out django share
out fastapi share
out spring share
out dotnet share
out go share
out rails share
out laravel share
out rust share
pick node
why text We get one language and shared rules. We have to choose ourselves how to do the database, the jobs and the sign-in, and keep that in order.`
  });

  DESK.lab('find-the-slow-part', {
    kind: 'code',
    text: `<p>The database here only counts the questions. 24 slots, 25 questions: that's called the <b>N+1 problem</b>, and it's the most common reason for slow pages, in every language.</p>`,
    files: {
      'db.js': `let questions = 0;
const booked = new Set(['s2', 's5', 's9']);
const db = {
  slots(day)          { questions++; return Array.from({ length: 24 }, (_, i) => ({ id: 's' + i, day })); },
  isBooked(slotId)    { questions++; return booked.has(slotId); },
  bookedIds(day)      { questions++; return [...booked]; },          // all of them for one day, at once
};`,
      'free.js': `function freeSlots(day) {
  const free = [];
  for (const slot of db.slots(day)) {
    if (!db.isBooked(slot.id)) free.push(slot.id);
  }
  return free;
}

const free = freeSlots('2027-05-04');
console.log(free.length + ' free, ' + questions + ' questions to the database');`
    },
    lock: ['db.js'],
    goals: [
      { t: 'At most two questions to the database per call, and still the same 21 free times in the same order', js: `const a = questions, f = freeSlots('2027-05-05'); return questions - a <= 2 && f.length === 21 && f[0] === 's0' && f[2] === 's3' && !f.includes('s5') && !f.includes('s9');` }
    ],
    ask: [
      { q: 'Each question takes 4 milliseconds. How much time does the page save?', options: [['Hardly any', '23 questions times 4 milliseconds.'], ['About 92 milliseconds, without another language and without a larger server', '25 questions become 2.'], ['4 milliseconds', 'That\'s one question.']], answer: 1 }
    ],
    hint: '<code>db.bookedIds(day)</code> gives all booked ones at once. Put them into a <code>Set</code> before the loop.',
    solution: `=== free.js
function freeSlots(day) {
  const taken = new Set(db.bookedIds(day));
  return db.slots(day).filter(slot => !taken.has(slot.id)).map(slot => slot.id);
}

const free = freeSlots('2027-05-04');
console.log(free.length + ' free, ' + questions + ' questions to the database');`
  });

  DESK.lab('decision-two', {
    kind: 'doc',
    title: 'Decision 8: the backend',
facts: '<b>What you know</b><ul><li>The rules for cancelling and prices have to be the same in the backend, on the web page and at the desk.</li><li>About <b>2 requests a second</b> at the busiest time.</li><li>Kofi looks after it alone. So: <b>one</b> application, one worker, no extra service for the queue.</li><li>Looked at: Django (would bring admin pages and sign-in along), Go, eleven small services.</li><li>Weak side: with NestJS, more has to be chosen than with Django. Admin pages have to be built.</li><li>Decided on <b>19 February 2027</b>.</li></ul>',
parts: [
  { id: 'ctx', label: 'Situation', rows: 3, need: [[{ number: true }, 'How much load?'], [['rule', 'rules'], 'What has to be the same everywhere']] },
  { id: 'dec', label: 'Decision', rows: 3, need: [[{ all: [['nest'], ['rest']] }, 'Framework and way of talking'], [['one application', 'one program', 'modules', 'modular'], 'The shape']] },
  { id: 'alt', label: 'Also looked at', rows: 3, need: [[['django'], 'The strongest other one'], [['but', 'because', 'would'], 'Described fairly, with a reason']] },
  { id: 'con', label: 'Consequences', rows: 3, need: [[['admin'], 'What we now have to build ourselves'], [{ min: 12 }, 'At least twelve words']] },
  { id: 'again', label: 'We\'ll look at it again when ...', rows: 2, need: [[{ number: true }, 'A signal with a number']] }
],
check: ['Kofi could live with it', 'Django is described so fairly that its fans would nod'],
    solution: `ctx: The rules for cancelling and prices must be the same in the backend, on the web page and at the desk. At most 2 requests a second. Kofi runs it alone.
dec: TypeScript with NestJS, one application in modules, REST with an OpenAPI contract. Jobs run through a queue in the same database.
alt: Django was the strongest other one and would have brought admin pages and sign-in along. But our rules would then exist twice.
con: One language everywhere, and everybody can help. We have to build the admin pages ourselves, about six days, and choose more parts.
again: If we need more than 50 requests a second, or if more than 3 teams work on it.`
  });
})();
