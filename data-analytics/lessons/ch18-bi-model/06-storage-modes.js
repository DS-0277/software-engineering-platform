window.LESSONS.push({
  id: 'storage-modes',
  title: 'Where the data lives',
  summary: 'Import, DirectQuery and Direct Lake, refresh, model size.',
  sections: [
    {
      heading: 'Three ways',
      html: `
<ul><li><b>Import</b>: the data is copied into the model, tightly packed, into memory. Very fast. As old as the last refresh. The normal case.</li><li><b>DirectQuery</b>: nothing is copied. Each click asks the source with SQL. Always up to date, but only as fast as the database.</li><li><b>Direct Lake</b>: only in Microsoft Fabric. The data lies as files in a lake (OneLake), and the model reads them directly into memory when they are needed. Nearly as fast as import, without copying.</li></ul>
`
    },
    {
      heading: 'Refresh',
      html: `
<p>An imported model has to be refreshed: by hand, by schedule (with Power BI Pro up to 8 times a day, with Premium per user or a capacity up to 48 times), or by a signal at the end of the nightly load.</p>
<ul><li>Data in the cloud: the service gets it itself.</li><li>Data on a computer in the office: needs a <b>gateway</b>, a small program there that is always running.</li><li>For very large tables: <b>incremental refresh</b>. Only the last days are loaded again, the older years stay.</li></ul>
<p>Write on every page: <b>"As of 30 June 2026, 06:00"</b>.</p>
`
    },
    {
      heading: 'Keeping it small',
      html: `
<p>The model packs each <b>column</b> separately. A column with few different values shrinks to almost nothing, one with many different values stays large.</p>
<ol><li>Leave out columns that nobody uses. This brings the most.</li><li>Split date and time: 1,096 days and 1,440 minutes instead of a million different moments.</li><li>Round where it doesn't matter.</li><li>No receipt numbers "just in case".</li><li>Leave out years that nobody looks at.</li></ol>
`,
      tip: 'Choose Import until you have a reason not to. "The boss wants it live" usually means "I want to trust it". Ask: which decision would be different if the number were an hour younger?'
    }
  ],
  exercises: [
    {
      id: 'storage-modes-1',
      title: 'The warehouse',
      instructions: `<p>Omar wants to see the stock in the report, and to order by it every morning at 8. The stock changes all day long.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Direct Lake', why: 'For a company with four shops and no Fabric, that is using a sledgehammer.' },
      { text: 'A new file each day by mail', why: 'This is what the report should replace.' },
      { text: 'DirectQuery, so that it is live', why: 'Technically possible, but every reader puts load on the till system.' },
      { text: 'Import, refreshed at 7:30', why: 'The decision is made once a day, at 8. The number only has to be right then.' }
    ],
      answer: 3,
      explain: 'The age of the data follows from the rhythm of the decision.'
    },
    {
      id: 'storage-modes-2',
      title: 'Import or DirectQuery?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Import', 'DirectQuery'],
      items: [
      { text: 'Weekly report on 31,210 sales lines', bucket: 'Import', why: 'Small, once a week.' },
      { text: '4 billion sensor values, one needs only the last hour', bucket: 'DirectQuery', why: 'Too large to copy, and it has to be fresh.' },
      { text: 'Report for the bank, once per quarter', bucket: 'Import', why: 'Age plays no role.' },
      { text: 'The control room of a power station, on a fast database', bucket: 'DirectQuery', why: 'Minutes count.' },
      { text: 'A model with many complicated measures', bucket: 'Import', why: 'They need the speed of memory.' },
      { text: 'By law, the data must not leave the database', bucket: 'DirectQuery', why: 'Then nothing may be copied.' }
    ]
    },
    {
      id: 'storage-modes-3',
      title: 'What takes up the space?',
      instructions: `<p>A model has 2 million rows and is too large. Which column do you remove or change first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'returned with 0 or 1', why: 'The same.' },
      { text: 'created_at with date, time and milliseconds', why: 'Nearly every value is different, nothing can be packed. Split it into date and minute, or leave the time out.' },
      { text: 'quantity with values from 1 to 12', why: 'Twelve different values are little.' },
      { text: 'shop_id with 4 different values', why: 'Shrinks to almost nothing.' }
    ],
      answer: 1,
      explain: 'It isn\'t the rows that make a model large, but the number of <b>different</b> values per column.'
    }
  ],
  quiz: [
    { q: 'Which mode copies the data into the model?', options: ['Import', 'DirectQuery', 'Direct Lake', 'None'], answer: 0, explain: 'That is why it has to be refreshed.' },
    { q: 'Which column makes a model large?', options: ['One with 4 different values', 'One with nearly as many different values as rows', 'A hidden column', 'A short column'], answer: 1, explain: 'Packing needs repetition.' },
    { q: 'What does a gateway do?', options: ['It opens the report', 'It gives the cloud service access to data on a computer in the office', 'It compresses the data', 'It checks the measures'], answer: 1, explain: 'It has to be running when the refresh begins.' }
  ],
  project:
  {
    id: 'storage-modes-p',
    title: 'A plan for the refresh',
    instructions: `<p>Fern & Field: the till system exports at 23:00, the web shop delivers all the time, the target table is a spreadsheet of Tess. Write the plan.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Storage mode, and why', placeholder: '...', rows: 4 }, { label: 'When is it refreshed, and by what?', placeholder: '...', rows: 4 }, { label: 'What happens if one source is missing?', placeholder: '...', rows: 4 }, { label: 'What does the reader see?', placeholder: '...', rows: 4 }],
    checklist: ['The mode fits the size and the rhythm of the decisions', 'The refresh begins after the export has finished', 'A failure is reported to a named person', 'The page shows the date of the data'],
    model: `<p><b>Import.</b> 31,210 rows are tiny, and decisions are made once a day.</p>
<p><b>Refresh</b> at 5:00, long after the export at 23:00. A second one at 13:00 only for Online would be possible, but nobody has asked for it yet.</p>
<p><b>If a source is missing</b>, yesterday's data stays, and the refresh reports the failure to me by mail. I also check the number of rows per shop: 0 rows on an open day is a failure, even if the refresh says "successful".</p>
<p><b>The reader</b> sees at the top right: "As of 29 June 2026, closing time". If the data is older than 36 hours, the line turns red.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
