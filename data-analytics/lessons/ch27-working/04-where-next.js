window.LESSONS.push({
  id: 'where-next',
  title: 'Where to go next',
  summary: 'When a spreadsheet, SQL or BI is not enough, and what Python adds.',
  sections: [
    {
      heading: 'What you can do now',
      html: `
<p>You can turn a vague wish into a question, get data and clean it, query databases, calculate, compare fairly, build models and dashboards in two styles, and say what follows from it. With that, you can do the daily work of most analysts.</p>
<p>Still, at some point you'll stand in front of a door behind which other tools are waiting.</p>
`
    },
    {
      heading: 'Signs that a tool is at its limit',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>Limit</th><th>Then</th></tr><tr><td><b>Spreadsheet</b></td><td>takes minutes to open, ten people edit, everything by hand each week</td><td>Power Query, a database, BI</td></tr><tr><td><b>BI tool</b></td><td>texts to read, many files to fetch from the web, unusual statistics</td><td>Python</td></tr><tr><td><b>SQL</b></td><td>ten steps that build on each other, loops, forecasts</td><td>Python, or tools such as dbt</td></tr><tr><td><b>Your own computer</b></td><td>billions of rows, data every second</td><td>a data warehouse, a data engineer</td></tr></table></div>
<p>A tool isn't "better" because it is harder. <b>The simplest one that solves the task</b> is the right one. Many companies are run with a good spreadsheet.</p>
`
    },
    {
      heading: 'What Python adds',
      html: `
<p>Python is a programming language. For analysts, it brings above all:</p>
<ul><li><b>Repeating</b>: 300 files, 40 reports, every night, without clicking</li><li><b>Fetching</b>: data from websites and services</li><li><b>Statistics and forecasts</b> that go further than a trend line</li><li><b>Texts</b>: 5,000 answers sorted by topic</li></ul>
<p>The way of thinking stays the same: grain, joins, groups, checks. A <code>GROUP BY</code> is called <code>groupby</code> there. Whoever can do SQL learns it quickly.</p>
`
    },
    {
      heading: 'Three directions',
      html: `
<ul><li><b>Data analyst with a field</b>: you become the person who knows marketing, hospitals or logistics <b>and</b> numbers. Knowing a field is rarer than knowing a tool.</li><li><b>Data science</b>: probability, experiments, models that predict. A course of its own is planned for it, on the same shelf.</li><li><b>Data engineering</b>: building the pipelines from which everyone draws. There is a course for it in this library, too.</li></ul>
<p>Often it isn't a decision for life. Most people slide into it, by way of the questions they enjoy.</p>
`,
      tip: 'Don\'t learn the next tool "to have it". Wait for a task that needs it, and then learn it with this task. It sticks ten times better.'
    }
  ],
  exercises: [
    {
      id: 'where-next-1',
      title: 'Which tool?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Spreadsheet', 'SQL', 'BI tool', 'Python'],
      items: [
      { text: 'Compare three offers for a van', bucket: 'Spreadsheet', why: 'Once, small, quick.' },
      { text: 'Sales per customer from 40 million rows', bucket: 'SQL', why: 'The database does it where the data lies.' },
      { text: 'A page that 20 people open every Monday', bucket: 'BI tool', why: 'Shared and refreshed.' },
      { text: 'Read 800 PDF invoices and turn them into a table', bucket: 'Python', why: 'Nobody wants to do that by hand.' },
      { text: 'Everyone filters for their own shop', bucket: 'BI tool', why: 'That is what it was made for.' },
      { text: 'Sort 5,000 free-text answers by topic, every month', bucket: 'Python', why: 'Text and repetition.' }
    ]
    },
    {
      id: 'where-next-2',
      title: 'The new tool',
      instructions: `<p>A colleague says: "Real analysts only work with Python. Spreadsheets are for beginners." What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'True, I\'ll delete Excel', why: 'And in what will you open Tess\'s file?' },
      { text: 'Nonsense, Python isn\'t needed', why: 'For some tasks, it\'s by far the best.' },
      { text: 'It depends on the task: who has to read it, how often does it run, how large is it?', why: 'You were taught this in Chapter 1, and it still holds.' },
      { text: 'I\'ll learn all tools first, and then begin', why: 'Then you will never begin.' }
    ],
      answer: 2,
      explain: 'Questions first, tools second.'
    }
  ],
  quiz: [
    { q: 'When do you change to another tool?', options: ['When a new one comes out', 'When the present one costs you more time than changing, for a real task', 'Every six months', 'Never'], answer: 1, explain: 'The simplest tool that solves the task is the right one.' },
    { q: 'What does Python add for an analyst, above all?', options: ['Nicer colours', 'Repeating, fetching from the web, texts and further statistics', 'Correct definitions', 'Nothing'], answer: 1, explain: 'The way of thinking stays the same.' },
    { q: 'What does the Data Science course that is planned for this shelf deal with?', options: ['Spreadsheets again', 'Data science: probability, experiments and predictions', 'Databases for administrators', 'Design'], answer: 1, explain: 'This course is its foundation.' }
  ],
  project:
  {
    id: 'where-next-p',
    title: 'Your next three months',
    instructions: `<p>Make a plan that you'll keep to. Small and with dates.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do I already do well? (with an example)', placeholder: '...', rows: 4 }, { label: 'What do I avoid?', placeholder: '...', rows: 4 }, { label: 'One project, one topic to learn, one person to talk to', placeholder: '...', rows: 4 }, { label: 'First step, this week', placeholder: '...', rows: 4 }, { label: 'How will I notice in three months that it worked?', placeholder: '...', rows: 4 }],
    checklist: ['The first step takes less than an hour', 'There is only one topic, not five', 'The proof is something that can be shown', 'The dates are in the calendar'],
    model: `<p><b>Good at:</b> SQL. I found the doubled join in the stock query by myself.</p>
<p><b>I avoid:</b> presenting. I'd rather send a file.</p>
<p><b>Project:</b> delays of bus line 7. <b>Topic:</b> presenting. <b>Person:</b> Lena, who has worked as an analyst for two years.</p>
<p><b>This week:</b> download the data and look at ten rows. 40 minutes.</p>
<p><b>Proof:</b> the project is online, and I've presented it once to five people for ten minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
