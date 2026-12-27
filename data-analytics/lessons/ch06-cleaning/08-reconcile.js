window.LESSONS.push({
  id: 'reconcile',
  title: 'Prove it still adds up',
  summary: 'Reconciling to a trusted total, and a cleaning log.',
  sections: [
    {
      heading: 'Did you lose something?',
      html: `
<p>Every cleaning step can throw something away or count it twice. The proof that nothing went wrong is called <b>reconciling</b>: you compare your result with a number that was made <b>independently</b> of yours. The total in the books, the cash of the day, the report of the bank.</p>
<p>Do it before, after, and after every large step:</p>
<div class="tbl"><table><tr><th></th><th>Rows</th><th>Sales</th></tr><tr><td>Raw file</td><td>663</td><td>17,966.02</td></tr><tr><td>− duplicates</td><td>−11</td><td>−151.70</td></tr><tr><td>− test orders</td><td>−2</td><td>−0.28</td></tr><tr><td><b>Clean</b></td><td><b>650</b></td><td><b>17,814.04</b></td></tr><tr><td>Books</td><td>650</td><td>17,814.04</td></tr></table></div>
<p>Such a table is a <b>bridge</b> from the raw file to the result. Everybody can walk over it and check each step.</p>
`
    },
    {
      heading: 'What if it doesn\'t fit?',
      html: `
<p>A difference is a clue. Look at it closely:</p>
<ul><li><b>Equal to one single value</b> in the data: this row is missing or double.</li><li><b>Can be divided by 9:</b> two digits changed places.</li><li><b>A round amount:</b> a flat fee, a deposit, a manual booking.</li><li><b>Always the same percentage:</b> tax or discount.</li><li><b>Tiny, a few cents:</b> rounding. Say so and leave it.</li></ul>
<p>And if you don't find it? Then it stands in the report: "Difference to the books: $38.50 (0.2%), not explained yet." That is more honest than a number that has been made to fit.</p>
`
    },
    {
      heading: 'The cleaning log',
      html: `
<p>One line for every decision, with date, step, number of rows, reason and who decided. It takes two minutes and answers the question that always comes: "Why does your number differ from mine?"</p>
`,
      tip: 'Agree on the trusted total before you begin. If you choose it afterwards, you will choose the one that fits.'
    }
  ],
  exercises: [
    {
      id: 'reconcile-1',
      title: 'Before and after',
      instructions: `<p>Finish the bridge from the raw file to the books. The sheet <b>Raw</b> contains the file with all mistakes, with a column that says what each row is.</p>
<ol><li><code>B2</code>: rows in the raw file, <code>C2</code>: its sales.</li><li>Rows 3 to 5: number and sales of each kind of row to be removed, as <b>negative</b> numbers.</li><li>Row 6: the clean result (sum of rows 2 to 5).</li><li><code>C8</code>: the difference between the clean result and the books in <code>C7</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `# Bridge
Step | Rows | Sales
Raw file
Duplicate
Test
Cancelled
Clean
Books | | 1523.8
Difference
!format C #,##0.00
!width A 130
!input B2:C6
!input C8
# Raw
!data raw
!table Raw all
!format C #,##0.00`,
      tools: ['sheets'], data: { raw: function () { var L = FERN.orderList('2026-06-10', '2026-06-12').slice(0, 58).map(function (o) { return { order_id: o.order_id, shop: o.shop, amount: o.amount, kind: 'ok' }; }), sum = 0; L.forEach(function (r) { sum += r.amount; }); L.push({ order_id: 1, shop: 'Online', amount: +(1523.8 - sum).toFixed(2), kind: 'ok' }); [3, 11, 24, 40].forEach(function (i, k) { L.splice(i + k + 1, 0, Object.assign({}, L[i + k], { kind: 'Duplicate' })); }); L.splice(9, 0, { order_id: 99901, shop: 'Online', amount: 1, kind: 'Test' }, { order_id: 99902, shop: 'Online', amount: 999.99, kind: 'Test' }); L.splice(30, 0, { order_id: 26999, shop: 'Online', amount: 48, kind: 'Cancelled' }); L.splice(50, 0, { order_id: 27000, shop: 'Online', amount: 22.5, kind: 'Cancelled' }); return L; } },
      goals: [
      { t: 'Rows and sales of the raw file', f: function (s, h) { return (h.is('Bridge!B2', 67) && h.is('Bridge!C2', '=SUM(Raw[amount])')); } },
      { t: 'The three kinds of rows, as negative numbers', f: function (s, h) { return (['Duplicate', 'Test', 'Cancelled'].every((k, i) => h.is('Bridge!B' + (i + 3), '=-COUNTIF(Raw[kind],"' + k + '")') && h.is('Bridge!C' + (i + 3), '=-SUMIFS(Raw[amount],Raw[kind],"' + k + '")'))); } },
      { t: 'The clean result', f: function (s, h) { return (h.is('Bridge!B6', '=SUM(B2:B5)') && h.is('Bridge!C6', '=SUM(C2:C5)')); } },
      { t: 'The difference to the books is 0', f: function (s, h) { return (h.f('Bridge!C8')[0] === '=' && Math.abs(h.v('Bridge!C8')) < 0.01); } }
    ],
      hint: '<code>=-COUNTIF(Raw[kind], A3)</code> and <code>=-SUMIFS(Raw[amount], Raw[kind], A3)</code>',
      solution: `B2: =ROWS(Raw)
C2: =SUM(Raw[amount])
B3: =-COUNTIF(Raw[kind],A3)
C3: =-SUMIFS(Raw[amount],Raw[kind],A3)
fill B3:C3 to B4:C5
B6: =SUM(B2:B5)
C6: =SUM(C2:C5)
C8: =C6-C7`
    },
    {
      id: 'reconcile-2',
      title: 'What does the difference tell you?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Missing or double row', 'Swapped digits', 'Tax or discount', 'Rounding', 'Other period'],
      items: [
      { text: 'Your total is $48.00 too low, and exactly one olive tree costs $48', bucket: 'Missing or double row', why: 'Look for this one row.' },
      { text: 'The difference is $27.00 and nothing fits', bucket: 'Swapped digits', why: '27 can be divided by 9: 58 instead of 85, for example.' },
      { text: 'Your total is always 5% higher than the books, every month', bucket: 'Tax or discount', why: 'A constant percentage is a rule, not a slip.' },
      { text: '$0.03 with 1,800 rows', bucket: 'Rounding', why: 'Not worth an hour.' },
      { text: 'The month is $612 lower, and the first day of the next month $612 higher', bucket: 'Other period', why: 'Somebody counted one day to the other month. Late evening, or another time zone.' }
    ]
    }
  ],
  quiz: [
    { q: 'With what do you compare your cleaned total?', options: ['With the raw file', 'With your expectation', 'With a number that was made independently, such as the books', 'With last month'], answer: 2, explain: 'If both come from the same file, they share the same mistakes.' },
    { q: 'Your result differs from the books by $25.50, and you can\'t find the reason. What do you do?', options: ['Add a row with $25.50', 'Say nothing', 'Write the difference below the report, and say that it isn\'t explained yet', 'Begin again from the start'], answer: 2, explain: 'A number that has been made to fit is worth less than one with an honest gap.' },
    { q: 'What is a cleaning log good for?', options: ['It makes the file smaller', 'It shows what was changed, why and how often, so that others can check and repeat it', 'It is a rule in every company', 'It replaces the raw file'], answer: 1, explain: 'And it answers the question why two reports differ.' }
  ],
  project:
  {
    id: 'reconcile-p',
    title: 'A log for others',
    instructions: `<p>You have cleaned the June file: 11 rows were loaded twice, 2 were test orders by the developers, in 14 rows the town was misspelled, 1 amount was $3,400 instead of $34.00, and 5 orders have no shop. The books say $17,814.04. You arrive at $17,788.54.</p>
<p>Write the cleaning log, one line per step, and the sentence below your report.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The log', placeholder: 'step, rows, effect on the sales, reason, who decided', rows: 4 }, { label: 'The difference', placeholder: 'how large is it, and what could be the reason?', rows: 4 }, { label: 'The sentence below the report', placeholder: '...', rows: 4 }],
    checklist: ['Every step has a number of rows and a reason', 'For each step it says whether it changes the sales', 'The five orders without a shop are still in it, or it says why not', 'The difference of $25.50 is named and not hidden', 'Somebody else could repeat the cleaning with my log'],
    model: `<p><b>Log, 1 July 2026</b></p>
<ol><li>Duplicates removed: 11 rows, loaded twice on 13 June. Key: order and product. Sales −$151.70.</li><li>Test orders removed: 2 rows, confirmed by the online team. Sales −$0.28.</li><li>Towns corrected with the mapping table: 14 rows. No effect on the sales.</li><li>Order 27039: $3,400 corrected to $34.00 according to the product list. Sales −$3,366.00. Confirmed by Tess.</li><li>Shop missing: 5 orders stay in the total and appear as "unknown shop" in the report.</li></ol>
<p><b>Difference.</b> Clean result $17,788.54, books $17,814.04. $25.50 are missing. No single row has this amount. Most likely a manual booking. Tess checks it.</p>
<p><b>Below the report:</b> "Difference to the books: $25.50 (0.14%), being checked. 5 orders without a shop are shown separately."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
