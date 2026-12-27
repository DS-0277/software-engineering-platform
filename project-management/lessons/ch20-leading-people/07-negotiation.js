window.LESSONS.push({
  id: 'negotiation',
  title: 'Negotiation',
  summary: 'Interests, options and a fallback.',
  sections: [
    {
      heading: 'Positions and interests',
      html: `
<p>Two people quarrel over an orange. They cut it in half. One eats the flesh and throws away the peel, the other uses the peel for a cake and throws away the flesh. This story is often told about the book <i>Getting to Yes</i> by Roger Fisher and William Ury (1981), and it says it all:</p>
<p>> <b>Position:</b> "I want the orange." <b>Interest:</b> "I want to bake a cake."</p>
<p>Positions exclude each other. Interests often don't. The question that leads from one to the other: <b>"What do you need it for?"</b></p>
`
    },
    {
      heading: 'Prepare four things',
      html: `
<ol><li><b>My interest,</b> and what theirs probably is.</li><li><b>Options:</b> at least three that could be good for both.</li><li><b>A yardstick</b> that nobody invented: market price, law, how it was done last time.</li><li><b>My BATNA</b> (<i>best alternative to a negotiated agreement</i>): what will I do if we don't agree? Whoever knows that can remain calm. Whoever has none has to sign anything.</li></ol>
`,
      tip: 'When somebody says a number, don\'t answer with a number. Ask: "How do you arrive at that?" Either you\'ll learn something, or they\'ll notice that they don\'t know.'
    }
  ],
  exercises: [
    {
      id: 'negotiation-1',
      title: '"That\'s my last word"',
      instructions: `<p>A supplier: "$9,400, and that's my last word." Your alternative costs $9,900. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Get up and leave.', why: 'And pay $500 more elsewhere?' },
      { text: '"Fine with the price, if delivery\'s guaranteed by 20 April, and the installation is included."', why: 'It\'s better than your alternative, so take it, and improve what doesn\'t cost him much.' },
      { text: '"9,000!"', why: 'He\'s just said that it\'s his last word. If he\'s telling the truth, you\'ve got a problem now.' },
      { text: 'Agree at once.', why: 'Not wrong. But you haven\'t asked what else was possible.' }
    ],
      answer: 1
    },
    {
      id: 'negotiation-2',
      title: 'Position or interest?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Position', 'Interest'],
      items: [
      { text: '"I need the room on Tuesday at ten"', bucket: 'Position', why: '' },
      { text: '"At least 10% discount"', bucket: 'Position', why: '' },
      { text: '"Not without two signatures"', bucket: 'Position', why: '' },
      { text: '"I don\'t want to stand there without a room when the customer comes"', bucket: 'Interest', why: '' },
      { text: '"I have to stay within my budget"', bucket: 'Interest', why: '' },
      { text: '"I don\'t want it to be my fault if something goes wrong"', bucket: 'Interest', why: '' }
    ]
    }
  ],
  quiz: [
    { q: '"I need Yuna for two weeks" is ...', options: ['A position', 'An interest', 'A BATNA', 'A yardstick'], answer: 0, explain: 'The interest would be: "I need five screens by the 20th."' },
    { q: 'What\'s a BATNA?', options: ['The best offer', 'A trick', 'What you\'ll do if you don\'t agree', 'The middle between both demands'], answer: 2, explain: 'Whoever has a good one can negotiate calmly.' },
    { q: 'Which question leads from positions to interests?', options: ['"How much?"', '"What do you need it for?"', '"Is that your last word?"', '"Who decides?"'], answer: 1, explain: 'That\'s how it turns out that one of them only needed the peel.' }
  ],
  project:
  {
    id: 'negotiation-p',
    title: 'Prepare a negotiation',
    instructions: `<p>Something real: a deadline, a price, a favour, a day off.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My position, and the interest behind it', placeholder: '...', rows: 4 }, { label: '2. Their position, and the interest that\'s probably behind it. How do I find out?', placeholder: '...', rows: 4 }, { label: '3. Three options, a yardstick', placeholder: '...', rows: 4 }, { label: '4. My BATNA: what will I do if we don\'t agree?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve got a question with which I\'ll begin', 'One option costs me little and is worth a lot to them', 'I can say no in peace'],
    model: `<p><b>Position:</b> Fridays off. <b>Interest:</b> time with my father, who has treatment on Friday mornings.</p>
<p><b>Theirs:</b> "Fridays are important." <b>Interest:</b> probably that somebody's there when the weekly delivery comes. I'll ask.</p>
<p><b>Options:</b> (1) Friday morning off, there from one o'clock. (2) Swap with Noor. (3) Work from home, with the phone on.</p>
<p><b>Yardstick:</b> Lee has had Wednesday afternoons for his training since 2025.</p>
<p><b>BATNA:</b> take holiday on Fridays until Easter. That works, so I can stay calm.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
