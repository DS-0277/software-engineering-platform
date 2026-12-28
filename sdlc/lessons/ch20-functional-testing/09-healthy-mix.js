window.LESSONS.push({
  id: 'healthy-mix',
  title: 'A healthy mix',
  summary: 'How many tests of each kind: the pyramid and other shapes.',
  sections: [
    {
      heading: 'The pyramid',
      html: `
<p>How many tests of which kind? The oldest answer is a picture: the <b>test pyramid</b>.</p>
<ul><li><b>At the bottom, many</b> unit tests: fast, cheap, exact</li><li><b>In the middle, some</b> integration tests: slower, for the seams</li><li><b>At the top, few</b> end-to-end tests: slow, for the most important ways</li></ul>
<p>The further up, the closer to real life, but the slower, more expensive and more fragile.</p>
`
    },
    {
      heading: 'Other shapes',
      html: `
<ul><li><b>Trophy:</b> most in the middle. Fits when the code is mainly joining things together (pages with databases), and there are few calculations of its own.</li><li><b>Honeycomb:</b> hardly any at the top and bottom, many in the middle. For many small services.</li><li><b>Ice cream cone:</b> nearly everything by hand or in the browser. Not a goal, but something that happens if nobody pays attention.</li></ul>
<p>The shape isn't a law. The idea behind it always holds: <b>test each thing at the lowest level that can find the fault.</b></p>
`
    },
    {
      heading: 'Little Oak\'s mix',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Number</th><th>Time</th><th>On every change?</th></tr><tr><td>Unit</td><td>640</td><td>8 seconds</td><td>Yes</td></tr><tr><td>Integration</td><td>85</td><td>3 minutes</td><td>Yes</td></tr><tr><td>End-to-end</td><td>6</td><td>9 minutes</td><td>Yes</td></tr><tr><td>By hand: exploring</td><td>60 minutes</td><td></td><td>Before each release</td></tr></table></div>
`,
      tip: 'When an end-to-end test finds a fault, ask: "Which smaller test could have found it?" Write that one as well. That\'s how the pyramid grows from below.'
    }
  ],
  exercises: [
    {
      id: 'healthy-mix-1',
      title: 'At which level?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bottom', 'Middle', 'Top'],
      items: [
      { text: 'Refund for 23.9 hours', bucket: 'Bottom', why: 'A calculation.' },
      { text: 'Is the booking in the database after a restart?', bucket: 'Middle', why: 'Needs a real database.' },
      { text: 'Karim books and pays, Paul sees it', bucket: 'Top', why: 'The whole way.' },
      { text: 'Name with 80 letters', bucket: 'Bottom', why: 'One function.' },
      { text: 'The API answers 403 if Ada asks for Karim\'s photo', bucket: 'Middle', why: 'API with rights and data.' },
      { text: 'Which days are shown in grey?', bucket: 'Bottom', why: 'A list in, a list out.' }
    ]
    },
    {
      id: 'healthy-mix-2',
      title: 'The boss wants numbers',
      instructions: `<p>"How many tests do we need?" asks Mira. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"As many as possible."', why: 'Each one wants to be looked after.' },
      { text: '"So many that we dare to go live on a Friday afternoon. At the moment, we don\'t trust ourselves with the front desk without internet. That\'s where something\'s missing."', why: 'It\'s about trust, not about a number.' },
      { text: '"None, we have Elif."', why: 'Elif is one person.' },
      { text: '"1,000."', why: 'Why not 900?' }
    ],
      answer: 1,
      explain: 'The purpose of tests is that you can change something without fear.'
    }
  ],
  quiz: [
    { q: 'What does the test pyramid say?', options: ['Many small fast tests, few large slow ones', 'Few small ones, many large ones', 'The same number of each'], answer: 0, explain: 'Fast and exact at the bottom, close to life at the top.' },
    { q: 'What is an "ice cream cone"?', options: ['A good goal', 'Too many tests at the top and hardly any at the bottom', 'A kind of load test'], answer: 1, explain: 'Slow, expensive and fragile. It happens by itself.' },
    { q: 'At which level should a case be tested?', options: ['As high as possible', 'At all of them', 'At the lowest one that can find the fault'], answer: 2, explain: 'There it\'s fast, and says exactly where.' }
  ],
  project:
  {
    id: 'healthy-mix-p',
    title: 'Your shape',
    instructions: `<p>Look at the tests of your product, or plan them.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many of each kind are there now?', placeholder: '...', rows: 4 }, { label: '2. Draw the shape. What does it look like?', placeholder: '...', rows: 4 }, { label: '3. How long do they take, how often are they wrong?', placeholder: '...', rows: 4 }, { label: '4. What don\'t you trust yourself with?', placeholder: '...', rows: 4 }, { label: '5. The next three tests, and at which level', placeholder: '...', rows: 4 }],
    checklist: ['Each new test sits as low as possible', 'The next one is for what you\'re most worried about', 'The shape fits your product'],
    model: `<p><b>Now:</b> 40 unit, 5 with a database, 4 in the browser.</p>
<p><b>Shape:</b> a slim pyramid.</p>
<p><b>Time:</b> one minute, plus three at night. One was flaky and has been repaired.</p>
<p><b>Don't trust:</b> changing the database when there are real loans in it.</p>
<p><b>Next:</b> 1. update with old data (middle). 2. fine over a change of year (bottom). 3. the same update, backwards (middle).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
