window.LESSONS.push({
  id: 'cards',
  title: 'Cards',
  summary: 'When a box helps, and when it only adds noise.',
  sections: [
    {
      heading: 'Boxes in boxes',
      html: `
<p>Page, box in it, three boxes in that one, a border around every price. "Cards are modern," says Theo. The page looks like a shelf full of drawers, and nobody knows where to begin.</p>
<p>A <b>card</b> is a box with a border, surface or shadow that says: <b>this is one thing, complete in itself.</b> One sailing, one ticket, one island.</p>
`
    },
    {
      heading: 'When a card helps',
      html: `
<ul><li><b>Different things together:</b> a ticket, a message, a tip on one start page.</li><li><b>Things with a picture</b> that you browse: islands, rooms, recipes.</li><li><b>Things you move,</b> drag, tick, or open.</li></ul>
<p><b>When a list is better:</b> things of the same kind that you <b>compare</b>. In a list, the times stand one below the other. In cards, they're all over the place, and only half as many fit on the screen.</p>
`
    },
    {
      heading: 'A good card',
      html: `
<ol><li><b>One heading, one main action.</b> If the whole card can be tapped, don't put four buttons in it.</li><li><b>The same structure in all of them:</b> picture, name, time, price. Always the same order, even if something's missing.</li><li><b>Calm:</b> one means of separating is enough. Surface <b>or</b> border <b>or</b> shadow.</li><li><b>Tough content:</b> what happens with a name of three lines? With no picture?</li><li><b>For screen readers:</b> the heading is the link, and the tappable area is stretched over the card. Otherwise the card reads itself out as one endless link.</li></ol>
`,
      tip: 'Take all borders and surfaces off a page. Is the grouping still clear through space? Then you needed none of them. Put back only the ones you miss.'
    }
  ],
  exercises: [
    {
      id: 'cards-1',
      title: 'Unpack the boxes',
      instructions: `<p>Remove the unnecessary boxes. The two sailings become simple rows without border or surface. Only the ticket stays a card.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Start"
  t text "Today" size=24 weight=700
  a frame dir=row justify=between border=edge fill=sand shadow=2 pad=12 radius=10
    a1 text "09:40 Alder" weight=600
    a2 text "$12"
  b frame dir=row justify=between border=edge fill=sand shadow=2 pad=12 radius=10
    b1 text "10:15 Tern" weight=600
    b2 text "$18"
  c frame gap=4 border=edge fill=sand shadow=2 pad=16 radius=12
    c1 text "Your ticket" size=14 color=soft
    c2 text "11:30 to Rowan" size=20 weight=700`,
      can: { a: ['border', 'fill', 'shadow', 'pad'], b: ['border', 'fill', 'shadow', 'pad'], c: ['border', 'fill', 'shadow', 'pad'] }, check: ['contrast'],
      goals: [
      { t: 'The two sailings have neither border, surface nor shadow', f: function (s, h) { return (['a', 'b'].every(function (k) { return !h.p(k, 'border') && !h.p(k, 'fill') && !(+h.p(k, 'shadow') > 0); })); } },
      { t: 'They stand flush with the heading', f: function (s, h) { return (h.left('a1') === h.left('t') && h.left('b1') === h.left('t')); } },
      { t: 'The ticket stays a card with a surface', f: function (s, h) { return (!!h.p('c', 'fill') && +h.p('c', 'pad') >= 12); }, keep: true },
      { t: 'The ticket needs only one means of separating: no border, no shadow', f: function (s, h) { return (!h.p('c', 'border') && !(+h.p('c', 'shadow') > 0)); } }
    ],
      hint: 'Take away border, fill and shadow (the empty choice), and set pad to 0. For the ticket, take away border and shadow.',
      solution: `a.border -
a.fill -
a.shadow -
a pad=0
b.border -
b.fill -
b.shadow -
b pad=0
c.border -
c.shadow -`
    },
    {
      id: 'cards-2',
      title: 'Card or list?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Card', 'List'],
      items: [
      { text: 'The three islands with a photo and a sentence each', bucket: 'Card', why: 'Browsing, with pictures.' },
      { text: '24 sailings with time and price', bucket: 'List', why: 'Comparing.' },
      { text: 'Your next ticket on the start page', bucket: 'Card', why: 'A thing of its own.' },
      { text: 'The 60 places in the harbour\'s phone book', bucket: 'List', why: 'The same kind, looking up.' },
      { text: 'Tasks that you drag from "open" to "done"', bucket: 'Card', why: 'You move them.' }
    ]
    },
    {
      id: 'cards-3',
      title: 'Priya wants all 24 sailings as cards with a photo of the ferry',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Lovely, 24 times the same ferry', why: 'Six screens to scroll.' },
      { text: 'A list with times one below the other. The ferry appears on the details page', why: 'Comparing needs lines.' },
      { text: 'Cards, but smaller', why: 'Then they\'re bad rows.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a card tell people?', options: ['This is one complete thing', 'This is important', 'This can be deleted by swiping it to the side'], answer: 0, explain: 'If everything\'s a card, nothing is.' },
    { q: 'When is a list better than cards?', options: ['When there are pictures', 'When there are only a few entries that have very little in common', 'When people compare things of the same kind'], answer: 2, explain: 'Times one below the other.' },
    { q: 'How many means of separating does a card need?', options: ['Border, surface and shadow', 'One of them', 'None at all, because cards can always be recognised by their content alone'], answer: 1, explain: 'Surface or border or shadow.' }
  ],
  project:
  {
    id: 'cards-p',
    title: 'Box count',
    instructions: `<p>Take a page full of cards and unpack it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page? How many boxes, how many levels?', placeholder: '...', rows: 4 }, { label: 'Which ones carry a thing of its own?', placeholder: '...', rows: 4 }, { label: 'Sketch the page without the others', placeholder: '...', rows: 4 }, { label: 'How much more fits on the screen now?', placeholder: '...', rows: 4 }, { label: 'Where in your project is a card really worthwhile?', placeholder: '...', rows: 4 }],
    checklist: ['I first tried with space alone'],
    model: `<p><b>A recipe app.</b> 14 boxes, 3 levels.</p>
<p><b>Things of their own:</b> the recipes with a photo (4).</p>
<p><b>Without:</b> filters, ingredients and tips as simple rows. Works with space.</p>
<p><b>More:</b> instead of 2 recipes, I can see 3 and a half.</p>
<p><b>Mine:</b> "Your turn today" is a card. The week is a list.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
