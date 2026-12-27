window.LESSONS.push({
  id: 'fair-comparisons',
  title: 'Fair comparisons',
  summary: 'Working days, moving holidays, leap years, weather.',
  sections: [
    {
      heading: 'Not every month is alike',
      html: `
<p>"March: +4% on last year." Harbour Street, $6,512 against $6,258. Fine. But in March 2025 there were <b>five</b> Saturdays, in March 2026 only four. Saturday is by far the best day. So this March had a harder start, and the real growth was larger.</p>
<p>What moves between two years:</p>
<ul><li><b>Weekdays</b>: every month begins on another day</li><li><b>Number of days</b>: February with 29 days (2024) has 3.6% more time</li><li><b>Moving holidays</b>: Easter was on 20 April 2025 and on 5 April 2026. For a garden shop, this shifts a good week.</li><li><b>Weather</b>: a warm March brings April's business forward</li><li><b>Special events</b>: a sale, roadworks, a strike</li></ul>
`
    },
    {
      heading: 'Which comparison when?',
      html: `
<div class="tbl"><table><tr><th>Compare with</th><th>Good for</th><th>Danger</th></tr><tr><td>last month</td><td>things without a season</td><td>the season</td></tr><tr><td>same month last year</td><td>nearly everything in trade</td><td>one odd year</td></tr><tr><td>last 12 months against the 12 before</td><td>the direction</td><td>slow to notice changes</td></tr><tr><td>same weekday last week</td><td>daily numbers</td><td>holidays</td></tr><tr><td>plan</td><td>meetings</td><td>the plan may be nonsense</td></tr></table></div>
<p>Compare weeks with weeks: from Monday to Sunday. For days, go back <b>364</b> days, not 365: then the weekday is the same.</p>
`,
      tip: 'Before you explain a change, put two calendars side by side. Half of all "mysteries" in daily numbers are a holiday.'
    }
  ],
  exercises: [
    {
      id: 'fair-comparisons-1',
      title: 'Five Saturdays',
      instructions: `<p>Harbour Street. Column B has the usual sales per weekday, C and D how often this weekday occurred in March.</p>
<ol><li><code>C9</code>, <code>D9</code>: what each March should bring because of its weekdays alone (<code>SUMPRODUCT</code>).</li><li><code>B12</code>: the calendar effect in percent (D9 / C9 − 1).</li><li><code>B13</code>: the growth as reported. <code>B14</code>: the growth without the calendar effect: (1 + growth) / (1 + effect) − 1.</li></ol>`,
      kind: 'sheet',
      sheet: `Weekday | Usual sales | March 2025 | March 2026
Monday | 135 | 5 | 5
Tuesday | 128 | 4 | 5
Wednesday | 146 | 4 | 4
Thursday | 191 | 4 | 4
Friday | 225 | 4 | 4
Saturday | 307 | 5 | 4
Sunday | 205 | 5 | 5
Expected by the calendar | | |
Real sales | | 6258 | 6512
.
Calendar effect |
Growth as reported |
Growth without it |
!format C9:D10 #,##0
!format B12:B14 0.0%
!width A 210
!width C 120
!width D 120
!input C9:D9
!input B12:B14`,
      goals: [
      { t: 'What the calendar alone would bring', f: function (s, h) { return (h.is('C9', '=SUMPRODUCT(B2:B8,C2:C8)') && h.is('D9', '=SUMPRODUCT(B2:B8,D2:D8)')); } },
      { t: 'The calendar effect', f: function (s, h) { return (h.is('B12', '=SUMPRODUCT(B2:B8,D2:D8)/SUMPRODUCT(B2:B8,C2:C8)-1')); } },
      { t: 'Growth with and without it', f: function (s, h) { return (h.is('B13', '=D10/C10-1') && h.is('B14', '=(D10/C10)/(SUMPRODUCT(B2:B8,D2:D8)/SUMPRODUCT(B2:B8,C2:C8))-1')); } }
    ],
      ask: [
      { q: 'Reported +4.1%, without the calendar effect +7.3%. Which number goes into the report?', options: [['Only 4.1%', 'Correct, but you keep the best news to yourself.'], ['Only 7.3%, it is nicer', 'Then the bookkeeping will ask where the money is.'], ['4.1% as the result, with the sentence that there was one Saturday less, and it would otherwise have been about 7%', 'The real number stays the real number. The second one explains it.']], answer: 2 }
    ],
      solution: `C9: =SUMPRODUCT($B$2:$B$8,C2:C8)
D9: =SUMPRODUCT($B$2:$B$8,D2:D8)
B12: =D9/C9-1
B13: =D10/C10-1
B14: =(1+B13)/(1+B12)-1`
    },
    {
      id: 'fair-comparisons-2',
      title: 'Yesterday against ...',
      instructions: `<p>Yesterday, Sunday 28 June 2026, brought $760. What do you compare it with?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The average of all days', why: 'Neither season nor weekday fits.' },
      { text: 'Saturday', why: 'Another weekday.' },
      { text: '28 June 2025', why: 'That was a Saturday.' },
      { text: 'Sunday 29 June 2025, and the last four Sundays', why: 'The same weekday, once with the season, once with the present level.' }
    ],
      answer: 3,
      explain: '364 days back, not 365: 52 full weeks.'
    }
  ],
  quiz: [
    { q: 'Why does one go back 364 days instead of 365?', options: ['Because of leap years', 'So that the weekday is the same', 'It is a mistake', 'Because the year begins on a Monday'], answer: 1, explain: '52 × 7 = 364.' },
    { q: 'February 2024 had 29 days, February 2025 had 28. Sales are the same. Per day ...', options: ['also the same', '2025 was about 3.6% better', '2024 was better', 'that can\'t be said'], answer: 1, explain: '29 / 28.' },
    { q: 'March +12%, April −3%. What do you check first in a garden shop?', options: ['The prices', 'When Easter was in both years', 'The staff', 'The website'], answer: 1, explain: 'And then look at both months together.' }
  ],
  project:
  {
    id: 'fair-comparisons-p',
    title: 'The Easter letter',
    instructions: `<p>Tess compares: "April 2025: $19,702. April 2026: $20,810. Only +5.6%, while March had +8.4%. What went wrong in April?" In 2025, Easter was on 20 April, in 2026 on 5 April. In the ten days before Easter, people buy flowers and pots.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What probably happened?', placeholder: '...', rows: 4 }, { label: 'How do you check it?', placeholder: '...', rows: 4 }, { label: 'Your suggestion for comparing spring', placeholder: '...', rows: 4 }],
    checklist: ['The shifted days are named: most of the Easter business of 2026 lies at the end of March', 'The check uses days or weeks relative to Easter', 'The suggestion puts March and April together, or compares by distance to Easter', 'It isn\'t claimed that this has been proven'],
    model: `<p><b>Probably nothing.</b> In 2026, the ten days before Easter were 26 March to 4 April. More than half of them belong to March. In 2025 all ten were in April. So part of the business has moved from April to March, and March looks better, April worse.</p>
<p><b>Check.</b> I would put the days of both years side by side by their distance to Easter Sunday: ten days before, nine days before, and so on. If the curves look alike, it was Easter.</p>
<p><b>Suggestion.</b> Report March and April together in spring: 37,434 in 2025, 40,035 in 2026, <b>+6.9%</b>. Then the date of Easter no longer matters.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
