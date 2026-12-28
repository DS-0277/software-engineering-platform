window.LESSONS.push({
  id: 'service-levels',
  title: 'Service levels and support',
  summary: 'Uptime, response time and credits.',
  sections: [
    {
      heading: 'After the launch, somebody has to be there',
      html: `
<p>A <b>support and maintenance agreement</b> says who looks after the product when the project is over. Part of it is the <b>SLA</b> (service level agreement): promises with numbers, and what happens if they aren't kept.</p>
<p>Without it, Rosa calls on Saturday evening. Kofi helps, because he's nice. And the next Saturday, and the next. Until one Saturday he doesn't answer.</p>
`
    },
    {
      heading: 'What has to be clear',
      html: `
<ul><li><b>Uptime:</b> 99.5% <b>per month</b>, and what doesn't count (planned maintenance, faults at the payment service)</li><li><b>How urgent is it?</b> Three or four levels, with examples</li><li><b>Response time:</b> until somebody begins to look at it</li><li><b>Time to repair:</b> until it works again. Promise this very carefully. Better a goal than a guarantee.</li><li><b>When:</b> Tuesday to Saturday from 8 to 18, or day and night?</li><li><b>How</b> a fault is reported, and by whom</li><li><b>Credits:</b> what's paid back if it isn't kept</li></ul>
<div class="tbl"><table><tr><th>Level</th><th>Example</th><th>First answer</th></tr><tr><td>1</td><td>Nobody can book</td><td>1 hour</td></tr><tr><td>2</td><td>Labels don't print, writing by hand works</td><td>4 hours</td></tr><tr><td>3</td><td>A date looks odd</td><td>2 working days</td></tr></table></div>
`
    },
    {
      heading: 'Three letters that are often mixed up',
      html: `
<ul><li><b>SLI</b> (indicator): what is measured. "Share of pages that load."</li><li><b>SLO</b> (objective): your own goal. "99.8%."</li><li><b>SLA</b> (agreement): what you promise the client. "99.5%."</li></ul>
<p>The goal inside is stricter than the promise outside. So you notice it before the client does.</p>
<p>And one more rule: <b>don't promise more than your suppliers do.</b> If your hosting company promises 99.5%, you can't promise 99.9% on top of it.</p>
`,
      tip: 'Let the client choose between two or three packages with prices. "Day and night" sounds good until it says $1,900 a month beside it.'
    }
  ],
  exercises: [
    {
      id: 'service-levels-1',
      title: '"Everything is urgent"',
      instructions: `<p>In the first month, every report comes with "Level 1!!!". Even the wrong colour of a button. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the examples in the agreement together: "What stops working because of it?" Then set the level together.', why: 'The definition does the work.' },
      { text: 'Charge more', why: 'The next step, perhaps. Not the first one.' },
      { text: 'Treat everything as level 1', why: 'Then nothing is urgent any more.' },
      { text: 'Ignore the exclamation marks', why: 'Then Rosa is annoyed, and rightly so.' }
    ],
      answer: 0,
      explain: 'Levels need examples from the client\'s daily work, not general words.'
    },
    {
      id: 'service-levels-2',
      title: 'Which level?',
      instructions: `<p>Clinic hours: Tuesday to Saturday.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Level 1', 'Level 2', 'Level 3'],
      items: [
      { text: 'On Saturday at 10, nobody can book, and the desk is empty', bucket: 'Level 1', why: 'Everything stands still.' },
      { text: 'Labels aren\'t printed any more. Paul writes by hand', bucket: 'Level 2', why: 'It hurts, but it goes on.' },
      { text: 'In the email it says "1 visits"', bucket: 'Level 3', why: 'Not nice, that\'s all.' },
      { text: 'Strangers can see customers\' photos', bucket: 'Level 1', why: 'At once, also at night.' },
      { text: 'Photos take a minute to load', bucket: 'Level 2', why: 'Work is slowed down.' },
      { text: 'The logo on the start page is a little blurred', bucket: 'Level 3', why: 'On Tuesday.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does response time in an SLA mean?', options: ['When it\'s repaired', 'When somebody begins to deal with it', 'How fast the page loads'], answer: 1, explain: 'Time to repair is another number, and much harder to promise.' },
    { q: 'Your hosting company promises 99.5%. What can you promise?', options: ['100%', '99.99%', 'At most about the same, better a little less'], answer: 2, explain: 'Your promise stands on theirs.' },
    { q: 'What\'s the difference between SLO and SLA?', options: ['The SLO is your own goal, the SLA is what you promise the client', 'One is in English', 'There is none'], answer: 0, explain: 'The own goal is stricter, so that you notice it first.' }
  ],
  project:
  {
    id: 'service-levels-p',
    title: 'A support agreement for the clinic',
    instructions: `<p>Write the most important points on one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is looked after, and what isn\'t?', placeholder: '...', rows: 4 }, { label: '2. When, and how are faults reported?', placeholder: '...', rows: 4 }, { label: '3. Three levels with examples and response times', placeholder: '...', rows: 4 }, { label: '4. Uptime, and what doesn\'t count', placeholder: '...', rows: 4 }, { label: '5. Price per month, how many hours are in it, and how can it be ended?', placeholder: '...', rows: 4 }],
    checklist: ['The examples come from Paul\'s daily work', 'I\'d be able to keep it on my holiday', 'New wishes aren\'t support'],
    model: `<p><b>Looked after:</b> web page, server, front desk program, updates. <b>Not:</b> the computer, the printer, the internet, new functions.</p>
<p><b>When:</b> Tuesday to Saturday, 8 to 18. By telephone for level 1, otherwise by form.</p>
<p><b>Levels:</b> 1: nobody can book: 1 hour. 2: something important is slow or has a way around it: 4 hours. 3: everything else: 2 working days.</p>
<p><b>Uptime:</b> 99.5% a month. Not counted: maintenance on Sunday nights, announced three days before.</p>
<p><b>Price:</b> $450 a month, 5 hours included. Can be ended with three months' notice.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
