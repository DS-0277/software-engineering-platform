window.LESSONS.push({
  id: 'automating-routine',
  title: 'Automating routine work',
  summary: 'Reminders, reports and agents, with a person responsible.',
  sections: [
    {
      heading: 'First tidy up, then automate',
      html: `
<p>You remind five people every Friday. You copy numbers from the board into a report. You write to Omar when something's finished. A machine can do all of that. But first the question: <b>does it have to be done at all?</b> An automated useless report is still useless, only now it's never late.</p>
<p>Good candidates: <b>often, always the same, clear rule, small damage if it goes wrong.</b></p>
`
    },
    {
      heading: 'Three steps',
      html: `
<div class="tbl"><table><tr><th>Step</th><th>Example</th><th>Who acts?</th></tr><tr><td><b>Rule</b></td><td>"When a card moves to Done, Omar gets a message"</td><td>A fixed if-then rule</td></tr><tr><td><b>AI prepares</b></td><td>"Every Friday: a draft of the status report from the board"</td><td>AI writes, you check and send</td></tr><tr><td><b>Agent</b></td><td>"Clear up the backlog: find duplicates, ask, close"</td><td>AI takes several steps by itself</td></tr></table></div>
<p>An <b>agent</b> plans steps, uses tools and carries on by itself. This is powerful, and that's why it needs clear limits:</p>
<ul><li><b>May read</b> a lot, <b>may change</b> little, <b>may send, pay or delete</b> only with your OK.</li><li><b>A log:</b> what did it do and why?</li><li><b>A name:</b> which person's responsible for it?</li><li><b>A switch:</b> how do you stop it?</li></ul>
`,
      tip: 'Keep doing it by hand in parallel for two weeks. If both come to the same result, switch off the hand. If not, you\'ve just found out what the rule had forgotten.'
    }
  ],
  exercises: [
    {
      id: 'automating-routine-1',
      title: 'Is it worth it?',
      instructions: `<p>Three jobs. Work out how many hours each costs per year (48 weeks), and after how many weeks the setting up has paid for itself.</p>`,
      kind: 'sheet',
      sheet: `Job | Minutes per week | Hours to set up | Hours per year | Pays off after weeks
Friday reminders | 25 | 1 | . | .
Status report draft | 60 | 6 | . | .
Yearly greeting cards | 2 | 12 | . | .
!format D2:E4 0.0
!width A 190
!width B 150
!width C 140
!width D 140
!width E 180
!input D2:E4`,
      goals: [
      { t: 'Column D: minutes times 48 weeks, in hours', f: function (s, h) { return ([2,3,4].every(r => h.is('D' + r, '=B' + r + '*48/60'))); } },
      { t: 'Column E: hours to set up divided by the hours per week', f: function (s, h) { return ([2,3,4].every(r => h.is('E' + r, '=C' + r + '/(B' + r + '/60)'))); } }
    ],
      ask: [
      { q: 'What do you do with the greeting cards?', options: [['Automate them, 360 weeks is nothing', 'That\'s seven years.'], ['Write them by hand. It doesn\'t pay, and a handwritten card is worth something precisely because of that', 'Not everything that can be automated should be.'], ['Abolish them', 'They\'re the only thing from us that customers hang up.']], answer: 1 }
    ],
      solution: `D2: =B2*48/60
fill D2 to D3:D4
E2: =C2/(B2/60)
fill E2 to E3:E4`
    },
    {
      id: 'automating-routine-2',
      title: 'The friendly agent',
      instructions: `<p>An agent is supposed to "clear up overdue tasks". On Monday, 14 customers have received a mail that their order's been cancelled. What was missing?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A longer instruction.', why: 'Helps, but it isn\'t a fence.' },
      { text: 'More tests.', why: 'Yes, too. But first the limit.' },
      { text: 'A better AI.', why: 'It did what was written there. "Clear up."' },
      { text: 'A limit: it may suggest and prepare, but nothing goes out to customers without a person\'s OK. And a log.', why: 'The rights were larger than the trust.' }
    ],
      answer: 3
    },
    {
      id: 'automating-routine-3',
      title: 'What may it do alone?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Alone', 'Only with a person\'s OK'],
      items: [
      { text: 'Read the board and count what\'s overdue', bucket: 'Alone', why: '' },
      { text: 'Prepare a draft and place it in your folder', bucket: 'Alone', why: '' },
      { text: 'Remind the team internally of a date', bucket: 'Alone', why: '' },
      { text: 'Send a mail to a customer', bucket: 'Only with a person\'s OK', why: '' },
      { text: 'Order something for $400', bucket: 'Only with a person\'s OK', why: '' },
      { text: 'Delete old orders', bucket: 'Only with a person\'s OK', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you ask before automating anything?', options: ['Which tool?', 'Does it have to be done at all?', 'What does it cost?', 'Who\'s against it?'], answer: 1, explain: 'An automated useless thing is still useless.' },
    { q: 'What does an AI agent need above all?', options: ['As many rights as possible', 'Clear limits, a log and a person who\'s responsible', 'A nice name', 'A large budget'], answer: 1, explain: 'Read a lot, change little, send only with an OK.' },
    { q: 'Which job is most suitable for automation?', options: ['A difficult talk', 'Choosing a new colleague', 'The same reminder every Friday', 'The decision on the terrace'], answer: 2, explain: 'Often, the same, clear, small damage.' }
  ],
  project:
  {
    id: 'automating-routine-p',
    title: 'Your first automation',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three jobs that you do every week in the same way. Does each have to be done?', placeholder: '...', rows: 4 }, { label: '2. Which one\'s suitable: often, the same, clear, small damage?', placeholder: '...', rows: 4 }, { label: '3. The rule as "When ..., then ..."', placeholder: '...', rows: 4 }, { label: '4. Who\'s responsible, and how do you notice when it goes wrong?', placeholder: '...', rows: 4 }],
    checklist: ['I dropped one job altogether', 'The rule fits into one sentence', 'There\'s a name and a switch'],
    model: `<p><b>Three:</b> remind everybody to water the plants; copy the meter reading into a table; forward the weekly newsletter to my parents.</p>
<p><b>Dropped:</b> the newsletter. I asked. They never read it.</p>
<p><b>Suitable:</b> watering. <b>Rule:</b> "When it's Tuesday or Friday, 18:00, then a message to whoever's turn it is. When it's rained more than 5 mm, then none."</p>
<p><b>Responsible:</b> me. I'll notice when it goes wrong because of the basil. It always complains first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
