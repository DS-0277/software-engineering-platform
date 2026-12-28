/* Tools inside the lessons of chapter 20 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('test-the-price-rule', {
    kind: 'code',
    text: `<p><b>The rule:</b> a visit costs $25. Members pay 10% less. With a voucher, $5 are taken off afterwards. The price never falls below $0.</p>`,
    files: {
      'price.js': `const VISIT_CENTS = 2500;

function priceOf({ member = false, voucher = false, cents = VISIT_CENTS }) {
  let price = cents;
  if (member) price = price * 0.9;
  if (voucher) price = price - 500;
  return Math.max(0, price);
}`,
      'price.test.js': `test('a normal visit costs $25', () => {
  expect(priceOf({})).toBe(2500);
});`
    },
    lock: ['price.js'],
    goals: [
      { t: 'At least four tests, all green', js: `return T.length >= 4 && T.every(t => t.ok);` },
      { t: 'Fault 1, member without a discount, turns something red', js: `const r = swap('price.js', 'price * 0.9', 'price * 1'); return T.every(t => t.ok) && r.length > 1 && r.some(t => !t.ok);` },
      { t: 'Fault 2, the voucher is taken off before the discount, turns something red', js: `const r = swap('price.js', "if (member) price = price * 0.9;\\n  if (voucher) price = price - 500;", "if (voucher) price = price - 500;\\n  if (member) price = price * 0.9;"); return T.every(t => t.ok) && r.some(t => !t.ok);` },
      { t: 'Fault 3, the price can fall below zero, turns something red', js: `const r = swap('price.js', 'Math.max(0, price)', 'price'); return T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
    hint: 'Fault 2 only shows if somebody is a member <b>and</b> has a voucher: 2500 × 0.9 − 500 = 1750. Fault 3 needs a very cheap visit: <code>cents: 300</code> with a voucher.',
    solution: `=== price.test.js
test('a normal visit costs $25', () => {
  expect(priceOf({})).toBe(2500);
});
test('a member pays 10% less', () => {
  expect(priceOf({ member: true })).toBe(2250);
});
test('member with voucher: first the discount, then $5 off', () => {
  expect(priceOf({ member: true, voucher: true })).toBe(1750);
});
test('never below zero', () => {
  expect(priceOf({ cents: 300, voucher: true })).toBe(0);
});`
  });

  DESK.lab('missing-booking', {
    kind: 'code',
    text: `<p><code>service.js</code> and <code>store.js</code> were each tested with stand-ins. <code>integration.test.js</code> puts them together for the first time. Find <b>two</b> faults in the seam and repair them. The database (<code>db.js</code>) is right.</p>`,
    files: {
      'service.js': `// takes an order from the page and saves it
function book(store, order) {
  return store.save({ slot: order.slotId, customer: order.customer, plantName: order.plant });
}`,
      'store.js': `// writes into the database
function makeStore(db) {
  return {
    save(visit) {
      const result = db.insert('visits', { slot_id: visit.slot, customer: visit.customer, plant: visit.plant });
      return { ok: true };
    },
    all() { return db.rows('visits'); }
  };
}`,
      'db.js': `// a tiny database with two rules: plant must not be missing, and every slot exists only once
function makeDb() {
  const visits = [];
  return {
    insert(table, row) {
      if (row.plant === undefined || row.plant === null) return { error: 'plant must not be empty' };
      if (visits.some(v => v.slot_id === row.slot_id)) return { error: 'slot_id already exists' };
      visits.push({ ...row });
      return { inserted: 1 };
    },
    rows() { return visits.map(v => ({ ...v })); }
  };
}`,
      'integration.test.js': `const order = { slotId: 's-0920', customer: 'karim', plant: 'Fern' };

test('a booking can be found in the database afterwards', () => {
  const store = makeStore(makeDb());
  expect(book(store, order).ok).toBe(true);
  expect(store.all()).toEqual([{ slot_id: 's-0920', customer: 'karim', plant: 'Fern' }]);
});
test('the same time can\\'t be booked twice, and the second person is told', () => {
  const store = makeStore(makeDb());
  book(store, order);
  expect(book(store, { ...order, customer: 'ada' }).ok).toBe(false);
  expect(store.all()).toHaveLength(1);
});`
    },
    lock: ['db.js', 'integration.test.js'],
    goals: [
      { t: 'The first test is green: the booking arrives with its plant', js: `return T.length === 2 && T[0].ok;` },
      { t: 'Nobody is told "ok" any more if the database has refused', js: `return T.every(t => t.ok) && makeStore({ insert: () => ({ error: 'full' }), rows: () => [] }).save({ slot: 'x', customer: 'y', plant: 'z' }).ok === false;` }
    ],
    ask: [
      { q: 'Why hadn\'t the unit tests noticed any of this?', options: [['Unit tests are useless', 'They have another task.'], ['They were too short', 'Length has nothing to do with it.'], ['The stand-in for the store accepted <code>plantName</code>, and the stand-in for the database never refused anything', 'A stand-in only knows what you taught it.']], answer: 2 }
    ],
    hint: 'Seam 1: <code>plantName</code> on one side, <code>plant</code> on the other. Seam 2: look at what <code>db.insert</code> gives back.',
    solution: `=== service.js
// takes an order from the page and saves it
function book(store, order) {
  return store.save({ slot: order.slotId, customer: order.customer, plant: order.plant });
}
=== store.js
// writes into the database
function makeStore(db) {
  return {
    save(visit) {
      const result = db.insert('visits', { slot_id: visit.slot, customer: visit.customer, plant: visit.plant });
      if (result.error) return { ok: false, reason: result.error };
      return { ok: true };
    },
    all() { return db.rows('visits'); }
  };
}`
  });

  DESK.lab('choose-the-tests', {
    kind: 'pipe',
    text: `<p><b>The goal:</b> all five faults are caught before the customers see them, and a change is live in 20 minutes at most. Hint: the machine can do several things at once, and not every test is worth its time.</p>`,
    jobs: 'smoke | Smoke test | 2 | dead | - | Is it alive at all?\nunit | 640 unit tests | 2 | price | - | Rules and calculations\nint | Tests with a database | 6 | double | smoke | The seams\nsix | The six most important ways | 9 | pay | smoke | In the browser\nold | 180 old browser tests | 52 | price, pay | smoke | Nearly everything in here is tested elsewhere too\npics | Compare pictures | 5 | look | - | Does it look the same?\nlive | Bring it live | 2 | LIVE | - | To the customers',
start: ['smoke', 'old', 'live'],
changes: 'c1 | New help text | -\nc2 | Discount calculated wrongly | price\nc3 | Double booking | double\nc4 | Paying isn\'t possible on phones | pay\nc5 | Text runs over the button | look\nc6 | Doesn\'t start | dead',
    goals: [
      { t: 'No fault reaches the customers', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'A change is live in 20 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 20); } },
      { t: 'The 180 old browser tests no longer stand in the way', f: function (s, h) { return (h.escaped.length === 0 && !h.has('old')); } }
    ],
    ask: [
      { q: 'What happens to the 180 old tests?', options: [['Leave them as they are, you never know', '52 minutes for every change?'], ['Delete them all at once', 'Perhaps there are three among them that nobody else has.'], ['Run them once at night for a while, look at which ones find something that nobody else finds, and turn those into smaller tests', 'Then they can go with a good conscience.']], answer: 2 }
    ],
    hint: '<code>live</code> waits for all the others. Longest way: smoke 2 + six 9 + live 2 = 13 minutes.',
    solution: `remove old
add unit
add int
add six
add pics
needs live unit, int, six, pics`
  });

  DESK.lab('sort-the-bugs', {
    kind: 'board',
    text: `<p>Click a card to read it and set <code>prio</code>: <code>now</code>, <code>soon</code> or <code>later</code>. Whatever is a duplicate, or not a fault, goes to <code>Closed</code>. Then move the two most urgent ones to <code>In progress</code>.</p>`,
    cards: `B-1 | Double tap: two bookings, $50 taken | bug | 2 | New | | severity=1; text=Every time, on every phone. Two customers have complained.
B-2 | "Fern & Feild" on the start page | bug | 1 | New | | severity=4; text=The fair is on Saturday. The newspaper is coming.
B-3 | Label is 2 mm too far to the left | bug | 1 | New | | severity=4; text=Everything can still be read. Paul: "Doesn't matter."
B-4 | Money taken twice when tapping quickly | bug | 2 | New | | severity=1; text=Reported by Hana. Sounds like B-1.
B-5 | A customer sees the photo of another customer | bug | 3 | New | | severity=1; text=If you change the number in the address. Found by Elif, not yet by customers.
B-6 | The page should be greener | bug | - | New | | severity=4; text=Omar's wish.
B-7 | List is empty if a plant's name begins with a space | bug | 2 | New | | severity=3; text=One customer so far. A way around it is known.
B-8 | Crash on 29 February | bug | 2 | New | | severity=2; text=Next one: 2028.
B-9 | Refund takes three days | bug | - | New | | severity=3; text=That's how long the bank takes. It's in the instructions.`,
    columns: 'New | In progress | Closed', can: ['move', 'edit', 'order', 'search'], fields: [['prio', '?']], extra: ['prio', 'severity'],
    goals: [
      { t: 'The duplicate, the wish and the "works as agreed" are closed, and nothing else', f: function (s, h) { return (h.in('Closed').slice().sort().join() === 'B-4,B-6,B-9'); } },
      { t: 'What costs money or privacy, and what everybody will see on Saturday, has the priority "now"', f: function (s, h) { return (['B-1','B-2','B-5'].every(i => h.card(i).prio === 'now')); } },
      { t: 'The rest is honestly "soon" or "later", not everything "now"', f: function (s, h) { return (['B-3','B-7','B-8'].every(i => ['soon','later'].includes(h.card(i).prio))); } },
      { t: 'The two with severity 1 are in progress', f: function (s, h) { return (h.in('In progress').slice().sort().join() === 'B-1,B-5'); } }
    ],
    hint: 'B-4 is the same as B-1. B-6 is a wish: a ticket, not a bug. B-9 works as agreed.',
    solution: `move B-4 to Closed
move B-6 to Closed
move B-9 to Closed
set B-1 prio = now
set B-5 prio = now
set B-2 prio = now
set B-3 prio = later
set B-7 prio = soon
set B-8 prio = later
move B-1 to In progress
move B-5 to In progress`
  });

  DESK.lab('clinic-tries-it', {
    kind: 'sim',
    who: 'Rosa', meters: { trust: ['Trust', 55], done: ['Cases tried', 0, '', 0, 20], open: ['Open questions', 6, '', 0, 10] },
scenes: {
  a: { t: '9:00', p: 'Paul sits down in front of the computer. How do you begin?', c: [
    { a: 'You show him everything first, for an hour', e: 'done+0 trust-5', r: 'At the end he nods. Whether he can do it himself, nobody knows.' },
    { a: '"Here\'s case 1: a customer arrives without an appointment. Please do it as you would on a Saturday. I\'ll just watch."', e: 'done+5 trust+10', r: 'He uses the keyboard. In case 3 he gets stuck, and you write it down.' },
    { a: 'You do the cases yourself, and he watches', e: 'done+5 trust-10', r: 'It goes quickly. It\'s your acceptance, not his.' } ] },
  b: { t: '9:40', p: 'Paul looks for the button "Arrived" for two minutes. You know that it\'s at the bottom.', c: [
    { a: '"It\'s down there!"', e: 'open+0', r: 'He finds it. And on Saturday you won\'t be there.' },
    { a: 'Say nothing, note the time, and ask him afterwards where he\'d have expected it', e: 'open-1 trust+10 done+3', r: '"At the top, next to the name." That\'s a small change with a large effect.' },
    { a: '"Everybody else finds it"', e: 'trust-20', r: 'He pushes the keyboard away.' } ] },
  c: { t: '10:30', p: 'Lena: "I\'d also like to be able to draw on the photo." That isn\'t in the requirements.', c: [
    { a: '"Then we\'ll build it in before the start"', e: 'open+2 trust+5', r: 'She\'s delighted. The date isn\'t.' },
    { a: '"That\'s not in the contract."', e: 'trust-10', r: 'True. She doesn\'t say anything any more.' },
    { a: '"Good idea. I\'ll note it as a wish, separately from the acceptance. Rosa and Noor will decide with a price."', e: 'trust+10 open-1', r: 'A wish isn\'t a fault. Both lists stay clean.' } ] },
  d: { t: 'Second morning', p: 'Case 14: refund. Expected $25, on the screen it says $2,500.', c: [
    { a: '"Oh, that\'s only the display"', e: 'trust-20', r: 'Rosa: "And what else is only the display?"' },
    { a: '"That\'s a fault, severity 1. The case isn\'t passed. We\'ll repair it, and you\'ll repeat it on Thursday."', e: 'trust+15 done+6', r: 'She writes "14: Thursday" herself. Nobody is angry.' },
    { a: 'Quickly go to the next case', e: 'trust-15 done+6', r: 'Rosa has seen it.' } ] },
  e: { t: '11:50', p: '19 cases passed, number 14 on Thursday, four small things. Rosa asks: "So, is that it?"', c: [
    { a: '"Please sign here, the rest will be fine"', e: 'trust-15', r: 'She puts down the pen.' },
    { a: '"Not yet. When 14 is passed on Thursday, you\'ll sign with the list of the four small points and their dates."', e: 'trust+15 done+6 open-4', r: '"That\'s how I like it." On Thursday she signs.' },
    { a: '"We\'ll test for another two weeks, to be safe"', e: 'open+1 trust-5', r: 'What for? The agreed cases are done.' } ] },
  z: { t: 'Thursday', p: 'Case 14 again. Paul types, Rosa watches.' }
},
ends: [[function (m) { return m.trust >= 95 && m.done >= 18 && m.open <= 2; }, 'good', 'Accepted, with four small points', 'The people from the clinic tested it, not you. A fault was called a fault, a wish was called a wish, and the signature stands under something clear.'], [function (m) { return m.trust >= 45; }, 'mixed', 'Accepted, with a queasy feeling', 'On the first Saturday it\'ll turn out what was only nodded through.'], [function () { return true; }, 'bad', 'No signature', 'Rosa has lost trust. Now even the things that work are being questioned.']],
    goals: [
      { t: 'Reach a clean acceptance', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'They do it, you watch. Wishes and faults are two lists. Nothing gets talked down.',
    solution: `2 2 3 2 2`
  });
})();
