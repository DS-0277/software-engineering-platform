window.LESSONS.push({
  id: 'spec-to-tasks',
  title: 'From spec to tasks',
  summary: 'Order, dependencies, thin slices.',
  sections: [
    {
      heading: 'One page isn\'t one task',
      html: `
<p>A spec often describes more than fits in one go. So cut it into tasks, each with a check of its own. Lesson 5.2 was about size. Now it's about <b>order</b>:</p>
<ul><li>What does something else depend on? That comes first</li><li>Where's the biggest uncertainty? That comes early. If it doesn't work, you want to know today</li><li>What can be tried out by itself? That's a good cut</li><li>What's independent of the rest? That can be done side by side later (Chapter 18)</li></ul>
`
    },
    {
      heading: 'A list that the agent works through',
      html: `
<p>Write the tasks into a file, with boxes: <code>plan.md</code>. The agent takes the first one, builds it, checks it, ticks it off, commits. Then comes a natural point for you to look. And if the session ends, the next one knows where things stand.</p>
`,
      examples: [
        { caption: 'plan.md', noRun: true, lang: 'markdown', code: `- [x] 1. Table for orders, with a migration and a way back
- [x] 2. order(qty) with a stock check. Tests: 2 of 2, 3 of 2, 0
- [ ] 3. Page with a form. Check: order 2 rye loaves in the browser
- [ ] 4. Closing time. Tests: 114, 115` }
      ]
    }
  ],
  exercises: [
    {
      id: 'spec-to-tasks-1',
      title: 'In which order?',
      instructions: `<p>Seven steps for pre-ordering. What comes first?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Decide with Mara what happens to goods that nobody picks up', 'A table for orders, with a migration', 'The function that saves an order and counts the stock', 'The page with the form', 'Refuse orders after closing time, with a test for 114 and 115', 'The list for the stallholders', 'Nice texts, and an icon for the button']
    },
    {
      id: 'spec-to-tasks-2',
      title: 'A plan with limits',
      instructions: `<p>The tasks are on the board. Put them in a sensible order, and make sure that the agent works on only <b>one</b> at a time.</p>`,
      kind: 'board',
      columns: 'To do | Doing | Review | Done', can: ['move', 'order', 'limit'], view: 'board',
cards: `T1 | Page with the form | story | 3 | To do | | text=needs T2
T2 | order() with stock check | story | 3 | To do | | text=needs T3
T3 | Table for orders | task | 2 | To do | | text=needs nothing
T4 | Icon for the button | task | 1 | To do | | text=needs T1`,
      goals: [
      { t: 'The first three in "To do" are in the order in which they depend on each other', f: function (s, h) { return (h.order.indexOf('T3') < h.order.indexOf('T2') && h.order.indexOf('T2') < h.order.indexOf('T1') && h.order.indexOf('T1') < h.order.indexOf('T4')); } },
      { t: '"Doing" holds at most one task, "Review" at most two', f: function (s, h) { return (h.limit('Doing') === 1 && h.limit('Review') === 2); } },
      { t: 'The first one has been started', f: function (s, h) { return (h.in('Doing').join() === 'T3'); } }
    ],
      hint: '<code>T3</code> first, since it needs nothing. The limit for "Review" protects you: if it\'s full, nothing new gets built.',
      solution: `top T1
top T2
top T3
limit Doing 1
limit Review 2
move T3 to Doing`
    }
  ],
  quiz: [
    { q: 'What comes early: the easy or the uncertain things?', options: ['The easy ones, because each finished item gives you motivation for the hard ones', 'The uncertain ones. If they don\'t work, you want to know soon', 'It doesn\'t matter'], answer: 1, explain: 'A surprise on the first day is cheap.' },
    { q: 'Why keep the list in a file?', options: ['So that the next session knows where things stand', 'So that the agent has something to do', 'For the statistics'], answer: 0, explain: 'It survives /clear, a new day and a new agent.' },
    { q: 'What does a limit of 2 for "Review" do?', options: ['It makes the agent faster, because it only has two things in mind', 'Nothing', 'It stops more from being built than you can review'], answer: 2, explain: 'What isn\'t reviewed isn\'t finished, it\'s only waiting.' }
  ],
  project:
  {
    id: 'spec-to-tasks-p',
    title: 'Cut up your spec',
    instructions: `<p>Cut your own spec into tasks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks, in order, each with its check', placeholder: '...', rows: 4 }, { label: '2. Which one has the greatest uncertainty? When does it come?', placeholder: '...', rows: 4 }, { label: '3. Which ones could be done side by side?', placeholder: '...', rows: 4 }, { label: '4. After which one can you show somebody something for the first time?', placeholder: '...', rows: 4 }],
    checklist: ['No task needs something that only comes later', 'Each has a check of its own'],
    model: `<p><b>1</b> table for answers (migration there and back). <b>2</b> save an answer (test: twice yes is one). <b>3</b> page with two buttons (try on the phone). <b>4</b> 16:00 (tests 16:00, 16:01). <b>5</b> the number for Anna.</p>
<p><b>Uncertain:</b> how do we know who's clicking, without accounts? A personal link. I'll try that out before number 1.</p>
<p><b>Side by side:</b> 4 and 5.</p>
<p><b>Show:</b> after 3.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
