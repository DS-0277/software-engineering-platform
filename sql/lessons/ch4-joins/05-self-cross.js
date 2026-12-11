window.LESSONS.push({
  id: 'self-cross',
  title: 'Self Joins and CROSS JOIN',
  summary: 'Join a table to itself to follow employees to their managers or compare rows with rows, and use CROSS JOIN to make every combination.',
  db: 'company',
  sections: [
    {
      heading: 'A table that points at itself',
      html: `
        <p>In the company database, <code>employees.manager_id</code> is a foreign key to... <code>employees.id</code>. A manager is just another employee.</p>
        <p>To show each employee next to their manager's name, join <code>employees</code> to <b>itself</b>. Give the two copies different aliases so you can tell them apart: <code>e</code> for the employee and <code>m</code> for the manager.</p>`,
      examples: [
        { code: sql`SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON e.manager_id = m.id
ORDER BY m.name, e.name;` },
        { caption: 'LEFT JOIN keeps people with no manager (the CEO, and the contractor):', code: sql`SELECT e.name AS employee, e.title, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
WHERE m.id IS NULL;` }
      ]
    },
    {
      heading: 'Walking up more than one level',
      html: `
        <p>Join again for each level: employee → manager → manager's manager. (For any number of levels you'll use a <b>recursive CTE</b> in Chapter 8.)</p>`,
      examples: [
        { code: sql`SELECT e.name AS employee, m.name AS manager, mm.name AS managers_manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
LEFT JOIN employees mm ON m.manager_id = mm.id
WHERE e.department_id = 2
ORDER BY e.id;` }
      ]
    },
    {
      heading: 'Comparing rows with rows',
      html: `
        <p>Self joins also compare rows of the same table. "Who is paid almost as much as their manager?" or "which pairs of employees share a title?"</p>
        <p>When pairing a table with itself, use <code>a.id &lt; b.id</code> so each pair appears once (not twice, and not paired with itself).</p>`,
      examples: [
        { caption: 'Pairs of employees with the same title:', code: sql`SELECT a.name, b.name AS same_title_as, a.title
FROM employees a
JOIN employees b ON a.title = b.title AND a.id < b.id
ORDER BY a.title;` },
        { caption: 'Paid more than 80% of their own manager\'s salary:', code: sql`SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary * 0.8
ORDER BY e.salary DESC;`, expectRows: 3 }
      ]
    },
    {
      heading: 'CROSS JOIN: every combination',
      html: `
        <p><code>CROSS JOIN</code> has no ON. It pairs <b>every</b> row of one table with <b>every</b> row of the other: the <b>cartesian product</b>. 6 departments × 6 projects = 36 rows.</p>
        <p>It's useful for generating combinations (every size with every colour, every student with every day), and dangerous by accident: forgetting an ON condition on big tables can produce billions of rows.</p>`,
      examples: [
        { code: sql`SELECT d.name AS department, p.name AS project
FROM departments d
CROSS JOIN projects p
WHERE d.id <= 2
ORDER BY d.name, p.name;` },
        { caption: 'Generating a small grid of combinations from literal values:', db: 'empty', code: sql`SELECT s.size, c.colour
FROM (SELECT 'S' AS size UNION ALL SELECT 'M' UNION ALL SELECT 'L') AS s
CROSS JOIN (SELECT 'red' AS colour UNION ALL SELECT 'blue') AS c
ORDER BY s.size, c.colour;` }
      ]
    }
  ],
  mistakes: [
    'Using the same alias for both copies of the table. Give each copy its own.',
    'Joining e.id = m.manager_id (backwards): that gives each manager\'s reports, not each employee\'s manager.',
    'Forgetting a.id < b.id when pairing rows, so every pair shows twice and everyone pairs with themselves.',
    'An accidental CROSS JOIN from a missing ON condition.'
  ],
  recap: [
    'A self join joins a table to itself with two aliases.',
    'e.manager_id = m.id gives each employee\'s manager.',
    'Use a.id < b.id to get each pair once.',
    'CROSS JOIN makes every combination (rows × rows).'
  ],
  exercises: [
    {
      id: 'sc-managers',
      title: 'Who reports to Margaret?',
      instructions: `<p>Show the <code>name</code> and <code>title</code> of everyone whose manager is <b>Margaret Hamilton</b>, sorted by name.</p>`,
      starter: sql`SELECT e.name, e.title
FROM employees e
ORDER BY e.name;`,
      hint: "JOIN employees m ON e.manager_id = m.id WHERE m.name = 'Margaret Hamilton'",
      solution: sql`SELECT e.name, e.title
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE m.name = 'Margaret Hamilton'
ORDER BY e.name;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a self join', () => assert((code.match(/employees/gi) || []).length >= 2, 'Join employees to itself.'));`
    },
    {
      id: 'sc-team-size',
      title: 'Team sizes',
      instructions: `<p>Show each manager's <code>name</code> and their number of <code>direct_reports</code>, for everyone who manages at least one person. Most reports first, then name.</p>`,
      starter: sql`SELECT manager_id, COUNT(*) AS direct_reports
FROM employees
GROUP BY manager_id;`,
      hint: 'FROM employees m JOIN employees e ON e.manager_id = m.id GROUP BY m.id, m.name',
      solution: sql`SELECT m.name, COUNT(*) AS direct_reports
FROM employees m
JOIN employees e ON e.manager_id = m.id
GROUP BY m.id, m.name
ORDER BY direct_reports DESC, m.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'sc-salary-gap',
      title: 'Pay gap to the boss',
      instructions: `<p>For every employee who has a manager, show <code>employee</code>, <code>manager</code> and <code>gap</code> (manager's salary minus the employee's). Biggest gap first.</p>`,
      starter: sql`SELECT e.name AS employee, e.salary
FROM employees e
WHERE e.manager_id IS NOT NULL;`,
      hint: 'JOIN employees m ON e.manager_id = m.id; m.salary - e.salary AS gap',
      solution: sql`SELECT e.name AS employee, m.name AS manager, m.salary - e.salary AS gap
FROM employees e
JOIN employees m ON e.manager_id = m.id
ORDER BY gap DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'sc-cross',
      title: 'Every pairing',
      instructions: `<p>The Support department (id 5) wants a rota: every Support employee paired with every project that has <b>no end date</b>. Show <code>name</code> and <code>project</code>, sorted by name, then project.</p>`,
      starter: sql`SELECT e.name, p.name AS project
FROM employees e
JOIN projects p ON p.department_id = e.department_id
WHERE e.department_id = 5
ORDER BY e.name, project;`,
      hint: 'FROM employees e CROSS JOIN projects p WHERE e.department_id = 5 AND p.end_date IS NULL',
      solution: sql`SELECT e.name, p.name AS project
FROM employees e
CROSS JOIN projects p
WHERE e.department_id = 5 AND p.end_date IS NULL
ORDER BY e.name, project;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'To show each employee with their manager, the ON is…', options: ['e.id = m.id', 'e.manager_id = m.id', 'e.id = m.manager_id', 'e.manager_id = m.manager_id'], answer: 1, explain: 'The employee\'s manager_id points at the manager\'s id.' },
    { q: 'Why use <code>a.id &lt; b.id</code> in a self join of pairs?', options: ['It is faster', 'Each pair once, and no row paired with itself', 'It sorts the result', 'It is required syntax'], answer: 1, explain: 'Without it you get (A,B), (B,A) and (A,A).' },
    { q: 'A CROSS JOIN of 4 rows and 5 rows gives…', options: ['9 rows', '20 rows', '4 rows', '5 rows'], answer: 1, explain: 'Every combination: 4 × 5.' },
    { q: 'Do you need two aliases for a self join?', options: ['Yes, to tell the copies apart', 'No', 'Only in PostgreSQL', 'Only with LEFT JOIN'], answer: 0, explain: 'Otherwise the column names would be ambiguous.' }
  ],
  project: {
    id: 'sc-org-chart',
    title: 'Project: Org chart lines',
    instructions: `<p>Draw the org chart as text. For every employee (including those without a manager), show:</p>
      <ul>
        <li><code>line</code>: text like <code>Alan Turing → Grace Hopper</code> (employee, an arrow, their manager), or <code>Grace Hopper (top)</code> when there's no manager</li>
        <li><code>department</code>: the department name (NULL if none)</li>
      </ul>
      <p>Sort by employee id.</p>`,
    starter: sql`SELECT e.name
FROM employees e
ORDER BY e.id;`,
    hint: "LEFT JOIN employees m ON e.manager_id = m.id LEFT JOIN departments d ON d.id = e.department_id; CASE WHEN m.id IS NULL THEN e.name || ' (top)' ELSE e.name || ' → ' || m.name END",
    solution: sql`SELECT CASE WHEN m.id IS NULL THEN e.name || ' (top)'
            ELSE e.name || ' → ' || m.name END AS line,
       d.name AS department
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
LEFT JOIN departments d ON d.id = e.department_id
ORDER BY e.id;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the manager\'s manager as a third name on the line.']
  }
});
