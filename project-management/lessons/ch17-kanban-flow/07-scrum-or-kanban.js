window.LESSONS.push({
  id: 'scrum-or-kanban',
  title: 'Scrum, Kanban or both',
  summary: 'Choosing and combining.',
  sections: [
    {
      heading: 'The difference in one table',
      html: `
<div class="tbl"><table><tr><th></th><th>Scrum</th><th>Kanban</th></tr><tr><td>Rhythm</td><td>Equal sprints</td><td>Continuous flow, meetings when useful</td></tr><tr><td>Roles</td><td>Three</td><td>None prescribed</td></tr><tr><td>What limits the work?</td><td>What fits into the sprint</td><td>A number per column</td></tr><tr><td>Changes</td><td>At the next planning, if they'd endanger the goal</td><td>As soon as there's room</td></tr><tr><td>You measure</td><td>Goal reached, velocity</td><td>Cycle time, throughput</td></tr><tr><td>Change of the way of working</td><td>Large, on day 1</td><td>Small, step by step</td></tr></table></div>
`
    },
    {
      heading: 'What fits when?',
      html: `
<p><b>Scrum</b> helps if you're building something new together, need a goal and want regular feedback. The rhythm forces decisions.</p>
<p><b>Kanban</b> helps if work comes in as it likes: support, repairs, editing, purchasing. A sprint goal such as "answer everything that comes" makes no sense there.</p>
<p><b>Both:</b> many Scrum teams use a WIP limit and look at cycle times. It's often called <i>Scrumban</i>, and there's a short official Kanban Guide for Scrum Teams. It isn't a compromise, but a good idea.</p>
`
    },
    {
      heading: 'Neither is a religion',
      html: `
<p>Teams sometimes quarrel over the right method while nothing gets finished. Go back to the questions behind it: <i>Do we see the work? Do we finish things? Do we learn from it?</i> If the answer's yes three times, then it doesn't matter what it's called.</p>
`,
      tip: 'Switching costs something, too. Before you swap the method, try one thing from the other: a WIP limit in Scrum, or a review every two weeks in Kanban.'
    }
  ],
  exercises: [
    {
      id: 'scrum-or-kanban-1',
      title: 'What does it come from?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Scrum', 'Kanban'],
      items: [
      { text: 'Sprint Goal', bucket: 'Scrum', why: '' },
      { text: 'Product Owner', bucket: 'Scrum', why: '' },
      { text: 'Retrospective at the end of each fixed period', bucket: 'Scrum', why: '' },
      { text: 'WIP limit per column', bucket: 'Kanban', why: '' },
      { text: 'Classes of service', bucket: 'Kanban', why: '' },
      { text: 'Begin with what you do now', bucket: 'Kanban', why: '' }
    ]
    },
    {
      id: 'scrum-or-kanban-2',
      title: 'Half support, half new things',
      instructions: `<p>A team of five builds new functions and answers 10 to 15 questions from the shops every day. The sprint goals fail every time. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Forbid the questions.', why: 'The shops need the answers.' },
      { text: 'Each week, one person looks after the questions (Kanban, with a limit), the other four work on the sprint goal. And plan with four.', why: 'Two kinds of work, two rhythms, one team.' },
      { text: 'Larger sprints.', why: 'Then the goal fails after four weeks.' },
      { text: 'Set no more goals.', why: 'Then you\'ll only answer questions in future.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which team is Kanban probably better for?', options: ['A team that\'s developing a new app from scratch', 'A help desk whose requests can\'t be predicted', 'A team with a fixed opening date and one goal', 'Nobody, Scrum\'s always better'], answer: 1, explain: 'Continuous work, continuous flow.' },
    { q: 'May a Scrum team use a WIP limit?', options: ['No, that would be a mixture', 'Yes, many do, and it helps', 'Only with permission from the Scrum Master', 'Only in the last week'], answer: 1, explain: 'The Scrum Guide leaves room for this.' },
    { q: 'What\'s the main difference in the rhythm?', options: ['Kanban is quicker', 'Scrum works in sprints of equal length, Kanban in a continuous flow', 'Scrum has no meetings', 'Kanban has no goals'], answer: 1, explain: 'Beat against flow.' }
  ],
  project:
  {
    id: 'scrum-or-kanban-p',
    title: 'Your recommendation',
    instructions: `<p>Choose three groups you know, and recommend something to each.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What kind of work: planned together, or coming in as it likes?', placeholder: '...', rows: 4 }, { label: '2. Scrum, Kanban, both, neither?', placeholder: '...', rows: 4 }, { label: '3. The first step on Monday', placeholder: '...', rows: 4 }, { label: '4. How would you notice after six weeks that it was wrong?', placeholder: '...', rows: 4 }],
    checklist: ['Three different kinds of work', 'The first step is small', 'I\'d be able to notice that I was wrong'],
    model: `<p><b>Library desk:</b> comes in as it likes. <b>Kanban:</b> three columns on the whiteboard, at most four open requests per person. Wrong if requests lie there for longer than before.</p>
<p><b>School play:</b> a fixed date and lots of new ideas. <b>Sprints</b> of two weeks up to the premiere, with an open rehearsal at the end of each. Wrong if nothing can be shown at the second one.</p>
<p><b>My parents' garden:</b> <b>neither.</b> Two people, one list, coffee. Wrong if they start fighting about it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
