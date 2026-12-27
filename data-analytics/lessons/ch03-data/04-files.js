window.LESSONS.push({
  id: 'files',
  title: 'Files and encodings',
  summary: 'CSV, Excel and JSON, separators, and broken characters.',
  sections: [
    {
      heading: 'A CSV file is only text',
      html: `
<p>Most data travels as a <b>CSV</b> file: plain text, one line per row, with a separator between the cells.</p>
<p>Nothing in this file says what kind a column is, which separator is used or what <code>01.03.</code> means. The program that opens it has to guess. These are the things it guesses wrong:</p>
<ul><li><b>The separator.</b> Comma, semicolon or tab. If it is wrong, everything lands in one column.</li><li><b>The decimal sign.</b> <code>24,00</code> is 24 in Germany and 2,400 for an American program.</li><li><b>The date.</b> <code>01.03.</code> is 1 March, <code>01/03/</code> can be 3 January.</li><li><b>Quotation marks.</b> <code>"Clay pot, small"</code> is one cell, although it contains a comma.</li><li><b>The encoding</b>: which letters the bytes stand for.</li></ul>
`,
      examples: [
        { caption: 'prices.csv, seen in a text editor', noRun: true, lang: 'text', code: `product;price;valid_from
Monstera;24,00;01.03.2026
"Clay pot, small";4,00;01.03.2026` }
      ]
    },
    {
      heading: 'Why "Café" turns into "CafÃ©"',
      html: `
<p>A computer stores numbers, not letters. An <b>encoding</b> is the table that says which numbers mean which letter. Almost everything today uses <b>UTF-8</b>. Older programs use others, such as Windows-1252.</p>
<p>If a file was written with one table and is read with another, letters without accents survive, and the rest breaks:</p>
<div class="tbl"><table><tr><th>You see</th><th>Written as</th><th>Read as</th></tr><tr><td><code>CafÃ©</code></td><td>UTF-8</td><td>Windows-1252</td></tr><tr><td><code>Caf�</code></td><td>Windows-1252</td><td>UTF-8</td></tr></table></div>
<p>The first can be repaired by reading the file again with the right encoding. In the second case, the sign � often means that the letter is lost once the file has been saved. So: go back to the original file, don't replace letters by hand.</p>
`
    },
    {
      heading: 'Excel files and JSON',
      html: `
<p><b>Excel files</b> (.xlsx) know the kind of every cell and can hold several sheets. In return they bring surprises: titles above the table, merged cells, hidden rows, totals in the middle of the data, colours with a meaning.</p>
<p><b>JSON</b> is what programs send each other. It can hold things inside of things: an order with a list of products.</p>
<p>To turn it into a table you must decide on the grain again. One row per order loses the products. One row per line repeats the order number and the shop. Usually the second is right.</p>
<div class="home-box"><b>In the real tool</b><p>In <b>Excel</b> and <b>Power BI</b>, the import window from Text/CSV has three settings on top: <i>File Origin</i> (the encoding, choose 65001: Unicode UTF-8), <i>Delimiter</i> and <i>Data Type Detection</i>. In <b>Google Sheets</b> you find separator and locale under File, Import and File, Settings.</p></div>
`,
      examples: [
        { caption: 'One order as JSON', noRun: true, lang: 'json', code: `{ "order_id": 10412, "shop": "Mill Lane",
  "lines": [ { "product": "Lavender", "quantity": 4 },
             { "product": "Clay pot, small", "quantity": 4 } ] }` }
      ],
      tip: 'Open every new CSV file in a text editor first and look at ten lines. You see the separator, the decimal sign and the date in one glance.'
    }
  ],
  exercises: [
    {
      id: 'files-1',
      title: 'From one column to a clean list',
      instructions: `<p>The supplier's file arrived with everything in one column, because the separator is a semicolon. Below is the code of the import. Change two things in the formula of the step <code>Source</code>:</p>
<ol><li><code>Delimiter</code> must be <code>";"</code>.</li><li>The columns must then get the right kinds: the step <code>Typed</code> reads <code>Price</code> as a number the way Austria writes it, <code>"de-AT"</code>.</li></ol>
<p>Click <b>M code</b>, change the text, and watch the table.</p>`,
      kind: 'query',
      queries: {
      'Prices': `let
    Source = Csv.Document(File.Contents("prices.csv"), [Delimiter = ","]),
    Headers = Table.PromoteHeaders(Source)
in
    Headers`
    },
      files: { 'prices.csv': 'Product;Price;Valid from\nMonstera;24,00;01.03.2026\n"Clay pot, small";4,20;01.03.2026\nCafé table;61,50;15.04.2026\nOlive tree;48,00;15.04.2026' }, view: 'code',
      goals: [
      { t: 'The table has three columns', f: function (s, h) { return (h.ok('Prices') && h.cols('Prices').length === 3); } },
      { t: '<code>Price</code> is a number, and the four prices add up to 137.70', f: function (s, h) { return (h.ok('Prices') && Math.abs(h.sum('Prices', 'Price') - 137.7) < 0.001); } },
      { t: '<code>Valid from</code> is a date: the first is 1 March', f: function (s, h) { return (h.ok('Prices') && h.rows('Prices')[0]['Valid from'] === '2026-03-01'); } }
    ],
      hint: 'Add a step before <code>in</code>: <code>Typed = Table.TransformColumnTypes(Headers, {{"Price", type number}, {"Valid from", type date}}, "de-AT")</code>. Then write <code>Typed</code> below <code>in</code>, and a comma behind the step <code>Headers</code>.',
      solution: `// Query Prices
let
    Source = Csv.Document(File.Contents("prices.csv"), [Delimiter = ";"]),
    Headers = Table.PromoteHeaders(Source),
    Typed = Table.TransformColumnTypes(Headers, {{"Price", type number}, {"Valid from", type date}}, "de-AT")
in
    Typed`
    },
    {
      id: 'files-2',
      title: 'What went wrong?',
      instructions: `<p>You opened a file and something looks strange. What is the reason?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Separator', 'Decimal sign', 'Date', 'Encoding'],
      items: [
      { text: 'All data stands in the first column', bucket: 'Separator', why: 'The program was looking for commas.' },
      { text: '"Clay pot" stands under Product and "small" under Price', bucket: 'Separator', why: 'The comma inside of the name was taken as a separator, since the quotation marks are missing.' },
      { text: 'A small pot costs $420', bucket: 'Decimal sign', why: '<code>4,20</code> was read with a comma for thousands.' },
      { text: 'The spring campaign started on 3 January', bucket: 'Date', why: '01.03. was read the American way.' },
      { text: 'A customer is called MÃ¼ller', bucket: 'Encoding', why: 'UTF-8 was read as Windows-1252.' },
      { text: '"Caf�" stands in the list of suppliers', bucket: 'Encoding', why: 'Windows-1252 was read as UTF-8.' }
    ]
    }
  ],
  quiz: [
    { q: 'All data of a CSV file stands in the first column. What do you change?', options: ['The encoding', 'The separator', 'The decimal sign', 'The name of the file'], answer: 1, explain: 'The program looked for a comma, but the file uses a semicolon or a tab.' },
    { q: 'A list shows "Ã©" instead of "é". What is the best repair?', options: ['Replace the signs by hand', 'Delete the rows', 'Import the original file again, with the right encoding (UTF-8)', 'Write all names without accents'], answer: 2, explain: 'By hand you always forget one. The original file is still fine.' },
    { q: 'An order in JSON contains three products. How many rows does it become, if you want to know which products sell?', options: ['One', 'Three, with the order number repeated in each', 'Four', 'That can\'t be done'], answer: 1, explain: 'One row is then one product in one order.' }
  ],
  project:
  {
    id: 'files-p',
    title: 'A letter to the supplier',
    instructions: `<p>Every month Kiln & Co send a price list, and every month something else is broken: once semicolons, once commas, sometimes a title on top, dates in three forms, and this time "Å" instead of an accent.</p>
<p>Write a short, friendly message that describes <b>exactly</b> how the file should look from now on. Seven points are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your message', placeholder: 'Hello ..., so that your prices are in our system on the same day, ...', rows: 4 }],
    checklist: ['Separator, decimal sign and form of the date are fixed', 'The encoding is named', 'First line = names of the columns, nothing above and nothing below', 'The names and the order of the columns stay the same', 'There is a small example', 'The message is friendly and says what is in it for them'],
    model: `<p>Hello Jonas,</p>
<p>so that your new prices are in our system on the same day, we would be glad to get the list in the same form every month:</p>
<ol><li>A CSV file, saved as <b>UTF-8</b>, with a <b>comma</b> as the separator.</li><li>The first line holds the names of the columns, always these: <code>article_no,product,price,valid_from</code>.</li><li>No title above it, no totals or notes below it.</li><li>Prices with a <b>point</b>, without a currency sign and without a sign for thousands: <code>1250.00</code>.</li><li>Dates as year, month, day: <code>2026-03-01</code>.</li><li>Text that contains a comma stands in quotation marks: <code>"Clay pot, small"</code>.</li><li>File name: <code>prices_2026-03.csv</code>.</li></ol>
<p>Example: <code>K-104,"Clay pot, small",4.20,2026-03-01</code></p>
<p>If one of these is difficult for you, tell me. Thank you!</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
