window.LESSONS.push({
  id: 'duplicates',
  title: 'Duplicates',
  summary: 'Exact and near copies, and choosing which one to keep.',
  sections: [
    {
      heading: 'What counts as double?',
      html: `
<p>Two rows are only duplicates if they stand for the <b>same thing</b>. That depends on the grain:</p>
<ul><li>The same customer twice in <code>orders</code>: normal. Somebody ordered twice.</li><li>The same order number twice in <code>orders</code>: a duplicate, since one row is one order.</li><li>The same order number twice in <code>order_lines</code>: normal, two products.</li></ul>
<p>So first name the <b>key</b>: which columns together may appear only once? Then count: <code>=COUNTIFS(A:A, A2, B:B, B2)</code> shows for each row how often its key occurs.</p>
<p>How do duplicates come about? A file loaded twice. A click on "Send" twice. Two systems merged. A join that multiplies rows (Chapter 8).</p>
`
    },
    {
      heading: 'Exact copies and near copies',
      html: `
<p><b>Exact copies</b> agree in all columns. Keep one, remove the rest. In Excel: Data, Remove Duplicates.</p>
<p><b>Near copies</b> are harder: "Ruth Banks, Saltmarsh" and "R. Banks, Saltmarsh", or the same customer with an old and a new address. Here you need two decisions:</p>
<ol><li><b>Are they the same?</b> The same e-mail or phone number is good evidence. The same name alone isn't.</li><li><b>Which one stays?</b> The newest? The one with the most filled fields? The one that has orders? Write the rule down before you look at the individual cases.</li></ol>
<p>"Remove Duplicates" always keeps the <b>first</b> row. So sort before you do it, so that the best row stands on top.</p>
`,
      tip: 'Before you remove anything, mark it. A column "duplicate: yes" can be checked and undone. A deleted row can\'t.'
    }
  ],
  exercises: [
    {
      id: 'duplicates-1',
      title: 'Who is here twice?',
      instructions: `<p>Two lists of customers were put together. The key is the <b>e-mail address</b>, but some are written with capital letters or spaces.</p>
<ol><li><code>F</code>: the clean e-mail address: <code>LOWER(TRIM(...))</code>.</li><li><code>G</code>: how often this address occurs in column F.</li><li>Sort the table so that the <b>newest</b> entry comes first (column <code>updated</code>, descending).</li><li>Press <b>Rows, columns</b>, remove duplicates by column <code>F</code>. 9 customers must be left.</li></ol>`,
      kind: 'sheet',
      sheet: `id | name | email | town | updated | clean | times
1 | Ruth Banks | ruth.banks@example.com | Saltmarsh | 2024-03-11
2 | Theo Marsh | theo.marsh@example.com | Oakford | 2025-08-02
3 | Nora Field | Nora.Field@example.com | Westbury | 2024-10-19
4 | Sam Okoro | sam.okoro@example.com | Oakford | 2026-01-07
5 | R. Banks | RUTH.BANKS@example.com | Westbury | 2026-04-30
6 | Lena Holt | lena.holt@example.com | Saltmarsh | 2025-02-14
7 | Max Orley | max.orley@example.com | Elmhurst | 2025-12-01
8 | Nora Field | nora.field@example.com  | Westbury | 2026-02-22
9 | Ivy Chen | ivy.chen@example.com | Northcote | 2024-06-05
10 | Ben Adler | ben.adler@example.com | Saltmarsh | 2025-05-28
11 | Theo Marsh | theo.marsh@example.com | Oakford | 2025-08-02
12 | Kim Soto | kim.soto@example.com | Oakford | 2026-05-16
!format E d mmm yyyy
!width A 40
!width B 110
!width C 200
!width E 110
!width F 200
!width G 60
!input F2:G13`,
      tools: ['sort', 'filter', 'rows', 'clean', 'values'],
      goals: [
      { t: 'The addresses are clean', f: function (s, h) { return (h.all('F2:F10', (v) => typeof v === 'string' && v === v.toLowerCase().trim() && /@/.test(v))); } },
      { t: 'Nine customers are left, each address once', f: function (s, h) { return (h.last() === 10 && new Set(h.vals('F2:F10')).size === 9); } },
      { t: 'For Ruth Banks, the newest entry stayed (Westbury)', f: function (s, h) { return ((() => { for (let r = 2; r <= 10; r++) if (h.v('F' + r) === 'ruth.banks@example.com') return h.v('D' + r) === 'Westbury'; return false; })()); } },
      { t: 'For Nora Field, too', f: function (s, h) { return ((() => { for (let r = 2; r <= 10; r++) if (h.v('F' + r) === 'nora.field@example.com') return h.v('A' + r) === 8; return false; })()); } }
    ],
      hint: 'Fill F and G down first, then sort <code>A1:G13</code> by E, descending, then remove duplicates by F.',
      solution: `F2: =LOWER(TRIM(C2))
fill F2 to F3:F13
G2: =COUNTIF(F$2:F$13,F2)
fill G2 to G3:G13
sort A1:G13 by E desc
dedupe A1:G13 by F`
    },
    {
      id: 'duplicates-2',
      title: 'Twins or typing error?',
      instructions: `<p>In the orders you find two rows with the same customer, the same product, the same amount and the same minute, but different order numbers. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Keep both and forget about it.', why: 'If it happens 200 times, the sales are too high.' },
      { text: 'Delete all customers with two orders on one day.', why: 'Many people really do order twice.' },
      { text: 'Delete one of them, it is surely a double click.', why: 'Probably. But if both were paid and sent, the sales are real.' },
      { text: 'Look at whether both were paid and delivered, count how often it happens, and ask the people of the online shop.', why: 'The order number says two orders. Only the payment can tell whether that is true.' }
    ],
      answer: 3,
      explain: 'The key says they are different. The content says they are the same. In such a case only the source can decide.'
    }
  ],
  quiz: [
    { q: 'In a table where one row is one product in one order, order 10412 appears twice. Is that a duplicate?', options: ['Yes, always', 'Only if the same product appears twice as well', 'No, never', 'Only if the customer is the same'], answer: 1, explain: 'The key of this table is order and product together.' },
    { q: '"Remove Duplicates" keeps which row?', options: ['The newest', 'The longest', 'The first one from the top', 'A random one'], answer: 2, explain: 'So sort first, so that the row you want to keep stands on top.' },
    { q: 'Two customers are called Kim Soto and live in the same town. What proves that they are the same person?', options: ['The same name', 'The same town', 'The same e-mail address or phone number', 'Nothing can'], answer: 2, explain: 'Names repeat. In a small town, too.' }
  ],
  project:
  {
    id: 'duplicates-p',
    title: 'A file loaded twice',
    instructions: `<p>Tess wonders why June is so good. Somebody loaded the file of 13 June twice, and there are real second purchases that look similar.</p>
<p>One row is one product in one order, so the key is <b>order and product</b>.</p>
<ol><li><code>F2:F16</code>: how often this pair of order and product occurs: <code>COUNTIFS</code>.</li><li><code>I2</code>: the sales as they stand there now. <code>I3</code>: the number of rows that are too many.</li><li>Remove the duplicates by <code>Order</code> and <code>Product</code>. Then <code>I4</code>: the correct sales. Write <code>I2</code> and <code>I3</code> as <b>numbers</b> before you remove anything, since the formulas would change.</li></ol>`,
    kind: 'sheet',
    sheet: `Order | Day | Product | Pieces | Sales | Times | | Question | Answer
26301 | 2026-06-12 | Lavender | 4 | 26 | | | Sales before
26302 | 2026-06-12 | Olive tree | 1 | 48 | | | Rows too many
26310 | 2026-06-13 | Hydrangea | 2 | 32 | | | Sales after
26310 | 2026-06-13 | Potting soil 20 l | 1 | 8
26311 | 2026-06-13 | Hydrangea | 2 | 32
26312 | 2026-06-13 | Watering can | 1 | 19.5
26313 | 2026-06-13 | Pothos | 3 | 28.5
26310 | 2026-06-13 | Hydrangea | 2 | 32
26310 | 2026-06-13 | Potting soil 20 l | 1 | 8
26311 | 2026-06-13 | Hydrangea | 2 | 32
26312 | 2026-06-13 | Watering can | 1 | 19.5
26313 | 2026-06-13 | Pothos | 3 | 28.5
26320 | 2026-06-14 | Hydrangea | 2 | 32
26321 | 2026-06-14 | Mini cactus | 6 | 27
26321 | 2026-06-14 | Clay pot, small | 6 | 24
!format B d mmm
!format E #,##0.00
!format I2 #,##0.00
!format I4 #,##0.00
!width C 140
!width H 130
!input F2:F16
!input I2:I4`,
    tools: ['sort', 'filter', 'rows', 'values'],
    goals: [
    { t: 'The sales and the surplus rows before the cleaning', f: function (s, h) { return (h.near(h.v('I2'), 397) && h.v('I3') === 5); } },
    { t: 'Ten rows are left, no pair twice', f: function (s, h) { return ((() => { const a = h.vals('A2:A30'), c = h.vals('C2:C30'), k = a.map((x, i) => x === null ? null : x + '|' + c[i]).filter(Boolean); return k.length === 10 && new Set(k).size === 10; })()); } },
    { t: 'The correct sales as a formula', f: function (s, h) { return (h.is('I4', 277)); } }
  ],
    ask: [
    { q: 'Why wasn\'t it enough to compare product, pieces and sales?', options: [['Because sales aren\'t unique', 'Right, but it isn\'t the reason: even all three together aren\'t a key.'], ['The order 26311 is the same purchase as 26310, only by another customer', 'Two people can each buy two hydrangeas on one day. Only the order number separates them.'], ['Because the formula would be too long', 'Three conditions are no problem.']], answer: 1 }
  ],
    hint: '<code>=COUNTIFS(A$2:A$16, A2, C$2:C$16, C2)</code>. The rows that are too many: the number of rows minus the number of different pairs.',
    solution: `F2: =COUNTIFS(A$2:A$16,A2,C$2:C$16,C2)
fill F2 to F3:F16
I2: 397
I3: 5
dedupe A1:F16 by A, C
I4: =SUM(E2:E11)`
  }
});
