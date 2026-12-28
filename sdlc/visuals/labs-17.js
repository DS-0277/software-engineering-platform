/* Tools inside the lessons of chapter 17 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('one-ticket', {
    kind: 'board',
    text: `<p><b>PC-36: Customers can move a visit to another day.</b> 13 points. Customer sees free times, chooses one, the old time becomes free, the desk and Lena see it, and there's an email. Moving is only possible until 24 hours before.</p>`,
    cards: `PC-36 | Customers can move a visit | story | 13 | To do | | text=See the text above.
PC-37 | Rule: moving only until 24 hours before | task | 2 | To do | | text=In packages/rules, with tests. Nobody calls it yet.`,
    columns: 'To do | In progress | In review | Done', can: ['move', 'add', 'points', 'remove', 'order'], fields: [],
    goals: [
      { t: 'PC-36 is gone from the board, and in its place there are at least five small tickets', f: function (s, h) { return (!h.order.includes('PC-36') && h.order.length >= 5); } },
      { t: 'None of them has more than 3 points, and all are estimated', f: function (s, h) { return (h.order.length >= 5 && h.order.every(i => h.card(i).points !== null && h.card(i).points <= 3)); } },
      { t: 'The rule PC-37 has gone all the way to Done', f: function (s, h) { return (h.in('Done').includes('PC-37')); } },
      { t: 'At most one other ticket is in progress', f: function (s, h) { return (h.in('Done').includes('PC-37') && h.in('In progress').length === 1); } }
    ],
    ask: [
      { q: 'Why does the rule come first?', options: [['Everything else needs it, it\'s invisible, and it can be merged at once', 'The invisible comes first (Lesson 16.4).'], ['Because Rosa wants to see it', 'She can\'t see it at all.'], ['Because it\'s the easiest', 'That too. But that isn\'t the reason.']], answer: 0 }
    ],
    hint: 'Pieces: rule (is there already), API request "move", page with free times, email, list for the desk and Lena. Add them, then remove PC-36.',
    solution: `add PC-38 | API: move a visit in one step, old time becomes free | story | 3 | To do
add PC-39 | Page: choose a new time (behind a switch) | story | 3 | To do
add PC-40 | Email with old and new time | story | 2 | To do
add PC-41 | Desk and Lena see the new time | story | 2 | To do
remove PC-36
move PC-37 to In progress
move PC-37 to In review
move PC-37 to Done
move PC-38 to In progress`
  });

  DESK.lab('clean-this-up', {
    kind: 'code',
    text: `<p>Rewrite <code>refundCents</code> so that somebody can understand it without asking. The tests have to stay green the whole time.</p>`,
    files: {
      'refund.js': `// calc
function refundCents(o) {
  let x = 0;
  if (o.paid === true) {
    if (o.by === 'clinic') {
      x = 2500;
    } else {
      if (o.h >= 24) {
        x = 2500;
      } else {
        x = 0;
      }
    }
  }
  return x;
}`,
      'refund.test.js': `// Agreed in decision 14: the clinic cancels = always everything back. The customer cancels = everything back until 24 hours before.
test('not paid, nothing back', () => expect(refundCents({ paid: false, by: 'customer', h: 72 })).toBe(0));
test('the clinic cancels: always everything back', () => expect(refundCents({ paid: true, by: 'clinic', h: 1 })).toBe(2500));
test('customer cancels a day before: everything back', () => expect(refundCents({ paid: true, by: 'customer', h: 24 })).toBe(2500));
test('customer cancels too late: nothing back', () => expect(refundCents({ paid: true, by: 'customer', h: 23.9 })).toBe(0));`
    },
    lock: ['refund.test.js'],
    goals: [
      { t: 'The tests stay green, and <code>24</code> and <code>2500</code> appear exactly once each: as constants with a name', js: `const s = src('refund.js'); return T.length === 4 && T.every(t => t.ok) && (s.match(/\\b24\\b/g) || []).length === 1 && (s.match(/\\b2500\\b/g) || []).length === 1 && /const [A-Z][A-Z_]+ *= *24\\b/.test(s) && /const [A-Z][A-Z_]+ *= *2500\\b/.test(s);` },
      { t: 'No <code>else</code> is left, and nothing is called <code>x</code> any more', js: `const s = src('refund.js'); return !/\\belse\\b/.test(s) && !/\\bx\\b/.test(s);` },
      { t: 'The comment says why, or refers to the decision. "calc" is gone', js: `const s = src('refund.js'); return !/\\/\\/ *calc/.test(s) && /\\/\\/.*(because|decision|agreed|so that)/i.test(s);` }
    ],
    hint: 'Two constants at the top. Then: if not paid, return 0. If the clinic cancels, return the price. If it\'s early enough, return the price. Return 0.',
    solution: `=== refund.js
const VISIT_PRICE_CENTS = 2500;
const FREE_UNTIL_HOURS = 24;

// Who gets how much back was agreed with Rosa: decision 14.
function refundCents({ paid, by, h: hoursBefore }) {
  if (!paid) return 0;
  if (by === 'clinic') return VISIT_PRICE_CENTS;
  if (hoursBefore >= FREE_UNTIL_HOURS) return VISIT_PRICE_CENTS;
  return 0;
}`
  });

  DESK.lab('the-empty-photo', {
    kind: 'code',
    text: `<p>Every refusal gives <code>{ ok: false, message }</code>. The message is read by Mrs. Yilmaz: no technical words, and a sentence on what helps. A good photo gives <code>{ ok: true }</code>.</p>`,
    files: {
      'photo.js': `const MAX_BYTES = 15 * 1024 * 1024;

function checkPhoto(file) {
  if (file.type === 'image/jpeg') return { ok: true };
}`,
      'photo.test.js': `const photo = { name: 'fern.jpg', type: 'image/jpeg', bytes: 3200000 };

test('a normal photo is fine', () => expect(checkPhoto(photo).ok).toBe(true));
test('no photo chosen', () => expect(checkPhoto(null).ok).toBe(false));
test('an empty file', () => expect(checkPhoto({ ...photo, bytes: 0 }).ok).toBe(false));
test('too large', () => expect(checkPhoto({ ...photo, bytes: 40 * 1024 * 1024 }).ok).toBe(false));
test('exactly the limit is still fine', () => expect(checkPhoto({ ...photo, bytes: 15 * 1024 * 1024 }).ok).toBe(true));
test('a PDF is not a photo', () => expect(checkPhoto({ ...photo, type: 'application/pdf' }).ok).toBe(false));
test('photos from an iPhone (HEIC) are welcome', () => expect(checkPhoto({ ...photo, type: 'image/heic' }).ok).toBe(true));`
    },
    lock: ['photo.test.js'],
    goals: [
      { t: 'All seven tests pass', js: `return T.length === 7 && T.every(t => t.ok);` },
      { t: 'Every refusal has a message that helps: at least five words, without words like "invalid", "error", "null" or "MIME"', js: `const bad = [null, { type: 'image/jpeg', bytes: 0 }, { type: 'image/jpeg', bytes: 5e7 }, { type: 'application/pdf', bytes: 100 }].map(checkPhoto); return bad.every(r => r && r.ok === false && r.message && r.message.trim().split(/\\s+/).length >= 5 && !/invalid|error|null|undefined|mime|bytes/i.test(r.message));` },
      { t: 'Four kinds of trouble, four different messages', js: `const m = [null, { type: 'image/jpeg', bytes: 0 }, { type: 'image/jpeg', bytes: 5e7 }, { type: 'application/pdf', bytes: 100 }].map(f => (checkPhoto(f) || {}).message); return m.every(Boolean) && new Set(m).size === 4;` }
    ],
    hint: 'Exceptions first, one after the other: nothing there, wrong type, empty, too large. At the end, <code>return { ok: true }</code>. <code>file.type.startsWith(\'image/\')</code> accepts HEIC too.',
    solution: `=== photo.js
const MAX_BYTES = 15 * 1024 * 1024;

function refuse(message) { return { ok: false, message }; }

function checkPhoto(file) {
  if (!file) return refuse('Please choose a photo of your plant first.');
  if (!file.type.startsWith('image/')) return refuse('This is a document, not a photo. Please choose a picture.');
  if (file.bytes === 0) return refuse('This photo is empty. Please take it again.');
  if (file.bytes > MAX_BYTES) return refuse('This photo is larger than 15 MB. A screenshot of it is small enough.');
  return { ok: true };
}`
  });

  DESK.lab('payment-twice', {
    kind: 'code',
    text: `<p>The bank took the money, but its answer got lost on the way. Our code thought: failed, try again. Repair <code>payment.js</code> <b>and</b> <code>webhook.js</code>.</p>`,
    files: {
      'payment.js': `// tries up to three times
function pay(bank, order) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return bank.charge('try-' + order.id + '-' + attempt, order.cents);
    } catch (problem) {
      // answer didn't arrive, try again
    }
  }
  return { paid: true };
}`,
      'webhook.js': `// The bank reports every payment. Sometimes it reports it twice.
function onPaid(message, state) {
  state.log.push('Thank you email for ' + message.order);
}`,
      'bank.js': `// The test bank: it books, then the answer sometimes gets lost. The same key is never booked twice.
function testBank(lostAnswers) {
  const booked = new Map();
  return {
    charge(key, cents) {
      if (!booked.has(key)) booked.set(key, cents);
      if (lostAnswers-- > 0) throw Error('timeout');
      return { paid: true, key };
    },
    total() { return [...booked.values()].reduce((a, b) => a + b, 0); }
  };
}`,
      'payment.test.js': `const order = { id: 'v-77', cents: 2500 };

test('normal case: paid once', () => { const b = testBank(0); expect(pay(b, order).paid).toBe(true); expect(b.total()).toBe(2500); });
test('two answers get lost: still only paid once', () => { const b = testBank(2); expect(pay(b, order).paid).toBe(true); expect(b.total()).toBe(2500); });
test('the bank never answers: we don\\'t claim that it\\'s paid', () => { const b = testBank(99); expect(pay(b, order).paid).toBe(false); });
test('two orders are two payments', () => { const b = testBank(0); pay(b, order); pay(b, { id: 'v-78', cents: 2500 }); expect(b.total()).toBe(5000); });
test('the same report twice: one email', () => { const s = { log: [], seen: [] }; onPaid({ id: 'e1', order: 'v-77', signed: true }, s); onPaid({ id: 'e1', order: 'v-77', signed: true }, s); expect(s.log).toHaveLength(1); });
test('a report without a signature is ignored', () => { const s = { log: [], seen: [] }; onPaid({ id: 'e2', order: 'v-79', signed: false }, s); expect(s.log).toHaveLength(0); });`
    },
    lock: ['bank.js', 'payment.test.js'],
    goals: [
      { t: 'The three tests for <code>pay</code> with lost answers and two orders pass', js: `return T.slice(0, 4).every(t => t.ok);` },
      { t: 'Reports are recognised if they come twice, and forged ones are ignored', js: `return T.length === 6 && T.slice(4).every(t => t.ok);` },
      { t: 'It still tries at most three times', js: `let n = 0; pay({ charge() { n++; throw Error('timeout'); } }, { id: 'x', cents: 1 }); return n === 3 && T.every(t => t.ok);` }
    ],
    ask: [
      { q: 'What does the customer see when the bank never answers?', options: [['"We\'re waiting for the bank\'s answer. You don\'t need to do anything. We\'ll email you."', 'Honest, and nobody pays twice. The webhook brings the truth later.'], ['"Paid. Thank you!"', 'And if not?'], ['"Failed. Please pay again."', 'Perhaps it did work.']], answer: 0 }
    ],
    hint: 'The key mustn\'t depend on the attempt: <code>\'visit-\' + order.id</code>. At the end, <code>{ paid: false }</code>. In the webhook: check the signature, then look in <code>state.seen</code>.',
    solution: `=== payment.js
// tries up to three times. The key stays the same, so that the bank recognises a repetition.
function pay(bank, order) {
  const key = 'visit-' + order.id;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return bank.charge(key, order.cents);
    } catch (problem) {
      // answer didn't arrive, try again with the same key
    }
  }
  return { paid: false, waiting: true };
}
=== webhook.js
// The bank reports every payment. Sometimes it reports it twice.
function onPaid(message, state) {
  if (!message.signed) return;
  if (state.seen.includes(message.id)) return;
  state.seen.push(message.id);
  state.log.push('Thank you email for ' + message.order);
}`
  });

  DESK.lab('red-green-tidy', {
    kind: 'code',
    text: `<p><b>The rule:</b> a label has room for 18 characters. A longer name is cut to 17 characters plus <code>…</code>. Empty or missing names become <code>Unknown plant</code>. Spaces at both ends disappear.</p>
<p>First write at least four tests in <code>label.test.js</code>, run them (red), then the function (green).</p>`,
    files: {
      'label.js': `const LABEL_LENGTH = 18;

function labelText(name) {
  return name;
}`,
      'label.test.js': `test('a short name stays as it is', () => {
  expect(labelText('Fern')).toBe('Fern');
});

// three more: a long name, an empty name, spaces`
    },
    goals: [
      { t: 'There are at least four tests, and all are green', js: `return T.length >= 4 && T.every(t => t.ok);` },
      { t: 'The rule is right, also for exactly 18 characters and for a missing name', js: `return labelText('  Ivy ') === 'Ivy' && labelText('') === 'Unknown plant' && labelText('   ') === 'Unknown plant' && labelText(undefined) === 'Unknown plant' && labelText('Monstera deliciosa') === 'Monstera deliciosa' && labelText('Zamioculcas zamiifolia') === 'Zamioculcas zamii…';` },
      { t: 'Your tests are worth something: they notice when the cutting, the empty name or the spaces are missing', js: `const whole = src('label.js'), red = body => { const r = swap('label.js', whole, 'const LABEL_LENGTH = 18;\\nfunction labelText(name) {' + body + '}'); return r.length > 0 && r.some(t => !t.ok); };
return red("const n = (name || '').trim(); return n || 'Unknown plant';") && red("const n = (name || '').trim(); return n.length > 18 ? n.slice(0, 17) + '…' : n;") && red("const n = name || 'Unknown plant'; return n.length > 18 ? n.slice(0, 17) + '…' : n;") && T.every(t => t.ok);` }
    ],
    hint: 'Test for the long name: <code>expect(labelText(\'Zamioculcas zamiifolia\')).toBe(\'Zamioculcas zamii…\')</code>. In the function: trim, check whether anything\'s left, then cut.',
    solution: `=== label.js
const LABEL_LENGTH = 18;

function labelText(name) {
  const clean = (name || '').trim();
  if (!clean) return 'Unknown plant';
  if (clean.length <= LABEL_LENGTH) return clean;
  return clean.slice(0, LABEL_LENGTH - 1) + '…';
}
=== label.test.js
test('a short name stays as it is', () => {
  expect(labelText('Fern')).toBe('Fern');
});
test('a long name is cut to 17 characters plus a dot sign', () => {
  expect(labelText('Zamioculcas zamiifolia')).toBe('Zamioculcas zamii…');
});
test('exactly 18 characters fit', () => {
  expect(labelText('Monstera deliciosa')).toBe('Monstera deliciosa');
});
test('an empty name gets a stand-in', () => {
  expect(labelText('')).toBe('Unknown plant');
  expect(labelText('   ')).toBe('Unknown plant');
});
test('spaces at both ends disappear', () => {
  expect(labelText('  Ivy ')).toBe('Ivy');
});`
  });

  DESK.lab('five-safe-steps', {
    kind: 'code',
    text: `<p>Go step by step, and run after each. Order: names, constant, duplicate, exceptions first, done.</p>`,
    files: {
      'bill.js': `function doIt(v) {
  let s = 0;
  for (let i = 0; i < v.length; i++) {
    if (v[i].kind === 'visit') {
      if (v[i].member) { s = s + 2500 - 2500 * 0.1; } else { s = s + 2500; }
    }
    if (v[i].kind === 'plant') {
      if (v[i].member) { s = s + v[i].cents - v[i].cents * 0.1; } else { s = s + v[i].cents; }
    }
  }
  return s;
}

function billText(v) { return 'Total: $' + (doIt(v) / 100).toFixed(2); }
function mailText(v) { return 'Thank you! You paid $' + (doIt(v) / 100).toFixed(2) + '.'; }`,
      'bill.test.js': `const items = [{ kind: 'visit', member: false }, { kind: 'plant', cents: 1200, member: true }, { kind: 'photo' }];

test('the bill adds up visit and plant', () => expect(billText(items)).toBe('Total: $35.80'));
test('members pay 10% less', () => expect(billText([{ kind: 'visit', member: true }])).toBe('Total: $22.50'));
test('photo advice is free', () => expect(billText([{ kind: 'photo' }])).toBe('Total: $0.00'));
test('the email shows the same amount', () => expect(mailText(items)).toBe('Thank you! You paid $35.80.'));`
    },
    lock: ['bill.test.js'],
    goals: [
      { t: 'Step 1: nothing is called <code>doIt</code>, <code>v</code> or <code>s</code> any more, and everything\'s green', js: `const s = src('bill.js'); return !/\\bdoIt\\b/.test(s) && !/\\bv\\b/.test(s) && !/\\bs\\b/.test(s) && T.length === 4 && T.every(t => t.ok);` },
      { t: 'Step 2: the price of a visit and the discount are constants, each number appears once', js: `const s = src('bill.js'); return (s.match(/\\b2500\\b/g) || []).length === 1 && (s.match(/\\b0\\.1\\b|\\b0\\.9\\b/g) || []).length === 1 && T.every(t => t.ok);` },
      { t: 'Step 3: <code>toFixed</code> appears only once, in a function of its own for writing prices', js: `return (src('bill.js').match(/toFixed/g) || []).length === 1 && T.every(t => t.ok);` },
      { t: 'Step 4: the discount is calculated in one place only (<code>member</code> is asked only once)', js: `const n = (src('bill.js').match(/\\.member\\b|\\bmember\\b/g) || []).length; return n === 1 && T.every(t => t.ok);` }
    ],
    hint: 'Make a function <code>priceOf(item)</code> that first finds the full price (visit, plant, or 0) and then takes off the discount. The total is then a <code>reduce</code> over it. And <code>dollars(cents)</code> writes prices.',
    solution: `=== bill.js
const VISIT_CENTS = 2500;
const MEMBER_DISCOUNT = 0.1;

function fullPrice(item) {
  if (item.kind === 'visit') return VISIT_CENTS;
  if (item.kind === 'plant') return item.cents;
  return 0;
}

function priceOf(item) {
  const full = fullPrice(item);
  return item.member ? full - full * MEMBER_DISCOUNT : full;
}

const totalCents = items => items.reduce((sum, item) => sum + priceOf(item), 0);
const dollars = cents => '$' + (cents / 100).toFixed(2);

const billText = items => 'Total: ' + dollars(totalCents(items));
const mailText = items => 'Thank you! You paid ' + dollars(totalCents(items)) + '.';`
  });

  DESK.lab('stuck-since-tuesday', {
    kind: 'sim',
    who: 'The team', meters: { trust: ['Trust', 50], days: ['Days left', 5, '', 0, 5], know: ['What you\'ve learned', 10] },
scenes: {
  a: { t: 'Tuesday, 11:00', p: 'You\'ve been looking for an hour. All photos from Mrs. Yilmaz\'s old phone are upside down.', c: [
    { a: 'Look for another two days, alone', e: 'days-2 know+5', r: 'You read a lot of code. It has nothing to do with it.' },
    { a: 'Set yourself a limit: until noon. Write down what you\'ve already tried', e: 'know+15', r: 'Four lines: what I expected, what happens, what I\'ve tried, what I suspect. While writing, you rule out half of it.' },
    { a: 'Write "It doesn\'t work!!" in the chat', e: 'trust-5', r: 'Jonas: "What doesn\'t work?" Then he\'s in a meeting.' } ] },
  b: { t: 'The question', p: 'You\'re still stuck. Jonas has his headphones on.', c: [
    { a: '"Can I ask you something?"', e: 'days-1', r: 'He sees it three hours later. "Sure, what?"' },
    { a: '"Photos from an old Android phone are upside down, new ones aren\'t. I\'ve checked the upload and the storage: they arrive like that. I suspect the camera. Have you got ten minutes before 3?"', e: 'trust+15 know+10', r: '"Ooh, interesting. Come over now."' },
    { a: 'Don\'t disturb him. He\'ll think I can\'t do anything', e: 'days-1 trust-5', r: 'In the evening he says: "Why didn\'t you say anything? I had that last year."' } ] },
  c: { t: 'At his desk', p: 'Jonas knows about it: photos carry a little note, "please turn me". It\'s called EXIF. When making them smaller, we throw it away.', c: [
    { a: '"Can you repair it for me?"', e: 'know+5', r: 'He does it in four minutes. Next time you\'ll be standing there again.' },
    { a: '"May I type while you watch?"', e: 'know+30 trust+10', r: 'It takes 25 minutes, and afterwards you can explain it to Elif.' },
    { a: '"Thanks, I\'ll manage alone from here"', e: 'days-1 know+10', r: 'You turn the photos twice. Now the new ones are upside down.' } ] },
  d: { t: 'It works', p: 'All photos are the right way up.', c: [
    { a: 'Merge it, next ticket', e: 'know+0', r: 'In five weeks, somebody tidies up and throws the note away again.' },
    { a: 'A test with a photo that\'s upside down, and three lines in the docs', e: 'trust+15 know+10', r: 'Priya: "Oh, that\'s what it was! I had always wondered."' },
    { a: 'Tell everybody that Jonas had built a bug', e: 'trust-25', r: 'Jonas keeps his headphones on from now on.' } ] },
  z: { t: 'Friday', p: 'Mrs. Yilmaz sends a photo of her fern. It\'s the right way up.' }
},
ends: [[function (m) { return m.trust >= 85 && m.know >= 70 && m.days >= 4; }, 'good', 'Solved on Wednesday, and learned something', 'You looked for yourself, asked a question that could be answered, typed yourself, and left a trace. That\'s how you become somebody whom others ask.'], [function (m) { return m.days >= 2 && m.trust >= 45; }, 'mixed', 'Solved, somehow', 'It works. Where could you have asked sooner or better?'], [function () { return true; }, 'bad', 'The week is over', 'The fault wasn\'t difficult. Being alone with it was.']],
    goals: [
      { t: 'Reach the end in which it\\\'s solved on Wednesday and you\\\'ve learned something', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Set yourself a limit, ask with everything Jonas needs, type yourself, leave a trace.',
    solution: `2 2 2 2`
  });

  DESK.lab('coding-tools', {
    kind: 'stack',
    text: `<p>At the moment, checking takes 48 seconds, so nobody does it before a commit. Little Oak wants <b>one rule of its own</b>: "Nobody may ask the payment service directly, only through the payments door."</p>`,
    from: 'lint', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'ts', t: 'Works with TypeScript', no: { ruff: 'Excellent, but for Python.' } },
  { id: 'both', t: 'Formats and checks in one tool, with one settings file', no: { eslint: 'Two tools with two settings that have to be kept from arguing.', oxlint: 'Checks extremely fast. The formatter is a second tool, and still young.' } }
],
weights: { fast: 0, rules: 0, own: 0, one: 0, lang: 0 },
    goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Fast" and "One tool for both" get at least 4', f: function (s, h) { return (h.weight('fast') >= 4 && h.weight('one') >= 4); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'biome' && h.why >= 8); } }
    ],
    ask: [
      { q: 'Another team has 200 rules of its own in ESLint, built up over six years. Should it change over too?', options: [['No, never', 'In three years the world looks different.'], ['Yes, faster is always better', 'And who rewrites 200 rules?'], ['Not necessarily. First see which rules really find anything. A fast tool can also run in front, and ESLint only in the pipeline', 'Other needs, another answer.']], answer: 2 }
    ],
    solution: `out ruff ts
out eslint both
out oxlint both
weight fast 5
weight one 5
weight own 3
weight rules 3
pick biome
why text One fast tool with one settings file runs on every save, so people really use it.`
  });
})();
