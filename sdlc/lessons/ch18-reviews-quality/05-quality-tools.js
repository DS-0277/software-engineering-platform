window.LESSONS.push({
  id: 'quality-tools',
  title: 'Choosing quality tools',
  summary: 'Static analysis, coverage and review tools.',
  sections: [
    {
      heading: 'What they can do',
      html: `
<ul><li><b>Static analysis</b> (SonarQube, CodeQL, Semgrep): reads code without running it, and looks for patterns of faults and holes. CodeQL follows the data: does something from outside get into a database query unchecked?</li><li><b>Coverage:</b> which lines are run by tests? Good for finding <b>forgotten places</b>. Bad as a goal: with 100%, tests can still check nothing.</li><li><b>Updates of packages</b> (Dependabot, Renovate): suggest every new version as a small change.</li><li><b>Review by an AI:</b> reads the change, asks questions, finds quite a lot. And also claims things that aren't true. A good first reader, but not the second pair of eyes. A person stays responsible (Lesson 28.5).</li></ul>
`
    },
    {
      heading: 'Numbers without a sting',
      html: `
<p>Quality numbers are for the <b>team</b>, not for school marks. If it's about "Jonas has 62%", people begin to please the number. Good questions:</p>
<ul><li>Is it getting better or worse?</li><li><b>New</b> code: is it tested?</li><li>Where do most faults come from? That's where tests are worth it.</li></ul>
`,
      tip: 'Try a new tool for two weeks as a comment only. Count: how many findings were real? Above two thirds, it may become a gate.'
    }
  ],
  exercises: [
    {
      id: 'quality-tools-1',
      title: 'Good use or bad use?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'Coverage shows that nothing tests refund.js', bucket: 'Good', why: 'A forgotten place.' },
      { text: 'Bonus for 90% coverage', bucket: 'Bad', why: 'Tests without <code>expect</code> are written quickly.' },
      { text: 'The AI review asks "And with an empty list?"', bucket: 'Good', why: 'A useful question, whoever asks it.' },
      { text: 'The AI approves, nobody reads', bucket: 'Bad', why: 'Nobody is responsible.' },
      { text: 'Package updates every Monday, small', bucket: 'Good', why: 'In small steps.' },
      { text: '900 findings on a page that nobody opens', bucket: 'Bad', why: 'Noise.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does 100% coverage say?', options: ['That there are no faults', 'That every line was run by a test at least once', 'That all the tests are good'], answer: 1, explain: 'Whether the test checked anything is another question.' },
    { q: 'What is a good role for an AI in the review?', options: ['An extra reader that asks questions', 'The only reviewer', 'The person responsible'], answer: 0, explain: 'It finds a lot and is sometimes wrong. A person decides.' },
    { q: 'When should a check become a gate that can stop a change?', options: ['At once', 'Never', 'When most of its findings are real'], answer: 2, explain: 'Gates with false alarms are soon ignored.' }
  ],
  project:
  {
    id: 'quality-tools-p',
    title: 'Two tools',
    instructions: `<p>Choose two quality tools for your project, no more.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which kind of fault hurts you most?', placeholder: '...', rows: 4 }, { label: '2. Tool one: what for, comment or gate?', placeholder: '...', rows: 4 }, { label: '3. Tool two', placeholder: '...', rows: 4 }, { label: '4. How many false alarms after two weeks?', placeholder: '...', rows: 4 }, { label: '5. Which number do you look at, and which not?', placeholder: '...', rows: 4 }],
    checklist: ['Each tool has a job', 'It has been tried out on real code', 'No number is about one person'],
    model: `<p><b>Hurts most:</b> old packages with holes.</p>
<p><b>One:</b> Renovate, every Monday. If the tests are green, it merges small updates by itself.</p>
<p><b>Two:</b> coverage, only as a hint for new code.</p>
<p><b>False alarms:</b> one update of 14 broke something. The tests noticed.</p>
<p><b>We look at</b> "days until an update is in". Not at percent in total.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
