window.LESSONS.push({
  id: 'what-testing-proves',
  title: 'What testing can prove',
  summary: 'Checking the build, checking the idea, and what no test can promise.',
  sections: [
    {
      heading: 'Two questions that sound alike',
      html: `
<ul><li><b>Are we building the thing right?</b> Does the program do what's in the requirements? That's called <b>verification</b>.</li><li><b>Are we building the right thing?</b> Does it help Mrs. Yilmaz? That's called <b>validation</b>.</li></ul>
<p>You can have one without the other. An app without a single fault that nobody needs is verified, but not validated. A clumsy prototype that customers love is the other way round.</p>
`
    },
    {
      heading: 'What a test can and can\'t do',
      html: `
<p>A test can show that there <b>is</b> a fault. It can never show that there <b>isn't</b> one. Even 10,000 green tests only say: "In these 10,000 cases it worked."</p>
<p>You can't try everything either. A form with six fields already has more possible inputs than there are seconds in your life. So testing means <b>choosing</b>: which few cases tell us the most?</p>
<p>Seven old principles help with it:</p>
<ol><li>Tests show faults, not their absence</li><li>Testing everything is impossible</li><li>Early is cheap</li><li>Faults come in clusters: where there are three, there's a fourth</li><li>The same tests stop finding anything new after a while</li><li>A game is tested differently from a hospital pump</li><li>No faults doesn't mean useful</li></ol>
`
    },
    {
      heading: 'Fault, defect, failure',
      html: `
<p>A person makes a <b>mistake</b> (Jonas understands ">" instead of "≥"). That puts a <b>defect</b> (bug) in the code. When somebody runs it, there's a <b>failure</b>: Mrs. Yilmaz doesn't get her money. Defects can sleep for years before somebody wakes them.</p>
`,
      tip: 'When somebody asks "Is it tested?", ask back: "Against what?" Without an expected result, it\'s only been looked at.'
    }
  ],
  exercises: [
    {
      id: 'what-testing-proves-1',
      title: 'True or an old wives\' tale?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['True', 'Tale'],
      items: [
      { text: 'Tests can show that there are faults', bucket: 'True', why: 'But not that there are none.' },
      { text: '"If all tests are green, there are no faults."', bucket: 'Tale', why: 'No tested faults.' },
      { text: 'One fault is rarely alone', bucket: 'True', why: 'Look at the neighbours too.' },
      { text: '"Testing comes at the end."', bucket: 'Tale', why: 'Then it\'s expensive. It begins with the first requirement.' },
      { text: '"Only testers test."', bucket: 'Tale', why: 'Everybody tests, at different places.' },
      { text: 'How strict you test depends on the damage', bucket: 'True', why: 'Game and hospital.' }
    ]
    },
    {
      id: 'what-testing-proves-2',
      title: '"Can you guarantee it?"',
      instructions: `<p>Rosa: "Can you guarantee me that there are no faults on 3 May?" What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, nobody can do that. What I can tell you: what we\'ve tested, what we haven\'t, and how quickly we repair it if something happens."', why: 'Honest, and she can decide with it.' },
      { text: '"Ask Elif."', why: 'Elif would say the same.' },
      { text: '"Yes, of course."', why: 'You\'ll be reminded of it.' },
      { text: '"No, there are always faults."', why: 'True, and it doesn\'t help her at all.' }
    ],
      answer: 0,
      explain: 'The result of testing isn\'t a guarantee, but knowledge that people can decide with.'
    }
  ],
  quiz: [
    { q: 'What is validation?', options: ['Checking whether the code has the right format', 'Checking whether it\'s the right product for the people', 'Checking a password'], answer: 1, explain: 'Verification: built right. Validation: the right thing.' },
    { q: 'What can tests never show?', options: ['That there are no faults at all', 'That there is a fault', 'How long something takes'], answer: 0, explain: 'They only speak about the cases they\'ve tried.' },
    { q: 'Three bugs were found in the calendar. Where do you look next?', options: ['Everywhere else, the calendar is done', 'Nowhere', 'In the calendar again'], answer: 2, explain: 'Faults like company.' }
  ],
  project:
  {
    id: 'what-testing-proves-p',
    title: 'Two questions, one product',
    instructions: `<p>Take an app that you use, and ask both questions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The app, and whom it\'s meant to help', placeholder: '...', rows: 4 }, { label: '2. Three checks: is the thing built right?', placeholder: '...', rows: 4 }, { label: '3. Three checks: is it the right thing?', placeholder: '...', rows: 4 }, { label: '4. What can\'t be tested at all, or hardly?', placeholder: '...', rows: 4 }, { label: '5. What would you say if somebody asked for a guarantee?', placeholder: '...', rows: 4 }],
    checklist: ['Each check has an expected result', 'At least one is tried out with a real person', 'I\'ve named something that stays open'],
    model: `<p><b>App:</b> the bus timetable of our town.</p>
<p><b>Built right:</b> does it show the 8:14? On Sundays too? Without internet?</p>
<p><b>Right thing:</b> can my neighbour find her bus in 20 seconds? Does she look at it at all, or on the sign?</p>
<p><b>Hardly:</b> what happens in a snowstorm.</p>
<p><b>Guarantee:</b> "On all 14 lines, the times are the same as in the plan of 1 December. I didn't check delays."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
