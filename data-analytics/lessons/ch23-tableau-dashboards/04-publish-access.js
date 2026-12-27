window.LESSONS.push({
  id: 'publish-access',
  title: 'Stories, publishing and access',
  summary: 'Tableau Public, Cloud and Server, projects, permissions, user filters.',
  sections: [
    {
      heading: 'Stories',
      html: `
<p>A <b>story</b> in Tableau is a row of pages with a sentence above each one. Reader and presenter go through from left to right. Good for a meeting: the numbers stay clickable, unlike on slides. More about telling follows in Chapter 24.</p>
`
    },
    {
      heading: 'Where to publish',
      html: `
<div class="tbl"><table><tr><th>Place</th><th>Who sees it</th><th>For what</th></tr><tr><td><b>Tableau Public</b></td><td>everybody in the world, including the data</td><td>portfolio, public data</td></tr><tr><td><b>Tableau Cloud</b></td><td>people with an account in your company</td><td>the normal case today</td></tr><tr><td><b>Tableau Server</b></td><td>the same, on your own computers</td><td>if data mustn't leave the building</td></tr></table></div>
<p>The roles are called <b>Creator</b> (connects data, builds), <b>Explorer</b> (changes and builds from existing data) and <b>Viewer</b> (looks and filters). They cost differently, see Lesson 23.9.</p>
`
    },
    {
      heading: 'Projects and permissions',
      html: `
<p>Content lies in <b>projects</b>, like in folders. Permissions are given to <b>groups</b>, not to single persons, and on the project, not on each workbook. Then a new colleague only needs to join the right group.</p>
`
    },
    {
      heading: 'Everyone sees only their own',
      html: `
<p>A <b>user filter</b> (row-level security) decides per person which rows are visible:</p>
<p>The filter belongs into the <b>data source</b>, not onto a sheet. Whoever is allowed to edit a sheet could otherwise simply remove it.</p>
`,
      examples: [
        { caption: 'Each manager sees their own shop, the owners see everything', noRun: true, lang: 'tableau', code: `[manager] = USERNAME() OR ISMEMBEROF('Owners')` }
      ],
      tip: 'Hiding isn\'t protecting. A hidden sheet, a filter on the page, a column that isn\'t shown: everything can be reached with "Download the data". Only what a person doesn\'t get from the server is safe.'
    }
  ],
  exercises: [
    {
      id: 'publish-access-1',
      title: 'Milo only sees Station Road',
      instructions: `<p>In the data, there is a column <code>manager</code> with the user name of each shop's manager. <b>Rosa</b> is in the group <code>Owners</code>.</p>
<ol><li><b>May see</b> = <code>[manager] = USERNAME() OR ISMEMBEROF('Owners')</code></li><li>Filter on <code>May see</code>: only <b>True</b>.</li><li>Press <b>View as</b> and choose <b>Milo</b>. He must see only Station Road.</li><li>Also look as <b>Rosa</b>: she sees all four.</li></ol>`,
      kind: 'tableau',
      data: function (F) { var M = { 'Harbour Street': 'Ana', 'Mill Lane': 'Ben', 'Station Road': 'Milo', Online: 'Ida' }; return { Sales: F.sales().map(function (r) { return { shop: r.shop, manager: M[r.shop], category: r.category, date: r.date, sales: r.sales }; }) }; }, users: { Milo: ['Managers'], Ida: ['Managers'], Rosa: ['Owners'] }, can: { user: true }, sheets: [{ name: 'Sales by shop', rows: ['shop'], cols: ['SUM(sales)'], label: ['SUM(sales)'] }],
      goals: [
      { t: 'The rule reads the user name and the group', f: function (s, h) { return (h.uses('May see', 'USERNAME()') && h.uses('May see', "ISMEMBEROF('Owners')")); } },
      { t: 'Only rows that are allowed', f: function (s, h) { return (!!(h.filter('May see') || {}).isTrue || (((h.filter('May see') || {}).in || []).join() === 'true')); } },
      { t: 'Seen as Milo or Rosa, the right shops are there', f: function (s, h) { return ((h.user === 'Milo' && h.members('shop').join() === 'Station Road') || (h.user === 'Rosa' && h.members('shop').length === 4)); } }
    ],
      ask: [
      { q: 'Milo is on holiday, and Ana takes over his shop. What do you change?', options: [['The table with the managers: it gets a second row for Station Road', 'Better still a table of its own with shop and user. Rules belong in data, not in formulas.'], ['Nothing, Ana can use Milo\'s password', 'Never!'], ['The formula: <code>OR USERNAME() = \'Ana\'</code>', 'Then you change formulas all summer long.']], answer: 0 }
    ],
      solution: `calc May see = [manager] = USERNAME() OR ISMEMBEROF('Owners')
filter May see true
as Milo`
    },
    {
      id: 'publish-access-2',
      title: 'On Tableau Public?',
      instructions: `<p>You are applying for a job and want to show your best dashboard: the one for Fern & Field with real customers. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rebuild it with public or invented data, and publish that', why: 'Shows the same skill, and hurts nobody. More about this in Lesson 27.3.' },
      { text: 'Send the file by mail to the company', why: 'Also a leak.' },
      { text: 'Publish it, the names are hidden', why: 'The data can be downloaded, including hidden columns.' },
      { text: 'Publish it without a title', why: 'The data is still real.' }
    ],
      answer: 0,
      explain: 'Company data never belongs on a public page.'
    }
  ],
  quiz: [
    { q: 'Who can see a workbook on Tableau Public?', options: ['Only you', 'Only people with the link', 'Everybody, and the data can often be downloaded, too', 'Only people with a licence'], answer: 2, explain: 'So only publish what may be public.' },
    { q: 'Where does a user filter belong?', options: ['On the dashboard', 'In the data source', 'Into the title', 'Into a tooltip'], answer: 1, explain: 'There nobody can remove it.' },
    { q: 'To whom do you give permissions?', options: ['To each person individually', 'To groups', 'To everyone', 'To nobody'], answer: 1, explain: 'Then people only change the group.' }
  ],
  project:
  {
    id: 'publish-access-p',
    title: 'An access plan',
    instructions: `<p>Plan the access for Fern & Field: four shops with managers, Rosa, Tess, Ida, Omar, and a tax adviser from outside.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Groups', placeholder: '...', rows: 4 }, { label: 'Projects, and who may do what', placeholder: '...', rows: 4 }, { label: 'Rows: who sees which shop', placeholder: '...', rows: 4 }, { label: 'What happens if somebody leaves?', placeholder: '...', rows: 4 }],
    checklist: ['Rights are given to groups', 'The tax adviser only sees what is necessary', 'The row rule is in the data source', 'There is a person who checks the list, with a date'],
    model: `<p><b>Groups:</b> Owners (Rosa), Office (Tess, Ida, Omar), Managers (four), Outside (tax adviser).</p>
<p><b>Projects:</b> "Reports": everyone except Outside may view, only I may publish. "Workshop": only I, drafts. "Year end": Owners, Tess, Outside, only viewing, without customers' names.</p>
<p><b>Rows:</b> managers only their own shop, by a table <code>shop, user</code>. Owners and Office see everything.</p>
<p><b>Somebody leaves:</b> Tess locks the account on the last day. On the first working day of each quarter, Tess and I go through the list of all accounts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
