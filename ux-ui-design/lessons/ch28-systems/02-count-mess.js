window.LESSONS.push({
  id: 'count-mess',
  title: 'Counting the mess',
  summary: 'Listing every button that exists today.',
  sections: [
    {
      heading: '23 buttons',
      html: `
<p>Noor doesn't argue. Noor makes screenshots. Every button on the website, in the app, on the machine, on the staff screens. Printed, cut out, stuck on the wall: <b>23 different ones.</b> Eleven say "Continue" in four spellings. Grace stands in front of it and says quietly: "Oh."</p>
<p>This is called an <b>interface inventory</b>. It's the best beginning for a system, because nobody has to believe you. It's hanging there.</p>
`
    },
    {
      heading: 'How to make an inventory',
      html: `
<ol><li><b>Choose the parts:</b> buttons, fields, headings, colours, icons, messages, distances. Not everything on one day.</li><li><b>Take screenshots</b> from <b>every</b> product, in all states, with the place where you found it.</li><li><b>Sort by the job it does,</b> not by its looks.</li><li><b>Count:</b> how many kinds, how often?</li><li><b>Choose:</b> for each job one, with a reason. The rest gets the note "to be replaced".</li><li><b>Show it.</b> To the people who pay, too.</li></ol>
<p>For colours and sizes, a tool is quicker: there are free ones that read a website's CSS and count, for example "47 colours, 19 font sizes".</p>
`
    },
    {
      heading: 'What the mess costs',
      html: `
<div class="tbl"><table><tr><th></th><th>per year (a rough estimate)</th></tr><tr><td>23 buttons, each drawn, built, tested: 6 hours each</td><td>138 hours, once</td></tr><tr><td>Every change to the look: 23 × 1 hour, 4 times a year</td><td>92 hours</td></tr><tr><td>Passengers who don't recognise the button</td><td>can't be measured this way, but shows up in the test</td></tr></table></div>
<p>Write "estimated" next to it. An honest rough figure convinces more than an exact one that somebody can take apart.</p>
`,
      tip: 'Do the inventory <b>together</b> with developers and somebody from marketing, for an hour, with scissors. Whoever has stuck it up themselves will defend the tidying up later.'
    }
  ],
  exercises: [
    {
      id: 'count-mess-1',
      title: 'What does it cost?',
      instructions: `<p>Work out the hours for the three kinds of parts, before and after. Column E: kinds × hours. In column F, afterwards, only the chosen number is left.</p>`,
      kind: 'sheet',
      sheet: `# Inventory
Part | Kinds today | Kinds after | Hours per kind | Hours today | Hours after
Buttons | 23 | 4 | 6 | |
Fields | 14 | 5 | 8 | |
Messages | 17 | 4 | 5 | |
Total | | | | |`,
      goals: [
      { t: 'Hours today for buttons: 23 × 6', f: function (s, h) { return (+h.v('E2') === 138); } },
      { t: 'Fields and messages too', f: function (s, h) { return (+h.v('E3') === 112 && +h.v('E4') === 85); } },
      { t: 'Hours after, for all three', f: function (s, h) { return (+h.v('F2') === 24 && +h.v('F3') === 40 && +h.v('F4') === 20); } },
      { t: 'The totals: 335 before, 84 after', f: function (s, h) { return (+h.v('E5') === 335 && +h.v('F5') === 84); } }
    ],
      hint: 'E2: <code>=B2*D2</code>, F2: <code>=C2*D2</code>, then fill down. E5: <code>=SUM(E2:E4)</code>.',
      solution: `E2: =B2*D2
fill E2 to E3:E4
F2: =C2*D2
fill F2 to F3:F4
E5: =SUM(E2:E4)
F5: =SUM(F2:F4)`
    },
    {
      id: 'count-mess-2',
      title: 'Making an inventory',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Choose one kind of part, for example buttons', 'Take screenshots from every product, with the place where you found them', 'Sort them by the job they do', 'Choose one solution for each job', 'Show the wall to the others, including the management', 'Replace the old ones step by step']
    },
    {
      id: 'count-mess-3',
      title: 'Marketing loves its orange button',
      instructions: `<p>It's only on the start page, and nobody else uses it. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Throw it out without a word', why: 'Then there\'s trouble, and it comes back by night.' },
      { text: 'Ask what it achieves, and look whether "main" does the job. If there\'s a real reason, it gets a place', why: 'Jobs decide, not taste.' },
      { text: 'Keep it, for the sake of peace', why: 'And the next team asks too.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What do you sort the parts of an inventory by?', options: ['By their colour', 'By the job they do', 'By the date on which somebody drew them, so that the newest ones are at the front'], answer: 1, explain: 'Eleven looks, one job.' },
    { q: 'What\'s the most important effect of the wall with the 23 buttons?', options: ['Everybody sees the problem, without anybody having to argue', 'It looks good in the office', 'The developers can copy the code of the buttons from there without having to look for it'], answer: 0, explain: '"Oh," said Grace.' },
    { q: 'After the inventory, there are four jobs for buttons. How many variants do you need?', options: ['23, so that nobody\'s offended', 'One for each team', 'About four'], answer: 2, explain: 'One solution for each job.' }
  ],
  project:
  {
    id: 'count-mess-p',
    title: 'Your inventory',
    instructions: `<p>Collect one kind of part from a product, all the versions you can find.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which product, which part?', placeholder: '...', rows: 4 }, { label: 'The list: looks, words, place (at least 8)', placeholder: '...', rows: 4 }, { label: 'Which jobs are there? Sort them', placeholder: '...', rows: 4 }, { label: 'Which one do you choose per job, and why?', placeholder: '...', rows: 4 }, { label: 'Whom do you show it to, and what do you say in the first sentence?', placeholder: '...', rows: 4 }],
    checklist: ['I sorted by the job, not by the colour'],
    model: `<p><b>An online shop, messages.</b> 11 found: green bar at the top, green tick by the basket, grey box, red text, red box, orange triangle, ...</p>
<p><b>Jobs:</b> "It worked", "Please note", "It didn't work", "Something's new".</p>
<p><b>Chosen:</b> a box with an icon and a word, in four colours, where it happened.</p>
<p><b>First sentence:</b> "Here are eleven ways in which we say 'saved'."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
