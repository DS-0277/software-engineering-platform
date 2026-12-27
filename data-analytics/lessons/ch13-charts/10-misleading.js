window.LESSONS.push({
  id: 'misleading',
  title: 'Charts that mislead',
  summary: 'Cut axes, chosen dates, stretched scales, 3D pies.',
  sections: [
    {
      heading: 'Lying without a wrong number',
      html: `
<p>Most misleading charts contain only right numbers. The lie sits in the picture:</p>
<ul><li><b>Cut axis</b>: bars from 98 to 100 turn 1% into a doubling.</li><li><b>Chosen period</b>: start at the lowest point, and everything rises.</li><li><b>Stretched or squashed</b>: narrow and high looks dramatic, wide and flat looks calm.</li><li><b>Two scales</b>: two lines are made to fit.</li><li><b>3D and tilted</b>: the front slice of a pie looks larger.</li><li><b>Pictures as bars</b>: a flower twice as high has four times the area.</li><li><b>Running total</b>: a line that adds up can only rise, even if business is dying.</li><li><b>Uneven steps</b>: 2015, 2020, 2024, 2025, 2026 at equal distances.</li></ul>
`
    },
    {
      heading: 'Often without intent',
      html: `
<p>Most of these charts weren't made by liars. The program cut the axis by itself, somebody took the last six months because they were at hand, somebody liked 3D. So check yourself as well:</p>
<ol><li>Does the picture show the same ratio as the numbers?</li><li>Would another period tell another story?</li><li>Would I show it in the same way if the result were the opposite?</li></ol>
`
    },
    {
      heading: 'How to answer',
      html: `
<p>Don't say: "This chart is a lie!" Say: "Can we look at the same chart from zero?" or "How does it look over two years?" Then the picture speaks, and nobody loses face.</p>
`,
      tip: 'In a newspaper or on a slide, look at the axes first and the lines second. After two weeks, this is a habit.'
    }
  ],
  exercises: [
    {
      id: 'misleading-1',
      title: 'From lie to truth',
      instructions: `<p>The agency's slide: "Our campaign made sales explode!" The numbers are right.</p>
<ol><li>Let the scale begin at zero.</li><li>Show the whole time from 2025 (remove the choice of months in the filter).</li><li>Write an honest title.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { var m = {}; FERN.sales().forEach(function (s) { if (s.date >= '2025-01-01') { var k = s.date.slice(0, 7); m[k] = (m[k] || 0) + s.sales; } }); return Object.keys(m).sort().map(function (k) { return { month: k, period: k >= '2026-02' && k <= '2026-05' ? 'the four best months' : 'all other months', sales: Math.round(m[k]) }; }); }, chart: { type: 'column', x: 'month', y: 'sales', agg: 'sum', y0: 12000, title: 'Our campaign made sales explode!' }, cut: 12000, filters: { period: ['the four best months'] }, filterBy: ['period'], fields: { month: { t: 'cat', label: 'month' }, period: { t: 'cat', label: 'period' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'zero', 'filter', 'title'], types: ['column', 'line'],
      goals: [
      { t: 'The scale starts at zero', f: function (s, h) { return (h.zero); } },
      { t: 'All months can be seen', f: function (s, h) { return (!h.f.period || h.f.period.length > 1); } },
      { t: 'The title no longer talks about an explosion', f: function (s, h) { return (h.title.length > 10 && !/explo/i.test(h.title)); } }
    ],
      ask: [
      { q: 'What does one see now?', options: [['Sales are falling', 'From May to June, yes, as every year.'], ['The campaign did nothing at all', 'The chart can\'t say that either.'], ['The same rise as last spring, only a little higher', 'It is the season. For the campaign, one would need a comparison group.']], answer: 2 }
    ],
      solution: `zero on
filter period off
title Sales rise every spring, this year by about 10% more than last`
    },
    {
      id: 'misleading-2',
      title: 'Trick or fine?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fine', 'Trick'],
      items: [
      { text: 'A line of share prices that doesn\'t start at zero', bucket: 'Fine', why: 'Lines may do this, if the axis is labelled.' },
      { text: 'Bars that begin at 95%', bucket: 'Trick', why: 'The length lies.' },
      { text: '"Total number of customers since the beginning", as proof of growth', bucket: 'Trick', why: 'A running total never falls.' },
      { text: 'A log scale for a number that grows from 10 to 1,000,000, with a note', bucket: 'Fine', why: 'Right for growth, but it has to be explained.' },
      { text: 'The chart starts on the day after the worst day of the year', bucket: 'Trick', why: 'From there it can only go up.' },
      { text: 'Station Road in colour, all others grey', bucket: 'Fine', why: 'Pointing isn\'t lying.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the first thing to look at in someone else\'s chart?', options: ['The colours', 'The title', 'The axes: where do they begin, which period?', 'The logo'], answer: 2, explain: 'Most tricks are there.' },
    { q: '"Registrations since the start of the project" as a rising line. Why does this say little?', options: ['Because it is a line', 'A running total can never fall', 'Because the start is missing', 'It says a lot'], answer: 1, explain: 'New registrations per month would show whether it is still growing.' },
    { q: 'A flower symbol twice as high as another one shows twice the value. What do the eyes see?', options: ['Twice as much', 'About four times as much, since the area counts', 'The same', 'Half'], answer: 1, explain: 'Pictures as bars exaggerate every difference.' }
  ],
  project:
  {
    id: 'misleading-p',
    title: 'Both sides',
    instructions: `<p>Take the sales per month of 2025 and 2026 (Jan to Jun 2026: 11,723, 12,889, 19,225, 20,810, 23,635, 17,814; June 2025: 15,874, May 2025: 21,433).</p>
<p>Describe <b>two misleading charts</b> with these right numbers, one that says "it is going splendidly" and one that says "it is all over". Then the honest one.</p>`,
    kind: 'decision',
    prompts: [{ label: '"Splendid!" How do you draw it?', placeholder: '...', rows: 4 }, { label: '"All over!" How do you draw it?', placeholder: '...', rows: 4 }, { label: 'The honest chart', placeholder: '...', rows: 4 }, { label: 'By what does a reader notice the trick?', placeholder: '...', rows: 4 }],
    checklist: ['Both misleading charts use only right numbers', 'They use two different tricks', 'The honest chart compares with the same month of last year', 'For each trick, it says how to notice it'],
    model: `<p><b>Splendid.</b> Columns January to May 2026, the scale starts at 10,000. May looks nearly eight times as high as January.</p>
<p><b>All over.</b> A line with only two points, May and June 2026: 23,635 to 17,814, minus 25%, narrow and high.</p>
<p><b>Honest.</b> Lines of both years over the months January to June, scale from zero. Every month of 2026 lies above 2025, June by 12%. And June is always below May.</p>
<p><b>How to notice it.</b> The first: the axis doesn't start at zero. The second: only two points, and the season isn't mentioned.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
