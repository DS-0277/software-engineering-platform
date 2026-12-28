window.LESSONS.push({
  id: 'behaviour-tests',
  title: 'Behaviour-driven testing',
  summary: 'Given, when, then: examples that people read and tools run.',
  sections: [
    {
      heading: 'A sentence that\'s also a test',
      html: `
<p>In Lesson 5.6 you wrote examples with Rosa:</p>
<p>\`\`<code> Given a visit tomorrow at 14:00 When Karim cancels today at 13:00 Then he gets $25 back </code>\`\`</p>
<p><b>Behaviour-driven development</b> (BDD) goes one step further: a tool like Cucumber (or Playwright with an add-on) <b>runs</b> this sentence. Behind each kind of sentence is a small piece of code (a step), and it can be used again and again.</p>
<p>What's the point? Rosa can read what is tested. And the sentence can never get out of date without somebody noticing: it would turn red.</p>
`
    },
    {
      heading: 'Good sentences, bad sentences',
      html: `
<div class="tbl"><table><tr><th>Bad</th><th>Good</th></tr><tr><td>When I click on <code>#btn-42</code> and wait 3 seconds</td><td>When Karim cancels the visit</td></tr><tr><td>Then the field <code>refund</code> is 2500</td><td>Then he gets $25 back</td></tr><tr><td>14 lines with six times "And"</td><td>One idea, three to five lines</td></tr></table></div>
<p><b>What</b>, not how. If the button moves, the sentence doesn't change, only the step behind it.</p>
`
    },
    {
      heading: 'When is it worth it?',
      html: `
<p>When people like Rosa <b>really read</b> it. If only developers read the sentences, they're extra work without a use, and ordinary tests with good names are enough. The conversation about the examples is always worth it. The tool isn't always.</p>
`,
      tip: 'Collect the examples together, three people, half an hour: somebody who wants it, somebody who builds it, somebody who tests it. That\'s called "Three Amigos".'
    }
  ],
  exercises: [
    {
      id: 'behaviour-tests-1',
      title: 'Good or bad scenario?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'When Ada books with one hand', bucket: 'Good', why: 'What somebody does.' },
      { text: 'When the div "slot-3" receives a click event', bucket: 'Bad', why: 'How it\'s built.' },
      { text: 'Then the slot is no longer offered', bucket: 'Good', why: 'A visible result.' },
      { text: 'Then everything works', bucket: 'Bad', why: 'What exactly?' },
      { text: 'Given the server is running and the database has started and ...', bucket: 'Bad', why: 'That doesn\'t belong in there.' },
      { text: 'Given 14 visits on Tuesday', bucket: 'Good', why: 'A clear start, with a number.' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a behaviour-driven scenario special?', options: ['It\'s always faster', 'People can read it, and a tool can run it', 'It doesn\'t need any code'], answer: 1, explain: 'Behind each kind of sentence there\'s a step.' },
    { q: 'Which line is well written?', options: ['When I click on #btn-42', 'Then the row has the status 3', 'When Karim cancels the visit'], answer: 2, explain: 'What happens, not how it\'s built.' },
    { q: 'When is BDD with a tool not worth it?', options: ['When only developers read the sentences', 'When Rosa reads along', 'Never'], answer: 0, explain: 'Then tests with good names do the same with less work.' }
  ],
  project:
  {
    id: 'behaviour-tests-p',
    title: 'Three scenarios',
    instructions: `<p>Write three scenarios for a rule from your product that somebody without technical knowledge can read.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The normal case', placeholder: '...', rows: 4 }, { label: '2. The edge', placeholder: '...', rows: 4 }, { label: '3. Something that isn\'t allowed', placeholder: '...', rows: 4 }, { label: '4. Which steps are used several times?', placeholder: '...', rows: 4 }, { label: '5. Who will read it?', placeholder: '...', rows: 4 }],
    checklist: ['No word about buttons, fields or databases', 'Each has exactly one "When"', 'Somebody without technical knowledge has read them'],
    model: `<p><b>Normal:</b> Given the drill is free. When Karl borrows it. Then it's his for 14 days.</p>
<p><b>Edge:</b> Given Karl has already borrowed 2 tools. When he borrows the drill. Then he has 3 and can't borrow a fourth.</p>
<p><b>Not allowed:</b> Given Karl hasn't done the course. When he wants to borrow the chainsaw. Then he's told when the next course is.</p>
<p><b>Several times:</b> "Karl borrows ...".</p>
<p><b>Reads it:</b> Ana.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
