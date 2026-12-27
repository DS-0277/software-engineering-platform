/* Tools inside the lessons of chapter 26 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('find-the-ai-mistake', {
    kind: 'sql',
    text: `<p>Omar asked an assistant: "Show me per category how many pieces we sold in June 2026, and how many we have in stock at the end of June." The answer: <i>"Here is your query! It connects the sales with the stock, and adds up both. With more than 90,000 pieces, garden plants are your best-stocked category."</i></p>
<p>The count on 30 June was <b>1,998</b> pieces in total. Run the query, compare, and repair it. Columns: <code>category</code>, <code>sold</code>, <code>in_stock</code>, sorted by category.</p>`,
    start: "SELECT p.category,\n       SUM(l.quantity) AS sold,\n       SUM(st.units)   AS in_stock\nFROM products p\nJOIN order_lines l ON l.product_id = p.product_id\nJOIN orders o      ON o.order_id = l.order_id\nJOIN stock st      ON st.product_id = p.product_id\nWHERE o.status = 'complete'\n  AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30'\n  AND st.stock_date = '2026-06-30'\nGROUP BY p.category\nORDER BY p.category;", tables: ['products', 'orders', 'order_lines', 'stock'],
    goals: [
      { t: 'Sold as before, and 1,998 pieces in stock', sql: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS sold
  FROM order_lines l
  JOIN orders o ON o.order_id = l.order_id
  WHERE o.status = 'complete'
    AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30'
  GROUP BY l.product_id
)
SELECT p.category,
       SUM(COALESCE(s.sold, 0)) AS sold,
       SUM(st.units) AS in_stock
FROM products p
JOIN stock st ON st.product_id = p.product_id AND st.stock_date = '2026-06-30'
LEFT JOIN sold s ON s.product_id = p.product_id
GROUP BY p.category
ORDER BY p.category;`, ordered: true, columns: true }
    ],
    ask: [
      { q: 'What happened to the stock?', options: [['The date was wrong', 'The date is right.'], ['The stock of each product was counted once for every line sold', 'One row of stock met many rows of sales. You know this from Lesson 8.2: totals that double.'], ['Returns were missing', 'They don\'t change the stock table.']], answer: 1 }
    ],
    hint: 'First add up the sales per product on their own (<code>WITH sold AS ...</code>), then one row meets one row.',
    solution: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS sold
  FROM order_lines l
  JOIN orders o ON o.order_id = l.order_id
  WHERE o.status = 'complete'
    AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30'
  GROUP BY l.product_id
)
SELECT p.category,
       SUM(COALESCE(s.sold, 0)) AS sold,
       SUM(st.units) AS in_stock
FROM products p
JOIN stock st ON st.product_id = p.product_id AND st.stock_date = '2026-06-30'
LEFT JOIN sold s ON s.product_id = p.product_id
GROUP BY p.category
ORDER BY p.category;`
  });

  DESK.lab('name-it-for-ai', {
    kind: 'bi',
    text: `<p>Ida asked the assistant: "What was our average order in June?" It answered with <b>$14.36</b>, from the measure <code>avg1</code>. Tidy up:</p>
<ol><li>Rename <code>m_tot_v2</code> to <b>Total sales</b>, <code>cnt</code> to <b>Orders</b>.</li><li>Rename <code>aov_final</code> to <b>Average order</b>, and describe it: what is divided by what?</li><li>Delete <code>avg1</code> (the average receipt line, which nobody needs).</li><li>Hide the old helper column <code>Sales[amount_old]</code> (in the view "Model", with the dot).</li></ol>
<p>With the pencil beside a measure, you open its name, formula and description.</p>`,
    ready: true, columns: { Sales: { amount_old: 'Sales[sales] * 1.1' } }, measures: { 'm_tot_v2': ['SUM(Sales[sales])', '$#,##0'], 'cnt': ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'avg1': ['AVERAGE(Sales[sales])', '$#,##0.00'], 'aov_final': ['DIVIDE(SUM(Sales[sales]), DISTINCTCOUNT(Sales[order_id]))', '$#,##0.00'] }, can: { describe: true, visual: false }, pages: [{ name: 'All measures', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [{ id: 't', type: 'table', x: 0, y: 0, w: 12, h: 5, rows: ['Shops[shop]'], values: ['m_tot_v2', 'cnt', 'aov_final'], title: 'June 2026' }] }],
    goals: [
      { t: 'Total sales and Orders have speaking names', f: function (s, h) { return (h.has('Total sales') && h.has('Orders') && !h.has('m_tot_v2') && !h.has('cnt')); } },
      { t: 'Average order has a name and a description', f: function (s, h) { return (h.has('Average order') && h.desc('Average order').length > 15 && !h.has('aov_final')); } },
      { t: 'The misleading average is gone', f: function (s, h) { return (!h.has('avg1')); } },
      { t: 'The helper column is hidden', f: function (s, h) { return (h.hidden('Sales[amount_old]')); } }
    ],
    ask: [
      { q: 'Which description helps most?', options: [['"Created on 3 May by J."', 'Says nothing about the content.'], ['"Sales divided by the number of different orders. Without cancelled orders. Returns aren\'t taken off."', 'What it counts, and what it leaves out.'], ['"Average order"', 'That\'s already what it is called.']], answer: 1 }
    ],
    solution: `rename m_tot_v2 to Total sales
rename cnt to Orders
rename aov_final to Average order
describe Average order as Sales divided by the number of different orders. Without cancelled orders. Returns are not taken off.
drop measure avg1
hide Sales[amount_old]`
  });
})();
