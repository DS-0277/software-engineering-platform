window.LESSONS.push({
  id: 'steering-meetings',
  title: 'Steering meetings',
  summary: 'Getting decisions from busy people.',
  sections: [
    {
      heading: 'What it\'s for',
      html: `
<p>A <b>steering committee</b> (or simply: the sponsor and two others) meets every two to four weeks. It's there for <b>decisions</b> that you're not allowed to make yourself: more money, less scope, a different date, stop or go on.</p>
<p>It's not there for listening to what you've done. For that there's the report, and they've read it (or not).</p>
`
    },
    {
      heading: 'Preparing: half of the work',
      html: `
<ul><li><b>Send it two days before:</b> one page. What has to be decided, which options, what do you recommend?</li><li><b>Talk to the most important person beforehand.</b> Nobody likes to decide something large that they're hearing about for the first time. And you find out what's bothering them.</li><li><b>Decision first.</b> After three minutes, the phone rings, and somebody has to leave.</li></ul>
<p>> "I need one decision today: a second painter for $900, or opening on 18 May. I recommend the painter. Why, in two minutes."</p>
`
    },
    {
      heading: 'At the end: a sentence for everybody',
      html: `
<p>Say aloud what was decided, and look at the person: <i>"So: $900 for the painter, from Monday. Right?"</i> Then write it down in the same hour. Minutes that come after a week describe a different meeting.</p>
`,
      tip: 'Always bring a recommendation. If you only bring options, you\'re handing over your work. If you only bring a recommendation, you\'re taking away their decision.'
    }
  ],
  exercises: [
    {
      id: 'steering-meetings-1',
      title: 'Nobody wants to decide',
      instructions: `<p>The committee has put off the same question for the third time: "We need more information." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait for next time.', why: 'It\'ll be the fourth.' },
      { text: 'Get more information.', why: 'You did that last time.' },
      { text: '"What would you need in order to decide today? And this is what waiting costs: $600 a week and the slot with the kitchen builder on the 20th."', why: 'Not deciding is also a decision, and now it has a price.' },
      { text: 'Decide yourself.', why: 'Perhaps right. But the money isn\'t yours.' }
    ],
      answer: 2
    },
    {
      id: 'steering-meetings-2',
      title: 'Before, during, after?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Before', 'During', 'After'],
      items: [
      { text: 'Send one page, two days ahead', bucket: 'Before', why: '' },
      { text: 'Talk to the most important person alone', bucket: 'Before', why: '' },
      { text: 'Name the decision in the first sentence', bucket: 'During', why: '' },
      { text: 'Repeat the result aloud at the end', bucket: 'During', why: '' },
      { text: 'Write down the decision in the same hour', bucket: 'After', why: '' },
      { text: 'Tell the team what was decided and why', bucket: 'After', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a steering meeting for?', options: ['So that everybody\'s informed', 'For decisions that the project can\'t make itself', 'For checking on the project manager', 'For solving technical details'], answer: 1, explain: 'Information goes into the report.' },
    { q: 'When do you say in the meeting what you need?', options: ['At the end, after the background', 'In the first sentence', 'When somebody asks', 'In writing afterwards'], answer: 1, explain: 'After three minutes, somebody has to leave.' },
    { q: 'Why do you talk to the most important person beforehand?', options: ['To get round the others', 'So that nobody\'s surprised, and you know their concerns', 'So that the meeting can be dropped', 'That\'s forbidden'], answer: 1, explain: 'Large decisions seldom fall in the meeting itself.' }
  ],
  project:
  {
    id: 'steering-meetings-p',
    title: 'One page for a decision',
    instructions: `<p>You need a decision from somebody busy.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The decision, in one sentence', placeholder: '...', rows: 4 }, { label: '2. Two or three options, each with time, money and consequence', placeholder: '...', rows: 4 }, { label: '3. Your recommendation and why', placeholder: '...', rows: 4 }, { label: '4. By when, and what happens if nobody decides?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on half a page', 'It can be decided within ten minutes', 'It says what waiting costs'],
    model: `<p><b>To my landlord. Decision:</b> repair the bathroom window or replace it?</p>
<p><b>(1) Repair:</b> $140, next week. Will last for two or three years. <b>(2) Replace:</b> $620, in May. Lasts 25, saves heating. <b>(3) Do nothing:</b> $0, but it's been raining in since March, and the wall's getting mould.</p>
<p><b>I recommend (2)</b> and will put up with a sheet of plastic until May.</p>
<p><b>By Friday,</b> because then the window builder is in the building anyway. If not, he'll charge $90 for coming.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
