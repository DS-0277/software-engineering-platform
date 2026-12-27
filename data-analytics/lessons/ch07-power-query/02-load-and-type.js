window.LESSONS.push({
  id: 'load-and-type',
  title: 'Loading and typing',
  summary: 'Sources, headers, data types and the way a country writes.',
  sections: [
    {
      heading: 'The first three steps are always the same',
      html: `
<p>Whatever you load, the beginning is alike:</p>
<ol><li><b>Source.</b> A file, a folder, a database, a web address.</li><li><b>Headers.</b> Often the names of the columns stand in the first row of the data. "First row as headers" lifts them up.</li><li><b>Types.</b> Each column gets a data type: text, whole number, decimal number, date, true/false.</li></ol>
<p>Power Query does steps 2 and 3 by itself if it can, and guesses the types from the first 200 rows. That is convenient, and it is the most common reason for a query that breaks later: in row 201 stands an "n/a".</p>
`
    },
    {
      heading: 'What a type changes',
      html: `
<p>A type isn't a format. It decides what can be done with a column:</p>
<div class="tbl"><table><tr><th>Type</th><th>Sign</th><th>Good for</th><th>Careful</th></tr><tr><td>Text</td><td>ABC</td><td>names, order numbers, postcodes</td><td><code>"10"</code> comes before <code>"9"</code> when sorting</td></tr><tr><td>Whole number</td><td>123</td><td>pieces, counts</td><td>rounds decimals</td></tr><tr><td>Decimal number</td><td>1.2</td><td>weights, rates</td><td>tiny differences when adding</td></tr><tr><td>Fixed decimal</td><td>$</td><td>money</td><td>four decimal places at most</td></tr><tr><td>Date</td><td>calendar</td><td>days</td><td>needs to know the way of writing</td></tr><tr><td>True/False</td><td>T/F</td><td>yes or no</td><td></td></tr></table></div>
<p>A postcode or a phone number stays <b>text</b>, even if it consists of digits. You will never add up postcodes, and a leading zero would disappear.</p>
<p>If a value can't be converted, the cell shows <b>Error</b>. The row stays, the other cells stay. The error isn't the problem, it is the message: here is something you didn't expect. Click it and read which value it was.</p>
`
    },
    {
      heading: 'The way of writing: the locale',
      html: `
<p><code>03/06/2026</code> is 3 June in London and 6 March in New York. <code>1.234</code> is one thousand two hundred and thirty-four in Vienna and a bit more than one in Boston. The file doesn't say which one it is.</p>
<p>That is why there is the type <b>using locale</b>: "read this column as a date, written the British way". In M it is the last part of the step:</p>
<p><code>Table.TransformColumnTypes(Headers, {{"Date", type date}}, "en-GB")</code></p>
<p>Without it, the computer's own setting counts. Then the query works for you and gives your colleague in another country something else, without an error.</p>
<div class="home-box"><b>In the real tool</b><p>In <b>Excel</b>: Data, Get Data, From File, From Text/CSV, then <i>Transform Data</i>. On a <b>Mac</b> the query editor is there too, with fewer sources. In <b>Power BI Desktop</b> (Windows): Home, Get data. The locale is found with a right click on the column: <i>Change Type</i>, <i>Using Locale</i>. The guessed types can be switched off under Options, <i>Data Load</i>.</p></div>
`,
      tip: 'Always set the locale yourself for dates and decimal numbers from files. It costs one click and saves the worst kind of mistake: the one that you can\'t see.'
    }
  ],
  exercises: [
    {
      id: 'load-and-type-1',
      title: 'The online orders of June',
      instructions: `<p>The web shop exports with British dates. Load the file properly:</p>
<ol><li>Headers, then types: <code>ordered</code> as a date, <b>written the British way</b>; <code>pieces</code> as a whole number; <code>amount</code> as a decimal number.</li><li><code>postcode</code> must stay text: the leading zeros are part of it.</li><li>Two cells in <code>amount</code> turn into an error. Look at them, and replace errors with <code>null</code> (<b>Transform</b>, tick <code>amount</code>, <i>Errors become null</i>).</li></ol>`,
      kind: 'query',
      queries: {
      'Online': `let
    Source = Csv.Document(File.Contents("online-june.csv"))
in
    Source`
    },
      src: function (FERN) { var L = FERN.orderList('2026-06-01', '2026-06-30').filter(function (o) { return o.shop === 'Online'; }).slice(0, 60), d = function (s) { return s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }; return { files: { 'online-june.csv': 'order_id,ordered,postcode,pieces,amount\n' + L.map(function (o, i) { return [o.order_id, d(o.date), '0' + (4100 + (i * 37) % 800), o.pieces, i === 17 ? 'n/a' : i === 44 ? '-' : o.amount.toFixed(2)].join(','); }).join('\n') } }; },
      goals: [
      { t: '<code>ordered</code> is a date, and all orders are from June', f: function (s, h) { return (h.ok('Online') && h.is('Online', 'ordered', 'date') && h.rows('Online').every((r) => /^2026-06/.test(r.ordered))); } },
      { t: '<code>pieces</code> is a whole number', f: function (s, h) { return (h.ok('Online') && h.is('Online', 'pieces', 'whole')); } },
      { t: '<code>postcode</code> still begins with 0', f: function (s, h) { return (h.ok('Online') && h.has('Online', 'postcode') && h.rows('Online').every((r) => /^0\d{4}$/.test(r.postcode))); } },
      { t: '<code>amount</code> is a number without errors, with two empty cells', f: function (s, h) { return (h.ok('Online') && h.is('Online', 'amount', ['number', 'currency']) && h.errors('Online') === 0 && h.rows('Online').filter((r) => r.amount === null).length === 2); } }
    ],
      ask: [
      { q: 'What would have happened to 03/06/2026 with the American way of writing?', options: [['An error', 'Only days over 12 give an error, because there is no month 13.'], ['It would have become 6 March, without any message', 'And 13/06 would be an error. Half wrong and half broken.'], ['It would have stayed a text', 'Not if the column gets the type date.']], answer: 1 }
    ],
      hint: 'Set the type of <code>ordered</code> by itself, with <i>United Kingdom</i>. The numbers are written with a point, so set them without a locale.',
      solution: `// Query Online
let
    Source = Csv.Document(File.Contents("online-june.csv")),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Dates = Table.TransformColumnTypes(Headers, {{"ordered", type date}}, "en-GB"),
    Numbers = Table.TransformColumnTypes(Dates, {{"pieces", Int64.Type}, {"amount", type number}}),
    #"n/a is empty" = Table.ReplaceErrorValues(Numbers, {{"amount", null}})
in
    #"n/a is empty"`
    },
    {
      id: 'load-and-type-2',
      title: 'The type decides',
      instructions: `<p>After loading, the query guesses that <code>customer_id</code> is a decimal number and that <code>phone</code> is a whole number. What do you change?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both to decimal numbers, to be safe.', why: 'Then the zero of the phone number is gone as well.' },
      { text: 'phone to text. customer_id to whole number or text, but the same in every table.', why: 'Keys must have the same type everywhere, or nothing will match when you merge.' },
      { text: 'Both to true/false.', why: 'That would lose everything.' },
      { text: 'Nothing, both consist of digits.', why: 'Phone numbers lose their leading zero, and "+44" becomes an error.' }
    ],
      answer: 1,
      explain: 'Ask: will I ever calculate with it? If not, text is safe.'
    }
  ],
  quiz: [
    { q: 'Why should a postcode be loaded as text?', options: ['Text needs less space', 'A leading zero would disappear, and nobody calculates with it', 'Numbers can\'t be sorted', 'Because it is short'], answer: 1, explain: '04109 as a number is 4109, and that is another place or none at all.' },
    { q: 'A cell shows "Error" after changing the type. What is this?', options: ['The whole row is lost', 'The file is damaged', 'The value in this cell couldn\'t be converted', 'The query must be written again'], answer: 2, explain: 'Click it. The message names the value.' },
    { q: 'What does the locale of a type step decide?', options: ['The language of the menus', 'In which currency is calculated', 'How dates and decimal numbers in the text are read', 'Where the file lies'], answer: 2, explain: 'Set it yourself. Otherwise the setting of each computer decides.' }
  ],
  project:
  {
    id: 'load-and-type-p',
    title: 'A price list from two worlds',
    instructions: `<p>The supplier Lindqvist sends a price list. It has two lines of text on top, prices with a decimal comma, a date with points, and a last line "Total articles: 5".</p>
<p>Build the query from nothing but the source. At the end there must be <b>5 rows</b> with <code>product</code> (text), <code>price</code> (number), <code>valid_from</code> (date) and <code>pack</code> (whole number), without errors, and without empty cells.</p>`,
    kind: 'query',
    queries: {
    'Prices': `let
    Source = Csv.Document(File.Contents("lindqvist.csv"), [Delimiter = ";"])
in
    Source`
  },
    files: { 'lindqvist.csv': 'Lindqvist AB;;;\nPrices for partners;;;\nproduct;price;valid_from;pack\nLavender;2,45;01.07.2026;12\nRosemary;2,10;01.07.2026;12\nThyme;1,95;15.07.2026;24\nOlive tree;26,80;01.07.2026;1\nFig tree;19,50;15.08.2026;1\nTotal articles: 5;;;' },
    goals: [
    { t: 'Five rows with the right names', f: function (s, h) { return (h.ok('Prices') && h.count('Prices') === 5 && h.has('Prices', ['product', 'price', 'valid_from', 'pack'])); } },
    { t: 'The prices add up to 52.80', f: function (s, h) { return (h.ok('Prices') && h.has('Prices', 'price') && h.near(h.sum('Prices', 'price'), 52.8)); } },
    { t: 'The dates are dates: the fig tree is valid from 15 August', f: function (s, h) { return (h.ok('Prices') && h.find('Prices', { product: 'Fig tree' }).valid_from === '2026-08-15'); } },
    { t: '<code>pack</code> is a whole number, and there is no error', f: function (s, h) { return (h.ok('Prices') && h.is('Prices', 'pack', 'whole') && h.errors('Prices') === 0); } }
  ],
    hint: 'First remove 2 rows from the top and 1 from the bottom, then the headers, then the types with the German way of writing.',
    solution: `// Query Prices
let
    Source = Csv.Document(File.Contents("lindqvist.csv"), [Delimiter = ";"]),
    #"Without the letterhead" = Table.Skip(Source, 2),
    #"Without the footer" = Table.RemoveLastN(#"Without the letterhead", 1),
    Headers = Table.PromoteHeaders(#"Without the footer", [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {{"product", type text}, {"price", type number}, {"valid_from", type date}, {"pack", Int64.Type}}, "de-DE")
in
    Typed`
  }
});
