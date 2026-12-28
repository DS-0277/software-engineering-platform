window.LESSONS.push({
  id: 'static-testing',
  title: 'Static testing',
  summary: 'Finding faults without running anything.',
  sections: [
    {
      heading: 'Testing before there\'s a program',
      html: `
<p>Static testing means: look at it, don't run it. You can test everything that's written down: requirements, contracts, designs, tables, code, even the test plan.</p>
<ul><li><b>Informal:</b> "Will you take a quick look?" Cheap, finds a lot.</li><li><b>Walkthrough:</b> the author leads through it, the others ask.</li><li><b>Inspection:</b> strict, with roles, checklists and numbers. For places where faults are really expensive.</li><li><b>By machine:</b> linter, type checker, security scan, spelling.</li></ul>
<p>A gap in a requirement costs one question on paper. In the finished product, it costs three weeks.</p>
`
    },
    {
      heading: 'What to look for on paper',
      html: `
<div class="tbl"><table><tr><th>Look for</th><th>Example</th></tr><tr><td><b>Several meanings</b></td><td>"quickly", "normally", "as usual"</td></tr><tr><td><b>Contradictions</b></td><td>Page 2 says 24 hours, page 5 says 48</td></tr><tr><td><b>Gaps</b></td><td>What if there's no free time?</td></tr><tr><td><b>Impossible to check</b></td><td>"user-friendly"</td></tr><tr><td><b>Missing word who</b></td><td>"The booking is confirmed." By whom?</td></tr><tr><td><b>Forgotten people</b></td><td>Nobody mentions Paul</td></tr></table></div>
`,
      tip: 'Read a requirement with the question "How would I test that?" If you have no answer, it isn\'t clear enough yet. That\'s the cheapest test in the world.'
    }
  ],
  exercises: [
    {
      id: 'static-testing-1',
      title: 'Static or dynamic?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Static', 'Dynamic'],
      items: [
      { text: 'Reading the design for an hour with three people', bucket: 'Static', why: 'Nothing runs.' },
      { text: 'Pressing "Book" and looking', bucket: 'Dynamic', why: 'It runs.' },
      { text: 'The type checker reports a text instead of a number', bucket: 'Static', why: 'Without starting the program.' },
      { text: '640 unit tests', bucket: 'Dynamic', why: 'They run the code.' },
      { text: 'Checking the contract for missing dates', bucket: 'Static', why: 'Paper can be tested too.' },
      { text: 'Measuring with 500 visitors', bucket: 'Dynamic', why: 'It has to run for that.' }
    ]
    },
    {
      id: 'static-testing-2',
      title: 'Elif isn\'t invited',
      instructions: `<p>The requirements are discussed with Rosa. "Elif needn't come, there's nothing to test yet." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"She can read the minutes."', why: 'Better than nothing, but her questions come too late.' },
      { text: '"Then nobody should come."', why: 'Hm.' },
      { text: '"Right, she\'ll come in April."', why: 'And find the same questions, when they\'re expensive.' },
      { text: '"Please bring her. She asks about edges that none of us thinks of. It\'s never cheaper than now."', why: '"And at exactly 24?" would have been said in February.' }
    ],
      answer: 3,
      explain: 'Testers are the best at asking questions. So bring them where the questions belong.'
    }
  ],
  quiz: [
    { q: 'What does static testing mean?', options: ['Testing while sitting still', 'Checking without running the program', 'Testing electricity'], answer: 1, explain: 'Requirements, designs and code can be read before anything runs.' },
    { q: 'Why is testing on paper so cheap?', options: ['A gap costs one question instead of weeks of rebuilding', 'Paper costs little', 'Nobody has to think'], answer: 0, explain: 'The earlier it\'s found, the less has been built on it.' },
    { q: 'Which sentence would you mark in a requirement?', options: ['"Cancelling is free up to and including 24 hours before."', '"A photo may have at most 15 MB."', '"The page should normally load quickly."'], answer: 2, explain: '"Normally" and "quickly" can\'t be checked.' }
  ],
  project:
  {
    id: 'static-testing-p',
    title: 'Test a text',
    instructions: `<p>Take something written: a requirement, a contract, instructions, a recipe. Test it without carrying it out.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did you read?', placeholder: '...', rows: 4 }, { label: '2. Findings: several meanings', placeholder: '...', rows: 4 }, { label: '3. Findings: gaps and contradictions', placeholder: '...', rows: 4 }, { label: '4. The most expensive one, if nobody had noticed', placeholder: '...', rows: 4 }, { label: '5. Your question to the author, kindly worded', placeholder: '...', rows: 4 }],
    checklist: ['At least five findings', 'Each finding names the place', 'The author was glad about it'],
    model: `<p><b>Read:</b> the rules for lending from 2019.</p>
<p><b>Several meanings:</b> "soon", "in good condition", "larger tools".</p>
<p><b>Gaps:</b> what if it breaks? <b>Contradiction:</b> 7 days above, 14 below.</p>
<p><b>Most expensive:</b> nothing about who pays for a broken chainsaw. $400.</p>
<p><b>Question:</b> "I'd like to put this into the program. What should happen when a tool comes back broken? Could we decide that on Thursday?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
