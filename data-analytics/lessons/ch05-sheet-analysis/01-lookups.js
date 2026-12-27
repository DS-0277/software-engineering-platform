window.LESSONS.push({
  id: 'lookups',
  title: 'Looking things up',
  summary: 'XLOOKUP, INDEX with MATCH, and VLOOKUP in old files.',
  sections: [
    {
      heading: 'Two lists, one question',
      html: `
<p>The orders contain the product, but not its supplier. The supplier stands in the list of products. You need a function that goes to another list, finds the right row and brings something back.</p>
<p><code>=XLOOKUP(what to look for, where to look, what to bring back, if not found)</code></p>
<p><code>=XLOOKUP(B2, Products[product], Products[supplier], "unknown")</code></p>
<p>Read it aloud: "Look for B2 in the column product, and bring me the supplier of the same row." It looks for an <b>exact</b> match, and the last part says what to show if there is none.</p>
`
    },
    {
      heading: 'Three things that go wrong',
      html: `
<p><b>Not found.</b> <code>#N/A</code> nearly always means that two texts look alike and aren't: a space at the end, <code>Hydrangea </code> instead of <code>Hydrangea</code>, or the number 105 looked up in a list of texts.</p>
<p><b>Found twice.</b> A lookup takes the <b>first</b> match and says nothing about the second. If the product list contains the clay pot twice with different prices, you get the upper one, by chance. Before you look up, check that the search column has no duplicates: <code>=ROWS(list)-ROWS(UNIQUE(list))</code> must be 0.</p>
<p><b>The nearest instead of the exact.</b> Old formulas sometimes end with <code>TRUE</code> or with nothing at all. Then they bring back <i>something close</i>, and it looks like a result.</p>
`
    },
    {
      heading: 'What you will meet in old files',
      html: `
<div class="tbl"><table><tr><th>Function</th><th>Meaning</th><th>Weak point</th></tr><tr><td><code>VLOOKUP(B2, D:F, 3, FALSE)</code></td><td>look for B2 in the <b>first</b> column of D:F, bring the 3rd</td><td>the 3 is wrong as soon as somebody inserts a column. Can't look to the left</td></tr><tr><td><code>INDEX(F:F, MATCH(B2, D:D, 0))</code></td><td><code>MATCH</code> finds the row, <code>INDEX</code> takes the value out of it</td><td>longer, but safe</td></tr><tr><td><code>XLOOKUP(B2, D:D, F:F)</code></td><td>the same in one function</td><td>needs Excel 2021 or later, or Google Sheets</td></tr></table></div>
<p>Always write <code>FALSE</code> in <code>VLOOKUP</code> and <code>0</code> in <code>MATCH</code>. Without them, both look for the nearest value.</p>
<p>The nearest is sometimes what you want: for <b>bands</b>, such as discounts by amount. <code>=XLOOKUP(D2, limits, rates, , -1)</code> finds the exact limit or the next smaller one.</p>
`,
      tip: 'After every lookup, count the ones that weren\'t found: <code>=COUNTIF(E:E, "unknown")</code>. If it isn\'t 0, clean first and calculate afterwards.'
    }
  ],
  exercises: [
    {
      id: 'lookups-1',
      title: 'Who supplies it?',
      instructions: `<p>Seven products are running low. Bring the supplier and the phone number to each of them, so that Omar can order.</p>
<ol><li><code>B2</code>: the supplier from the table <code>Products</code>. Not found: <code>"unknown"</code>.</li><li><code>C2</code>: the phone number from the table <code>Suppliers</code>, looked up with the supplier in <code>B2</code>. Not found: <code>"none"</code>.</li><li>Fill down to row 8. Two products aren't found. Correct their names in column A.</li></ol>`,
      kind: 'sheet',
      sheet: `# Order
Product | Supplier | Phone
Lavender
Glazed pot
Olive tree
Hydrangeea
Pothos
Plant  stand
Box hedge
!width A 140
!width B 130
!width C 130
!input B2:C8
# Products
!data products
!table Products all
# Suppliers
supplier | phone
Fernhill | 555 0142
Greenway | 555 0117
Kiln & Co | 555 0190
Lindqvist | 555 0163
Rosewood | 555 0108
!table Suppliers all
!width A 130`,
      tools: ['sheets'], data: { products: function () { return FERN.tables().products.map(function (p) { return { product: p.product, category: p.category, supplier: p.supplier, price: p.price }; }); } },
      goals: [
      { t: 'All suppliers are found', f: function (s, h) { return (['Fernhill', 'Kiln & Co', 'Lindqvist', 'Greenway', 'Fernhill', 'Kiln & Co', 'Rosewood'].every((t, i) => h.v('Order!B' + (i + 2)) === t && /LOOKUP|MATCH/i.test(h.f('Order!B' + (i + 2))))); } },
      { t: 'All phone numbers are found', f: function (s, h) { return (['555 0142', '555 0190', '555 0163', '555 0117', '555 0142', '555 0190', '555 0108'].every((t, i) => h.v('Order!C' + (i + 2)) === t && /LOOKUP|MATCH/i.test(h.f('Order!C' + (i + 2))))); } },
      { t: 'A product that doesn\'t exist would show "unknown"', f: function (s, h) { return (/unknown/i.test(h.f('Order!B2'))); } }
    ],
      hint: '<code>=XLOOKUP(A2, Products[product], Products[supplier], "unknown")</code> and <code>=XLOOKUP(B2, Suppliers[supplier], Suppliers[phone], "none")</code>',
      solution: `B2: =XLOOKUP(A2,Products[product],Products[supplier],"unknown")
C2: =XLOOKUP(B2,Suppliers[supplier],Suppliers[phone],"none")
fill B2:C2 to B3:C8
A5: Hydrangea
A7: Plant stand`
    },
    {
      id: 'lookups-2',
      title: 'Discounts in bands',
      instructions: `<p>Large orders get a discount: from $100 5%, from $250 8%, from $500 12%. Below $100 there is none. Look the rate up in the table of bands on the right.</p>
<ol><li><code>B2</code>: the rate, with "exact or next smaller" (the fifth part of <code>XLOOKUP</code> is <code>-1</code>).</li><li><code>C2</code>: the price after the discount.</li><li>Fill down.</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Rate | To pay | | From | Rate
99.90 | | | | 0 | 0%
100 | | | | 100 | 5%
249 | | | | 250 | 8%
250 | | | | 500 | 12%
640 | | |
38 | | |
!format A2:A7 $#,##0.00
!format C $#,##0.00
!format B 0%
!format E $#,##0
!format F 0%
!input B2:C7`,
      goals: [
      { t: 'The right rate for every order', f: function (s, h) { return ([0, 0.05, 0.05, 0.08, 0.12, 0].every((x, i) => h.near(h.v('B' + (i + 2)), x, 1e-9) && h.f('B' + (i + 2))[0] === '=')); } },
      { t: 'The price after the discount', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.is('C' + r, '=A' + r + '*(1-B' + r + ')'))); } },
      { t: 'The rates come from the table, not from an IF', f: function (s, h) { return (/LOOKUP|MATCH/i.test(h.f('B2'))); } }
    ],
      ask: [
      { q: 'Why is the table better than <code>=IFS(A2&gt;=500, 12%, ...)</code>?', options: [['It is faster', 'You wouldn\'t notice.'], ['Anybody can see and change the bands without touching a formula', 'Next year there may be a band from $1,000: one more row.'], ['IFS can\'t do that', 'It can. It only hides the rules inside of the formula.']], answer: 1 }
    ],
      hint: '<code>=XLOOKUP(A2, E$2:E$5, F$2:F$5, , -1)</code>',
      solution: `B2: =XLOOKUP(A2,E$2:E$5,F$2:F$5,,-1)
C2: =A2*(1-B2)
fill B2:C2 to B3:C7`
    },
    {
      id: 'lookups-3',
      title: 'The price from the wrong row',
      instructions: `<p>A sheet contains <code>=VLOOKUP(A2, Prices!A:C, 3)</code>. For most products the price is right, for some it is that of another product. There are no errors. What is it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'VLOOKUP can\'t handle texts.', why: 'It can, very well.' },
      { text: 'The price list contains typing errors.', why: 'Then some would show #N/A, if it looked for exact matches.' },
      { text: 'The 3 should be a 2.', why: 'Then all prices would be wrong.' },
      { text: 'The FALSE at the end is missing, so it takes the nearest name in the alphabet.', why: 'Without it, VLOOKUP expects a sorted list and is content with "close enough".' }
    ],
      answer: 3,
      explain: 'One missing word, and hundreds of invoices may be wrong. Search old files for it.'
    }
  ],
  quiz: [
    { q: 'A lookup finds the searched value twice in the list. What does it bring back?', options: ['Both', 'An error', 'The first one, without a message', 'The larger one'], answer: 2, explain: 'So check first that the search column has no duplicates.' },
    { q: 'What does the third part mean in <code>VLOOKUP(A2, D:H, 4, FALSE)</code>?', options: ['Look four times', 'Bring the value from the fourth column of the range D:H', 'Start in row 4', 'At most four letters may differ'], answer: 1, explain: 'If somebody inserts a column, the 4 is silently wrong. XLOOKUP doesn\'t have this problem.' },
    { q: 'When is "exact or next smaller" the right kind of match?', options: ['For names', 'For order numbers', 'For bands, such as discounts from a certain amount on', 'Always, since it never shows an error'], answer: 2, explain: '$249 belongs to the band that begins at $100.' }
  ],
  project:
  {
    id: 'lookups-p',
    title: 'From list to result',
    instructions: `<p>Omar has a list of deliveries and wants to know what they are worth. Everything you need stands in the table <code>Products</code> (sheet <b>Products</b>).</p>
<ol><li><code>D2</code>: the cost of one piece, looked up with the product number. Not found: <code>0</code> would be dangerous, so show <code>"check"</code>.</li><li><code>E2</code>: the value: pieces × cost, but an empty text if the cost isn't a number.</li><li><code>F2</code>: the name of the product.</li><li>Fill down. <code>E10</code>: the total value. <code>E11</code>: how many rows are "check".</li></ol>`,
    kind: 'sheet',
    sheet: `# Delivery
Day | Number | Pieces | Cost | Value | Product
2026-06-22 | 11 | 60
2026-06-22 | 14 | 120
2026-06-23 | 1 | 15
2026-06-23 | 73 | 20
2026-06-24 | 28 | 25
2026-06-24 | 34 | 80
2026-06-25 | 10 | 6
2026-06-26 | 8 | 18
Total value
Rows to check
!format A d mmm
!format D:E #,##0.00
!format E11 0
!width A 130
!width F 150
!input D2:F9
!input E10:E11
# Products
!data products
!table Products all`,
    tools: ['sheets'], data: { products: function () { return FERN.tables().products.map(function (p) { return { product_id: p.product_id, product: p.product, supplier: p.supplier, cost: p.cost }; }); } },
    goals: [
    { t: 'The cost of each product, and "check" for the number that doesn\'t exist', f: function (s, h) { return ([2.4, 1.3, 11.5, 'check', 5.5, 3.7, 27, 10.9].every((x, i) => h.v('Delivery!D' + (i + 2)) === x && h.f('Delivery!D' + (i + 2))[0] === '=')); } },
    { t: 'The value of each row', f: function (s, h) { return ([144, 156, 172.5, '', 137.5, 296, 162, 196.2].every((x, i) => typeof x === 'string' ? h.v('Delivery!E' + (i + 2)) === '' : h.near(h.v('Delivery!E' + (i + 2)), x))); } },
    { t: 'The name of each product', f: function (s, h) { return (h.v('Delivery!F2') === 'Lavender' && h.v('Delivery!F4') === 'Monstera' && h.v('Delivery!F9') === 'Moth orchid'); } },
    { t: 'The total value, and the number of rows to check', f: function (s, h) { return (h.is('Delivery!E10', 1264.2) && h.is('Delivery!E11', 1)); } }
  ],
    hint: '<code>=IF(ISNUMBER(D2), C2*D2, "")</code>',
    solution: `D2: =XLOOKUP(B2,Products[product_id],Products[cost],"check")
E2: =IF(ISNUMBER(D2),C2*D2,"")
F2: =XLOOKUP(B2,Products[product_id],Products[product],"check")
fill D2:F2 to D3:F9
E10: =SUM(E2:E9)
E11: =COUNTIF(D2:D9,"check")`
  }
});
