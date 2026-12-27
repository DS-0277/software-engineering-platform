window.LESSONS.push({
  id: 'row-security',
  title: 'Who may see which rows',
  summary: 'Roles, row-level security, testing as another person.',
  sections: [
    {
      heading: 'One report, several pairs of eyes',
      html: `
<p>Milo should see Station Road, but not the sales of the others. Three reports for three managers? Then you maintain three of everything. With <b>row-level security</b> (RLS), it stays one report. The model leaves out the rows that a person isn't allowed to see, <b>before</b> anything is calculated.</p>
<p>A <b>role</b> is a test for each row:</p>
<p>The filter flows along the relationships, just like any other: from Shops down to Sales. So one test in the dimension is enough for all facts. That is another gift of the star model.</p>
`,
      examples: [
        { caption: 'Role "Mill Lane", on the table Shops', noRun: true, lang: 'dax', code: `Shops[shop] = "Mill Lane"` }
      ]
    },
    {
      heading: 'One role for everyone',
      html: `
<p>With 4 shops, four roles are fine. With 400, you need another way: the model asks <b>who is looking</b>, and searches for this person in a table.</p>
<p><code>USERPRINCIPALNAME()</code> returns the login name, such as <code>milo@fernfield.example</code>. Who manages which shop stands in the data. If a manager changes, you change one row, and no formula.</p>
`,
      examples: [
        { caption: 'Role "Managers", on the table Shops', noRun: true, lang: 'dax', code: `Shops[Manager] = USERPRINCIPALNAME()` }
      ]
    },
    {
      heading: 'Three traps',
      html: `
<ol><li><b>Roles only apply to readers.</b> Whoever may edit the workspace (Admin, Member, Contributor) sees everything. Milo gets access through the app, as a <b>Viewer</b>.</li><li><b>Whoever is in no role sees nothing</b>, or in some tools everything. Test this case, too.</li><li><b>Rows are protected, columns aren't.</b> If wages mustn't be seen, they don't belong in this model at all (or need object-level security).</li></ol>
`,
      tip: 'Every quarter, open the report as three people: one with few rights, one with many, one with none. Write down what you saw. That takes ten minutes and prevents the worst day of the year.'
    }
  ],
  exercises: [
    {
      id: 'row-security-1',
      title: 'Who is looking?',
      instructions: `<p>Build the one role for all managers. In <code>Shops</code>, there is a column <code>Manager</code> with the login names.</p>
<ol><li>Role <b>Managers</b> on <code>Shops</code>: <code>Shops[Manager] = USERPRINCIPALNAME()</code></li><li>Look at the page as <b>Milo</b> and then as <b>Ana</b>.</li><li>Finish as <b>Milo</b>.</li></ol>
<p><b>Rosa</b> is in no role in this exercise: as the owner of the report, she sees everything.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, columns: { Shops: { Manager: 'SWITCH(Shops[shop], "Harbour Street", "ana@fernfield.example", "Mill Lane", "ben@fernfield.example", "Station Road", "milo@fernfield.example", "ida@fernfield.example")' } }, users: { Milo: ['Managers', 'milo@fernfield.example'], Ana: ['Managers', 'ana@fernfield.example'], Ida: ['Managers', 'ida@fernfield.example'], Rosa: [null, 'rosa@fernfield.example'] }, can: { roles: true, measure: false }, pages: [{ name: 'My shop', visuals: [{ id: 'k1', type: 'card', x: 0, y: 0, w: 3, h: 4, values: ['Total sales'] }, { id: 't1', type: 'table', x: 3, y: 0, w: 9, h: 4, rows: ['Shops[shop]', 'Shops[Manager]'], values: ['Total sales'] }, { id: 'c1', type: 'line', x: 0, y: 4, w: 12, h: 5, rows: ['Date[Year month]'], values: ['Total sales'] }] }],
      goals: [
      { t: 'The role asks who is looking', f: function (s, h) { return (Object.values(h.roles).some((r) => /USERPRINCIPALNAME\s*\(\s*\)|USERNAME\s*\(\s*\)/i.test(Object.values(r).join(' ')))); } },
      { t: 'Milo sees Station Road, Ana sees Harbour Street', f: function (s, h) { return (Math.round(h.asRole('Milo', '[Total sales]') / 100) === 762 && Math.round(h.asRole('Ana', '[Total sales]') / 100) === 1527); } },
      { t: 'The page is seen as Milo', f: function (s, h) { return (h.as === 'Milo'); } }
    ],
      ask: [
      { q: 'Milo is on holiday, and Ana also looks after Station Road. What is the clean solution?', options: [['A table of its own with one row per person and shop, and the role on this table', 'Then one person can have several shops, and one shop several people.'], ['Ana gets Milo\'s password', 'Never.'], ['A second role "Ana"', 'And next week a third one for Ben?']], answer: 0 }
    ],
      hint: 'Press <b>View as</b>, enter <code>Managers</code> as the name, choose the table <code>Shops</code>, and type the test from the text.',
      solution: `role Managers {"Shops": "Shops[Manager] = USERPRINCIPALNAME()"}
as Ana
as Milo`
    },
    {
      id: 'row-security-2',
      title: 'Is it protected?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Protected', 'Not protected'],
      items: [
      { text: 'Rows removed by a role in the model, for a Viewer', bucket: 'Protected', why: 'They never leave the server.' },
      { text: 'A page that is hidden', bucket: 'Not protected', why: 'Whoever knows the address, or may edit, sees it.' },
      { text: 'A slicer that is set to "Mill Lane"', bucket: 'Not protected', why: 'One click, and everything is back.' },
      { text: 'A role, but Milo is a Contributor in the workspace', bucket: 'Not protected', why: 'Roles don\'t apply to editors.' },
      { text: 'The column with the wages isn\'t in the model at all', bucket: 'Protected', why: 'The safest protection is not having it.' },
      { text: 'A column with white text on white', bucket: 'Not protected', why: 'Copy, paste, read.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does row-level security do?', options: ['It hides pages', 'It leaves out rows before anything is calculated, depending on who is looking', 'It encrypts the file', 'It deletes rows'], answer: 1, explain: 'A role is a test for each row.' },
    { q: 'For whom does a role in Power BI not apply?', options: ['Viewers', 'People outside', 'People who may edit the workspace', 'People on the phone'], answer: 2, explain: 'So give readers only the role Viewer, or the app.' },
    { q: 'Why does one test on Shops also protect the table Sales?', options: ['Because Sales is hidden', 'The filter flows along the relationship from Shops to Sales', 'It doesn\'t', 'Because both have the same name'], answer: 1, explain: 'Like every filter in a star model.' }
  ],
  project:
  {
    id: 'row-security-p',
    title: 'The test plan',
    instructions: `<p>Before the managers get access, you test. Write the plan as a table: whom do you test, what must they see, what must they not see?</p>`,
    kind: 'decision',
    prompts: [{ label: 'At least four people or cases', placeholder: '...', rows: 4 }, { label: 'For each: expected total and expected shops', placeholder: '...', rows: 4 }, { label: 'How do you compare?', placeholder: '...', rows: 4 }, { label: 'When do you test again?', placeholder: '...', rows: 4 }],
    checklist: ['There is a person without a role among them', 'For each case there is an exact number to compare with', 'An editor (Contributor) was tested, too', 'There is a fixed date for the next test'],
    model: `<div class="tbl"><table><tr><th>Who</th><th>Sees</th><th>Total</th></tr><tr><td>Milo (Managers)</td><td>Station Road only</td><td>$76,223</td></tr><tr><td>Ana (Managers)</td><td>Harbour Street only</td><td>$152,653</td></tr><tr><td>Rosa (Owners)</td><td>all four</td><td>$448,235</td></tr><tr><td>new person, no role</td><td>nothing</td><td>empty</td></tr><tr><td>Ida as Contributor</td><td>everything, although she shouldn't: so make her a Viewer</td><td></td></tr></table></div>
<p><b>Comparison:</b> the totals come from my own SQL query, not from the report.</p>
<p><b>Again:</b> after each change of the model, and on the first Monday of each quarter.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
