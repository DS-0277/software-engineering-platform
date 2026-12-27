window.LESSONS.push({
  id: 'is-it-real',
  title: 'First, is it real?',
  summary: 'Late data, changed definitions, broken tracking.',
  sections: [
    {
      heading: 'The morning call',
      html: `
<p>"Sales are down by 40% since yesterday! What's going on?" Before you look for a reason in the business, look for one in the <b>data</b>. In practice, about half of all sudden jumps are made by machines.</p>
<p>The usual suspects:</p>
<ol><li><b>Late data</b>: a shop hasn't sent its file yet. Today's number will still grow.</li><li><b>Changed definition</b>: since Monday, returns are subtracted.</li><li><b>Broken tracking</b>: after the update, the website no longer reports purchases.</li><li><b>Loaded twice</b> or not at all.</li><li><b>Time zone or date</b>: the last hours land on the next day.</li><li><b>A filter</b> that somebody left switched on.</li></ol>
`
    },
    {
      heading: 'Signs of a machine',
      html: `
<div class="tbl"><table><tr><th>Sign</th><th>Suspicion</th></tr><tr><td>The jump is exact at midnight or at an update</td><td>technology or definition</td></tr><tr><td>Exactly 0, or exactly double</td><td>not loaded, loaded twice</td></tr><tr><td>Only one source, one device, one shop</td><td>its connection</td></tr><tr><td>Only the newest days</td><td>late data</td></tr><tr><td>Two numbers that belong together drift apart (orders and payments)</td><td>tracking</td></tr></table></div>
<p>People change slowly and unevenly. Machines change at once and completely.</p>
`
    },
    {
      heading: 'Five minutes that pay off',
      html: `
<ol><li>Count the rows per day and per source, for the last 14 days.</li><li>When was the last load? What is the newest timestamp?</li><li>Compare with a second source: till, bank, warehouse.</li><li>Ask: "Did anybody change anything yesterday?"</li></ol>
`,
      tip: 'Keep a <b>change log</b>: one line for each new definition, each update, each special event. In a year, nobody will remember why the curve has a step in March.'
    }
  ],
  exercises: [
    {
      id: 'is-it-real-1',
      title: 'Which day is missing?',
      instructions: `<p>Build the check that you can run every morning: the number of orders per day and shop for the last week. One row per day from <code>2026-06-22</code> to <code>2026-06-28</code> with <code>order_date</code> and one column per shop: <code>harbour</code>, <code>mill</code>, <code>station</code>, <code>online</code> (shop_id 1 to 4), counting <b>all</b> orders. Sorted by date.</p>`,
      kind: 'sql',
      start: "SELECT order_date, shop_id, COUNT(*) AS orders\nFROM orders\nWHERE order_date BETWEEN '2026-06-22' AND '2026-06-28'\nGROUP BY order_date, shop_id\nORDER BY order_date, shop_id;", tables: ['orders', 'shops'],
      goals: [
      { t: 'Seven days, four shops', sql: `SELECT order_date,
       SUM(CASE WHEN shop_id = 1 THEN 1 ELSE 0 END) AS harbour,
       SUM(CASE WHEN shop_id = 2 THEN 1 ELSE 0 END) AS mill,
       SUM(CASE WHEN shop_id = 3 THEN 1 ELSE 0 END) AS station,
       SUM(CASE WHEN shop_id = 4 THEN 1 ELSE 0 END) AS online
FROM orders
WHERE order_date BETWEEN '2026-06-22' AND '2026-06-28'
GROUP BY order_date
ORDER BY order_date;`, ordered: true }
    ],
      ask: [
      { q: 'There is a 0 on 22 June. Do you call Milo?', options: [['Yes, at once: data is missing', 'Which weekday is it?'], ['No: 22 June is a Monday, and Station Road is closed on Mondays', 'A good check knows the normal zeros. Write them beside it.'], ['No, zeros don\'t matter', 'On a Saturday, this zero would be an alarm.']], answer: 1 }
    ],
      hint: '<code>SUM(CASE WHEN shop_id = 1 THEN 1 ELSE 0 END)</code>',
      solution: `SELECT order_date,
       SUM(CASE WHEN shop_id = 1 THEN 1 ELSE 0 END) AS harbour,
       SUM(CASE WHEN shop_id = 2 THEN 1 ELSE 0 END) AS mill,
       SUM(CASE WHEN shop_id = 3 THEN 1 ELSE 0 END) AS station,
       SUM(CASE WHEN shop_id = 4 THEN 1 ELSE 0 END) AS online
FROM orders
WHERE order_date BETWEEN '2026-06-22' AND '2026-06-28'
GROUP BY order_date
ORDER BY order_date;`
    },
    {
      id: 'is-it-real-2',
      title: 'The first ten minutes',
      instructions: `<p>Sales on the dashboard: −38% yesterday. Bring your steps into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Check when the data was last loaded, and whether all shops are in it', 'Count orders per shop and hour, compare with last week', 'Compare with a second source, such as the till', 'Ask whether anything was changed yesterday', 'Only now look for reasons in the business', 'Give a short answer, with what you know and when there will be more']
    }
  ],
  quiz: [
    { q: 'A number falls to exactly 0 at midnight. What do you think of first?', options: ['The customers are on strike', 'Something technical: load, tracking, filter', 'A holiday', 'A competitor'], answer: 1, explain: 'People never stop all at once.' },
    { q: 'Orders in the system: 210. Payments at the bank: 290. What is likely?', options: ['People pay twice', 'The recording of the orders has a gap', 'The bank is wrong', '80 presents'], answer: 1, explain: 'Two numbers that belong together drift apart.' },
    { q: 'The value of today is 60% below yesterday, it is 11 a.m. And?', options: ['An alarm', 'The day isn\'t over yet: compare with the same time yesterday', 'The dashboard is broken', 'Close the shop'], answer: 1, explain: 'Late or unfinished data is the most common "drop".' }
  ],
  project:
  {
    id: 'is-it-real-p',
    title: 'The first answer',
    instructions: `<p>It is 8:40. Rosa writes: "Dashboard says yesterday was −38%!! What happened??" You see: the last load was at 02:00, and the file of Harbour Street is missing. The other three shops are at −2%.</p>
<p>Write your answer at 8:50.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your message', placeholder: '...', rows: 4 }, { label: 'What do you do next?', placeholder: '...', rows: 4 }, { label: 'How do you prevent it next time?', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence calms or alarms, depending on what is known', 'It is clear what is known and what isn\'t yet', 'There is a time for the next message', 'The prevention is a check that notices a missing file by itself'],
    model: `<p><b>Message.</b> "Good morning Rosa, probably no drop: last night's file from Harbour Street is missing. The other three shops are 2% below last week, which is normal. I am getting the file now and will write again by 9:30. Please don't pass on the number until then."</p>
<p><b>Next.</b> Call Harbour Street: did the till close properly? Load the file again, compare the total with the till receipt.</p>
<p><b>Prevention.</b> After each load, count the rows per shop. If a shop has none (and isn't closed on that day), the dashboard shows "Harbour Street missing" instead of a wrong total, and I get a mail.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
