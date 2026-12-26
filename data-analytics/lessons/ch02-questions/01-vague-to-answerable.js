window.LESSONS.push({
  id: 'vague-to-answerable',
  title: 'From vague to answerable',
  summary: 'Turning "how are we doing?" into a question that has an answer.',
  sections: [
    {
      heading: '"How are we doing?"',
      html: `
<p>You can't look this up. It has no number in it, no time and no comparison. Whatever you send back, the answer will be "that's not what I meant".</p>
<p>A question is answerable when five gaps are filled:</p>
<div class="tbl"><table><tr><th>Gap</th><th>Asks</th><th>Example</th></tr><tr><td>Measure</td><td>What exactly is counted or added up?</td><td>Sales in dollars, without returns</td></tr><tr><td>Who or what</td><td>All of it, or a part?</td><td>The three shops, without Online</td></tr><tr><td>Time</td><td>From when to when?</td><td>April to June 2026</td></tr><tr><td>Comparison</td><td>Compared with what?</td><td>The same months of 2025</td></tr><tr><td>Reason</td><td>What for?</td><td>To decide about the opening hours</td></tr></table></div>
<p>"Did the three shops sell more from April to June than in the same months last year, so that longer opening hours make sense?" Now you know which rows you need, which column you add up, and when you are finished.</p>
`
    },
    {
      heading: 'Every word can hide two meanings',
      html: `
<p>Some words sound clear until two people calculate them. Collect them. They come back in every company.</p>
<ul><li><b>Customer.</b> Somebody who ordered this month? Ever? Somebody with an account who never bought anything?</li><li><b>Sales.</b> Before or after discounts? With or without returns, taxes, delivery?</li><li><b>New.</b> New this month, or new to this product?</li><li><b>Last month.</b> The last 30 days, or the month in the calendar?</li><li><b>Best.</b> The most dollars, the most pieces, the most profit, the fastest growth?</li></ul>
<p>You don't have to fight about them. Suggest one meaning and let the other person say no: "I'd count returns as not sold. All right?"</p>
`
    },
    {
      heading: 'Compared with what?',
      html: `
<p>A number alone is neither good nor bad. $17,800 in June: is that much? The comparison decides, and each one tells a different story.</p>
<ul><li><b>With last month:</b> 25% less than May. True, and useless for a plant shop, because it is like that every year.</li><li><b>With the same month last year:</b> 12% more. This takes out the season.</li><li><b>With the target:</b> are we where we wanted to be?</li><li><b>With others:</b> did all shops grow, or only one?</li></ul>
<p>For anything with a season, the same period of last year is the first choice.</p>
`,
      tip: 'Read your question aloud and ask: could two honest people get two different numbers? If so, one word is still open.'
    }
  ],
  exercises: [
    {
      id: 'vague-to-answerable-1',
      title: 'Which question is ready?',
      instructions: `<p>Ida wants to know whether the newsletter is worth the effort. Which version could you start with today?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Can you send me everything about the newsletter?', why: 'This is the opposite of a question.' },
      { text: 'Is the newsletter successful?', why: '"Successful" can mean opened, clicked, bought, or liked.' },
      { text: 'How many people buy something after the newsletter?', why: 'Better. But how long after? And how many would have bought anyway?' },
      { text: 'Did people who got the newsletter on 4 June order more often in the 7 days after it than people who joined in the same months but don\'t get it?', why: 'Measure, group, time and comparison are all there.' }
    ],
      answer: 3,
      explain: 'The third version still has a weak point: people who asked for a newsletter may like the shop more anyway. Chapter 16 is about exactly this trap.'
    },
    {
      id: 'vague-to-answerable-2',
      title: 'Which gap is still open?',
      instructions: `<p>Each request has one gap that is wider than the others.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Measure', 'Time', 'Comparison'],
      items: [
      { text: '"Which shop did best in May 2026?"', bucket: 'Measure', why: 'Dollars, pieces, profit, growth?' },
      { text: '"How loyal were our online customers in 2025?"', bucket: 'Measure', why: 'Loyal has to become something you can count, such as the share that ordered twice.' },
      { text: '"How many hanging baskets do we sell in dollars?"', bucket: 'Time', why: 'Per day, per season, since ever?' },
      { text: '"Have returns online gone up compared with before?"', bucket: 'Time', why: 'Before what?' },
      { text: '"We sold 125 olive trees in 2025. Is that good?"', bucket: 'Comparison', why: 'Compared with 2024, with the plan, with other trees?' },
      { text: '"Online had 2,288 order lines in the first half of 2026. Should we be happy?"', bucket: 'Comparison', why: 'The number is clear, what is missing is something beside it.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which comparison is the best start for the May sales of a plant shop?', options: ['With April of the same year', 'With May of last year', 'With the average of all months', 'With the best month ever'], answer: 1, explain: 'Plants have a strong season. The same month of last year removes it.' },
    { q: '"How many customers do we have?" Why is this question not finished?', options: ['Because customers can\'t be counted', 'Because "customer" can mean different things, and there is no point in time', 'Because it needs a chart', 'Because it has no dollars in it'], answer: 1, explain: 'Everybody who ever bought? In the last year? With an account? Each gives another number.' },
    { q: 'You are not sure whether returns should count. What is the best way to go on?', options: ['Wait until somebody tells you', 'Do both versions and send them without a comment', 'Suggest one meaning, say it in one sentence, and ask whether that is all right', 'Choose one and keep it to yourself'], answer: 2, explain: 'A suggestion is easy to answer. And if nobody reacts, your report still says which meaning you used.' }
  ],
  project:
  {
    id: 'vague-to-answerable-p',
    title: 'Three vague requests',
    instructions: `<p>These three messages arrived this morning. Turn each one into a question that you could start with, using the five gaps. Choose sensible meanings yourself.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Tess: "Are the discounts hurting us?"', placeholder: 'Measure, who, time, comparison, reason', rows: 4 }, { label: 'Milo: "Is Station Road recovering?"', placeholder: '...', rows: 4 }, { label: 'Omar: "What about the seeds?"', placeholder: '...', rows: 4 }],
    checklist: ['Every question names what is counted or added up', 'Every question has a start and an end date', 'Every question compares with something', 'I wrote down at least one meaning that the other person has to confirm', 'One could tell from each question when the work is finished'],
    model: `<p><b>Tess.</b> "In the week of the 20% sale in November 2025, did we earn more dollars after the cost of the goods than in the same week of 2024? You want to decide whether we do it again this November." To confirm: we look at the week itself. Whether people only bought earlier what they would have bought in December is a second question.</p>
<p><b>Milo.</b> "Since the road opened again on 22 May, are the weekly sales of Station Road back at the level of the same weeks in 2025?" To confirm: recovering means as good as last year, not as good as Mill Lane.</p>
<p><b>Omar.</b> "Which seeds sold fewer than 50 packets from January to June 2026, compared with the same months of 2025, so that you can leave them out of the autumn order?" To confirm: 50 packets is my guess for the limit.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
