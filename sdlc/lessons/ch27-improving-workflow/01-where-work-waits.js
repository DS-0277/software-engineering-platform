window.LESSONS.push({
  id: 'where-work-waits',
  title: 'Where work waits',
  summary: 'From the idea to the customer: hours of work, weeks of waiting.',
  sections: [
    {
      heading: 'Follow one ticket',
      html: `
<p>In August, Rosa asks: "Why does it take five weeks until a small wish is live?" Everybody's busy. Nobody's lazy. So you take <b>one</b> finished ticket and write down for every day: was anybody working on it, or was it waiting?</p>
<p>The result is nearly always the same, and nearly always a shock. "Two plants per visit": worked on for <b>three days</b>. On its way for <b>32</b>.</p>
<p>This drawing is called a <b>value stream map</b>. The share of work in the total time is the <b>flow efficiency</b>: here 3 of 32, about 9%. In many teams it's under 15%.</p>
`
    },
    {
      heading: 'Why it waits',
      html: `
<ul><li><b>Handovers.</b> Every "Now it's your turn" is a queue</li><li><b>Too much at the same time.</b> Whoever's juggling five tickets keeps four waiting. Little's law says: <i>time = started things divided by finished things per week</i>. Whoever starts less finishes sooner</li><li><b>Large parcels.</b> A review of 900 lines waits longer than one of 90</li><li><b>Fixed dates.</b> "Release is every second Thursday" means a week of waiting on average</li><li><b>One single person</b> who's the only one who may or can do it</li></ul>
<p>And the trap: speeding up a step that isn't the bottleneck changes <b>nothing</b>. If tickets wait for four days for testing, code that's written twice as fast only makes the pile in front of Elif higher.</p>
`,
      tip: 'Look at your board: which column is the fullest? That\'s not where the lazy people are. It\'s in front of the bottleneck. Everybody who\'s free helps there, instead of starting something new.'
    }
  ],
  exercises: [
    {
      id: 'where-work-waits-1',
      title: 'Jonas has finished, Elif has five tickets waiting for testing',
      instructions: `<p>What should he do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Tell Elif to hurry', why: 'She\'s the only one who can\'t start too much.' },
      { text: 'Start the next ticket, otherwise he\'s idle', why: 'Then Elif will have six tomorrow.' },
      { text: 'Help Elif: test one himself, or make one of the tests run by itself', why: 'What counts is what\'s finished, not what\'s been started.' },
      { text: 'Write faster code', why: 'It isn\'t waiting for that.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s flow efficiency?', options: ['Lines of code per hour', 'The share of real work in the total time', 'The speed of the internet'], answer: 1, explain: '10% isn\'t rare, and nobody notices it while they\'re busy.' },
    { q: 'You speed up a step that isn\'t the bottleneck. What happens?', options: ['Everything gets faster', 'The team gets smaller', 'The pile in front of the bottleneck gets higher'], answer: 2, explain: 'Improve the narrowest place first.' },
    { q: 'How do you get finished sooner without working faster?', options: ['Have fewer things started at the same time', 'Start more things in parallel', 'Have longer meetings'], answer: 0, explain: 'Little\'s law: less started, sooner finished.' }
  ],
  project:
  {
    id: 'where-work-waits-p',
    title: 'The diary of a ticket',
    instructions: `<p>Choose something that you finished recently, and follow it backwards.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. From the idea to the user: all steps, with dates', placeholder: '...', rows: 4 }, { label: '2. For each step: hours of work, days of waiting', placeholder: '...', rows: 4 }, { label: '3. The flow efficiency: work divided by the total time', placeholder: '...', rows: 4 }, { label: '4. Where\'s the longest queue? Why\'s it there?', placeholder: '...', rows: 4 }, { label: '5. One thing that you\'ll change this month', placeholder: '...', rows: 4 }],
    checklist: ['The dates come from Git and the board, not from memory', 'I haven\'t blamed anybody', 'I\'m changing the bottleneck, not my favourite step'],
    model: `<p><b>What:</b> the sign "back on Thursday".</p>
<p><b>Steps:</b> idea 2 March. Waited for Ana's yes: 9 days. Built: 3 hours. Waited for a Monday: 6 days. Waited for me to have time to install it: 7 days. Live on 24 March.</p>
<p><b>Efficiency:</b> 3 hours in 22 days. About 2%.</p>
<p><b>Longest queue:</b> Ana's yes. She only reads emails on weekends.</p>
<p><b>Change:</b> a short call on Wednesdays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
