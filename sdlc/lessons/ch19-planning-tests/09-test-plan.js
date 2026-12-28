window.LESSONS.push({
  id: 'test-plan',
  title: 'The test plan',
  summary: 'Risk, scope, people, when to start and stop, and reporting.',
  sections: [
    {
      heading: 'One page is enough',
      html: `
<p>A test plan doesn't have to have 60 pages. It has to answer seven questions:</p>
<ol><li><b>What could hurt most?</b> (the risks)</li><li><b>What do we test, and what not?</b> (scope)</li><li><b>Which kinds</b> from the map?</li><li><b>Who, where, with what?</b></li><li><b>When may we begin?</b> (entry)</li><li><b>When are we finished?</b> (exit)</li><li><b>Who hears what from us, and when?</b></li></ol>
<p>The most important question is the first one. <b>Risk = how likely × how bad.</b> There's only ever time for part of it, so begin where both are high.</p>
`
    },
    {
      heading: 'Finished when?',
      html: `
<p>"When there are no more bugs" never happens. Good reasons to stop:</p>
<ul><li>Everything planned for the great risks has been done</li><li>No open fault of the two most serious kinds</li><li>For three days, only small things have been found</li><li>Rosa knows what's still open, and says yes</li></ul>
<p>And an important sentence: <b>testers don't decide about the start.</b> They say what they know. Rosa decides.</p>
`
    },
    {
      heading: 'A report that somebody reads',
      html: `
<p>> <b>Status on Friday, 23 April.</b> 19 of 24 risk tests done, 17 green. Two serious faults: double payment (being repaired), label printer hangs (Kofi is on it). Not looked at yet: the front desk without internet. <b>If it stays like this, we'll make 3 May.</b> The greatest worry: the printer.</p>
<p>Five lines. What's done, what's bad, what's open, what do I think?</p>
`,
      tip: 'Read the plan to somebody who doesn\'t want to test. If they say "And what about ...?", you\'ve got a gap.'
    }
  ],
  exercises: [
    {
      id: 'test-plan-1',
      title: 'Entry or exit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Entry', 'Exit'],
      items: [
      { text: 'The new version runs on the test system', bucket: 'Entry', why: 'Otherwise you\'re testing the installation.' },
      { text: 'All tests for risks have been run', bucket: 'Exit', why: 'The planned work is done.' },
      { text: 'Test customers and test cards are ready', bucket: 'Entry', why: 'Without them, everybody waits on the first day.' },
      { text: 'No open fault with severity 1', bucket: 'Exit', why: 'A clear border.' },
      { text: 'The smoke test is green', bucket: 'Entry', why: 'If it isn\'t even alive, there\'s no point in testing.' },
      { text: 'Rosa knows the open points and agrees', bucket: 'Exit', why: 'The decision is hers.' }
    ]
    },
    {
      id: 'test-plan-2',
      title: 'Two days less',
      instructions: `<p>The start stays on 3 May, but the version comes to you two days late. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the list of risks, cut from the bottom, and tell Rosa what won\'t be tested now', why: 'She can decide: less certainty, or a later start.' },
      { text: 'Say nothing and sign', why: 'Then it\'s your signature.' },
      { text: 'Test faster', why: 'Twice as fast is half as thorough. Just without saying so.' },
      { text: 'Work through the weekend, without telling anybody', why: 'And next time it\'ll be planned like that.' }
    ],
      answer: 0,
      explain: 'Less time means less knowledge. That\'s allowed, if everybody knows it.'
    }
  ],
  quiz: [
    { q: 'What is tested first?', options: ['What\'s easiest', 'The first page', 'What\'s likely to go wrong and bad if it does'], answer: 2, explain: 'Risk = how likely × how bad.' },
    { q: 'Who decides whether the product goes to customers?', options: ['The person who\'s responsible for it, with the knowledge of the testers', 'The testers alone', 'The linter'], answer: 0, explain: 'Testers deliver knowledge, not permission.' },
    { q: 'Which end is a good one for the tests?', options: ['When there are no more bugs', 'All risk tests run, no serious fault open, and the rest is known', 'When the time\'s up, without a word'], answer: 1, explain: 'It can be checked and is honest.' }
  ],
  project:
  {
    id: 'test-plan-p',
    title: 'Your page',
    instructions: `<p>Write a test plan on one page for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three risks: how likely, how bad?', placeholder: '...', rows: 4 }, { label: '2. In and out', placeholder: '...', rows: 4 }, { label: '3. Kinds, people, place', placeholder: '...', rows: 4 }, { label: '4. Begin when ..., finished when ...', placeholder: '...', rows: 4 }, { label: '5. Report: to whom, how often, which five lines?', placeholder: '...', rows: 4 }],
    checklist: ['The greatest risk gets the most time', '"Finished" has a number', 'Something is left out on purpose'],
    model: `<p><b>Risks:</b> a tool is lent twice (often, annoying). Address visible (rare, bad). Reminder to everybody at once (rare, embarrassing).</p>
<p><b>Out:</b> design, old browsers.</p>
<p><b>Kinds:</b> unit for the rules, five ways in the browser, 30 minutes of exploring with Ana.</p>
<p><b>Begin</b> when it runs on Tom's test page. <b>Finished</b> when 12 tests are green and Ana has borrowed 3 tools.</p>
<p><b>Report:</b> a message to the club on Sunday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
