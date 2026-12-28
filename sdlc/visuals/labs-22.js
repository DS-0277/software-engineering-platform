/* Tools inside the lessons of chapter 22 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('which-mutants-survive', {
    kind: 'code',
    text: `<p><b>The rule:</b> the clinic is open from Tuesday to Saturday, there are 14 visits a day, and you have to book at least 2 hours ahead.</p>`,
    files: {
      'book.js': `function canBook({ day, taken, hoursAhead }) {
  const open = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'].includes(day);
  const room = taken < 14;
  const early = hoursAhead >= 2;
  return open && room && early;
}`,
      'book.test.js': `test('booking works', () => {
  canBook({ day: 'Tue', taken: 3, hoursAhead: 30 });
  expect('no crash').toBe('no crash');
});`
    },
    lock: ['book.js'],
    goals: [
      { t: 'Mutant 1, <code>taken &lt; 14</code> becomes <code>taken &lt;= 14</code>, is killed', js: `return T.every(t => t.ok) && swap('book.js', 'taken < 14', 'taken <= 14').some(t => !t.ok);` },
      { t: 'Mutant 2, <code>&gt;= 2</code> becomes <code>&gt; 2</code>, is killed', js: `return T.every(t => t.ok) && swap('book.js', '>= 2', '> 2').some(t => !t.ok);` },
      { t: 'Mutant 3, Saturday is missing from the list, is killed', js: `return T.every(t => t.ok) && swap('book.js', ", 'Sat'", '').some(t => !t.ok);` },
      { t: 'Mutant 4, <code>open &amp;&amp; room</code> becomes <code>open || room</code>, is killed', js: `return T.every(t => t.ok) && swap('book.js', 'open && room', 'open || room').some(t => !t.ok);` },
      { t: 'Mutant 5, the function always says yes, is killed', js: `return T.every(t => t.ok) && swap('book.js', 'return open && room && early', 'return true').some(t => !t.ok);` }
    ],
    hint: 'Mutants live on the edges. Try the last possible booking: Saturday, 13 taken, exactly 2 hours ahead. And then one just past each edge.',
    solution: `=== book.test.js
test('the last possible booking: Saturday, one place left, exactly 2 hours', () => {
  expect(canBook({ day: 'Sat', taken: 13, hoursAhead: 2 })).toBe(true);
});
test('full is full', () => {
  expect(canBook({ day: 'Tue', taken: 14, hoursAhead: 30 })).toBe(false);
});
test('closed on Monday', () => {
  expect(canBook({ day: 'Mon', taken: 3, hoursAhead: 30 })).toBe(false);
});
test('one hour ahead is too late', () => {
  expect(canBook({ day: 'Tue', taken: 3, hoursAhead: 1 })).toBe(false);
});`
  });

  DESK.lab('special-tests', {
    kind: 'stack',
    text: `<p><b>The last four weeks:</b> two faults came from the phone app and the API not fitting together. One text ran over a button. Nobody has seen a crash. The page for monitoring won't be ready until May.</p>`,
    from: 'special', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'eight', t: 'Set up in two days at most, and it works on the test system', no: { chaos: 'Needs monitoring and practice first. Good for the summer.' } },
  { id: 'slip', t: 'It would have caught something that really slipped through in the last four weeks', no: { monkey: 'No crashes were seen. It would only have tapped.', mutation: 'No wrong result slipped through. A nice idea for the refund rule, later.', chaos: 'Nothing failed.' } }
],
weights: { find: 0, quick: 0, calm: 0, small: 0 },
    goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Little care" is important to you: at least 4', f: function (s, h) { return (h.weight('calm') >= 4); } },
      { t: 'Choose one, with a reason of at least eight words', f: function (s, h) { return (['contract', 'visual'].includes(h.pick) && h.why >= 8); } }
    ],
    ask: [
      { q: 'And the other four?', options: [['Set them all up in the summer, so that we have them', 'Tools without a worry gather dust.'], ['Never do them', 'The worry can still come.'], ['Write down when we\'d need them: "If a crash is reported, the monkey gets an hour"', 'Then the decision isn\'t lost.']], answer: 2 }
    ],
    solution: `out chaos eight
out monkey slip
out mutation slip
weight find 4
weight quick 4
weight calm 5
weight small 3
pick contract
why text Two of three faults came from this seam, and it hardly needs any care afterwards.`
  });
})();
