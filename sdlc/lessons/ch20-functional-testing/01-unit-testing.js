window.LESSONS.push({
  id: 'unit-testing',
  title: 'Unit testing',
  summary: 'One small piece alone, and stand-ins for the rest.',
  sections: [
    {
      heading: 'The smallest test',
      html: `
<p>A <b>unit test</b> checks one small piece on its own: a function, a rule, a class. No database, no network, no browser. That's why it takes milliseconds, and you can have hundreds of them.</p>
<p>Most tests have three parts, called <b>arrange, act, assert</b>:</p>
<p>\`\`<code> test('a member pays 10% less', () =&gt; {   const visit = { cents: 2500, member: true };   // arrange: what's there?   const price = priceOf(visit);                  // act: what happens?   expect(price).toBe(2250);                      // assert: what must come out? }); </code>\`\`</p>
`
    },
    {
      heading: 'Stand-ins for the rest',
      html: `
<p>What if the function sends an email? You don't want to send 640 emails with every run. So you give it a <b>stand-in</b> (test double):</p>
<ul><li>A <b>stub</b> gives fixed answers: "The weather is always sunny"</li><li>A <b>fake</b> really works, just simpler: a list instead of a database</li><li>A <b>mock</b> also writes down how it was called, and you check that</li></ul>
<p>Careful with too many mocks: then you're only testing whether your code calls your own inventions. For the seams there are integration tests, in the next lesson.</p>
`,
      tip: 'If a function is hard to test, that\'s a message about the function. Usually it does two things at once: calculating and talking to the outside world. Separate them.'
    }
  ],
  exercises: [
    {
      id: 'unit-testing-1',
      title: 'Unit test or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Unit', 'Not'],
      items: [
      { text: 'Is the 1 January 2028 a Saturday?', bucket: 'Unit', why: 'A pure calculation.' },
      { text: 'Does the booking arrive in the database?', bucket: 'Not', why: 'Two parts work together.' },
      { text: 'Is a name with 60 letters shortened?', bucket: 'Unit', why: 'One function.' },
      { text: 'Can Paul print a label?', bucket: 'Not', why: 'A whole system with hardware.' },
      { text: 'Does the rule refuse the 15th visit of a day?', bucket: 'Unit', why: 'Give it a list of 14, done.' }
    ]
    },
    {
      id: 'unit-testing-2',
      title: 'Testing time',
      instructions: `<p><code>isOpenNow()</code> asks the clock of the computer. The test is green in the daytime, and red at night. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the test', why: 'Then nobody watches over it.' },
      { text: 'Set the clock of the computer', why: 'And then every other program goes crazy.' },
      { text: 'Only run it in the daytime', why: 'The pipeline runs at night too.' },
      { text: 'Give the time to the function: isOpen(now). Then the test decides what time it is', why: 'What comes from outside should come in from outside.' }
    ],
      answer: 3,
      explain: 'Clock, chance and network don\'t belong inside a rule. Hand them in, and everything can be tested.'
    }
  ],
  quiz: [
    { q: 'What does a unit test avoid?', options: ['Database, network and other parts', 'Expected results', 'Names'], answer: 0, explain: 'That\'s why it\'s fast and can stand alone.' },
    { q: 'What is a stub?', options: ['A broken test', 'A stand-in that gives fixed answers', 'A short comment'], answer: 1, explain: 'So the test doesn\'t depend on the outside world.' },
    { q: 'A test is red only at night. Why?', options: ['The computer is tired', 'The code asks the clock itself instead of being given the time', 'Nobody knows'], answer: 1, explain: 'Hand in time, chance and network from outside.' }
  ],
  project:
  {
    id: 'unit-testing-p',
    title: 'Tests for a rule',
    instructions: `<p>Write unit tests for a rule in your product. Words are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule', placeholder: '...', rows: 4 }, { label: '2. Four to six tests: arrange, act, assert', placeholder: '...', rows: 4 }, { label: '3. What comes from outside (time, chance, network), and how do you hand it in?', placeholder: '...', rows: 4 }, { label: '4. Three faults that somebody could build in. Which test notices them?', placeholder: '...', rows: 4 }],
    checklist: ['The names are sentences about the product', 'Each test can run alone', 'There\'s an edge in it'],
    model: `<p><b>Rule:</b> the fine is 50 cents a day, at most $10.</p>
<p><b>Tests:</b> returned on time: 0. One day late: 50. 20 days: 1000. 21 days: still 1000. Not returned yet: calculates up to today.</p>
<p><b>From outside:</b> today's date, as a value.</p>
<p><b>Faults:</b> no maximum (test 4). Day of return counted twice (test 2). Negative if too early (add a test!).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
