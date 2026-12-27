window.LESSONS.push({
  id: 'spill',
  title: 'Formulas that spill',
  summary: 'FILTER, SORT, UNIQUE and SEQUENCE.',
  sections: [
    {
      heading: 'One formula, many cells',
      html: `
<p>Older formulas give one result. Newer ones give a whole list and pour it into the cells below and beside: they <b>spill</b>.</p>
<div class="tbl"><table><tr><th>Formula</th><th>Gives</th></tr><tr><td><code>=UNIQUE(Orders[shop])</code></td><td>every shop once</td></tr><tr><td><code>=SORT(Orders, 5, -1)</code></td><td>the table, sorted by its 5th column, the largest first</td></tr><tr><td><code>=FILTER(Orders, Orders[amount]&gt;80)</code></td><td>only the rows for which the test is true</td></tr><tr><td><code>=SEQUENCE(12)</code></td><td>the numbers 1 to 12</td></tr><tr><td><code>=TAKE(SORT(...), 10)</code></td><td>the first ten rows</td></tr></table></div>
<p>Unlike the filter button, a <code>FILTER</code> formula updates itself. If a new order arrives, it appears in the list.</p>
<p>The formula stands in one cell only. The others show the results, and you can't type into them. If something stands in the way, you see <code>#SPILL!</code>.</p>
`
    },
    {
      heading: 'Several conditions, and the #',
      html: `
<p>In <code>FILTER</code>, conditions are multiplied for <b>and</b>, and added for <b>or</b>:</p>
<p><code>=FILTER(Orders, (Orders[shop]="Mill Lane") * (Orders[amount]&gt;50), "none")</code></p>
<p>The last part says what to show if nothing fits. Don't forget the brackets around each test.</p>
<p>If another formula should use the whole result, write the first cell with a <code>#</code>: <code>=COUNTA(H2#)</code> counts the list that begins in H2, however long it is today.</p>
`
    },
    {
      heading: 'Where they fit, and where not',
      html: `
<p>Spilling formulas are perfect for small, living lists and as a source for a drop-down menu. They are less good for passing on to people with an old program: Excel 2019 shows <code>#NAME?</code> or strange curly brackets. Ask before you build a report on them.</p>
<p>And they can't live <b>inside</b> of a table. Put them beside it or on another sheet.</p>
<div class="home-box"><b>In the real tool</b><p><code>FILTER</code>, <code>SORT</code>, <code>UNIQUE</code> and <code>SEQUENCE</code> need Excel 2021 or later. <code>TAKE</code>, <code>DROP</code>, <code>VSTACK</code> and <code>TOCOL</code> need Excel 2024 or Microsoft 365. Google Sheets knows them as well, but writes the second list without <code>#</code>: use a range such as <code>H2:H</code>.</p></div>
`,
      tip: 'Leave the space below a spilling formula empty, even if the list is short today. It is the place where tomorrow\'s rows want to go.'
    }
  ],
  exercises: [
    {
      id: 'spill-1',
      title: 'A ranking that keeps itself',
      instructions: `<p>Milo would like a board for the shop: the five best products of the week. New sales are added below the list.</p>
<ol><li><code>E2</code>: the names of all products, each once: <code>UNIQUE</code>.</li><li><code>F2</code>: the pieces of <b>each</b> of them: <code>=SUMIFS(C2:C15, B2:B15, E2#)</code>. The condition is a whole list, so the result is one too.</li><li><code>H2</code>: the five best: put both columns side by side with <code>HSTACK(E2#, F2#)</code>, sort by the second column, take five rows.</li></ol>`,
      kind: 'sheet',
      sheet: `Day | Product | Pieces | | All products | Pieces | | Top 5 | Pieces
Mon | Lavender | 12
Mon | Geranium | 18
Tue | Lavender | 9
Tue | Tomato plant | 24
Tue | Pothos | 3
Wed | Geranium | 11
Wed | Hydrangea | 4
Thu | Tomato plant | 15
Thu | Basil seeds | 7
Fri | Lavender | 14
Fri | Clay pot, small | 10
Sat | Geranium | 26
Sat | Tomato plant | 31
Sat | Hydrangea | 9
!width B 130
!width E 130
!width H 130`,
      goals: [
      { t: 'Every product once in column E', f: function (s, h) { return (h.v('E2') === 'Lavender' && h.v('E8') === 'Clay pot, small' && /UNIQUE/i.test(h.f('E2'))); } },
      { t: 'The pieces of each product, with one formula', f: function (s, h) { return (h.v('F2') === 35 && h.v('F3') === 55 && h.v('F4') === 70 && h.f('F3') !== undefined && /E2#/i.test(h.f('F2'))); } },
      { t: 'The five best, the best first', f: function (s, h) { return (['Tomato plant', 'Geranium', 'Lavender', 'Hydrangea', 'Clay pot, small'].every((t, i) => h.v('H' + (i + 2)) === t) && h.v('I2') === 70); } }
    ],
      hint: '<code>=TAKE(SORT(HSTACK(E2#, F2#), 2, -1), 5)</code>',
      solution: `E2: =UNIQUE(B2:B15)
F2: =SUMIFS(C2:C15,B2:B15,E2#)
H2: =TAKE(SORT(HSTACK(E2#,F2#),2,-1),5)`
    },
    {
      id: 'spill-2',
      title: 'Button or formula?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Filter button', 'FILTER formula', 'Neither'],
      items: [
      { text: 'Have a quick look at which orders come from Westbury', bucket: 'Filter button', why: 'A question that you ask once.' },
      { text: 'Hide a few rows for a screenshot', bucket: 'Filter button', why: 'Nothing has to stay.' },
      { text: 'A list of open orders that Omar opens every morning', bucket: 'FILTER formula', why: 'It has to be right without anybody pressing a button.' },
      { text: 'The source for a chart that only shows the current month', bucket: 'FILTER formula', why: 'The chart follows the formula.' },
      { text: 'Send a list to somebody with Excel 2016', bucket: 'Neither', why: 'They would see an error. Send the values.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>#SPILL!</code> mean?', options: ['The formula is too long', 'The result needs more cells, and something stands in the way', 'The list is empty', 'The program is too old'], answer: 1, explain: 'Empty the cells below and beside the formula.' },
    { q: 'In FILTER, how do you write "Mill Lane and over $50"?', options: ['<code>A="Mill Lane" AND B&gt;50</code>', '<code>(A="Mill Lane")*(B&gt;50)</code>', '<code>(A="Mill Lane")+(B&gt;50)</code>', '<code>A="Mill Lane", B&gt;50</code>'], answer: 1, explain: 'Multiplying means and. With a plus it would be or.' },
    { q: 'What is the difference between the filter button and FILTER?', options: ['None', 'The button is more exact', 'The formula updates itself and leaves the original list as it is', 'The formula deletes rows'], answer: 2, explain: 'The button hides rows in place, the formula makes a new, living list.' }
  ],
  project:
  {
    id: 'spill-p',
    title: 'The order board',
    instructions: `<p>Build a small board for the parcel desk from the table <code>Orders</code>. The person types a town into <code>H1</code> and sees everything that matters.</p>
<ol><li><code>G4</code>: all orders of this town over the amount in <code>H2</code>, sorted by amount, the largest first. If there are none, show <code>"nothing"</code>.</li><li><code>K1</code>: the number of orders in the list. If there are none, it must show 0.</li><li><code>K2</code>: their total amount.</li></ol>
<p>Test it with the town <b>Elmhurst</b> and the amount <b>40</b>, then with the amount <b>500</b>.</p>`,
    kind: 'sheet',
    sheet: `# Board
!data week
!table Orders all
!format E #,##0.00
!cell G1 Town
!cell H1 Saltmarsh
!cell G2 More than
!cell H2 40
!cell J1 Orders
!cell J2 Amount
!cell G3 order_id
!cell H3 date
!cell I3 town
!cell J3 pieces
!cell K3 amount
!format H4:H60 d mmm
!format K2 $#,##0.00
!format K4:K60 #,##0.00
!input H1:H2
!input K1:K2`,
    data: { week: function () { return FERN.orderList('2026-06-01', '2026-06-14').filter(function (o) { return o.shop === 'Online'; }).map(function (o) { return { order_id: o.order_id, date: o.date, town: o.town, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
    { t: 'The list shows the orders of the town over the amount, the largest first', f: function (s, h) { return ((() => { const L = FERN.orderList('2026-06-01', '2026-06-14').filter((o) => o.shop === 'Online' && o.town === h.v('H1') && o.amount > h.v('H2')).sort((a, b) => b.amount - a.amount); return /FILTER/i.test(h.f('G4')) && (L.length ? L.every((o, i) => h.near(h.v('K' + (i + 4)), o.amount)) : h.v('G4') === 'nothing'); })()); } },
    { t: 'Number and total are right', f: function (s, h) { return ((() => { const L = FERN.orderList('2026-06-01', '2026-06-14').filter((o) => o.shop === 'Online' && o.town === h.v('H1') && o.amount > h.v('H2')); return h.is('K1', L.length) && h.is('K2', L.reduce((a, o) => a + o.amount, 0)); })()); } },
    { t: 'With an amount of 500, the board shows "nothing" and 0', f: function (s, h) { return (h.v('H2') === 500 && h.v('G4') === 'nothing' && h.v('K1') === 0 && h.near(h.v('K2'), 0)); } }
  ],
    hint: 'For the number and the total, don\'t count the list, ask the table: <code>COUNTIFS</code> and <code>SUMIFS</code> give 0 by themselves.<br><code>=SORT(FILTER(Orders, (Orders[town]=H1)*(Orders[amount]&gt;H2), "nothing"), 5, -1)</code> shows an error if there is only one column. Put the text outside: <code>=IF(K1=0, "nothing", SORT(FILTER(...), 5, -1))</code>.',
    solution: `K1: =COUNTIFS(Orders[town],H1,Orders[amount],">"&H2)
K2: =SUMIFS(Orders[amount],Orders[town],H1,Orders[amount],">"&H2)
G4: =IF(K1=0,"nothing",SORT(FILTER(Orders,(Orders[town]=H1)*(Orders[amount]>H2)),5,-1))
H1: Elmhurst
H2: 500`
  }
});
