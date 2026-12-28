window.LESSONS.push({
  id: 'map-of-testing',
  title: 'The map of testing',
  summary: 'Functional, non-functional and specialised kinds.',
  sections: [
    {
      heading: 'Dozens of names, three halls',
      html: `
<p>Smoke test, load test, regression test, contract test ... Nobody can remember that as a list. As a map with three halls, you can:</p>
<ol><li><b>Functional testing: does it do what it should?</b> Unit, integration, system, end-to-end, smoke, sanity, regression, acceptance. (Chapter 20)</li><li><b>Non-functional testing: how well does it do it?</b> Load, stress, spike, endurance, scalability, security, usability, accessibility, compatibility, reliability. (Chapter 21)</li><li><b>Specialised and modern methods:</b> contract tests, visual comparison, mutation, monkey tests, chaos, help from AI. (Chapter 22)</li></ol>
`
    },
    {
      heading: 'The names answer different questions',
      html: `
<p>Why does one test have three names? Because each name answers a different question:</p>
<div class="tbl"><table><tr><th>Question</th><th>Possible answers</th></tr><tr><td><b>What</b> is being checked?</td><td>Function, speed, security, use</td></tr><tr><td><b>How much</b> of it?</td><td>One function, two parts, the whole</td></tr><tr><td><b>What do I know</b> about the inside?</td><td>Nothing (black box), everything (white box)</td></tr><tr><td><b>When</b> and what for?</td><td>After each change, before the start, at the client's</td></tr><tr><td><b>Who</b> does it?</td><td>A machine, Elif, Paul</td></tr></table></div>
<p>"Book a visit in the browser, automatically, before every release" is a functional test, end-to-end, black box, <b>and</b> part of the regression tests. All four at once, no contradiction.</p>
`,
      tip: 'In interviews, people like to ask "What\'s the difference between smoke and regression tests?" Answer with the question behind it: "Is it alive at all?" against "Is everything old still working?"'
    }
  ],
  exercises: [
    {
      id: 'map-of-testing-1',
      title: 'Which hall?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Functional', 'Non-functional', 'Specialised'],
      items: [
      { text: 'Does the customer get their money back 24 hours before?', bucket: 'Functional', why: 'What it does.' },
      { text: 'Does it hold out with 500 visitors at the fair?', bucket: 'Non-functional', why: 'How well it does it.' },
      { text: 'Turn off a server on purpose and watch', bucket: 'Specialised', why: 'Chaos engineering.' },
      { text: 'Can Ben book with his screen reader?', bucket: 'Non-functional', why: 'Accessibility.' },
      { text: 'Does everything old still work after the change?', bucket: 'Functional', why: 'Regression.' },
      { text: 'Change the code a little and see whether a test notices', bucket: 'Specialised', why: 'Mutation testing.' },
      { text: 'Can somebody see other people\'s photos?', bucket: 'Non-functional', why: 'Security.' }
    ]
    },
    {
      id: 'map-of-testing-2',
      title: 'What\'s missing?',
      instructions: `<p>A team has 2,000 unit tests, all green. At the start, the page breaks down with 300 visitors. What was missing?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, bad luck', why: 'The visitors had been invited.' },
      { text: 'More unit tests', why: '3,000 of them wouldn\'t have noticed.' },
      { text: 'A look at the map: nobody had ever been in the second hall', why: 'Many tests of one kind don\'t replace the other kinds.' },
      { text: 'A better programmer', why: 'They did what was asked of them.' }
    ],
      answer: 2,
      explain: 'The map isn\'t there so that you do everything. It\'s there so that you leave things out on purpose, not by accident.'
    }
  ],
  quiz: [
    { q: 'Can one test belong to several kinds?', options: ['No, each has exactly one name', 'Yes, because the names answer different questions', 'Only in large companies'], answer: 1, explain: 'What, how much, what do I know, when, who.' },
    { q: 'What does non-functional testing ask?', options: ['Whether it works', 'How well it works: fast, safe, usable', 'Who wrote it'], answer: 1, explain: 'The function may be right, and still nobody can use it.' },
    { q: 'What is the map good for?', options: ['So that you leave out things on purpose and not by accident', 'So that you do every kind', 'To impress people'], answer: 0, explain: 'No product needs everything.' }
  ],
  project:
  {
    id: 'map-of-testing-p',
    title: 'Your map',
    instructions: `<p>Go through the three halls for your product or for the tool library.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Functional: which three ways through it have to work?', placeholder: '...', rows: 4 }, { label: '2. Non-functional: which two properties count?', placeholder: '...', rows: 4 }, { label: '3. Specialised: is anything worth it?', placeholder: '...', rows: 4 }, { label: '4. What do you leave out on purpose, and why?', placeholder: '...', rows: 4 }, { label: '5. One test, and which names it has', placeholder: '...', rows: 4 }],
    checklist: ['Something from each hall has been considered', 'What\'s left out has a reason', 'The reason isn\'t "no time"'],
    model: `<p><b>Functional:</b> borrow, return, remind.</p>
<p><b>Non-functional:</b> usable for people over 70. Nobody sees addresses of others.</p>
<p><b>Specialised:</b> no. Perhaps comparing pictures of the pages, later.</p>
<p><b>Left out:</b> load tests. 60 members, never more than three at once.</p>
<p><b>One test:</b> "borrow a drill in the browser": functional, end-to-end, black box, regression.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
