window.LESSONS.push({
  id: 'better-means',
  title: 'What does better mean?',
  summary: 'Goals, signals and measures.',
  sections: [
    {
      heading: 'The first of June',
      html: `
<p>The new booking is live. There's cake. Priya: "More visitors than ever!" Theo: "No errors!" Bea: "Three people have congratulated me." Grace asks quietly: <b>"And is it better now?"</b></p>
<p>Silence. Everybody has named something, and nobody has answered the question.</p>
`
    },
    {
      heading: 'Goal, signal, measure',
      html: `
<p>Three steps, always in this order:</p>
<div class="tbl"><table><tr><th>Goal</th><th>Signal: how would I notice?</th><th>Measure</th></tr><tr><td>Buy quickly</td><td>People need less time</td><td>Median minutes until the ticket</td></tr><tr><td>Feel safe</td><td>They call less often in a storm</td><td>Calls "Is it sailing?" per windy day</td></tr><tr><td>Come back</td><td>They buy again</td><td>Share with a second ticket within 60 days</td></tr></table></div>
<p>If you begin with the number, you measure what's easy to measure.</p>
`
    },
    {
      heading: 'Five directions',
      html: `
<p>Google's team has made a list of questions so that nothing's forgotten. It's called <b>HEART</b>: <b>H</b>appiness (what do people say?), <b>E</b>ngagement (how much do they use it?), <b>A</b>doption (do new people come?), <b>R</b>etention (do they come back?), <b>T</b>ask success (does it work out, how quickly, how many mistakes?). You don't need all five. For Lantern Ferries, it's mainly <b>T</b> and <b>H</b>.</p>
`
    },
    {
      heading: 'Three rules',
      html: `
<ol><li><b>Measure beforehand.</b> Without the "9 minutes" from February, nobody in June knows whether 4 minutes are good.</li><li><b>A counterweight for every number.</b> If the time gets shorter, but the wrong tickets increase, nothing's gained.</li><li><b>Few.</b> Three numbers that everybody knows by heart beat forty in a dashboard.</li></ol>
<p>(How to build numbers and dashboards properly is in the course <b>Data Analytics</b>.)</p>
`,
      tip: 'Ask for each number: "What would we do differently if it were twice as high? And half as high?" If the answer is "nothing", leave it out.'
    }
  ],
  exercises: [
    {
      id: 'better-means-1',
      title: 'Goal, signal or measure?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Goal', 'Signal', 'Measure'],
      items: [
      { text: '"Regulars should feel at home"', bucket: 'Goal', why: 'In words, not yet countable.' },
      { text: 'Fewer people ask Bea for the pier', bucket: 'Signal', why: 'One would notice it.' },
      { text: '12 instead of 30 questions about the pier per day', bucket: 'Measure', why: 'Counted.' },
      { text: '"Nobody misses the last ferry"', bucket: 'Goal', why: 'What we want.' },
      { text: 'Share of bookings with an error message: 8%', bucket: 'Measure', why: 'A number.' },
      { text: 'People no longer stop in the middle', bucket: 'Signal', why: 'A sign.' }
    ]
    },
    {
      id: 'better-means-2',
      title: 'The time on the page has doubled',
      instructions: `<p>Is that good?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'That depends on the goal. For booking, it\'s rather an alarm', why: 'The same number, two meanings.' },
      { text: 'It means nothing at all', why: 'It does, once you know the goal.' },
      { text: 'Yes, people like being there', why: 'Perhaps for a magazine.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What comes first?', options: ['The number that\'s easiest to get', 'The goal in words', 'The dashboard, since everybody can then choose a suitable number for themselves from it'], answer: 1, explain: 'Goal, signal, measure.' },
    { q: 'Why do you need a counterweight?', options: ['So that you notice if something else gets worse', 'So that the report\'s longer', 'Because every number has to have a second one, or it won\'t be recognised by the management'], answer: 0, explain: 'Faster, but the wrong ticket: nothing gained.' },
    { q: 'When do you measure for the first time?', options: ['One year after the launch', 'When somebody asks about it', 'Before you change anything'], answer: 2, explain: 'Otherwise there\'s nothing to compare with.' }
  ],
  project:
  {
    id: 'better-means-p',
    title: 'Your three numbers',
    instructions: `<p>Choose the measures for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three goals in words', placeholder: '...', rows: 4 }, { label: 'For each: the signal', placeholder: '...', rows: 4 }, { label: 'For each: the measure, and how you get it', placeholder: '...', rows: 4 }, { label: 'The counterweight: what mustn\'t get worse?', placeholder: '...', rows: 4 }, { label: 'The value today (or how you\'ll find it out before the launch)', placeholder: '...', rows: 4 }],
    checklist: ['For every number, I know what I\'d do if it got worse'],
    model: `<p><b>Goals:</b> the bin's outside on time; nobody quarrels; it takes hardly any time.</p>
<p><b>Signals:</b> no full bins on the street; fewer messages in the chat; app closed again quickly.</p>
<p><b>Measures:</b> forgotten collections per month; messages with "bin" in the chat; median time per opening.</p>
<p><b>Counterweight:</b> share of the work per person.</p>
<p><b>Today:</b> 3 forgotten in November, 41 messages.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
