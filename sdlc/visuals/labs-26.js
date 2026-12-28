/* Tools inside the lessons of chapter 26 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('close-the-hole', {
    kind: 'code',
    text: `<p><code>db.query(text, values)</code> puts values safely in place of <code>?</code>. <code>user</code> is whoever is signed in.</p>`,
    files: {
      'visits.js': `function showVisit(user, id) {
  const v = db.query("SELECT * FROM visits WHERE id = '" + id + "'", [])[0];
  if (!v) return { status: 404 };
  return { status: 200, visit: v };
}

function mayRefund(user) {
  try {
    return rights.of(user) === 'staff';
  } catch (e) {
    return true; // don't annoy anybody because of a small error
  }
}

function noteAsHtml(note) {
  return '<p>' + note + '</p>';
}`,
      'db.js': `const ROWS = [
  { id: 77, owner: 'karim', plant: 'fern' },
  { id: 81, owner: 'ada', plant: 'cactus' },
];
const db = {
  query(text, values) {
    if (/'\\s*OR\\s/i.test(text)) return ROWS.slice();      // the attacker's trick works
    const id = values.length ? values[0] : (/id = '(.*?)'/.exec(text) || [])[1];
    return ROWS.filter(r => String(r.id) === String(id));
  },
};
const rights = {
  of(user) {
    if (user.name === 'broken') throw new Error('rights service is down');
    return user.role;
  },
};`,
      'visits.test.js': `test('Ada sees her own visit', () => {
  expect(showVisit({ name: 'ada', role: 'customer' }, 81).visit.plant).toBe('cactus');
});
test('Lena may refund', () => {
  expect(mayRefund({ name: 'lena', role: 'staff' })).toBe(true);
});`
    },
    lock: ['db.js'],
    goals: [
      { t: 'Hole 1: the value no longer gets into the command, <code>\' OR \'1\'=\'1</code> finds nothing', js: `const r = showVisit({ name: 'karim', role: 'customer' }, "x' OR '1'='1"); return r.status === 404 && T.every(t => t.ok);` },
      { t: 'Hole 2: Ada doesn\'t see Karim\'s visit (404 or 403), but staff may see it', js: `const r = showVisit({ name: 'ada', role: 'customer' }, 77); return (r.status === 404 || r.status === 403) && !r.visit && showVisit({ name: 'lena', role: 'staff' }, 77).status === 200;` },
      { t: 'Hole 3: if the check itself fails, the answer is no', js: `return mayRefund({ name: 'broken' }) === false && mayRefund({ name: 'lena', role: 'staff' }) === true;` },
      { t: 'Hole 4: a note with <code>&lt;script&gt;</code> is shown as text', js: `const h = noteAsHtml('<script>steal()</' + 'script> & co'); return !/<script/i.test(h) && h.startsWith('<p>') && h.includes('&lt;') && h.includes('&amp;');` }
    ],
    hint: '<code>db.query(\'SELECT * FROM visits WHERE id = ?\', [id])</code>. Then <code>if (!v || (v.owner !== user.name &amp;&amp; user.role !== \'staff\'))</code>. For HTML: first exchange <code>&amp;</code>, then <code>&lt;</code>.',
    solution: `=== visits.js
function showVisit(user, id) {
  const v = db.query('SELECT * FROM visits WHERE id = ?', [id])[0];
  if (!v || (v.owner !== user.name && user.role !== 'staff')) return { status: 404 };
  return { status: 200, visit: v };
}

function mayRefund(user) {
  try {
    return rights.of(user) === 'staff';
  } catch (e) {
    return false; // when in doubt: no
  }
}

function noteAsHtml(note) {
  const safe = String(note).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return '<p>' + safe + '</p>';
}`
  });

  DESK.lab('security-tools-chooser', {
    kind: 'stack',
    text: `<p><b>What's there already:</b> GitHub, a pipeline, and Semgrep for your own code (Chapter 18). The budget for this: $60 a month at most.</p>`,
    from: 'sec', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'all3', t: 'Covers your own code, foreign packages and forgotten keys', no: { zap: 'Only looks from outside. Good as an addition before a release.', none: 'Covers what you happen to think of.' } },
  { id: 'every', t: 'Checks every change, before it\'s merged', no: { pen: 'Very good, once a year. And the other 51 weeks?', zap: 'Needs a running page, usually only on staging.', none: 'Everybody has a bad day sometime.' } },
  { id: 'price', t: 'At most $60 a month for four developers', no: { suite: 'Lovely, but usually well above that for four people. Look up the price, there are small plans now and then.' } }
],
weights: { find: 0, calm: 0, early: 0, easy: 0, cheap: 0 },
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Early" and "Little to look after" get at least 4 each', f: function (s, h) { return (h.weight('early') >= 4 && h.weight('easy') >= 4); } },
      { t: 'Choose between the last two, with a reason of at least eight words', f: function (s, h) { return (['ghsec', 'free'].includes(h.pick) && h.why >= 8); } }
    ],
    ask: [
      { q: '212 findings on the first day. What now?', options: [['Raise the limit until it\'s green', 'The tool learns to keep quiet.'], ['Repair them all before anybody goes home', 'On Wednesday, nobody will want to look at it any more.'], ['Nothing <i>new</i> gets in from today on. The old ones: first those that can be reached from outside, with a date', 'A line in the sand, and then step by step.']], answer: 2 }
    ],
    solution: `out zap all3
out none all3
out pen every
out suite price
weight find 4
weight early 5
weight easy 5
weight calm 4
weight cheap 3
pick ghsec
why text It's already where our code is, stops keys before the upload, and Kofi hardly has to look after it.`
  });
})();
