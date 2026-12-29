window.LESSONS.push({
  id: 'agent-card',
  title: 'The agent card',
  summary: 'Purpose, tools, limits, owner, and when the work is finished.',
  sections: [
    {
      heading: 'One page before the first line',
      html: `
<p>Before you write code, write a <b>card</b>. It fits on one page and answers what people will ask you later anyway:</p>
<div class="tbl"><table><tr><th>Part</th><th>Question</th></tr><tr><td>Purpose</td><td>Whose life gets easier, and how?</td></tr><tr><td>Jobs</td><td>Which three to five requests should it handle?</td></tr><tr><td>Not its job</td><td>What does it refuse or hand over?</td></tr><tr><td>Tools</td><td>What may it read? What may it change?</td></tr><tr><td>Limits</td><td>How many steps, how much money, which hours?</td></tr><tr><td>Finished when</td><td>How does a program notice that a job is done?</td></tr><tr><td>Owner</td><td>Who looks at it, and who can switch it off?</td></tr></table></div>
<p>"Finished when" is the most difficult and the most useful line. "The customer is happy" can't be checked by a program. "There's a booking for this customer, with a date that was free, and every part it needs is in stock" can.</p>
`
    },
    {
      heading: 'The card is a living page',
      html: `
<p>Start small: Pip may read everything and change nothing. After a few weeks with good results, one more action joins. In Lesson 12.6, you'll see how to earn that step with numbers. The card is where it's written down, with a date.</p>
`,
      tip: 'If nobody wants to put their name behind "Owner", don\'t build the agent. Somebody has to read the complaints.'
    }
  ],
  exercises: [
    {
      id: 'agent-card-1',
      title: 'Pip\'s card',
      instructions: `<p>Rosa tells you what she has in mind. Turn it into a card.</p>`,
      kind: 'doc',
      title: 'Agent card: Pip',
facts: '<b>Rosa says</b><ul><li>"Forty calls a day. Most of them: is my bike ready, what does it cost, can I come on Friday?"</li><li>"Pip can book appointments. But never a repair for which we don\'t have the part."</li><li>"Complaints come to me. Discounts too."</li><li>"Ordering parts: not yet. Maybe in spring."</li><li>"It shouldn\'t think for ten minutes. If it isn\'t done after eight steps, it should ask me."</li><li>"I\'ll look at the list every evening."</li></ul>',
parts: [
  { id: 'purpose', label: 'Purpose', hint: 'One sentence: who, and what gets better', rows: 2, need: [[['customer', 'mechanic', 'idris', 'juno'], 'Who it is for'], [{ max: 35 }, 'At most 35 words']] },
  { id: 'jobs', label: 'Its jobs', rows: 2, need: [[['ready', 'status'], 'The question about the state of a repair'], [['price', 'cost'], 'Prices'], [['book', 'appointment'], 'Bookings']] },
  { id: 'not', label: 'Not its job', rows: 2, need: [[['complaint'], 'Complaints'], [['discount'], 'Discounts'], [['order'], 'Ordering parts']] },
  { id: 'limits', label: 'Limits', rows: 2, need: [[['8', 'eight'], 'The number of steps'], [['part', 'stock'], 'The rule about missing parts']] },
  { id: 'done', label: 'Finished when', hint: 'For a booking. Something that a program can check', rows: 2, need: [[['calendar', 'booking', 'booked'], 'What is there afterwards'], [['stock', 'part'], 'What has to be true about the part'], [{ not: ['happy', 'satisfied'] }, 'Nothing that only a person can feel']] },
  { id: 'owner', label: 'Owner', rows: 1, need: [[['rosa'], 'A name']] }],
check: ['Rosa would understand every line', 'Somebody who has never heard of Pip knows what it does'],
      solution: `purpose: Pip answers customers at the front desk, so that Idris and Juno can keep repairing.
jobs: Say whether a bike is ready, give prices, and book appointments.
not: Complaints and discounts go to Rosa. It does not order parts yet.
limits: At most 8 steps, then it asks Rosa. No booking if a part is missing.
done: There is one booking for this customer in the calendar, at a time that was free, and every part it needs is in stock.
owner: Rosa reads the list of all runs every evening and can switch Pip off.`
    }
  ],
  quiz: [
    { q: 'What\'s the most difficult line on the card?', options: ['The name of the agent', 'The list of tools', '"Finished when", in a form that a program can check'], answer: 2, explain: 'It becomes your test, your limit and your definition of success.' },
    { q: '"The customer is happy." Why doesn\'t that work as an end?', options: ['A program can\'t check it', 'Happy customers don\'t matter', 'It\'s too long'], answer: 0, explain: 'Look for what is there afterwards: a booking, a message, a number.' },
    { q: 'What should Pip be allowed to change in its first weeks?', options: ['Everything, to see what it can do', 'As little as possible', 'Only the prices'], answer: 1, explain: 'Reading first. Every further right is earned with results.' }
  ],
  project:
  {
    id: 'agent-card-p',
    title: 'A card for your own agent',
    instructions: `<p>In the last chapter, you'll build an agent of your own. Begin its card today. It may change as often as you like.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Purpose', placeholder: '...', rows: 4 }, { label: '2. Three jobs', placeholder: '...', rows: 4 }, { label: '3. Not its job', placeholder: '...', rows: 4 }, { label: '4. What it may read, and what it may change at the beginning', placeholder: '...', rows: 4 }, { label: '5. Limits', placeholder: '...', rows: 4 }, { label: '6. Finished when', placeholder: '...', rows: 4 }, { label: '7. Owner', placeholder: '...', rows: 4 }],
    checklist: ['At the beginning, it changes as little as possible', '"Finished when" could be checked by a program', 'The owner is a person with a name'],
    model: `<p><b>1:</b> helps the members of our allotment club to get answers about the rules and the water days.</p>
<p><b>2:</b> when is the water on, what may I build, who has a free plot.</p>
<p><b>3:</b> quarrels between neighbours, money, giving away plots.</p>
<p><b>4:</b> reads the rules, the calendar and the list of plots. Changes nothing.</p>
<p><b>5:</b> six steps, then it names the person to ask.</p>
<p><b>6:</b> the answer names the paragraph or the date it comes from.</p>
<p><b>7:</b> me. I read all the answers on Sundays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
