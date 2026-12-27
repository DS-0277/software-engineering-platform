window.LESSONS.push({
  id: 'finishing-sooner',
  title: 'Finishing sooner',
  summary: 'Crashing and fast tracking: what it costs to save days, and where they are worth it.',
  sections: [
    {
      heading: 'Two ways',
      html: `
<p>The plan says 28 May, the festival is on 15 May. Before you talk anybody into working harder, there are two tools.</p>
<p><b>Crashing:</b> you buy time. More people, overtime, express delivery, a rented machine. It costs <b>money</b>.</p>
<p><b>Fast tracking:</b> you overlap what was planned one after the other. The painter begins while the plasterer is still in the last room. It costs no money but <b>risk</b>: if something changes in the first part, the second one is done twice.</p>
`
    },
    {
      heading: 'Only on the critical path',
      html: `
<p>The most common mistake: "Everybody works on Saturdays now!" Three quarters of the people work on tasks with spare time. You pay all of them, and the end doesn't move by a day.</p>
<p>So go like this:</p>
<ol><li>Look at the <b>critical path</b> only.</li><li>For each task on it, ask: how many days can be saved, and <b>what does one day cost</b>?</li><li>Take the <b>cheapest</b> day.</li><li>Look again. Perhaps there is a <b>second critical path</b> now. Then you have to shorten both.</li><li>Repeat until it fits, or until the next day costs more than it's worth.</li></ol>
`
    },
    {
      heading: 'What is a day worth?',
      html: `
<p>Before you buy, you need to know what a day is worth to Rosa. If the café brings $330 a day, then an express delivery for $200 a day is a good deal and a night shift for $900 isn't. For the festival it's different: there, only the day before counts, and ten days are worth nothing if the eleventh is missing.</p>
`,
      tip: 'Often the third way is the best: <b>leave something out</b>. Two weeks can\'t be bought, but the wooden wall at the entrance can also be built in June.'
    }
  ],
  exercises: [
    {
      id: 'finishing-sooner-1',
      title: 'Overlap?',
      instructions: `<p>The kitchen builder could begin before the town has approved the plan of the ventilation. That would save eight days. In your experience, one of five plans is changed. Rebuilding would cost $3,000 and six days. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Always, eight days are a lot.', why: 'And if the bad case would ruin the project?' },
      { text: 'Never, that\'s too risky.', why: 'Work it out first.' },
      { text: 'On average, that\'s 1/5 of $3,000 and 1/5 of 6 days, so $600 and about one day, for a gain of eight. If Rosa can live with the bad case, it\'s worth it.', why: 'Fast tracking is a bet. You can work out whether it\'s a good one, and the sponsor should know about it.' }
    ],
      answer: 2
    },
    {
      id: 'finishing-sooner-2',
      title: 'Cheap days first',
      instructions: `<p>The plan is too long by five days. Only these tasks can be shortened: <b>A</b> by 1 day ($400), <b>C</b> by up to 3 days ($250 per day), <b>D</b> by up to 2 days ($150 per day), <b>B</b> by up to 2 days ($90 per day). Reach the deadline. The cheapest way costs $1,050.</p>`,
      kind: 'plan',
      plan: `start 2027-04-05
deadline 2027-04-28
A | Walls | 6
B | Paint outside | 5 | A
C | Kitchen | 9 | A
D | Safety check and repairs | 5 | C
E | Clean | 3 | B, D`,
      can: ['days'], show: ['gantt', 'net'],
      goals: [
      { t: 'The deadline holds', f: function (s, h) { return (s.R.spare >= 0); } },
      { t: 'No task is shorter than possible (A 5, B 3, C 6, D 3)', f: function (s, h) { return (h.t('A').d >= 5 && h.t('B').d >= 3 && h.t('C').d >= 6 && h.t('D').d >= 3 && h.t('E').d === 3); }, keep: true },
      { t: 'At most $1,050 for the days saved', f: function (s, h) { return (s.R.spare >= 0 && (6 - h.t('A').d) * 400 + (5 - h.t('B').d) * 90 + (9 - h.t('C').d) * 250 + (5 - h.t('D').d) * 150 <= 1050); } }
    ],
      ask: [
      { q: 'B costs only $90 a day. Why don\'t you touch it?', options: [['It isn\'t on the critical path. Shortening it doesn\'t move the end by an hour', 'This is the most expensive kind of cheap.'], ['It would be dangerous', 'Not at all. Just useless.'], ['It\'s too cheap to be good', 'The price isn\'t the reason.']], answer: 0 }
    ],
      hint: 'First D, two days at $150. Then C, three days at $250. A stays as it is.',
      solution: `days D 3
days C 6`
    }
  ],
  quiz: [
    { q: 'What is fast tracking?', options: ['Paying for overtime', 'Overlapping tasks that were planned one after the other', 'Leaving out quality checks', 'Working through the night'], answer: 1, explain: 'It costs risk instead of money.' },
    { q: 'Where do you save days first?', options: ['Where it is cheapest in the whole plan', 'On the longest task', 'Where a day is cheapest on the critical path', 'Everywhere at once'], answer: 2, explain: 'Days saved off the critical path don\'t arrive at the end.' },
    { q: 'After shortening, a second path has become critical. What now?', options: ['The project can\'t be shortened any more', 'You only shorten the first path', 'To win another day, you have to shorten both, or a task that lies on both', 'You begin again'], answer: 2, explain: 'That\'s why each further day gets more expensive.' }
  ],
  project:
  {
    id: 'finishing-sooner-p',
    title: 'Two weeks earlier',
    instructions: `<p>Take the café plan from Lesson 7.5. Imagine that the festival is moved to 24 April.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which tasks are on the critical path?', placeholder: '...', rows: 4 }, { label: '2. For three of them: how many days, at what price or with what risk?', placeholder: '...', rows: 4 }, { label: '3. What could be left out or done later?', placeholder: '...', rows: 4 }, { label: '4. Your recommendation to Rosa in three sentences, with the price', placeholder: '...', rows: 4 }],
    checklist: ['I only shorten what is critical', 'I looked for a second critical path', 'Leaving something out is one of the options', 'Rosa gets a price for each day'],
    model: `<p><b>Critical:</b> frame and roof, water and electricity, floor and paint, kitchen, training.</p>
<p><b>Shorten:</b> Water: a second electrician, 2 days, $500. Paint: begins in the guest room while the floor in the kitchen is still being laid, 3 days, risk: dust in the fresh paint. Training: begins in parallel with the kitchen, in the canteen of the school, 4 days, $150.</p>
<p><b>Leave out:</b> The second coat outside can wait until May.</p>
<p><b>To Rosa:</b> "We can be ready on 22 April. It costs $650 and carries the risk that we paint one wall twice. I recommend it if the festival really moves; otherwise I'd keep the three weeks of reserve."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
