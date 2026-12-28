window.LESSONS.push({
  id: 'ticket-to-change',
  title: 'From ticket to change',
  summary: 'Reading, planning and splitting the work.',
  sections: [
    {
      heading: 'The first 20 minutes',
      html: `
<p>You take a ticket. Your fingers want to type. Wait. The best 20 minutes of a ticket are the ones <b>before</b> the first line:</p>
<ol><li><b>Read</b> it twice. Who needs this? How will we notice that it works?</li><li><b>Ask</b> what isn't clear. Now, not on Thursday.</li><li><b>Look</b> where in the code it happens today. Follow one click all the way through.</li><li><b>Plan</b> in four to six short lines: what changes where? What could break?</li><li><b>Cut</b> if it takes longer than two days.</li></ol>
<p>Then show the plan to somebody. Two minutes, standing up. It's astonishing how often the answer is: "Oh, we've got that already in <code>rules</code>."</p>
`
    },
    {
      heading: 'One thing at a time',
      html: `
<p>Three tickets at the same time are three things that aren't finished. Take <b>one</b>, bring it all the way to "done", then the next. If you're waiting for a review, help with somebody else's review first.</p>
`,
      tip: 'Write your plan into the ticket. If you\'re ill tomorrow, somebody else can carry on. And in a year, you\'ll know why it\'s like that.'
    }
  ],
  exercises: [
    {
      id: 'ticket-to-change-1',
      title: 'Before or after the first line of code?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Before', 'After'],
      items: [
      { text: '"What happens if the new time is taken in the meantime?"', bucket: 'Before', why: 'That changes the plan.' },
      { text: 'Is moveVisit or rescheduleVisit the better name?', bucket: 'After', why: 'Can be changed in a second.' },
      { text: '"Do we get money back if the new day is cheaper?"', bucket: 'Before', why: 'Only Rosa knows that.' },
      { text: 'Where\'s the rule about 24 hours today?', bucket: 'Before', why: 'Perhaps it\'s there already.' },
      { text: 'Is this loop fast enough?', bucket: 'After', why: 'Measure it when it\'s there.' }
    ]
    },
    {
      id: 'ticket-to-change-2',
      title: 'The ticket is wrong',
      instructions: `<p>While building, you notice: what the ticket says makes no sense. A moved visit would lose its photo. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Build what I think is right, without saying anything', why: 'Then nobody but you knows about it.' },
      { text: 'Go to Noor with an example and a suggestion, note the answer in the ticket, then build', why: 'Three minutes, and it\'s right.' },
      { text: 'Put the ticket back', why: 'The question remains.' },
      { text: 'Build it as it\'s written. That\'s my task', why: 'And everybody will be astonished later.' }
    ],
      answer: 1,
      explain: 'Developers are the first people who really think a requirement through to the end. That\'s worth a lot, if they say it.'
    }
  ],
  quiz: [
    { q: 'What comes before the first line of code?', options: ['Choosing a colour', 'Reading, asking, looking, a short plan', 'A long document'], answer: 1, explain: 'Twenty minutes that save days.' },
    { q: 'You\'re waiting for a review. What\'s best?', options: ['Begin three new tickets', 'Wait', 'Do somebody else\'s review'], answer: 2, explain: 'Finishing things comes before beginning things.' },
    { q: 'You find a mistake in the ticket. What now?', options: ['Ask with an example, and note the answer in the ticket', 'Build it anyway', 'Repair it silently'], answer: 0, explain: 'Then everybody knows it, in a year as well.' }
  ],
  project:
  {
    id: 'ticket-to-change-p',
    title: 'Plan before the first line',
    instructions: `<p>Take a ticket, or make one up: "The tool library sends a reminder when somebody returns a tool too late."</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who needs it, and how do we notice that it works?', placeholder: '...', rows: 4 }, { label: '2. Your questions', placeholder: '...', rows: 4 }, { label: '3. The plan in four to six lines', placeholder: '...', rows: 4 }, { label: '4. What could break?', placeholder: '...', rows: 4 }, { label: '5. The pieces, with points', placeholder: '...', rows: 4 }],
    checklist: ['Somebody has read the plan', 'No piece takes longer than two days', 'The first piece is invisible or tiny'],
    model: `<p><b>Needs it:</b> Ana, who telephones at present. It works if on day 1 after the end one email goes out, and not 30.</p>
<p><b>Questions:</b> what if somebody has no email? How often do we remind them?</p>
<p><b>Plan:</b> 1. rule "is overdue". 2. list of overdue loans. 3. text of the email. 4. job every morning at 9. 5. mark as reminded.</p>
<p><b>Could break:</b> old loans from 2024 would all be reminded on the first morning!</p>
<p><b>Pieces:</b> 1, 2, 2, 1, 1.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
