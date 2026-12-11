window.LESSONS.push({
  id: 'windows',
  title: 'Window Functions',
  summary: 'Calculate across related rows without collapsing them: OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK and NTILE.',
  db: 'company',
  sections: [
    {
      heading: 'Aggregates that keep the rows',
      html: `
        <p>GROUP BY squashes each group into one row. Sometimes you want the group's figure <b>next to every row</b>: each employee's salary beside their department's average.</p>
        <p>A <b>window function</b> does exactly that. Add <code>OVER (…)</code> after an aggregate, and it is calculated over a "window" of related rows while every row stays in the result:</p>
        <pre>AVG(salary) OVER (PARTITION BY department_id)</pre>
        <p><code>PARTITION BY</code> splits the rows into groups (like GROUP BY, but without collapsing). <code>OVER ()</code> with nothing inside means "all rows".</p>`,
      examples: [
        { code: sql`SELECT name, department_id, salary,
       ROUND(AVG(salary) OVER (PARTITION BY department_id), 0) AS dept_avg,
       salary - ROUND(AVG(salary) OVER (PARTITION BY department_id), 0) AS vs_avg,
       COUNT(*) OVER () AS everyone
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id, salary DESC;` }
      ]
    },
    {
      heading: 'ROW_NUMBER: numbering rows',
      html: `
        <p><code>ROW_NUMBER() OVER (ORDER BY …)</code> numbers the rows 1, 2, 3… in that order. Add PARTITION BY and the numbering <b>restarts</b> in each partition.</p>`,
      examples: [
        { code: sql`SELECT name, department_id, salary,
       ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rank_in_dept
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id, rank_in_dept;` }
      ]
    },
    {
      heading: 'RANK and DENSE_RANK: ties',
      html: `
        <p>When two rows tie, ROW_NUMBER still gives them different numbers (in no guaranteed order). For rankings with ties:</p>
        <ul>
          <li><code>RANK()</code>: ties share a rank, then it <b>skips</b>: 1, 2, 2, 4.</li>
          <li><code>DENSE_RANK()</code>: ties share a rank, <b>no gaps</b>: 1, 2, 2, 3.</li>
        </ul>`,
      examples: [
        { db: 'bookshop', code: sql`SELECT title, price,
       ROW_NUMBER() OVER (ORDER BY price) AS row_num,
       RANK() OVER (ORDER BY price) AS rnk,
       DENSE_RANK() OVER (ORDER BY price) AS dense
FROM books
WHERE genre = 'Mystery' OR id IN (2, 4)
ORDER BY price, title;` }
      ]
    },
    {
      heading: 'Top N per group, the easy way',
      html: `
        <p>Remember the "top 2 per genre" puzzle from Chapter 5? With ROW_NUMBER it's easy: number the rows in each partition, then keep numbers 1 and 2. You can't use a window function in WHERE (it runs after WHERE), so wrap it in a CTE first.</p>`,
      examples: [
        { db: 'bookshop', code: sql`WITH ranked AS (
  SELECT genre, title, price,
         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY price DESC, title) AS rn
  FROM books
  WHERE genre IS NOT NULL
)
SELECT genre, title, price
FROM ranked
WHERE rn <= 2
ORDER BY genre, rn;` }
      ]
    },
    {
      heading: 'NTILE: buckets',
      html: `
        <p><code>NTILE(n)</code> splits the ordered rows into <i>n</i> roughly equal buckets, numbered 1 to n: quartiles, top-third/bottom-third and so on.</p>`,
      examples: [
        { code: sql`SELECT name, salary,
       NTILE(4) OVER (ORDER BY salary DESC) AS pay_quartile
FROM employees
WHERE salary IS NOT NULL
ORDER BY salary DESC;` }
      ],
      tip: 'Window functions run after WHERE, GROUP BY and HAVING, just before ORDER BY. So you can use them in SELECT and ORDER BY, but to filter on them you need a CTE or derived table.'
    }
  ],
  mistakes: [
    'Using a window function in WHERE. Compute it in a CTE, then filter outside.',
    'ROW_NUMBER with an ORDER BY that has ties: the numbering between tied rows is random. Add a tie-breaker column.',
    'Confusing PARTITION BY (keeps rows) with GROUP BY (collapses them).',
    'Forgetting that OVER () with nothing inside means the whole result.'
  ],
  recap: [
    'func(...) OVER (PARTITION BY ... ORDER BY ...) calculates across related rows and keeps them all.',
    'ROW_NUMBER numbers rows; RANK skips after ties; DENSE_RANK doesn\'t.',
    'Top N per group: ROW_NUMBER in a CTE, then WHERE rn <= N.',
    'NTILE(n) puts rows into n buckets.'
  ],
  exercises: [
    {
      id: 'win-dept-total',
      title: 'Share of the department',
      instructions: `<p>For every employee with a department, show <code>name</code>, <code>department_id</code>, <code>salary</code> and <code>dept_total</code> (the total salary of their department). Sort by department_id, then name.</p>`,
      starter: sql`SELECT name, department_id, salary
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id, name;`,
      hint: 'SUM(salary) OVER (PARTITION BY department_id) AS dept_total',
      solution: sql`SELECT name, department_id, salary,
       SUM(salary) OVER (PARTITION BY department_id) AS dept_total
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id, name;`,
      tests: `await expectSolution({ ordered: true });
test('Uses OVER', () => assert(uses('OVER'), 'Use a window function.'));`
    },
    {
      id: 'win-row-number',
      title: 'Hiring order',
      instructions: `<p>Number the employees in the order they were hired (<code>hired</code>, earliest = 1) as <code>hire_no</code>. Show <code>hire_no</code>, <code>name</code> and <code>hired</code>, sorted by hire_no.</p>`,
      starter: sql`SELECT name, hired
FROM employees
ORDER BY hired;`,
      hint: 'ROW_NUMBER() OVER (ORDER BY hired) AS hire_no',
      solution: sql`SELECT ROW_NUMBER() OVER (ORDER BY hired) AS hire_no, name, hired
FROM employees
ORDER BY hire_no;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'win-dense-rank',
      title: 'Price ranks',
      db: 'bookshop',
      instructions: `<p>Rank the books with a price from <b>most expensive</b> down using <code>DENSE_RANK</code> (ties share a rank, no gaps). Show <code>price_rank</code>, <code>title</code> and <code>price</code>, sorted by price_rank then title.</p>`,
      starter: sql`SELECT title, price
FROM books
WHERE price IS NOT NULL
ORDER BY price DESC;`,
      hint: 'DENSE_RANK() OVER (ORDER BY price DESC) AS price_rank',
      solution: sql`SELECT DENSE_RANK() OVER (ORDER BY price DESC) AS price_rank, title, price
FROM books
WHERE price IS NOT NULL
ORDER BY price_rank, title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'win-top-per-dept',
      title: 'Best paid in each department',
      instructions: `<p>Show the <b>highest-paid</b> employee of each department: <code>department_id</code>, <code>name</code>, <code>salary</code>. Use ROW_NUMBER in a CTE. Ignore employees without a department. Sort by department_id.</p>`,
      starter: sql`SELECT department_id, name, salary
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id;`,
      hint: 'WITH r AS (SELECT department_id, name, salary, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn FROM employees WHERE department_id IS NOT NULL) SELECT department_id, name, salary FROM r WHERE rn = 1 ORDER BY department_id;',
      solution: sql`WITH r AS (
  SELECT department_id, name, salary,
         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT department_id, name, salary
FROM r
WHERE rn = 1
ORDER BY department_id;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'How is a window function different from GROUP BY?', options: ['It is slower', 'It keeps every row and adds the calculated value', 'It only works on numbers', 'It removes duplicates'], answer: 1, explain: 'Rows are not collapsed.' },
    { q: 'Prices 5, 7, 7, 9 ranked with RANK() give…', options: ['1, 2, 3, 4', '1, 2, 2, 3', '1, 2, 2, 4', '1, 1, 2, 3'], answer: 2, explain: 'RANK skips after a tie; DENSE_RANK would give 1, 2, 2, 3.' },
    { q: 'What does PARTITION BY do?', options: ['Sorts rows', 'Splits rows into groups that each get their own window', 'Filters rows', 'Creates a table'], answer: 1, explain: 'Like GROUP BY, but rows stay.' },
    { q: 'Why can\'t you write <code>WHERE ROW_NUMBER() OVER (...) = 1</code>?', options: ['Window functions run after WHERE, so they are not allowed there', 'It works fine', 'ROW_NUMBER needs GROUP BY', 'Only on SQLite'], answer: 0, explain: 'Compute it in a CTE, then filter.' },
    { q: 'NTILE(4) does what?', options: ['Keeps the top 4 rows', 'Splits rows into 4 roughly equal buckets', 'Rounds to 4 places', 'Repeats each row 4 times'], answer: 1, explain: 'Quartiles, for example.' }
  ],
  project: {
    id: 'win-leaderboard',
    title: 'Project: Song leaderboard',
    db: 'streaming',
    instructions: `<p>Build a leaderboard of songs by number of plays, with a rank <b>overall</b> and within each <b>genre</b>:</p>
      <ul>
        <li><code>title</code>, <code>genre</code>, <code>plays</code></li>
        <li><code>overall_rank</code>: RANK by plays, most first</li>
        <li><code>genre_rank</code>: RANK by plays within the genre</li>
      </ul>
      <p>Count the plays per song in a CTE first. Sort by overall_rank, then title.</p>`,
    starter: sql`SELECT song_id, COUNT(*) AS plays
FROM plays
GROUP BY song_id;`,
    hint: 'WITH counts AS (SELECT s.title, s.genre, COUNT(*) AS plays FROM plays p JOIN songs s ON s.id = p.song_id GROUP BY s.id, s.title, s.genre) SELECT ..., RANK() OVER (ORDER BY plays DESC), RANK() OVER (PARTITION BY genre ORDER BY plays DESC) FROM counts',
    solution: sql`WITH counts AS (
  SELECT s.title, s.genre, COUNT(*) AS plays
  FROM plays p
  JOIN songs s ON s.id = p.song_id
  GROUP BY s.id, s.title, s.genre
)
SELECT title, genre, plays,
       RANK() OVER (ORDER BY plays DESC) AS overall_rank,
       RANK() OVER (PARTITION BY genre ORDER BY plays DESC) AS genre_rank
FROM counts
ORDER BY overall_rank, title;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Keep only songs that are number 1 in their genre.']
  }
});
