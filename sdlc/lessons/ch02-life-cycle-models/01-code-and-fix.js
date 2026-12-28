window.LESSONS.push({
  id: 'code-and-fix',
  title: 'Code and fix',
  summary: 'What happens without a process, and when that is fine.',
  sections: [
    {
      heading: 'Just start',
      html: `
<p>The simplest way to make software has no plan at all: write something, try it, repair it, go on. It's called <b>code and fix</b>.</p>
<p>Everybody works like this now and then. For a small script that renames your holiday photos, it's perfect. A process would take longer than the work.</p>
<p>It has three strengths: you start at once, you see something soon, and nobody waits for a meeting.</p>
`
    },
    {
      heading: 'Where it stops working',
      html: `
<p>The trouble begins when one of these is true:</p>
<ul><li><b>More than one person</b> works on it. Now somebody must know what the other one is doing.</li><li><b>Somebody else depends on it.</b> Then "it works for me" is no longer enough.</li><li><b>It lives longer than you remember.</b> After three months, you're a stranger to your own code.</li><li><b>A mistake hurts somebody.</b> Money, health or private data.</li></ul>
<p>Without a plan you also don't notice that you're lost. There is always something to repair, so it feels like progress.</p>
`
    },
    {
      heading: 'The smallest useful process',
      html: `
<p>You don't have to choose between chaos and a thick folder. Four habits are enough for a small project:</p>
<ol><li>Write in two sentences what it's for and when it's good enough.</li><li>Keep the code in version control, so that you can go back.</li><li>Write one test for everything that would hurt.</li><li>Note why you decided something important.</li></ol>
`,
      tip: '"We don\'t need a process, we\'re only two" is true until the first holiday.'
    }
  ],
  exercises: [
    {
      id: 'code-and-fix-1',
      title: 'Is code and fix good enough here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good enough', 'Too little'],
      items: [
      { text: 'A script that counts words in your essay', bucket: 'Good enough', why: 'Only you use it, only once.' },
      { text: 'A trial that shows whether the camera works in the browser', bucket: 'Good enough', why: 'You throw it away afterwards.' },
      { text: 'The program that charges customers\' cards', bucket: 'Too little', why: 'A mistake costs other people money.' },
      { text: 'A tool that five colleagues use every day', bucket: 'Too little', why: 'They depend on it, and one day you\'re away.' },
      { text: 'A drawing toy for a Sunday afternoon', bucket: 'Good enough', why: 'Have fun.' },
      { text: 'The app in which a hospital writes down allergies', bucket: 'Too little', why: 'A mistake can cost a life.' }
    ]
    },
    {
      id: 'code-and-fix-2',
      title: 'The weekend tool',
      instructions: `<p>Tess wrote a small program that prints price signs. Now all three shops use it, and twice this month the prices were wrong. What is a good next step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Keep it, and add the smallest process: a place for the code, a test for the prices, and a second person who understands it.', why: 'It fits what it has become.' },
      { text: 'Buy a large system for all shops.', why: 'Perhaps one day. The question today is smaller.' },
      { text: 'Stop using it until there\'s a complete plan with six phases.', why: 'Then the shops write by hand for months.' },
      { text: 'Go on repairing each mistake when it appears.', why: 'The next wrong price is already on its way.' }
    ],
      answer: 0,
      explain: 'A program doesn\'t stay small because it began small. When more people depend on it, the process grows too.'
    }
  ],
  quiz: [
    { q: 'When is code and fix a good choice?', options: ['When the budget is small', 'When only you use it, it\'s short-lived, and a mistake doesn\'t hurt anybody', 'When the team is large'], answer: 1, explain: 'Small, short and harmless.' },
    { q: 'What is the sneaky danger of code and fix?', options: ['It\'s forbidden in many countries', 'The code gets too short', 'There\'s always something to repair, so being lost feels like progress'], answer: 2, explain: 'Being busy isn\'t the same as getting closer.' },
    { q: 'Which is part of the smallest useful process?', options: ['Two sentences on what it\'s for and when it\'s good enough', 'A steering committee', 'A signature for every change'], answer: 0, explain: 'The rest can wait until it\'s needed.' }
  ],
  project:
  {
    id: 'code-and-fix-p',
    title: 'From toy to tool',
    instructions: `<p>Think of something that began as a quick solution and then stayed: a spreadsheet, a script, a note on the fridge.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was it at first, and who used it?', placeholder: '...', rows: 4 }, { label: '2. At which moment did it become important? How would you have noticed?', placeholder: '...', rows: 4 }, { label: '3. Which three habits would it need now?', placeholder: '...', rows: 4 }, { label: '4. Which habits would be too much?', placeholder: '...', rows: 4 }],
    checklist: ['I name a moment, not only a feeling', 'At most three habits', 'I also say what it doesn\'t need'],
    model: `<p><b>At first:</b> a spreadsheet for our football team's trips. Only I used it.</p>
<p><b>The moment:</b> when the club began to pay drivers from it. I should have noticed when somebody asked "Which one is the newest version?"</p>
<p><b>Now:</b> one place for the file, one column that checks the sums, one other person who understands it.</p>
<p><b>Too much:</b> a program of our own, a login, meetings about it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
