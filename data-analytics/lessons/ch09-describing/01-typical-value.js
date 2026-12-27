window.LESSONS.push({
  id: 'typical-value',
  title: 'What is typical?',
  summary: 'Mean, median and mode, and when each misleads.',
  sections: [
    {
      heading: 'Three answers to one question',
      html: `
<p>"What does a customer usually spend?" There are three ways to answer with a single number:</p>
<div class="tbl"><table><tr><th>Name</th><th>How</th><th>Orders in June 2026</th></tr><tr><td><b>Mean</b> (average)</td><td>sum divided by number</td><td>$27.41</td></tr><tr><td><b>Median</b></td><td>the value in the middle after sorting</td><td>$22.80</td></tr><tr><td><b>Mode</b></td><td>the most frequent value</td><td>a few cheap products</td></tr></table></div>
<p>The difference between $27.41 and $22.80 isn't a mistake in the calculation. A few large orders pull the mean up. The median doesn't notice them: whether the largest order was $131 or $13,100, the one in the middle stays the same.</p>
`
    },
    {
      heading: 'Which one, when?',
      html: `
<ul><li><b>Median</b> for "typical": income, rents, order sizes, waiting times. Everywhere with a few very large values.</li><li><b>Mean</b> when the <b>total</b> matters: average order × number of orders = sales. With the median this doesn't work.</li><li><b>Mode</b> for things that can't be calculated: the most frequent size, the most frequent reason for a return.</li></ul>
<p>If mean and median are close to each other, take the mean, since everybody knows it. If they are far apart, give both, and say why: "Half of the orders are below $23. A few large ones lift the average to $27."</p>
`
    },
    {
      heading: 'Traps',
      html: `
<ul><li>An average of <b>two groups</b> can be a value that nobody has. Half of the customers come at 10 o'clock, the other half at 5: on average at half past one, when the shop is empty.</li><li>An average without the <b>number</b> behind it: 4.8 stars from 3 reviews.</li><li>"The average customer" doesn't exist. Nobody has 1.9 children.</li></ul>
`,
      tip: 'Before you write down an average, look at the smallest and the largest value. It takes two seconds and saves you from the one order that somebody typed with two zeros too many.'
    }
  ],
  exercises: [
    {
      id: 'typical-value-1',
      title: 'Both numbers, and a wedding',
      instructions: `<p>Twelve orders from Saturday. A wedding order of $640 is among them.</p>
<ol><li><code>E2</code> and <code>E3</code>: mean and median of all orders.</li><li><code>E4</code> and <code>E5</code>: the same <b>without</b> the wedding (row 8).</li><li><code>E6</code>: by how many percent does the mean fall if the wedding is left out? <code>E7</code>: by how many percent does the median fall?</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Amount | | Question | Answer
1 | 18.5 | | Mean, all
2 | 24 | | Median, all
3 | 9.5 | | Mean without the wedding
4 | 31 | | Median without the wedding
5 | 22 | | Mean falls by
6 | 15 | | Median falls by
7 | 640
8 | 27.5
9 | 12
10 | 45
11 | 19.5
12 | 26
!format B 0.00
!format E2:E5 0.00
!format E6:E7 0.0%
!width D 220
!input E2:E7`,
      goals: [
      { t: 'Mean and median of all orders', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B13)') && h.is('E3', '=MEDIAN(B2:B13)')); } },
      { t: 'Both without the wedding', f: function (s, h) { return (h.is('E4', '=(SUM(B2:B13)-B8)/11') && h.is('E5', '=MEDIAN(B2:B7,B9:B13)')); } },
      { t: 'How far each of them falls', f: function (s, h) { return (h.is('E6', '=1-((SUM(B2:B13)-B8)/11)/AVERAGE(B2:B13)', { within: 0.001 }) && h.is('E7', '=1-MEDIAN(B2:B7,B9:B13)/MEDIAN(B2:B13)', { within: 0.001 })); } }
    ],
      ask: [
      { q: 'What do you write to Milo?', options: [['"A typical order is about $22. In addition there was one wedding order of $640."', 'Both facts, clearly separated.'], ['"A typical order is about $22", without a word about the wedding', 'Then 72% of the sales of the day are missing from the report.'], ['"On average a customer spends $74."', 'Not one of the eleven normal customers spent as much.']], answer: 0 }
    ],
      hint: '<code>=AVERAGE(B2:B7,B9:B13)</code> skips row 8.',
      solution: `E2: =AVERAGE(B2:B13)
E3: =MEDIAN(B2:B13)
E4: =AVERAGE(B2:B7,B9:B13)
E5: =MEDIAN(B2:B7,B9:B13)
E6: =1-E4/E2
E7: =1-E5/E3`
    },
    {
      id: 'typical-value-2',
      title: 'Mean, median or mode?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Median', 'Mean', 'Mode'],
      items: [
      { text: 'The rent that a normal flat in the town costs', bucket: 'Median', why: 'A few villas would lift the mean.' },
      { text: 'How long a customer usually waits for an answer', bucket: 'Median', why: 'Three forgotten e-mails make the mean useless.' },
      { text: 'Sales per day, to estimate the total for 30 days', bucket: 'Mean', why: 'Only the mean times the number gives the total.' },
      { text: 'How much compost per pot is needed, to order for 500 pots', bucket: 'Mean', why: 'Again: times the number.' },
      { text: 'The most frequent reason for a return', bucket: 'Mode', why: 'Reasons can\'t be added up.' },
      { text: 'The pot size that should always be in stock', bucket: 'Mode', why: 'The size asked for most often.' }
    ]
    }
  ],
  quiz: [
    { q: 'In a list of orders, one of $30 is changed to $30,000 by a typing error. What happens?', options: ['Mean and median rise by the same amount', 'The mean rises a lot, the median hardly at all', 'The median rises a lot', 'Nothing'], answer: 1, explain: 'That is why the median is called robust.' },
    { q: 'You know the average order and the number of orders. What do you get by multiplying them?', options: ['The total sales', 'The median', 'The largest order', 'The profit'], answer: 0, explain: 'This only works with the mean.' },
    { q: 'Mean $50, median $20. What do you suspect?', options: ['A mistake in the calculation', 'Everybody buys for about $35', 'A few very large values', 'Many values of 0'], answer: 2, explain: 'The further apart, the more lopsided the data.' }
  ],
  project:
  {
    id: 'typical-value-p',
    title: 'The average that nobody has',
    instructions: `<p>A newspaper writes: "Employees in Saltmarsh earn $4,900 a month on average." Tess earns $3,200, as do most of her friends, and she is annoyed.</p>
<p>Explain to her in at most six sentences how the number can be right and still not fit her. Then say which number the newspaper should have given.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How the number comes about', placeholder: '...', rows: 4 }, { label: 'Which number would have been better, and why', placeholder: '...', rows: 4 }, { label: 'One question for the newspaper', placeholder: '...', rows: 4 }],
    checklist: ['The explanation works without a formula', 'It names the few high incomes that pull the mean up', 'The median is explained in one sentence', 'The question asks for something that is missing: who was counted, or how many'],
    model: `<p><b>How the number comes about.</b> All incomes are added up and divided by the number of people. If nine people earn $3,200 and the owner of a company $20,200, the average is $4,900. The sum is right, but nine of ten earn less.</p>
<p><b>The better number.</b> The median: put all people in a row by their income and take the one in the middle. Half earn less than this person, half earn more. With incomes, it fits what people see around them much better.</p>
<p><b>A question for the newspaper.</b> Were part-time employees and apprentices counted as well, and is it before or after tax?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
