window.LESSONS.push({
  id: 'grain',
  title: 'Rows, columns and grain',
  summary: 'What one row stands for, and why that question comes first.',
  sections: [
    {
      heading: 'Finish this sentence',
      html: `
<p>A table has rows and columns. Each column holds one kind of fact: a date, a shop, a price. Each row holds one <i>thing</i> that these facts are about. The first job with every new table is to finish this sentence:</p>
<p><b>"One row is one ..."</b></p>
<p>This is called the <b>grain</b> of the table. In the data of Fern & Field:</p>
<div class="tbl"><table><tr><th>Table</th><th>One row is one ...</th><th>Rows</th></tr><tr><td>orders</td><td>order</td><td>16,699</td></tr><tr><td>order_lines</td><td>product in one order</td><td>31,479</td></tr><tr><td>stock</td><td>product on the last day of one month</td><td>1,110</td></tr><tr><td>targets</td><td>shop in one month</td><td>120</td></tr></table></div>
<p>The first two sound alike, and that is the trap. An order for a fern and a pot is <b>one</b> row in <code>orders</code> and <b>two</b> rows in <code>order_lines</code>.</p>
`
    },
    {
      heading: 'What goes wrong without it',
      html: `
<p>Somebody counts the rows of the order lines and reports "31,479 orders". Nearly twice as many as there really were. Nobody notices, because no formula shows an error. The number is a correct answer to another question.</p>
<p>The grain decides three things:</p>
<ul><li><b>What you may count.</b> Rows are orders only if one row is one order.</li><li><b>What you may add up.</b> The stock at the end of January plus the stock at the end of February is no stock at all. The same pot was counted twice.</li><li><b>What you may join.</b> Two tables with different grains multiply each other. Chapter 8 has a whole lesson about it.</li></ul>
`
    },
    {
      heading: 'How to find the grain',
      html: `
<p>Usually nobody tells you. You check it:</p>
<ol><li>Guess the columns that name a row: "one row per <code>order_id</code>", or "one row per <code>month</code> and <code>shop_id</code>".</li><li>Count the rows.</li><li>Count the different values of those columns.</li><li>If both numbers are the same, your guess was right. If there are more rows, something finer is hiding, or there are duplicates.</li></ol>
<p>A column that names each row, and never repeats, is called a <b>key</b>.</p>
`,
      tip: 'Write the grain into the first line of your notes: "One row is one product in one order." It takes five seconds and saves the most common mistake there is.'
    }
  ],
  exercises: [
    {
      id: 'grain-1',
      title: 'Is one row one order?',
      instructions: `<p>Ten rows from the order lines. Find out how many orders they are.</p>
<ol><li><code>B14</code>: count the rows with <code>=COUNTA(A2:A11)</code>.</li><li><code>B15</code>: count the different order numbers with <code>=COUNTA(UNIQUE(A2:A11))</code>.</li><li><code>B16</code>: the average amount of an <b>order</b> (not of a row).</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Product | Pieces | Sales
10412 | Lavender | 4 | 26.00
10412 | Clay pot, small | 4 | 16.00
10413 | Monstera | 1 | 24.00
10414 | Tomato plant | 6 | 19.20
10414 | Potting soil 20 l | 2 | 16.00
10414 | Slug pellets | 1 | 5.40
10415 | Olive tree | 1 | 48.00
10416 | Moth orchid | 1 | 21.00
10416 | Plant food | 1 | 6.80
10416 | Glazed pot | 1 | 22.00


Rows
Orders
Average order
!format D #,##0.00
!format B16 $#,##0.00
!width A 130
!width B 150
!input B14:B16`,
      goals: [
      { t: 'The number of rows', f: function (s, h) { return (h.is('B14', 10)); } },
      { t: 'The number of different orders', f: function (s, h) { return (h.is('B15', 5)); } },
      { t: 'The average amount of an order', f: function (s, h) { return (h.is('B16', '=SUM(D2:D11)/B15')); } }
    ],
      ask: [
      { q: 'What would you get if you used <code>AVERAGE(D2:D11)</code> instead?', options: [['The average amount of a line, $20.44', 'A correct number, but for the question "how much is one product in an order?"'], ['An error', 'That would be nice. Nothing warns you.'], ['The same number', 'Only if every order had exactly one row.']], answer: 0 }
    ],
      hint: 'The average order is all the sales divided by the number of orders: <code>=SUM(D2:D11)/B15</code>.',
      solution: `B14: =COUNTA(A2:A11)
B15: =COUNTA(UNIQUE(A2:A11))
B16: =SUM(D2:D11)/B15`
    },
    {
      id: 'grain-2',
      title: 'May you add it up?',
      instructions: `<p>You see one column of a table. May you simply add up its values over all rows?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Add it up', 'Not like this'],
      items: [
      { text: 'Pieces, one row per order line', bucket: 'Add it up', why: 'Every piece is in there once.' },
      { text: 'Visitors, one row per shop and hour', bucket: 'Add it up', why: 'Each visitor is counted in one hour. Somebody who comes twice counts as two visits.' },
      { text: 'Units in stock, one row per product and month end', bucket: 'Not like this', why: 'The same pot stands there in January and in February.' },
      { text: 'Unit price, one row per order line', bucket: 'Not like this', why: 'A sum of prices has no meaning.' },
      { text: 'Delivery fee of the order, one row per order line', bucket: 'Not like this', why: 'An order with three lines would count its fee three times.' },
      { text: 'Share of total in percent, one row per shop and month', bucket: 'Not like this', why: 'Percentages of different totals don\'t add up.' }
    ]
    }
  ],
  quiz: [
    { q: 'A table has 5,000 rows and 3,100 different order numbers. What is the most likely explanation?', options: ['1,900 orders are missing', 'One row is one line of an order, so some orders have several rows', 'The table is broken', '3,100 customers ordered'], answer: 1, explain: 'More rows than order numbers: something finer than an order is hiding, or there are duplicates.' },
    { q: 'Why can\'t you add up the stock of all month ends?', options: ['Because stock is not a number', 'Because some products are missing', 'Because the same pieces are counted again at every month end', 'Because the months have different lengths'], answer: 2, explain: 'Stock is a level at one moment. You can compare two of them, or take the average, but the sum means nothing.' },
    { q: 'What is a key?', options: ['The most important column', 'The first column', 'A column, or several together, that names each row and never repeats', 'A column with a password'], answer: 2, explain: 'In <code>targets</code> it is the pair of month and shop.' }
  ],
  project:
  {
    id: 'grain-p',
    title: 'Find the grain of two tables',
    instructions: `<p>You get two tables without a description. Test your guess about each one.</p>
<ol><li>For <code>targets</code>: show in one row the number of rows as <code>row_count</code> and the number of different pairs of month and shop as <code>pairs</code>. <code>COUNT(DISTINCT month || '-' || shop_id)</code> counts pairs.</li><li>If both numbers are equal, one row is one shop in one month. Look at the result and answer the question.</li></ol>`,
    kind: 'sql',
    tables: ['targets', 'stock'], start: "SELECT COUNT(*) AS row_count\nFROM targets",
    goals: [
    { t: 'One row with the number of rows and the number of different pairs', sql: `SELECT COUNT(*) AS row_count, COUNT(DISTINCT month || '-' || shop_id) AS pairs
FROM targets`, columns: true }
  ],
    ask: [
    { q: '<code>stock</code> has 1,110 rows and 37 products. What is one row?', options: [['One delivery', 'Deliveries would not come out at exactly 30 for every product.'], ['One product', 'Then there would be 37 rows.'], ['One product at the end of one month', '37 products times 30 months is 1,110. Multiplying is a quick way to test a guess.']], answer: 2 }
  ],
    hint: 'Add a second column after a comma: <code>COUNT(DISTINCT month || \'-\' || shop_id) AS pairs</code>.',
    solution: `SELECT COUNT(*) AS row_count, COUNT(DISTINCT month || '-' || shop_id) AS pairs
FROM targets`
  }
});
