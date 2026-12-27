window.LESSONS.push({
  id: 'splitting-work',
  title: 'Splitting big work',
  summary: 'Thin slices that each help somebody.',
  sections: [
    {
      heading: 'Why small?',
      html: `
<p>Small stories get finished. They bring the truth to light earlier (is this what Ida wanted?), they can be put in a better order, and if one goes wrong, less is lost. A rule of thumb: a story should be <b>finished in a few days</b>, so six to ten of them fit into a sprint.</p>
`
    },
    {
      heading: 'Slice the cake, don\'t take it apart',
      html: `
<p>The most common mistake: splitting by <b>layers</b>. First the database, then the logic, then the screen. After two weeks you've got a base with no cream. Nobody can eat it, and nobody can say whether it tastes good.</p>
<p>Better: cut <b>slices</b> through all the layers. The first piece is narrow, but a real cake: <b>"Order one plant, on one tablet, in one shop."</b></p>
`
    },
    {
      heading: 'Six places to cut',
      html: `
<div class="tbl"><table><tr><th>Cut along</th><th>Example</th></tr><tr><td><b>Steps</b> of a process</td><td>first order and collect, then message, then cancel</td></tr><tr><td><b>Normal case and special cases</b></td><td>first with stock, later "sold out"</td></tr><tr><td><b>Kinds</b> of data</td><td>first plants, later soil and pots</td></tr><tr><td><b>People</b> or places</td><td>first Mill Lane, then Station Road</td></tr><tr><td><b>Simple first</b></td><td>first Ida types it in by hand, later the till does it</td></tr><tr><td><b>What we don't know</b></td><td>first a spike: one day, one question</td></tr></table></div>
<p>If nothing works, ask: <i>"If we had only two days, what would we do?"</i> The answer is usually the first slice.</p>
`,
      tip: 'Test for every piece: could you show it to Rosa and she\'d say something about it? If all you could say is "imagine that ...", then you\'ve cut horizontally.'
    }
  ],
  exercises: [
    {
      id: 'splitting-work-1',
      title: 'Slice or layer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A slice (somebody can use it)', 'A layer (nobody can use it)'],
      items: [
      { text: 'Order one plant without choosing a pot', bucket: 'A slice (somebody can use it)', why: '' },
      { text: 'Ida sees new orders, still without filters', bucket: 'A slice (somebody can use it)', why: '' },
      { text: 'Order only on Mill Lane', bucket: 'A slice (somebody can use it)', why: '' },
      { text: 'All tables of the database', bucket: 'A layer (nobody can use it)', why: '' },
      { text: 'Design of all twelve screens', bucket: 'A layer (nobody can use it)', why: '' },
      { text: 'The interface to the till, without a screen', bucket: 'A layer (nobody can use it)', why: '' }
    ]
    },
    {
      id: 'splitting-work-2',
      title: 'Split the epic',
      instructions: `<p>"Order and collect" (21 points) is far too large. Create at least three smaller stories of at most 5 points each, put them at the top, and remove the epic.</p>`,
      kind: 'board',
      cards: `E1 | Order and collect a plant with your phone | epic | 21 | To do
E2 | Care tips | story | 5 | To do
E3 | Renew the certificate | task | 1 | To do`,
      view: 'backlog', columns: 'To do | Doing | Done', can: ['add', 'remove', 'order', 'points', 'edit'],
      goals: [
      { t: 'The epic is gone', f: function (s, h) { return (!h.in('To do').includes('E1')); } },
      { t: 'At least three new stories with 1 to 5 points', f: function (s, h) { return (h.in('To do').filter(i => !/^E[123]$/.test(i) && h.card(i).type === 'story' && h.card(i).points >= 1 && h.card(i).points <= 5).length >= 3); } },
      { t: 'The new ones are above "Care tips"', f: function (s, h) { return (h.order.indexOf('E2') >= 3 && !h.in('To do').includes('E1')); } }
    ],
      hint: 'Think in steps: see plants, order one, Ida sees the order.',
      solution: `add E4 | See 20 plants with a photo and price | story | 3 | To do
add E5 | Order one plant, without a choice of pot | story | 3 | To do
add E6 | Ida sees the new orders | story | 3 | To do
top E6
top E5
top E4
remove E1`
    },
    {
      id: 'splitting-work-3',
      title: '"But that isn\'t finished"',
      instructions: `<p>Ida looks at the first slice: "You can't even choose a pot!" What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Right. You can order one plant and collect it. Would you try this with three customers next week? Then we\'ll know whether pots are what\'s missing most."', why: 'You make the small piece useful.' },
      { text: '"All right, we\'ll wait until it\'s complete."', why: 'Then you\'ll find out in May what\'s really missing.' },
      { text: '"Pots come later."', why: 'True. But she still doesn\'t know why it\'s in this order.' },
      { text: '"That\'s how agile works."', why: 'That\'s not an answer.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which is a good first slice of the ordering app?', options: ['The complete database', 'All screens without a function', 'One customer orders one plant and collects it', 'A plan for the interfaces'], answer: 2, explain: 'Through all layers, and somebody can use it.' },
    { q: 'Why are small stories better?', options: ['They look like more work', 'They get finished sooner, show earlier what\'s wrong, and can be reordered', 'They need no criteria', 'They cost fewer points altogether'], answer: 1, explain: 'Early feedback is the main thing.' },
    { q: '"First orders on Mill Lane only, later in the other shops." What was it cut along?', options: ['Layers', 'Steps', 'People or places', 'Points'], answer: 2, explain: 'A good cut if the shops are different.' }
  ],
  project:
  {
    id: 'splitting-work-p',
    title: 'Slice your own cake',
    instructions: `<p>Take something large that you've been putting off.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The large thing', placeholder: '...', rows: 4 }, { label: '2. How would you have divided it so far? Are these layers?', placeholder: '...', rows: 4 }, { label: '3. Four slices, each of use on its own', placeholder: '...', rows: 4 }, { label: '4. Which one is finished this week?', placeholder: '...', rows: 4 }],
    checklist: ['Each piece helps somebody, even if nothing follows', 'I\'ve used at least two different cuts', 'The first one takes less than half a day'],
    model: `<p><b>Large:</b> clearing out the cellar.</p>
<p><b>So far:</b> take everything out, sort everything, take everything away, put everything back. (Layers! After the first day, the cellar's in the garden and it's raining.)</p>
<p><b>Slices:</b> (1) The corner behind the door, so that the bicycles fit in. (2) All the paint tins, because the collection comes on Tuesday. (3) Christmas things in two boxes with labels. (4) My father's records: a decision, together with my sister.</p>
<p><b>This week:</b> the corner. Two hours. If I stop after that, at least the bicycles are dry.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
