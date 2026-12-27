window.LESSONS.push({
  id: 'notes-for-later',
  title: 'Notes your future self can use',
  summary: 'Folders, names, decisions, handover.',
  sections: [
    {
      heading: 'The stranger is you',
      html: `
<p>In six months, you'll open your own file and ask: "Who wrote this, and why is there a 1.07 in it?" You won't remember anything. Write as if a stranger had to go on working tomorrow. That stranger is you.</p>
`
    },
    {
      heading: 'Order that lasts',
      html: `
<ul><li><b>Raw data stays untouched.</b> Whoever cleans in the original can never go back.</li><li><b>Dates at the front</b>, year first: <code>2026-07-01_half-year.xlsx</code>. Then the computer sorts them by itself.</li><li><b>No "final".</b> After final comes final2.</li><li>Names that say what is in it: <code>returns_by_product.sql</code>, not <code>query7.sql</code>.</li></ul>
`,
      examples: [
        { caption: 'One project, one folder', noRun: true, lang: 'text', code: `2026-07_station-road/
  README.md            question, answer, date, how to run it again
  1_data/              the raw files, never changed
  2_work/              queries, workbooks, attempts
  3_result/            what was sent, as a PDF or with its date
  decisions.md         what was decided, when, by whom` }
      ]
    },
    {
      heading: 'The three most valuable lines',
      html: `
<p>A README doesn't have to be long. These lines are enough, and they'll save you hours:</p>
`,
      examples: [
        { caption: 'README.md', noRun: true, lang: 'text', code: `Question    Should Station Road be closed? (Rosa, 1 July 2026)
Answer      No. The drop came from the roadworks (2 March to 22 May).
            June is back at last year's level.
Data        orders and order_lines, as of 1 July 2026, only complete orders
Run again   2_work/sales_by_shop.sql, then open 2_work/station_road.xlsx
Careful     Mondays are always 0, the shop is closed then.
Open        Do the customers come back for good? Look again in October.` }
      ]
    },
    {
      heading: 'Decisions, with a reason',
      html: `
<p>In queries, there are many small decisions: "returns left out", "Oakford and Oakfort combined", "limit at 90 days". Write the <b>reason</b> down, not only the what:</p>
<p><code>-- filter by date</code> is no help. One can see that.</p>
`,
      examples: [
        { caption: 'A comment that helps', noRun: true, lang: 'sql', code: `-- 90 days: agreed with Ida on 12 June, because subscribers order
-- every four weeks, and after three missed boxes hardly anyone returns
WHERE last_order < '2026-04-01'` }
      ]
    },
    {
      heading: 'Handing over',
      html: `
<p>If somebody takes over from you (holiday, new job), then not with "it's all in the folder". One hour together: what runs by itself, what has to be done by hand and when, what breaks often, whom one asks. And then <b>the other person</b> does it once, while you watch in silence.</p>
`,
      tip: 'Take the last five minutes of each working day for notes: what did I decide today, what\'s next? It\'s the best investment of the day.'
    }
  ],
  exercises: [
    {
      id: 'notes-for-later-1',
      title: 'The magic number',
      instructions: `<p>In a query from last year, you find <code>* 1.07</code>. No comment. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Turn it into 1.08', why: 'Why?' },
      { text: 'Leave it, it\'ll be right', why: 'Perhaps it was the shipping costs of last year.' },
      { text: 'Delete it', why: 'Perhaps it\'s a tax that has to be in it.' },
      { text: 'Look for the reason: old versions, the sender, a comparison with a known number. Then write it beside it', why: 'And if nobody knows, that\'s an answer, too: then the number has no basis.' }
    ],
      answer: 3,
      explain: 'A number without a reason is a loan that somebody will have to pay back.'
    },
    {
      id: 'notes-for-later-2',
      title: 'The handover',
      instructions: `<p>You are going on holiday for three weeks. Kim takes over.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write a list: what runs by itself, what is done by hand, and when', 'Go through the list together with Kim', 'Kim does the Monday page alone, while you watch', 'Write down what was still unclear', 'Tell everyone whom to turn to from Monday', 'Switch off the telephone']
    }
  ],
  quiz: [
    { q: 'What do you do with raw data?', options: ['Clean it directly in the original', 'Leave it untouched, and work on a copy', 'Delete it after a week', 'Print it'], answer: 1, explain: 'Then you can always go back to the beginning.' },
    { q: 'Which comment helps?', options: ['<code>-- filter</code>', '<code>-- important!!!</code>', '<code>-- without shop 4: Online has no floor space</code>', '<code>-- by J.</code>'], answer: 2, explain: 'The reason isn\'t visible in the code.' },
    { q: 'What is the best part of a handover?', options: ['The long document', 'The other person does it once while you watch', 'The farewell cake', 'The password list'], answer: 1, explain: 'What is missing only shows when somebody does it.' }
  ],
  project:
  {
    id: 'notes-for-later-p',
    title: 'The README for your best project',
    instructions: `<p>Take a project from this course and write the README with which a stranger could repeat it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Question and answer', placeholder: '...', rows: 4 }, { label: 'Data: source, date, filters', placeholder: '...', rows: 4 }, { label: 'How does one run it again?', placeholder: '...', rows: 4 }, { label: 'Careful!', placeholder: '...', rows: 4 }, { label: 'Open questions', placeholder: '...', rows: 4 }],
    checklist: ['The answer is in it, not only the question', 'Date and definition of the data are named', 'There is at least one trap', 'Somebody else has read it and understood it'],
    model: `<p><b>Question:</b> Do Instagram subscribers leave more often than others? (Ida, June 2026) <b>Answer:</b> Yes. 79% of them have cancelled, against 34% of those who came through friends.</p>
<p><b>Data:</b> <code>subscriptions</code> and <code>customers</code>, as of 30 June 2026. All subscriptions since January 2024, 505 in total. Cancelled means: <code>ended</code> isn't empty.</p>
<p><b>Run again:</b> <code>churn_by_channel.sql</code>, gives five rows. Check: the sum of all subscriptions must be 505.</p>
<p><b>Careful:</b> subscriptions that started in June have hardly had time to cancel. For a fair comparison, look at the months separately (cohorts).</p>
<p><b>Open:</b> why do they leave? Nobody has asked them so far.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
