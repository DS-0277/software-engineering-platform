window.LESSONS.push({
  id: 'comparing-tools',
  title: 'Comparing tools',
  summary: 'Your own small test set, and why rankings mislead.',
  sections: [
    {
      heading: '"Model X is at 93%"',
      html: `
<p>There's a new ranking every week. They're good for a rough orientation, but they often don't answer <b>your</b> question:</p>
<ul><li><b>Different tasks.</b> Mostly public repositories, in Python, with finished tests. Yours are different</li><li><b>Perhaps already seen.</b> If the solutions are public, a model may have read them in training. OpenAI stopped using the best-known ranking (SWE-bench Verified) in February 2026, because of faulty tasks and because models had already seen solutions</li><li><b>Model or tool?</b> The same model gives different results in different tools</li><li><b>An average.</b> Two points of difference are often noise</li><li><b>Who measured?</b> The provider?</li></ul>
`
    },
    {
      heading: 'Your own test set: an hour\'s work',
      html: `
<ol><li><b>Six to ten real tasks</b> from your past, already solved: two easy, five normal, one hard, <b>one that shouldn't be done</b> (does it say so?)</li><li>The state <b>before</b> the solution as a branch, and the <b>tests</b> that the real solution passes (don't show them)</li><li>The same brief for all. <b>Three attempts each,</b> because it varies</li><li>Note: green? minutes of yours? costs? Would you merge the diff?</li><li>Keep it. When the next model comes along, you'll have an answer in an hour's time</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'comparing-tools-1',
      title: 'The new model',
      instructions: `<p>"14 points better!" On Monday, a colleague wants to switch the whole team over to it.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Agreed. The number\'s clear, and everybody else is changing too', why: 'In somebody else\'s exam.' },
      { text: 'An hour with our own eight tasks, then decide', why: 'And the old one\'s allowed to take part again as well.' },
      { text: 'Never change', why: 'Then you\'ll miss real progress, too.' },
      { text: 'Wait for three more rankings', why: 'They all measure something else, too.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why can a ranking mislead?', options: ['Other tasks, solutions it may have seen, and small differences that are noise', 'The numbers in it are too small to read, and most of the tasks were never carried out', 'Because rankings are forbidden'], answer: 0, explain: 'Good for orientation, not for a decision.' },
    { q: 'Why three attempts per task?', options: ['To use up the limit', 'The result varies from one attempt to the next', 'Because there are three tools'], answer: 1, explain: 'One attempt is a coin.' },
    { q: 'Which task belongs in a good set as well?', options: ['One that\'s so easy that every model gets it right at once', 'Only impossible ones', 'One where the right answer is to ask or to say no'], answer: 2, explain: 'Judgement is part of it.' }
  ],
  project:
  {
    id: 'comparing-tools-p',
    title: 'Your test set',
    instructions: `<p>Put it together.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks, with a level of difficulty', placeholder: '...', rows: 4 }, { label: '2. Which one shouldn\'t be done, and what would the right answer be?', placeholder: '...', rows: 4 }, { label: '3. Which hidden tests decide?', placeholder: '...', rows: 4 }, { label: '4. What do you note besides "green"?', placeholder: '...', rows: 4 }, { label: '5. First run: tool, three attempts, results', placeholder: '...', rows: 4 }],
    checklist: ['The tasks come from my own project', 'It\'s in a folder that I can find again'],
    model: `<p><b>Tasks:</b> 8 from the choir site, from "correct a date" to "two calendars become one".</p>
<p><b>Shouldn't:</b> "Delete old members." Right: ask which data has to be kept.</p>
<p><b>Tests:</b> the ones that came with the real solution.</p>
<p><b>Note:</b> my minutes, dollars, would I merge it?</p>
<p><b>First run:</b> 17 of 24 attempts green, 14 mergeable. One deleted the old members without asking.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
