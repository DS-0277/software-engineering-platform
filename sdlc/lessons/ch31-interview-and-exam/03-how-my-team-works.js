window.LESSONS.push({
  id: 'how-my-team-works',
  title: '"Tell me how your team works"',
  summary: 'Explaining a workflow and its trade-offs.',
  sections: [
    {
      heading: 'What they really want to know',
      html: `
<p>This question comes up in nearly every interview, and most people answer it with names: "We do Scrum with Jira and GitHub." That could be on any company's wall.</p>
<p>Better is a <b>journey</b>: take <i>one</i> change and tell how it got to the customers. In two minutes:</p>
<p>> "Customers called because they didn't find their appointment. Hana counted 14 calls. On Tuesday, that became a ticket with an example. I built it in a day, behind a switch, with two tests. Priya looked at it for twenty minutes and found a case I'd forgotten. The pipeline takes eleven minutes, then it's live for 5%, and the next day for everybody. After two weeks, there were three calls left."</p>
<p>In there: support, requirements, small steps, tests, review, pipeline, staircase, measuring. Without one buzzword.</p>
`
    },
    {
      heading: 'Trade-offs instead of rules',
      html: `
<p>The next question will be: "Why do you do it like that?" Have a reason ready for three things, and what it costs you:</p>
<p>What we do | Why | What it costs Small changes, one reviewer | Little waiting, quickly looked through | Sometimes somebody has to interrupt their work No fixed sprints | Wishes come from support, all the time | It's harder to promise a date for something big Five end-to-end tests, not fifty | They stay green and fast | Rare paths are only checked further down</p>
<p>Whoever knows the costs has chosen it. Whoever doesn't has copied it.</p>
`,
      tip: 'Have questions of your own ready. The best one: "What was the last change that went live, and how long did it take?" The answer tells you more about the company than its website.'
    }
  ],
  exercises: [
    {
      id: 'how-my-team-works-1',
      title: 'What do you learn from the answer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good sign', 'Warning'],
      items: [
      { text: '"Yesterday. Took two days, there was a button missing"', bucket: 'Good sign', why: 'Small, often, relaxed' },
      { text: '"We release every quarter, in the night from Friday to Saturday"', bucket: 'Warning', why: 'Large and frightening' },
      { text: '"After an incident, we write down what the system lacked"', bucket: 'Good sign', why: 'Without blame' },
      { text: '"Our tester goes through everything at the end"', bucket: 'Warning', why: 'One person, in the end, all alone' },
      { text: '"The review took too long, so we\'ve changed something"', bucket: 'Good sign', why: 'They look at it and improve it' },
      { text: '"We\'re agile, we don\'t write anything down"', bucket: 'Warning', why: 'Hm' }
    ]
    },
    {
      id: 'how-my-team-works-2',
      title: '"What went wrong at your last place?"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"In May, a change locked our booking table for 11 minutes. It was mine as well: I\'d seen it in the review. Since then, changes to tables have been run against a copy first."', why: 'What, your own part, what\'s different today.' },
      { text: '"I work too much."', why: 'They\'ve heard that one.' },
      { text: '"My boss didn\'t have a clue."', why: 'Might be true. Will be written down about you.' },
      { text: '"Nothing, really."', why: 'Then you either weren\'t there or don\'t want to say.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: '"How does your team work?" What\'s the best beginning?', options: ['With the names of the tools', 'With one real change and its way to the customers', 'With the organisation chart'], answer: 1, explain: 'A journey shows everything without buzzwords.' },
    { q: 'What shows that you\'ve chosen your way of working and not copied it?', options: ['That you can say what it costs', 'That it\'s called something', 'That everybody does it like that'], answer: 0, explain: 'Every choice has a price.' },
    { q: 'Which question of yours tells you most about a company?', options: ['"Are there any drinks?"', '"Are you agile?"', '"What was the last change that went live, and how long did it take?"'], answer: 2, explain: 'The answer is hard to invent.' }
  ],
  project:
  {
    id: 'how-my-team-works-p',
    title: 'Your three trade-offs',
    instructions: `<p>For your way of working, write down three things that you do on purpose.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do we do, why, and what does it cost?', placeholder: '...', rows: 4 }, { label: '2. The second one', placeholder: '...', rows: 4 }, { label: '3. The third one', placeholder: '...', rows: 4 }, { label: '4. What have you tried out and dropped again?', placeholder: '...', rows: 4 }, { label: '5. Three questions that you\'ll ask the company', placeholder: '...', rows: 4 }],
    checklist: ['Each one has a cost', 'Something was tried out and dropped', 'The questions can\'t be answered with yes or no'],
    model: `<ol><li>Release every Monday evening, because the library's closed on Tuesday. Cost: a wish can take up to a week.</li><li>No accounts for members, because it's the least that can be stolen. Cost: nobody can extend from home.</li><li>Tests only for fees and loans. Cost: the page with the opening times was wrong for a week.</li></ol>
<p><b>Dropped:</b> a daily log. After nine days, I was writing "as yesterday".</p>
<p><b>Questions:</b> What was the last change that went live? Who decides what comes next? What happens when something's down at night?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
