window.LESSONS.push({
  id: 'many-joins',
  title: 'Joining Many Tables',
  summary: 'Chain joins to walk across a whole schema, go through junction tables for many-to-many, and mix inner and outer joins safely.',
  db: 'school',
  sections: [
    {
      heading: 'A chain of joins',
      html: `
        <p>Each JOIN adds one more table to the row you are building. To go from a student to the teacher of their course, walk the keys one step at a time:</p>
        <pre>students → enrollments → courses → teachers</pre>
        <p>Every step is its own <code>JOIN ... ON</code>.</p>`,
      examples: [
        { code: sql`SELECT s.name AS student, c.title AS course, t.name AS teacher
FROM students s
JOIN enrollments e ON e.student_id = s.id
JOIN courses c ON c.id = e.course_id
JOIN teachers t ON t.id = c.teacher_id
WHERE s.name = 'Cleo'
ORDER BY c.title;` }
      ]
    },
    {
      heading: 'Through a junction table',
      html: `
        <p>Many-to-many always takes <b>two</b> joins: from one side into the junction table, then out to the other side. The junction table usually has interesting columns of its own (like grade or quantity), so you'll often select from it too.</p>`,
      examples: [
        { caption: 'Who is in Biology, and their grade:', code: sql`SELECT s.name, e.grade
FROM courses c
JOIN enrollments e ON e.course_id = c.id
JOIN students s ON s.id = e.student_id
WHERE c.title = 'Biology'
ORDER BY s.name;` },
        { caption: 'Average grade per teacher:', code: sql`SELECT t.name AS teacher, ROUND(AVG(e.grade), 1) AS avg_grade, COUNT(e.grade) AS grades
FROM teachers t
JOIN courses c ON c.teacher_id = t.id
JOIN enrollments e ON e.course_id = c.id
GROUP BY t.id, t.name
ORDER BY avg_grade DESC;` }
      ]
    },
    {
      heading: 'Mixing LEFT and INNER joins',
      html: `
        <p>Careful: once you LEFT JOIN a table, an <b>inner</b> join further down the chain can throw the kept rows away again, because their NULLs don't match anything.</p>
        <p>Rule of thumb: once a chain goes LEFT, keep going LEFT for tables that hang off the optional side.</p>`,
      examples: [
        { caption: 'Wrong: Jon (no enrollments) disappears again.', code: sql`SELECT s.name, c.title
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
JOIN courses c ON c.id = e.course_id
WHERE s.year = 10
ORDER BY s.name, c.title;` },
        { caption: 'Right: LEFT all the way.', code: sql`SELECT s.name, c.title
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
LEFT JOIN courses c ON c.id = e.course_id
WHERE s.year = 10
ORDER BY s.name, c.title;` }
      ]
    },
    {
      heading: 'Does join order matter?',
      html: `
        <p>For <b>inner</b> joins, no: the result is the same whichever order you write them in, and the database picks the fastest order itself. Write them in the order that reads most naturally.</p>
        <p>For <b>outer</b> joins, yes: <code>A LEFT JOIN B</code> keeps all of A, <code>B LEFT JOIN A</code> keeps all of B.</p>`,
      examples: [
        { db: 'company', caption: 'Hours per project, with department and lead:', code: sql`SELECT p.name AS project, d.name AS department, SUM(a.hours) AS hours
FROM projects p
JOIN departments d ON d.id = p.department_id
JOIN assignments a ON a.project_id = p.id
GROUP BY p.id, p.name, d.name
ORDER BY hours DESC;` }
      ]
    }
  ],
  mistakes: [
    'Skipping the junction table and joining students straight to courses (there is no key between them).',
    'An INNER JOIN after a LEFT JOIN that silently drops the unmatched rows.',
    'Losing track of aliases in a long chain. Pick clear ones and qualify every column.'
  ],
  recap: [
    'Chain joins to walk the keys: one JOIN per step.',
    'Many-to-many takes two joins, through the junction table.',
    'After a LEFT JOIN, keep joining with LEFT for the optional side.',
    'Inner join order doesn\'t change the result; outer join order does.'
  ],
  exercises: [
    {
      id: 'mj-student-courses',
      title: 'Ada\'s timetable',
      instructions: `<p>Show the <code>title</code> and <code>room</code> of every course <b>Ada</b> takes, sorted by title.</p>`,
      starter: sql`SELECT c.title, c.room
FROM courses c
ORDER BY c.title;`,
      hint: "FROM students s JOIN enrollments e ON e.student_id = s.id JOIN courses c ON c.id = e.course_id WHERE s.name = 'Ada'",
      solution: sql`SELECT c.title, c.room
FROM students s
JOIN enrollments e ON e.student_id = s.id
JOIN courses c ON c.id = e.course_id
WHERE s.name = 'Ada'
ORDER BY c.title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'mj-teacher-students',
      title: 'Ms. Adeyemi\'s students',
      instructions: `<p>List the <b>different</b> students taught by <b>Ms. Adeyemi</b> (in any of her courses): show <code>name</code>, sorted by name.</p>`,
      starter: sql`SELECT s.name
FROM students s
ORDER BY s.name;`,
      hint: "teachers → courses → enrollments → students, WHERE t.name = 'Ms. Adeyemi', SELECT DISTINCT s.name",
      solution: sql`SELECT DISTINCT s.name
FROM teachers t
JOIN courses c ON c.teacher_id = t.id
JOIN enrollments e ON e.course_id = c.id
JOIN students s ON s.id = e.student_id
WHERE t.name = 'Ms. Adeyemi'
ORDER BY s.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'mj-credits',
      title: 'Credits per student',
      instructions: `<p>Show every student's <code>name</code> and total <code>credits</code> from their courses. Students with no courses must show <b>0</b> (hint: <code>COALESCE</code>). Sort by credits, most first, then name.</p>`,
      starter: sql`SELECT s.name, SUM(c.credits) AS credits
FROM students s
JOIN enrollments e ON e.student_id = s.id
JOIN courses c ON c.id = e.course_id
GROUP BY s.id, s.name
ORDER BY credits DESC, s.name;`,
      hint: 'LEFT JOIN both, and COALESCE(SUM(c.credits), 0)',
      solution: sql`SELECT s.name, COALESCE(SUM(c.credits), 0) AS credits
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
LEFT JOIN courses c ON c.id = e.course_id
GROUP BY s.id, s.name
ORDER BY credits DESC, s.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'mj-company-hours',
      title: 'Hours per department',
      db: 'company',
      instructions: `<p>In the <b>company</b> database, show each department <code>name</code> and the total <code>hours</code> its employees have logged on projects (via <code>assignments</code>). Only departments with hours. Most hours first.</p>`,
      starter: sql`SELECT d.name
FROM departments d;`,
      hint: 'departments → employees → assignments, SUM(a.hours), GROUP BY d.id, d.name',
      solution: sql`SELECT d.name, SUM(a.hours) AS hours
FROM departments d
JOIN employees e ON e.department_id = d.id
JOIN assignments a ON a.employee_id = e.id
GROUP BY d.id, d.name
ORDER BY hours DESC;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'How many joins link students to courses?', options: ['One', 'Two, through enrollments', 'Three', 'None; they share a key'], answer: 1, explain: 'Into the junction table, then out to courses.' },
    { q: 'After <code>LEFT JOIN enrollments</code>, an <code>INNER JOIN courses</code> will…', options: ['Keep all students', 'Drop students with no enrollments', 'Cause an error', 'Duplicate students'], answer: 1, explain: 'Their NULL course_id matches nothing in the inner join.' },
    { q: 'Does the order of INNER JOINs change the result?', options: ['Yes', 'No', 'Only with GROUP BY', 'Only on PostgreSQL'], answer: 1, explain: 'Inner joins can be reordered freely; the database picks the fastest order.' }
  ],
  project: {
    id: 'mj-report-card',
    title: 'Project: Report cards',
    instructions: `<p>Make a report card line for every enrollment of a <b>Year 12</b> student:</p>
      <ul>
        <li><code>student</code>, <code>course</code>, <code>teacher</code> (NULL if the course has none)</li>
        <li><code>grade</code></li>
        <li><code>result</code>: <code>'Distinction'</code> from 85, <code>'Pass'</code> from 60, <code>'Fail'</code> below 60, and <code>'Pending'</code> if there's no grade yet</li>
      </ul>
      <p>Sort by student, then course.</p>`,
    starter: sql`SELECT s.name AS student
FROM students s
WHERE s.year = 12;`,
    hint: "JOIN enrollments, JOIN courses, LEFT JOIN teachers; CASE WHEN e.grade IS NULL THEN 'Pending' WHEN e.grade >= 85 THEN ... END",
    solution: sql`SELECT s.name AS student, c.title AS course, t.name AS teacher, e.grade,
       CASE WHEN e.grade IS NULL THEN 'Pending'
            WHEN e.grade >= 85 THEN 'Distinction'
            WHEN e.grade >= 60 THEN 'Pass'
            ELSE 'Fail' END AS result
FROM students s
JOIN enrollments e ON e.student_id = s.id
JOIN courses c ON c.id = e.course_id
LEFT JOIN teachers t ON t.id = c.teacher_id
WHERE s.year = 12
ORDER BY student, course;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add each student\'s average grade on every line (you\'ll learn a neat way in Chapter 8).']
  }
});
