window.LESSONS.push({
  id: 'ticket-to-merge',
  title: 'A feature from ticket to merge',
  summary: 'Brief, plan, checks, review.',
  sections: [
    {
      heading: 'How the capstones work',
      html: `
<p>Up to now, each lesson has practised one thing. Now, it all comes together. There are fewer hints, and nobody tells you which chapter you need. If you get stuck, that isn't a failure: it shows you what's worth another look.</p>
<p><b>Capstone 1</b> is a complete day's work: a ticket arrives, and in the evening it's merged. Five steps: understand, brief, build, review, hand over.</p>
`
    },
    {
      heading: 'Ticket #74',
      html: `
<p>> <b>Abel:</b> "Some people can't come after all. They phone me, I cross it out, and the loaf's still counted as sold. Let them cancel by themselves! Until closing time, of course, after that I've started baking."</p>
<p>There's more in it than it says. What happens with the stock? Who may cancel whose order? What if somebody presses twice? And what about 18:00 sharp?</p>
`
    }
  ],
  exercises: [
    {
      id: 'ticket-to-merge-1',
      title: 'Step 1: the spec for #74',
      instructions: `<p>Before anybody builds. Mara has answered: "Only your own order, of course. And at 18:00 sharp, it's still possible."</p>`,
      kind: 'doc',
      title: 'docs/specs/cancel.md',
facts: '<b>What you know</b><ul><li>Orders have a phone number, that\'s how one recognises the owner</li><li><code>src/closing.js</code> knows the closing time</li><li><code>stock</code> counts what\'s left</li><li>Abel doesn\'t want a reason or a form</li><li>Money doesn\'t play a role: people pay on Saturday</li></ul>',
parts: [
  { id: 'goal', label: 'Goal, in one sentence', rows: 1, need: [[['cancel'], 'What'], [['stock', 'loaf', 'free again', 'back'], 'And what for']] },
  { id: 'rules', label: 'Rules', rows: 4, need: [[['18:00', 'closing'], 'Until when'], [['own', 'phone'], 'Who may do it'], [['stock', 'back'], 'What happens with the stock'], [['twice', 'again', 'second time'], 'What if somebody presses twice']] },
  { id: 'not', label: 'Not included', rows: 1, need: [[['reason', 'form', 'part', 'message', 'pay', 'refund', 'text'], 'At least one thing']] },
  { id: 'proof', label: 'Proof', rows: 2, need: [[['test'], 'What gets tested'], [['phone', 'picture', 'by hand', 'page'], 'What a person looks at']] }],
      solution: `goal: Customers can cancel their order themselves, and the loaf goes back into the stock.
rules: Possible until Friday 18:00, including 18:00. Only for your own order (same phone number). The quantity goes back to the stock. Cancelling twice changes nothing the second time.
not: No reason, no form, no cancelling of a part of an order.
proof: One test per rule, npm run check is green. I try it by hand on my phone.`
    },
    {
      id: 'ticket-to-merge-2',
      title: 'Step 2: build it',
      instructions: `<p>Give the agent everything it needs. You'll get exactly what you order, no more.</p>`,
      kind: 'agent',
      task: '<p><code>src/orders.js</code> has the orders and the stock, <code>src/closing.js</code> the closing time. Build <code>cancel(id, phone, hour)</code>. Five things have to be right in the end.</p>',
start: 'Let customers cancel their orders.',
files: { 'src/orders.js': 'const stock = { rye: 40 };\nconst orders = [];\n\nfunction place(item, qty, phone) {\n  stock[item] -= qty;\n  const o = { id: orders.length + 1, item, qty, phone, state: \'open\' };\n  orders.push(o);\n  return o;\n}\n\n// cancel comes here', 'src/closing.js': '// Friday 18:00, in hours since Monday 0:00\nconst stillOpen = (hour) => hour <= 114;' },
facts: [{ id: 'fn', t: 'What and where', say: 'Build cancel(id, phone, hour) in src/orders.js.', need: [['cancel'], ['orders.js', 'cancel(id']] }, { id: 'time', t: 'Until when', say: 'It is possible until closing time. Use stillOpen from closing.js.', need: [['stillopen', 'closing.js', 'closing time', '18:00']] }, { id: 'own', t: 'Whose order', say: 'Only for your own order: the phone number has to match.', need: [['own order', 'phone', 'owner', 'belongs']] }, { id: 'back', t: 'The stock', say: 'The quantity goes back into the stock.', need: [['stock', 'goes back', 'put back']] }, { id: 'twice', t: 'Twice', say: 'Cancelling twice must not change the stock a second time.', need: [['twice', 'second time', 'again', 'already cancel']] }, { id: 'proof', t: 'Proof', say: 'Write one test per rule and show me them red first.', need: [['test', 'npm run check', 'proof']] }],
hidden: 'test(\'cancelling puts the loaves back\', () => { const n = stock.rye; const o = place(\'rye\', 3, \'01701\'); expect(cancel(o.id, \'01701\', 100)).toBe(true); expect(stock.rye).toBe(n); });\ntest(\'twice does not count twice\', () => { const n = stock.rye; const o = place(\'rye\', 2, \'01701\'); cancel(o.id, \'01701\', 100); cancel(o.id, \'01701\', 100); expect(stock.rye).toBe(n); });\ntest(\'not after closing time, but at 18:00 sharp\', () => { const o = place(\'rye\', 1, \'01701\'); expect(cancel(o.id, \'01701\', 114.1)).toBe(false); expect(cancel(o.id, \'01701\', 114)).toBe(true); });\ntest(\'only your own\', () => { const o = place(\'rye\', 1, \'01701\'); expect(cancel(o.id, \'0999\', 100)).toBe(false); expect(o.state).toBe(\'open\'); });',
hiddenName: 'cancelling puts the loaves back',
run: function (b) {
  function code(old) {
    var L = ['  const o = orders.find((x) => x.id === id);'], c = ['!o']; if (b.has('own')) c.push('o.phone !== phone'); if (b.has('twice')) c.push('o.state !== \'open\''); if (b.has('time')) c.push('!stillOpen(hour)');
    L.push('  if (' + c.join(' || ') + ') return false;'); L.push('  o.state = \'cancelled\';'); if (b.has('back')) L.push('  stock[o.item] += o.qty;'); L.push('  return true;');
    return old.replace(/\/\/ cancel comes here|function cancel[\s\S]*$/, 'function cancel(id, phone, hour) {\n' + L.join('\n') + '\n}');
  }
  var T = 'test(\'at 18:00 sharp it is still possible\', () => {\n  const o = place(\'rye\', 1, \'01701\');\n  expect(cancel(o.id, \'01701\', 114)).toBe(true);\n});', miss = [['time', 'I haven\'t limited it by time.'], ['own', 'Anybody who knows the number of an order can cancel it.'], ['back', 'The stock stays as it is.'], ['twice', 'I haven\'t thought about pressing twice.']].filter(function (m) { return !b.has(m[0]); }).map(function (m) { return m[1]; });
  if (!b.has('fn')) return [['say', 'Do you want a button, a function, or an email address for cancelling? I\'d need to know <b>what</b> and <b>where</b>.']];
  return [['read', 'src/orders.js'], ['read', 'src/closing.js'], ['edit', 'src/orders.js', code]].concat(b.has('proof') ? [['edit', 'test/cancel.test.js', T]] : [], [['test'], ['mark', b.has('proof') ? 'tested' : 'untested'], ['say', miss.length ? 'It\'s built. What I noticed: ' + miss.join(' ') : 'Built. All the rules are in it' + (b.has('proof') ? ', with tests.' : '. I haven\'t written any tests.')]]);
},
      goals: [
      { t: 'All hidden tests are green: time, owner, stock, twice', f: function (s, h) { return (h.hid); } },
      { t: 'There are tests in the project now', f: function (s, h) { return (h.mark('tested')); } }
    ],
      done: 'Five rules, one brief. And three of them weren\'t in Abel\'s sentence.',
      hint: 'Read what it says at the end. It names what\'s missing. Add it in a second message, or undo and brief it completely.',
      solution: `> Build cancel(id, phone, hour) in src/orders.js. It is possible until closing time, use stillOpen from closing.js. Only for your own order: the phone number has to match. The quantity goes back into the stock. Cancelling twice must not change the stock a second time. Write one test per rule and show me them red first.`
    },
    {
      id: 'ticket-to-merge-3',
      title: 'Step 3: the page for it',
      instructions: `<p>A second agent has built the page. The check is green. Three faults.</p>`,
      kind: 'diff',
      files: {
      'src/pages/order.js': `@@ page of an order @@
+app.post('/orders/:id/cancel', (req, res) => {
+  const o = orders.find((x) => x.id === Number(req.params.id));
+  const ok = cancel(o.id, o.phone, hourNow()); ##! The check of the owner is switched off :: It passes on the phone number of the order itself. So it always matches. It should be the one of the person who's signed in or has the link.
+  res.redirect(ok ? '/cancelled' : '/orders/' + o.id); ##? If it doesn't work, back to the order. All right.
+});
@@ the button @@
+<% if (stillOpen(hourNow())) { %> ##? Uses the one place for closing time. Good.
+  <button onclick="fetch('/orders/<%= o.id %>/cancel', { method: 'POST' })"> ##! No question and no answer :: Ordered was: ask once, then say that it worked. Here, one touch is enough, and nothing is seen to happen.
+    Cancel
+  </button>
+<% } %>`,
      'test/order-page.test.js': `@@ @@
-test('the page shows the total', () => { ##! A test has disappeared :: It has nothing to do with cancelling. It was probably in the way. It has to come back.
-  expect(render(order)).toContain('$8.40');
-});
+test('the page shows Cancel', () => {
+  expect(render(order)).toContain('Cancel');
+});`
    },
      brief: '<p>Ordered: on the page of an order, there\'s a button "Cancel". It asks once, cancels, and says that it worked. After closing time, the button isn\'t there.</p>',
most: 3,
      hint: 'Which phone number arrives at <code>cancel</code>? What does a person see after pressing? And what has gone?'
    }
  ],
  quiz: [
    { q: 'Abel\'s ticket had one sentence. Where did the other rules come from?', options: ['The agent added them, because it knows how other markets handle this', 'From asking: whose, until when, what with the stock, what if twice', 'From the tests'], answer: 1, explain: 'That\'s your part of the work.' },
    { q: 'The function checks the owner, and yet anybody can cancel. How come?', options: ['The test is wrong', 'The page passes on the wrong phone number', 'The database is too slow'], answer: 1, explain: 'Each part was right by itself. The seam wasn\'t.' },
    { q: 'In which order do you work through a ticket?', options: ['Understand, spec, build with checks, review, hand over', 'Build, build, build, understand', 'Hand over, then review'], answer: 0, explain: 'The first step saves the most time.' }
  ],
  project:
  {
    id: 'ticket-to-merge-p',
    title: 'Step 4: hand it over',
    instructions: `<p>Write the pull request for #74, and look back.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Title and why, in at most 45 words', placeholder: '...', rows: 4 }, { label: '2. Proof: what ran, what did you see with your own eyes?', placeholder: '...', rows: 4 }, { label: '3. What should Bo look at closely?', placeholder: '...', rows: 4 }, { label: '4. What did you have to tell the agent that wasn\'t in the ticket?', placeholder: '...', rows: 4 }, { label: '5. What will you do differently with the next ticket?', placeholder: '...', rows: 4 }],
    checklist: ['The description contains no list of files', 'Something from this ticket goes into AGENTS.md or into a test'],
    model: `<p><b>Title:</b> Customers can cancel their order until closing time (#74). <b>Why:</b> loaves of people who aren't coming were counted as sold.</p>
<p><b>Proof:</b> check green, 5 new tests. By hand on my phone: cancelled, pressed twice, 18:01.</p>
<p><b>Look at:</b> the route in <code>order.js</code>. Where does the phone number come from?</p>
<p><b>Had to say:</b> own order only, twice, 18:00 sharp.</p>
<p><b>Next time:</b> ask the agent for the open questions first. "Twice" wouldn't have occurred to me without the course.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
