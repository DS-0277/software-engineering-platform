window.LESSONS.push({
  id: 'tests-while-coding',
  title: 'Tests while you code',
  summary: 'Test-first and test-soon.',
  sections: [
    {
      heading: 'Red, green, tidy',
      html: `
<p>A small loop that takes two to ten minutes:</p>
<ol><li><b>Red:</b> write a test for something that doesn't exist yet. Run it. It <b>has to fail</b>, otherwise it tests nothing.</li><li><b>Green:</b> write just enough code for it to pass. It may be ugly.</li><li><b>Tidy:</b> make it nice. The tests watch over you.</li></ol>
<p>That's <b>test-driven development</b> (TDD). Some do it always, some only for rules and calculations. For surfaces that you're still trying out, test-first is tedious. But <b>test-soon</b> goes for everybody: the test comes on the same day and in the same change, not "next week".</p>
`
    },
    {
      heading: 'What makes a test good',
      html: `
<ul><li><b>Its name is a sentence</b> about the product: "exactly 18 characters fit", not "test 3".</li><li><b>It tests what comes out,</b> not how it's made inside. Otherwise it breaks with every tidying.</li><li><b>It stands alone.</b> Test 4 doesn't need test 3 to have run before.</li><li><b>It's fast.</b> Hundreds in a few seconds, so that you run them all the time.</li></ul>
<p>Which tests a product needs in total, and what the names unit, integration and end-to-end mean, is the topic of Chapters 19 to 22.</p>
`,
      tip: 'Every bug gets a test first that shows it (red). Then you repair it (green). It will never come back unnoticed.'
    }
  ],
  exercises: [
    {
      id: 'tests-while-coding-1',
      title: 'Test-first or test-soon?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['First', 'Soon'],
      items: [
      { text: 'The rule for refunds', bucket: 'First', why: 'You know exactly what\'s to come out.' },
      { text: 'A new layout for the start page', bucket: 'Soon', why: 'You\'re still looking for it.' },
      { text: 'A bug that Hana has reported', bucket: 'First', why: 'Show it, then repair it.' },
      { text: 'Reading the bookkeeper\'s file', bucket: 'First', why: 'Input and output are fixed.' },
      { text: 'Trying out whether the new printer works at all', bucket: 'Soon', why: 'An attempt. What stays gets tests on the same day.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why should a new test be red at first?', options: ['Because then you know that it can notice something', 'Because red looks good', 'It shouldn\'t'], answer: 0, explain: 'A test that\'s always green may be testing nothing.' },
    { q: 'What does "tidy" mean in the loop?', options: ['Delete the tests', 'Improve the code while the tests stay green', 'Clean the desk'], answer: 1, explain: 'Behaviour stays, shape gets better.' },
    { q: 'What do you do first with a reported bug?', options: ['Repair it quickly', 'Ask who it was', 'Write a test that shows it'], answer: 2, explain: 'Then you know that it\'s gone, and that it stays gone.' }
  ],
  project:
  {
    id: 'tests-while-coding-p',
    title: 'Four sentences, four tests',
    instructions: `<p>Choose a small rule and write the tests before the function, in words is enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule', placeholder: '...', rows: 4 }, { label: '2. Four test names as sentences', placeholder: '...', rows: 4 }, { label: '3. Input and expected result for each', placeholder: '...', rows: 4 }, { label: '4. Which edge did you nearly forget?', placeholder: '...', rows: 4 }, { label: '5. How would you check that a test can fail?', placeholder: '...', rows: 4 }],
    checklist: ['The names can be read without code', 'There\'s an edge in it: exactly on the limit', 'One is about nothing or empty'],
    model: `<p><b>Rule:</b> a loan is overdue after 14 days.</p>
<p><b>Sentences:</b> on day 14 it isn't overdue yet. On day 15 it is. A returned tool is never overdue. A loan without a date is reported.</p>
<p><b>Nearly forgotten:</b> the change of clocks. Count days, not hours.</p>
<p><b>Check:</b> change <code>&gt;</code> to <code>&gt;=</code>. The first test has to go red.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
