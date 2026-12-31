window.LESSONS.push({
  id: 'other-products',
  title: 'Learning from other products',
  summary: 'Comparing without copying.',
  sections: [
    {
      heading: 'Others have thought too',
      html: `
<p>Choosing a seat, changing a date, showing a ticket: airlines, railways and cinemas have been working on that for years. It would be a waste not to look.</p>
<p>But copying is dangerous. You see the <b>result</b>, not the reasons. Perhaps the big railway has a map on its first page because a contract demands it. Perhaps they've been wanting to throw it out for years.</p>
<p>So don't ask "What do the others look like?" but "<b>How do the others solve this one task, and what does it do to people?</b>"</p>
`
    },
    {
      heading: 'How a comparison works',
      html: `
<ol><li>Choose <b>one task</b>: "Move my trip to tomorrow."</li><li>Choose <b>four or five products</b>: direct rivals, and some from quite different fields. Hotels, parcel services and libraries also have dates that change.</li><li><b>Do it for real</b>, step by step, with screenshots.</li><li>Fill in a table: the same questions for everybody.</li><li>Finish with: what do <b>all</b> of them do (people expect it)? What does <b>one</b> do better? What does <b>nobody</b> do?</li></ol>
`
    },
    {
      heading: 'What you may take over',
      html: `
<p><b>Patterns</b> belong to everybody: a basket, a calendar, a list with filters. People even expect them. <b>Pictures, texts, logos and a particular look</b> belong to others. And a trick that annoys you with others doesn't get better by moving it to your place.</p>
`,
      tip: 'Collect good solutions from now on: a folder with screenshots, sorted by task and not by brand. "Changing a date", "Nothing found", "Waiting".'
    }
  ],
  exercises: [
    {
      id: 'other-products-1',
      title: 'What do you make of it?',
      instructions: `<p>You've compared five products for the task "show the ticket at the gate". Sort your notes.</p>`,
      kind: 'wall',
      notes: `a | All five show the code large on a light background | butter
b | All five make the screen brighter by themselves | butter
c | Four of five work without a connection | butter
d | The cinema shows the hall number bigger than the code | mint | staff read it from two metres away
e | The airline puts all passengers of a family on one page to swipe | mint
f | The concert app has an advertisement above the code | peach
g | The railway asks for a login before it shows the ticket | peach | with a queue behind you
h | Nobody shows how long it is until boarding ends | sky`,
      groups: ['People expect it', 'Good idea from one', 'Better not', 'A gap'], fixed: true,
      goals: [
      { t: 'What (nearly) all of them do, people expect', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return h.of(k) === 'People expect it'; })); } },
      { t: 'Two ideas are worth trying', f: function (s, h) { return (['d', 'e'].every(function (k) { return h.of(k) === 'Good idea from one'; })); } },
      { t: 'Two things annoy people', f: function (s, h) { return (['f', 'g'].every(function (k) { return h.of(k) === 'Better not'; })); } },
      { t: 'And one thing nobody does', f: function (s, h) { return (h.of('h') === 'A gap'); } }
    ],
      hint: 'Count: how many of the five do it? And would you like it yourself, with a queue behind you?',
      solution: `a b c -> People expect it
d e -> Good idea from one
f g -> Better not
h -> A gap`
    },
    {
      id: 'other-products-2',
      title: '"Like the big ones"',
      instructions: `<p>Grace shows you the app of a large airline: "I want it like that." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What do you like about it when you use it?"', why: 'Perhaps Grace means the boarding pass in the wallet. You can do that.' },
      { text: '"Of course."', why: 'They have 200 destinations, seat classes and millions of customers. You have three islands.' },
      { text: '"We don\'t copy."', why: 'A pity, since there\'s surely something good in it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the danger in copying?', options: ['It\'s always forbidden', 'You see the solution but not the reason for it', 'People don\'t like things they already know'], answer: 1, explain: 'Perhaps the others would like to get rid of it.' },
    { q: 'Why do you compare products from other fields too?', options: ['Because their designers are better', 'Because it looks better in the presentation of the results', 'Because they have the same task and other habits'], answer: 2, explain: 'A parcel service also knows how to move a date.' },
    { q: 'All five products do the same thing in the same way. What does it mean for you?', options: ['People will expect it from you too', 'You should do it differently, to stand out', 'The five have copied from each other, so it\'s worthless'], answer: 0, explain: 'Differ where it helps people, not where it costs them something.' }
  ],
  project:
  {
    id: 'other-products-p',
    title: 'Compare one task',
    instructions: `<p>Choose one task and compare three products, one of them from a completely different field.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The task, in one sentence', placeholder: '...', rows: 4 }, { label: 'Product 1: steps, what helped, what got in the way', placeholder: '...', rows: 4 }, { label: 'Product 2', placeholder: '...', rows: 4 }, { label: 'Product 3, from another field', placeholder: '...', rows: 4 }, { label: 'What do all of them do? What does one do better? What\'s missing everywhere?', placeholder: '...', rows: 4 }],
    checklist: ['I really did it, not just looked at pictures', 'I compared one task and not the whole look'],
    model: `<p><b>Task:</b> set a reminder for something that happens every two weeks.</p>
<p><b>Phone calendar:</b> 9 taps. "Custom" was hidden under "Repeat".</p>
<p><b>To-do app:</b> I typed "bins every second Tuesday", done. 1 step, understood at once.</p>
<p><b>Another field, the washing machine:</b> no reminder at all, but a light that stays on until I've emptied it. It doesn't remind me by date but by state!</p>
<p><b>All:</b> show the next date before saving. <b>Better:</b> natural language. <b>Missing:</b> "until it's done".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
