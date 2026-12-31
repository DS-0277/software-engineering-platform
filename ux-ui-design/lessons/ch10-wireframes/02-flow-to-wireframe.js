window.LESSONS.push({
  id: 'flow-to-wireframe',
  title: 'From user flow to wireframe',
  summary: 'One main job for each screen.',
  sections: [
    {
      heading: 'From box to screen',
      html: `
<p>Your user flow says: need, sailing, people, price, pay, ticket. Every blue box is a screen. Now you give each one a <b>wireframe</b>: a plan of the screen that shows <b>what's there, how big and in what order</b>, without colours, typefaces and pictures.</p>
<p>Before you put a single box on it, finish this sentence:</p>
<p>> On this screen, the person <b>[does or learns one thing]</b>, and then they <b>[go on to ...]</b>.</p>
<p>If there's an "and" in the middle, it's two screens.</p>
`
    },
    {
      heading: 'What belongs in it and what doesn\'t',
      html: `
<div class="tbl"><table><tr><th>Yes</th><th>Not yet</th></tr><tr><td>Content in its right order</td><td>Brand colours</td></tr><tr><td>Real headings and button texts</td><td>Photos, shadows, icons for decoration</td></tr><tr><td>How big compared with each other</td><td>The typeface</td></tr><tr><td>What leads where</td><td>Animations</td></tr></table></div>
<p>Colours distract. "I don't like the green" is no help if the question was: "Is the price missing here?"</p>
`
    },
    {
      heading: 'The design board',
      html: `
<p>From now on, you'll work on the <b>design board</b>. It works like Figma and other design tools: parts have a size, a place and properties, and frames arrange what's in them. Click a part, and change it at the side or by typing.</p>
<p>Three words you need today:</p>
<ul><li><b>Frame:</b> a box that arranges other parts, below each other (<code>col</code>) or side by side (<code>row</code>).</li><li><b>gap:</b> the space between the parts in it.</li><li><b>pad:</b> the space from the edge to the content.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'flow-to-wireframe-1',
      title: 'Your first wireframe',
      instructions: `<p>The screen "Who's travelling?" is still missing two things, and the parts are in the wrong order. The sentence: the person says who's travelling, and then goes on to paying.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Who's travelling?"
  go button "Go on" kind=main w=fill
  ad frame dir=row justify=between align=center
    ad1 text "Adults" size=18
    ad2 button "−  1  +" kind=second
  t text "Who's travelling?" size=22 weight=700
  ch frame dir=row justify=between align=center
    ch1 text "Children 4 to 15" size=18
    ch2 button "−  0  +" kind=second`,
      can: { go: ['text'], t: ['text', 'size'], s: ['gap'] }, order: true, add: [['A line of text', 'text "Text"', 's'], ['A row with a counter', 'text "Bicycles  −  0  +"', 's']],
      goals: [
      { t: 'The heading is at the top', f: function (s, h) { return (['go', 'ad', 'ch'].every(function (k) { return h.above('t', k); })); } },
      { t: 'The button is at the bottom', f: function (s, h) { return (h.kids('s').indexOf('go') === h.kids('s').length - 1); } },
      { t: 'The bicycles are there', f: function (s, h) { return (h.all('text').some(function (n) { return /bicycle/i.test(n.text); })); } },
      { t: 'People see the price before they go on', f: function (s, h) { return (h.all('text').some(function (n) { return /\$\s*\d/.test(n.text); })); } },
      { t: 'The button says where it leads', f: function (s, h) { return (/pay|price/i.test(h.text('go'))); } }
    ],
      hint: 'Click a part and use "up" and "down". The price for one adult to Tern is $18.',
      solution: `up t
up t
add bi text "Bicycles  −  0  +" size=18 in s
add pr text "So far: $18" size=19 weight=700 in s
move go to s
go "On to paying"`
    },
    {
      id: 'flow-to-wireframe-2',
      title: 'Two sentences',
      instructions: `<p>"On this screen, the person chooses the sailing <b>and</b> creates an account and ..." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out the sentence', why: 'Then nobody notices.' },
      { text: 'Make the screen longer', why: 'Two jobs get in each other\'s way.' },
      { text: 'Make two screens, and check whether the second one is needed at all', why: 'Often it turns out that it isn\'t.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a wireframe show?', options: ['Content, order and size', 'The feelings of the person on their way through the product', 'Colours, typefaces and photos'], answer: 0, explain: 'A plan, not a painting.' },
    { q: '"The person chooses the sailing and creates an account." What does that sentence tell you?', options: ['The person has a lot to do', 'The heading of the screen should also be made up of two parts', 'Two screens are hidden in it'], answer: 2, explain: 'One main job for each screen.' },
    { q: 'Why no colours yet?', options: ['Because of the printing costs', 'So that people talk about content and order', 'Because the brand colours have to be approved by the management first'], answer: 1, explain: '"I don\'t like the green" isn\'t an answer to your question.' }
  ],
  project:
  {
    id: 'flow-to-wireframe-p',
    title: 'Three wireframes on paper',
    instructions: `<p>Take three boxes in a row from your user flow (Chapter 9), and draw the wireframes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three sentences', placeholder: 'On this screen, the person ..., and then ...', rows: 4 }, { label: 'What do people have to know on each of them?', placeholder: '...', rows: 4 }, { label: 'Which words did you write out?', placeholder: '...', rows: 4 }, { label: 'What did you notice about the user flow while drawing?', placeholder: '...', rows: 4 }],
    checklist: ['No screen has an "and" in its sentence', 'No colours'],
    model: `<p><b>Paying Jo back $14.</b> 1. The person chooses who gets the money, and then says how much. 2. The person says how much, and then checks. 3. The person confirms, and then sees that it's gone.</p>
<p><b>Know:</b> 1. the last five names. 2. my balance? No! Only the amount. 3. name and amount, large.</p>
<p><b>Written out:</b> "Jo Marsh", "$14.00", "Send $14 to Jo".</p>
<p><b>Noticed:</b> screens 2 and 3 can become one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
