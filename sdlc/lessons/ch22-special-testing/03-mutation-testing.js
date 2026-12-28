window.LESSONS.push({
  id: 'mutation-testing',
  title: 'Mutation testing',
  summary: 'Who tests the tests? Break the code on purpose, and see whether they notice.',
  sections: [
    {
      heading: '100% covered, nothing checked',
      html: `
<p><b>Coverage</b> tells you which lines ran during the tests. It doesn't tell you whether anybody looked at the result. This test covers 100%:</p>
<p>\`\`<code> test('booking works', () =&gt; {   canBook({ day: 'Tue', taken: 3, hoursAhead: 30 }); }); </code>\`\`</p>
<p><b>Mutation testing</b> asks the better question: <i>if somebody broke this line, would you notice?</i> A tool makes small faults, one at a time: <code>&lt;</code> becomes <code>&lt;=</code>, <code>&amp;&amp;</code> becomes <code>||</code>, <code>true</code> becomes <code>false</code>. Each faulty version is a <b>mutant</b>. Then all tests run.</p>
<ul><li>A test turns red: the mutant has been <b>killed</b>. Good.</li><li>Everything stays green: the mutant has <b>survived</b>. A gap in your tests.</li></ul>
`
    },
    {
      heading: 'Where it\'s worth it',
      html: `
<p>Every mutant means running the tests once more. 400 mutants, 8 seconds each, that's nearly an hour. So the tools are clever and only run the tests that touch the line. And you:</p>
<ul><li>Only where faults are expensive: prices, refunds, rights, dates</li><li>Only on the lines that have just been changed</li><li>At night or once a week, not with every change</li></ul>
<p>Tools: <b>Stryker</b> for JavaScript, TypeScript, C# and Scala, <b>PIT</b> for Java, <b>mutmut</b> for Python.</p>
<p>Don't aim for 100%. Some mutants do exactly the same as the original. These <b>equivalent mutants</b> can't be killed by any test.</p>
`,
      tip: 'Use it as a teacher rather than as a grade: take five survivors into the team and ask, "Which of these would have cost us money?"'
    }
  ],
  exercises: [
    {
      id: 'mutation-testing-1',
      title: 'What do you do with this survivor?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Write a test', 'Leave it'],
      items: [
      { text: 'In the refund rule, 24 hours became 23, and nobody noticed', bucket: 'Write a test', why: 'That\'s Rosa\'s money' },
      { text: 'The text in a log line became empty', bucket: 'Leave it', why: 'Nobody will ever suffer from this' },
      { text: '"Only staff" became "everybody", all green', bucket: 'Write a test', why: 'A gap that you don\'t want to find in the newspaper' },
      { text: 'i < 10 became i !== 10 in a loop that counts from 0 to 10', bucket: 'Leave it', why: 'Does exactly the same thing, an equivalent mutant' },
      { text: 'The voucher is taken off twice', bucket: 'Write a test', why: 'Money again' },
      { text: 'The colour of a line in an internal report', bucket: 'Leave it', why: 'You\'d see it' }
    ]
    }
  ],
  quiz: [
    { q: 'A mutant has survived. What does that mean?', options: ['The program is very stable', 'You could build in this fault, and no test would notice', 'The test has crashed'], answer: 1, explain: 'Survivors show you gaps.' },
    { q: 'Why isn\'t 100% coverage enough?', options: ['A line can run without anybody checking the result', 'Because there are more than 100 lines', 'Because coverage is only for Java'], answer: 0, explain: 'Running isn\'t checking.' },
    { q: 'When do you run mutation tests?', options: ['With every key that\'s pressed', 'Only once a year', 'Now and then, and above all on the expensive parts that have just changed'], answer: 2, explain: 'They\'re thorough, but slow.' }
  ],
  project:
  {
    id: 'mutation-testing-p',
    title: 'Three mutants by hand',
    instructions: `<p>You don't need a tool to try this out. Break your own code three times.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which function? Why would a fault be expensive there?', placeholder: '...', rows: 4 }, { label: '2. Mutant 1: what did you change? Did a test turn red?', placeholder: '...', rows: 4 }, { label: '3. Mutant 2', placeholder: '...', rows: 4 }, { label: '4. Mutant 3', placeholder: '...', rows: 4 }, { label: '5. Which test did you write or improve afterwards?', placeholder: '...', rows: 4 }],
    checklist: ['I put the code back after each one', 'At least one mutant sat right on an edge', 'There\'s a new or better test'],
    model: `<p><b>Function:</b> how many days may a tool be out? A fault makes people angry at the counter.</p>
<p><b>Mutant 1:</b> 14 became 15. All green! Nobody had tested the last day.</p>
<p><b>Mutant 2:</b> "member" became "not member". Red.</p>
<p><b>Mutant 3:</b> the check for the drill was removed. All green, there was no test.</p>
<p><b>New tests:</b> day 14 is still all right, day 15 isn't. The drill goes to members only.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
