window.LESSONS.push({
  id: 'capstone-your-project',
  title: 'Your own project',
  summary: 'A complete plan for something real in your life.',
  sections: [
    {
      heading: 'Now it\'s yours',
      html: `
<p>No more Fern & Field. Take something that you really want to do in the next two to six months. A good size: <b>more than ten evenings, fewer than a hundred, at least one other person involved, and a result that you can show somebody.</b></p>
<p>Ideas: a birthday for 40 people, a small app, a room, a trip with friends, a course that you give, a garden, a club event, a move, a book that you put together.</p>
<p>Choose something you really want. Not something you ought to.</p>
`
    },
    {
      heading: 'How to go about it',
      html: `
<ol><li><b>Today:</b> the project on one page (below). 40 minutes.</li><li><b>Within three days:</b> show it to somebody who's affected by it. Ask: "What doesn't fit?"</li><li><b>Within a week:</b> tasks, links, and one thing on a board that's finished.</li><li><b>Every week:</b> ten minutes. What's finished, what's stuck, what's changed?</li><li><b>At the end:</b> celebrate, thank people, learn something. And after three months: did it help?</li></ol>
<p>You can come back to all the tools in the <i>Project room</i> in the side list: planner, board and spreadsheet, with your own data.</p>
`,
      tip: 'Tell somebody today what the first step is, and on which day. Not the whole plan, only that. It\'s the cheapest way of making sure that it happens.'
    }
  ],
  exercises: [
    {
      id: 'capstone-your-project-1',
      title: 'The first month',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The project on one page', 'Show it to somebody who\'s affected by it', 'Work through the first step, within an hour', 'Put the tasks on a board, and finish one of them', 'Look at it for ten minutes every week', 'After four weeks: does the plan still fit, or do I change it?']
    },
    {
      id: 'capstone-your-project-2',
      title: 'It\'s getting stuck',
      instructions: `<p>In week 3, you haven't done anything. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Add another app.', why: 'That\'d be the fourth.' },
      { text: 'Make a better plan.', why: 'You\'ve got a plan.' },
      { text: 'Make the next step so small that it takes ten minutes, and do it now.', why: 'And then ask yourself: do I still want it? If not, stop with a clear conscience (Lesson 25.5).' },
      { text: 'Wait for motivation.', why: 'It mostly comes after you\'ve begun, not before.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How large should your first project of your own be?', options: ['As large as possible', 'So that there\'s a result in a few months, with at least one other person', 'One evening', 'That makes no difference'], answer: 1, explain: 'Large enough for a plan, small enough to be finished.' },
    { q: 'When do you look at your plan again?', options: ['At the end', 'Every week for ten minutes', 'When something goes wrong', 'Never'], answer: 1, explain: 'What\'s finished, what\'s stuck, what\'s changed?' },
    { q: 'When\'s the project really over?', options: ['When the result\'s there', 'After you\'ve thanked people, learned something, and later looked at whether it helped', 'When the money\'s gone', 'When the next one begins'], answer: 1, explain: 'You know that by now.' }
  ],
  project:
  {
    id: 'capstone-your-project-p',
    title: 'The look back',
    instructions: `<p>Come back here when your project's finished, or after four weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did I want, what came of it?', placeholder: '...', rows: 4 }, { label: '2. What took longer than I thought? How much longer?', placeholder: '...', rows: 4 }, { label: '3. Which one thing from this course helped the most?', placeholder: '...', rows: 4 }, { label: '4. What will I do differently in the next project?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve finished something that you can show', 'I\'ve thanked somebody', 'There\'s one change that I\'ve already made'],
    model: `<p><b>Wanted:</b> 60 people, 15 names. <b>Came:</b> 47 people, 22 names, and one of them can repair accordions.</p>
<p><b>Longer:</b> the permit. Six weeks instead of four. It worked out because we'd asked on 3 April and not in May.</p>
<p><b>Helped most:</b> "What does not belong to it?" Without that, we'd have had a stage by the end.</p>
<p><b>Differently:</b> ask for helpers for tidying up <i>beforehand</i>. At 23:00, there were three of us. It's on the list for next year. And there will be a next year: Mrs Dahl has already put it in her calendar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
