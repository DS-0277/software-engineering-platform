window.LESSONS.push({
  id: 'say-it-in-the-title',
  title: 'Say it in the title',
  summary: 'Headlines that state the point, answer first.',
  sections: [
    {
      heading: 'Titles that hide the point',
      html: `
<p>Most charts are called something like "Sales by month 2025/2026". That is a label, like on a drawer: it says what is inside, not what you found. The reader has to search. And everybody finds something else.</p>
<div class="tbl"><table><tr><th>Label</th><th>Statement</th></tr><tr><td>Sales by shop, H1 2026</td><td>Online has overtaken Mill Lane</td></tr><tr><td>Returns by product</td><td>Calathea is returned ten times as often as the rest</td></tr><tr><td>Orders at Station Road</td><td>Station Road lost its customers in March, and they came back in June</td></tr></table></div>
<p><b>The title says what one should see.</b> The label moves into the small line below: "Sales by shop, January to June 2026, in $".</p>
`
    },
    {
      heading: 'Three questions to a title',
      html: `
<ol><li><b>Is it a sentence with a verb?</b> "Online grows", not "Growth online".</li><li><b>Can one see it in the chart?</b> The title must not claim more than the picture shows. "Online grows thanks to Ida's campaign" isn't in the picture.</li><li><b>Would somebody be able to disagree?</b> If not, it says nothing. "Sales vary" is always true.</li></ol>
<p>Add a number if it helps: "Online has grown by 58%" is stronger than "has grown a lot".</p>
`
    },
    {
      heading: 'The answer first',
      html: `
<p>In school, one learns: introduction, method, results, conclusion. At work, it is the other way around, because nobody knows whether the reader gets to the end:</p>
<ol><li><b>The answer</b>, in one or two sentences</li><li><b>The reasons</b>, the two or three strongest ones</li><li><b>The details</b>, for those who want to check</li></ol>
<p>This works for a mail as well as for a talk. Whoever stops after the first sentence still knows the most important thing.</p>
`,
      examples: [
        { caption: 'The same mail, twice', noRun: true, lang: 'text', code: `BEFORE
Hi Rosa, I took the order data from January 2024 and cleaned it first, because
some dates were wrong. Then I looked at the four shops. In doing so, I noticed ...
(twelve lines later) ... so Station Road could stay open.

AFTER
Hi Rosa, my suggestion: keep Station Road open. The drop in spring came from the
roadworks. In June, the shop was back at last year's level ($2,962 after $2,913).
How I calculated this is below.` }
      ],
      tip: 'Read only the titles of your report, one after the other. They should tell the whole story. If not, a title is a label, or a page is superfluous.'
    }
  ],
  exercises: [
    {
      id: 'say-it-in-the-title-1',
      title: 'Give it a headline',
      instructions: `<p>The chart shows the first half of each year. The title says nothing, and all bars shout equally loudly.</p>
<ol><li>Find out what is worth saying.</li><li>Point at it: <b>highlight</b> this shop.</li><li>Write a title as a sentence, with the name of the shop.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { var m = {}; FERN.sales().forEach(function (s) { if (+s.date.slice(5, 7) <= 6 && s.date >= '2025-01-01') { var k = s.shop + '|' + s.date.slice(0, 4); m[k] = (m[k] || 0) + s.sales; } }); return Object.keys(m).sort().map(function (k) { return { shop: k.split('|')[0], year: 'H1 ' + k.split('|')[1], sales: Math.round(m[k]) }; }); }, chart: { type: 'column', x: 'year', y: 'sales', color: 'shop', agg: 'sum', title: 'Sales by shop and year' }, fields: { shop: { t: 'cat', label: 'shop' }, year: { t: 'cat', label: 'half-year' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'color', 'hl', 'label', 'title'], types: ['column', 'bar', 'line'],
      goals: [
      { t: 'One shop stands out, and the title names it', f: function (s, h) { return ([].concat(h.hl || []).length === 1 && h.title.indexOf([].concat(h.hl)[0]) >= 0); } },
      { t: 'The title is a sentence that says what happened', f: function (s, h) { return (h.title.split(/\s+/).length >= 4 && /\b(gr[eo]w|grows|rises?|rose|lost|loses|lose|fell|falls?|overt\w+|sells?|sold|makes?|made|has|is|drops?|dropped|brings?|catch\w*|leads?|passes|passed|pulls?|jump\w*|gain\w*|earns?|climb\w*)\b/i.test(h.title)); } }
    ],
      ask: [
      { q: 'Which title would claim too much?', options: [['Online has overtaken Mill Lane', 'One can see that.'], ['Online takes customers away from Station Road', 'The chart shows two changes, not that one causes the other. The hidden cause was called roadworks.'], ['Station Road lost 22%', 'One can check it.']], answer: 1 }
    ],
      hint: 'Compare each shop\'s two columns. Online grew from 20,387 to 32,201.',
      solution: `hl Online
label on
title Online grows by 58%, and has overtaken Mill Lane`
    },
    {
      id: 'say-it-in-the-title-2',
      title: 'The answer first',
      instructions: `<p>Bring the mail to Tess into the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['We should order pots from a second supplier.', 'The prices of Kiln & Co have risen by 12% since March 2025.', 'Two others offer the same sizes for less (list attached).', 'I need your yes by Friday, so that the autumn goods arrive in time.', 'Notes: which orders I compared, and how.']
    }
  ],
  quiz: [
    { q: 'What belongs in the title of a chart?', options: ['The name of the table', 'What one should see in it, as a sentence', 'The date of the file', 'Your name'], answer: 1, explain: 'The label moves into the small line below.' },
    { q: 'In which order do you write to a busy person?', options: ['Method, data, result', 'Answer, reasons, details', 'Details, reasons, answer', 'By date'], answer: 1, explain: 'Whoever stops early still has the answer.' },
    { q: '"Sales vary over the year." What is wrong with this title?', options: ['It is too long', 'It is false', 'It is always true, so it says nothing', 'The verb is missing'], answer: 2, explain: 'Nobody could disagree. What exactly varies, and how strongly?' }
  ],
  project:
  {
    id: 'say-it-in-the-title-p',
    title: 'Turn the mail upside down',
    instructions: `<p>Your colleague wrote:</p>
<p>"Hello Rosa, as discussed, I looked at the return data. I used the table of order lines with 31,210 rows. First I had to find out how returns are marked. Then I calculated the rate per product. It is about 3% on average. With most products, it is between 2 and 4%. With Calathea, it is 27% since October. I could imagine that it has to do with the packing. Maybe one should ask Fernhill. Best, J."</p>
<p>Write it new.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Subject line', placeholder: '...', rows: 4 }, { label: 'The mail', placeholder: '...', rows: 4 }],
    checklist: ['The subject line already says what it is about, and what is needed', 'The first sentence contains the suggestion', 'The method is at the bottom, in one sentence', 'The mail is at most half as long', 'A guess is called a guess'],
    model: `<p><b>Subject:</b> Calathea: please don't reorder until Fernhill answers</p>
<p>Hello Rosa,</p>
<p>let's stop ordering Calathea for now. Since October, 27% of them come back, before it was 2%. All other plants are normal (about 3%).</p>
<p>My guess is the packing. Could Omar ask Fernhill by Thursday what they changed in October?</p>
<p>Based on all order lines since January 2024. I'll gladly show you the table.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
