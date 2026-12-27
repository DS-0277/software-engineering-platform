window.LESSONS.push({
  id: 'money-basics',
  title: 'Money basics',
  summary: 'Revenue, discounts, returns, cost, gross margin, profit.',
  sections: [
    {
      heading: 'From the price tag to profit',
      html: `
<p>One sale isn't one number, but a staircase going down. For the first half of 2026 at Fern & Field:</p>
<div class="tbl"><table><tr><th></th><th>Dollars</th><th></th></tr><tr><td>At list price</td><td>106,846</td><td>everything as if without a discount</td></tr><tr><td>− discounts</td><td>749</td><td></td></tr><tr><td>= <b>Sales</b> (revenue)</td><td>106,097</td><td>what customers paid</td></tr><tr><td>− returns</td><td>3,336</td><td>money that went back</td></tr><tr><td>= <b>Net sales</b></td><td>102,761</td><td></td></tr><tr><td>− cost of goods</td><td>43,999</td><td>what we paid for the plants and pots</td></tr><tr><td>= <b>Gross profit</b></td><td>58,762</td><td></td></tr><tr><td>− wages, rent, electricity, advertising</td><td></td><td></td></tr><tr><td>= <b>Operating profit</b></td><td></td><td>what remains</td></tr></table></div>
<p>When somebody says "sales", ask: before or after discounts? Before or after returns? With or without tax?</p>
`
    },
    {
      heading: 'Margin and markup',
      html: `
<p>Two percentages that everyone mixes up. A Monstera costs us $11.50 and is sold for $24.</p>
<ul><li><b>Gross margin</b> = profit ÷ <b>price</b> = 12.50 ÷ 24 = <b>52%</b></li><li><b>Markup</b> = profit ÷ <b>cost</b> = 12.50 ÷ 11.50 = <b>109%</b></li></ul>
<p>A markup of 100% is a margin of 50%. The margin can never be above 100%.</p>
<p><b>Averages of margins</b> must be weighted: total profit ÷ total sales, never the average of the percentages.</p>
`
    },
    {
      heading: 'What a discount really costs',
      html: `
<p>20% off a product with a 52% margin: the price falls from $24.00 to $19.20, the profit from $12.50 to $7.70. That is <b>38% less profit</b> per piece. To earn as much as before, you must sell 62% more pieces.</p>
<p><code>needed growth = old profit per piece / new profit per piece − 1</code></p>
`,
      tip: 'Sales pay nobody\'s wages. When you report sales, put the gross profit beside them.'
    }
  ],
  exercises: [
    {
      id: 'money-basics-1',
      title: 'The staircase per product',
      instructions: `<p>Five products of the first half-year. The price is what customers paid on average.</p>
<ol><li><code>E2:E6</code>: profit per piece. <code>F2:F6</code>: margin. <code>G2:G6</code>: markup.</li><li><code>D8</code>, <code>H8</code>: pieces in total, and gross profit in total (<code>H2:H6</code> first: gross profit per product).</li><li><code>F8</code>: the margin of all five <b>together</b>.</li></ol>`,
      kind: 'sheet',
      sheet: `Product | Price | Cost | Pieces | Profit per piece | Margin | Markup | Gross profit
Monstera | 23.86 | 11.5 | 227 | | | |
Glazed pot | 24.4 | 9.9 | 185 | | | |
Lavender | 6.44 | 2.4 | 909 | | | |
Plant food | 6.79 | 2 | 535 | | | |
Moth orchid | 20.81 | 10.9 | 209 | | | |
.
Total | | | | | | |
!format B2:C6 0.00
!format E2:E6 0.00
!format F2:G8 0%
!format H2:H8 #,##0
!width A 120
!input D8
!input E2:H6
!input F8
!input H8`,
      goals: [
      { t: 'Profit per piece', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('E' + r, '=B' + r + '-C' + r))); } },
      { t: 'Margin and markup', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('F' + r, '=(B' + r + '-C' + r + ')/B' + r) && h.is('G' + r, '=(B' + r + '-C' + r + ')/C' + r))); } },
      { t: 'Pieces and gross profit in total', f: function (s, h) { return (h.is('D8', '=SUM(D2:D6)') && h.is('H8', '=SUMPRODUCT(B2:B6-C2:C6,D2:D6)', { within: 0.01 })); } },
      { t: 'The margin of all five together', f: function (s, h) { return (h.is('F8', '=SUMPRODUCT(B2:B6-C2:C6,D2:D6)/SUMPRODUCT(B2:B6,D2:D6)', { within: 0.0001 })); } }
    ],
      hint: 'For <code>F8</code>: gross profit in total divided by sales in total, which is <code>SUMPRODUCT(B2:B6, D2:D6)</code>.',
      solution: `E2: =B2-C2
fill E2 to E3:E6
F2: =E2/B2
fill F2 to F3:F6
G2: =E2/C2
fill G2 to G3:G6
H2: =E2*D2
fill H2 to H3:H6
D8: =SUM(D2:D6)
H8: =SUM(H2:H6)
F8: =H8/SUMPRODUCT(B2:B6,D2:D6)`
    },
    {
      id: 'money-basics-2',
      title: 'Which product to push?',
      instructions: `<p>Ida has room for one product in the shop window. Tulip bulbs: margin 62%, profit per piece $3.40. Olive tree: margin 44%, profit per piece $21. Both would sell about ten more pieces a week.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Tulip bulbs, since the margin is higher', why: 'Ten pieces bring $34.' },
      { text: 'The olive tree: ten pieces bring $210', why: 'Dollars pay the rent, not percentages. The margin helps when money or space for the goods is short.' },
      { text: 'Both equally', why: 'Work out ten pieces each.' },
      { text: 'The cheaper one', why: 'Cheap alone says nothing.' }
    ],
      answer: 1,
      explain: 'Percent compares products, dollars pay bills.'
    }
  ],
  quiz: [
    { q: 'Cost $10, price $15. How high is the margin?', options: ['50%', '33%', '5%', '67%'], answer: 1, explain: '5 / 15. The markup would be 50%.' },
    { q: 'Shop A: margin 60%, sales 1,000. Shop B: margin 40%, sales 9,000. Together?', options: ['50%', '42%', '100%', '24%'], answer: 1, explain: '(600 + 3,600) / 10,000.' },
    { q: 'What is "revenue" without a further note?', options: ['Always after returns', 'Not clear: ask about discounts, returns and tax', 'The same as profit', 'The cash in the till'], answer: 1, explain: 'Three companies, three definitions.' }
  ],
  project:
  {
    id: 'money-basics-p',
    title: 'Is the sale worth it?',
    instructions: `<p>Ida plans "20% off all pots" for a month. In a normal month, 400 pots are sold at an average of $15, costing $6.</p>
<ol><li><code>C2:C6</code>: calculate the month with the discount, if just as many are sold (pieces, price, sales, cost, gross profit).</li><li><code>C8</code>: how many pieces must be sold for the same gross profit as in the normal month? Round up.</li><li><code>C9</code>: the growth in pieces in percent that this needs.</li><li><code>B11</code>: your advice in one sentence.</li></ol>`,
    kind: 'sheet',
    sheet: ` | Normal | With 20% off
Pieces | 400 |
Price | 15 |
Sales | =B2*B3 |
Cost of goods | =B2*6 |
Gross profit | =B4-B5 |
.
Pieces needed | |
Growth needed | |
.
Advice |
!format B3:C3 0.00
!format B4:C6 #,##0
!format C9 0%
!width A 140
!width B 120
!width C 120
!input C2:C6
!input C8:C9
!input B11`,
    goals: [
    { t: 'The month with the discount', f: function (s, h) { return (h.v('C2') === 400 && h.is('C3', 12) && h.is('C4', 4800) && h.is('C5', 2400) && h.is('C6', 2400)); } },
    { t: 'The pieces needed', f: function (s, h) { return (h.is('C8', 600)); } },
    { t: 'The growth in percent', f: function (s, h) { return (h.is('C9', 0.5)); } },
    { t: 'Your advice, with a number', f: function (s, h) { return (String(h.v('B11')).length > 25 && /\d/.test(String(h.v('B11')))); } }
  ],
    hint: 'Per piece, $9 profit becomes $6. <code>=ROUNDUP(B6/(C3-6), 0)</code>',
    solution: `C2: =B2
C3: =B3*0.8
C4: =C2*C3
C5: =C2*6
C6: =C4-C5
C8: =ROUNDUP(B6/(C3-6),0)
C9: =C8/B2-1
B11: Only if we expect at least 50% more pots to be sold. Test it in one shop first.`
  }
});
