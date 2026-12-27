window.LESSONS.push({
  id: 'asking-well',
  title: 'Asking well',
  summary: 'Giving the grain, definitions and an example.',
  sections: [
    {
      heading: 'What it can\'t know, it guesses',
      html: `
<p>"Write me a query for the sales per customer." The assistant will answer at once. It guesses the names of the tables, whether cancelled orders count, which period, and what happens to purchases without a customer. You see none of these guesses. They only show up in the wrong number.</p>
<p>The recipe is the same as for the brief in Lesson 2.4:</p>
<ol><li><b>Goal</b>: what is it for, who reads it?</li><li><b>Data</b>: tables, columns, and <b>what one row stands for</b></li><li><b>Definitions</b>: what counts, what doesn't</li><li><b>Period and edge cases</b>: closed days, missing values</li><li><b>An example</b> with the right answer</li><li><b>Form</b>: which tool, which columns, sorted how</li></ol>
`
    },
    {
      heading: 'A good request, from beginning to end',
      html: `
<p>The last two sentences are the best ones. With a known total, you'll see at once whether it is right. And "ask me" brings the guesses to light.</p>
`,
      examples: [
        { caption: 'Request to an assistant', noRun: true, lang: 'text', code: `I need a SQL query (SQLite) for a table of sales per shop.

Tables:
- orders(order_id, order_date TEXT 'YYYY-MM-DD', shop_id, customer_id, status, discount)
  One row per order. status is 'complete' or 'cancelled'.
- order_lines(line_id, order_id, product_id, quantity, unit_price)
  One row per product in an order. So one order has several lines.
- shops(shop_id, shop)

Definition: sales = quantity * unit_price * (1 - discount), only complete orders.
Period: 1 to 30 June 2026, both days included.
Result: shop, sales (rounded to whole dollars), largest first.

To check: the total of all four shops must be 17,814.
If something is unclear, ask me before you write the query.` }
      ]
    },
    {
      heading: 'In several steps',
      html: `
<p>You don't have to say everything at once. A conversation works well, too:</p>
<ul><li>First: "Which questions do you have about this data?"</li><li>Then: "Explain your plan in three sentences, no code yet."</li><li>Then the query. Then: "Explain each line to me."</li><li>And at the end: "Which three cases could give a wrong result?"</li></ul>
<p>If it goes round in circles after three attempts, start over with a better description. Long conversations drag old mistakes along.</p>
`,
      tip: 'Keep your good descriptions in a file: tables, grain, definitions. You will need them again every time. It\'s your metric dictionary, by the way.'
    }
  ],
  exercises: [
    {
      id: 'asking-well-1',
      title: 'Which addition helps most?',
      instructions: `<p>You ask for a query for the average order value. The assistant returns $14.36 and you expect $27. What was missing in your request?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"You are a world-class analyst with 20 years of experience"', why: 'It doesn\'t know your data any better for it.' },
      { text: '"One row in the table is one product in an order. One order has several rows"', why: 'It averaged the lines, not the orders. The grain was missing.' },
      { text: '"Think carefully"', why: 'About something that it couldn\'t know?' },
      { text: '"Please" and "thank you"', why: 'Polite, but not the cause.' }
    ],
      answer: 1,
      explain: 'The grain is the most important sentence about any table.'
    },
    {
      id: 'asking-well-2',
      title: 'Test the answer with the known total',
      instructions: `<p>The assistant wrote the query on the right. In your request, it said: "The total of all four shops must be 17,814." The result adds up to 18,008.</p>
<p>Find the guess that it made silently, and repair the query. Columns: <code>shop</code>, <code>sales</code>, largest first.</p>`,
      kind: 'sql',
      start: "SELECT s.shop, ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales\nFROM shops s\nJOIN orders o ON o.shop_id = s.shop_id\nJOIN order_lines l ON l.order_id = o.order_id\nWHERE o.order_date >= '2026-06-01'\n  AND o.order_date <= '2026-06-30'\nGROUP BY s.shop\nORDER BY sales DESC;", tables: ['orders', 'order_lines', 'shops'],
      goals: [
      { t: 'Four shops, 17,814 in total', sql: `SELECT s.shop, ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales
FROM shops s
JOIN orders o ON o.shop_id = s.shop_id
JOIN order_lines l ON l.order_id = o.order_id
WHERE o.order_date >= '2026-06-01'
  AND o.order_date <= '2026-06-30'
  AND o.status = 'complete'
GROUP BY s.shop
ORDER BY sales DESC;`, ordered: true, columns: true }
    ],
      ask: [
      { q: 'How would you have prevented this mistake?', options: [['With another assistant', 'It would have guessed as well.'], ['With one sentence in the request: "status is \'complete\' or \'cancelled\', only complete ones count"', 'What isn\'t said is guessed.'], ['Not at all', 'But yes.']], answer: 1 }
    ],
      solution: `SELECT s.shop, ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales
FROM shops s
JOIN orders o ON o.shop_id = s.shop_id
JOIN order_lines l ON l.order_id = o.order_id
WHERE o.order_date >= '2026-06-01'
  AND o.order_date <= '2026-06-30'
  AND o.status = 'complete'
GROUP BY s.shop
ORDER BY sales DESC;`
    }
  ],
  quiz: [
    { q: 'What belongs in a request for a query in any case?', options: ['A compliment', 'The tables with the meaning of a row, and what counts', 'The name of your boss', 'As few details as possible'], answer: 1, explain: 'What is missing is guessed.' },
    { q: 'Why do you give a known total along with it?', options: ['To test the assistant\'s politeness', 'So that you see at once whether the result can be right', 'So that it is copied', 'It makes the query faster'], answer: 1, explain: 'One number to compare with is worth more than ten explanations.' },
    { q: 'After five attempts, the query is still wrong. What helps most?', options: ['Writing in capital letters', 'A sixth attempt in the same conversation', 'Starting over, with a better description of the data', 'Adding numbers yourself'], answer: 2, explain: 'Old mistakes stay in the conversation.' }
  ],
  project:
  {
    id: 'asking-well-p',
    title: 'Write the request',
    instructions: `<p>You want an Excel formula from an assistant: for each customer the discount, depending on the sales of last year. Fewer than $100: none. From $100: 5%. From $300: 10%. Employees always get 15%. The table is called <code>Customers</code>, with the columns <code>Name</code>, <code>Sales 2025</code>, <code>Employee</code> (yes or empty).</p>
<p>Write the complete request.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The request', placeholder: '...', rows: 4 }, { label: 'Two test cases with the right result', placeholder: '...', rows: 4 }, { label: 'An edge case that you ask about', placeholder: '...', rows: 4 }],
    checklist: ['The table and the meaning of a row are described', 'The rules are complete, with the limits (from, below)', 'There are at least two examples with a solution', 'The edge cases are mentioned (empty, exactly 100, employee with much sales)'],
    model: `<p><b>Request:</b> "I need an Excel formula for the column <code>Discount</code> in the table <code>Customers</code>. One row is one customer. Columns: <code>Name</code>, <code>Sales 2025</code> (dollars, can be empty), <code>Employee</code> ('yes' or empty). Rules: employees always 15%, no matter how much they bought. Otherwise below 100: 0%, from 100: 5%, from 300: 10%. Empty sales count as 0. Please with structured references such as [@Employee], for Excel 365."</p>
<p><b>Test cases:</b> sales 300, not an employee: 10%. Sales 50, employee: 15%.</p>
<p><b>Edge case:</b> exactly 100 should give 5%. And: "Which cases have I forgotten?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
