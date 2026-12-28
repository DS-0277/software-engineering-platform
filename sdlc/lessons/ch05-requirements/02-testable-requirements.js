window.LESSONS.push({
  id: 'testable-requirements',
  title: 'Writing one that can be tested',
  summary: 'Clear wording, one idea each, and no hidden solution.',
  sections: [
    {
      heading: 'Three rules',
      html: `
<p><b>1. One idea per sentence.</b> "The system saves the photo and sends a message and shows the free times" is three requirements. If one of them fails, is the whole thing wrong?</p>
<p><b>2. A tester must be able to say yes or no.</b> Words like <i>fast, easy, user-friendly, modern, if possible, usually</i> can't be tested. Put in their place what you'd see.</p>
<p><b>3. What, not how.</b> "The system shows a red box" already decides on the design. What's needed is: "The customer notices that the time is taken, before they pay."</p>
`
    },
    {
      heading: 'Two forms that help',
      html: `
<p><b>User story</b>, for the talk: "As a customer, I want to see the free times, so that I needn't call."</p>
<p><b>Acceptance criteria</b>, for the test: "Given that a time is taken, when a customer chooses it, then they see that it's taken, and the next free time."</p>
<p>The first explains what it's for. The second says when it's finished. The <a href="../project-management/index.html">Project Management course</a> practises both in detail.</p>
`,
      tip: 'Let a tester read every requirement with one question: "How would I show that this is wrong?" If they have no idea, rewrite it.'
    }
  ],
  exercises: [
    {
      id: 'testable-requirements-1',
      title: 'Testable or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Testable', 'Not testable'],
      items: [
      { text: 'A booking can be moved up to twice', bucket: 'Testable', why: 'Move it a third time and look.' },
      { text: 'The app looks modern', bucket: 'Not testable', why: 'To whom?' },
      { text: 'After five wrong codes, sign-in is blocked for ten minutes', bucket: 'Testable', why: 'Count and wait.' },
      { text: 'Messages are sent promptly', bucket: 'Not testable', why: 'Promptly is what?' },
      { text: 'Every photo can be deleted by the customer who sent it', bucket: 'Testable', why: 'Try it out, also as somebody else.' },
      { text: 'The system can deal with many users', bucket: 'Not testable', why: 'How many, and what does "deal with" mean?' }
    ]
    },
    {
      id: 'testable-requirements-2',
      title: 'The hidden solution',
      instructions: `<p>"The system stores the opening hours in an Excel file." What does the client probably need?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An Excel file', why: 'Perhaps. But then what for?' },
      { text: 'Tess wants to change the opening hours without asking a developer', why: 'That\'s the need. Excel was only the first way that came to mind.' },
      { text: 'A faster system', why: 'Nobody mentioned speed.' },
      { text: 'A database', why: 'That would be a solution as well, only another one.' }
    ],
      answer: 1,
      explain: 'Behind "in Excel" there is often "I want to do it myself".'
    }
  ],
  quiz: [
    { q: 'What\'s wrong with "The system saves the photo and sends a message"?', options: ['Nothing', 'Two requirements in one sentence', 'It\'s too long'], answer: 1, explain: 'If one works and the other doesn\'t, what\'s the result of the test?' },
    { q: '"The app is easy to use." How do you make it testable?', options: ['Say what you\'d see: "Nine of ten new customers book a visit in under three minutes"', 'Write "very easy"', 'Leave it to the designer'], answer: 0, explain: 'Turn the feeling into something that can be observed.' },
    { q: '"There\'s a red button at the top right." Why is that a poor requirement?', options: ['Red is a bad colour', 'It\'s too short', 'It decides how, before it\'s clear what\'s needed'], answer: 2, explain: 'The design comes in the next phase, and it may find something better.' }
  ],
  project:
  {
    id: 'testable-requirements-p',
    title: 'Make five better',
    instructions: `<p>Look for five unclear sentences: in your own project, in a letter from an office, in the rules of your house. Rewrite them.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five sentences as they are', placeholder: '...', rows: 4 }, { label: '2. Your versions', placeholder: '...', rows: 4 }, { label: '3. For each one: how would you show that it isn\'t fulfilled?', placeholder: '...', rows: 4 }, { label: '4. For which one did you have to ask somebody? What?', placeholder: '...', rows: 4 }],
    checklist: ['One idea each', 'No "should", "fast", "easy"', 'I had to ask at least once'],
    model: `<p><b>House rules:</b> "Bicycles should be put away neatly."</p>
<p><b>Mine:</b> "Bicycles stand in the bicycle room. Nothing stands in the corridor on the ground floor."</p>
<p><b>Shown to be wrong:</b> there's a bicycle in the corridor.</p>
<p><b>I had to ask:</b> may children's bicycles stand in the yard? Nobody knew. Now it's in the rules.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
