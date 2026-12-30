window.LESSONS.push({
  id: 'accounts-and-access',
  title: 'Accounts and access',
  summary: 'Never written from scratch, always tested against misuse.',
  sections: [
    {
      heading: 'Two different questions',
      html: `
<p><b>Who are you?</b> (<i>signing in</i>) And: <b>are you allowed to do that?</b> (<i>access</i>). Agents mix them up again and again. The typical hole: the page checks whether you're signed in, but not whether order 8 is <i>yours</i> (Lesson 13.7).</p>
<p><b>Signing in: never build it yourself.</b> Passwords, forgotten passwords, two-step codes, sessions that expire: there are proven libraries and services for that. If an agent begins with <code>function hashPassword</code>, stop it.</p>
<p><b>Access: nobody can build that for you,</b> because only you know the rules. So write them down as a table. That's the best brief there is, and at the same time the list of tests.</p>
`
    },
    {
      heading: 'Tested against misuse',
      html: `
<p>A normal test shows that Ada can see her order. An <i>abuse test</i> shows that <b>Ben can't</b>. For every cell with "no" in the table, there's one test:</p>
<p>> For every request: write a test in which the wrong person tries it. Without signing in, as another customer, as another stall. Expected: refused each time.</p>
`
    }
  ],
  exercises: [
    {
      id: 'accounts-and-access-1',
      title: 'The table becomes code',
      instructions: `<p>Write <code>may(user, action, order)</code> according to the table: customers see and cancel only their own. Stalls see orders in which they appear, and can mark them as packed. Mara sees everything, but can't pack. Whoever isn't signed in can do nothing.</p>`,
      kind: 'code',
      files: {
      'access.js': `// user: null or { role: 'customer' | 'stall' | 'organiser', id }
// order: { customer: 'ada', stalls: ['bread', 'cheese'] }
function may(user, action, order) {
  return user !== null;
}

const order7 = { customer: 'ada', stalls: ['bread', 'cheese'] };
console.log(may({ role: 'customer', id: 'ben' }, 'see', order7));`
    },
      goals: [
      { t: 'Ada sees and cancels her order, and Ben can do neither', js: `const o = { customer: 'ada', stalls: ['bread'] }, a = { role: 'customer', id: 'ada' }, b = { role: 'customer', id: 'ben' }; return may(a, 'see', o) === true && may(a, 'cancel', o) === true && may(b, 'see', o) === false && may(b, 'cancel', o) === false;` },
      { t: 'A stall sees and packs orders in which it appears, no others, and it can\'t cancel', js: `const o = { customer: 'ada', stalls: ['bread'] }, s = { role: 'stall', id: 'bread' }, x = { role: 'stall', id: 'cheese' }; return may(s, 'see', o) === true && may(s, 'pack', o) === true && may(s, 'cancel', o) === false && may(x, 'see', o) === false && may(x, 'pack', o) === false;` },
      { t: 'Mara sees everything, but neither packs nor cancels', js: `const o = { customer: 'ada', stalls: ['bread'] }, m = { role: 'organiser', id: 'mara' }; return may(m, 'see', o) === true && may(m, 'pack', o) === false && may(m, 'cancel', o) === false;` },
      { t: 'What isn\'t listed is forbidden: unknown roles, unknown actions, nobody signed in. And a customer who\'s called like a stall gains nothing', js: `const o = { customer: 'ada', stalls: ['bread'] }; return may(null, 'see', o) === false && may({ role: 'boss', id: 'x' }, 'see', o) === false && may({ role: 'customer', id: 'ada' }, 'delete', o) === false && may({ role: 'customer', id: 'bread' }, 'see', o) === false;` }
    ],
      done: 'Twelve cells, four checks. And the last line is the most important one: <code>return false</code>.',
      hint: 'One <code>if</code> per role, and at the very end <code>return false</code>. What isn\'t allowed is forbidden.',
      solution: `=== access.js
// user: null or { role: 'customer' | 'stall' | 'organiser', id }
// order: { customer: 'ada', stalls: ['bread', 'cheese'] }
function may(user, action, order) {
  if (!user) return false;
  if (user.role === 'customer' && order.customer === user.id) return ['see', 'cancel'].includes(action);
  if (user.role === 'stall' && order.stalls.includes(user.id)) return ['see', 'pack'].includes(action);
  if (user.role === 'organiser') return action === 'see';
  return false;
}

const order7 = { customer: 'ada', stalls: ['bread', 'cheese'] };
console.log(may({ role: 'customer', id: 'ben' }, 'see', order7));`
    }
  ],
  quiz: [
    { q: 'Signed in means ...', options: ['... they can do everything that the page shows them, and nothing else has to be checked', '... only that we know who it is. What they may do is a second question', '... it\'s safe'], answer: 1, explain: 'Two questions, two checks.' },
    { q: 'What do you do if the agent begins to write a password system of its own?', options: ['Stop it, and use a proven library or service', 'Marvel at it', 'Have it reviewed at the end'], answer: 0, explain: 'Others have made the mistakes there already.' },
    { q: 'What comes at the end of a rule for access?', options: ['<code>return true</code>, so that nobody gets locked out by mistake', 'Nothing', '<code>return false</code>: whatever isn\'t allowed is forbidden'], answer: 2, explain: 'Then the new action from next week isn\'t open to everybody.' }
  ],
  project:
  {
    id: 'accounts-and-access-p',
    title: 'Your table',
    instructions: `<p>Draw up the table for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The roles', placeholder: '...', rows: 4 }, { label: '2. The actions', placeholder: '...', rows: 4 }, { label: '3. The cells: yes, no, only their own', placeholder: '...', rows: 4 }, { label: '4. Three abuse tests', placeholder: '...', rows: 4 }, { label: '5. How do people sign in? Which library or service?', placeholder: '...', rows: 4 }],
    checklist: ['For every "no", there\'s a test', 'The last rule is: whatever isn\'t listed is forbidden'],
    model: `<p><b>Roles:</b> visitor, singer, Anna, me.</p>
<p><b>Actions:</b> see programme, see phone list, change concert, delete.</p>
<p><b>Cells:</b> the phone list only for singers! At the moment, everybody can see it who knows the address.</p>
<p><b>Tests:</b> visitor calls the phone list. Singer changes a concert. Singer deletes a poster.</p>
<p><b>Signing in:</b> link by email, through a service.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
