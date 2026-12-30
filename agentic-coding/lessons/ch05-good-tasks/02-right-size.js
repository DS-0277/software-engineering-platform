window.LESSONS.push({
  id: 'right-size',
  title: 'The right size',
  summary: 'Too small, too big, and how to cut.',
  sections: [
    {
      heading: 'Three signs that it\'s too big',
      html: `
<p>A task has the right size if you can <b>review the result in one go</b>, that is in about a quarter of an hour. Signs that it's too big:</p>
<ul><li>You can't describe the proof in one sentence</li><li>The word "and" keeps turning up</li><li>It touches the table, the server and the page, and none of them exists yet</li></ul>
<p>And too small? If explaining takes longer than doing. Then do it yourself.</p>
`
    },
    {
      heading: 'Cut along the use, not along the layers',
      html: `
<p>Beginners like to cut by layer: first all the tables, then the whole server, then all the pages. The trouble is that for three days there's nothing you can try out. Mistakes in the first layer show up on the last day.</p>
<p>Better: <b>thin slices</b>, each going right through. "One stall, one product, one order, saved." It's ugly, but it works, and you can see whether the idea is right. Then the next slice.</p>
`,
      tip: 'You don\'t have to do the cutting alone: "Cut this into steps that can each be tried out on their own. Show me the list, don\'t build yet." Then cross out what isn\'t necessary.'
    }
  ],
  exercises: [
    {
      id: 'right-size-1',
      title: 'Slices for the order page',
      instructions: `<p>Which slice comes first, and which can wait? Each one should give you something to try.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['One stall with one product on a page, fixed in the code', 'An order for it is saved and can be seen in a list', 'Stock: whoever comes too late is told so', 'All stalls and products, with a search', 'A nice confirmation with a picture']
    },
    {
      id: 'right-size-2',
      title: 'One order, too big',
      instructions: `<p>"Build the whole shop: accounts, stalls, orders, payment, emails, and make it look nice." The agent starts at once and builds for forty minutes.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait and see, perhaps it\'ll be fine', why: 'You\'ll get 60 files that nobody can review in one go.' },
      { text: 'Say "but thoroughly"', why: 'That makes it even longer.' },
      { text: 'Stop, and have it cut into slices. Take only the first', why: 'After ten minutes there\'s something to try, and you still know what\'s in it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s a good measure for the size of a task?', options: ['You can review the result in one go', 'It takes the agent at least an hour', 'It has exactly 100 lines'], answer: 0, explain: 'The narrow place is your eyes, not the agent\'s speed.' },
    { q: 'What\'s a thin slice?', options: ['All the tables of the database', 'A small part of the design, finished down to the last detail and approved', 'A small piece that goes right through and that you can try out'], answer: 2, explain: 'Ugly but working beats beautiful but unconnected.' },
    { q: 'When is a task too small for an agent?', options: ['Never', 'When explaining takes longer than doing', 'When it\'s under 50 lines'], answer: 1, explain: 'Correct the typing error yourself.' }
  ],
  project:
  {
    id: 'right-size-p',
    title: 'Cut something big',
    instructions: `<p>Take a larger wish and cut it into slices.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The big wish', placeholder: '...', rows: 4 }, { label: '2. Slice 1: the thinnest that you can try out', placeholder: '...', rows: 4 }, { label: '3. Slices 2 to 5, each with one sentence of proof', placeholder: '...', rows: 4 }, { label: '4. What can be left out completely?', placeholder: '...', rows: 4 }, { label: '5. Where did I first want to cut by layer?', placeholder: '...', rows: 4 }],
    checklist: ['After each slice I can show somebody something', 'No slice needs more than a quarter of an hour of review'],
    model: `<p><b>Wish:</b> an app for our choir's sheet music.</p>
<p><b>Slice 1:</b> a page that shows one song as a PDF. Proof: Anna can open it on her phone.</p>
<p><b>2:</b> a list of ten songs. <b>3:</b> search by title. <b>4:</b> mark a song "for the summer concert". <b>5:</b> upload a new one, only for me.</p>
<p><b>Left out:</b> accounts. A shared link is enough for 20 people.</p>
<p><b>By layer:</b> I wanted to start with "all tables for songs, voices and concerts".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
