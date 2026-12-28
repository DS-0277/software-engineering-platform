window.LESSONS.push({
  id: 'helps-and-hurts',
  title: 'Where it helps, where it hurts',
  summary: 'A look at all six phases, without fear and without fairy tales.',
  sections: [
    {
      heading: 'An amplifier',
      html: `
<p>In 2025, the DORA research asked nearly 5,000 people: about <b>90%</b> use AI at work. Most of them feel faster. And measured over many teams, there was <b>more throughput, but less stability</b>. DORA's picture for it: AI is an <b>amplifier</b>. Good tests, small steps, clear rules? Then it helps. Without them, the muddle just grows faster.</p>
<p>The use is uneven, too. In the Stack Overflow survey of 2026, developers used it mostly for writing code in areas they know (67%) and for finding faults (61%). Only 20% used it to bring something live or to run it.</p>
`
    },
    {
      heading: 'Why it\'s like that',
      html: `
<p>A language model produces what <b>usually</b> comes next. From that, you can work out quite a lot:</p>
<ul><li><b>Good:</b> where there are many examples, and you can check it quickly. A form, a test, a translation, an explanation</li><li><b>Weak:</b> where it's about <i>your</i> special case. Nobody on the internet has written that Omar's box contains 12</li><li><b>Dangerous:</b> where a mistake sounds convincing and is only noticed late. Security, money, laws, decisions about architecture</li></ul>
<p>So the most important question isn't "Can AI do that?" but "<b>How will I notice if it's wrong?</b>" Quickly? Then go ahead. Only in half a year? Then do it yourself, or let it only give you ideas.</p>
`,
      tip: 'Don\'t estimate your gain by feeling. Write down for ten tasks: how long did you estimate, how long did it take, including checking and repairing? Many are surprised, in both directions.'
    }
  ],
  exercises: [
    {
      id: 'helps-and-hurts-1',
      title: 'Go ahead, or careful?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Go ahead', 'Careful'],
      items: [
      { text: 'Make 30 invented customers with odd names for the test', bucket: 'Go ahead', why: 'Many examples, checked at a glance' },
      { text: 'Is this contract valid in our country?', bucket: 'Careful', why: 'Sounds convincing, may be wrong, and you\'ll notice it in court' },
      { text: '"Explain to me what this old function does"', bucket: 'Go ahead', why: 'As a first map. You check it against the code' },
      { text: 'Let it decide on the architecture for the next ten years', bucket: 'Careful', why: 'It doesn\'t know Kofi\'s four hours' },
      { text: 'Turn 40 test names into simple English', bucket: 'Go ahead', why: 'Quickly done, quickly checked' },
      { text: 'Let it repair the live database at night', bucket: 'Careful', why: 'Nobody\'s watching, and there\'s no way back' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "AI is an amplifier" mean?', options: ['It makes everything louder', 'It strengthens what\'s there: good habits as well as muddle', 'It replaces weak teams'], answer: 1, explain: 'Without tests and small steps, the muddle grows faster.' },
    { q: 'What\'s the most important question before handing something over?', options: ['How will I notice if it\'s wrong?', 'How long will the answer be?', 'Which model is the newest?'], answer: 0, explain: 'The sooner you notice it, the more you can hand over.' },
    { q: 'Why does it often fail at the special rules of your client?', options: ['Because it doesn\'t like them', 'Because they\'re too short', 'Because they aren\'t written down anywhere where it could have learned them'], answer: 2, explain: 'So write them down: for the helper and for people.' }
  ],
  project:
  {
    id: 'helps-and-hurts-p',
    title: 'Your own measurement',
    instructions: `<p>Take five tasks from this week, with or without AI.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five tasks: estimated, and really needed', placeholder: '...', rows: 4 }, { label: '2. For which one did a helper save time? How do you know?', placeholder: '...', rows: 4 }, { label: '3. For which one did it cost time?', placeholder: '...', rows: 4 }, { label: '4. What went wrong and was only noticed later?', placeholder: '...', rows: 4 }, { label: '5. Your rule: for what will you use it from now on, for what not?', placeholder: '...', rows: 4 }],
    checklist: ['The time for checking is counted', 'One example speaks for it, one against it', 'The rule fits into two sentences'],
    model: `<p><b>Tasks:</b> page for lost tools (est. 3 h, 1.5 h with help), fee for February (1 h, 3 h with help!), printed list (2 h, 2 h without), test data (30 min, 2 min), reading old code (1 h, 20 min).</p>
<p><b>Saved:</b> test data, clearly.</p>
<p><b>Cost:</b> the fee. It had very politely forgotten the leap year.</p>
<p><b>Noticed later:</b> that very thing, by Tom.</p>
<p><b>Rule:</b> for everything that I can check in one minute. Not for money.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
