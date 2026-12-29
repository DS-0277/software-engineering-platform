window.LESSONS.push({
  id: 'let-it-ask',
  title: 'Let it interview you',
  summary: 'Finding the gaps before there\'s any code.',
  sections: [
    {
      heading: 'You don\'t know what you haven\'t said',
      html: `
<p>You've got a picture in your head. You notice the gaps in it only when somebody asks. So turn it round: "<b>Ask me ten questions about this feature before you build anything. One at a time. The most important ones first.</b>"</p>
<p>That's one of the best uses of an agent there is. It has seen thousands of order pages, and so it knows what usually gets forgotten: What if two people order the last loaf? May an order be changed? What happens on a public holiday?</p>
`
    },
    {
      heading: 'How to answer',
      html: `
<ul><li><b>Short, and with a decision.</b> "Whoever is first gets it"</li><li><b>"I don't know" is a good answer.</b> Then it goes on the list for Mara</li><li><b>"We don't need that" is an even better one.</b> It saves a whole feature</li><li>At the end: "<b>Write down what we've decided, and what's still open.</b>" That's the beginning of your spec (Lesson 8.3)</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'let-it-ask-1',
      title: 'Cancelling an order',
      instructions: `<p>Mara: "People should be able to cancel." It sounds simple. Have the agent ask you, and answer from what you know.</p>`,
      kind: 'agent',
      task: '<p>What you know from Mara:</p><ul><li>You can cancel until orders close: Friday, 18:00</li><li>The loaves then go back into stock</li><li>Nobody has paid yet, so there\'s nothing to refund</li><li>A reason? "We don\'t need that."</li></ul>',
files: { 'src/orders.js': 'const orders = [{ id: 1, item: \'rye\', qty: 2, status: \'open\' }];\nconst stock = { rye: 5 };\n\nexport function stockOf(item) { return stock[item]; }\nexport function order(id) { return orders.find((o) => o.id === id); }' },
facts: [{ id: 'ask', t: 'Turn it round', say: 'Customers should be able to cancel an order. Ask me questions before you build anything.', need: [['ask', 'question', 'interview'], ['before', 'first', 'don\'t build', 'one at a time', 'questions']] }, { id: 'build', t: 'Go ahead', say: 'Now build it as decided.', need: [['build', 'go ahead', 'write it', 'start', 'implement']] }],
extra: ['Customers should be able to cancel an order.', 'Just do it the usual way.'],
hidden: 'test(\'Thursday: cancelled, and the stock goes back\', () => { cancel(1, 90); expect(order(1).status).toBe(\'cancelled\'); expect(stockOf(\'rye\')).toBe(7); });\ntest(\'Friday 19:00 is too late\', () => { expect(() => cancel(1, 115)).toThrow(); });\ntest(\'cancelling twice doesn\\\'t add stock twice\', () => { try { cancel(1, 91); } catch (e) {} expect(stockOf(\'rye\')).toBe(7); });',
hiddenName: 'Checks after the interview',
run: function (b, s) {
  var base = b.file('src/orders.js'), done = function (late, stock) { return base + '\n\nexport function cancel(id' + (late ? ', hour' : '') + ') {\n  const o = order(id);\n' + (late ? '  if (hour > 114) throw new Error(\'Orders are closed, please call the stall\');\n' : '') + (stock ? '  if (o.status === \'cancelled\') throw new Error(\'Already cancelled\');\n  stock[o.item] += o.qty;\n' : '') + '  o.status = \'cancelled\';\n}'; };
  if (b.has('build') && b.mark.asked) return [['say', 'I\'ll build what we wrote down.'], ['edit', 'src/orders.js', done(true, true)], ['test'], ['say', 'Until 114, the loaves go back into stock, and a second cancellation is refused.']];
  if (b.has('ask')) return [['read', 'src/orders.js'], ['pick', 'until', '1. Until when may people cancel?', [['Until Friday, 18:00', [['mark', 'u']], 'The same limit as for orders. So one rule, not two.'], ['Always', [], 'Then somebody cancels at 23:00, when Abel has already started baking.']]], ['pick', 'stock', '2. What happens to the loaves?', [['They go back into stock', [['mark', 'st']], 'Then somebody else can still buy them.'], ['Nothing', [], 'Then two loaves lie there that nobody can order.']]], ['pick', 'twice', '3. What if somebody presses Cancel twice?', [['The second time, nothing more happens', [['mark', 'tw']], 'You hadn\'t thought of that, had you? Without it, there\'d be four loaves back for two.'], ['That won\'t happen', [], 'It happens every day, with a slow connection.']]], ['pick', 'why', '4. Do you want them to give a reason?', [['No, we don\'t need that', [['mark', 'wh']], 'One field, one table and one report less.'], ['Yes, with a list of ten reasons', [], 'Mara said that she doesn\'t need it.']]], ['mark', 'asked'], ['say', '<b>Decided:</b> until Friday 18:00, stock goes back, the second time nothing happens, no reason. <b>Open:</b> nothing. Shall I build it?']];
  return [['read', 'src/orders.js'], ['edit', 'src/orders.js', done(false, false)], ['test'], ['say', 'Orders can be cancelled now.']];
},
      goals: [
      { t: 'The agent asked before it built', f: function (s, h) { return (h.mark('asked')); } },
      { t: 'All four answers match what Mara said', f: function (s, h) { return (h.mark('u') && h.mark('st') && h.mark('tw') && h.mark('wh')); } },
      { t: 'The finished function passes the checks', f: function (s, h) { return (h.hid); } }
    ],
      done: 'Four questions, two minutes. The third one would have been a bug on a Saturday morning.',
      hint: 'First let it ask. Then answer from the list. Finally: "Now build it as decided."',
      solution: `> Customers should be able to cancel an order. Ask me questions before you build anything.
pick 1
pick 1
pick 1
pick 1
> Now build it as decided.`
    }
  ],
  quiz: [
    { q: 'What\'s the point of letting the agent ask questions?', options: ['You find the gaps before they\'re built in', 'It trains the model', 'It takes longer, so it gets better'], answer: 0, explain: 'You don\'t notice yourself what you haven\'t said.' },
    { q: 'A question comes up that you can\'t answer. What do you do?', options: ['Let the agent decide and forget about it', 'Break off the interview', 'Write it down as open, with the name of the person who decides'], answer: 2, explain: 'An open question that\'s visible does no harm.' },
    { q: 'Which answer saves the most work?', options: ['"As usual"', '"We don\'t need that"', '"Whatever you like"'], answer: 1, explain: 'What isn\'t built never needs repairing.' }
  ],
  project:
  {
    id: 'let-it-ask-p',
    title: 'An interview about your idea',
    instructions: `<p>Let yourself be interviewed. By an agent, or by somebody who asks a lot.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The wish in one sentence', placeholder: '...', rows: 4 }, { label: '2. The three best questions, and your answers', placeholder: '...', rows: 4 }, { label: '3. A question that you couldn\'t answer. Who can?', placeholder: '...', rows: 4 }, { label: '4. A question to which the answer was "we don\'t need that"', placeholder: '...', rows: 4 }, { label: '5. What did you decide, in five lines at most?', placeholder: '...', rows: 4 }],
    checklist: ['Decisions and open questions are written down', 'At least one question surprised me'],
    model: `<p><b>Wish:</b> people can sign up for the summer party.</p>
<p><b>Best questions:</b> Until when? 1 June. May they bring children? Yes, but how many matters. What if it rains? The hall is booked.</p>
<p><b>Couldn't answer:</b> who sees the list? Ask the committee.</p>
<p><b>Don't need:</b> a waiting list. There are always enough places.</p>
<p><b>Decided:</b> name, number of adults, number of children, until 1 June, one list for the committee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
