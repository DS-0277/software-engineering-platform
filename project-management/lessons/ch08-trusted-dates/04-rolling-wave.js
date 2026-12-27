window.LESSONS.push({
  id: 'rolling-wave',
  title: 'Planning in waves',
  summary: 'Detail for soon, outlines for later.',
  sections: [
    {
      heading: 'A headlight instead of a satellite',
      html: `
<p>It is January. How exactly can you plan what the painter will do on 16 April? Not at all. You can write it down, but it won't be true.</p>
<p>When you drive at night, the headlights reach a hundred metres. That's enough to arrive, because the light moves with you. Planning works the same way: <b>the next weeks in detail, the rest in outline</b>, and every few weeks you light up the next stretch. This is called <b>rolling wave planning</b>.</p>
`
    },
    {
      heading: 'Three distances',
      html: `
<div class="tbl"><table><tr><th>Distance</th><th>How fine</th><th>Example</th></tr><tr><td><b>The next 2 to 4 weeks</b></td><td>Tasks of 1 to 5 days, with a name</td><td>"Lay cables in the kitchen, Lee, 3 days"</td></tr><tr><td><b>The next 3 months</b></td><td>Work packages with a range</td><td>"Inside work, 3 to 5 weeks"</td></tr><tr><td><b>After that</b></td><td>Milestones</td><td>"Kitchen accepted: end of April"</td></tr></table></div>
<p>What's far away isn't left out. It stands there as <b>one block with a range</b>. That's the difference from "We'll see". The end date and the budget contain it from the beginning.</p>
`
    },
    {
      heading: 'The rhythm',
      html: `
<p>Put a fixed date in your calendar, every two to four weeks: <b>"Light up the next stretch."</b> Three questions:</p>
<ol><li>What have we learned since last time?</li><li>Which block comes into the light now? Who breaks it down? (Those who do it.)</li><li>Are the outer blocks still right, in time and money?</li></ol>
<p>Long lead times are the exception. An oven that takes ten weeks to deliver has to be ordered even though the kitchen is still "far away". Look through the outer blocks for things like that every time.</p>
`,
      tip: 'Give the far blocks round numbers. "About 4 weeks" is honest. "19 days" looks as if you knew something.'
    }
  ],
  exercises: [
    {
      id: 'rolling-wave-1',
      title: 'How fine today?',
      instructions: `<p>It is 1 March.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In detail', 'As a block with a range', 'Only a milestone'],
      items: [
      { text: 'What Tom\'s team does this week', bucket: 'In detail', why: '' },
      { text: 'Who receives the windows on 9 March', bucket: 'In detail', why: '' },
      { text: 'Painting in April', bucket: 'As a block with a range', why: '' },
      { text: 'Setting up the kitchen', bucket: 'As a block with a range', why: '' },
      { text: 'First profit in a month', bucket: 'Only a milestone', why: '' },
      { text: 'The summer menu is there', bucket: 'Only a milestone', why: '' }
    ]
    },
    {
      id: 'rolling-wave-2',
      title: 'The perfect plan',
      instructions: `<p>In January the consultant delivers a plan with 640 tasks up to June, each with a name and a time. "Now you only have to follow it." What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'I throw it away.', why: 'That would be a pity. There\'s thinking in it.' },
      { text: 'I have it updated every day.', why: 'Then you need somebody just for that.' },
      { text: 'Wonderful, finally clarity.', why: 'Up to the first rainy week.' },
      { text: 'I use the first four weeks, turn the rest back into blocks, and thank them for the list, because we\'ll need it when we break the blocks down.', why: 'The knowledge in it is valuable. The exactness is not.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is rolling wave planning?', options: ['Making a new plan every day', 'Planning what is near in detail and what is far in outline, and adding detail step by step', 'Leaving out everything that is far away', 'Planning only the end'], answer: 1, explain: 'The outer blocks are in the plan, with a range.' },
    { q: 'Why don\'t you plan everything in detail in January?', options: ['It would be too expensive', 'Nobody would read it', 'You don\'t know enough yet, and it would be wrong after the first change', 'It isn\'t allowed'], answer: 2, explain: 'Too much detail pretends to know something.' },
    { q: 'What must you look for in the far blocks although they are still rough?', options: ['The names of the workers', 'Things with a long delivery or waiting time', 'The exact number of hours', 'The colour of the bars'], answer: 1, explain: 'An oven with ten weeks of delivery doesn\'t wait for your next wave.' }
  ],
  project:
  {
    id: 'rolling-wave-p',
    title: 'Your three distances',
    instructions: `<p>Plan something that takes at least four months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The next two weeks: tasks with a name and days', placeholder: '...', rows: 4 }, { label: '2. After that: two to four blocks with a range', placeholder: '...', rows: 4 }, { label: '3. Later: milestones', placeholder: '...', rows: 4 }, { label: '4. What from the later blocks has to be ordered or asked for *now*?', placeholder: '...', rows: 4 }, { label: '5. When do you light up the next stretch?', placeholder: '...', rows: 4 }],
    checklist: ['The next two weeks are so concrete that I can begin tomorrow', 'Nothing is missing, even if it\'s rough', 'I looked for long lead times', 'The next planning date is in the calendar'],
    model: `<p><b>Goal:</b> a half marathon in September. It's April.</p>
<p><b>Two weeks:</b> Mon, Wed, Sat 4 km each. Buy shoes by Friday (me). Ask Sam whether they'll join in.</p>
<p><b>Blocks:</b> May and June: up to 10 km, 6 to 9 weeks. July: holidays, keep it up, 3 to 5 weeks. August: long runs, 4 weeks.</p>
<p><b>Milestones:</b> 10 km without stopping by the end of June. 18 km by the end of August.</p>
<p><b>Now:</b> The registration closes in May! And an appointment with the doctor takes five weeks.</p>
<p><b>Next stretch:</b> 20 April, in the calendar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
