window.LESSONS.push({
  id: 'adaptive-layout',
  title: 'Stretch, wrap, stack',
  summary: 'Layouts that adapt to the screen.',
  sections: [
    {
      heading: 'You don\'t design one screen',
      html: `
<p>Leila's phone is 375 wide, Marek's tablet 820, Bea's screen 1920. Henrik has set the letters to 200%. And tomorrow there'll be a phone that folds.</p>
<p>So you don't draw <b>a picture</b> but <b>rules</b>: "This column grows. That one stays. If it gets tight, they stand below each other." Design tools call this <b>auto layout</b> (Figma), in HTML it's <i>flexbox</i> and <i>grid</i>. The ideas are the same.</p>
`
    },
    {
      heading: 'Three answers to "it\'s getting tight"',
      html: `
<div class="tbl"><table><tr><th>Rule</th><th>What happens</th><th>Good for</th></tr><tr><td><b>Stretch</b> (<code>fill</code>)</td><td>The part takes the space that's left</td><td>Text fields, cards</td></tr><tr><td><b>Fixed</b></td><td>Always the same size</td><td>Icons, pictures of people, buttons with an icon</td></tr><tr><td><b>Hug</b></td><td>As large as its content</td><td>Tags, buttons</td></tr><tr><td><b>Wrap</b></td><td>What doesn't fit goes into the next row</td><td>Filters, tags</td></tr><tr><td><b>Stack</b></td><td>From side by side to below each other</td><td>Two columns on a phone</td></tr></table></div>
<p>Usually in a row, <b>one</b> part is allowed to grow, and the others hug or are fixed.</p>
`
    },
    {
      heading: 'Limits belong to it',
      html: `
<p>"Grows with it" needs an end. A line of text across 1,900 pixels can't be read. So: <b>at most</b> 640 wide, then leave space at the side. And <b>at least</b> so wide that a word still fits.</p>
<p>Think about the content, not the devices: a break comes <b>where it gets tight</b>, and not "at the iPhone". More about that in Chapter 21.</p>
`,
      tip: 'Pull every screen from 320 to very wide once before you hand it over. Ten seconds, and you know where the rule is missing.'
    }
  ],
  exercises: [
    {
      id: 'adaptive-layout-1',
      title: 'Rules instead of numbers',
      instructions: `<p>This row works at 340, but not at 280 or 600. Set it up so that it's right at every width. (The slider changes the width.)</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Sailings"
  t text "Next sailings" size=22 weight=700
  row frame dir=row gap=12 align=center pad=12 fill=sand radius=8 w=308
    ic icon name=ferry color=teal
    mid frame gap=2 w=190
      m1 text "09:40 to Alder" weight=700
      m2 text "Heron, pier 2, 52 places" size=15
    pr text "$12" weight=700
  b button "Buy ticket" kind=main w=308`,
      can: { row: ['w'], mid: ['w'], b: ['w'], pr: ['w'] }, widths: [280, 640], check: ['outside'],
      goals: [
      { t: 'At 280, nothing sticks out', f: function (s, h) { return (!h.at(280).issues('outside').length); } },
      { t: 'At 600, the price sits at the right edge of the row', f: function (s, h) { return (h.at(600).right('row') - h.at(600).right('pr') <= 13 && h.at(600).right('row') > 580); } },
      { t: 'The button grows along', f: function (s, h) { return (h.at(600).n('b').w > 560 && h.at(280).n('b').w < 250); } }
    ],
      hint: 'Replace the numbers by <code>fill</code>: the row, the middle part and the button.',
      solution: `row w=fill
mid w=fill
b w=fill`
    },
    {
      id: 'adaptive-layout-2',
      title: 'Which rule?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Stretch', 'Fixed', 'Hug', 'Wrap', 'Stack'],
      items: [
      { text: 'The search field in the header', bucket: 'Stretch', why: 'It takes what\'s left.' },
      { text: 'The round picture of a person', bucket: 'Fixed', why: 'Otherwise it becomes an egg.' },
      { text: 'A small label "full"', bucket: 'Hug', why: 'As wide as the word.' },
      { text: 'Eight filters in a row', bucket: 'Wrap', why: 'They need several rows on a phone.' },
      { text: 'Text beside a photo on the desktop', bucket: 'Stack', why: 'Below each other on the phone.' },
      { text: 'The names in a list, with the price on the right', bucket: 'Stretch', why: 'One part grows, the price hugs.' }
    ]
    },
    {
      id: 'adaptive-layout-3',
      title: 'Three columns on the phone',
      instructions: `<p>On the desktop, three islands stand side by side. On the phone?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out two islands', why: 'And whoever wants to go to Tern?' },
      { text: 'Below each other, in the order of importance', why: 'Stack.' },
      { text: 'Shrink everything to a third', why: 'Letters like ants.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'In a row with an icon, name and price: what grows?', options: ['The name', 'The icon', 'All three, each by a third of the additional space'], answer: 0, explain: 'The price hugs, the icon is fixed.' },
    { q: 'Why does a text column need a maximum width?', options: ['So that the page loads faster', 'Very long lines can\'t be read well', 'Because every design tool has an upper limit for the width of a text'], answer: 1, explain: 'More about it in Chapter 14.' },
    { q: 'When do two columns turn into one?', options: ['At exactly 768 pixels', 'As soon as somebody opens the page with a phone from any manufacturer', 'When it gets too tight for the content'], answer: 2, explain: 'The content decides, not the device.' }
  ],
  project:
  {
    id: 'adaptive-layout-p',
    title: 'Rules for a screen',
    instructions: `<p>Describe one of your screens with rules instead of numbers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which screen? Its parts from left to right or from top to bottom', placeholder: '...', rows: 4 }, { label: 'Which part grows, which is fixed, which hugs?', placeholder: '...', rows: 4 }, { label: 'What wraps or stacks, and from what width on?', placeholder: '...', rows: 4 }, { label: 'What\'s the maximum width?', placeholder: '...', rows: 4 }, { label: 'What happens at 320 and at 1200?', placeholder: '...', rows: 4 }],
    checklist: ['In every row, exactly one part grows, or I can say why not'],
    model: `<p><b>The row "This week: Jo".</b> Icon of a bin (fixed, 32), name (grows), "Done" (hugs).</p>
<p><b>Wraps:</b> the date goes below the name if there are fewer than 300.</p>
<p><b>Maximum:</b> 560. Otherwise "Jo" and "Done" are so far apart that you slip into the wrong row.</p>
<p><b>320:</b> name on two lines, the button below it, full width. <b>1200:</b> the card stands in the middle, with sand around it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
