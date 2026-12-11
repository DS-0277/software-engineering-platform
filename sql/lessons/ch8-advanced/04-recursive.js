window.LESSONS.push({
  id: 'recursive',
  title: 'Recursive CTEs',
  summary: 'A CTE that refers to itself: count, walk an org chart from the boss down, build paths, and stop safely.',
  db: 'company',
  sections: [
    {
      heading: 'A CTE that calls itself',
      html: `
        <p>A <b>recursive CTE</b> has two parts joined by <code>UNION ALL</code>:</p>
        <ol>
          <li>the <b>anchor</b>: the starting rows</li>
          <li>the <b>recursive part</b>: a query that reads the CTE itself and makes the next rows</li>
        </ol>
        <p>The database runs the anchor, then runs the recursive part on the rows it just made, again and again, until the recursive part returns <b>no rows</b>. The simplest example counts to 10:</p>`,
      examples: [
        { code: sql`WITH RECURSIVE counter(n) AS (
  SELECT 1                      -- anchor
  UNION ALL
  SELECT n + 1 FROM counter     -- recursive part
  WHERE n < 10                  -- the stop condition
)
SELECT n FROM counter;` }
      ]
    },
    {
      heading: 'Filling gaps with a series',
      html: `
        <p>A number or date series is handy for reports: join it to your data with a LEFT JOIN and days with no data show up as zero instead of disappearing.</p>`,
      examples: [
        { db: 'bookshop', code: { sqlite: sql`WITH RECURSIVE days(day) AS (
  SELECT '2024-03-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM days WHERE day < '2024-03-10'
)
SELECT d.day, COUNT(o.id) AS orders
FROM days d LEFT JOIN orders o ON o.order_date = d.day
GROUP BY d.day
ORDER BY d.day;`, postgres: sql`WITH RECURSIVE days(day) AS (
  SELECT DATE '2024-03-01'
  UNION ALL
  SELECT day + 1 FROM days WHERE day < DATE '2024-03-10'
)
SELECT d.day, COUNT(o.id) AS orders
FROM days d LEFT JOIN orders o ON o.order_date = d.day
GROUP BY d.day
ORDER BY d.day;` } }
      ]
    },
    {
      heading: 'Walking a hierarchy',
      html: `
        <p>The real power: trees. Start from the boss (no manager), then repeatedly join employees whose <code>manager_id</code> is someone already found. Keep a <code>level</code> counter as you go.</p>`,
      examples: [
        { code: sql`WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 1 AS level
  FROM employees
  WHERE manager_id IS NULL AND department_id IS NOT NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.level + 1
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
)
SELECT level, name
FROM chain
ORDER BY level, name;` }
      ]
    },
    {
      heading: 'Building a path',
      html: `
        <p>Carry text along each step to build a path like <code>Boss > Manager > You</code>. In PostgreSQL the anchor's text type must match the recursive part, so cast it to TEXT.</p>`,
      examples: [
        { code: sql`WITH RECURSIVE chain AS (
  SELECT id, name, CAST(name AS TEXT) AS path
  FROM employees
  WHERE manager_id IS NULL AND department_id IS NOT NULL
  UNION ALL
  SELECT e.id, e.name, c.path || ' > ' || e.name
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
)
SELECT path FROM chain ORDER BY path;` }
      ]
    },
    {
      heading: 'Stopping safely',
      html: `
        <p>If the recursive part never runs out of rows, the query runs forever (here the page stops it after a few seconds). Always have a stop: a <code>WHERE n &lt; …</code>, a <code>level &lt; …</code> guard, or data that really ends (a tree with no loops).</p>
        <p><code>UNION</code> instead of <code>UNION ALL</code> also stops repeats, because rows already seen are dropped.</p>`
    }
  ],
  mistakes: [
    'Forgetting the stop condition, so the query never ends.',
    'Writing WITH instead of WITH RECURSIVE (PostgreSQL requires RECURSIVE).',
    'Anchor and recursive part with different column counts or types.',
    'Joining in the wrong direction: e.manager_id = c.id walks down; e.id = c.manager_id walks up.'
  ],
  recap: [
    'WITH RECURSIVE name AS (anchor UNION ALL recursive part).',
    'It repeats until the recursive part returns no rows.',
    'Series fill gaps; hierarchies walk trees; carry level and path columns along.',
    'Always make sure it stops.'
  ],
  exercises: [
    {
      id: 'rec-evens',
      title: 'Even numbers',
      db: 'empty',
      instructions: `<p>Use a recursive CTE to list the even numbers from <b>2 to 20</b> in a column called <code>n</code>.</p>`,
      starter: sql`WITH RECURSIVE evens(n) AS (
  SELECT 2
  UNION ALL
  -- your recursive part here
)
SELECT n FROM evens;`,
      hint: 'SELECT n + 2 FROM evens WHERE n < 20',
      solution: sql`WITH RECURSIVE evens(n) AS (
  SELECT 2
  UNION ALL
  SELECT n + 2 FROM evens WHERE n < 20
)
SELECT n FROM evens;`,
      tests: `await expectSolution({ ordered: true });
test('Uses RECURSIVE', () => assert(uses('RECURSIVE'), 'Use WITH RECURSIVE.'));`
    },
    {
      id: 'rec-team',
      title: 'Everyone under a manager',
      instructions: `<p>Find everyone who reports to employee <b>2</b>, directly or through someone else. Show <code>id</code> and <code>name</code>, sorted by id. Do not include employee 2.</p>`,
      starter: sql`SELECT id, name, manager_id FROM employees ORDER BY id;`,
      hint: 'Anchor: employees WHERE manager_id = 2. Recursive part: employees whose manager_id is in the CTE.',
      solution: sql`WITH RECURSIVE team AS (
  SELECT id, name FROM employees WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.name FROM employees e JOIN team t ON e.manager_id = t.id
)
SELECT id, name FROM team ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses RECURSIVE', () => assert(uses('RECURSIVE'), 'Use WITH RECURSIVE.'));`
    },
    {
      id: 'rec-up',
      title: 'Up the chain',
      instructions: `<p>Walk <b>up</b> from employee <b>12</b> to the top. Show <code>name</code> and <code>steps</code> (0 for employee 12, 1 for their manager, and so on), sorted by steps.</p>`,
      starter: sql`SELECT id, name, manager_id FROM employees WHERE id = 12;`,
      hint: 'Anchor: SELECT id, name, manager_id, 0 AS steps FROM employees WHERE id = 12. Recursive: JOIN employees e ON e.id = c.manager_id.',
      solution: sql`WITH RECURSIVE up AS (
  SELECT id, name, manager_id, 0 AS steps FROM employees WHERE id = 12
  UNION ALL
  SELECT e.id, e.name, e.manager_id, u.steps + 1
  FROM employees e JOIN up u ON e.id = u.manager_id
)
SELECT name, steps FROM up ORDER BY steps;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'When does a recursive CTE stop?', options: ['After 100 rows', 'When the recursive part returns no new rows', 'When the anchor is empty', 'Never'], answer: 1, explain: 'Each round feeds the last round\'s rows in; no rows means done.' },
    { q: 'The anchor part is…', options: ['The stop condition', 'The starting rows', 'The final SELECT', 'An index'], answer: 1, explain: 'It runs once, before the repeats.' },
    { q: 'Which join walks DOWN an org chart from manager to reports?', options: ['e.id = c.manager_id', 'e.manager_id = c.id', 'e.id = c.id', 'CROSS JOIN'], answer: 1, explain: 'Find employees whose manager is someone already in the CTE.' },
    { q: 'Why is a date series useful in reports?', options: ['It speeds up queries', 'Days without data show as zero after a LEFT JOIN', 'It sorts dates', 'It removes NULLs'], answer: 1, explain: 'Grouping alone skips days with no rows.' }
  ],
  project: {
    id: 'rec-org-report',
    title: 'Project: Team sizes',
    instructions: `<p>Make a report of every <b>manager</b> (anyone with at least one report) showing <code>name</code> and <code>team_size</code>: how many people sit below them, directly or indirectly. Biggest team first, then name.</p>
      <p>Hint: a recursive CTE <code>links(manager_id, employee_id)</code> that starts with every direct (manager, employee) pair and keeps extending downwards.</p>`,
    starter: sql`SELECT manager_id, COUNT(*) AS direct_reports
FROM employees
WHERE manager_id IS NOT NULL
GROUP BY manager_id;`,
    hint: 'Anchor: SELECT manager_id, id FROM employees WHERE manager_id IS NOT NULL. Recursive: SELECT l.manager_id, e.id FROM links l JOIN employees e ON e.manager_id = l.employee_id.',
    solution: sql`WITH RECURSIVE links(manager_id, employee_id) AS (
  SELECT manager_id, id FROM employees WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT l.manager_id, e.id
  FROM links l JOIN employees e ON e.manager_id = l.employee_id
)
SELECT m.name, COUNT(*) AS team_size
FROM links l JOIN employees m ON m.id = l.manager_id
GROUP BY m.id, m.name
ORDER BY team_size DESC, m.name;`,
    tests: `await expectSolution({ ordered: true });
test('Uses RECURSIVE', () => assert(uses('RECURSIVE'), 'Use WITH RECURSIVE.'));`,
    stretch: ['Add the depth of each manager\'s deepest report.']
  }
});
