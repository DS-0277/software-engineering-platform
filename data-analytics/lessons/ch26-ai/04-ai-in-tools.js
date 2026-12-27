window.LESSONS.push({
  id: 'ai-in-tools',
  title: 'AI inside the tools',
  summary: 'Assistants in Excel, Power BI and Tableau, and preparing a model for them.',
  sections: [
    {
      heading: 'What is built in',
      html: `
<p>As of December 2026. This changes faster than anything else in this course, so read the current page of the maker before you plan with it.</p>
<div class="tbl"><table><tr><th>Tool</th><th>What it does</th><th>What you need</th></tr><tr><td><b>Excel</b>: Copilot</td><td>builds formulas, PivotTables and charts in the open workbook, by request in a side pane</td><td>a paid Microsoft 365 Copilot plan, depending on the licence</td></tr><tr><td><b>Power BI</b>: Copilot</td><td>builds report pages, writes DAX, summarises a page, answers questions about the model</td><td>a paid Fabric capacity from F2. A Pro licence alone isn't enough</td></tr><tr><td><b>Tableau</b>: Tableau Agent, Pulse</td><td>suggests charts and calculations, sends short summaries of metrics</td><td>the larger editions, such as Tableau Cloud+</td></tr></table></div>
<p>How quickly things change: in 2025, Excel got a function <code>=COPILOT()</code>, which put AI answers straight into cells. In September 2026, Microsoft took it away again. Whoever had built reports on it has seen <code>#NAME?</code> since then.</p>
`
    },
    {
      heading: 'It answers from your model',
      html: `
<p>An assistant in Power BI doesn't look into your head, but at the <b>names</b> in the model. If it finds <code>Total sales</code>, <code>Net sales</code>, <code>sales_v2</code> and <code>Sales NEW</code>, it picks one. You won't be told which.</p>
<p>So a model that is good for people is good for AI as well:</p>
<ol><li><b>Names as people say them</b>: <code>Average order</code>, not <code>m_aov_2</code></li><li><b>A description</b> for each measure: what it counts, and what it leaves out</li><li><b>Hide</b> what nobody should use: keys, helper columns, old versions</li><li><b>One</b> measure for each thing</li><li><b>Verified answers</b>: for frequent questions, you decide yourself which chart appears</li></ol>
`
    },
    {
      heading: 'What you check',
      html: `
<p>For answers inside the tools, the same applies as for all others. In addition:</p>
<ul><li><b>Which measure and which filters</b> were used? Good assistants show it. Click on it.</li><li>A summary of a page can name the unimportant and leave out the important. It doesn't know what was agreed on Monday.</li><li>The assistant sees <b>as much as the person</b> who asks. So the roles from Lesson 25.2 have to be right <b>before</b> you switch it on.</li></ul>
`,
      tip: 'Ask the ten most frequent questions of your readers yourself, once a month, and compare with the right answers. That\'s a test like any other.'
    }
  ],
  exercises: [
    {
      id: 'ai-in-tools-1',
      title: 'Good for people and for AI',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Harms'],
      items: [
      { text: 'Orders instead of cnt_ord_x', bucket: 'Helps', why: 'People and machines read names.' },
      { text: 'A hint "without cancelled orders" in the description', bucket: 'Helps', why: 'Otherwise, it\'s guessed.' },
      { text: 'Three measures for sales, "just in case"', bucket: 'Harms', why: 'Which one is meant?' },
      { text: 'Hiding helper columns', bucket: 'Helps', why: 'What can\'t be seen can\'t be picked by mistake.' },
      { text: 'A table called Table1 (2)', bucket: 'Harms', why: 'Nobody knows what is in it.' },
      { text: 'A synonym list: "revenue" means Total sales', bucket: 'Helps', why: 'People use different words.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do good names matter more with AI?', options: ['They look better', 'The assistant chooses measures by their names and descriptions', 'Short names are faster', 'It is a rule of Microsoft'], answer: 1, explain: 'What is unclear to people is unclear to the machine.' },
    { q: 'The assistant in a report answers with a number. What do you check first?', options: ['The spelling', 'Which measure and which filters it used', 'Whether it is polite', 'The time'], answer: 1, explain: 'Then compare with a known number.' },
    { q: 'Which data can an assistant in the report bring to light?', options: ['Only averages', 'Everything that the person asking is allowed to see', 'Nothing private in any case', 'Only what is on the first page'], answer: 1, explain: 'So the roles must be right first.' }
  ],
  project:
  {
    id: 'ai-in-tools-p',
    title: 'Ready to be asked?',
    instructions: `<p>Rosa would like to ask the model questions in plain language: "How is it going at Milo's?" Prepare it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which five questions will come most often?', placeholder: '...', rows: 4 }, { label: 'Which words does Rosa use, and which measures do they mean?', placeholder: '...', rows: 4 }, { label: 'Which question must the assistant not answer, and how do you make sure of that?', placeholder: '...', rows: 4 }, { label: 'How do you test it?', placeholder: '...', rows: 4 }],
    checklist: ['The words are Rosa\'s own, not those of the model', '"At Milo\'s" was translated into Station Road', 'A forbidden question was thought of (wages, single customers)', 'There are right answers to compare with'],
    model: `<p><b>Questions:</b> How were sales last week? Is Milo above the target? What's selling best? How much is Online doing? How many plants came back?</p>
<p><b>Words:</b> "sales", "takings", "turnover" = <code>Total sales</code>. "At Milo's" = Station Road. "Came back" = <code>Return rate</code>.</p>
<p><b>Not allowed:</b> "What does Ben earn?" Wages aren't in the model. "What did Jana Jones buy?" Names of customers are hidden and removed for everyone except Ida.</p>
<p><b>Test:</b> I write down the right answers to the five questions for June (17,814; 2,962 of 3,100; ...), ask them on the first of each month, and compare.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
