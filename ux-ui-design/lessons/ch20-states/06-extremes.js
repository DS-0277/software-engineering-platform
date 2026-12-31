window.LESSONS.push({
  id: 'extremes',
  title: 'Extremes',
  summary: 'Very long, very many, very old.',
  sections: [
    {
      heading: 'Wolfeschlegelsteinhausen',
      html: `
<p>In the mockup, passengers are called "Anna Lee". In real life, there's "Maximilian-Alexander von Hohenstein-Wernigerode", and also "Li". There's a group of 46 schoolchildren, a price of $1,284.50, and a phone from 2018 with text at 200%.</p>
<p>A design isn't finished when it looks good. It's finished when <b>nothing makes it break</b>.</p>
`
    },
    {
      heading: 'The list of extremes',
      html: `
<div class="tbl"><table><tr><th></th><th>Little</th><th>Much</th></tr><tr><td><b>Text</b></td><td>"Li", empty</td><td>45 letters, no space</td></tr><tr><td><b>Number</b></td><td>0, 1</td><td>1,284.50</td></tr><tr><td><b>List</b></td><td>0, 1 entry</td><td>500</td></tr><tr><td><b>Time</b></td><td>just now</td><td>from 2019, across midnight</td></tr><tr><td><b>Text size</b></td><td>100%</td><td>200%</td></tr><tr><td><b>Width</b></td><td>320</td><td>2,560</td></tr><tr><td><b>Photo</b></td><td>none</td><td>upright, panorama</td></tr><tr><td><b>Language</b></td><td>short (English)</td><td>long (German), other script (Khmer)</td></tr><tr><td><b>Device</b></td><td>new</td><td>seven years old, full memory</td></tr></table></div>
<p>And don't forget the little word: "1 places left", "0 children". The plural needs a rule (Chapter 24).</p>
`
    },
    {
      heading: 'Three answers to "too long"',
      html: `
<ol><li><b>Wrap and grow.</b> The best answer nearly always. So never fixed heights.</li><li><b>Cut off with "..."</b> Only in lists, only if the whole thing is one touch away. Never for prices, times or warnings.</li><li><b>Limit when entering.</b> Only if there's a real reason, and then say so beforehand with a counter.</li></ol>
`,
      tip: 'Make yourself a file "nasty.txt" with your nastiest names, prices and places. Paste it into every design before anybody else sees it.'
    }
  ],
  exercises: [
    {
      id: 'extremes-1',
      title: 'Make it hold',
      instructions: `<p>A real passenger: a long name, a high price, on 320 pixels. Change the layout so that nothing overlaps or gets cut off. The text itself stays.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Booking"
  a frame fill=sand radius=12 pad=14 dir=row gap=12 h=64
    n text "Maximilian-Alexander von Hohenstein-Wernigerode" size=18 weight=700 w=260
    p text "$1,284.50" size=18 weight=700 w=90
  b text "Group of 46, Saturday 12 June, 10:15 to Tern" w=360`,
      can: { a: ['h', 'dir', 'gap'], n: ['w'], p: ['w'], b: ['w'] }, widths: [320, 430], check: ['outside', 'overlap', 'small', 'contrast'],
      goals: [
      { t: 'Nothing sticks out or overlaps, at 340', f: function (s, h) { return (!h.issues('outside').length && !h.issues('overlap').length); } },
      { t: 'Nor at 320', f: function (s, h) { return (!h.at(320).issues('outside').length && !h.at(320).issues('overlap').length); } },
      { t: 'The card has no fixed height any more', f: function (s, h) { return (!h.p('a', 'h') || h.p('a', 'h') === 'hug'); } },
      { t: 'The texts have no fixed widths', f: function (s, h) { return (['n', 'p', 'b'].every(function (k) { var w = h.p(k, 'w'); return !w || w === 'fill' || w === 'hug'; })); } }
    ],
      hint: 'Remove h from the card, set dir=col, and set the widths of all texts to fill.',
      solution: `a.h -
a dir=col gap=4
n w=fill
p w=fill
b w=fill`
    },
    {
      id: 'extremes-2',
      title: 'The name on the ticket is too long',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make the font smaller until it fits', why: 'At 7 pixels, it fits.' },
      { text: 'Cut off with "..."', why: 'On a ticket that\'s checked?' },
      { text: 'Let it wrap onto two lines, the card grows', why: 'Always complete.' }
    ],
      answer: 2
    },
    {
      id: 'extremes-3',
      title: 'Wrap, cut off or limit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wrap', 'Cut off', 'Limit'],
      items: [
      { text: 'Name on the ticket', bucket: 'Wrap', why: 'Has to be complete.' },
      { text: 'Subject in a list of 200 messages', bucket: 'Cut off', why: 'The whole thing is one touch away.' },
      { text: '"Your ferry has been cancelled because ..."', bucket: 'Wrap', why: 'Never cut a warning.' },
      { text: 'Text message with at most 160 characters', bucket: 'Limit', why: 'A real reason. With a counter.' },
      { text: 'Price of $1,284.50 beside a long name', bucket: 'Wrap', why: 'The price moves down, whole.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s nearly always the best answer to long text?', options: ['Let it wrap, and let the box grow', 'Make the font smaller', 'Cut it off after 20 letters and put three dots at the end of the line'], answer: 0, explain: 'So no fixed heights.' },
    { q: 'What must never be cut off with "..."?', options: ['Subjects in a long list', 'Descriptions of islands that can be opened with a tap', 'Prices, times and warnings'], answer: 2, explain: 'They have to be complete.' },
    { q: 'What do you test a design with?', options: ['With the example data from the mockup', 'With the shortest, longest, largest and oldest things that can really occur', 'With texts that have been written especially for this purpose and fit well'], answer: 1, explain: 'Anna Lee fits everywhere.' }
  ],
  project:
  {
    id: 'extremes-p',
    title: 'The nasty file',
    instructions: `<p>Create your file of extremes and let it loose on a screen.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five nasty texts', placeholder: '...', rows: 4 }, { label: 'Three nasty numbers', placeholder: '...', rows: 4 }, { label: 'Lists: 0, 1, 500. What does that mean for you?', placeholder: '...', rows: 4 }, { label: 'What broke?', placeholder: '...', rows: 4 }, { label: 'Your repairs', placeholder: '...', rows: 4 }],
    checklist: ['I tested at 200% text size', 'I tested at 320 pixels'],
    model: `<p><b>Texts:</b> "Li", "Alexandra-Katharina Papadopoulos-Winterbottom", an emoji as a name, "O'Brien", a name in Khmer script.</p>
<p><b>Numbers:</b> 0 people, 1 person, 31 December to 1 January.</p>
<p><b>Lists:</b> 0 = nobody has moved in yet. 1 = always your turn, sorry. 500 = a tower block: then it needs floors.</p>
<p><b>Broke:</b> the long name pushed the tick out of the picture. "1 persons". Week 53!</p>
<p><b>Repairs:</b> name wraps, tick stays on the left. "1 person". The date counts, not the number of the week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
