window.LESSONS.push({
  id: 'changing-safely',
  title: 'Changing it safely',
  summary: 'First a fence of tests, then the change.',
  sections: [
    {
      heading: 'The chicken and the egg',
      html: `
<p>Old code often has no tests. To change it safely, you need tests. To be able to test it, you often have to change it. What now?</p>
<p>The way out is called a <b>characterization test</b>. You don't ask "What should it do?", but "<b>What does it do today?</b>" You put something in, look at what comes out, and write exactly that down as the expected result. Even if it looks strange. The test is a fence: if something moves that you hadn't wanted to move, it turns red.</p>
`
    },
    {
      heading: 'If you can\'t get at it at all',
      html: `
<p>Michael Feathers calls places where you can put something in without changing the surroundings <b>seams</b>. Some handy ones:</p>
<ul><li><b>Pull out:</b> take the part with the calculation out into a function of its own, and test that one</li><li><b>Hand in from outside:</b> the clock, the database, the network as an input instead of built in</li><li><b>From far outside:</b> if nothing else works, test the entire program: file in, file out, compare</li><li><b>Put next to it:</b> write the new thing as a new, tested function, and call it from the old code in one line</li></ul>
<p>And always: <b>two separate changes.</b> First tidy up (behaviour stays the same), then change (behaviour becomes different). Never both in one commit.</p>
`,
      tip: 'Leave the place a little tidier than you found it. One name, one test. Not the entire house, otherwise nobody can review your change.'
    }
  ],
  exercises: [
    {
      id: 'changing-safely-1',
      title: 'Changing old code',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Find the place where the change belongs', 'Look for a seam where you can put something in and see what comes out', 'Write tests for what it does today', 'Tidy up just enough for the change to fit in', 'Build the change, with a test of its own', 'Look: did only what was supposed to move move?']
    },
    {
      id: 'changing-safely-2',
      title: 'Your fence shows a fault',
      instructions: `<p>While writing the tests, you notice: with a voucher and a very light parcel, the price can become negative in one case. It's been like that since 2015.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave the test out, it looks silly', why: 'Then you\'ll have forgotten it in a week.' },
      { text: 'Repair it right away, along with the rest', why: 'Then two things have changed, and nobody knows which one caused what.' },
      { text: 'Write it down in the test just as it is, with a note, and ask Omar in a separate ticket', why: 'Perhaps the bookkeeper has been relying on it for years. First ask, then change, one by one.' },
      { text: 'Ignore it', why: 'Now you know about it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a characterization test check?', options: ['What the code should do', 'What the code does today', 'Which character the developer has'], answer: 1, explain: 'It\'s a fence, not a judgement.' },
    { q: 'Why are tidying up and changing kept separate?', options: ['So that you can see what caused a difference', 'Because there\'s more money for it', 'Because Git demands it'], answer: 0, explain: 'First the same behaviour in better order, then the new behaviour.' },
    { q: 'What\'s a seam?', options: ['An ugly place in the code', 'A gap in the tests', 'A place where you can put something in and see the result, without changing the surroundings'], answer: 2, explain: 'For example a clock that\'s handed in from outside.' }
  ],
  project:
  {
    id: 'changing-safely-p',
    title: 'A small fence',
    instructions: `<p>Choose a function without tests that somebody will have to change soon.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which one, and what\'s to be changed?', placeholder: '...', rows: 4 }, { label: '2. Which inputs did you try? What came out?', placeholder: '...', rows: 4 }, { label: '3. What surprised you?', placeholder: '...', rows: 4 }, { label: '4. How do you know that the fence would notice something?', placeholder: '...', rows: 4 }, { label: '5. What did you *not* repair, but write down?', placeholder: '...', rows: 4 }],
    checklist: ['The tests describe today, not how it should be', 'I broke the code once, and a test turned red', 'Tidying and changing are separate'],
    model: `<p><b>Which:</b> the function for overdue days. We'd like Sundays not to count.</p>
<p><b>Tried:</b> 0, 1, 14, 15 days, over the turn of the year, February.</p>
<p><b>Surprise:</b> on the day itself, it says "0 days overdue", in red.</p>
<p><b>Notices:</b> changed 14 to 13, two tests red.</p>
<p><b>Written down:</b> the red zero. Ana says: "I've always wondered."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
