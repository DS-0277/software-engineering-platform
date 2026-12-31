window.LESSONS.push({
  id: 'linking-screens',
  title: 'Linking the screens',
  summary: 'A clickable booking.',
  sections: [
    {
      heading: 'From pictures to a way',
      html: `
<p>You have five wireframes. Now they get <b>links</b>: "If somebody clicks here, they get there." In Figma this is called <i>prototype mode</i>. You drag a line from the button to the next screen. On our design board, you give a part the property <code>to</code>, with the name of the target.</p>
<p>That's all. And it feels like an app.</p>
`
    },
    {
      heading: 'What to think of',
      html: `
<ol><li><b>Every screen has a way back.</b> People go wrong. If they can't get back in a prototype, you have to help, and the test is over.</li><li><b>More than one right way.</b> Some click the row, others the word in it. Link the whole row.</li><li><b>Don't forget the unhappy path</b> if it belongs to the question: "What do they do when the 10:15 is full?"</li><li><b>Name the screens</b> ("3. Pay"). When you take notes, you'll write "got stuck at 3".</li></ol>
`
    },
    {
      heading: 'Reality in small doses',
      html: `
<p>Design tools can do much more: transitions, menus that open, values that are remembered, sums that add up. That's tempting. Ask each time: "Does somebody need this in order to believe the scenery?" A ticket that says "2 adults" although I chose one disturbs more than a missing animation.</p>
`,
      tip: 'Before each test, go through the prototype on the device on which it\'s going to be tested. Something\'s always missing.'
    }
  ],
  exercises: [
    {
      id: 'linking-screens-1',
      title: 'Link the booking',
      instructions: `<p>Four screens without links. Connect them, so that a person gets to the ticket, and can also go back. Choose a button and fill in <code>to</code>: the names are <code>s</code>, <code>who</code>, <code>pay</code>, <code>done</code>.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="1. Times"
  t text "To Rowan, today" size=22 weight=700
  a button "09:00, 40 places" kind=second w=fill
who frame w=340 pad=16 gap=12 title="2. Who"
  wt text "1 adult, $15" size=22 weight=700
  w2 button "On to paying" kind=main w=fill
  w3 button "Back" kind=quiet w=fill
pay frame w=340 pad=16 gap=12 title="3. Pay"
  pt text "Pay $15" size=22 weight=700
  p2 button "Pay $15" kind=main w=fill
  p3 button "Back" kind=quiet w=fill
done frame w=340 pad=16 gap=12 title="4. Ticket"
  dt text "09:00 from pier 1" size=26 weight=700`,
      can: { a: ['to'], w2: ['to'], w3: ['to'], p2: ['to'], p3: ['to'] },
      goals: [
      { t: 'The way to the ticket is complete', f: function (s, h) { return (h.p('a', 'to') === 'who' && h.p('w2', 'to') === 'pay' && h.p('p2', 'to') === 'done'); } },
      { t: 'From "Who", there\'s a way back to the times', f: function (s, h) { return (h.p('w3', 'to') === 's'); } },
      { t: 'From paying, it goes back to "Who" and not to the beginning', f: function (s, h) { return (h.p('p3', 'to') === 'who'); } }
    ],
      hint: '"Back" means: one step, not to the very beginning.',
      solution: `a to=who
w2 to=pay
w3 to=s
p2 to=done
p3 to=who`
    },
    {
      id: 'linking-screens-2',
      title: 'Somebody clicks on something that isn\'t linked',
      instructions: `<p>What should happen in the prototype?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing', why: 'The person thinks they did something wrong.' },
      { text: 'A short message: "This isn\'t built yet. What did you expect here?"', why: 'Honest, and at the same time a good question.' },
      { text: 'Lead them to the right screen automatically', why: 'Then you never find out that they were lost.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s a link in a prototype?', options: ['A line of code', 'The information where a click leads', 'The address under which the prototype can be opened on the internet'], answer: 1, explain: 'In Figma: a line from the button to the screen.' },
    { q: 'Why does every screen need a way back?', options: ['It looks more complete', 'So that you can show it to the client more quickly', 'So that you don\'t have to help when people go wrong'], answer: 2, explain: 'As soon as you help, you no longer know whether they\'d have found it.' },
    { q: 'What do you leave out?', options: ['Animations that nobody needs to believe it', 'The texts', 'The way for the task that you want to test with people'], answer: 0, explain: 'As much reality as the question needs.' }
  ],
  project:
  {
    id: 'linking-screens-p',
    title: 'Your clickable prototype',
    instructions: `<p>Link your wireframes: on paper with numbers, or in a tool of your choice (Chapter 26 shows Figma).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which task should be possible with it?', placeholder: '...', rows: 4 }, { label: 'Your screens with numbers and names', placeholder: '...', rows: 4 }, { label: 'The links: from where to where?', placeholder: '...', rows: 4 }, { label: 'Which way back did you forget at first?', placeholder: '...', rows: 4 }],
    checklist: ['I went through it on the device on which it\'ll be tested', 'Every screen has a way back'],
    model: `<p><b>Task:</b> see whose turn it is, and say that it's done.</p>
<p><b>Screens:</b> 1. This week. 2. Done? 3. Thanks. 4. All weeks.</p>
<p><b>Links:</b> 1, tap on the name: 2. 2 "Yes, it's outside": 3. 2 "Not yet": 1. 1 "All weeks": 4. 3 "Fine": 1.</p>
<p><b>Forgotten:</b> from 4 there was no way back. Sam was caught in it for a whole minute.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
