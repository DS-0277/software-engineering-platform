window.LESSONS.push({
  id: 'one-version',
  title: 'One version of the numbers',
  summary: 'Shared models, certified reports, semantic layers.',
  sections: [
    {
      heading: 'Four meetings, four numbers',
      html: `
<p>Ida's report says 18,008 for June, Omar's list 17,814, Tess has 17,620. All three have calculated carefully. One with cancelled orders, one without, one without returns. In the meeting, they talk for twenty minutes about the number, and two about the decision.</p>
<p>It happens because everyone builds from the raw data <b>on their own</b>. The solution isn't a stricter boss, but a shared source.</p>
`
    },
    {
      heading: 'A model for all',
      html: `
<p>In Power BI, you can publish a <b>semantic model</b> (tables, relationships, measures) on its own. New reports then connect to it instead of to the raw data. Whoever builds a report chooses <code>[Total sales]</code> from the list, and doesn't write it again.</p>
<p>With Tableau, this is a <b>published data source</b>. In larger companies, there is often a <b>semantic layer</b>: a place outside of the BI tools in which metrics are defined once, and from which Power BI, Tableau, spreadsheets and AI assistants all read. The names of the products change, the idea stays: <b>define once, use everywhere.</b></p>
`
    },
    {
      heading: 'Which report can I trust?',
      html: `
<p>Among 200 reports, a seal helps. Power BI knows three:</p>
<div class="tbl"><table><tr><th>Seal</th><th>Meaning</th><th>Who gives it</th></tr><tr><td><b>Promoted</b></td><td>"I think this is ready for others"</td><td>everyone who may edit it</td></tr><tr><td><b>Certified</b></td><td>"Checked, applies to the company"</td><td>only named people</td></tr><tr><td><b>Master data</b></td><td>"This is the source" (such as the list of products)</td><td>only named people</td></tr></table></div>
<p>A seal is only worth something if it can be lost. Give each certified report a date on which it is checked again.</p>
`
    },
    {
      heading: 'The other half is agreement',
      html: `
<p>No tool decides whether returns belong to sales. People do. That is why, together with the shared model, you need the <b>metric dictionary</b> from Lesson 14.9: name, definition, formula, owner. And someone who says "that's how we do it" if two departments can't agree.</p>
<p>New definitions get a <b>new name</b>. Don't change <code>Total sales</code> silently. Add <code>Net sales</code>, announce it, and remove the old one after three months.</p>
`,
      tip: 'If two numbers differ, don\'t look for the guilty one. Look for the difference: period, filter, definition, time of the refresh. In nine of ten cases, it is one of these four.'
    }
  ],
  exercises: [
    {
      id: 'one-version-1',
      title: 'Why do they differ?',
      instructions: `<p>Ida has 18,008 for June 2026, Omar 17,814. Prove where the difference comes from.</p>
<p>Query: one row with <code>with_cancelled</code>, <code>without_cancelled</code> and <code>difference</code>, sales of June 2026 (<code>quantity * unit_price * (1 - discount)</code>), rounded to whole dollars.</p>`,
      kind: 'sql',
      start: "SELECT o.status, ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales\nFROM orders o\nJOIN order_lines l ON l.order_id = o.order_id\nWHERE o.order_date BETWEEN '2026-06-01' AND '2026-06-30'\nGROUP BY o.status;", tables: ['orders', 'order_lines'],
      goals: [
      { t: 'One row, three numbers', sql: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS with_cancelled,
       ROUND(SUM(CASE WHEN o.status = 'complete' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS without_cancelled,
       ROUND(SUM(CASE WHEN o.status = 'cancelled' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS difference
FROM orders o
JOIN order_lines l ON l.order_id = o.order_id
WHERE o.order_date BETWEEN '2026-06-01' AND '2026-06-30';`, columns: true }
    ],
      ask: [
      { q: 'What do you do with this result?', options: [['Agree on one definition, write it into the dictionary, and put both reports on the shared model', 'The repair is to be found in the agreement, not in Ida\'s report.'], ['Take the average', 'Then nobody is right.'], ['Tell Ida that she is wrong', 'By which rule? There was none.']], answer: 0 }
    ],
      hint: '<code>SUM(CASE WHEN o.status = \'complete\' THEN ... END)</code>',
      solution: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS with_cancelled,
       ROUND(SUM(CASE WHEN o.status = 'complete' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS without_cancelled,
       ROUND(SUM(CASE WHEN o.status = 'cancelled' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS difference
FROM orders o
JOIN order_lines l ON l.order_id = o.order_id
WHERE o.order_date BETWEEN '2026-06-01' AND '2026-06-30';`
    },
    {
      id: 'one-version-2',
      title: 'A better definition',
      instructions: `<p>From July, "active customer" is to mean 90 days instead of 365. What do you do with the measure <code>Active customers</code>?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave it, too much trouble', why: 'Then the definition is wrong for ever.' },
      { text: 'Keep both for ever, with the same name', why: 'The worst of all.' },
      { text: 'Change the formula, done', why: 'On 1 July, the curve falls by half, and everyone calls.' },
      { text: 'Create "Active customers (90 days)", announce it, show both for three months, then remove the old one', why: 'Nobody is surprised, and old reports stay readable.' }
    ],
      answer: 3,
      explain: 'A new definition is a new metric.'
    }
  ],
  quiz: [
    { q: 'Why do departments have different numbers for the same thing?', options: ['Someone is lying', 'Everyone calculates from the raw data with a definition of their own', 'Computers round differently', 'The period is always the same'], answer: 1, explain: 'That is why the definition belongs in a shared model.' },
    { q: 'What does "certified" mean in Power BI?', options: ['The report looks good', 'The author likes it', 'Named people have checked it, and it applies to the company', 'It has passed an exam'], answer: 2, explain: 'Promoted can be given by everyone who may edit it, certified can\'t.' },
    { q: 'You want to change the definition of a metric. How?', options: ['Silently, overnight', 'New name, announce, both side by side for a while', 'Delete all old reports', 'Never'], answer: 1, explain: 'Otherwise everyone believes that business has changed.' }
  ],
  project:
  {
    id: 'one-version-p',
    title: 'Peace between the numbers',
    instructions: `<p>At Fern & Field, there are three numbers for "customers in June": Ida counts newsletter readers (1,950), Omar everyone who bought something in June and is known (443), Tess invoices (650).</p>
<p>Write a page with which the discussion ends.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does each of them really count?', placeholder: '...', rows: 4 }, { label: 'A name of its own for each', placeholder: '...', rows: 4 }, { label: 'Which one is "customers" from now on, and why?', placeholder: '...', rows: 4 }, { label: 'Where does it stand, and who owns it?', placeholder: '...', rows: 4 }],
    checklist: ['Nobody is made to look stupid', 'Each of the three gets a fitting name', 'The purchases without a name are mentioned', 'There is an owner and a place'],
    model: `<p><b>What is counted:</b> Ida: people who get the newsletter, whether they buy or not. Omar: different known people with at least one purchase in June. Tess: orders, so one person can be in it several times.</p>
<p><b>Names:</b> Newsletter readers. Buying customers. Orders.</p>
<p><b>"Customers" from now on:</b> buying customers in the period, 443 in June. Because it is about people, and about purchases. In small print: purchases in the shop without a customer card can't be counted here.</p>
<p><b>Place and owner:</b> metric dictionary, page 1. Owner: Ida. In the shared model, the measure is called <code>Buying customers</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
