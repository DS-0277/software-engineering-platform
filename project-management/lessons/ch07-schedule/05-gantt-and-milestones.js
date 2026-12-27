window.LESSONS.push({
  id: 'gantt-and-milestones',
  title: 'Gantt charts and milestones',
  summary: 'Reading and drawing the most famous picture of project management.',
  sections: [
    {
      heading: 'Bars on a calendar',
      html: `
<p>A <b>Gantt chart</b> shows every task as a bar on a calendar: where it begins, how long it takes, what follows it. It's named after Henry Gantt, who made such charts popular more than a hundred years ago. Everybody understands it in ten seconds, and that is its strength.</p>
<p>This is how you read one:</p>
<ul><li><b>Long bar:</b> much time. Not necessarily much work.</li><li><b>Bars above each other:</b> happen at the same time.</li><li><b>Arrows:</b> what waits for what.</li><li><b>A diamond:</b> a <b>milestone</b>, a moment with zero days. "Roof is tight." "Permission is here."</li><li><b>A vertical line:</b> today. Everything left of it should be done.</li></ul>
`
    },
    {
      heading: 'Milestones',
      html: `
<p>Milestones are the signposts in the plan. Rosa doesn't want to know when the third wall gets its second coat. Rosa wants to know: <b>Is the building dry? Has it been accepted? Can we open?</b> Five to eight milestones are enough for a project of half a year.</p>
<p>A good milestone can be answered with yes or no, and it says something about the <b>result</b>. "Half of the work is done" isn't one. "All windows are in, and it doesn't rain in" is.</p>
`
    },
    {
      heading: 'When it doesn\'t help',
      html: `
<p>A Gantt chart with 400 bars is wallpaper. Nobody reads it, and nobody keeps it up to date. Make <b>two</b>: a picture with ten bars and the milestones for everybody, and a detailed plan of the next three weeks for the team.</p>
<p>And a beautiful Gantt chart says nothing about whether the plan is true. The colour of the bars doesn't make the paint dry faster.</p>
`,
      tip: 'Print the picture with the milestones and hang it up where everybody walks past. Strike through what has been reached with a thick pen. People love it.'
    }
  ],
  exercises: [
    {
      id: 'gantt-and-milestones-1',
      title: 'Milestone or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Milestone', 'Not one'],
      items: [
      { text: 'Permission from the town is here', bucket: 'Milestone', why: '' },
      { text: 'The first 50 orders have been collected', bucket: 'Milestone', why: '' },
      { text: 'Contract with the kitchen builder signed', bucket: 'Milestone', why: '' },
      { text: 'Painting the walls', bucket: 'Not one', why: 'This takes days. It\'s a task.' },
      { text: '50% of the project is done', bucket: 'Not one', why: '50% of what? Nobody can check it.' },
      { text: 'Every Friday: team meeting', bucket: 'Not one', why: 'It comes round again and says nothing about the result.' }
    ]
    },
    {
      id: 'gantt-and-milestones-2',
      title: 'Who gets which plan?',
      instructions: `<p>You have a plan with 84 tasks. Rosa wants "a quick look at the plan". What do you show her?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only the end date.', why: 'Too little. She can\'t see where it could get tight.' },
      { text: 'The network diagram.', why: 'That\'s a tool for you.' },
      { text: 'All 84 tasks, for transparency.', why: 'She scrolls for a minute and then asks: "So, are we on time?"' },
      { text: 'One page: seven milestones, with the planned date, today\'s expectation, and one sentence about the largest risk.', why: 'That answers the question she has. The 84 are there if she wants to look deeper.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is a milestone?', options: ['A long task', 'A meeting', 'A moment with zero duration in which something important has been reached', 'The end of a week'], answer: 2, explain: 'It can be answered with yes or no.' },
    { q: 'What does a long bar in a Gantt chart mean?', options: ['Much work', 'An important task', 'A long time on the calendar', 'High cost'], answer: 2, explain: 'Drying is a long bar without any work.' },
    { q: 'A plan has 400 bars. What do you do with it?', options: ['Print it in colour', 'Make a one-page picture for everybody, and a detailed one for the next weeks', 'Delete the small tasks', 'Give everybody their own copy'], answer: 1, explain: 'A plan that nobody reads doesn\'t exist.' }
  ],
  project:
  {
    id: 'gantt-and-milestones-p',
    title: 'A page for Rosa',
    instructions: `<p>Make a page for Rosa from the café plan above.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five to seven milestones with dates (from the planner)', placeholder: '...', rows: 4 }, { label: '2. For each: how would Rosa recognise that it has been reached?', placeholder: '...', rows: 4 }, { label: '3. The largest risk to the dates, in one sentence', placeholder: '...', rows: 4 }, { label: '4. What do you leave out?', placeholder: '...', rows: 4 }],
    checklist: ['Each milestone can be answered with yes or no', 'The names say something to somebody who doesn\'t know the building trade', 'It fits on one page', 'There is a date for "today\'s expectation", not only for the plan'],
    model: `<p><b>19 March: The roof is on.</b> You can stand inside when it rains. <b>24 March: Roof and windows are tight.</b> From now on, the weather doesn't matter. <b>8 April: Floor and paint finished.</b> You can see what it will look like. <b>15 April: Kitchen accepted.</b> The paper of the town is there. <b>21 April: The team is ready.</b> Five people have run a practice day. <b>14 May: Opening.</b> Until then, three weeks of reserve.</p>
<p><b>Largest risk:</b> the oven. If it isn't there by 9 April, the reserve melts by one day each day.</p>
<p><b>Left out:</b> all the tasks of the building trades. Tom has them on his board.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
