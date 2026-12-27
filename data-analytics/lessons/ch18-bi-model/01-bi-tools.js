window.LESSONS.push({
  id: 'bi-tools',
  title: 'What a BI tool does',
  summary: 'From tables to a model, a report and a shared page.',
  sections: [
    {
      heading: 'From file to conversation',
      html: `
<p>Until now, each question was a new table, a new query, a new chart. A <b>BI tool</b> (business intelligence) turns this around: you describe the data <b>once</b>, and then many people ask it questions by clicking.</p>
<p>The way is the same in every tool:</p>
<ol><li><b>Connect and clean</b>: files, databases, web services. In Power BI this is Power Query, which you know from Chapter 7.</li><li><b>Model</b>: which tables belong together, and how? This is this chapter.</li><li><b>Calculate</b>: the definitions of the metrics, once for all. In Power BI in the language DAX, Chapter 19.</li><li><b>Report</b>: pages with charts that react to each other. Chapter 20.</li><li><b>Share</b>: others open it in the browser, and the data is refreshed by itself.</li></ol>
`
    },
    {
      heading: 'Why not simply a spreadsheet?',
      html: `
<div class="tbl"><table><tr><th></th><th>Spreadsheet</th><th>BI tool</th></tr><tr><td>Rows</td><td>thousands, up to about a million</td><td>many millions</td></tr><tr><td>Definition of "sales"</td><td>in every file again</td><td>once, in the model</td></tr><tr><td>New data</td><td>copy and paste</td><td>refresh, by schedule</td></tr><tr><td>20 readers, 20 filters</td><td>20 copies</td><td>one report</td></tr><tr><td>Trying something quickly</td><td>excellent</td><td>too heavy</td></tr></table></div>
<p>So you will keep both. The spreadsheet for thinking, the BI tool for what is asked every week.</p>
`
    },
    {
      heading: 'The desk in this course',
      html: `
<p>The BI desk on the next pages works like <b>Power BI</b>: with a report view, a model view, a list of fields, and real DAX. It runs in your browser and always contains the data of Fern & Field.</p>
<ul><li><b>Report</b>: click a type of chart, then tick fields.</li><li><b>Model</b>: tables as cards, relationships as lines.</li><li><b>New measure</b>: a formula in DAX.</li></ul>
<div class="home-box"><b>If you want to try the real one</b><p><b>Power BI Desktop</b> is free, but only for Windows. On a Mac you can build reports in the browser at app.powerbi.com with a work or school account, or run Windows in a virtual machine. You don't need any of this for the course.</p></div>
`,
      tip: 'The most expensive mistake in BI is beginning with the charts. Half an hour for the model saves days of strange totals.'
    }
  ],
  exercises: [
    {
      id: 'bi-tools-1',
      title: 'Your first page',
      instructions: `<p>The model is ready, and so is the measure <code>Total sales</code>. Build a page:</p>
<ol><li>A <b>card</b> with <code>Total sales</code>.</li><li><b>Columns</b> with <code>Shops[shop]</code> on the axis and <code>Total sales</code> as the value.</li><li>A <b>slicer</b> with <code>Date[Year]</code>.</li><li>Select <b>2026</b> in the slicer and watch the other two.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      goals: [
      { t: 'A card with the total sales', f: function (s, h) { return (h.visual((v, on) => v.type === 'card' && on(v, 'Total sales'))); } },
      { t: 'Columns by shop', f: function (s, h) { return (h.visual((v, on) => v.type === 'column' && on(v, 'Shops[shop]') && on(v, 'Total sales'))); } },
      { t: 'A slicer with the years', f: function (s, h) { return (h.visual((v, on) => v.type === 'slicer' && on(v, 'Date[Year]'))); } },
      { t: '2026 is selected', f: function (s, h) { return (h.visuals().some((v) => Object.values(h.picked(v.id) || {}).some((p) => p.length === 1 && p[0] === 2026))); } }
    ],
      ask: [
      { q: 'You wrote one measure. How many different numbers does it show now?', options: [['As many as there are rows', 'The rows are added up.'], ['One', 'The card shows one, the columns show four more.'], ['Five, and with every click others', 'The definition stays, the filters change. This is the whole idea of a BI tool.']], answer: 2 }
    ],
      hint: 'Click "Card" first, then tick <code>Total sales</code> in the list of fields. Click on an empty place on the page before you add the next chart.',
      solution: `visual { id: 'a', type: 'card', values: ['Total sales'] }
visual { id: 'b', type: 'column', rows: ['Shops[shop]'], values: ['Total sales'] }
visual { id: 'c', type: 'slicer', rows: ['Date[Year]'] }
pick c 2026`
    },
    {
      id: 'bi-tools-2',
      title: 'Which station does it belong to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Connect and clean', 'Model', 'Calculate', 'Report', 'Share'],
      items: [
      { text: 'Turn "Saltmarch" into "Saltmarsh"', bucket: 'Connect and clean', why: 'Repair data as early as possible.' },
      { text: 'Say that shop_id in Sales and in Shops mean the same', bucket: 'Model', why: 'A relationship.' },
      { text: 'Define what "active subscriber" means', bucket: 'Calculate', why: 'A measure, once for all.' },
      { text: 'Decide that Milo sees his shop first', bucket: 'Report', why: 'Layout and filters.' },
      { text: 'Refresh every morning at 6', bucket: 'Share', why: 'A job for the service.' },
      { text: 'Remove 12 empty columns', bucket: 'Connect and clean', why: 'Before they make the model large.' },
      { text: 'Give Ida access, but not to the wages', bucket: 'Share', why: 'Permissions.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the greatest advantage of a BI tool over many spreadsheets?', options: ['More colours', 'A metric is defined once and gives the right number under every filter', 'It can calculate faster than you', 'It needs no data'], answer: 1, explain: 'Twenty files have twenty definitions.' },
    { q: 'Where should a misspelled town be repaired?', options: ['In the chart', 'As early as possible: at the source or in the cleaning step', 'In every measure', 'In the title'], answer: 1, explain: 'Whatever is repaired early is right everywhere.' },
    { q: 'Which task stays in the spreadsheet?', options: ['A one-time calculation with many assumptions to play with', 'The weekly report for ten people', 'The daily stock on the phone', 'A table with 30 million rows'], answer: 0, explain: 'BI is for questions that come back.' }
  ],
  project:
  {
    id: 'bi-tools-p',
    title: 'BI tool or spreadsheet?',
    instructions: `<p>Four requests at Fern & Field. Decide for each one: spreadsheet, BI report, or a single number by mail.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Rosa wants to see every Monday how the shops did last week', placeholder: '...', rows: 4 }, { label: 'Tess wants to calculate once whether a second van pays off', placeholder: '...', rows: 4 }, { label: 'Omar needs the stock of 37 products every morning, also on his phone', placeholder: '...', rows: 4 }, { label: 'Ida asks how many people clicked in yesterday\'s newsletter', placeholder: '...', rows: 4 }],
    checklist: ['Each decision has a reason (how often, how many readers, how fixed is the question)', 'The one-off calculation doesn\'t become a report', 'For the regular ones, it is said who looks at them and when'],
    model: `<p><b>Rosa: BI report.</b> The same question every week, always with new data.</p>
<p><b>Tess: spreadsheet.</b> One calculation with many assumptions that she wants to change herself. After the decision nobody needs it any more.</p>
<p><b>Omar: BI report with a phone view.</b> Every day, 37 products, on the way. The page may show only what has to be ordered.</p>
<p><b>Ida: one number by mail.</b> Perhaps also: how to look it up in the newsletter tool. If she asks every week, it goes onto a page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
