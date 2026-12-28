window.LESSONS.push({
  id: 'waterfall',
  title: 'Waterfall',
  summary: 'One phase after the other, and where that still fits.',
  sections: [
    {
      heading: 'One room at a time',
      html: `
<p>In the <b>waterfall</b> model, you finish a phase before the next one begins. First all requirements, then the whole design, then all the code, then all the tests. Like water, the work only flows down.</p>
<p>The picture is often traced back to a 1970 paper by Winston Royce. The funny thing: Royce drew it and wrote right below that done simply like this, it's "risky and invites failure". He recommended feedback between the steps. Many people have only copied the drawing.</p>
`
    },
    {
      heading: 'Why it\'s tempting, and why it hurts',
      html: `
<p>It's easy to explain. Everybody knows what comes next. You can write a fixed price and a date into a contract.</p>
<p>But it rests on one big assumption: <b>that you know at the beginning what is right.</b> Customers see something for the first time near the end. If the idea was wrong, you learn it when nearly all the money is spent. And because testing comes last, it's the phase that gets squeezed when time runs out.</p>
`
    },
    {
      heading: 'Where it still fits',
      html: `
<ul><li>The requirements are <b>really known and stable</b>, for example a tax form that is fixed by law.</li><li>Changing something later is <b>very expensive or impossible</b>, such as a chip in a million devices.</li><li>An authority wants to <b>approve</b> one step before the next.</li><li>You've built <b>nearly the same</b> thing before.</li></ul>
<p>Even then, good teams let small pieces flow ahead, to see early whether the plan holds.</p>
`,
      tip: 'If a contract forces you into a waterfall, ask for one thing: a running part that the client can touch after a quarter of the time.'
    }
  ],
  exercises: [
    {
      id: 'waterfall-1',
      title: 'Waterfall or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fits', 'Doesn\'t fit'],
      items: [
      { text: 'Move a payroll system to a new version, with the same rules as before', bucket: 'Fits', why: 'Known and stable.' },
      { text: 'The program in a pacemaker, approved step by step', bucket: 'Fits', why: 'Changes afterwards are hardly possible.' },
      { text: 'An app for a group of users that nobody has talked to yet', bucket: 'Doesn\'t fit', why: 'You\'ll learn on the way.' },
      { text: 'A game that has to be fun', bucket: 'Doesn\'t fit', why: 'Nobody can write "fun" into a requirement.' },
      { text: 'Print the same yearly report in a second language', bucket: 'Fits', why: 'Done many times before.' },
      { text: 'Plant Clinic, where nobody knows whether people will send photos', bucket: 'Doesn\'t fit', why: 'Try that first.' }
    ]
    },
    {
      id: 'waterfall-2',
      title: 'The late surprise',
      instructions: `<p>A waterfall project has 20 weeks. In week 17, testing begins. It finds that the booking rules are wrong. What went wrong first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The developers built badly.', why: 'They built what was written.' },
      { text: 'The client changed their mind.', why: 'The client is seeing it for the first time.' },
      { text: 'The testers are too slow.', why: 'They found it on the first day.' },
      { text: 'Nobody could see or try the booking rules before week 17.', why: 'The price of the model: feedback comes late.' }
    ],
      answer: 3,
      explain: 'Waterfall doesn\'t make more mistakes. It shows them later.'
    }
  ],
  quiz: [
    { q: 'On which assumption does waterfall rest?', options: ['That developers are fast', 'That you know at the beginning what is right', 'That testing isn\'t needed'], answer: 1, explain: 'When that is true, it works well.' },
    { q: 'What often happens to testing in a waterfall project?', options: ['It\'s done twice', 'It\'s done first', 'It gets squeezed, because it\'s last and the date stays'], answer: 2, explain: 'Late phases pay for the delay of the early ones.' },
    { q: 'Which job fits waterfall best?', options: ['Rules fixed by law, and a system built many times before', 'A new idea for users you don\'t know', 'A product whose market changes every month'], answer: 0, explain: 'Known, stable, repeated.' }
  ],
  project:
  {
    id: 'waterfall-p',
    title: 'Two weeks earlier',
    instructions: `<p>Imagine you have to build Plant Clinic as a waterfall, because the contract says so. Where can you still get feedback early?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. In analysis: what could you show Lena and Paul, before anybody signs?', placeholder: '...', rows: 4 }, { label: '2. In design: what could customers try?', placeholder: '...', rows: 4 }, { label: '3. In implementation: which small part would you finish first, and who tries it?', placeholder: '...', rows: 4 }, { label: '4. What would you write into the contract, so that a change isn\'t a war?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s something to touch in every phase', 'Paul\'s front desk is in it', 'A way of changing things is agreed before it\'s needed'],
    model: `<p><b>Analysis:</b> walk through one day on paper with Lena and Paul: 14 bookings, two cancellations, a power cut.</p>
<p><b>Design:</b> five customers try a clickable drawing on a phone.</p>
<p><b>Implementation:</b> "send a photo, and Lena sees it" first. Lena uses it for a week.</p>
<p><b>Contract:</b> wishes are collected, get a price within three days, and Rosa decides. Two days of small changes are included.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
