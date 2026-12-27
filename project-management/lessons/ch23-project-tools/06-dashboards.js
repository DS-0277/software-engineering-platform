window.LESSONS.push({
  id: 'dashboards',
  title: 'Project dashboards',
  summary: 'A few measures that lead to action.',
  sections: [
    {
      heading: 'Who looks, and what do they do then?',
      html: `
<p>A <b>dashboard</b> in a car shows five things. If it showed 40, you'd drive into the ditch while reading. For every number on it, ask: <b>"What do I do differently if it's red?"</b> If you can't think of anything, it goes.</p>
<p>A project usually needs five or six:</p>
<ol><li><b>When will we be finished?</b> Forecast against what was agreed, with the trend.</li><li><b>What'll it cost?</b> Forecast against the budget.</li><li><b>What's finished?</b> Accepted work, not hours.</li><li><b>What's stuck?</b> The oldest open item, the most important obstacle.</li><li><b>The largest risks,</b> three at most.</li><li><b>Does it do any good?</b> The one number for which you're doing the whole thing.</li></ol>
`
    },
    {
      heading: 'Make it readable',
      html: `
<ul><li><b>One look, one answer.</b> The most important thing is at the top left, and large.</li><li><b>Always with a comparison.</b> "$58,200" says nothing. "$58,200 of $90,000, forecast $88,900" does.</li><li><b>Red only for "do something".</b> If everything's red, nothing is.</li><li><b>Date on it.</b> A dashboard from March that looks like today is dangerous.</li><li><b>It updates itself,</b> or it'll be dead after three weeks.</li></ul>
<p>How to build charts and dashboards well is the subject of the <i>Data Analytics</i> course.</p>
`,
      tip: 'Test: show it to somebody for five seconds, then cover it up. "What was the most important thing?" If they say "colourful", begin again.'
    }
  ],
  exercises: [
    {
      id: 'dashboards-1',
      title: '"Put in everything that we have"',
      instructions: `<p>Tess would like all 28 numbers, "then everybody's got what they need". What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All of them, small.', why: 'Then everybody has everything, and nobody sees anything.' },
      { text: 'Three pages: five numbers for Rosa, eight for the team, and the rest in a table that can be searched.', why: 'Different people, different questions.' },
      { text: 'Only five, the rest will be deleted.', why: 'Tess needs the others for her work.' },
      { text: 'Tess should build it herself.', why: 'She will.' }
    ],
      answer: 1
    },
    {
      id: 'dashboards-2',
      title: 'Which question does it answer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['When will we be finished?', 'What\'s stuck?', 'Does it do any good?', 'Nobody\'s question'],
      items: [
      { text: 'Forecast 18 May, agreed 14 May', bucket: 'When will we be finished?', why: '' },
      { text: '"Permit for the sign", open for 23 days', bucket: 'What\'s stuck?', why: '' },
      { text: 'Three cards in "Test" for more than a week', bucket: 'What\'s stuck?', why: '' },
      { text: 'Orders through the app, per week', bucket: 'Does it do any good?', why: '' },
      { text: 'Number of comments in the tool', bucket: 'Nobody\'s question', why: '' },
      { text: 'Files uploaded this month', bucket: 'Nobody\'s question', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does every number on a dashboard have to be able to do?', options: ['Look nice', 'Lead to an action when it\'s bad', 'Have two decimal places', 'Update every second'], answer: 1, explain: 'Otherwise it\'s decoration.' },
    { q: '"$58,200 spent". What\'s missing?', options: ['The cents', 'A comparison: budget, forecast, what\'s been finished for it', 'The currency', 'A pie chart'], answer: 1, explain: 'A number without a comparison says nothing.' },
    { q: 'Why not simply show everything?', options: ['It\'s too expensive', 'The important things drown in it', 'The computer\'s too slow', 'It\'s forbidden'], answer: 1, explain: 'Different people get different pages.' }
  ],
  project:
  {
    id: 'dashboards-p',
    title: 'Your dashboard on one page',
    instructions: `<p>For something you're responsible for:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who looks at it, and when?', placeholder: '...', rows: 4 }, { label: '2. At most six numbers, each with a comparison', placeholder: '...', rows: 4 }, { label: '3. For each: what do you do when it\'s bad?', placeholder: '...', rows: 4 }, { label: '4. What did you leave out, although you\'d have liked it?', placeholder: '...', rows: 4 }],
    checklist: ['Every number leads to an action', 'Every number has a comparison', 'It could update itself'],
    model: `<p><b>Household, on the fridge, Sunday evenings.</b></p>
<p>(1) Money left this month: $210 of $900 (bad: cook instead of ordering in). (2) Evenings together: 3 of at least 3. (3) Oldest thing on the list: tax documents, 41 days (bad: Thursday, 20:00, and no excuses). (4) What's the most important thing next week? Noor's exam.</p>
<p><b>Left out:</b> electricity consumption, steps, number of loads of washing. Interesting, but nobody does anything about it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
