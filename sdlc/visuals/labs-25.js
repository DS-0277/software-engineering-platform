/* Tools inside the lessons of chapter 25 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('map-first', {
    kind: 'code',
    text: `<p>Fill in what you find: function names as text, lists in any order.</p>`,
    files: {
      'map.js': `const MAP = {
  begins: '',          // which function is called when somebody orders?
  price: '',           // which function calculates the price of one line?
  discount: '',        // which function really decides on the discount?
  writes: [],          // which functions change DB?
  neverCalled: [],     // which functions does nobody call?
  surprise: 0,         // how many plants do you have to order to get the discount?
};`,
      'start.js': `const DB = { orders: [], stock: { fern: 40, hoya: 3 } };
function onOrderClick(plant, n) {
  const o = mk(plant, n);
  if (!o) return 'sorry';
  sv(o);
  return 'order ' + o.nr + ': ' + o.sum;
}`,
      'ord.js': `function mk(p, n) {
  if ((DB.stock[p] || 0) < n) return null;
  return { nr: DB.orders.length + 1, p: p, n: n, sum: ln(p, n) };
}
function sv(o) {
  DB.orders.push(o);
  DB.stock[o.p] -= o.n;
}`,
      'util2.js': `const PR = { fern: 1200, hoya: 1800 };
function ln(p, n) {
  // discount from 10, see rab.js
  return PR[p] * n * (100 - rb(n)) / 100;
}
function fmt(c) { return '$' + (c / 100).toFixed(2); }`,
      'rab.js': `// 2014: discount from 10 plants
// 2016: Omar on the phone: from 12! (one box)
function rb(n) { return n >= BOX ? 5 : 0; }
const BOX = 12;`,
      'exp_old.js': `// export for the tax office, until 2017
function xp() {
  return DB.orders.map(o => o.nr + ';' + fmt(o.sum)).join('\\n');
}`
    },
    lock: ['start.js', 'ord.js', 'util2.js', 'rab.js', 'exp_old.js'],
    goals: [
      { t: 'The beginning, the price and the discount are found', js: `return MAP.begins === 'onOrderClick' && MAP.price === 'ln' && MAP.discount === 'rb';` },
      { t: 'Only one function changes the data', js: `return same(MAP.writes, ['sv']);` },
      { t: 'One function is never called by anybody', js: `return same(MAP.neverCalled, ['xp']);` },
      { t: 'The comment lies. How many plants does it really take?', js: `return MAP.surprise === 12;` }
    ],
    hint: '<code>fmt</code> is only called by <code>xp</code>, but it is called. In <code>util2.js</code>, the comment says 10. Which number is in the code?',
    solution: `=== map.js
const MAP = {
  begins: 'onOrderClick',
  price: 'ln',
  discount: 'rb',
  writes: ['sv'],
  neverCalled: ['xp'],
  surprise: 12,
};`
  });

  DESK.lab('put-up-a-fence', {
    kind: 'code',
    text: `<p><b>The wish:</b> whoever collects their order pays no postage: <code>postage(w, c, x, true)</code> is <code>0</code>. Everything else has to stay <b>exactly</b> as it is, even the odd things.</p>
<p><code>w</code> is the weight in kg, <code>c</code> the country (<code>'home'</code> or something else), <code>x</code> whether there's a voucher.</p>`,
    files: {
      'old.js': `function postage(w, c, x) {
  let p = 0;
  if (w <= 2) p = 490;
  else if (w <= 10) p = 790;
  else p = 1490;
  if (c !== 'home') p = p * 2;
  if (x) p = p - 100;
  if (p > 2500) p = 2500;
  return p;
}`,
      'old.test.js': `test('a small parcel at home', () => {
  expect(postage(1, 'home', false)).toBe(490);
});`
    },
    goals: [
      { t: 'The fence: at least five tests, all green, and the edges at 2 kg and 10 kg would be noticed', js: `return T.length >= 5 && T.every(t => t.ok) && swap('old.js', 'w <= 2)', 'w < 2)').some(t => !t.ok) && swap('old.js', 'w <= 10)', 'w < 10)').some(t => !t.ok);` },
      { t: 'The fence notices if abroad, the voucher or the limit is changed', js: `return T.every(t => t.ok) && swap('old.js', 'p * 2', 'p * 3').some(t => !t.ok) && swap('old.js', 'p - 100', 'p - 0').some(t => !t.ok) && swap('old.js', 'p > 2500', 'p > 99999').some(t => !t.ok);` },
      { t: 'The wish: whoever collects pays nothing, and nothing else has moved', js: `const was = (w, c, x) => Math.min(2500, (w <= 2 ? 490 : w <= 10 ? 790 : 1490) * (c === 'home' ? 1 : 2) - (x ? 100 : 0)); return postage(5, 'home', false, true) === 0 && postage(12, 'far', true, true) === 0 && [1, 2, 3, 10, 11, 40].every(w => ['home', 'far'].every(c => [true, false].every(x => postage(w, c, x) === was(w, c, x) && postage(w, c, x, false) === was(w, c, x))));` },
      { t: 'There\'s also a test for the wish', js: `return T.every(t => t.ok) && swap('old.js', src('old.js'), 'function postage(w, c, x) { return Math.min(2500, (w <= 2 ? 490 : w <= 10 ? 790 : 1490) * (c === "home" ? 1 : 2) - (x ? 100 : 0)); }').some(t => !t.ok);` }
    ],
    hint: 'Tests with exactly 2 kg, exactly 10 kg, 12 kg abroad (2980 becomes 2500), one with a voucher, one abroad. Then a fourth input <code>collect</code>, and one line right at the top.',
    solution: `=== old.js
function postage(w, c, x, collect) {
  if (collect) return 0;
  let p = 0;
  if (w <= 2) p = 490;
  else if (w <= 10) p = 790;
  else p = 1490;
  if (c !== 'home') p = p * 2;
  if (x) p = p - 100;
  if (p > 2500) p = 2500;
  return p;
}
=== old.test.js
test('a small parcel at home, right up to the edge', () => {
  expect(postage(2, 'home', false)).toBe(490);
});
test('exactly 10 kg is still the middle price', () => {
  expect(postage(10, 'home', false)).toBe(790);
});
test('abroad costs double', () => {
  expect(postage(5, 'far', false)).toBe(1580);
});
test('a voucher takes off 100', () => {
  expect(postage(1, 'home', true)).toBe(390);
});
test('never more than 2500', () => {
  expect(postage(12, 'far', false)).toBe(2500);
});
test('whoever collects pays nothing', () => {
  expect(postage(12, 'far', false, true)).toBe(0);
});`
  });

  DESK.lab('last-plan', {
    kind: 'doc',
    title: 'Goodbye, order program (2014 to 2027)',
facts: '<b>What you know</b><ul><li>Everything has been in the new system since 1 September 2027.</li><li>In the log: the bookkeeper (monthly), supplier Van Dijk (interface, daily), Tess (list, on Fridays).</li><li>Invoices have to be kept for <b>10 years</b>, readable. Private addresses from before 2020 have to be deleted.</li><li>Hosting: $39 a month, notice period 3 months. Licence for the database: extends itself on 1 January.</li><li>Omar decides.</li></ul>',
parts: [
  { id: 'who', label: '1. Who still uses it?', hint: 'Three, says the log', rows: 2, need: [[{ all: [['bookkeep'], ['Van Dijk', 'supplier'], ['Tess']] }, 'All three from the log']] },
  { id: 'tell', label: '2. What do we tell them, and when?', hint: 'A date and an alternative', rows: 3, need: [[{ date: true }, 'A date'], [['new system', 'instead', 'from now on', 'new interface', 'new list'], 'What there is instead']] },
  { id: 'data', label: '3. The data', hint: 'Keep what, delete what?', rows: 3, need: [[{ all: [['invoice'], ['10 years', 'ten years', '2037']] }, 'Invoices, and for how long'], [['delete', 'deleted'], 'What gets deleted'], [['PDF', 'CSV', 'format', 'readable'], 'In which form?']] },
  { id: 'paper', label: '4. Contracts', rows: 2, need: [[['hosting'], 'Hosting'], [['licence', 'license', 'database'], 'The licence'], [['notice', 'cancel', 'before'], 'By when?']] },
  { id: 'off', label: '5. Switching off', hint: 'First a rehearsal', rows: 3, need: [[['hour', 'day', 'test', 'rehears'], 'A rehearsal'], [['Omar'], 'Who decides?'], [['key', 'account', 'backup', 'password'], 'What\'s cleared away afterwards']] }
],
check: ['Nobody will be surprised', 'In 2035, somebody can still find an invoice'],
    solution: `who: The bookkeeper every month, the supplier Van Dijk every day through the interface, and Tess with the list on Fridays.
tell: On 15 September 2027 we write to all three: it ends on 31 December 2027. Tess gets the list in the new system, Van Dijk gets a new interface and three months for it, the bookkeeper gets an export.
data: All invoices as PDF and CSV in the archive, kept for 10 years. Private addresses from before 2020 are deleted, and we write down that it's been done.
paper: Cancel the hosting before 30 September, because of the three months' notice. Cancel the licence for the database before 1 January.
off: On 1 December, switched off for one hour as a rehearsal, announced. If nobody's missing anything, Omar decides on the end. Afterwards, we remove accounts and keys, and the backups after 90 days.`
  });
})();
