window.LESSONS.push({
  id: 'fix-reviews',
  title: 'Fix-it set: don\'t merge this',
  summary: 'Five changes that should not be merged.',
  sections: [
    {
      heading: 'Five green changes',
      html: `
<p>Five changes are waiting. The pipeline is green for all of them. The authors are nice. And none of them should go in like that.</p>
<p>Go about it in the same way for each one: <b>What's it for? What's missing? Who may do this? What if it happens twice?</b> Then repair it.</p>
`,
      tip: 'After the five tickets, make your own list of questions for reviews. Yours is better than ours, because it contains your own faults.'
    }
  ],
  exercises: [
    {
      id: 'fix-reviews-1',
      title: 'Ticket 1: the open window',
      instructions: `<p>The page shows the note that a customer has written with their photo. Karim wrote "Leaves <b>all</b> brown", and it appeared in bold. <b>Text from outside becomes part of the page.</b> Somebody could put a whole program in there.</p>`,
      kind: 'code',
      files: {
      'note.js': `function noteHtml(note) {
  return '<p class="note">' + note + '</p>';
}`,
      'note.test.js': `test('a normal note', () => expect(noteHtml('Leaves are brown')).toBe('<p class="note">Leaves are brown</p>'));`
    },
      goals: [
      { t: 'Characters that make up HTML are shown as text: <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code> and <code>"</code>', js: `return noteHtml('<b>x</b>') === '<p class="note">&lt;b&gt;x&lt;/b&gt;</p>' && noteHtml('Ivy & "Fern"') === '<p class="note">Ivy &amp; &quot;Fern&quot;</p>';` },
      { t: 'There\'s a test for it that would find the old fault', js: `const r = swap('note.js', src('note.js'), "function noteHtml(note) { return '<p class=\\"note\\">' + note + '</p>'; }"); return T.length >= 2 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      hint: 'Replace <code>&amp;</code> first, then <code>&lt;</code>, <code>&gt;</code> and <code>"</code>. Otherwise you turn your own <code>&lt;</code> into <code>&amp;lt;</code>.',
      solution: `=== note.js
const SAFE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeHtml = text => String(text).replace(/[&<>"]/g, sign => SAFE[sign]);

function noteHtml(note) {
  return '<p class="note">' + escapeHtml(note) + '</p>';
}
=== note.test.js
test('a normal note', () => expect(noteHtml('Leaves are brown')).toBe('<p class="note">Leaves are brown</p>'));
test('signs from outside stay text', () => expect(noteHtml('<b>all</b>')).toBe('<p class="note">&lt;b&gt;all&lt;/b&gt;</p>'));`
    },
    {
      id: 'fix-reviews-2',
      title: 'Ticket 2: green, but blind',
      instructions: `<p>"100% coverage!" writes the author. Look at the tests: they run every line, and check <b>nothing</b>. In <code>stats.js</code> there's a fault that nobody has noticed. Write real tests first, then repair it.</p>`,
      kind: 'code',
      files: {
      'stats.js': `// average waiting time in hours for the answers of one week
function averageHours(answers) {
  let sum = 0;
  for (let i = 0; i <= answers.length - 2; i++) {
    sum += answers[i].hours;
  }
  return sum / answers.length;
}`,
      'stats.test.js': `test('average works', () => {
  averageHours([{ hours: 2 }, { hours: 4 }]);
});
test('empty works', () => {
  averageHours([]);
});`
    },
      goals: [
      { t: 'The average is right, and with no answers it\'s 0 instead of NaN', js: `return averageHours([{ hours: 2 }, { hours: 4 }]) === 3 && averageHours([{ hours: 5 }]) === 5 && averageHours([]) === 0;` },
      { t: 'The tests check something now: both old faults would turn them red', js: `const whole = src('stats.js'), red = body => swap('stats.js', whole, 'function averageHours(answers) {' + body + '}').some(t => !t.ok);
return T.length >= 2 && T.every(t => t.ok) && red('let s = 0; for (let i = 0; i <= answers.length - 2; i++) s += answers[i].hours; return answers.length ? s / answers.length : 0;') && red('let s = 0; for (const a of answers) s += a.hours; return s / answers.length;');` }
    ],
      solution: `=== stats.js
// average waiting time in hours for the answers of one week. No answers: 0
function averageHours(answers) {
  if (!answers.length) return 0;
  return answers.reduce((sum, a) => sum + a.hours, 0) / answers.length;
}
=== stats.test.js
test('the average of 2 and 4 hours is 3', () => expect(averageHours([{ hours: 2 }, { hours: 4 }])).toBe(3));
test('a week without answers gives 0', () => expect(averageHours([])).toBe(0));`
    },
    {
      id: 'fix-reviews-3',
      title: 'Ticket 3: far too much',
      instructions: `<p>The ticket: "Show the price of the visit with two digits: $25.00". The change contains that, but <b>also</b> a new discount and another name for a function that the phone app uses. Bring it back to what was ordered: <code>visitPrice</code> stays, no discount, only the format.</p>`,
      kind: 'code',
      files: {
      'price.js': `// PC-52: two digits. Also renamed it because it's nicer, and added a discount, everybody has one!
function getFormattedVisitPriceString(visit) {
  let cents = visit.cents;
  if (visit.minutes > 20) cents = cents * 0.95;
  return '$' + (cents / 100).toFixed(2);
}`,
      'app.test.js': `// the phone app calls it by this name. It's already on 1,900 phones.
test('the app still finds its function', () => expect(typeof visitPrice).toBe('function'));
test('two digits', () => expect(visitPrice({ cents: 2500, minutes: 20 })).toBe('$25.00'));
test('nobody ordered a discount', () => expect(visitPrice({ cents: 4000, minutes: 40 })).toBe('$40.00'));`
    },
      lock: ['app.test.js'],
      goals: [
      { t: 'All three tests of the app are green', js: `return T.length === 3 && T.every(t => t.ok);` },
      { t: 'The new name and the discount are gone', js: `return !/getFormatted|0\\.95|discount/i.test(src('price.js'));` }
    ],
      ask: [
      { q: 'The author: "But a discount would be great!" What do you say?', options: [['"Ideas aren\'t wanted here."', 'That would be a pity.'], ['"Then leave it in."', 'Rosa finds out from her bank statement.'], ['"Perhaps! Write a ticket and ask Noor. This change only does what it says."', 'Ideas are welcome, in the right place.']], answer: 2 }
    ],
      solution: `=== price.js
// PC-52: always two digits
function visitPrice(visit) {
  return '$' + (visit.cents / 100).toFixed(2);
}`
    },
    {
      id: 'fix-reviews-4',
      title: 'Ticket 4: the gate beside the wall',
      instructions: `<p>A change to the pipeline: "Live is faster now!" True. Because <code>live</code> no longer waits for anything. Tests run, turn red, and <b>meanwhile the change goes to the customers.</b> Repair it, without going over 12 minutes.</p>`,
      kind: 'pipe',
      jobs: 'build | Build | 3 | broken | - | Can it be built?\nunit | Unit tests | 2 | price | - | Small and fast\napi | Tests with a database | 5 | double | build | Two at the same time\nscan | Search for holes | 4 | hole | - | Patterns of security holes\nlive | Bring it live | 2 | LIVE | - | To the customers',
start: ['build', 'unit', 'api', 'scan', 'live'],
changes: 'c1 | New text | -\nc2 | Wrong price | price\nc3 | Double booking | double\nc4 | Query made from text | hole\nc5 | Doesn\'t build | broken',
      goals: [
      { t: 'No fault reaches the customers any more', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'All five jobs are still there, and a good change is live in 12 minutes at most', f: function (s, h) { return (h.jobs.length === 5 && h.time !== null && h.time <= 12 && h.escaped.length === 0); } }
    ],
      solution: `needs live unit, api, scan`
    },
    {
      id: 'fix-reviews-5',
      title: 'Ticket 5: very friendly to strangers',
      instructions: `<p>New request: "Lena can see a customer's plants." It works, and it returns <b>everything</b>: address, telephone, and what's in the internal notes. And it doesn't ask who's calling. Repair it: only staff, and only the fields that Lena needs (<code>name</code> of the customer, and <code>plants</code>).</p>`,
      kind: 'code',
      files: {
      'plants.js': `function plantsOf(user, customerId) {
  const customer = PEOPLE.find(p => p.id === customerId);
  return { ok: true, customer };
}`,
      'people.js': `const PEOPLE = [
  { id: 'k1', name: 'Karim', address: '4 Mill Lane', phone: '555-0101', internal: 'always argues', role: 'customer', plants: ['Fern', 'Ivy'] },
  { id: 'l1', name: 'Lena', role: 'doctor', plants: [] },
  { id: 'a1', name: 'Ada', address: '9 Hill St', phone: '555-0144', internal: '', role: 'customer', plants: ['Cactus'] }
];`,
      'plants.test.js': `const lena = PEOPLE[1], ada = PEOPLE[2];

test('Lena sees the plants of Karim', () => expect(plantsOf(lena, 'k1').customer.plants).toEqual(['Fern', 'Ivy']));`
    },
      lock: ['people.js'],
      goals: [
      { t: 'Lena gets exactly <code>name</code> and <code>plants</code>, nothing else', js: `const r = plantsOf(PEOPLE[1], 'k1'); return r.ok === true && same(r.customer, { name: 'Karim', plants: ['Fern', 'Ivy'] });` },
      { t: 'Other customers, people who aren\'t signed in and unknown numbers get <code>ok: false</code> and no data', js: `const tries = [[PEOPLE[2], 'k1'], [null, 'k1'], [PEOPLE[1], 'zzz']].map(a => { try { return plantsOf(a[0], a[1]); } catch (e) { return null; } }); return tries.every(r => r && r.ok === false && !r.customer);` },
      { t: 'There\'s a test that Ada can\'t see Karim\'s plants', js: `const r = swap('plants.js', src('plants.js'), "function plantsOf(user, customerId) { const c = PEOPLE.find(p => p.id === customerId); return { ok: !!c, customer: c && { name: c.name, plants: c.plants } }; }"); return T.length >= 2 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      hint: 'First: who\'s asking? <code>if (!user || user.role !== \'doctor\') return { ok: false }</code>. Then build a new object with two fields.',
      solution: `=== plants.js
const MAY_SEE_PLANTS = ['doctor', 'desk'];

function plantsOf(user, customerId) {
  if (!user || !MAY_SEE_PLANTS.includes(user.role)) return { ok: false };
  const customer = PEOPLE.find(p => p.id === customerId);
  if (!customer) return { ok: false };
  return { ok: true, customer: { name: customer.name, plants: customer.plants } };
}
=== plants.test.js
const lena = PEOPLE[1], ada = PEOPLE[2];

test('Lena sees the plants of Karim', () => expect(plantsOf(lena, 'k1').customer.plants).toEqual(['Fern', 'Ivy']));
test('Ada can\\'t see the plants of Karim', () => expect(plantsOf(ada, 'k1').ok).toBe(false));`
    }
  ],
  quiz: [
    { q: 'The tests are green and the coverage is 100%. May you merge?', options: ['Yes, always', 'Only if somebody has read whether the tests check the right thing', 'No, never'], answer: 1, explain: 'Green says: what was tested works. Not: the right thing was tested.' },
    { q: 'A change contains a good idea that nobody ordered. What now?', options: ['Merge it, it\'s good', 'Delete it without a word', 'Take it out and make a ticket of its own'], answer: 2, explain: 'Then somebody can decide about it.' },
    { q: 'Where must it be checked whether somebody may do something?', options: ['On the server', 'On the page', 'In the app'], answer: 0, explain: 'Pages and apps can be gone around.' }
  ],
  project:
  {
    id: 'fix-reviews-p',
    title: 'Your list for reviews',
    instructions: `<p>Make a card with your questions for each review.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Eight questions at most', placeholder: '...', rows: 4 }, { label: '2. Which of the five faults would you have missed?', placeholder: '...', rows: 4 }, { label: '3. Which of them could a machine have found?', placeholder: '...', rows: 4 }, { label: '4. What will you write as a comment for ticket 5?', placeholder: '...', rows: 4 }],
    checklist: ['The first question is about the purpose', 'One is about rights, one about "twice"', 'It fits next to your screen'],
    model: `<ol><li>Does it do what the ticket says, and only that?</li><li>Who may do it? Does the server check it?</li><li>Nothing, one, many, twice, at the same time?</li><li>Does text from outside get into a page or a query?</li><li>Do the tests check something?</li><li>Which data goes out? Is less enough?</li><li>What happens if it fails?</li><li>Can I understand it?</li></ol>
<p><b>Ticket 5:</b> "must: Ada could see Karim's address and our internal notes. Please check the role on the server, and send only name and plants."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
