window.LESSONS.push({
  id: 'unknown-work',
  title: 'Work nobody has done before',
  summary: 'Spikes, prototypes and time limits.',
  sections: [
    {
      heading: 'You can\'t estimate what you don\'t know',
      html: `
<p>"How long will it take until the till talks to the app?" Nobody's ever done that. Every number would be invented. Instead of an estimate, you need an <b>experiment</b>.</p>
<p>A <b>spike</b> is a piece of work that ends with <b>knowledge</b> and not with a product. It has:</p>
<ul><li><b>One question</b> that can be answered with yes, no or a number.</li><li><b>A fixed length</b> (a <i>timebox</i>): one or two days. When it's over, it's over, even without an answer. Then the answer is: "Harder than two days."</li><li><b>A result:</b> half a page, or five minutes of telling.</li></ul>
<p>What's built in the process is <b>thrown away</b>. That's the hardest part.</p>
`
    },
    {
      heading: 'Prototypes',
      html: `
<p>A <b>prototype</b> answers a question about people: do they understand it? Do they want it? Paper is often enough. Five people who try out a drawing find most of the coarse mistakes, and it costs an afternoon.</p>
<p>Beware: a prototype that works well arouses desire. "But it's already finished!" Say it <i>beforehand</i>: "This is made of cardboard." It even helps to make it look a bit like cardboard.</p>
`
    },
    {
      heading: 'The riskiest thing first',
      html: `
<p>The natural order is: easy things first, then you've got something to show. The clever order is the other way round. If the till really can't do it, you want to know in week 1 and not in week 9. Ask: <b>"What would kill the whole project if it didn't work?"</b> And try that first.</p>
`,
      tip: 'Write on the card in advance what you\'ll do with each answer: "If yes: R3 into sprint 2. If no: Ida types it in by hand." If both answers lead to the same thing, you don\'t need the spike.'
    }
  ],
  exercises: [
    {
      id: 'unknown-work-1',
      title: 'The timebox is over',
      instructions: `<p>Two days were planned, and Sam: "I'm nearly there, just one more day!" What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What do we know now? Is that enough for deciding? If not, we\'ll decide together whether another day is worth it to us."', why: 'The timebox isn\'t there to annoy. It forces you to look.' },
      { text: '"No, stop, throw it all away."', why: 'Then you\'ll lose what you\'ve already learned, too.' },
      { text: '"Do it at the weekend."', why: 'No.' },
      { text: '"All right, one more."', why: 'On Thursday, he\'s nearly there.' }
    ],
      answer: 0
    },
    {
      id: 'unknown-work-2',
      title: 'What\'s the right answer to it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Spike', 'Prototype', 'Simply build it'],
      items: [
      { text: 'Can the old till talk to the app?', bucket: 'Spike', why: '' },
      { text: 'How fast is the search with 50,000 plants?', bucket: 'Spike', why: '' },
      { text: 'Do customers understand what "collect" means?', bucket: 'Prototype', why: '' },
      { text: 'Do they find the button?', bucket: 'Prototype', why: '' },
      { text: 'A list with 20 plants, like the one before', bucket: 'Simply build it', why: '' },
      { text: 'Change the text on the start page', bucket: 'Simply build it', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the result of a spike?', options: ['A finished function', 'Knowledge that you need for a decision', 'A document of 20 pages', 'An estimate in hours'], answer: 1, explain: 'The code from it is thrown away.' },
    { q: 'What do you begin with in a project with a lot of uncertainty?', options: ['With the easiest thing, for motivation', 'With the thing that would kill the project if it didn\'t work', 'With the design', 'With what the boss likes'], answer: 1, explain: 'You want to find that out in week 1.' },
    { q: 'The timebox for a spike is over, without a clear answer. What now?', options: ['Simply go on', 'Look at what you know, and decide consciously whether another day is worth it', 'Say that it doesn\'t work', 'Estimate anyway'], answer: 1, explain: 'That it was harder than two days is an answer, too.' }
  ],
  project:
  {
    id: 'unknown-work-p',
    title: 'Your experiment',
    instructions: `<p>Something that you don't know whether it'll work.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The question, so that you can answer yes or no', placeholder: '...', rows: 4 }, { label: '2. The time limit', placeholder: '...', rows: 4 }, { label: '3. How do you find out as cheaply as possible?', placeholder: '...', rows: 4 }, { label: '4. If yes: what then? If no: what then?', placeholder: '...', rows: 4 }],
    checklist: ['The time limit is at most two days', 'What I make for it may be thrown away', 'The two answers lead to different things'],
    model: `<p><b>Question:</b> Can I work on the train (4 hours, twice a week) if I move to the country?</p>
<p><b>Limit:</b> two journeys next week.</p>
<p><b>Cheaply:</b> buy a day ticket, take the laptop, do real work.</p>
<p><b>If yes:</b> look at the house on Saturday. <b>If no:</b> stop looking at houses there, no matter how lovely the garden is.</p>
<p><b>Result:</b> network for 70 minutes out of 240. Lovely garden, though.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
