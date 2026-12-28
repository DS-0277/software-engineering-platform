/* Tools inside the lessons of chapter 18 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('review-this-change', {
    kind: 'code',
    text: `<p>There are <b>three real faults</b> in <code>cancel.js</code>. For each of them, write a test in <code>review.test.js</code> that shows it (it's red with Jonas's code). Then repair <code>cancel.js</code>.</p>`,
    files: {
      'cancel.js': `// PC-23: customer cancels a visit
function cancelVisit(store, visitId, customer, now) {
  const visit = store.visits.find(v => v.id === visitId);
  const hoursLeft = (visit.start - now) / 3600000;
  visit.state = 'cancelled';
  if (hoursLeft > 24) {
    store.refunds.push({ visit: visitId, cents: 2500 });
  }
  return { ok: true };
}`,
      'review.test.js': `const HOUR = 3600000, NOW = 1000 * HOUR;

test('cancelling early gives the money back', () => {
  const s = newStore();
  expect(cancelVisit(s, 'v1', 'karim', NOW).ok).toBe(true);
  expect(s.refunds).toHaveLength(1);
});

// 1. May everybody cancel this visit?
// 2. What exactly is agreed: "until 24 hours before"?
// 3. What if somebody presses twice?`,
      'store.js': `// a small stand-in for the database. v1 begins in 72 hours, v2 in exactly 24 hours, v3 in 2 hours
function newStore() {
  const hour = 3600000;
  return {
    visits: [
      { id: 'v1', customer: 'karim', start: 1072 * hour, state: 'booked' },
      { id: 'v2', customer: 'karim', start: 1024 * hour, state: 'booked' },
      { id: 'v3', customer: 'ada', start: 1002 * hour, state: 'booked' }
    ],
    refunds: []
  };
}`
    },
    lock: ['store.js'],
    goals: [
      { t: 'Nobody can cancel a visit that belongs to somebody else', js: `const s = newStore(); let r; try { r = cancelVisit(s, 'v3', 'karim', 1000 * 3600000); } catch (e) { r = { ok: false }; } return r.ok === false && s.visits[2].state === 'booked' && s.refunds.length === 0;` },
      { t: 'Exactly 24 hours before is still free, and too late means cancelled without a refund', js: `const s = newStore(); const a = cancelVisit(s, 'v2', 'karim', 1000 * 3600000), n = s.refunds.length, b = cancelVisit(s, 'v3', 'ada', 1000 * 3600000); return a.ok && n === 1 && b.ok && s.visits[2].state === 'cancelled' && s.refunds.length === 1;` },
      { t: 'Whoever presses twice gets the money only once', js: `const s = newStore(); cancelVisit(s, 'v1', 'karim', 1000 * 3600000); try { cancelVisit(s, 'v1', 'karim', 1000 * 3600000); } catch (e) { } return s.refunds.length === 1;` },
      { t: 'Your tests would have found all three faults: at least four tests, green now, and red for each of the old faults', js: `const all = src('cancel.js'), red = body => { const r = swap('cancel.js', all, 'function cancelVisit(store, visitId, customer, now) {' + body + '}'); return r.length >= 4 && r.some(t => !t.ok); };
const find = "const visit = store.visits.find(v => v.id === visitId);", own = "if (!visit || visit.customer !== customer) return { ok: false };", once = "if (visit.state === 'cancelled') return { ok: true };", h = "const h = (visit.start - now) / 3600000; visit.state = 'cancelled';", push = "store.refunds.push({ visit: visitId, cents: 2500 }); return { ok: true };";
return T.length >= 4 && T.every(t => t.ok) && red(find + once + h + "if (h >= 24) " + push + " return { ok: true };") && red(find + own + once + h + "if (h > 24) " + push + " return { ok: true };") && red(find + own + h + "if (h >= 24) " + push + " return { ok: true };");` }
    ],
    hint: 'Compare <code>visit.customer</code> with <code>customer</code>. <code>&gt;= 24</code> instead of <code>&gt; 24</code>. If the visit is already cancelled, there\'s nothing more to do.',
    solution: `=== cancel.js
// PC-23: customer cancels a visit
const FREE_UNTIL_HOURS = 24;

function cancelVisit(store, visitId, customer, now) {
  const visit = store.visits.find(v => v.id === visitId);
  if (!visit || visit.customer !== customer) return { ok: false, message: 'We can\\'t find this visit.' };
  if (visit.state === 'cancelled') return { ok: true };
  const hoursLeft = (visit.start - now) / 3600000;
  visit.state = 'cancelled';
  if (hoursLeft >= FREE_UNTIL_HOURS) store.refunds.push({ visit: visitId, cents: 2500 });
  return { ok: true };
}
=== review.test.js
const HOUR = 3600000, NOW = 1000 * HOUR;

test('cancelling early gives the money back', () => {
  const s = newStore();
  expect(cancelVisit(s, 'v1', 'karim', NOW).ok).toBe(true);
  expect(s.refunds).toHaveLength(1);
});
test('nobody can cancel the visit of somebody else', () => {
  const s = newStore();
  expect(cancelVisit(s, 'v3', 'karim', NOW).ok).toBe(false);
  expect(s.visits[2].state).toBe('booked');
});
test('exactly 24 hours before is still free', () => {
  const s = newStore();
  cancelVisit(s, 'v2', 'karim', NOW);
  expect(s.refunds).toHaveLength(1);
});
test('pressing twice gives the money back once', () => {
  const s = newStore();
  cancelVisit(s, 'v1', 'karim', NOW);
  cancelVisit(s, 'v1', 'karim', NOW);
  expect(s.refunds).toHaveLength(1);
});`
  });

  DESK.lab('add-a-gate', {
    kind: 'pipe',
    text: `<p><b>The goal:</b> seven faults must not get as far as the customers. The eighth is one that no machine finds. But a change must still be live in 15 minutes at most, otherwise people start to go around it.</p>`,
    jobs: 'build | Build | 3 | broken | - | Can it be built?\nlint | Format and linter | 1 | unused | - | Seconds, finds small things\ntypes | Types | 1 | type | - | Text or number?\nunit | Unit tests | 2 | logic, price | - | 640 small tests\napi | Tests with a database | 5 | double | build | Two bookings at the same time\ne2e | In the browser | 9 | button | build | The six most important ways\nsecret | Search for keys | 1 | key | - | Did a key slip in?\nlive | Bring it live | 2 | LIVE | build | To the customers',
start: ['build', 'live'],
changes: 'c1 | New colour for the button | -\nc2 | Refund calculated wrongly | price\nc3 | Text instead of a number | type\nc4 | Double booking possible | double\nc5 | Button behind the keyboard | button\nc6 | Payment key in the code | key\nc7 | Forgotten comma, doesn\'t build | broken\nc8 | Free until 24 hours, but 48 were agreed | -',
    goals: [
      { t: 'No fault reaches the customers', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'A change without faults is live after 15 minutes at most', f: function (s, h) { return (h.time !== null && h.time <= 15 && h.escaped.length === 0); } },
      { t: 'The search for keys and the types come before the slow jobs, so that you hear about it within 2 minutes', f: function (s, h) { return (h.has('secret') && h.has('types') && h.run('c6').first <= 2 && h.run('c3').first <= 2 && h.escaped.length === 0); } }
    ],
    ask: [
      { q: 'Change 8 is green everywhere: "Free until 24 hours", but 48 were agreed. Who finds that?', options: [['A person in the review who knows the ticket and the decision', 'That\'s why both are needed.'], ['A better linter', 'It doesn\'t know what Rosa agreed.'], ['More tests', 'Jonas would write the same mistake into the test.']], answer: 0 }
    ],
    hint: '<code>live</code> has to wait for every gate: <code>needs live build, types, unit, ...</code>. Jobs that don\'t wait for each other run at the same time. The slowest way counts: build 3 + browser 9 + live 2 = 14.',
    solution: `add types
add unit
add secret
add api
add e2e
needs live types, unit, secret, api, e2e`
  });

  DESK.lab('quality-tools', {
    kind: 'stack',
    text: `<p>Little Oak would like one tool that finds such things <b>before the merge</b>. And it should be able to watch over a rule of its own: "Payments only through the payments door."</p>`,
    from: 'quality', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'hole', t: 'Finds security holes in the code, with a place and a reason', no: { cov: 'It only shows which lines were run.' } },
  { id: 'same', t: 'Gives the same answer for the same code, so that it can serve as a gate', no: { airev: 'Helpful as a reader, but it says something different today than tomorrow.' } },
  { id: 'own', t: 'We can write our own rule in an hour', no: { sonar: 'Possible, but only by programming an extension.', codeql: 'Possible, but you first have to learn a query language.' } }
],
weights: { find: 0, calm: 0, quick: 0, cheap: 0, lang: 0 },
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Few false alarms" gets at least 4: otherwise nobody reads it', f: function (s, h) { return (h.weight('calm') >= 4); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'semgrep' && h.why >= 8); } }
    ],
    ask: [
      { q: 'Do you leave out the AI review, then?', options: [['No, it replaces Priya', 'Priya knows decision 14.'], ['Yes, it\'s useless', 'It often finds good things.'], ['No, it may comment as an extra reader. It just isn\'t a gate, and it doesn\'t replace the person', 'Tool and helper are two different roles.']], answer: 2 }
    ],
    solution: `out cov hole
out airev same
out sonar own
out codeql own
weight calm 5
weight find 4
weight quick 4
pick semgrep
why text Our own rule is written in an hour, and it runs on every change in seconds.`
  });
})();
