window.LESSONS.push({
  id: 'customer-metrics',
  title: 'Customer metrics',
  summary: 'Active customers, retention, churn, lifetime value.',
  sections: [
    {
      heading: 'Coming, staying, going',
      html: `
<ul><li><b>Active customers</b>: those who did something in a fixed period. For daily apps one day, for a garden shop 90 days or 12 months. At Fern & Field, 1,271 people bought within the last 90 days, and 2,416 within the last 12 months. Both are right. Which one is meant?</li><li><b>Retention</b>: the share that is still there after some time.</li><li><b>Churn</b>: the share that leaves in a period. <code>churn = 1 − retention</code>.</li><li><b>Lifetime value (LTV)</b>: what a customer brings over the whole time. A simple version: <code>gross profit per month ÷ monthly churn</code>.</li></ul>
<p>With a contract (subscription), somebody leaves on a certain date. Without a contract, nobody says goodbye. Then <b>you</b> have to set a rule: "no purchase for 12 months".</p>
`
    },
    {
      heading: 'What a small percent does over a year',
      html: `
<p>12% churn per month sounds bearable. After twelve months, of 100 customers 0.88¹² = <b>22</b> are left. With 5% it would be 54.</p>
<p>And the average lifetime is about <code>1 ÷ churn</code>: 1 / 0.12 = 8.3 months. For a box at $15 with a margin of 40%, this makes 8.3 × $6 = <b>$50</b> lifetime value. If a new subscriber costs more than this in advertising, every new one is a loss.</p>
`,
      tip: 'Report churn together with the number of newcomers. "25 left, 34 joined" is understood by everyone.'
    }
  ],
  exercises: [
    {
      id: 'customer-metrics-1',
      title: 'How long do they stay?',
      instructions: `<p>Two subscriptions, with the churn per month.</p>
<ol><li><code>B5:C5</code>: average time in months (1 / churn).</li><li><code>B6:C6</code>: lifetime value: fee × margin × months.</li><li><code>B7:C7</code>: how many of 100 are left after 12 months.</li><li><code>B8</code>: what is the lifetime value of the small box if the churn falls to 9%? (Calculate it without changing <code>B4</code>.)</li></ol>`,
      kind: 'sheet',
      sheet: ` | Small box | Large box
Fee per month | 15 | 27
Gross margin | 0.4 | 0.45
Churn per month | 0.12 | 0.08
Months |
Lifetime value |
Left after 12 months |
Small box with 9% churn |
!format B2:C2 0.00
!format B3:C4 0%
!format B5:C5 0.0
!format B6:C6 0.00
!format B7:C7 0
!format B8 0.00
!width A 210
!input B5:C7
!input B8`,
      goals: [
      { t: 'The average time', f: function (s, h) { return (h.is('B5', '=1/B4') && h.is('C5', '=1/C4')); } },
      { t: 'The lifetime value', f: function (s, h) { return (h.is('B6', '=B2*B3/B4') && h.is('C6', '=C2*C3/C4')); } },
      { t: 'Left of 100', f: function (s, h) { return (h.is('B7', '=100*(1-B4)^12', { within: 0.51 }) && h.is('C7', '=100*(1-C4)^12', { within: 0.51 })); } },
      { t: 'With 9% churn', f: function (s, h) { return (h.is('B8', '=B2*B3/0.09')); } }
    ],
      ask: [
      { q: 'What does the fall from 12% to 9% bring?', options: [['Nothing, the fee stays the same', 'People stay longer.'], ['3% more', 'Compare B8 with B6.'], ['A third more value per customer, without a single new one', 'From $50 to about $67. That is why keeping customers is often cheaper than winning them.']], answer: 2 }
    ],
      solution: `B5: =1/B4
C5: =1/C4
B6: =B2*B3*B5
C6: =C2*C3*C5
B7: =100*(1-B4)^12
C7: =100*(1-C4)^12
B8: =B2*B3/0.09`
    },
    {
      id: 'customer-metrics-2',
      title: 'Without a contract',
      instructions: `<p>Ida wants the churn of the normal customers. When has a customer "left"?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'After 30 days without a purchase', why: 'In a garden shop this would be nearly everyone in January.' },
      { text: 'When they say so', why: 'Nobody says so.' },
      { text: 'Look at the usual gaps between purchases, and choose a limit that 90% stay below, such as 12 months', why: 'The rule comes from the behaviour, is written down, and stays the same.' },
      { text: 'Never, all of them may come back', why: 'Then churn can\'t be measured.' }
    ],
      answer: 2,
      explain: 'Without a contract, churn is a decision. Write it down.'
    }
  ],
  quiz: [
    { q: '200 subscribers on the 1st, 20 leave, 50 join. How high is the churn by the usual definition?', options: ['10%', '8%', '25%', 'Minus 15%'], answer: 0, explain: '20 / 200. The new ones aren\'t part of it.' },
    { q: '10% churn per month. How many of 100 are left after a year?', options: ['90', '0', 'About 28', '50'], answer: 2, explain: '0.9 to the power of 12.' },
    { q: '"We have 40,000 active customers." What do you ask?', options: ['How old are they?', 'Active in which period, and with which action?', 'Is that good?', 'Where do they live?'], answer: 1, explain: 'Without a period, the word is empty.' }
  ],
  project:
  {
    id: 'customer-metrics-p',
    title: 'The course of the churn',
    instructions: `<p>Build the table for the report: one row per month of 2026 with <code>month</code>, <code>at_start</code>, <code>lost</code> and <code>churn</code> (percent, one decimal). Take the months from the table <code>targets</code> (column <code>month</code>, always the first day). Sorted by month.</p>`,
    kind: 'sql',
    start: "SELECT DISTINCT month\nFROM targets\nWHERE month >= '2026-01-01'\nORDER BY month;", tables: ['subscriptions', 'targets'],
    goals: [
    { t: 'Six months with their churn', sql: `WITH months AS (
  SELECT DISTINCT month FROM targets WHERE month BETWEEN '2026-01-01' AND '2026-06-01'
)
SELECT m.month,
       COUNT(*) AS at_start,
       SUM(CASE WHEN s.ended < DATE(m.month, '+1 month') THEN 1 ELSE 0 END) AS lost,
       ROUND(100.0 * SUM(CASE WHEN s.ended < DATE(m.month, '+1 month') THEN 1 ELSE 0 END) / COUNT(*), 1) AS churn
FROM months AS m
JOIN subscriptions AS s
  ON s.started < m.month AND (s.ended IS NULL OR s.ended >= m.month)
GROUP BY m.month
ORDER BY m.month;`, ordered: true }
  ],
    hint: 'Join on a condition instead of a key: <code>ON s.started &lt; m.month AND (s.ended IS NULL OR s.ended &gt;= m.month)</code>. Then each month has a row for every running subscription.<br><code>ended &lt; DATE(month, \'+1 month\')</code> is only true for those who left in this month. For <code>NULL</code> it isn\'t true.',
    solution: `WITH months AS (
  SELECT DISTINCT month FROM targets WHERE month BETWEEN '2026-01-01' AND '2026-06-01'
)
SELECT m.month,
       COUNT(*) AS at_start,
       SUM(CASE WHEN s.ended < DATE(m.month, '+1 month') THEN 1 ELSE 0 END) AS lost,
       ROUND(100.0 * SUM(CASE WHEN s.ended < DATE(m.month, '+1 month') THEN 1 ELSE 0 END) / COUNT(*), 1) AS churn
FROM months AS m
JOIN subscriptions AS s
  ON s.started < m.month AND (s.ended IS NULL OR s.ended >= m.month)
GROUP BY m.month
ORDER BY m.month;`
  }
});
