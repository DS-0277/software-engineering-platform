window.LESSONS.push({
  id: 'written-report',
  title: 'The written report',
  summary: 'One page, three pages, or an email.',
  sections: [
    {
      heading: 'How long?',
      html: `
<div class="tbl"><table><tr><th>Form</th><th>When</th><th>What is in it</th></tr><tr><td><b>Email</b>, 5 to 8 lines</td><td>one question, one answer</td><td>answer, reason, next step</td></tr><tr><td><b>One page</b></td><td>a decision</td><td>suggestion, three reasons, one or two charts, what it costs</td></tr><tr><td><b>Three pages</b></td><td>a decision with several options</td><td>one page as above, then options and doubts, then numbers</td></tr><tr><td><b>Appendix</b></td><td>for looking up</td><td>method, tables, definitions</td></tr></table></div>
<p>Nobody has ever complained that a report was too short. The length doesn't show how hard you worked. It shows how much work you leave to the reader.</p>
`
    },
    {
      heading: 'The one page',
      html: `
<p>This works on paper as well as in a shared document. The small print is short, but never missing: without the period and the definition, the page is worthless in half a year.</p>
`,
      examples: [
        { caption: 'The structure', noRun: true, lang: 'text', code: `TITLE       the suggestion, as a sentence
IN SHORT    two or three sentences: what, why, until when
WHY         three reasons, each with a number
            one chart that shows the strongest reason
WHAT SPEAKS AGAINST IT     one or two honest points
WHAT IT COSTS, WHAT IT BRINGS     as a range
NEXT STEPS  who does what until when
SMALL PRINT period, definition, source, date, your name` }
      ]
    },
    {
      heading: 'Shortening',
      html: `
<p>The first version is always too long. Take away, in this order:</p>
<ol><li><b>What you did</b> ("First I loaded the data..."). Interesting to you, not to them.</li><li><b>What everyone knows</b> ("Fern & Field sells plants").</li><li><b>What changes nothing about the decision</b>, even if it is nice.</li><li><b>Doubled things</b>: in the text, in the chart and in the table.</li><li><b>Filling words</b>: actually, quite, in order to, it should be noted that.</li></ol>
`
    },
    {
      heading: 'Writing so that it is understood',
      html: `
<ul><li>Short sentences. One thought per sentence.</li><li>"We sold 12% more", not "an increase of 12% in sales could be recorded".</li><li>Round: "about 18,000", not "17,814.35". The exact number is in the appendix.</li><li>Always say <b>compared with what</b>: with last year, with the target.</li><li>Not "significant" if you mean "large". Statisticians understand something else by it (Lesson 10.4).</li></ul>
`,
      tip: 'Let the page lie for one night, then read it aloud. Where you stumble, the reader stumbles, too.'
    }
  ],
  exercises: [
    {
      id: 'written-report-1',
      title: 'Which form?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Email', 'One page', 'Three pages', 'Appendix'],
      items: [
      { text: '"How many orders did we have yesterday?"', bucket: 'Email', why: 'One number, one sentence of comparison.' },
      { text: '"Should we open on Mondays at Station Road?"', bucket: 'One page', why: 'A decision with reasons and costs.' },
      { text: '"Which of three places is best for the new shop?"', bucket: 'Three pages', why: 'Options have to be compared.' },
      { text: 'How exactly "active customer" is defined', bucket: 'Appendix', why: 'For looking up.' },
      { text: '"Is the report finished on Friday?"', bucket: 'Email', why: 'Yes or no, and why.' },
      { text: '"Shall we stop the Instagram ads?"', bucket: 'One page', why: 'A suggestion with three reasons.' }
    ]
    },
    {
      id: 'written-report-2',
      title: 'The first line',
      instructions: `<p>Which first line do you choose for the page about Station Road?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Station Road should stay open: the drop in spring came from the roadworks, and in June the shop was back at last year\'s level.', why: 'Suggestion and strongest reason.' },
      { text: 'It is complicated.', why: 'It is. Untangling it is your job.' },
      { text: 'This report examines the development of sales at Station Road.', why: 'One learns what it is about, but not what came out.' },
      { text: 'Data has been collected since 2024.', why: 'Nobody asked.' }
    ],
      answer: 0,
      explain: 'After the first line, the reader must be able to decide whether to read on.'
    }
  ],
  quiz: [
    { q: 'What can go first when shortening?', options: ['The suggestion', 'The description of what you did', 'The comparison', 'The date'], answer: 1, explain: 'The method belongs in the appendix, in a few sentences.' },
    { q: 'What must not be missing in the small print?', options: ['Your CV', 'Period, definition, source and date', 'All formulas', 'A thank you'], answer: 1, explain: 'Without them, nobody can check the number in half a year.' },
    { q: '"Sales were 17,814.35." What would you write to Rosa?', options: ['About 17,800, 12% more than last June', '17,814.350', 'A lot', 'Exactly as it is'], answer: 0, explain: 'Round, and say compared with what.' }
  ],
  project:
  {
    id: 'written-report-p',
    title: 'One page about Online',
    instructions: `<p>Rosa has to decide by November whether to set up a second packing place (rent and shelves: about $900 per month).</p>
<p>What you know: online sales in the first half-year: 12,701 (2024), 20,387 (2025), 32,201 (2026). In the peak month of May, the present table was at its limit, with parcels waiting for up to two days. Margin about 58%. A third of the year's sales fall in March to May.</p>
<p>Write the page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Title (the suggestion)', placeholder: '...', rows: 4 }, { label: 'In short', placeholder: '...', rows: 4 }, { label: 'Three reasons, with numbers', placeholder: '...', rows: 4 }, { label: 'What speaks against it', placeholder: '...', rows: 4 }, { label: 'Next steps', placeholder: '...', rows: 4 }, { label: 'Small print', placeholder: '...', rows: 4 }],
    checklist: ['After the title and "in short", one can decide', 'Each reason has a number with a comparison', 'The costs of $900 are compared with something', 'At least one honest doubt', 'It fits on one page'],
    model: `<p><b>Title:</b> Let's rent a second packing place from February.</p>
<p><b>In short:</b> Online grows by more than 50% per year, and in May we were already at the limit. If we wait, parcels will lie around for days next spring. I need a decision by 15 November.</p>
<p><b>Reasons:</b> (1) Online sales in the first half-year: 32,201, after 20,387 last year (+58%). (2) In May, parcels waited up to two days. (3) At a margin of 58%, $900 per month are covered by about $1,550 of additional sales. In the first half-year, Online grew by almost $2,000 per month.</p>
<p><b>Against it:</b> Growth can slow down. That is why we rent for one year only. And from August to January, the place will be half empty.</p>
<p><b>Next steps:</b> Omar looks for a room by 30 October. Rosa decides by 15 November. We move in on 1 February.</p>
<p><b>Small print:</b> Complete orders, 1 January to 30 June of each year, after discounts. As of 30 June 2026.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
