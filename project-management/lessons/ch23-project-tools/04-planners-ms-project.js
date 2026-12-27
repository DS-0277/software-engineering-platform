window.LESSONS.push({
  id: 'planners-ms-project',
  title: 'Planners in the style of Microsoft Project',
  summary: 'Links, baselines and resources.',
  sections: [
    {
      heading: 'Another world',
      html: `
<p>A planner thinks in <b>dates that depend on one another</b>. You don't enter "from 5 to 9 April", but "4 days, after the floor". It calculates the rest itself. That's the most important point, and the most common mistake: whoever types in dates by hand has bought an expensive drawing program.</p>
<p>The words you'll come across in <b>Microsoft Project</b> and similar tools (you know the ideas from Chapter 7):</p>
<div class="tbl"><table><tr><th>Word there</th><th>Known here as</th></tr><tr><td>Predecessors <code>3FS+2d</code></td><td>link to task 3, finish to start, with 2 days in between</td></tr><tr><td>Duration, work, units</td><td>days, hours, share of a person</td></tr><tr><td>Resource Sheet, Leveling</td><td>people, levelling</td></tr><tr><td>Set Baseline</td><td>baseline</td></tr><tr><td>Total Slack</td><td>total float</td></tr><tr><td>Constraint "Start No Earlier Than"</td><td>earliest start</td></tr><tr><td>Summary task, WBS</td><td>group, work breakdown</td></tr></table></div>
<p>Microsoft has been moving its tools for some time: the <i>Planner</i> family contains simple boards as well as the larger plans, and the classic Project for the desktop continues beside it. Find out which version your company has.</p>
`
    },
    {
      heading: 'How to begin',
      html: `
<ol><li>Calendar: working days, holidays.</li><li>Tasks from the work breakdown, with durations. <b>No dates.</b></li><li>Links. Every task has a predecessor and a successor, apart from the first and the last.</li><li>People. Look at who's overbooked, and level.</li><li><b>Baseline.</b> Now the plan's agreed.</li><li>Every week: enter what's really happened, look at the end.</li></ol>
`,
      tip: 'If a plan has more than 150 lines, nobody reads it. Plan the next six weeks in detail and the rest in blocks (Lesson 8.4).'
    }
  ],
  exercises: [
    {
      id: 'planners-ms-project-1',
      title: 'From list to plan',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Set up the calendar with holidays', 'Enter tasks with their durations, without dates', 'Put in links', 'Assign people and level', 'Save the baseline', 'Enter progress every week']
    },
    {
      id: 'planners-ms-project-2',
      title: 'Red bars everywhere',
      instructions: `<p>You open a colleague's plan: almost every task has a fixed date, "must start on". The critical path makes no sense. What happened?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Too many tasks.', why: 'That\'s a different problem.' },
      { text: 'The baseline\'s missing.', why: 'Perhaps, too. But that\'s not why the path is wrong.' },
      { text: 'The tool\'s broken.', why: 'It does exactly what it was told.' },
      { text: 'Somebody typed in or dragged dates. That turned them into constraints, and the links no longer count.', why: 'Remove the constraints and put in links.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What\'s the most common mistake in planners?', options: ['Too few colours', 'Typing in dates by hand instead of links and durations', 'Too many holidays', 'Saving a baseline'], answer: 1, explain: 'Then the tool can\'t calculate anything any more.' },
    { q: 'What does the predecessor <code>3FS+2d</code> mean?', options: ['Three days after task 2', 'Starts two days after task 3 has finished', 'Three tasks, two days', 'Task 3 lasts two days'], answer: 1, explain: 'Finish to start, plus two days of waiting.' },
    { q: 'When do you save the baseline?', options: ['At the end', 'Every Friday', 'When the plan\'s been agreed, before the work begins', 'Never'], answer: 2, explain: 'It\'s the photo from day 1.' }
  ],
  project:
  {
    id: 'planners-ms-project-p',
    title: 'A plan with real links',
    instructions: `<p>Take a project with 8 to 12 tasks, and enter it in a planner (the one in this course, or another).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks with durations', placeholder: '...', rows: 4 }, { label: '2. The links. Which task has no successor?', placeholder: '...', rows: 4 }, { label: '3. The critical path. Did it surprise you?', placeholder: '...', rows: 4 }, { label: '4. Double one duration: what happens?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t typed in a single date by hand', 'Every task except the last has a successor', 'I tried out what happens when something takes longer'],
    model: `<p><b>Moving house, 9 tasks.</b> Boxes 2, packing 6, painting the new flat 3, floor 2, van 1, furniture 1, electricity 1, cleaning the old flat 2, handing over the keys 0.</p>
<p><b>No successor:</b> "electricity". It just hung there. Now "furniture" waits for it. (Assembling a bed in the dark: never again.)</p>
<p><b>Critical:</b> painting, floor, van, furniture. I'd thought: packing!</p>
<p><b>Painting doubled:</b> the handover moves by three days, and so we'd pay a month's rent twice. So I'm asking Lee whether he can help.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
