window.LESSONS.push({
  id: 'smoke-sanity',
  title: 'Smoke and sanity testing',
  summary: 'Is it alive? Did this change work?',
  sections: [
    {
      heading: 'Two quick looks',
      html: `
<p>You've plugged in a new device. Before you read the manual: is there smoke coming out? That's where the name comes from.</p>
<ul><li><b>Smoke test:</b> broad and shallow. After every new installation: does it start? Can you sign in? Does the page come up? <b>Two minutes.</b> If it fails, nobody goes on testing.</li><li><b>Sanity test:</b> narrow and a bit deeper. After a small change: does <b>this</b> work now, and what's right next to it? Jonas has repaired the refund: cancel once, look at the amount.</li></ul>
<div class="tbl"><table><tr><th></th><th>Smoke</th><th>Sanity</th><th>Regression</th></tr><tr><td>Question</td><td>Is it alive?</td><td>Did this change work?</td><td>Is everything old still working?</td></tr><tr><td>Width</td><td>Everything, very briefly</td><td>One place</td><td>Everything important</td></tr><tr><td>Time</td><td>2 minutes</td><td>5 to 10 minutes</td><td>10 minutes to hours</td></tr><tr><td>When</td><td>After every installation</td><td>After a small change</td><td>Before a release</td></tr></table></div>
`
    },
    {
      heading: 'What makes a good smoke test',
      html: `
<ul><li><b>It touches every layer once:</b> page, API, database, storage, payment (with the test card)</li><li><b>It runs by itself</b> after each installation, and the pipeline stops if it's red</li><li><b>It leaves nothing behind,</b> or marks it: the customer is called <code>smoke-test</code></li><li><b>It also runs on the live system.</b> That's the difference from most other tests.</li></ul>
<p>Little Oak's smoke test is essentially the walking skeleton from Lesson 16.1, a little grown up.</p>
`,
      tip: 'Let the smoke test run every five minutes on the live system. Then it\'s your monitoring as well (Lesson 24.1).'
    }
  ],
  exercises: [
    {
      id: 'smoke-sanity-1',
      title: 'Smoke, sanity or regression?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Smoke', 'Sanity', 'Regression'],
      items: [
      { text: 'Does the start page come up?', bucket: 'Smoke', why: 'Is it alive?' },
      { text: 'Jonas has repaired the label. Does it print properly now?', bucket: 'Sanity', why: 'This one change.' },
      { text: 'All 640 unit tests and the six ways, before the release', bucket: 'Regression', why: 'Everything old.' },
      { text: 'Does the API reach the database?', bucket: 'Smoke', why: 'Alive?' },
      { text: 'New price: is it on the page, in the email and on the bill?', bucket: 'Sanity', why: 'The change and its neighbours.' },
      { text: 'Can Ada still book with one hand, although nobody touched it?', bucket: 'Regression', why: 'Something old.' }
    ]
    },
    {
      id: 'smoke-sanity-2',
      title: 'Smoke test red',
      instructions: `<p>The new version is installed on the test system. The smoke test says: "Sign-in: no answer." Elif was going to test for the whole day. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'She begins with something that works without sign-in', why: 'And has to do it all again on the next version.' },
      { text: 'Stop. The version goes back to the team. Nobody tests anything until it\'s green', why: 'That\'s what it\'s there for.' },
      { text: 'She tests twice as thoroughly', why: 'What, exactly?' },
      { text: 'Switch off the smoke test', why: 'The smoke alarm isn\'t the fire.' }
    ],
      answer: 1,
      explain: 'Two minutes save a whole day. That\'s the best deal in testing.'
    }
  ],
  quiz: [
    { q: 'What is a smoke test?', options: ['A long test of one place', 'A quick, broad check of whether the thing is alive at all', 'A test for smoke alarms'], answer: 1, explain: 'If it\'s red, further testing makes no sense.' },
    { q: 'Jonas repairs one fault. What do you do first?', options: ['Test everything', 'A sanity test: this place and its neighbours', 'Nothing'], answer: 1, explain: 'Narrow, but deeper than a smoke test.' },
    { q: 'When does a smoke test run?', options: ['After every installation, also on the live system', 'Once a year', 'Only on request'], answer: 0, explain: 'It should run by itself.' }
  ],
  project:
  {
    id: 'smoke-sanity-p',
    title: 'Your two minutes',
    instructions: `<p>Write a smoke test for your product (or your kitchen, your bicycle).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. At most six checks, each with what\'s expected', placeholder: '...', rows: 4 }, { label: '2. Which layer does each of them touch?', placeholder: '...', rows: 4 }, { label: '3. How long does it take?', placeholder: '...', rows: 4 }, { label: '4. What happens if it\'s red?', placeholder: '...', rows: 4 }, { label: '5. A sanity test for the last change that you made', placeholder: '...', rows: 4 }],
    checklist: ['Under two minutes in total', 'Each layer is touched once', 'Red has a consequence'],
    model: `<p><b>Bicycle:</b> press the front brake, press the back brake, squeeze both tyres, turn the pedals once, switch on the light. 25 seconds.</p>
<p><b>Layers:</b> brakes, tyres, drive, electricity.</p>
<p><b>Red:</b> I don't ride.</p>
<p><b>Sanity after changing the tube:</b> ride once around the house, squeeze the tyre again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
