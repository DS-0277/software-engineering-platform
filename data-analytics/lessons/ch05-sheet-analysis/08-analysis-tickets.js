window.LESSONS.push({
  id: 'analysis-tickets',
  title: 'Fix-it set: lookups, pivots and models',
  summary: 'Five workbooks that give an answer, but not the right one.',
  sections: [
    {
      heading: 'Before you begin',
      html: `
<p>The mistakes in this set are typical of the tools of this chapter. Look at these places first:</p>
<ul><li><b>Lookups:</b> the kind of match, duplicates in the list, a fixed column number, a range without dollar signs</li><li><b>PivotTables:</b> not refreshed, counted rows instead of orders, a range that ends too early, a filter that is still on</li><li><b>Models:</b> a number typed over a formula, a unit that doesn't fit, an input that nothing depends on</li></ul>
<p>Write down for each ticket how you noticed it. This list becomes your own checklist.</p>
`,
      tip: 'Work on a copy, and keep the broken version until everything is explained.'
    }
  ],
  exercises: [
    {
      id: 'analysis-tickets-1',
      title: 'Ticket 1: The invoice with the wrong price',
      instructions: `<p><i>"The Glazed pot is on the invoice with the price of the Geranium. How can that be? Tess"</i></p>
<p>Repair the formulas in <code>C2:C6</code>. They must find exactly the product that stands in column A.</p>`,
      kind: 'sheet',
      sheet: `Product | Pieces | Price | Amount | | Product | Price
Glazed pot | 2 | =VLOOKUP(A2,F$2:G$8,2) | =B2*C2 | | Monstera | 24
Lavender | 10 | =VLOOKUP(A3,F$2:G$8,2) | =B3*C3 | | Lavender | 6.5
Box hedge | 4 | =VLOOKUP(A4,F$2:G$8,2) | =B4*C4 | | Geranium | 3.8
Monstera | 1 | =VLOOKUP(A5,F$2:G$8,2) | =B5*C5 | | Glazed pot | 22
Plant food | 3 | =VLOOKUP(A6,F$2:G$8,2) | =B6*C6 | | Olive tree | 48
Total | | | =SUM(D2:D6) | | Box hedge | 11
 | | | | | Plant food | 6.8
!format C:D #,##0.00
!format G #,##0.00
!width A 120
!width F 120`,
      goals: [
      { t: 'Every price is that of the product', f: function (s, h) { return ([22, 6.5, 11, 24, 6.8].every((p, i) => h.is('C' + (i + 2), p))); } },
      { t: 'The total of the invoice is $197.40', f: function (s, h) { return (h.near(h.v('D7'), 197.4)); } }
    ],
      hint: 'One word at the end is missing. Or use <code>XLOOKUP</code>, which always looks for the exact match.',
      solution: `C2: =VLOOKUP(A2,F$2:G$8,2,FALSE)
fill C2 to C3:C6`
    },
    {
      id: 'analysis-tickets-2',
      title: 'Ticket 2: The list that got too short',
      instructions: `<p><i>"New products aren't found any more. Omar"</i></p>
<p>Two mistakes: the range of the lookup, and a duplicate in the list. The valid price of the "Clay pot, small" is <b>$4.20</b>, since the lower entry is the newer one.</p>`,
      kind: 'sheet',
      sheet: `Product | Price | | Number | Product | Price
Clay pot, small | =XLOOKUP(A2,E$2:E$5,F$2:F$5,"not found") | | 1 | Monstera | 24
Terracotta bowl | =XLOOKUP(A3,E$2:E$5,F$2:F$5,"not found") | | 2 | Clay pot, small | 4
Monstera | =XLOOKUP(A4,E$2:E$5,F$2:F$5,"not found") | | 3 | Glazed pot | 22
Hanging basket | =XLOOKUP(A5,E$2:E$5,F$2:F$5,"not found") | | 4 | Hanging basket | 13
 | | | 5 | Terracotta bowl | 18
 | | | 6 | Clay pot, small | 4.2
!format B #,##0.00
!format F #,##0.00
!width A 140
!width E 140`,
      goals: [
      { t: 'All four prices are found, also the bowl', f: function (s, h) { return (h.is('B3', 18) && h.is('B4', 24) && h.is('B5', 13)); } },
      { t: 'The small clay pot costs $4.20', f: function (s, h) { return (h.is('B2', 4.2)); } },
      { t: 'Every product stands in the list only once', f: function (s, h) { return ((() => { const v = h.vals('E2:E9').filter((x) => x !== null && x !== ''); return v.length === 5 && new Set(v).size === 5; })()); } }
    ],
      hint: 'Clear the old entry (D3:F3) or delete it, then extend the range to row 7. A table would grow by itself.',
      solution: `clear D3:F3
B2: =XLOOKUP(A2,E$2:E$7,F$2:F$7,"not found")
fill B2 to B3:B5`
    },
    {
      id: 'analysis-tickets-3',
      title: 'Ticket 3: Too many orders',
      instructions: `<p><i>"According to the PivotTable we had 365 orders in one week. We had about 190! Milo"</i></p>
<p>The PivotTable counts the wrong thing. Change it so that it shows the number of <b>orders</b> per shop.</p>`,
      kind: 'sheet',
      sheet: `# Data
!data lines
!table Lines all
!format E #,##0.00`,
      tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-05-11' && r.date <= '2026-05-17'; }).map(function (r) { return { order_id: r.order_id, date: r.date, shop: r.shop, product: r.product, sales: r.sales }; }); } },
      play: `pivot { name: 'Orders per shop', from: 'Lines', rows: ['shop'], cols: [], values: [{ f: 'order_id', agg: 'COUNT' }] }`,
      goals: [
      { t: 'The PivotTable shows the number of different orders per shop', f: function (s, h) { return (s.pivots.some((p) => h.has(p.rows, 'shop') && p.values.some((v) => /^order_id$/i.test(v.f) && /DISTINCT/i.test(v.agg || '')))); } },
      { t: 'The wrong count is gone', f: function (s, h) { return (!s.pivots.some((p) => p.values.some((v) => /^order_id$/i.test(v.f) && (v.agg || '').toUpperCase() === 'COUNT'))); } }
    ],
      hint: 'Click the value field "Count of order_id" and choose "distinct count".',
      solution: `pivot { name: 'Orders per shop', from: 'Lines', rows: ['shop'], cols: [], values: [{ f: 'order_id', agg: 'DISTINCT COUNT' }] }`
    },
    {
      id: 'analysis-tickets-4',
      title: 'Ticket 4: The model that doesn\'t react',
      instructions: `<p><i>"I raise the postage from 6 to 8 dollars, and the profit stays the same. Ida"</i></p>
<p>Find the reason, repair it, and set the postage in <code>B4</code> to <b>8</b>.</p>`,
      kind: 'sheet',
      sheet: `Plant box | per month
Price | 27
Customers | 90
Postage | 6
Plants and box | 11.5
Cost per box | 17.5
Income | =B2*B3
Costs | =B3*B6
Profit | =B7-B8
!format B2 #,##0.00
!format B4:B6 #,##0.00
!format B7:B9 #,##0
!width A 150
!input B2:B5`,
      goals: [
      { t: 'The cost per box is a formula again', f: function (s, h) { return (h.is('B6', '=B4+B5')); } },
      { t: 'With $8 of postage, the profit is $675', f: function (s, h) { return (h.v('B4') === 8 && h.near(h.v('B9'), 675)); } }
    ],
      hint: 'Which cell between postage and profit contains no formula?',
      solution: `B6: =B4+B5
B4: 8`
    },
    {
      id: 'analysis-tickets-5',
      title: 'Ticket 5: Thousands and dollars',
      instructions: `<p><i>"According to this, the fourth shop would pay for itself within a day."</i></p>
<p>One input has a unit that doesn't fit the others. Correct it, and write the unit of every input into column C.</p>`,
      kind: 'sheet',
      sheet: `Input | Value | Unit
Opening costs | 30
Sales per month | 15400
Margin | 56%
Rent and staff per month | 6400
.
Profit per month | =B3*B4-B5
Months until paid back | =B2/B7
!format B2:B3 #,##0
!format B4 0%
!format B5 #,##0
!format B7 #,##0
!format B8 0.0
!width A 200
!width C 140
!input B2:C5`,
      goals: [
      { t: 'The opening costs are given in dollars', f: function (s, h) { return (h.v('B2') === 30000); } },
      { t: 'It takes about 13.5 months', f: function (s, h) { return (h.near(h.v('B8'), 30000 / 2224, 0.05)); } },
      { t: 'Every input has a unit', f: function (s, h) { return ([2, 3, 4, 5].every((r) => String(h.v('C' + r) || '').trim().length > 0)); } }
    ],
      hint: '"30" was meant as 30 thousand.',
      solution: `B2: 30000
C2: dollars
C3: dollars per month
C4: share of sales
C5: dollars per month`
    }
  ],
  quiz: [
    { q: 'A lookup shows "not found", although you can see the number 9 in both lists. What is it?', options: ['The list isn\'t sorted', 'In one list the 9 is a number, in the other a text', '9 is too small', 'XLOOKUP only finds names'], answer: 1, explain: 'They look the same and are different things to the program.' },
    { q: 'You change an input, and the result stays the same. What do you look for?', options: ['A second input', 'A typed number that stands where a formula should be', 'A wrong format', 'A slow computer'], answer: 1, explain: 'Follow the chain from the input to the result, cell by cell.' },
    { q: '"The project pays for itself within a day." What is your first thought?', options: ['Great news', 'The margin is too low', 'A unit doesn\'t fit, for example thousands and dollars', 'The month has too many days'], answer: 2, explain: 'Results that are off by a factor of 1,000 are nearly always about units.' }
  ],
  project:
  {
    id: 'analysis-tickets-p',
    title: 'The inherited workbook',
    instructions: `<p>You take over the bonus sheet for the team. <b>Three</b> things are wrong. Tess says that the total of the bonuses should be <b>$1,102.00</b>.</p>
<ul><li><code>C</code>: the sales come from the table on the right.</li><li><code>D</code>: the rate comes from the bands: from $0 2%, from $5,000 3%, from $10,000 4%.</li><li><code>E</code>: the bonus.</li></ul>`,
    kind: 'sheet',
    sheet: `Name | Number | Sales | Rate | Bonus | | Number | Sales | | From | Rate
Ana | 7 | =XLOOKUP(B2,G$2:G$6,H$2:H$6) | =XLOOKUP(C2,J$2:J$4,K$2:K$4,,1) | =C2*D2 | | 3 | 4600 | | 0 | 2%
Bo | 3 | =XLOOKUP(B3,G$2:G$6,H$2:H$6) | =XLOOKUP(C3,J$2:J$4,K$2:K$4,,1) | =C3*D3 | | 5 | 10000 | | 5000 | 3%
Cem | 5 | =XLOOKUP(B4,G$2:G$6,H$2:H$6) | =XLOOKUP(C4,J$2:J$4,K$2:K$4,,1) | =C4*D4 | | 7 | 8200 | | 10000 | 4%
Dora | 9 | =XLOOKUP(B5,G$2:G$6,H$2:H$6) | =XLOOKUP(C5,J$2:J$4,K$2:K$4,,1) | 164 | | '9 | 9100
Eli | 2 | =XLOOKUP(B6,G$2:G$6,H$2:H$6) | =XLOOKUP(C6,J$2:J$4,K$2:K$4,,1) | =C6*D6 | | 2 | 4550
Total | | =SUM(C2:C6) | | =SUM(E2:E6)
!format C #,##0
!format D 0%
!format E #,##0.00
!format H #,##0
!format K 0%`,
    goals: [
    { t: 'Dora is found: all sales are numbers', f: function (s, h) { return (h.v('C5') === 9100); } },
    { t: 'The right band for everybody', f: function (s, h) { return ([0.03, 0.02, 0.04, 0.03, 0.02].every((x, i) => h.near(h.v('D' + (i + 2)), x, 1e-9))); } },
    { t: 'Every bonus is a formula', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('E' + r, '=C' + r + '*D' + r))); } },
    { t: 'The total is $1,102.00', f: function (s, h) { return (h.near(h.v('E7'), 1102)); } }
  ],
    hint: 'Dora\'s number is a text in the table on the right. In XLOOKUP, <code>1</code> means "exact or next larger", and <code>-1</code> "exact or next smaller".',
    solution: `G5: 9
D2: =XLOOKUP(C2,J$2:J$4,K$2:K$4,,-1)
fill D2 to D3:D6
E5: =C5*D5`
  }
});
