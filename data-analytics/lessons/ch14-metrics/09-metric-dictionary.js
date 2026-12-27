window.LESSONS.push({
  id: 'metric-dictionary',
  title: 'The metric dictionary',
  summary: 'One name, one definition, one owner.',
  sections: [
    {
      heading: 'Three numbers for one word',
      html: `
<p>Monday meeting. Ida: "We have 2,942 customers." Tess: "1,271." Omar: "2,416." All of them are right. Ida counts everyone in the table, Omar those with a purchase in the last 12 months, Tess the last 90 days.</p>
<p>Such meetings cost companies weeks each year. The remedy is boring and cheap: a <b>metric dictionary</b>.</p>
`
    },
    {
      heading: 'One entry',
      html: `
<div class="tbl"><table><tr><th>Field</th><th>Example</th></tr><tr><td><b>Name</b></td><td>Active customers (90 days)</td></tr><tr><td><b>In one sentence</b></td><td>People who have bought recently</td></tr><tr><td><b>Exact definition</b></td><td>Number of different <code>customer_id</code> with at least one order with status <code>complete</code> in the 90 days up to the reference day</td></tr><tr><td><b>Not included</b></td><td>cancelled orders, orders without a customer</td></tr><tr><td><b>Grain and filters</b></td><td>per day, by shop, by channel of the first order</td></tr><tr><td><b>Source</b></td><td>table <code>orders</code></td></tr><tr><td><b>Owner</b></td><td>Ida</td></tr><tr><td><b>Since, and changes</b></td><td>1 March 2026: before, cancelled orders were counted</td></tr></table></div>
<p>The line "<b>not included</b>" prevents the most arguments.</p>
`
    },
    {
      heading: 'Keep it alive',
      html: `
<ul><li>Ten good entries are better than a hundred old ones.</li><li>One <b>owner</b> each, a person who decides in case of doubt.</li><li>If a definition changes: write down the date, and calculate the old values again, or mark the break in the chart.</li><li>Best of all: the definition is <b>code</b> at a single place that all reports use. In Power BI this is a measure in a shared model, elsewhere a semantic layer (Chapter 25).</li></ul>
`,
      tip: 'Put the definition where the number is: as a tooltip or a footnote on the dashboard. Nobody opens a dictionary in a meeting.'
    }
  ],
  exercises: [
    {
      id: 'metric-dictionary-1',
      title: 'One word, three numbers',
      instructions: `<p>Show the three numbers from the Monday meeting in one row: <code>all_customers</code> (rows in <code>customers</code>), <code>last_12_months</code> and <code>last_90_days</code> (different customers with a complete order from <code>2025-07-01</code> or from <code>2026-04-02</code>, up to <code>2026-06-30</code>).</p>`,
      kind: 'sql',
      start: "SELECT COUNT(*) AS all_customers\nFROM customers;", tables: ['customers', 'orders'],
      goals: [
      { t: 'The three numbers', sql: `SELECT (SELECT COUNT(*) FROM customers) AS all_customers,
       COUNT(DISTINCT CASE WHEN order_date >= '2025-07-01' THEN customer_id END) AS last_12_months,
       COUNT(DISTINCT CASE WHEN order_date >= '2026-04-02' THEN customer_id END) AS last_90_days
FROM orders
WHERE status = 'complete' AND order_date <= '2026-06-30';` }
    ],
      hint: '<code>COUNT(DISTINCT CASE WHEN ... THEN customer_id END)</code> only counts the customers for whom the condition holds.',
      solution: `SELECT (SELECT COUNT(*) FROM customers) AS all_customers,
       COUNT(DISTINCT CASE WHEN order_date >= '2025-07-01' THEN customer_id END) AS last_12_months,
       COUNT(DISTINCT CASE WHEN order_date >= '2026-04-02' THEN customer_id END) AS last_90_days
FROM orders
WHERE status = 'complete' AND order_date <= '2026-06-30';`
    },
    {
      id: 'metric-dictionary-2',
      title: 'The better entry',
      instructions: `<p>Which definition of "return rate" would you put into the dictionary?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Returns / sales', why: 'Pieces or dollars? When does a return count: on the day of the sale or of the return?' },
      { text: 'Lines with returned = 1 divided by all lines of complete orders, by order date, only orders older than 30 days', why: 'Clear: what is counted, by which date, and why the newest ones are left out.' },
      { text: 'As Omar calculates it', why: 'And when Omar is on holiday?' },
      { text: 'Share of returned goods', why: 'Goods in pieces, in dollars, in orders? In which period?' }
    ],
      answer: 1,
      explain: 'Two people who don\'t know each other must get the same number.'
    }
  ],
  quiz: [
    { q: 'Two reports show different "sales". What do you check first?', options: ['Which program is better', 'Whether both have the same definition, period and filters', 'Who is right', 'The colours'], answer: 1, explain: 'In nine of ten cases, both are right in their own way.' },
    { q: 'Which line of an entry prevents the most arguments?', options: ['The name', '"Not included"', 'The date', 'The owner\'s phone number'], answer: 1, explain: 'The edge cases make the difference.' },
    { q: 'On 1 March the definition changes. What do you do with the chart?', options: ['Nothing', 'Recalculate the old values, or mark the break clearly', 'Delete the old values', 'Start a new colour without a comment'], answer: 1, explain: 'Otherwise everyone looks for a reason in the business.' }
  ],
  project:
  {
    id: 'metric-dictionary-p',
    title: 'Two entries for Fern & Field',
    instructions: `<p>Write two complete entries: <b>sales</b> and one metric of your choice from this chapter.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Sales', placeholder: 'Name, one sentence, exact definition, not included, source, owner', rows: 4 }, { label: 'Your metric', placeholder: 'Name, one sentence, exact definition, not included, source, owner', rows: 4 }],
    checklist: ['Sales: discounts, returns, cancelled orders and tax are cleared up', 'There is a date to which the sale belongs', 'Each entry has a person as its owner', 'Somebody could write the SQL from it'],
    model: `<p><b>Sales.</b> <i>What customers have paid for complete orders.</i> Sum of <code>quantity × unit_price × (1 − discount)</code> over all lines of orders with status <code>complete</code>, by <code>order_date</code>. Not included: cancelled orders, tax, delivery fees. Returns are <b>not</b> subtracted, for this there is "net sales". Source: <code>orders</code>, <code>order_lines</code>. Owner: Tess.</p>
<p><b>Days of cover.</b> <i>How long the stock lasts at the current pace.</i> Units in <code>stock</code> on the reference day, divided by the average pieces sold per day in the 91 days before. Not included: goods already ordered, but not yet delivered. If nothing was sold: empty, not 0. Source: <code>stock</code>, <code>order_lines</code>. Owner: Omar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
