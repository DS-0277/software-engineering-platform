window.LESSONS.push({
  id: 'rule-out',
  title: 'Ruling things out',
  summary: 'Several explanations, and evidence for and against each.',
  sections: [
    {
      heading: 'Not the first story',
      html: `
<p>You know <b>where</b> it happened. Now for the <b>why</b>. Data shows the place, rarely the reason. The usual mistake: take the first explanation that fits and collect evidence only for this one.</p>
<p>Better: write down <b>at least three</b> explanations, and for each one ask: what would have to be seen if it were true? And what if it weren't?</p>
`
    },
    {
      heading: 'A table for detectives',
      html: `
<div class="tbl"><table><tr><th>Finding</th><th>Roadworks</th><th>New competitor</th><th>Milo's team</th></tr><tr><td>falls exactly from 2 March</td><td>✓</td><td>?</td><td>?</td></tr><tr><td>recovers from 23 May, the day after the end</td><td>✓</td><td>✗</td><td>✗</td></tr><tr><td>all product groups fall</td><td>✓</td><td>✗ (only what they sell)</td><td>✓</td></tr><tr><td>average order rises slightly</td><td>✓ (only determined people come)</td><td>?</td><td>✗</td></tr><tr><td>other shops unaffected</td><td>✓</td><td>✓</td><td>✓</td></tr></table></div>
<p>The most valuable findings are those that <b>contradict</b> something: they cross out a whole column. What fits everybody (last row) proves nothing.</p>
<p>What remains isn't proven, but it is the best explanation. Say it like this: "Everything we have fits the roadworks, and both of the other explanations are contradicted by the recovery at the end of May."</p>
`
    },
    {
      heading: 'Ask people',
      html: `
<p>Milo has known since 2 March that the street is dug up. A two-minute call often replaces two hours of analysis. But ask in an open way: "What was different in spring?", and not "It was the roadworks, wasn't it?"</p>
`,
      tip: 'Say how sure you are, in words that have a meaning: "certain" (seen in two sources), "likely" (fits everything, not tested), "possible" (one of several).'
    }
  ],
  exercises: [
    {
      id: 'rule-out-1',
      title: 'The test of the dates',
      instructions: `<p>If it was the roadworks, the drop must begin on 2 March and end after 22 May. Show the sales of Station Road per open day for three phases, for both years. One row per <code>phase</code>: <code>1 before</code> (1 January to 1 March), <code>2 during</code> (2 March to 22 May), <code>3 after</code> (23 May to 30 June), with <code>y2025</code> and <code>y2026</code>: sales per day with orders, 2 decimals. Sorted by phase.</p>`,
      kind: 'sql',
      start: "SELECT o.order_date,\n       SUBSTR(o.order_date, 6) AS day,\n       CASE WHEN SUBSTR(o.order_date, 6) < '03-02' THEN '1 before'\n            WHEN SUBSTR(o.order_date, 6) <= '05-22' THEN '2 during'\n            ELSE '3 after' END AS phase\nFROM orders AS o\nWHERE o.shop_id = 3 AND o.order_date BETWEEN '2026-01-01' AND '2026-06-30'\nLIMIT 10;", tables: ['orders', 'order_lines'],
      goals: [
      { t: 'Three phases, two years', sql: `WITH parts AS (
  SELECT o.order_date, SUBSTR(o.order_date, 1, 4) AS y,
         CASE WHEN SUBSTR(o.order_date, 6) < '03-02' THEN '1 before'
              WHEN SUBSTR(o.order_date, 6) <= '05-22' THEN '2 during'
              ELSE '3 after' END AS phase,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.shop_id = 3
    AND (o.order_date BETWEEN '2025-01-01' AND '2025-06-30' OR o.order_date BETWEEN '2026-01-01' AND '2026-06-30')
)
SELECT phase,
       ROUND(SUM(CASE WHEN y = '2025' THEN sales END) / COUNT(DISTINCT CASE WHEN y = '2025' THEN order_date END), 2) AS y2025,
       ROUND(SUM(CASE WHEN y = '2026' THEN sales END) / COUNT(DISTINCT CASE WHEN y = '2026' THEN order_date END), 2) AS y2026
FROM parts
GROUP BY phase
ORDER BY phase;`, ordered: true }
    ],
      ask: [
      { q: 'What do the three rows show?', options: [['The roadworks still have an effect', 'After 22 May the level of last year is back.'], ['Before and after, both years are close together. Only during the roadworks a large part is missing', 'Beginning <b>and</b> end fit. This is much stronger than the beginning alone.'], ['2026 is worse in all phases', 'Look at the first and third row.']], answer: 1 }
    ],
      hint: 'The two years go into two columns with <code>CASE</code>. Divide by <code>COUNT(DISTINCT ...)</code> of the days.',
      solution: `WITH parts AS (
  SELECT o.order_date, SUBSTR(o.order_date, 1, 4) AS y,
         CASE WHEN SUBSTR(o.order_date, 6) < '03-02' THEN '1 before'
              WHEN SUBSTR(o.order_date, 6) <= '05-22' THEN '2 during'
              ELSE '3 after' END AS phase,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.shop_id = 3
    AND (o.order_date BETWEEN '2025-01-01' AND '2025-06-30' OR o.order_date BETWEEN '2026-01-01' AND '2026-06-30')
)
SELECT phase,
       ROUND(SUM(CASE WHEN y = '2025' THEN sales END) / COUNT(DISTINCT CASE WHEN y = '2025' THEN order_date END), 2) AS y2025,
       ROUND(SUM(CASE WHEN y = '2026' THEN sales END) / COUNT(DISTINCT CASE WHEN y = '2026' THEN order_date END), 2) AS y2026
FROM parts
GROUP BY phase
ORDER BY phase;`
    },
    {
      id: 'rule-out-2',
      title: 'What contradicts most?',
      instructions: `<p>Claim: "Online grows because people from Station Road order online instead." Which finding speaks most clearly against it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Online was already growing before March', why: 'It weakens the claim, but both could be true.' },
      { text: 'Online customers from Westbury, where Station Road is, don\'t grow faster than those from the other towns', why: 'If people had switched, it would have to show exactly there.' },
      { text: 'Station Road falls', why: 'That fits the claim.' },
      { text: 'Online also sells pots', why: 'It says nothing.' }
    ],
      answer: 1,
      explain: 'Ask: what would have to be different <b>here</b> if the claim were true?'
    }
  ],
  quiz: [
    { q: 'Which finding is worth the most?', options: ['One that fits my explanation', 'One that contradicts one of the explanations', 'One that fits all', 'The largest number'], answer: 1, explain: 'It crosses out a possibility.' },
    { q: 'The drop begins with the roadworks. What makes the explanation much stronger?', options: ['A second chart of the same numbers', 'It also ends with the roadworks', 'That Milo believes it', 'That it is large'], answer: 1, explain: 'And that the other shops don\'t have it.' },
    { q: '"Likely" in your report means:', options: ['100% certain', 'It fits all findings, but hasn\'t been tested', 'One of ten possibilities', 'I hope so'], answer: 1, explain: 'Say what your words mean.' }
  ],
  project:
  {
    id: 'rule-out-p',
    title: 'Three explanations',
    instructions: `<p>The return rate of Fern & Field has risen since October 2025 from 2.7% to 3.2%. Write down three explanations and how you would tell them apart.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Explanation 1, and what would have to be seen', placeholder: '...', rows: 4 }, { label: 'Explanation 2, and what would have to be seen', placeholder: '...', rows: 4 }, { label: 'Explanation 3, and what would have to be seen', placeholder: '...', rows: 4 }, { label: 'Which check comes first, and why?', placeholder: '...', rows: 4 }],
    checklist: ['The three explanations really differ (product, delivery, recording ...)', 'For each one, a finding is named that would contradict it', 'The first check separates several explanations at once', 'The recording is among the explanations or is checked first'],
    model: `<p><b>1. One product is bad.</b> Then the returns would rise for one product or supplier only, for all channels. Contradicted if many products rise equally.</p>
<p><b>2. Delivery damages.</b> Then they rise only for Online, for fragile goods, perhaps for one carrier. Contradicted if the shops rise as well.</p>
<p><b>3. We record more carefully.</b> Since October, the shops tick returns that were never recorded before. Then all products rise, in the shops, on one day, by a jump. Contradicted if it comes gradually.</p>
<p><b>First check.</b> Returns per product, before and after 1 October. It separates 1 from 2 and 3 with one query. If a single product stands out, I am nearly done.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
