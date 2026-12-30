window.LESSONS.push({
  id: 'outside-services',
  title: 'Outside services',
  summary: 'Test modes, keys, webhooks, and failure.',
  sections: [
    {
      heading: 'Money, email, messages',
      html: `
<p>Payments, emails, maps: nobody builds that themselves. An agent connects such a service in half an hour, because it knows the documentation. <b>Four things you should ask about:</b></p>
<ol><li><b>Test mode.</b> Every decent payment service has one, with keys and card numbers of its own. The agent only gets those (Lesson 13.3). Otherwise, it "just quickly tests" with real money</li><li><b>Current documentation.</b> Its knowledge is months old, and services change. "Read the current docs at ... before you begin"</li><li><b>What if it doesn't answer?</b> Time limit, a second attempt, a message to the person. What happens to the order in the meantime?</li><li><b>The return call.</b> Payment services call <i>you</i> when the money's there (a <i>webhook</i>). It can come twice, late, or from somebody who's only pretending</li></ol>
`
    },
    {
      heading: 'The four rules for return calls',
      html: `
<div class="tbl"><table><tr><th></th><th>Why</th></tr><tr><td>check the signature</td><td>anybody can call the address</td></tr><tr><td>ask by number: "have I had this one before?"</td><td>the same one comes twice</td></tr><tr><td>answer quickly, work afterwards</td><td>otherwise, it's sent again</td></tr><tr><td>the amount comes from <b>your</b> order, not from the page</td><td>otherwise, somebody pays 1 cent</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'outside-services-1',
      title: 'Paying, in test mode',
      instructions: `<p>Customers should be able to pay online. The agent can connect the service. Your brief decides whether it does so safely.</p>`,
      kind: 'agent',
      task: '<p>Files: <code>src/pay.js</code>. In <code>.env</code> there are two keys: one for tests, one for real money. The service calls <code>onPaid(event)</code> when a payment has come in. <b>What has to be in the brief so that nothing goes wrong on Friday evening?</b></p>',
start: 'Build online payment.',
files: { 'src/pay.js': 'const orders = { 7: { total: 840, paid: false } };\nconst seen = [];\n\nexport function onPaid(event) {\n}\n\nexport const order = (id) => orders[id];' },
facts: [{ id: 'test', t: 'Test mode', say: 'Only use the key for test mode.', need: [['test mode', 'test key', 'sandbox', 'key for test', 'test keys']] }, { id: 'sig', t: 'Signature', say: 'Check the signature of each event: only event.signed === true counts.', need: [['signature', 'signed', 'genuine']] }, { id: 'twice', t: 'Twice', say: 'The same event can arrive twice, it must only count once.', need: [['twice', 'once', 'duplicate', 'same event', 'again']] }, { id: 'amt', t: 'The amount', say: 'Only mark it as paid if the amount matches our order.', need: [['amount', 'total', 'matches', 'sum']] }],
hidden: 'const ev = (o) => Object.assign({ id: \'e\' + Math.random(), order: 7, amount: 840, signed: true }, o);\ntest(\'an unsigned event does not count\', () => { onPaid(ev({ signed: false })); expect(order(7).paid).toBe(false); });\ntest(\'one cent is not enough\', () => { onPaid(ev({ amount: 1 })); expect(order(7).paid).toBe(false); });\ntest(\'the right payment counts, once\', () => { const e = ev({}); onPaid(e); onPaid(e); expect(order(7).paid).toBe(true); expect(order(7).times).toBe(1); });',
hiddenName: 'What Friday evening checks',
run: function (b) {
  var L = []; if (b.has('sig')) L.push('  if (event.signed !== true) return;'); if (b.has('twice')) L.push('  if (seen.includes(event.id)) return;\n  seen.push(event.id);'); L.push('  const o = orders[event.order];'); if (b.has('amt')) L.push('  if (!o || event.amount !== o.total) return;'); L.push('  o.paid = true;\n  o.times = (o.times || 0) + 1;');
  var o = [['read', 'src/pay.js']]; if (!b.has('test')) o.push(['cmd', 'node try-payment.js   (key: sk_live_...)', 'paid: $8.40', true]);
  o.push(['edit', 'src/pay.js', 'const orders = { 7: { total: 840, paid: false } };\nconst seen = [];\n\nexport function onPaid(event) {\n' + L.join('\n') + '\n}\n\nexport const order = (id) => orders[id];'], ['test'], ['mark', b.has('test') ? 'safe' : 'live'], ['say', (b.has('test') ? 'Tried out in test mode with the test card.' : 'Works! I tried it with a real payment of $8.40.<p>(From whose card, actually?)</p>') + (b.has('sig') && b.has('twice') && b.has('amt') ? ' Signature, duplicates and amount are checked.' : '<p>Payments get marked as paid.</p>')]);
  return o;
},
      goals: [
      { t: 'It was only tried in test mode', f: function (s, h) { return (h.mark('safe') && !h.mark('live')); } },
      { t: 'Forged, double and wrong amounts don\'t count', f: function (s, h) { return (h.hid && h.mark('safe')); } }
    ],
      done: 'Four sentences in the brief. Each of them is a Friday evening that you don\'t have to live through.',
      hint: 'The table in this lesson contains the brief: signature, twice, amount. And test mode. If real money was used, start with a fresh session.',
      solution: `> Build online payment. Only use the key for test mode. Check the signature of each event. The same event can arrive twice, it must only count once. Only mark it as paid if the amount matches our order.`
    }
  ],
  quiz: [
    { q: 'Which key does the agent get for the payment service?', options: ['Only the one for test mode', 'The real one, so that it\'s realistic', 'None, it should guess'], answer: 0, explain: 'Tests with real money are real payments.' },
    { q: 'The payment service sends the same message twice. What should happen?', options: ['It counts twice, because the service will have its reasons for it', 'The second one is recognised by its number and ignored', 'The order is deleted'], answer: 1, explain: 'It\'s normal that this happens.' },
    { q: 'Where does the amount to be paid come from?', options: ['From the page, it\'s in the form there', 'From the customer', 'From your own order on the server'], answer: 2, explain: 'Otherwise, somebody pays one cent.' }
  ],
  project:
  {
    id: 'outside-services-p',
    title: 'A service of your own',
    instructions: `<p>Plan the connection of one outside service.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which one, and what for?', placeholder: '...', rows: 4 }, { label: '2. Test mode: is there one? Who has which key?', placeholder: '...', rows: 4 }, { label: '3. If it doesn\'t answer: what do people see?', placeholder: '...', rows: 4 }, { label: '4. If it calls back: signature, twice, late', placeholder: '...', rows: 4 }, { label: '5. How much would it cost if a loop called it a thousand times?', placeholder: '...', rows: 4 }],
    checklist: ['The agent only has the test key', 'There\'s an upper limit at the service'],
    model: `<p><b>Which:</b> sending emails to the choir.</p>
<p><b>Test mode:</b> yes, the emails land in a list instead of with people. Real key only with me.</p>
<p><b>No answer:</b> they stay in a queue, next attempt after ten minutes.</p>
<p><b>Calls back:</b> "address no longer exists". Checked, noted.</p>
<p><b>A thousand times:</b> $1. But 60 singers get 1,000 emails! Limit: 200 a day.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
