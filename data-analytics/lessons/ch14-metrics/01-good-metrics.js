window.LESSONS.push({
  id: 'good-metrics',
  title: 'What makes a good metric',
  summary: 'Clear, comparable, hard to game, leading or lagging.',
  sections: [
    {
      heading: 'A number that leads to action',
      html: `
<p>A <b>metric</b> is a number that you look at again and again to decide something. Fern & Field could calculate thousands of them. Good ones pass this test:</p>
<ol><li><b>Clear</b>: everybody understands it in the same way. "Active customers" isn't clear, "customers with an order in the last 90 days" is.</li><li><b>Comparable</b>: across time and across shops. Rates and averages usually are, totals often aren't.</li><li><b>Changeable</b>: somebody can do something about it. Nobody can change the weather.</li><li><b>Hard to game</b>: it doesn't get better when people cheat.</li><li><b>Close to what matters</b>: customers who come back, not clicks.</li></ol>
<p>Numbers that only ever rise and feel good are called <b>vanity metrics</b>: "12,000 followers", "50,000 page views since the start".</p>
`
    },
    {
      heading: 'Leading and lagging',
      html: `
<ul><li>A <b>lagging</b> metric tells what has happened: sales, profit. Certain, but too late to change it.</li><li>A <b>leading</b> metric moves earlier: orders of seedlings, questions in the shop, late parcels. Less certain, but there is still time.</li></ul>
<p>You need both: "Late parcels rise in week 1, bad reviews in week 3, fewer orders in week 6."</p>
<p>And a <b>guardrail</b>: a second metric that shows whether you are damaging something. Faster delivery, but not with more broken pots.</p>
`,
      tip: 'Ask of every number on a dashboard: "What would we do if it doubled? And if it halved?" If the answer is "nothing" both times, delete it.'
    }
  ],
  exercises: [
    {
      id: 'good-metrics-1',
      title: 'Leading or lagging?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Lagging', 'Leading'],
      items: [
      { text: 'Sales of last quarter', bucket: 'Lagging', why: 'It is over.' },
      { text: 'Number of open offers for garden projects', bucket: 'Leading', why: 'They may become orders.' },
      { text: 'Number of customers who cancelled in June', bucket: 'Lagging', why: 'They are gone.' },
      { text: 'Parcels that left the warehouse late today', bucket: 'Leading', why: 'The complaints will follow.' },
      { text: 'Annual profit', bucket: 'Lagging', why: 'The latest of all.' },
      { text: 'Bookings for the spring workshop', bucket: 'Leading', why: 'People who come will buy, too.' }
    ]
    },
    {
      id: 'good-metrics-2',
      title: 'One number for the café corner',
      instructions: `<p>Fern & Field puts up two tables with coffee. What shows best whether it is worth it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Number of coffees sold since the opening', why: 'Only ever rises.' },
      { text: 'Profit per week after milk, coffee and wages, compared with the four weeks before in the same shop', why: 'Clear, comparable, and it can also turn out negative.' },
      { text: 'Number of photos of the café corner on Instagram', why: 'Nice, but nobody can pay the rent with it.' },
      { text: 'Average rating in the guest book', why: 'Those who write in guest books are friendly.' }
    ],
      answer: 1,
      explain: 'A good metric can also say "no".'
    }
  ],
  quiz: [
    { q: '"18,000 app downloads since the start." What kind of number is this?', options: ['A leading metric', 'A vanity metric: it only rises and says nothing about the benefit', 'A guardrail', 'A rate'], answer: 1, explain: 'How many use the app each week?' },
    { q: 'What is a guardrail metric for?', options: ['To make the dashboard fuller', 'To notice whether improving one number damages something else', 'To replace the target', 'For accounting'], answer: 1, explain: 'Faster, but not with more broken pots.' },
    { q: 'Which definition of "active customer" is good?', options: ['Customers who like us', 'Customers in the database', 'Customers with at least one complete order in the last 90 days', 'Regular customers'], answer: 2, explain: 'Two people would count the same number.' }
  ],
  project:
  {
    id: 'good-metrics-p',
    title: 'Three metrics for the delivery van',
    instructions: `<p>Omar's new electric van delivers in Saltmarsh and Oakford. He wants "all the numbers". Give him three, plus one guardrail.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Metric 1, with an exact definition', placeholder: '...', rows: 4 }, { label: 'Metric 2, with an exact definition', placeholder: '...', rows: 4 }, { label: 'Metric 3, with an exact definition', placeholder: '...', rows: 4 }, { label: 'The guardrail, and against what it protects', placeholder: '...', rows: 4 }],
    checklist: ['Each definition says what is counted, and per what', 'At least one is a leading metric', 'No metric can only ever rise', 'The guardrail shows a possible damage of the others'],
    model: `<p><b>1. On time</b>: share of deliveries in the promised two-hour window, per week.</p>
<p><b>2. Cost per delivery</b>: electricity, wages and leasing of the week, divided by the deliveries of the week.</p>
<p><b>3. Deliveries booked for the next 7 days</b> (leading): shows early whether a second tour is needed or the van will stand still.</p>
<p><b>Guardrail</b>: broken or refused goods per 100 deliveries. It protects against driving too fast to get 1 and 2 right.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
