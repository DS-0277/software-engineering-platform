window.LESSONS.push({
  id: 'help-push',
  title: 'Help or push?',
  summary: 'Where persuasion becomes a trick.',
  sections: [
    {
      heading: 'Priya has an idea',
      html: `
<p>Priya looks after the marketing. Sales of the ten-trip card are weak. The idea: whoever buys a single ticket gets the ten-trip card put into the basket automatically. Anybody who doesn't want it can take it out again. "Everybody does that," says Priya. "And for many people, it really is cheaper."</p>
<p>You sit there with an uneasy feeling. Is that advice, or is it already a trick?</p>
`
    },
    {
      heading: 'Three questions',
      html: `
<p>Every design steers. The order of a list already does. So "don't influence anybody" isn't possible. But you can ask yourself three things:</p>
<ol><li><b>The window test:</b> would Bea say that to somebody's face at the window? "I've put another card in for you, for $84, you can take it out again." Bea would blush.</li><li><b>The daylight test:</b> would we show the page if a journalist asked how it works?</li><li><b>The regret test:</b> how many people would say a week later: "I didn't want that"? (Refunds and angry calls count them for you.)</li></ol>
`
    },
    {
      heading: 'Good pushes exist',
      html: `
<p>A <b>nudge</b> is a small push that leaves people free and helps them: the healthy dish at eye level, the reminder before the appointment, "Your last ferry leaves in 40 minutes". The difference lies in the direction. A nudge pushes <b>where the person wants to go</b>. The opposite, everything that puts stones in the way, is called <b>sludge</b>.</p>
`
    },
    {
      heading: '"But it works!"',
      html: `
<p>Tricks work, in the first week. The number that Priya looks at goes up. The numbers that nobody looks at also go up: refunds, calls, one-star ratings, people who never come back. Whoever measures the success of a design must therefore <b>always measure the regret as well</b>.</p>
`,
      tip: 'Never fight with "That\'s evil!". Ask instead: "What would happen if we asked openly?" Then test both and count the refunds.'
    }
  ],
  exercises: [
    {
      id: 'help-push-1',
      title: 'Help or trick?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Help', 'Trick'],
      items: [
      { text: '"Your last ferry leaves in 40 minutes"', bucket: 'Help', why: 'Open, true, useful.' },
      { text: 'Insurance is already ticked', bucket: 'Trick', why: 'Nobody chose it.' },
      { text: '"Many families take the day ticket: $20 instead of $24"', bucket: 'Help', why: 'True, and people can decide.' },
      { text: '"No thanks, I don\'t like saving money" as the way to say no', bucket: 'Trick', why: 'Shames people. That\'s called confirmshaming.' },
      { text: 'The cheapest suitable ticket is at the top', bucket: 'Help', why: 'In the direction of the person.' },
      { text: '"3 people are looking at this trip!", made up by a random number', bucket: 'Trick', why: 'A lie.' }
    ]
    },
    {
      id: 'help-push-2',
      title: 'Priya\'s ten-trip card',
      instructions: `<p>What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Don\'t mention the card at all, to be on the safe side', why: 'Then Leila goes on paying too much.' },
      { text: 'Put it in, but show a clear hint above it', why: 'It still wasn\'t the person\'s decision.' },
      { text: 'Say it openly beside the single ticket: "From the 8th trip on, the card is cheaper", with a button "Take the card"', why: '$84 for ten trips instead of $120. The number convinces by itself.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What makes the difference between a nudge and a trick?', options: ['A nudge is open and pushes where the person wants to go', 'Nudges only exist in politics', 'A trick always costs money, while a nudge never has anything to do with buying or paying'], answer: 0, explain: 'And people stay free to say no.' },
    { q: 'What does the "window test" ask?', options: ['Whether the page can be read at the window in bright light', 'Whether the window has the right size', 'Whether a person would say it to somebody\'s face'], answer: 2, explain: 'What you\'d be ashamed to say doesn\'t belong on a screen either.' },
    { q: 'Sales are up 12% after a trick. Which number do you ask for?', options: ['Next week\'s sales, since the effect probably gets even stronger with time', 'Refunds, complaints, and how many come back', 'The number of colours'], answer: 1, explain: 'Always measure the regret along with the success.' }
  ],
  project:
  {
    id: 'help-push-p',
    title: 'Three questions for your project',
    instructions: `<p>Find a place in your project (or in an app you use) that pushes people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does it push people to do? With what means?', placeholder: '...', rows: 4 }, { label: 'Window test: how would it sound if a person said it aloud?', placeholder: '...', rows: 4 }, { label: 'Daylight test and regret test', placeholder: '...', rows: 4 }, { label: 'Who benefits?', placeholder: '...', rows: 4 }, { label: 'The open version', placeholder: '...', rows: 4 }],
    checklist: ['The open version would still sell something, or reach the goal'],
    model: `<p><b>A gym:</b> "First month free" in large letters, "then 24 months for $59" in grey.</p>
<p><b>Window:</b> "It's free! Oh, and then you're paying for two years." Nobody would say that.</p>
<p><b>Daylight:</b> no. <b>Regret:</b> very high, see the reviews.</p>
<p><b>Who benefits:</b> the gym, and only until people leave.</p>
<p><b>Open:</b> "$59 a month for 24 months. The first one's free. What does it cost without a contract? $79."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
