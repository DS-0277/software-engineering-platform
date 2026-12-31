window.LESSONS.push({
  id: 'phone-tables',
  title: 'Tables on a phone',
  summary: 'What to keep and what to fold.',
  sections: [
    {
      heading: '9 columns, 6 centimetres',
      html: `
<p>Sunil looks at the sailing plan on a phone, standing on the quay in the rain. The table with nine columns has shrunk to ant size. Pinch, push, lose the row.</p>
<p>A wide table and a narrow screen: there's no trick that solves that. There's only the question: <b>what does Sunil need here and now?</b></p>
`
    },
    {
      heading: 'Four ways, and when',
      html: `
<ol><li><b>Only what matters.</b> Rank the columns: 1 must stay, 2 if there's room, 3 on the details page. The standard for lists.</li><li><b>Push sideways,</b> with a fixed first column. When people really compare (prices, timetables with many stops).</li><li><b>Rows become cards.</b> When each row stands on its own (orders).</li><li><b>A different view.</b> Sunil doesn't need a table on the quay, but one sentence: "Next: 10:15 to Tern, cancelled."</li></ol>
<p>The fourth is the most frequently forgotten one.</p>
`,
      tip: 'Print the table, take scissors, and cut off one column after the other. At which cut does Sunil shout "Stop"? That\'s your order.'
    }
  ],
  exercises: [
    {
      id: 'phone-tables-1',
      title: 'Sunil\'s row on the phone',
      instructions: `<p>Nine values in one row don't fit onto the phone. Turn it into a list row: time and island large, status on the right, one small second line. The rest goes.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Sailings"
  t text "Today" size=24 weight=700
  r frame dir=row gap=8
    a text "10:15" size=10
    b text "Tern" size=10
    c text "Puffin" size=10
    d text "Pier 1" size=10
    e text "51 booked" size=10
    f text "60 places" size=10
    g text "Wind 7" size=10
    h text "Cancelled" size=10`,
      can: { r: ['dir', 'gap', 'justify'], a: ['size', 'weight', 'text', 'color'], b: ['size', 'weight', 'text', 'color'], c: ['size', 'text', 'color'], d: ['size', 'text', 'color'], h: ['size', 'weight', 'color', 'text'] }, remove: ['b', 'c', 'd', 'e', 'f', 'g'], check: ['small', 'contrast', 'outside'],
      goals: [
      { t: 'At most four texts are left in the row', f: function (s, h) { return (h.kids('r').length <= 4); } },
      { t: 'Time, island and status are still there', f: function (s, h) { return (/10:15/.test(h.kids('r').map(h.text).join(' ')) && /tern/i.test(h.kids('r').map(h.text).join(' ')) && /cancel/i.test(h.kids('r').map(h.text).join(' '))); }, keep: true },
      { t: 'The time is at least 18 and bold', f: function (s, h) { return (+h.p('a', 'size') >= 18 && +h.p('a', 'weight') >= 700); } },
      { t: 'Nothing\'s smaller than 14', f: function (s, h) { return (h.kids('r').every(function (k) { return +h.p(k, 'size') >= 14; })); } },
      { t: 'Nothing sticks out', f: function (s, h) { return (!h.issues('outside').length); } }
    ],
      hint: 'Remove e, f, g and c. Write "10:15 Tern" into the first text and remove b. Then a large and bold, h in red.',
      solution: `remove b
remove c
remove e
remove f
remove g
a "10:15 Tern"
a size=20 weight=700
d size=14
h size=16 weight=700 color=red
r gap=14`
    },
    {
      id: 'phone-tables-2',
      title: 'Which way for which table?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Only what matters', 'Push sideways', 'Rows become cards'],
      items: [
      { text: 'List of sailings for passengers', bucket: 'Only what matters', why: 'Time, island, places. The rest after a tap.' },
      { text: 'Prices of 6 ticket types for 3 islands', bucket: 'Push sideways', why: 'People compare.' },
      { text: 'Six orders with name, address, amount', bucket: 'Rows become cards', why: 'Each stands on its own.' },
      { text: 'Timetable with 12 stops', bucket: 'Push sideways', why: 'The first column stays.' },
      { text: 'Bea\'s bookings, on the way to lunch', bucket: 'Only what matters', why: 'Name and status.' }
    ]
    },
    {
      id: 'phone-tables-3',
      title: 'A table with 9 columns on the phone. What do you do first?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look for a font that\'s still readable at size 8', why: 'There\'s none.' },
      { text: 'Watch what Sunil really looks up on the quay', why: 'Three of the nine, probably.' },
      { text: 'Build all four ways and let people choose', why: 'Four times the work, and a question for everybody.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s the first question for a table on a phone?', options: ['What do people need here and now?', 'How small can the font be?', 'Which of the common libraries can turn a table into cards automatically?'], answer: 0, explain: 'Rank the columns.' },
    { q: 'When do you let people push a table sideways?', options: ['Always, it\'s the simplest', 'When there are fewer than three columns', 'When they really compare across columns, and the first one stays in place'], answer: 2, explain: 'And show that there\'s more to the right.' },
    { q: 'What\'s the drawback when rows become cards?', options: ['They take more time to load', 'You can\'t compare well any more', 'The headings of the columns can\'t be translated into other languages'], answer: 1, explain: 'Fine for orders, bad for prices.' }
  ],
  project:
  {
    id: 'phone-tables-p',
    title: 'Cut with scissors',
    instructions: `<p>Take a table with at least six columns and bring it onto a phone.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which table, for whom, in which situation?', placeholder: '...', rows: 4 }, { label: 'The columns by rank: 1, 2, 3', placeholder: '...', rows: 4 }, { label: 'Which way did you choose, and why?', placeholder: '...', rows: 4 }, { label: 'Sketch of a row on the phone', placeholder: '...', rows: 4 }, { label: 'What\'s lost, and where can it be found?', placeholder: '...', rows: 4 }],
    checklist: ['I asked somebody which column would be missed first'],
    model: `<p><b>Our bin year:</b> week, date, green, paper, glass, name, stand-in, done.</p>
<p><b>Rank 1:</b> date, name. <b>2:</b> which bin. <b>3:</b> week, stand-in, done.</p>
<p><b>Way:</b> only what matters. Two lines: "Tue 12 June, Jo" and "Green, paper".</p>
<p><b>Lost:</b> fairness at a glance. It's in the table on the computer.</p>
<p><b>Missed first:</b> "which bin". So it moved up to rank 1.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
