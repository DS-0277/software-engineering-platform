window.LESSONS.push({
  id: 'fix-ai',
  title: 'Fix-it set',
  summary: 'Five confident AI analyses, each with something wrong.',
  sections: [
    {
      heading: 'They sound so sure',
      html: `
<p>Five analyses from an assistant, each with a friendly text. In each one, something is wrong, and each time it is something from an earlier chapter. Your order:</p>
<ol><li>Read the <b>claim</b>. What would have to be true for it to be right?</li><li>Compare with a <b>number you know</b>.</li><li>Read the <b>query or formula</b>, with the grain in mind.</li><li>Repair it, and write <b>one sentence</b> that is right.</li></ol>
`,
      tip: 'Some of these mistakes are your own old ones. That\'s what makes you a good examiner.'
    }
  ],
  exercises: [
    {
      id: 'fix-ai-1',
      title: 'Ticket 1: "A record year for new customers"',
      instructions: `<p><i>"In the first half of 2026, you won <b>1,806 new customers</b>, more than in any year before!"</i></p>
<p><code>1,806</code> is the number of customers who were <b>active</b>. Repair the query so that it counts those whose <b>first</b> complete purchase was in 2026. Column: <code>new_customers</code>.</p>`,
      kind: 'sql',
      start: "SELECT COUNT(DISTINCT customer_id) AS new_customers\nFROM orders\nWHERE status = 'complete'\n  AND order_date >= '2026-01-01';", tables: ['orders', 'customers'],
      goals: [
      { t: 'Only the really new ones', sql: `SELECT COUNT(*) AS new_customers
FROM (
  SELECT customer_id, MIN(order_date) AS first_order
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
WHERE first_order >= '2026-01-01';`, columns: true }
    ],
      ask: [
      { q: 'What is right about "more than in any year before"?', options: [['Everything', '1,080 came in 2024, 1,113 in 2025.'], ['Nothing yet: 726 in half a year is more than half of 1,113, but half a year isn\'t a year', '"On the way to a record" would be a fair sentence.'], ['It is a lie', 'It\'s a mistake. Machines don\'t lie, they guess.']], answer: 1 }
    ],
      solution: `SELECT COUNT(*) AS new_customers
FROM (
  SELECT customer_id, MIN(order_date) AS first_order
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
WHERE first_order >= '2026-01-01';`
    },
    {
      id: 'fix-ai-2',
      title: 'Ticket 2: "Your customers spend $14.36"',
      instructions: `<p><i>"The average order at Fern & Field is only <b>$14.36</b>. I recommend a minimum order of $20."</i></p>
<p>The measure takes the average of the lines. Repair <code>Average order</code>: total sales divided by the number of different orders.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Average order': ['AVERAGE(Sales[sales])', '$#,##0.00'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'k', type: 'card', x: 0, y: 0, w: 4, h: 3, values: ['Average order'] }, { id: 't', type: 'table', x: 4, y: 0, w: 8, h: 5, rows: ['Shops[shop]'], values: ['Total sales', 'Average order'] }] }],
      goals: [
      { t: 'The average order, per order', f: function (s, h) { return (h.same('Average order', 'DIVIDE(SUM(Sales[sales]), DISTINCTCOUNT(Sales[order_id]))')); } }
    ],
      ask: [
      { q: 'What becomes of the recommendation?', options: [['It has lost its basis: the average order is $27, already above the minimum', 'A wrong number rarely comes alone. Check everything that was derived from it, too.'], ['Then a minimum of $30', 'Why? Nobody has asked for one.'], ['It stays right', 'It was based on the wrong number.']], answer: 0 }
    ],
      solution: `measure Average order = DIVIDE([Total sales], DISTINCTCOUNT(Sales[order_id]))`
    },
    {
      id: 'fix-ai-3',
      title: 'Ticket 3: "The margin is 59.4%"',
      instructions: `<p><i>"I calculated the average margin of your six categories. It is <b>59.4%</b>."</i></p>
<p>The assistant took the simple average of the six percentages. Calculate the margin of the whole company.</p>
<ol><li><b>D2:D7</b>: the profit per category (sales times margin)</li><li><b>B9</b> and <b>D9</b>: the totals</li><li><b>C9</b>: the right margin, from the totals</li><li><b>C10</b>: by how many percentage points the assistant was off (its value in C8 minus C9)</li></ol>`,
      kind: 'sheet',
      sheet: `Category | Sales | Margin | Profit
Houseplants | 160010 | 0.543 | .
Garden plants | 98006 | 0.58 | .
Pots | 75915 | 0.585 | .
Seeds & bulbs | 44135 | 0.689 | .
Care | 36260 | 0.62 | .
Tools | 33909 | 0.549 | .
Average (AI) | . | =AVERAGE(C2:C7) | .
Total | . | . | .
Off by | . | . | .
!format B $#,##0
!format C 0.0%
!format D $#,##0
!input D2:D7
!input B9:D9
!input C10
!width A 130`,
      goals: [
      { t: 'The profit per category', f: function (s, h) { return ([160010 * 0.543, 98006 * 0.58, 75915 * 0.585, 44135 * 0.689, 36260 * 0.62, 33909 * 0.549].every((x, i) => Math.abs(h.v('D' + (i + 2)) - x) < 0.01)); } },
      { t: 'The margin from the totals', f: function (s, h) { return (Math.abs(h.v('C9') - h.v('D9') / h.v('B9')) < 1e-9 && Math.abs(h.v('C9') - 0.5789) < 0.0005 && !!h.f('C9')); } },
      { t: 'The difference', f: function (s, h) { return (Math.abs(h.v('C10') - (h.v('C8') - h.v('C9'))) < 1e-9 && !!h.f('C10')); } }
    ],
      ask: [
      { q: 'Why is the simple average too high?', options: [['The largest category, houseplants, has the lowest margin, but counted no more than the small ones', 'Weights! Lesson 9.5.'], ['Because seeds are missing', 'They are in it, with too much weight.'], ['Because of rounding', 'The difference is one and a half points.']], answer: 0 }
    ],
      solution: `D2: =B2*C2
fill D2 to D3:D7
B9: =SUM(B2:B7)
D9: =SUM(D2:D7)
C9: =D9/B9
C10: =C8-C9`
    },
    {
      id: 'fix-ai-4',
      title: 'Ticket 4: "Online has exploded"',
      instructions: `<p><i>"This chart shows how the new website made Online explode, while the shops are collapsing."</i></p>
<p>The numbers are right. Repair the picture and the sentence: the scale from zero, and a title that names Online without "explode" and without a cause.</p>`,
      kind: 'chart',
      data: function (FERN) { var m = {}; FERN.sales().forEach(function (s) { if (+s.date.slice(5, 7) <= 6) { var k = s.date.slice(0, 4) + '|' + (s.shop === 'Online' ? 'Online' : 'The three shops'); m[k] = (m[k] || 0) + s.sales; } }); return Object.keys(m).sort().map(function (k) { return { year: 'H1 ' + k.split('|')[0], where: k.split('|')[1], sales: Math.round(m[k]) }; }); }, chart: { type: 'column', x: 'year', y: 'sales', color: 'where', agg: 'sum', y0: 12000, title: 'The new website made Online explode while the shops collapse' }, cut: 12000, fields: { year: { t: 'cat', label: 'half-year' }, where: { t: 'cat', label: 'where' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'zero', 'label', 'title'], types: ['column', 'line'],
      goals: [
      { t: 'The scale starts at zero', f: function (s, h) { return (h.zero); } },
      { t: 'The title names Online, without exploding and without a cause', f: function (s, h) { return (/online/i.test(h.title) && h.title.split(/\s+/).length >= 4 && !/explo|collaps|website|because|made online/i.test(h.title)); } }
    ],
      ask: [
      { q: 'And the "collapse" of the three shops?', options: [['The three shops are at about the same level as in the two years before', 'And of the small minus, more than all of it comes from Station Road and its roadworks.'], ['The shops are growing strongly', 'Not that either.'], ['True', '71,268 in 2024, 75,202 in 2025, 73,896 in 2026.']], answer: 0 }
    ],
      solution: `zero on
title Online has more than doubled in two years, the shops hold their level`
    },
    {
      id: 'fix-ai-5',
      title: 'Ticket 5: "Pots are unimportant"',
      instructions: `<p><i>"In 2026, Pots contribute only 4.0% of sales. I suggest removing them from the range."</i></p>
<p>The view is filtered to 2026, but the calculated field <code>Share</code> divides by the total of <b>all</b> years. Repair it so that the shares of 2026 add up to 100%.</p>`,
      kind: 'tableau',
      calcs: { 'Share': 'SUM([sales]) / SUM({ FIXED : SUM([sales]) })' }, formats: { 'Share': '0.0%' }, sheets: [{ name: 'Share by category', rows: ['category'], cols: ['Share'], label: ['Share'], filters: [{ f: 'YEAR(date)', in: [2026] }] }],
      goals: [
      { t: 'Pots have about 17%', f: function (s, h) { return (Math.abs(h.val({ category: 'Pots' }, 'Share') - 0.1709) < 0.001); } },
      { t: 'All shares together make 100%', f: function (s, h) { return (Math.abs(['Pots', 'Tools', 'Care', 'Houseplants', 'Garden plants', 'Seeds & bulbs'].reduce((a, c) => a + h.val({ category: c }, 'Share'), 0) - 1) < 0.001); } },
      { t: 'Only 2026 can be seen', f: function (s, h) { return (!!h.filter('YEAR(date)')); }, keep: true }
    ],
      ask: [
      { q: 'What was the mistake?', options: [['The filter was missing', 'It was there.'], ['FIXED is calculated before the normal filter, so it saw all years', 'Either the year becomes a context filter, or you take a table calculation such as percent of total.'], ['Pots were counted twice', 'No, they were divided by too much.']], answer: 1 }
    ],
      hint: 'Turn the year into a <b>context filter</b>, or change the formula to <code>SUM([sales]) / TOTAL(SUM([sales]))</code>.',
      solution: `filter YEAR(date) in 2026 context`
    }
  ],
  quiz: [
    { q: 'What do the five tickets have in common?', options: ['A typing mistake', 'An error message', 'They ran without an error, and sounded convincing', 'They were too short'], answer: 2, explain: 'That is why you check against known numbers.' },
    { q: 'The assistant\'s number is wrong. What else do you check?', options: ['Nothing', 'Everything that was derived from it, such as recommendations', 'The font', 'Its earlier conversations'], answer: 1, explain: 'Suggestions fall together with their number.' },
    { q: '"1,806 new customers." Which question uncovers the mistake most quickly?', options: ['"Are you sure?"', '"How many first-time buyers were there in the whole of last year?"', '"Which program did you use?"', '"Can you say that more briefly?"'], answer: 1, explain: '1,113. Then 1,806 in half a year is hardly believable.' }
  ],
  project:
  {
    id: 'fix-ai-p',
    title: 'Your answer to the assistant',
    instructions: `<p>Choose one of the five tickets, and write the report that Rosa gets, instead of the assistant's text.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The right number, and compared with what', placeholder: '...', rows: 4 }, { label: 'What it means', placeholder: '...', rows: 4 }, { label: 'What was wrong in the draft, in one sentence that Rosa understands', placeholder: '...', rows: 4 }, { label: 'What you\'d write differently in the request next time', placeholder: '...', rows: 4 }],
    checklist: ['The right number stands in the first sentence', 'The mistake is explained without technical terms', 'The suggestion that was based on the mistake has been withdrawn', 'The better request contains a definition or the grain'],
    model: `<p>"Hi Rosa, a customer spends <b>$27 per order</b> on average, just as much as last year. So we don't need a minimum order.</p>
<p>An earlier draft said $14.36. That was the average per product on the receipt, not per purchase. The suggestion of a minimum order of $20 is therefore off the table.</p>
<p>Next time I'll write into the request: 'One row is one product of an order. For the average order, divide the sales by the number of different orders. The result must be about 27.'"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
