window.LESSONS.push({
  id: 'plans-in-spreadsheets',
  title: 'Plans in a spreadsheet',
  summary: 'When it\'s enough, and a small Gantt chart.',
  sections: [
    {
      heading: 'The world\'s most widely used project tool',
      html: `
<p>It isn't Jira. It's a spreadsheet. Everybody has one, everybody can open it, and nobody has to be trained. For small projects, that's completely enough:</p>
<ul><li><b>Up to about 20 tasks,</b> few links</li><li><b>One person</b> looks after it</li><li>A <b>list of actions, risks, a budget, a simple calculation</b></li></ul>
<p>It's no longer enough when several people write in it at the same time, when there's a file called <code>Plan_final_v7_new(2).xlsx</code>, when tasks depend on one another, or when somebody should be reminded.</p>
`
    },
    {
      heading: 'The trick for the bars',
      html: `
<p>A Gantt chart in a spreadsheet consists of a question in every cell: <b>"Is this day between start and end?"</b> If yes, a block, if no, nothing.</p>
<p>> <code>=IF(AND(E$1&gt;=$B2, E$1&lt;$B2+$C2), "■", "")</code></p>
<p>The dollar signs hold on to the right part: row 1 for the days, columns B and C for start and duration. Then you fill the whole area with a single formula.</p>
`
    },
    {
      heading: 'Three rules that keep it alive',
      html: `
<ol><li><b>One file, one place, one person</b> who looks after it. Send links, not copies.</li><li><b>Input and calculation separate:</b> colour what may be typed in.</li><li><b>Date formats are treacherous.</b> 04/05 is April or May, depending on the country. Use <code>2027-05-04</code> or write out the month.</li></ol>
`,
      tip: 'With <i>conditional formatting</i> you can colour the cells instead of writing "■" in them. The rule uses the same formula, without IF: <code>=AND(E$1&gt;=$B2, E$1&lt;=$D2)</code>.'
    }
  ],
  exercises: [
    {
      id: 'plans-in-spreadsheets-1',
      title: 'Is a spreadsheet enough?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Enough', 'Not enough'],
      items: [
      { text: 'Twelve tasks for the shop\'s birthday party', bucket: 'Enough', why: '' },
      { text: 'A budget with 30 lines', bucket: 'Enough', why: '' },
      { text: 'A risk list that you go through on Fridays', bucket: 'Enough', why: '' },
      { text: '80 tasks, most of them linked, two building sites', bucket: 'Not enough', why: '' },
      { text: 'Nine people who all tick things off at the same time', bucket: 'Not enough', why: '' },
      { text: 'Reminders by e-mail when something\'s due', bucket: 'Not enough', why: '' }
    ]
    },
    {
      id: 'plans-in-spreadsheets-2',
      title: 'Plan_final_v7',
      instructions: `<p>You get four versions of the plan by e-mail, all of them "final". What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make version 8.', why: 'Now there are five.' },
      { text: 'Buy a tool.', why: 'Then there\'ll be four versions of the export.' },
      { text: 'Take the one with the newest date.', why: 'Perhaps. But what\'s in the others?' },
      { text: 'Compare them once, put one in a shared place, delete the rest, and from now on only send the link.', why: 'Costs an hour, saves a hundred.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'When is a spreadsheet enough as a plan?', options: ['Never', 'With few tasks, few links and one person who looks after it', 'Always', 'Only for costs'], answer: 1, explain: 'And often that\'s the case.' },
    { q: 'What do the dollar signs do in <code>E$1</code> and <code>$B2</code>?', options: ['They turn the numbers into money', 'They hold on to the row or column when the formula\'s copied', 'They protect the cell', 'Nothing'], answer: 1, explain: 'That\'s how one formula is enough for all the cells.' },
    { q: 'What\'s the greatest danger with plans in spreadsheets?', options: ['They\'re too colourful', 'Several copies that differ from one another', 'They calculate wrongly', 'They cost too much'], answer: 1, explain: 'One file, one place, one person.' }
  ],
  project:
  {
    id: 'plans-in-spreadsheets-p',
    title: 'Your small Gantt',
    instructions: `<p>Build a plan of 6 to 10 tasks for something real in a spreadsheet.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Tasks, days, the first start', placeholder: '...', rows: 4 }, { label: '2. Your formula for the start and the one for the bars', placeholder: '...', rows: 4 }, { label: '3. Change one duration: does everything move along?', placeholder: '...', rows: 4 }, { label: '4. When will this table no longer be enough?', placeholder: '...', rows: 4 }],
    checklist: ['Only durations and the first start are typed in', 'One formula fills all the bars', 'I know where the limit is'],
    model: `<p><b>Birthday cake for 40.</b> Shopping 1, sponge 1, filling 1, resting 1 (overnight), icing 1, transport 1.</p>
<p><b>Start:</b> <code>=D2+1</code>. <b>Bars:</b> <code>=IF(AND(E$1&gt;=$B2,E$1&lt;=$D2),"■","")</code></p>
<p><b>Resting changed to 2 days:</b> everything moves along, and the transport is on Sunday. The party's on Saturday! So shopping on Monday.</p>
<p><b>No longer enough:</b> if my sister bakes the second cake at the same time and we've only got one oven.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
