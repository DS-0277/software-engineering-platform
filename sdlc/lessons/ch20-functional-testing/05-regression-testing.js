window.LESSONS.push({
  id: 'regression-testing',
  title: 'Regression testing',
  summary: 'Did we break something old? What to run again, and tests that fail at random.',
  sections: [
    {
      heading: 'One step forward, one step back',
      html: `
<p>A regression is something that <b>used to work</b> and is broken after a change. For customers, that's the worst kind of fault: "But it worked yesterday!"</p>
<p>Regression tests aren't a kind of their own. They're <b>the tests that you already have</b>, run again. That's only possible if they run by themselves. By hand, nobody does it a hundred times.</p>
`
    },
    {
      heading: 'Not everything, every time',
      html: `
<p>When it takes too long, you choose:</p>
<ul><li><b>By what's changed:</b> only the tests for the affected parts (tools can find that out)</li><li><b>By risk:</b> the most important always, the rest at night</li><li><b>In parallel:</b> four machines, a quarter of the time</li></ul>
<p>And always: every repaired bug adds a test. That's how the collection grows exactly where it's needed.</p>
`
    },
    {
      heading: 'Flaky tests',
      html: `
<p>A <b>flaky test</b> is sometimes green, sometimes red, without anything having changed. The usual reasons: fixed waiting times, tests that depend on each other, the real clock, chance, a slow network.</p>
<p>One flaky test spoils all the others. After two weeks, everybody presses "again" without looking, even when it's a real fault.</p>
<p><b>The rule:</b> on the day it's noticed, it goes into quarantine (runs, but doesn't block), with a ticket. Within a week it's repaired or deleted.</p>
`,
      tip: 'Run a new end-to-end test 50 times in a row before you add it to the pipeline. If it fails once, it isn\'t finished.'
    }
  ],
  exercises: [
    {
      id: 'regression-testing-1',
      title: 'Why is it flaky?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Waiting', 'Order', 'Clock'],
      items: [
      { text: '"Wait 2 seconds, then click"', bucket: 'Waiting', why: 'On a slow day it takes 2.1.' },
      { text: 'Only green if test 7 ran before', bucket: 'Order', why: 'It needs the data of test 7.' },
      { text: 'Red on 29 February and at midnight', bucket: 'Clock', why: 'Hand in the time.' },
      { text: 'Red when the server is busy', bucket: 'Waiting', why: 'Wait for the thing, not for the time.' },
      { text: 'Green alone, red together with others', bucket: 'Order', why: 'They share a customer.' },
      { text: 'Red since the clocks changed', bucket: 'Clock', why: 'A classic.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a regression?', options: ['Something that used to work and is broken after a change', 'A new function', 'A slow page'], answer: 0, explain: 'Therefore the old tests run again.' },
    { q: 'What do you do with a flaky test?', options: ['Start it again until it\'s green', 'Quarantine at once, then repair or delete it soon', 'Ignore it'], answer: 1, explain: 'Otherwise nobody believes in red any more.' },
    { q: 'The tests take 70 minutes. What\'s the best first step?', options: ['Run them once a month', 'Test nothing', 'Run them in parallel, and replace slow tests by smaller ones where possible'], answer: 2, explain: 'Quick for each change, thorough at night.' }
  ],
  project:
  {
    id: 'regression-testing-p',
    title: 'Your regression plan',
    instructions: `<p>What runs when in your product?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. On every change', placeholder: '...', rows: 4 }, { label: '2. Every night', placeholder: '...', rows: 4 }, { label: '3. Before a release', placeholder: '...', rows: 4 }, { label: '4. Which bug came back once? Is there a test for it now?', placeholder: '...', rows: 4 }, { label: '5. Your rule for flaky tests', placeholder: '...', rows: 4 }],
    checklist: ['What runs on every change takes less than 15 minutes', 'Every repaired bug has a test', 'Flaky tests have a deadline'],
    model: `<p><b>Every change:</b> smoke, 40 unit tests, 5 with a database. One minute.</p>
<p><b>Every night:</b> the four ways in the browser, in three browsers.</p>
<p><b>Before a release:</b> Ana borrows and returns a real tool.</p>
<p><b>Came back:</b> the reminder on the wrong day, twice. Now there are two tests, one for each change of clocks.</p>
<p><b>Flaky:</b> quarantine at once, one week, then repair or delete.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
