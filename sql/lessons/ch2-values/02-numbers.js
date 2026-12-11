window.LESSONS.push({
  id: 'numbers',
  title: 'Working with Numbers',
  summary: 'Whole-number and decimal division, rounding, ABS, CEIL and FLOOR, remainders, powers, and why money needs exact numbers.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Integers and decimals',
      html: `
        <p>SQL keeps two kinds of numbers apart:</p>
        <ul>
          <li><b>Integers</b> (whole numbers): <code>3</code>, <code>-12</code>, <code>2024</code>. Types: <code>INTEGER</code>, <code>BIGINT</code>.</li>
          <li><b>Decimals</b>: <code>8.99</code>, <code>0.5</code>. Types: <code>NUMERIC(10,2)</code> (exact) and <code>REAL</code> / <code>DOUBLE PRECISION</code> (fast but approximate).</li>
        </ul>
        <p>When both sides of <code>/</code> are integers, the answer is an integer and the fraction is <b>thrown away</b> (not rounded). <code>7 / 2</code> is <code>3</code>, and <code>-7 / 2</code> is <code>-3</code>.</p>`,
      examples: [
        { code: sql`SELECT 7 / 2 AS int_div,
       7.0 / 2 AS dec_div,
       7 * 1.0 / 2 AS also_dec,
       CAST(7 AS NUMERIC) / 2 AS cast_dec;` }
      ]
    },
    {
      heading: 'The averaging trap',
      html: `
        <p>Integer division hides in everyday questions. "What share of our books are out of stock?" The obvious query gives 0:</p>
        <pre>SELECT 2 / 20;   -- 0, not 0.1</pre>
        <p>Multiply by <code>1.0</code> (or by <code>100.0</code> for a percentage) <b>before</b> dividing.</p>`,
      examples: [
        { code: sql`SELECT 2 / 20 AS wrong, 2 * 100.0 / 20 AS percent;` },
        { caption: 'Pages per year of age of the book, for a few books:', code: sql`SELECT title, pages, 2025 - published AS age,
       ROUND(pages * 1.0 / (2025 - published), 2) AS pages_per_year
FROM books
WHERE published IS NOT NULL
LIMIT 5;` }
      ]
    },
    {
      heading: 'Rounding: ROUND, CEIL, FLOOR',
      html: `
        <table class="tbl">
          <tr><th>Function</th><th>Does</th><th>Example → result</th></tr>
          <tr><td><code>ROUND(x)</code></td><td>to the nearest whole number</td><td><code>ROUND(2.5)</code> → 3</td></tr>
          <tr><td><code>ROUND(x, n)</code></td><td>to n decimal places</td><td><code>ROUND(8.987, 2)</code> → 8.99</td></tr>
          <tr><td><code>CEIL(x)</code></td><td>up to the next whole number</td><td><code>CEIL(4.1)</code> → 5</td></tr>
          <tr><td><code>FLOOR(x)</code></td><td>down</td><td><code>FLOOR(4.9)</code> → 4</td></tr>
          <tr><td><code>ABS(x)</code></td><td>drop the minus sign</td><td><code>ABS(-3)</code> → 3</td></tr>
        </table>
        <p>CEIL is perfect for "how many boxes / pages / trips do I need?": 45 books in boxes of 10 need <code>CEIL(45 / 10.0)</code> = 5 boxes.</p>`,
      examples: [
        { code: sql`SELECT ROUND(8.987, 2) AS r2, ROUND(8.5) AS r0, CEIL(45 / 10.0) AS boxes, FLOOR(4.9) AS f, ABS(-3) AS a;` }
      ]
    },
    {
      heading: 'Remainders, powers and roots',
      html: `
        <ul>
          <li><code>a % b</code> is the remainder: <code>17 % 5</code> = 2. Even numbers have <code>n % 2 = 0</code>.</li>
          <li><code>POWER(a, b)</code> is a to the power b; <code>SQRT(x)</code> is the square root.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT id, title FROM books WHERE id % 2 = 0 ORDER BY id LIMIT 5;` },
        { code: sql`SELECT POWER(2, 10) AS kib, SQRT(144) AS root;` }
      ]
    },
    {
      heading: 'Money needs exact numbers',
      html: `
        <p><code>REAL</code> and <code>DOUBLE PRECISION</code> store numbers in binary, like a calculator, so some decimals cannot be stored exactly. <code>0.1 + 0.2</code> becomes <code>0.30000000000000004</code>. Tiny errors like this add up across millions of payments. (The result grid in this course rounds long decimals to 12 significant digits so they stay readable, but the tiny error is still there, as the example shows.)</p>
        <p>For money use <code>NUMERIC(p, s)</code> (also called <code>DECIMAL</code>): <i>p</i> digits in total, <i>s</i> of them after the point. <code>NUMERIC(10,2)</code> holds up to 99,999,999.99 exactly. The Bookshop's prices are <code>NUMERIC(10,2)</code>.</p>
        <div class="callout only-sqlite"><span class="engine-tag sqlite">SQLite</span> is relaxed about types: it stores a NUMERIC column's decimals as REAL, so tiny errors can still appear. Many SQLite apps store money as whole <b>cents</b> in an INTEGER column (899 instead of 8.99) to be exact.</div>
        <div class="callout only-postgres"><span class="engine-tag postgres">PostgreSQL</span> treats a literal like <code>0.1</code> as an exact NUMERIC, so <code>0.1 + 0.2</code> is exactly 0.3. Cast to <code>DOUBLE PRECISION</code> to see the binary error.</div>`,
      examples: [
        { code: { sqlite: sql`SELECT 0.1 + 0.2 = 0.3 AS is_equal,
       printf('%!.20g', 0.1 + 0.2) AS all_the_digits,
       (0.1 + 0.2) - 0.3 AS tiny_error;`, postgres: sql`SELECT 0.1 + 0.2 = 0.3 AS exact_equal,
       CAST(0.1 AS DOUBLE PRECISION) + CAST(0.2 AS DOUBLE PRECISION) = 0.3 AS float_equal,
       CAST(CAST(0.1 AS DOUBLE PRECISION) + CAST(0.2 AS DOUBLE PRECISION) AS TEXT) AS float_digits;` } }
      ],
      tip: 'Never compare decimals from REAL columns with <code>=</code>. Compare with a small tolerance, <code>ABS(a - b) &lt; 0.0001</code>, or use NUMERIC.'
    },
    {
      heading: 'NULL and dividing by zero',
      html: `
        <p>Any arithmetic with NULL gives NULL. Dividing by zero is different on each engine:</p>
        <ul>
          <li class="only-sqlite"><span class="engine-tag sqlite">SQLite</span> quietly returns NULL for <code>x / 0</code>.</li>
          <li class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> stops with the error "division by zero".</li>
        </ul>
        <p>Write it so it is safe everywhere: <code>x / NULLIF(y, 0)</code> (Lesson 1.6).</p>`,
      examples: [
        { code: sql`SELECT title, price, stock, ROUND(price / NULLIF(stock, 0), 2) AS safe
FROM books
WHERE stock < 2;` }
      ]
    }
  ],
  mistakes: [
    'Dividing two integers and expecting a decimal: <code>count / total</code> gives 0. Write <code>count * 1.0 / total</code>.',
    'Storing money in REAL / FLOAT columns. Use NUMERIC, or whole cents in an INTEGER.',
    'Thinking ROUND only rounds up. CEIL rounds up, FLOOR rounds down, ROUND goes to the nearest.',
    'Dividing by a column that can be 0. Wrap it in NULLIF(col, 0).'
  ],
  recap: [
    'Integer / integer drops the fraction. Multiply by 1.0 first to get a decimal.',
    '<code>ROUND(x, n)</code>, <code>CEIL</code>, <code>FLOOR</code>, <code>ABS</code>, <code>%</code>, <code>POWER</code>, <code>SQRT</code>.',
    'Binary floats are approximate; money belongs in NUMERIC (or integer cents).',
    'Protect divisions with NULLIF(y, 0).'
  ],
  exercises: [
    {
      id: 'num-percent',
      title: 'Discount percentage',
      instructions: `<p>Each order item has a <code>unit_price</code>. Show <code>id</code>, <code>unit_price</code>, and the <code>percent</code> that the unit price is of <b>20</b>, as a decimal rounded to 1 place (for example 8.99 is 45.0 percent of 20). Only items with <code>quantity</code> of 2 or more, sorted by id.</p>`,
      starter: sql`SELECT id, unit_price
FROM order_items
WHERE quantity >= 2
ORDER BY id;`,
      hint: 'ROUND(unit_price * 100.0 / 20, 1) AS percent',
      solution: sql`SELECT id, unit_price, ROUND(unit_price * 100.0 / 20, 1) AS percent
FROM order_items
WHERE quantity >= 2
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'num-boxes',
      title: 'How many boxes?',
      instructions: `<p>Books ship in boxes of <b>6</b>. For every book with stock, show <code>title</code>, <code>stock</code> and <code>boxes</code>: the number of boxes needed to ship all the stock (a part-full box still counts). Only books with <code>stock &gt; 0</code>, most boxes first, then by title.</p>`,
      starter: sql`SELECT title, stock, stock / 6 AS boxes
FROM books
WHERE stock > 0
ORDER BY boxes DESC, title;`,
      hint: 'stock / 6 drops the fraction. Use CEIL(stock / 6.0).',
      solution: sql`SELECT title, stock, CEIL(stock / 6.0) AS boxes
FROM books
WHERE stock > 0
ORDER BY boxes DESC, title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'num-price-band',
      title: 'Price rounded to the nearest pound',
      instructions: `<p>Show <code>title</code>, <code>price</code> and <code>rounded</code>: the price rounded to the nearest whole number. Leave out books without a price. Sort by price, then title.</p>`,
      starter: sql`SELECT title, price
FROM books
WHERE price IS NOT NULL
ORDER BY price, title;`,
      hint: 'ROUND(price) AS rounded',
      solution: sql`SELECT title, price, ROUND(price) AS rounded
FROM books
WHERE price IS NOT NULL
ORDER BY price, title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'num-even-pages',
      title: 'Odd page counts',
      instructions: `<p>Printers prefer an even number of pages. Show the <code>title</code> and <code>pages</code> of books with an <b>odd</b> page count, sorted by pages.</p>`,
      starter: sql`SELECT title, pages
FROM books
ORDER BY pages;`,
      hint: 'An odd number has remainder 1 when divided by 2: WHERE pages % 2 = 1',
      solution: sql`SELECT title, pages
FROM books
WHERE pages % 2 = 1
ORDER BY pages;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What is <code>9 / 4</code> on SQLite or PostgreSQL?', options: ['2.25', '2', '3', 'An error'], answer: 1, explain: 'Integer division drops the fraction.' },
    { q: 'Which gives 2.25?', options: ['9 / 4', '9 * 1.0 / 4', 'ROUND(9 / 4)', 'CEIL(9 / 4)'], answer: 1, explain: 'Making one side a decimal first gives a decimal answer.' },
    { q: 'What is <code>CEIL(10 / 4.0)</code>?', options: ['2', '2.5', '3', '4'], answer: 2, explain: '10 / 4.0 is 2.5, and CEIL rounds up to 3.' },
    { q: 'Which type is best for prices?', options: ['REAL', 'DOUBLE PRECISION', 'NUMERIC(10,2)', 'TEXT'], answer: 2, explain: 'NUMERIC stores decimals exactly.' },
    { q: 'What is <code>17 % 5</code>?', options: ['3', '2', '3.4', '85'], answer: 1, explain: '17 = 3 × 5 + 2, so the remainder is 2.' }
  ],
  project: {
    id: 'num-reorder-cost',
    title: 'Project: Reorder cost',
    instructions: `<p>The supplier sells books to the shop at <b>60% of our price</b>, in packs of <b>5</b>. For every book with a price and fewer than <b>5</b> in stock, work out:</p>
      <ul>
        <li><code>title</code></li>
        <li><code>need</code>: how many copies to reach a stock of 10 (<code>10 - stock</code>)</li>
        <li><code>packs</code>: packs to order to get at least that many</li>
        <li><code>cost</code>: packs × 5 × 60% of the price, rounded to 2 decimals</li>
      </ul>
      <p>Sort by cost, highest first.</p>`,
    starter: sql`SELECT title, 10 - stock AS need
FROM books
WHERE price IS NOT NULL AND stock < 5;`,
    hint: 'packs = CEIL((10 - stock) / 5.0); cost = ROUND(CEIL((10 - stock) / 5.0) * 5 * price * 0.6, 2)',
    solution: sql`SELECT title,
       10 - stock AS need,
       CEIL((10 - stock) / 5.0) AS packs,
       ROUND(CEIL((10 - stock) / 5.0) * 5 * price * 0.6, 2) AS cost
FROM books
WHERE price IS NOT NULL AND stock < 5
ORDER BY cost DESC;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add a final row total using what you learn in Chapter 3 (SUM).']
  }
});
