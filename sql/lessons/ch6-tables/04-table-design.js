window.LESSONS.push({
  id: 'table-design',
  title: 'Tables That Work Together',
  summary: 'Turn a messy spreadsheet into tables: one fact in one place, one-to-many with a foreign key, many-to-many with a junction table. A short, practical take on normalization.',
  db: 'empty',
  sections: [
    {
      heading: 'The spreadsheet problem',
      html: `
        <p>Here's a course sign-up sheet kept as one big table. It looks fine, but it has three classic problems:</p>
        <ul>
          <li><b>Repeated facts</b>: Ms. Adeyemi's room is typed on every row of her course. Change rooms, and you must edit every row (miss one, and the data disagrees).</li>
          <li><b>Lists in a cell</b>: "Ada, Ben" in one column can't be searched, counted or joined properly.</li>
          <li><b>Facts that can't exist alone</b>: you can't record a new course until someone signs up.</li>
        </ul>`,
      examples: [
        { code: sql`CREATE TABLE signup_sheet (course TEXT, teacher TEXT, teacher_room TEXT, students TEXT);
INSERT INTO signup_sheet VALUES
  ('Algebra', 'Ms. Adeyemi', 'M1', 'Ada, Ben'),
  ('Statistics', 'Ms. Adeyemi', 'M1', 'Cleo'),
  ('Biology', 'Mr. Brooks', 'S1', 'Ada, Dev, Eva');
SELECT * FROM signup_sheet;` }
      ]
    },
    {
      heading: 'One fact, one place',
      html: `
        <p>The fix, called <b>normalization</b>, comes down to a few habits:</p>
        <ol>
          <li><b>One value per cell.</b> No lists. A list becomes rows in another table.</li>
          <li><b>One table per kind of thing</b>: teachers, courses, students. Each gets an <code>id</code>.</li>
          <li><b>Every column describes its own row's thing.</b> A teacher's room belongs in <code>teachers</code>, not in <code>courses</code>.</li>
          <li><b>Link with keys</b> instead of copying.</li>
        </ol>
        <p>Then ask, for each pair of things: how many of one can the other have?</p>`,
      examples: []
    },
    {
      heading: 'One-to-many in SQL',
      html: `
        <p>One teacher teaches many courses; each course has one teacher. So <code>courses</code> gets a <code>teacher_id</code> foreign key (on the "many" side, as you learned in Chapter 4).</p>`,
      examples: [
        { code: sql`CREATE TABLE teachers (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  room TEXT
);
CREATE TABLE courses (
  id         INTEGER PRIMARY KEY,
  title      TEXT NOT NULL UNIQUE,
  teacher_id INTEGER REFERENCES teachers(id)
);
INSERT INTO teachers VALUES (1, 'Ms. Adeyemi', 'M1'), (2, 'Mr. Brooks', 'S1');
INSERT INTO courses VALUES (1, 'Algebra', 1), (2, 'Statistics', 1), (3, 'Biology', 2);
SELECT c.title, t.name, t.room
FROM courses c JOIN teachers t ON t.id = c.teacher_id;` }
      ]
    },
    {
      heading: 'Many-to-many in SQL',
      html: `
        <p>A student takes many courses and a course has many students. That needs a <b>junction table</b> with two foreign keys. Its primary key is the pair, so nobody signs up twice. Anything about the <i>pairing</i> (sign-up date, grade) lives here too.</p>`,
      examples: [
        { code: sql`CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE);
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id  INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  signed_up  DATE,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO courses VALUES (1, 'Algebra'), (2, 'Biology');
INSERT INTO students VALUES (1, 'Ada'), (2, 'Ben'), (3, 'Dev');
INSERT INTO enrollments (student_id, course_id) VALUES (1, 1), (2, 1), (1, 2), (3, 2);
SELECT c.title, COUNT(*) AS students
FROM enrollments e JOIN courses c ON c.id = e.course_id
GROUP BY c.id, c.title;` }
      ],
      tip: 'Don\'t overdo it. Splitting is about facts that repeat or lists in cells, not about making as many tables as possible. A customer\'s city can stay in customers.'
    }
  ],
  mistakes: [
    'Lists in a column ("Ada, Ben"). Make rows in a junction table.',
    'Copying a fact (like a teacher\'s room) onto every related row.',
    'Numbered columns like phone1, phone2, phone3: another list in disguise. Use a child table.',
    'Splitting things that never repeat into extra tables just because.'
  ],
  recap: [
    'One value per cell; one table per kind of thing; one fact in one place.',
    'One-to-many: foreign key on the many side.',
    'Many-to-many: a junction table, with the pair as its primary key.',
    'Facts about a pairing live in the junction table.'
  ],
  exercises: [
    {
      id: 'td-one-to-many',
      title: 'Bands and albums',
      instructions: `<p>Create <code>bands</code> (<code>id</code> primary key, <code>name</code> required) and <code>albums</code> (<code>id</code> primary key, <code>title</code> required, <code>year</code> integer, and a required link to its band called <code>band_id</code>). Add one band and two of its albums.</p>`,
      starter: sql`CREATE TABLE albums (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  year INTEGER,
  band TEXT
);`,
      hint: 'Create bands first; albums.band_id INTEGER NOT NULL REFERENCES bands(id)',
      solution: sql`CREATE TABLE bands (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE albums (
  id      INTEGER PRIMARY KEY,
  title   TEXT NOT NULL,
  year    INTEGER,
  band_id INTEGER NOT NULL REFERENCES bands(id)
);
INSERT INTO bands VALUES (1, 'The Quiet Hours');
INSERT INTO albums VALUES (1, 'First Light', 2019, 1), (2, 'Long Night', 2022, 1);`,
      tests: `test('One band, two albums', async () => { assertEqual(await count('bands'), 1); assertEqual(await count('albums'), 2); });
test('albums.band_id links to bands', async () => assert(await rejects("INSERT INTO albums VALUES (9, 'Ghost', 2020, 99)"), 'band_id must REFERENCES bands(id).'));
test('Every album needs a band', async () => assert(await rejects("INSERT INTO albums VALUES (10, 'Nobody', 2020, NULL)"), 'Make band_id NOT NULL.'));`
    },
    {
      id: 'td-many-to-many',
      title: 'Recipes and ingredients',
      setup: sql`CREATE TABLE recipes (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE ingredients (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
INSERT INTO recipes VALUES (1, 'Pancakes'), (2, 'Omelette');
INSERT INTO ingredients VALUES (1, 'egg'), (2, 'flour'), (3, 'milk'), (4, 'cheese');`,
      instructions: `<p><code>recipes</code> (Pancakes = 1, Omelette = 2) and <code>ingredients</code> (egg 1, flour 2, milk 3, cheese 4) exist. Create the junction table <code>recipe_ingredients</code> with <code>recipe_id</code>, <code>ingredient_id</code> (both required foreign keys) and <code>amount</code> (text, like '2 cups'). The pair must be the primary key. Then record: pancakes use egg, flour and milk; an omelette uses egg and cheese.</p>`,
      starter: sql`CREATE TABLE recipe_ingredients (
  recipe_id INTEGER,
  ingredient_id INTEGER,
  amount TEXT
);`,
      hint: 'PRIMARY KEY (recipe_id, ingredient_id); five INSERT rows.',
      solution: sql`CREATE TABLE recipe_ingredients (
  recipe_id     INTEGER NOT NULL REFERENCES recipes(id),
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  amount        TEXT,
  PRIMARY KEY (recipe_id, ingredient_id)
);
INSERT INTO recipe_ingredients VALUES
  (1, 1, '2'), (1, 2, '1 cup'), (1, 3, '1 cup'),
  (2, 1, '3'), (2, 4, '50 g');`,
      tests: `test('Five pairs recorded', async () => assertEqual(await count('recipe_ingredients'), 5));
test('Eggs are in both recipes', async () => {
  const r = await query('SELECT COUNT(*) FROM recipe_ingredients WHERE ingredient_id = 1');
  assertEqual(Number(r.rows[0][0]), 2);
});
test('The same ingredient can\\'t be listed twice for a recipe', async () => assert(await rejects("INSERT INTO recipe_ingredients VALUES (1, 1, '3')"), 'Make (recipe_id, ingredient_id) the primary key.'));
test('Both columns are foreign keys', async () => assert(await rejects("INSERT INTO recipe_ingredients VALUES (9, 1, 'x')") && await rejects("INSERT INTO recipe_ingredients VALUES (1, 9, 'x')"), 'Both must REFERENCES their tables.'));`
    }
  ],
  quiz: [
    { q: 'A column holds "Ada, Ben, Cleo". What should you do?', options: ['Nothing', 'Make it longer', 'Store each name as a row in a related table', 'Use three columns name1, name2, name3'], answer: 2, explain: 'One value per cell; lists become rows.' },
    { q: 'A teacher\'s room is typed on every course row. Where should it live?', options: ['courses', 'teachers', 'a separate rooms_copy table', 'enrollments'], answer: 1, explain: 'It describes the teacher, so it goes in teachers, once.' },
    { q: 'Where does a student\'s grade in a course belong?', options: ['students', 'courses', 'enrollments (the junction table)', 'teachers'], answer: 2, explain: 'It is a fact about the pairing of one student and one course.' },
    { q: 'What is normalization, in short?', options: ['Making all values lower case', 'Storing each fact once and linking tables with keys', 'Sorting tables', 'Adding indexes'], answer: 1, explain: 'One fact, one place.' }
  ],
  project: {
    id: 'td-normalize',
    title: 'Project: Fix the sign-up sheet',
    setup: sql`CREATE TABLE signup_sheet (course TEXT, teacher TEXT, teacher_room TEXT, student TEXT);
INSERT INTO signup_sheet VALUES
  ('Algebra', 'Ms. Adeyemi', 'M1', 'Ada'), ('Algebra', 'Ms. Adeyemi', 'M1', 'Ben'),
  ('Statistics', 'Ms. Adeyemi', 'M1', 'Cleo'),
  ('Biology', 'Mr. Brooks', 'S1', 'Ada'), ('Biology', 'Mr. Brooks', 'S1', 'Dev');`,
    instructions: `<p>The database has a flat <code>signup_sheet</code> (course, teacher, teacher_room, student), one row per sign-up. Design proper tables and move the data across:</p>
      <ul>
        <li><code>teachers</code> (id, name, room), <code>courses</code> (id, title, teacher_id), <code>students</code> (id, name), <code>enrollments</code> (student_id, course_id)</li>
        <li>Use foreign keys, and make (student_id, course_id) the primary key of enrollments.</li>
      </ul>
      <p>Fill the tables from the sheet with <code>INSERT ... SELECT</code> (e.g. <code>INSERT INTO teachers (name, room) SELECT DISTINCT teacher, teacher_room FROM signup_sheet;</code>). Finally show each course <code>title</code> with its <code>teacher</code> name and number of <code>students</code>, sorted by title.</p>`,
    starter: sql`-- 1. Create teachers, courses, students, enrollments

-- 2. Fill them from signup_sheet with INSERT ... SELECT

-- 3. Course, teacher, number of students
`,
    hint: 'For courses: INSERT INTO courses (title, teacher_id) SELECT DISTINCT s.course, t.id FROM signup_sheet s JOIN teachers t ON t.name = s.teacher; enrollments similarly joins students and courses by name/title.',
    solution: {
      sqlite: sql`CREATE TABLE teachers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, room TEXT);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE, teacher_id INTEGER REFERENCES teachers(id));
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id  INTEGER NOT NULL REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO teachers (name, room) SELECT DISTINCT teacher, teacher_room FROM signup_sheet;
INSERT INTO courses (title, teacher_id)
  SELECT DISTINCT s.course, t.id FROM signup_sheet s JOIN teachers t ON t.name = s.teacher;
INSERT INTO students (name) SELECT DISTINCT student FROM signup_sheet;
INSERT INTO enrollments (student_id, course_id)
  SELECT st.id, c.id FROM signup_sheet s
  JOIN students st ON st.name = s.student
  JOIN courses c ON c.title = s.course;
SELECT c.title, t.name AS teacher, COUNT(e.student_id) AS students
FROM courses c
JOIN teachers t ON t.id = c.teacher_id
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.title, t.name
ORDER BY c.title;`,
      postgres: sql`CREATE TABLE teachers (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL, room TEXT);
CREATE TABLE courses (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title TEXT NOT NULL UNIQUE, teacher_id INTEGER REFERENCES teachers(id));
CREATE TABLE students (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id  INTEGER NOT NULL REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO teachers (name, room) SELECT DISTINCT teacher, teacher_room FROM signup_sheet;
INSERT INTO courses (title, teacher_id)
  SELECT DISTINCT s.course, t.id FROM signup_sheet s JOIN teachers t ON t.name = s.teacher;
INSERT INTO students (name) SELECT DISTINCT student FROM signup_sheet;
INSERT INTO enrollments (student_id, course_id)
  SELECT st.id, c.id FROM signup_sheet s
  JOIN students st ON st.name = s.student
  JOIN courses c ON c.title = s.course;
SELECT c.title, t.name AS teacher, COUNT(e.student_id) AS students
FROM courses c
JOIN teachers t ON t.id = c.teacher_id
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.title, t.name
ORDER BY c.title;`
    },
    tests: `test('Each teacher, course and student once', async () => {
  assertEqual(await count('teachers'), 2, 'teachers:');
  assertEqual(await count('courses'), 3, 'courses:');
  assertEqual(await count('students'), 4, 'students:');
});
test('Five enrollments', async () => assertEqual(await count('enrollments'), 5));
test('No duplicate enrollments allowed', async () => {
  const r = await query('SELECT student_id, course_id FROM enrollments LIMIT 1');
  assert(await rejects('INSERT INTO enrollments (student_id, course_id) VALUES (' + r.rows[0][0] + ', ' + r.rows[0][1] + ')'), 'Make (student_id, course_id) the primary key.');
});
test('The final report is right', () => {
  assert(result, 'End with the report query.');
  assertEqual(result.rows.map((r) => [r[0], r[1], Number(r[2])]), [['Algebra', 'Ms. Adeyemi', 2], ['Biology', 'Mr. Brooks', 2], ['Statistics', 'Ms. Adeyemi', 1]]);
});`,
    stretch: ['Drop signup_sheet once the data is safely moved.']
  }
});
