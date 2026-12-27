window.LESSONS.push({
  id: 'logs',
  title: 'Issues, actions and decisions',
  summary: 'Simple logs that people use.',
  sections: [
    {
      heading: 'Four lists, often called RAID',
      html: `
<div class="tbl"><table><tr><th>List</th><th>Question</th><th>Example</th></tr><tr><td><b>Risks</b></td><td>What could happen?</td><td>Tiles could come late</td></tr><tr><td><b>Issues</b></td><td>What <i>has</i> happened?</td><td>The tiles are broken</td></tr><tr><td><b>Actions</b></td><td>Who does what by when?</td><td>Tom calls the supplier, 12 April</td></tr><tr><td><b>Decisions</b></td><td>What was decided, by whom, why?</td><td>Oak instead of pine: Rosa, 3 February, because of the moisture</td></tr></table></div>
<p>A <b>risk</b> that occurs becomes an <b>issue</b>. The A in RAID stands for <i>assumptions</i> or <i>actions</i>, and the D for <i>dependencies</i> or <i>decisions</i>, depending on the company. What it's called doesn't matter. That it's looked at does.</p>
`
    },
    {
      heading: 'What makes an entry good',
      html: `
<ul><li><b>One name.</b> Not "team", not "Tom/Lee".</li><li><b>One date.</b> Not "asap".</li><li><b>One sentence</b> that you'll still understand in three weeks.</li><li><b>It's closed</b> when it's finished, and not when somebody has "dealt with it".</li></ul>
<p>Three lists with 15 entries that are looked at every Friday beat one with 240 that nobody opens.</p>
`
    },
    {
      heading: 'The decision log',
      html: `
<p>The most underrated of the four. In September, somebody will ask: "Why on earth did we take oak?" With the log, it takes ten seconds. Without it, you hold the same discussion again. Write down: <i>what, who, when, why, and what we decided against.</i></p>
`,
      tip: 'If an entry is moved to a new date for the third time, don\'t move it. Ask: "Are we really going to do this?" Often the honest answer is no. Then close it.'
    }
  ],
  exercises: [
    {
      id: 'logs-1',
      title: 'Which list?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Risk', 'Issue', 'Decision'],
      items: [
      { text: 'It could rain on the day of the opening', bucket: 'Risk', why: '' },
      { text: 'Lee might be needed on another site in April', bucket: 'Risk', why: '' },
      { text: 'The oven\'s been delivered in the wrong size', bucket: 'Issue', why: '' },
      { text: 'The inspector has cancelled', bucket: 'Issue', why: '' },
      { text: 'We open without the terrace', bucket: 'Decision', why: '' },
      { text: 'Oak instead of pine', bucket: 'Decision', why: '' }
    ]
    },
    {
      id: 'logs-2',
      title: '"We\'d already talked about that"',
      instructions: `<p>For the third time, the team is discussing whether the counter goes on the left or the right. What helps?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Say what you think you remember.', why: 'Three people remember three things.' },
      { text: 'A meeting about it.', why: 'This is one.' },
      { text: 'Vote, quickly.', why: 'For the fourth time in May.' },
      { text: 'Look in the decision log: "Left, 11 February, Rosa, because of the water pipe. Has anything changed?"', why: 'If not, carry on. If so, a new entry.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What\'s the difference between a risk and an issue?', options: ['There is none', 'A risk could happen, an issue has happened', 'Risks are larger', 'Issues are written down by the sponsor'], answer: 1, explain: 'And then a risk becomes an issue.' },
    { q: 'What does every action need?', options: ['A priority from 1 to 5', 'One name and one date', 'A signature', 'At least two people responsible'], answer: 1, explain: '"Team" and "asap" are nobody and never.' },
    { q: 'What\'s a decision log good for?', options: ['For blaming somebody later', 'So that you don\'t hold the same discussion again, and know why it was decided', 'For the auditors', 'It replaces the plan'], answer: 1, explain: 'The "why" is the most valuable part.' }
  ],
  project:
  {
    id: 'logs-p',
    title: 'Your log',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five open things in your life: what, who, by when?', placeholder: '...', rows: 4 }, { label: '2. Which of them have you moved more than twice? What will become of them?', placeholder: '...', rows: 4 }, { label: '3. Three decisions from the last months: what, why, what did you decide against?', placeholder: '...', rows: 4 }, { label: '4. When do you look at it every week?', placeholder: '...', rows: 4 }],
    checklist: ['Every entry has one name and one date', 'At least one is closed because we won\'t do it', 'The decisions contain a "because"'],
    model: `<p><b>Open:</b> bicycle light (me, Saturday), dentist (me, call on Monday), rent for the garage (Lee, 30th), photo for the pass (Noor, 5 May), window (landlord, asked on 2 April).</p>
<p><b>Moved three times:</b> learning the ukulele. Closed. I've given it to my niece.</p>
<p><b>Decision:</b> No car. Because of 11 trips a year, a hired one is cheaper. Against: a used one for $6,000, because of the repairs. 14 January.</p>
<p><b>When:</b> Sundays, with the second coffee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
