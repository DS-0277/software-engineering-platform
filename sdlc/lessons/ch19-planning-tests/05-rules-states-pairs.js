window.LESSONS.push({
  id: 'rules-states-pairs',
  title: 'Rules, states and combinations',
  summary: 'Decision tables, state tests, pairs, and coverage.',
  sections: [
    {
      heading: 'When several things play together',
      html: `
<p>One field is easy. But who gets how much back depends on <b>three</b> things: paid? who cancels? how early? For that there's the <b>decision table</b>: one column for each combination.</p>
<div class="tbl"><table><tr><th>Condition</th><th>1</th><th>2</th><th>3</th><th>4</th></tr><tr><td>Paid?</td><td>no</td><td>yes</td><td>yes</td><td>yes</td></tr><tr><td>Who cancels?</td><td>any</td><td>clinic</td><td>customer</td><td>customer</td></tr><tr><td>24 hours or more?</td><td>any</td><td>any</td><td>yes</td><td>no</td></tr><tr><td><b>Money back</b></td><td><b>nothing</b></td><td><b>all</b></td><td><b>all</b></td><td><b>nothing</b></td></tr></table></div>
<p>Four columns, four tests. And while filling it in, you notice what nobody has decided yet.</p>
`
    },
    {
      heading: 'States: which way is allowed?',
      html: `
<p>A visit is booked, moved, held, cancelled (Lesson 6.4). Test <b>every arrow</b> once, and a few that <b>don't exist</b>: cancel a visit that has already taken place. The system has to refuse.</p>
`
    },
    {
      heading: 'Pairs instead of everything',
      html: `
<p>Three devices, two languages, two ways of signing in, two networks: 24 combinations. Add a few more properties, and it's thousands. Experience shows: most faults of this kind come from <b>one</b> property or from <b>two together</b> ("on the phone, with the large font"). So it's enough if <b>every pair</b> occurs once. Tools calculate it for you (pairwise testing).</p>
`
    },
    {
      heading: 'How much code has been run?',
      html: `
<ul><li><b>Statement coverage:</b> was each line run?</li><li><b>Branch coverage:</b> was each <code>if</code> once true <b>and</b> once false?</li></ul>
<p>\`\`<code> if (paid) refund = 2500; return refund; </code>\`<code> One test with </code>paid = true<code> runs 100% of the lines. That nobody ever tried </code>paid = false\` is only shown by branch coverage.</p>
`,
      tip: 'Draw the decision table together with Rosa. She doesn\'t need to know a word about testing, and she\'ll find the odd column at once: "And if the clinic cancels, but on the same day?"'
    }
  ],
  exercises: [
    {
      id: 'rules-states-pairs-1',
      title: 'Which method fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Decision table', 'State test', 'Pairs'],
      items: [
      { text: 'A discount depends on member, season and amount', bucket: 'Decision table', why: 'Several conditions, one result.' },
      { text: 'A parcel is packed, sent, delivered, returned', bucket: 'State test', why: 'Ways and forbidden ways.' },
      { text: 'Four browsers, three languages, two sizes', bucket: 'Pairs', why: 'Many settings that hardly influence each other.' },
      { text: 'Who may see which photo?', bucket: 'Decision table', why: 'Role, owner, released.' },
      { text: 'The email is waiting, sent, failed', bucket: 'State test', why: 'What comes after what?' },
      { text: 'Printers, paper sizes and Windows versions', bucket: 'Pairs', why: 'All combinations would take weeks.' }
    ]
    },
    {
      id: 'rules-states-pairs-2',
      title: 'Both sides of every branch',
      instructions: `<p><code>feeCents</code> is run 100%, and yet something slips through. Add tests until every <code>if</code> has once been true and once been false. Then you'll find the fault. Repair it.</p>
<p><b>The rule:</b> a visit costs $25. For members, $5 less. In the evening (from 18:00) $10 more, for everybody.</p>`,
      kind: 'code',
      files: {
      'fee.js': `function feeCents({ member, hour }) {
  let fee = 2500;
  if (member) fee = 2000;
  if (hour >= 18) fee = 3500;
  return fee;
}`,
      'fee.test.js': `test('member', () => expect(feeCents({ member: true, hour: 10 })).toBe(2000));
test('evening', () => expect(feeCents({ member: false, hour: 18 })).toBe(3500));`
    },
      goals: [
      { t: 'The fee is right in all four combinations, and at the edge', js: `return feeCents({ member: false, hour: 10 }) === 2500 && feeCents({ member: true, hour: 10 }) === 2000 && feeCents({ member: false, hour: 18 }) === 3500 && feeCents({ member: true, hour: 19 }) === 3000 && feeCents({ member: false, hour: 17 }) === 2500;` },
      { t: 'Your tests contain the combination that nobody had thought of: they\'d notice the old fault', js: `const r = swap('fee.js', src('fee.js'), 'function feeCents({ member, hour }) { let fee = 2500; if (member) fee = 2000; if (hour >= 18) fee = 3500; return fee; }'); return T.length >= 3 && T.every(t => t.ok) && r.some(t => !t.ok);` }
    ],
      hint: 'Member <b>and</b> evening: 2000 + 1000 = 3000. Calculate with <code>+</code> and <code>-</code> instead of fixed sums.',
      solution: `=== fee.js
const VISIT = 2500, MEMBER_LESS = 500, EVENING_MORE = 1000;

function feeCents({ member, hour }) {
  return VISIT - (member ? MEMBER_LESS : 0) + (hour >= 18 ? EVENING_MORE : 0);
}
=== fee.test.js
test('normal visit', () => expect(feeCents({ member: false, hour: 17 })).toBe(2500));
test('member', () => expect(feeCents({ member: true, hour: 10 })).toBe(2000));
test('evening', () => expect(feeCents({ member: false, hour: 18 })).toBe(3500));
test('member in the evening', () => expect(feeCents({ member: true, hour: 19 })).toBe(3000));`
    }
  ],
  quiz: [
    { q: 'What is a decision table good for?', options: ['For a rule that depends on several conditions together', 'For choosing colours', 'For the budget'], answer: 0, explain: 'One column, one combination, one test.' },
    { q: 'What does branch coverage show that statement coverage doesn\'t?', options: ['How fast the code is', 'Whether every <code>if</code> has been both true and false', 'Who wrote it'], answer: 1, explain: 'One way in, and one way past it.' },
    { q: 'Why is it often enough to test all pairs?', options: ['Because more isn\'t allowed', 'Because all other faults don\'t matter', 'Most faults of this kind come from one or two properties together'], answer: 2, explain: 'And it takes 6 tests instead of 24.' }
  ],
  project:
  {
    id: 'rules-states-pairs-p',
    title: 'A table of decisions',
    instructions: `<p>Make a decision table for a rule with at least three conditions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule in words', placeholder: '...', rows: 4 }, { label: '2. The conditions', placeholder: '...', rows: 4 }, { label: '3. The columns with their results', placeholder: '...', rows: 4 }, { label: '4. Which column had nobody decided on?', placeholder: '...', rows: 4 }, { label: '5. Which columns can be combined, because a condition doesn\'t matter?', placeholder: '...', rows: 4 }],
    checklist: ['Every combination is in there, or combined', 'At least one question came out of it', 'Every column could be a test'],
    model: `<p><b>Rule:</b> may this member borrow the chainsaw?</p>
<p><b>Conditions:</b> course done? Fewer than 3 tools? Fee paid?</p>
<p><b>Columns:</b> course no: no. Course yes, fee open: no. Course yes, paid, 3 tools: no. Course yes, paid, fewer: yes.</p>
<p><b>Undecided:</b> the course was eight years ago. Ana is going to ask the club.</p>
<p><b>Combined:</b> without the course, the rest doesn't matter.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
