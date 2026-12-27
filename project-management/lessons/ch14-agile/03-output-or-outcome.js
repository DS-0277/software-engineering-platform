window.LESSONS.push({
  id: 'output-or-outcome',
  title: 'Output or outcome',
  summary: 'Features shipped or problems solved.',
  sections: [
    {
      heading: '14 new functions',
      html: `
<p>"This quarter we've delivered 14 new functions!" Applause. Ida asks: "And do fewer people call now?" Silence.</p>
<p><b>Output</b> is what you make: functions, pages, tables, training days. <b>Outcome</b> is what changes for people because of it: orders are ready when customers come; nobody phones for the prices any more. <b>Impact</b> is what the company gets out of it in the end: more turnover, fewer costs.</p>
<p>You can deliver output on schedule. Outcome can only be <i>aimed at</i>. That's exactly why output is so popular in reports.</p>
`
    },
    {
      heading: 'Goals as results',
      html: `
<p>Compare:</p>
<ul><li>"Build a search." (output)</li><li>"Customers find a plant within 20 seconds." (outcome)</li></ul>
<p>With the first sentence, the team is finished when the search exists. With the second, it can also decide to leave out the search and to sort the list better. The second one gives <b>freedom about the way</b> and is strict about the result.</p>
<p>A pattern for goals: <b>who does what differently, and how much?</b> "Of ten customers with the app, eight pick up their order without a phone call."</p>
<p>Such goals are often called <b>OKR</b>: one <i>objective</i> in words, two or three <i>key results</i> in numbers. If your key results are "deliver function X", then it's a to-do list in disguise.</p>
`
    },
    {
      heading: 'Three uncomfortable questions',
      html: `
<ul><li><b>How do we notice that it works?</b> Decide on the measure before you build.</li><li><b>What would we see if it doesn't work?</b> If there's no answer, it's no goal but a hope.</li><li><b>May we take it out again?</b> A function that nobody uses costs maintenance every month.</li></ul>
`,
      tip: 'For every wish on the list, ask: "And then what\'s different for whom?" You may ask three times. At the end there\'s an outcome.'
    }
  ],
  exercises: [
    {
      id: 'output-or-outcome-1',
      title: 'Output, outcome or impact?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Output', 'Outcome', 'Impact'],
      items: [
      { text: 'The messages function is live', bucket: 'Output', why: '' },
      { text: 'Four trainings for the shop team', bucket: 'Output', why: '' },
      { text: 'Customers come when their order is really ready', bucket: 'Outcome', why: '' },
      { text: 'Ida picks up the phone five times a day instead of thirty', bucket: 'Outcome', why: '' },
      { text: 'The shop on Mill Lane sells 8% more plants', bucket: 'Impact', why: '' },
      { text: '$900 a month less in costs for phoning', bucket: 'Impact', why: '' }
    ]
    },
    {
      id: 'output-or-outcome-2',
      title: 'Rewrite it',
      instructions: `<p>Rosa's goal for the café team: "Introduce a customer card by June." What would you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Make guests happy."', why: 'A lovely thought, but how would you notice?' },
      { text: '"Introduce a customer card by May."', why: 'Faster output is still output.' },
      { text: '"By September, a third of our guests come at least twice a month. A customer card may be one way."', why: 'Who does what differently, and how much. And the way stays open.' },
      { text: '"Introduce the best customer card in town."', why: 'Best at what?' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: '"The search is finished." What\'s this?', options: ['Output', 'Outcome', 'Impact', 'A risk'], answer: 0, explain: 'What changes for people because of it?' },
    { q: 'What\'s the advantage of a goal that describes an outcome?', options: ['It\'s reached sooner', 'The team may find a simpler way there, and you notice if it doesn\'t work', 'It needs no measurement', 'It\'s easier to report'], answer: 1, explain: 'Free about the way, strict about the result.' },
    { q: 'A function was delivered on time and nobody uses it. What do you do?', options: ['Celebrate', 'Advertise it', 'Find out why, and be ready to take it out again', 'Extend it'], answer: 2, explain: 'Every function costs something as long as it exists.' }
  ],
  project:
  {
    id: 'output-or-outcome-p',
    title: 'From output to outcome',
    instructions: `<p>Take three items from your to-do list or project plan.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three outputs as they stand there', placeholder: '...', rows: 4 }, { label: '2. "And then what\'s different for whom?" Rewrite them as outcomes with a number', placeholder: '...', rows: 4 }, { label: '3. Is there an easier way to reach one of the outcomes?', placeholder: '...', rows: 4 }, { label: '4. How and when do you measure it?', placeholder: '...', rows: 4 }],
    checklist: ['Each outcome names people and a change', 'I found at least one other way', 'One of my outputs turned out to be superfluous, or I know why not'],
    model: `<p><b>1.</b> "Newsletter every month" becomes "Parents know about a school date at least a week before, without asking" (today: 9 questions a week in the chat, goal: 2). <b>2.</b> "New notice board" leads to the same outcome! So one of the two is enough. <b>3.</b> "Parents' evening about homework" becomes "Fewer than 5 of 24 children forget their homework each week."</p>
<p><b>Easier way:</b> for 1, a shared calendar that people can subscribe to. One hour instead of twelve newsletters.</p>
<p><b>Measure:</b> I count the questions in the chat, one week in October, one in December.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
