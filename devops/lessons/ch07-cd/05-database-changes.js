window.LESSONS.push({
  id: 'database-changes',
  title: 'Database changes without downtime',
  summary: 'Expand and contract, migrations in the pipeline, and moving data in small bites.',
  sections: [
    {
      heading: 'Code goes back, data does not',
      html: `
<p>You can switch code back in seconds. A deleted column is gone. And during a rolling release, the old and the new version use the <b>same</b> database at the same time. So one rule stands above all:</p>
<p>> At every moment, the database must fit the old <b>and</b> the new version.</p>
<p>"Rename the column <code>name</code> to <code>full_name</code>" breaks this rule: before the change the new code fails, after it the old one.</p>
`
    },
    {
      heading: 'Expand and contract',
      html: `
<p>The trick is to make one dangerous step into several harmless ones:</p>
<ol><li><b>Expand:</b> add the new column. Nobody uses it yet. Harmless.</li><li><b>Write both:</b> release a version that writes into both columns and still reads the old one.</li><li><b>Backfill:</b> copy the old values, in small bites.</li><li><b>Read new:</b> release a version that reads the new column.</li><li><b>Contract:</b> when no old version runs any more, and none is needed for a way back, drop the old column.</li></ol>
<p>Between any two steps you can wait for days, and until step 5 you can go back at any time.</p>
`
    },
    {
      heading: 'Migrations in the pipeline',
      html: `
<p>A <b>migration</b> is a numbered file with one change of the database. A tool such as Flyway, Alembic or the one of your framework remembers which numbers have been applied. In the pipeline:</p>
<ul><li>Migrations run <b>before</b> the new version, as a step of their own, <b>once</b> (not in each of twelve copies at start).</li><li>They are tested against a copy with a realistic amount of data. A change that takes a millisecond on 100 rows may lock a table of 40 million for ten minutes.</li><li>They only go forward. The "way back" for data is usually a new migration.</li></ul>
`
    },
    {
      heading: 'Small bites',
      html: `
<p>A single <code>UPDATE</code> over 40 million rows locks and swells the table. Copy a few thousand rows at a time, with a pause in between, and make the job <b>repeatable</b>: it takes only rows that are still empty (<code>WHERE full_name IS NULL</code>). If it is interrupted, just start it again.</p>
`,
      tip: 'Ask of every migration: "What if we have to go back to the old code one hour later?" If the answer is not "nothing happens", split it.'
    }
  ],
  exercises: [
    {
      id: 'database-changes-1',
      title: 'Safe while the old version is running?',
      instructions: `<p>Judge each change for a running system.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Safe', 'Dangerous'],
      items: [
      { text: 'Add a column that may be empty', bucket: 'Safe', why: 'The old code does not even notice it.' },
      { text: 'Add a table', bucket: 'Safe', why: 'Nobody uses it yet.' },
      { text: 'Add an index with CONCURRENTLY', bucket: 'Safe', why: 'It takes longer, but does not stop anybody from writing.' },
      { text: 'Rename a column', bucket: 'Dangerous', why: 'The old code looks for the old name.' },
      { text: 'Drop a column the old version still reads', bucket: 'Dangerous', why: 'Contract only when nobody needs it.' },
      { text: 'Make a column NOT NULL that the old version leaves empty', bucket: 'Dangerous', why: 'Its next order would be refused.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is renaming a column in one step dangerous?', options: ['Databases cannot do it', 'Old and new code run side by side for a while, and one of them always finds the wrong name', 'It deletes the data', 'It takes hours'], answer: 1, explain: 'With expand and contract, both names exist for a while.' },
    { q: 'Where do migrations run best?', options: ['In every copy of the app when it starts', 'In a step of their own, once, before the new version', 'By hand, by the person who has the password', 'After the new version is live'], answer: 1, explain: 'Twelve copies that migrate at the same time get in each other\'s way.' },
    { q: 'What is a backfill?', options: ['A backup', 'Filling a new column with values for the old rows', 'Going back to the old version', 'Deleting unused data'], answer: 1, explain: 'In small bites and repeatable.' }
  ],
  project:
  {
    id: 'database-changes-p',
    title: 'Split the price',
    instructions: `<p>The table <code>dishes</code> has a column <code>price</code> with the text <code>3.20 EUR</code>. The new version wants two columns, <code>amount</code> (a number) and <code>currency</code>. Write three files with SQL, and run each with <code>docker exec -i db psql -U postgres &lt; FILE</code>:</p>
<ol><li><code>1_expand.sql</code> adds both columns: <code>amount numeric</code> and <code>currency text</code>.</li><li><code>2_backfill.sql</code> fills them for the three dishes (one <code>UPDATE</code> for each dish), but only where <code>amount IS NULL</code>.</li><li><code>3_contract.sql</code> drops <code>price</code>.</li></ol>
<p>Check with a <code>SELECT</code> after each step, and run the backfill twice: the second run must change nothing.</p>`,
    kind: 'ops',
    files: {
    '1_expand.sql': `-- add the new columns
`,
    '2_backfill.sql': `-- bun 3.20 EUR, tea 2.90 EUR, soup 7.50 EUR
`,
    '3_contract.sql': `-- drop the old column
`
  },
    open: ["1_expand.sql","2_backfill.sql","3_contract.sql"],
    boards: [],
    world: function () { return {cwd: 'cafe'}; },
    run: `docker run -d --name db -p 5432:5432 -e POSTGRES_PASSWORD=test postgres:18
sleep 8
docker exec db psql -U postgres -c "CREATE TABLE dishes (id serial, name text, price text); INSERT INTO dishes (name, price) VALUES ('bun', '3.20 EUR'), ('tea', '2.90 EUR'), ('soup', '7.50 EUR')"`,
    goals: [
    { t: 'The backfill ran twice, and the second time changed nothing', f: function (w, h) { return (w.log.filter(function (l) { return /2_backfill/.test(l.line) && !l.code && /UPDATE/.test(l.out); }).length >= 2 && w.log.some(function (l) { return /2_backfill/.test(l.line) && /UPDATE 0/.test(l.out) && !/UPDATE [1-9]/.test(l.out); })); } },
    { t: 'All dishes have an amount and a currency', f: function (w, h) { return ((function () { var t = h.ctr('db').proc.tables.dishes, p = { bun: 3.2, tea: 2.9, soup: 7.5 }; return t.length === 3 && t.every(function (d) { return d.amount === p[d.name] && d.currency === 'EUR'; }); })()); } },
    { t: 'The old column was dropped last', f: function (w, h) { return ((function () { var t = h.ctr('db').proc.tables.dishes; return t.cols.indexOf('price') < 0 && t.cols.indexOf('amount') >= 0; })()); } }
  ],
    hint: '<code>UPDATE dishes SET amount = 3.20, currency = \'EUR\' WHERE name = \'bun\' AND amount IS NULL;</code>',
    solution: { files: {
    '1_expand.sql': `ALTER TABLE dishes ADD COLUMN amount numeric, ADD COLUMN currency text;
`,
    '2_backfill.sql': `UPDATE dishes SET amount = 3.20, currency = 'EUR' WHERE name = 'bun' AND amount IS NULL;
UPDATE dishes SET amount = 2.90, currency = 'EUR' WHERE name = 'tea' AND amount IS NULL;
UPDATE dishes SET amount = 7.50, currency = 'EUR' WHERE name = 'soup' AND amount IS NULL;
`,
    '3_contract.sql': `ALTER TABLE dishes DROP COLUMN price;
`
  }, run: `docker exec -i db psql -U postgres < 1_expand.sql
docker exec -i db psql -U postgres < 2_backfill.sql
docker exec -i db psql -U postgres < 2_backfill.sql
docker exec db psql -U postgres -c "SELECT * FROM dishes"
docker exec -i db psql -U postgres < 3_contract.sql
docker exec db psql -U postgres -c "SELECT * FROM dishes"` }
  }
});
