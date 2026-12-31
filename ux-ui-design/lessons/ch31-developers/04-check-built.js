window.LESSONS.push({
  id: 'check-built',
  title: 'Checking what was built',
  summary: 'Comparing the design with the result.',
  sections: [
    {
      heading: '"Looks good!"',
      html: `
<p>Theo sends a link: "Finished!" Noor looks for four seconds, writes "Looks good!" and drinks tea. Three weeks later, Henrik's standing in front of a page with 14-pixel text.</p>
<p>Looking at what has been built is design work. It has a name: <b>design QA</b>. And it needs a method, because our eyes like to see what they expect.</p>
`
    },
    {
      heading: 'How to check',
      html: `
<ol><li><b>Do the task first,</b> not the pixels. Can I buy a ticket?</li><li><b>Then the states:</b> empty, error, offline, long names.</li><li><b>Then real devices:</b> an old phone, a narrow window, night, large text.</li><li><b>Keyboard and screen reader.</b></li><li><b>Only then the look:</b> lay the design and the result next to each other. The inspector shows the numbers.</li></ol>
`
    },
    {
      heading: 'How to write it down',
      html: `
<div class="tbl"><table><tr><th>Not like this</th><th>Like this</th></tr><tr><td>"Colour's wrong"</td><td>"Timetable, 14:00 cancelled: text #d99a7a, agreed <code>--danger</code>. Contrast 2 to 1."</td></tr><tr><td>"Looks strange on my phone"</td><td>"iPhone SE, text at 200%: the price slides under the button. Photo attached."</td></tr></table></div>
<p><b>Place, what is, what it should be, why it matters.</b> And an order:</p>
<ul><li><b>Blocks:</b> somebody can't reach their goal, or it's not accessible.</li><li><b>Disturbs:</b> works, but confuses.</li><li><b>Polish:</b> nice to have. Can wait.</li></ul>
<p>Nobody can do anything with 40 items that are all "important".</p>
`
    },
    {
      heading: 'Do it together',
      html: `
<p>The quickest way is 30 minutes side by side: you point, Theo changes. What takes ten messages in writing takes ten seconds there. And say what's turned out <b>well</b>. Theo has built a fine list, including the state with 200 entries that you'd forgotten.</p>
`,
      tip: 'Sometimes, what\'s been built is <b>better</b> than the design. Then change the design. That\'s not a defeat.'
    }
  ],
  exercises: [
    {
      id: 'check-built-1',
      title: 'The order of the repairs',
      instructions: `<p>Work out what comes first. Value for each find: people affected (1 to 5) × how bad (1 to 5). Column E: value divided by the hours.</p>`,
      kind: 'sheet',
      sheet: `# Finds
Find | People | How bad | Value | Value per hour | Hours
Text 13 instead of 17 | 5 | 3 | | | 0.5
Submit instead of Buy ticket | 5 | 4 | | | 0.5
Contrast of the warning | 4 | 5 | | | 0.5
Corner of the card | 2 | 1 | | | 0.5
Pier missing | 3 | 5 | | | 2`,
      goals: [
      { t: 'Value for the first find: 5 × 3', f: function (s, h) { return (+h.v('D2') === 15); } },
      { t: 'All five values', f: function (s, h) { return (+h.v('D3') === 20 && +h.v('D4') === 20 && +h.v('D5') === 2 && +h.v('D6') === 15); } },
      { t: 'Value per hour for all of them', f: function (s, h) { return (+h.v('E2') === 30 && +h.v('E3') === 40 && +h.v('E4') === 40 && +h.v('E5') === 4 && +h.v('E6') === 7.5); } }
    ],
      hint: 'D2: <code>=B2*C2</code>, E2: <code>=D2/F2</code>, then fill down.',
      solution: `D2: =B2*C2
fill D2 to D3:D6
E2: =D2/F2
fill E2 to E3:E6`
    },
    {
      id: 'check-built-2',
      title: 'You find 40 deviations two days before the launch',
      instructions: `<p>What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Postpone the launch because of the corners', why: 'Nobody has ever missed a ferry because of a corner.' },
      { text: 'Send all 40 to Theo, marked "urgent"', why: 'Then the wrong ten get repaired.' },
      { text: 'Sort them: 4 block, 11 disturb, 25 are polish. The four today, together', why: 'Order beats completeness.' }
    ],
      answer: 2
    },
    {
      id: 'check-built-3',
      title: 'Checking a page',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Do the task from beginning to end', 'Look at the states: empty, error, long', 'Real devices, large text, night', 'Keyboard and screen reader', 'Compare distances, sizes and colours', 'Sort the finds by how bad they are, and go through them together']
    }
  ],
  quiz: [
    { q: 'What do you check first when a page has been built?', options: ['The distances, with a ruler', 'Whether somebody can do the task on it', 'Whether the shadow has exactly the same strength as the shadow in the file with the design'], answer: 1, explain: 'Then states, devices, accessibility, and at the end the look.' },
    { q: 'Which note helps a developer?', options: ['"Somehow, it doesn\'t look right"', '"Please check the colours, sizes, distances and words on all of the pages again"', '"Timetable, cancelled: contrast 2 to 1, agreed 4.5, use <code>--danger</code>"'], answer: 2, explain: 'Place, is, should be, why.' },
    { q: 'What\'s been built is better than your design. What do you do?', options: ['Change the design', 'Have it rebuilt, because it was agreed otherwise', 'Say nothing about it, and hope that nobody else in the team has noticed it'], answer: 0, explain: 'And say thank you.' }
  ],
  project:
  {
    id: 'check-built-p',
    title: 'Check a real page',
    instructions: `<p>Take a page that you've built (Chapter 29), or a stranger's, and check it like Noor.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, which task?', placeholder: '...', rows: 4 }, { label: 'Five finds: place, what is, what it should be, why', placeholder: '...', rows: 4 }, { label: 'Sorted: blocks, disturbs, polish', placeholder: '...', rows: 4 }, { label: 'What was better than expected?', placeholder: '...', rows: 4 }, { label: 'What would you change in the design because of it?', placeholder: '...', rows: 4 }],
    checklist: ['My first find isn\'t about colours'],
    model: `<p><b>Library page, extend a book.</b></p>
<p><b>1. Blocks:</b> after logging in, I'm back at the start page, the book is gone. <b>2. Disturbs:</b> "Prolong loan object". <b>3. Disturbs:</b> button 30 high on the phone. <b>4. Polish:</b> two different blues. <b>5. Blocks:</b> no focus to be seen in the menu.</p>
<p><b>Better:</b> the search also finds words with typing mistakes.</p>
<p><b>In the design:</b> state "Extended until ..." was never drawn.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
