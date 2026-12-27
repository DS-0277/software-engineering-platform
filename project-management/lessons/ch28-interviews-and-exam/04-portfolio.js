window.LESSONS.push({
  id: 'portfolio',
  title: 'A portfolio',
  summary: 'Showing plans and judgement without a job title.',
  sections: [
    {
      heading: 'Show it instead of claiming it',
      html: `
<p>"Good organisational skills" is in every application. Three pages on a project that you really planned are in almost none. A portfolio for project managers doesn't show pictures. It shows <b>how you think</b>: what you decided, why, what went wrong, what came out.</p>
<p>Two or three projects are enough. <b>One page each,</b> plus the documents for anybody who'd like to look more closely.</p>
`
    },
    {
      heading: 'What to watch out for',
      html: `
<ul><li><b>Protect others.</b> No real figures, names or documents of an employer without permission. Change numbers in proportion, write "a trading company with three shops".</li><li><b>Say what's practice.</b> The capstones are practice projects. "Practice case from a course" is honest, and entirely fine.</li><li><b>Say what was yours.</b> "I made the plan, Lee the budget."</li><li><b>Show the mistake.</b> The passage "What I'd do differently" gets read the most.</li></ul>
`,
      tip: 'Ask somebody who knows nothing about it to look at your page for 30 seconds. Then: "What did I do?" If they can say it in one sentence, the page is good.'
    }
  ],
  exercises: [
    {
      id: 'portfolio-1',
      title: 'In or out?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Belongs in it', 'Doesn\'t belong in it'],
      items: [
      { text: 'The plan from the beginning, and beside it how it really went', bucket: 'Belongs in it', why: '' },
      { text: 'A decision that was difficult, with reasons', bucket: 'Belongs in it', why: '' },
      { text: 'What you\'d do differently today', bucket: 'Belongs in it', why: '' },
      { text: 'The real budget of your present employer', bucket: 'Doesn\'t belong in it', why: '' },
      { text: '"I\'m a team player"', bucket: 'Doesn\'t belong in it', why: '' },
      { text: '40 pages of minutes', bucket: 'Doesn\'t belong in it', why: '' }
    ]
    },
    {
      id: 'portfolio-2',
      title: 'Which sentence?',
      instructions: `<p>Which one would you put at the top of the page?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Responsible for the project management of an event."', why: 'What was it, and what came of it?' },
      { text: '"Street table for 47 neighbours: planned in ten weeks, $212 of $240, although the permit took two weeks longer."', why: 'What, how large, result, difficulty. In one line.' },
      { text: '"Successful implementation of a complex stakeholder project."', why: 'It was a table!' },
      { text: '"My most beautiful project."', why: 'Lovely. And?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a portfolio for project managers show above all?', options: ['Certificates', 'How you think and decide, with plan, reality and lessons', 'As many projects as possible', 'Nice pictures'], answer: 1, explain: 'One good project beats ten lines.' },
    { q: 'May you show your employer\'s documents?', options: ['Yes, you made them, after all', 'Only with permission. Otherwise change numbers and names, and describe it in general terms', 'Yes, if they\'re old', 'Only the nice ones'], answer: 1, explain: 'Whoever\'s careless about that won\'t be given any secrets.' },
    { q: 'What do you say about a practice project from a course?', options: ['Nothing, and hope that nobody asks', 'That it\'s a practice project', 'That it was real', 'You leave it out'], answer: 1, explain: 'Honest, and entirely fine.' }
  ],
  project:
  {
    id: 'portfolio-p',
    title: 'Your first page',
    instructions: `<p>Take your own project from Lesson 27.5, or something you've done before.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The top line: what, how large, result, difficulty', placeholder: '...', rows: 4 }, { label: '2. The problem, and what you decided. Why?', placeholder: '...', rows: 4 }, { label: '3. Plan and reality, side by side', placeholder: '...', rows: 4 }, { label: '4. What would you do differently today?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'There\'s nothing in it that I\'m not allowed to show', 'Somebody looked at it for 30 seconds, and understood it'],
    model: `<p><b>Street table for 47 neighbours: planned in ten weeks, $212 of $240, although the permit took two weeks longer.</b></p>
<p><b>Problem:</b> After four years, we knew three names. <b>Decision:</b> no concert, no selling, only a table. That made the permit simpler and the budget smaller. (Noor would've liked the concert.)</p>
<p><b>Plan / reality:</b> permit 4 weeks / 6; guests 60 / 47; evenings 14 / 19; new names 15 / 22.</p>
<p><b>Differently:</b> ask for helpers for tidying up beforehand. And ring the town even earlier.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
