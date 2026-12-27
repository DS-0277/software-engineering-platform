window.LESSONS.push({
  id: 'checking-ai',
  title: 'Checking AI queries and formulas',
  summary: 'Known totals, edge cases, reading every step.',
  sections: [
    {
      heading: 'It runs. So what?',
      html: `
<p>A query that shows an error is harmless. The dangerous one runs, shows a neat table, and is wrong. AI writes such queries more often than people do, because it writes so smoothly.</p>
<p>Four tests, in this order:</p>
<ol><li><b>Known total</b>: does the sum match a number you are sure of?</li><li><b>Count the rows</b> before and after each join.</li><li><b>Edge cases</b>: missing values, no sales, the last day of the period, a customer with two orders.</li><li><b>Read each line aloud</b>, as if you had to explain it to Milo. If you can't, ask for an explanation or write it more simply.</li></ol>
`
    },
    {
      heading: 'Edge cases that AI likes to forget',
      html: `
<ul><li><code>NOT IN</code> with a list that contains <code>NULL</code>: returns <b>nothing</b>, without an error.</li><li>Division by zero, or by an empty group</li><li><code>BETWEEN</code> with a time of day: the last day is missing after midnight</li><li>Averages of averages</li><li>The unfinished month compared with a whole one</li><li><code>XLOOKUP</code> or <code>VLOOKUP</code> with "approximate match"</li></ul>
`
    },
    {
      heading: 'Checking formulas',
      html: `
<p>With a formula in a spreadsheet, you take <b>three rows</b>: a normal one, an extreme one, and one with a gap. You calculate each by hand. If all three are right, you fill it down.</p>
<p>With DAX, you take one cell in a table (one shop, one month) and compare it with the known number. And then the total row, because that is where most measures lie.</p>
`,
      tip: 'If you don\'t understand an AI formula, don\'t use it. Not because it\'s wrong, but because in three months you\'ll have to repair it.'
    }
  ],
  exercises: [
    {
      id: 'checking-ai-1',
      title: '"Good news: nobody has left"',
      instructions: `<p>Ida wanted the number of customers who <b>have</b> bought something at some point, but not since 1 July 2025. The assistant: <i>"Great news! The query returns 0. You haven't lost a single customer."</i></p>
<p>Find out why it's 0, and repair it. One column: <code>quiet_customers</code>.</p>`,
      kind: 'sql',
      start: "SELECT COUNT(DISTINCT customer_id) AS quiet_customers\nFROM orders\nWHERE status = 'complete'\n  AND customer_id NOT IN (\n    SELECT customer_id\n    FROM orders\n    WHERE order_date >= '2025-07-01'\n      AND status = 'complete'\n  );", tables: ['orders'],
      goals: [
      { t: 'The real number', sql: `SELECT COUNT(DISTINCT customer_id) AS quiet_customers
FROM orders
WHERE status = 'complete'
  AND customer_id NOT IN (
    SELECT customer_id
    FROM orders
    WHERE order_date >= '2025-07-01'
      AND status = 'complete'
      AND customer_id IS NOT NULL
  );`, columns: true }
    ],
      ask: [
      { q: 'What does <code>NOT IN</code> do if there is a NULL in the list?', options: [['It shows an error', 'Then you\'d have noticed.'], ['It ignores the NULL', 'That would be nice.'], ['It never says "yes, not in it", since the unknown value could be exactly this one', 'So no row is left. No error, just 0.']], answer: 2 }
    ],
      hint: 'Many purchases in the shops have no customer. Look at the inner query on its own.',
      solution: `SELECT COUNT(DISTINCT customer_id) AS quiet_customers
FROM orders
WHERE status = 'complete'
  AND customer_id NOT IN (
    SELECT customer_id
    FROM orders
    WHERE order_date >= '2025-07-01'
      AND status = 'complete'
      AND customer_id IS NOT NULL
  );`
    },
    {
      id: 'checking-ai-2',
      title: 'The friendly confirmation',
      instructions: `<p>You write: "Are you sure that this is right?" The assistant: "You're right, I apologise! Here is the corrected version." The new query returns something else. What do you know now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The second one is right', why: 'It gave in because you doubted.' },
      { text: 'The first one was right', why: 'You don\'t know that either.' },
      { text: 'Nothing. Doubt alone isn\'t a test. You need a known total', why: 'An assistant often gives in, even if it was right.' },
      { text: 'Assistants are useless', why: 'They\'re only no judges.' }
    ],
      answer: 2,
      explain: 'Check with numbers, not with questions.'
    }
  ],
  quiz: [
    { q: 'Which test comes first?', options: ['Reading the code', 'Comparing with a number you\'re sure of', 'Asking the assistant whether it is sure', 'Formatting the query'], answer: 1, explain: 'It takes ten seconds and finds the big mistakes.' },
    { q: 'A query with <code>NOT IN</code> returns 0 rows, though you expect some. What do you suspect?', options: ['A typing mistake in SELECT', 'A NULL in the inner list', 'Too little memory', 'The sorting'], answer: 1, explain: '<code>IS NOT NULL</code> in the inner query, or <code>NOT EXISTS</code>.' },
    { q: 'You don\'t understand the AI\'s formula, but the result is right. What do you do?', options: ['Use it, it is right', 'Have it explained or make it simpler before you use it', 'Hide the column', 'Copy it into all the other files'], answer: 1, explain: 'Whoever uses it has to be able to repair it.' }
  ],
  project:
  {
    id: 'checking-ai-p',
    title: 'The checklist for borrowed queries',
    instructions: `<p>Write a checklist of at most seven points for everything an assistant writes for you. Then use it on one of the two queries above and note what you'd have noticed at which point.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The checklist', placeholder: '...', rows: 4 }, { label: 'Used on:', placeholder: '...', rows: 4 }, { label: 'At which point would you have noticed the mistake?', placeholder: '...', rows: 4 }],
    checklist: ['A known total is among the points', 'Counting rows at each join is among them', 'An edge case with missing values is among them', 'It fits on a sticky note'],
    model: `<p><b>Checklist:</b> (1) Known total? (2) What is one row, before and after each join? (3) Cancelled orders out? (4) Where can NULL appear? (5) First and last day in it? (6) One cell by hand. (7) Can I explain each line?</p>
<p><b>Used on:</b> the query about the stock.</p>
<p><b>Noticed:</b> at (1) at once: more than 120,000 instead of 1,998. At (2) I would have found the reason: one row of stock per product, but many lines sold.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
