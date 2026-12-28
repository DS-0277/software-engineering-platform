window.LESSONS.push({
  id: 'test-data',
  title: 'Test data and environments',
  summary: 'Realistic, private and repeatable.',
  sections: [
    {
      heading: 'With what do you test?',
      html: `
<p>"We just take a copy of the real data." That's quickly done, and nearly always wrong. In the test system, everybody can look around: testers, developers, helpers from outside. Suddenly 1,900 addresses are lying about, and a test sends real reminders to Mrs. Yilmaz.</p>
<p>Three good ways:</p>
<ol><li><b>Invented by hand:</b> Karim, Ada, Ben. Few, but each has a point: one with 40 plants, one without an email, one with a very long name.</li><li><b>Generated:</b> a program invents 10,000 customers, with a fixed starting number (seed), so that they're the same ones every time.</li><li><b>Made anonymous:</b> real data in which nothing can be traced back to a person. That's harder than it looks.</li></ol>
`
    },
    {
      heading: 'Replacing names isn\'t enough',
      html: `
<p>"63 years old, Mill Lane, 40 plants, comes on Tuesdays": everybody in town knows who that is, without a name. Data that together point to one person are personal data, too. When in doubt: generate instead of anonymising.</p>
`
    },
    {
      heading: 'Environments',
      html: `
<div class="tbl"><table><tr><th>Environment</th><th>What for</th><th>Data</th></tr><tr><td><b>Local</b></td><td>Every developer on their own</td><td>Invented, a handful</td></tr><tr><td><b>Test</b></td><td>Elif, Paul, automatic tests</td><td>Generated, reset every night</td></tr><tr><td><b>Staging</b></td><td>As similar to the real one as possible, last rehearsal</td><td>Generated, large amounts</td></tr><tr><td><b>Live</b></td><td>Real customers</td><td>Real</td></tr></table></div>
<p>The rule that prevents the worst: <b>the test system can't send real emails and can't touch real money.</b> Not "shouldn't", but <b>can't</b>: other keys, a mail catcher.</p>
`,
      tip: 'Give the test system another colour at the top edge of the page. Then nobody cancels real visits in the belief that it\'s only a test. (It has happened.)'
    }
  ],
  exercises: [
    {
      id: 'test-data-1',
      title: 'Is that good test data?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'A customer called "O\'Brien-Müller 你好"', bucket: 'Good', why: 'Finds four faults at once.' },
      { text: 'A copy of the live database on Jonas\'s laptop', bucket: 'Bad', why: '1,900 real people.' },
      { text: '10,000 generated customers with a fixed starting number', bucket: 'Good', why: 'The same tomorrow.' },
      { text: 'test1, test2, asdf', bucket: 'Bad', why: 'Nobody can tell what they\'re for.' },
      { text: 'One visit on every edge: 23, 24 and 25 hours away', bucket: 'Good', why: 'Made for the rule.' },
      { text: '"Whatever\'s in there at the moment"', bucket: 'Bad', why: 'The test is red tomorrow and nobody knows why.' }
    ]
    },
    {
      id: 'test-data-2',
      title: 'A fault that only happens with real data',
      instructions: `<p>For one customer, the list stays empty. In the test system, everything works. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the log, find out what\'s special about this customer, and make an invented one with the same peculiarity', why: 'It turns out: the name of the plant begins with a space.' },
      { text: 'Ask the customer for their password', why: 'Never. Not even politely.' },
      { text: 'Write "can\'t be repeated"', why: 'It happens to the customer every day.' },
      { text: 'Copy the live data to your laptop', why: 'All 1,900 because of one?' }
    ],
      answer: 0,
      explain: 'You don\'t need the person, only the peculiarity. And then you\'ve got a test for it as well.'
    }
  ],
  quiz: [
    { q: 'What is wrong with a copy of the real data?', options: ['It\'s too small', 'Personal data end up in places where they don\'t belong', 'Nothing'], answer: 1, explain: 'And one day a test sends real emails.' },
    { q: 'Why does a data generator get a fixed starting number?', options: ['So that the same data are made every time', 'For good luck', 'To encrypt them'], answer: 0, explain: 'Then a red test can be repeated.' },
    { q: 'How do you make sure that tests send no real emails?', options: ['By asking everybody to be careful', 'By testing at night', 'The test system technically can\'t: a mail catcher, other keys'], answer: 2, explain: '"Can\'t" is better than "mustn\'t".' }
  ],
  project:
  {
    id: 'test-data-p',
    title: 'Your cast',
    instructions: `<p>Put together a small cast of invented people and things for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five invented people, each with a peculiarity', placeholder: '...', rows: 4 }, { label: '2. Five things or cases on the edges', placeholder: '...', rows: 4 }, { label: '3. How do they come back after each test?', placeholder: '...', rows: 4 }, { label: '4. How do you prevent real emails and real payments?', placeholder: '...', rows: 4 }, { label: '5. What in your real data points to one person, even without a name?', placeholder: '...', rows: 4 }],
    checklist: ['Everybody in the team knows the names', 'Nobody in it is real', 'The test system can\'t do any harm'],
    model: `<p><b>People:</b> Ana Edge (exactly 3 tools), Bo Noemail, Çağla Özgür-Smith (letters), Old Karl (member since 1961), Dora Blocked.</p>
<p><b>Things:</b> drill (free), saw (in repair), ladder (14 days today), tent (15 days), "Bohrmaschine (groß) with 60 letters".</p>
<p><b>Back:</b> before each test, the tables are emptied and filled.</p>
<p><b>Prevent:</b> mail catcher, no live key.</p>
<p><b>Points to somebody:</b> "chainsaw, every Saturday, Hill Street". Everybody knows.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
