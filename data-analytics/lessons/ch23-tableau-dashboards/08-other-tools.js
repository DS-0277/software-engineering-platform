window.LESSONS.push({
  id: 'other-tools',
  title: 'Looker, Metabase, Superset and Sheets',
  summary: 'What each is good at, and the same report in each style.',
  sections: [
    {
      heading: 'Four more names from job ads',
      html: `
<p>You don't have to know every tool. But you should know what each one is <b>good at</b>, and what is meant if a job ad names it.</p>
`
    },
    {
      heading: 'Looker isn\'t Data Studio',
      html: `
<p>Two products by Google that are always mixed up:</p>
<ul><li><b>Looker</b>: a paid platform for companies. All definitions stand as code in <b>LookML</b>: "revenue is calculated like this". People then click together their questions, and everyone gets the same number.</li><li><b>Data Studio</b>: a free tool for simple reports in the browser. It was called <b>Looker Studio</b> from 2022 to April 2026, and then got its old name back.</li></ul>
`,
      examples: [
        { caption: 'LookML: the definition of a number as code', noRun: true, lang: 'text', code: `view: sales {
  dimension: shop { type: string  sql: \${TABLE}.shop ;; }
  measure: total_sales { type: sum  sql: \${TABLE}.sales ;;  value_format_name: usd }
}` }
      ]
    },
    {
      heading: 'Metabase and Superset',
      html: `
<p>Both are <b>open source</b>: anybody may install them for free on a server of their own. You pay with your time instead.</p>
<ul><li><b>Metabase</b>: friendly. People without SQL click a question together: "Sales, summed up, by month". It runs within an hour.</li><li><b>Apache Superset</b>: made for people who like SQL. Many kinds of charts, very large amounts of data, but more work to run.</li></ul>
`
    },
    {
      heading: 'Google Sheets',
      html: `
<p>Don't laugh: for a team of five and a table with 2,000 rows, a shared sheet with a pivot table and two charts is often the <b>best</b> solution. Everybody knows it, and it costs nothing.</p>
`,
      tip: 'If you know SQL, the idea of a data model and good charts, you learn each of these tools in a week. Write this in your application, and then prove it with a small example.'
    }
  ],
  exercises: [
    {
      id: 'other-tools-1',
      title: 'Which tool fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Looker', 'Metabase', 'Superset', 'Google Sheets'],
      items: [
      { text: '400 employees, and "revenue" must mean the same everywhere', bucket: 'Looker', why: 'Definitions as code.' },
      { text: 'A start-up with a PostgreSQL database and no budget', bucket: 'Metabase', why: 'Installed quickly, easy to use.' },
      { text: 'A data team that loves SQL, with billions of rows', bucket: 'Superset', why: 'Made for this.' },
      { text: 'A club with 80 members and one treasurer', bucket: 'Google Sheets', why: 'Everything else would be too much.' },
      { text: 'Colleagues without SQL should ask simple questions themselves', bucket: 'Metabase', why: 'Its strength.' },
      { text: 'A list that five people edit every day', bucket: 'Google Sheets', why: 'Not a BI tool, but exactly right.' }
    ]
    },
    {
      id: 'other-tools-2',
      title: 'The same number in five tools',
      instructions: `<p>In a company, "active customers" is 1,204 in Looker, 1,310 in a Metabase question and 980 in a sheet. What is the cause?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One of the tools calculates wrongly', why: 'All of them add correctly.' },
      { text: 'Three people wrote down three definitions', why: '30 days or 90? With or without cancellations? A shared definition solves this, whatever the tool.' },
      { text: 'The time zone', why: 'Rarely explains hundreds.' },
      { text: 'Different fonts', why: 'No.' }
    ],
      answer: 1,
      explain: 'Tools don\'t make a common definition. People do.'
    }
  ],
  quiz: [
    { q: 'What is LookML?', options: ['A Google font', 'The language in which Looker keeps its definitions', 'An export format', 'A chart'], answer: 1, explain: 'Measures and dimensions as code.' },
    { q: 'What does open source mean for Metabase?', options: ['It has no functions', 'You may run it on your own server for free', 'The data is public', 'It only works with Linux'], answer: 1, explain: 'You pay with time for looking after it.' },
    { q: 'What is Looker Studio called today?', options: ['Looker', 'Data Studio', 'Sheets', 'BigQuery'], answer: 1, explain: 'Google gave it its old name back in April 2026.' }
  ],
  project:
  {
    id: 'other-tools-p',
    title: 'Read job ads',
    instructions: `<p>Look for three current job ads for data analysts near you. Write down which tools they name.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Ad 1: tools, "must" and "nice to have"', placeholder: '...', rows: 4 }, { label: 'Ad 2', placeholder: '...', rows: 4 }, { label: 'Ad 3', placeholder: '...', rows: 4 }, { label: 'What does this mean for my next four weeks?', placeholder: '...', rows: 4 }],
    checklist: ['The ads are real and recent', 'Must and nice-to-have are separate', 'The conclusion names one thing to learn and one to leave out'],
    model: `<p><b>Ad 1</b>, logistics: SQL, Excel (must), Power BI (nice). <b>Ad 2</b>, online shop: SQL, Looker, "experience with dbt" (nice). <b>Ad 3</b>, city hospital: Excel, Tableau (must), statistics.</p>
<p><b>Conclusion:</b> SQL and Excel are in all three. For each reporting tool, there is one. So I practise SQL every day, make one report in Power BI and one in Tableau for my portfolio, and read an hour about Looker, so that I can talk about it. I leave out Superset, nobody near me asks for it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
