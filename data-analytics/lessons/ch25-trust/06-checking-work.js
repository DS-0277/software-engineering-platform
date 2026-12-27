window.LESSONS.push({
  id: 'checking-work',
  title: 'Checking each other\'s work',
  summary: 'Review lists, versions, automatic checks, a mistake log.',
  sections: [
    {
      heading: 'Four eyes',
      html: `
<p>Your own mistakes are invisible to you, because you read what you meant. That's why pilots, surgeons and accountants have lists and a second person. Analysts should have both, too.</p>
<p>A <b>review</b> isn't an exam. The question isn't "Is this person good?" but "What would happen if this number were wrong, and would we notice?" Something that only you see needs no review. Something the bank sees needs a thorough one.</p>
`
    },
    {
      heading: 'What the second person looks at',
      html: `
<p>Fifteen minutes are enough for a page. If the reviewer can't find anything out from the file, that is already the result: it isn't traceable.</p>
`,
      examples: [
        { caption: 'Review list', noRun: true, lang: 'text', code: `QUESTION   What decision is this for? Does the answer fit it?
NUMBERS    Does the total agree with another source (till, bank)?
           Do the parts add up to the whole?
           Is the order of magnitude plausible?
FILTERS    Period, cancelled orders, tests, returns: as written?
JOINS      Number of rows before and after
COMPARISON Same months? Same length? Same shops?
CHART      Axis, unit, title: does it say what is there?
WORDS      Does the text claim more than the numbers show?
TRACE      Could I repeat it from the file alone?` }
      ]
    },
    {
      heading: 'Versions',
      html: `
<p><code>report_final_v3_NEW_really.xlsx</code> isn't version control. What is enough:</p>
<ul><li><b>One</b> place where the valid file is. Old ones go into a folder <code>archive</code>, with a date: <code>2026-07-01_half-year.xlsx</code>.</li><li>For queries and formulas, best a tool such as <b>Git</b>: who changed what, when and why. Power BI and Tableau can save their files so that changes can be compared.</li><li>A line in the report itself: "Version of 1 July, returns included since 15 June."</li></ul>
`
    },
    {
      heading: 'Let machines check',
      html: `
<p>What you have checked by hand three times, a query can do from now on, every night:</p>
<ul><li>number of rows per shop and day compared with the same weekday of last week</li><li>keys that find no partner</li><li>values that can't exist (quantity 0, delivery before the order)</li><li>total of the report against the total of the till</li></ul>
<p>If a check fails, you get a mail <b>before</b> Rosa opens the page.</p>
`
    },
    {
      heading: 'The mistake log',
      html: `
<p>Keep a list: date, what was wrong, how it was noticed, what prevents it now. Not to blame anyone. After a year, you'll see that a third of all mistakes come from the same corner. That is where you build the next check.</p>
`,
      tip: 'Ask whoever checks: "Please find something." People who are asked whether everything is all right say yes.'
    }
  ],
  exercises: [
    {
      id: 'checking-work-1',
      title: 'The nightly check',
      instructions: `<p>Write one query that returns four checks as four rows, with <code>check_name</code> and <code>problems</code> (a number). Use exactly these names, in this order:</p>
<ol><li><code>orders without lines</code>: orders without a line in <code>order_lines</code></li><li><code>online without customer</code>: orders of shop 4 without <code>customer_id</code></li><li><code>delivered before ordered</code>: <code>delivered</code> before <code>order_date</code></li><li><code>online not delivered</code>: complete orders of shop 4 with <code>delivered IS NULL</code></li></ol>`,
      kind: 'sql',
      start: "SELECT 'orders without lines' AS check_name, COUNT(*) AS problems\nFROM orders\nWHERE order_id NOT IN (SELECT order_id FROM order_lines)\nUNION ALL\nSELECT 'online without customer', COUNT(*)\nFROM orders\nWHERE shop_id = 4;", tables: ['orders', 'order_lines'],
      goals: [
      { t: 'Four checks, four numbers', sql: `SELECT 'orders without lines' AS check_name, COUNT(*) AS problems
FROM orders
WHERE order_id NOT IN (SELECT order_id FROM order_lines)
UNION ALL
SELECT 'online without customer', COUNT(*)
FROM orders
WHERE shop_id = 4 AND customer_id IS NULL
UNION ALL
SELECT 'delivered before ordered', COUNT(*)
FROM orders
WHERE delivered < order_date
UNION ALL
SELECT 'online not delivered', COUNT(*)
FROM orders
WHERE shop_id = 4 AND status = 'complete' AND delivered IS NULL;`, ordered: true, columns: true }
    ],
      ask: [
      { q: 'The last check says 21. Do you raise the alarm?', options: [['First look at which ones: orders of the last days are still on the way, that is normal', 'The check needs a limit, such as "older than 10 days".'], ['No, 21 of 16,000 is nothing', 'Each one is a person waiting for a parcel.'], ['Yes, 21 mistakes', 'Look at the dates first.']], answer: 0 }
    ],
      hint: 'Four small queries, connected by <code>UNION ALL</code>. The names of the columns come from the first one.',
      solution: `SELECT 'orders without lines' AS check_name, COUNT(*) AS problems
FROM orders
WHERE order_id NOT IN (SELECT order_id FROM order_lines)
UNION ALL
SELECT 'online without customer', COUNT(*)
FROM orders
WHERE shop_id = 4 AND customer_id IS NULL
UNION ALL
SELECT 'delivered before ordered', COUNT(*)
FROM orders
WHERE delivered < order_date
UNION ALL
SELECT 'online not delivered', COUNT(*)
FROM orders
WHERE shop_id = 4 AND status = 'complete' AND delivered IS NULL;`
    },
    {
      id: 'checking-work-2',
      title: 'The review',
      instructions: `<p>Bring the check of a colleague's report into a good order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask which decision the report is for', 'Read the title and the first sentence, and note what is claimed', 'Compare the total with a second source', 'Check filters, period and joins in the query', 'Check whether the text claims more than the numbers', 'Talk to the colleague, first about what is good, then about what has to change']
    }
  ],
  quiz: [
    { q: 'What is the first question of a review?', options: ['"Who did this?"', '"Which decision is it for, and what if it is wrong?"', '"Which colour is that?"', '"How long did it take?"'], answer: 1, explain: 'The more depends on it, the more thorough.' },
    { q: 'What do you put into a mistake log?', options: ['The name of the guilty person', 'What was wrong, how it was noticed, and what prevents it now', 'Only big mistakes', 'Nothing, mistakes are embarrassing'], answer: 1, explain: 'It shows you where the next automatic check belongs.' },
    { q: 'A check runs every night. When do you want to hear from it?', options: ['Every night', 'Once a year', 'When something isn\'t right, and before the readers see it', 'Never'], answer: 2, explain: 'Silence means: everything is fine.' }
  ],
  project:
  {
    id: 'checking-work-p',
    title: 'Your review list',
    instructions: `<p>Write a list for yourself that fits on a postcard: at most eight points. Then use it on a project from this course.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The list', placeholder: '...', rows: 4 }, { label: 'Which project did you check?', placeholder: '...', rows: 4 }, { label: 'What did you find?', placeholder: '...', rows: 4 }, { label: 'What could a machine check in the future?', placeholder: '...', rows: 4 }],
    checklist: ['At most eight points', 'Each point can be answered with yes or no', 'At least one point comes from a mistake of your own', 'Something was found (there is always something)'],
    model: `<p><b>The list:</b> (1) Total compared with the till. (2) Parts = whole. (3) Rows before and after each join. (4) Cancelled orders out? (5) Same months compared? (6) Title = what one sees. (7) Date and source on the page. (8) Would I show it in the same way if it were the other way around?</p>
<p><b>Checked:</b> my page about the subscriptions from Chapter 15.</p>
<p><b>Found:</b> the date was missing. And I had written "Instagram subscribers are less loyal", although I only know that they cancel more often.</p>
<p><b>Machine:</b> points 1 to 3, every night.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
