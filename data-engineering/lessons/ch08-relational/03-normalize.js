// Data Engineering · Chapter 8 · Normalization
window.LESSONS.push({
  id: "normalize",
  title: "Normalization from 1NF to BCNF",
  summary: "Functional dependencies, update, insert and delete anomalies, and the normal forms (1NF, 2NF, 3NF, BCNF) that remove them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>An order spreadsheet became a database table: one row per order with the customer's name, city and the product's price copied in. When a customer moves, some rows get the new city and others keep the old one. When the only order of a customer is deleted, the customer disappears. A new customer cannot be added until they order something. These are <b>anomalies</b>, and they come from storing the same fact in many places.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>functional dependency</b> <code>A → B</code> means: knowing A determines B. <code>customer_id → city</code>; <code>product → price</code>. Normalization stores each fact once, in a table whose key determines it:</p><ul><li><b>1NF</b>: every value is atomic (no lists or repeating groups), and rows have a key.</li><li><b>2NF</b>: 1NF, and no column depends on only part of a composite key. In <code>order_lines(order_id, product_id, quantity, product_name)</code>, product_name depends only on product_id: move it out.</li><li><b>3NF</b>: 2NF, and no non-key column depends on another non-key column. In <code>orders(order_id, customer_id, city)</code>, city depends on customer_id: move it to customers.</li><li><b>BCNF</b>: for every dependency A → B, A is a key. It fixes rare cases 3NF allows when there are overlapping candidate keys.</li></ul><p>The usual summary for 3NF: every non-key column depends on "the key, the whole key, and nothing but the key".</p><p>In the diorama, make three everyday changes in a flat table and a normalized one.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Normalizing is decomposition: split a table into smaller ones that can be joined back without losing or inventing rows (a <b>lossless join</b>), and keep every dependency enforceable within one table where possible.</p><p>BCNF example: a tutoring table <code>(student, subject, tutor)</code> where each tutor teaches one subject (<code>tutor → subject</code>) and each student has one tutor per subject. Key: (student, subject). tutor is not a key, but determines subject, so the table is 3NF but not BCNF. Split into <code>(tutor, subject)</code> and <code>(student, tutor)</code>.</p><p>Higher forms (4NF for independent multi-valued facts, 5NF for join dependencies) matter rarely in practice. OLTP systems usually aim for 3NF or BCNF; analytical models deliberately denormalize (chapter 9).</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Six orders in one wide table (36 values) vs customers, products and orders (33 values).</p><ul><li>Ana moves: 3 rows to update in the wide table; update only the latest and two rows still say Lyon. Normalized: one row.</li><li>Delete order o6: Cy disappears from the wide table; normalized keeps Cy.</li><li>Add Dee with no orders: impossible without a fake order in the wide table; one row in customers when normalized.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Repeated facts drift apart. Find customers that appear in history with more than one region. (Here it is intended history, but the same query finds contradictions in a flat table.)</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Normalization is design, not a feature; tools help you check it. Profiling (<code>COUNT(DISTINCT …)</code> grouped by a candidate determinant) reveals dependencies. Data quality tools such as Great Expectations, Soda and dbt tests can assert that one column determines another. ORMs (Django, Rails, SQLAlchemy) encourage normalized models with foreign keys.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Copying descriptive fields</b> (names, prices, cities) into transaction tables.</li><li><b>Confusing history with duplication</b>: the price at the time of an order is a different fact from the current price, and belongs on the order line.</li><li><b>Over-splitting</b> into dozens of tiny tables nobody can query.</li><li><b>Normalizing analytical models</b> that are meant to be read, not updated.</li><li><b>Skipping keys</b>, without which no normal form holds.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>List functional dependencies before creating tables.</li><li>Aim for 3NF or BCNF in OLTP databases.</li><li>Store facts that must be remembered as of a moment (order price) on the event row.</li><li>Denormalize only with a reason and a way to keep copies in sync.</li><li>Use views to give readers a convenient flat shape.</li></ol>`
    }
  ],
  recap: [
    "A functional dependency A → B: A determines B.",
    "Anomalies come from storing a fact more than once.",
    "1NF atomic values; 2NF whole key; 3NF nothing but the key.",
    "BCNF: every determinant is a key.",
    "Historical values (price at order time) are separate facts."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "normalize-updates",
      title: "Rows to update",
      instructions: "<p>A flat orders table holds 2 million orders from 50,000 customers, evenly spread. A customer changes their phone number. How many rows must change in the flat table?</p>",
      unit: "rows",
      answer: 40,
      range: [40, 40],
      steps: "2,000,000 ÷ 50,000 = 40 orders per customer, so 40 rows. Normalized: 1 row in customers.",
      hint: "Orders per customer."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "normalize-nf",
      title: "Which normal form is broken?",
      instructions: "<p>Each table breaks one normal form. Which?</p>",
      buckets: ["1NF", "2NF", "3NF"],
      items: [
        { text: "students(id, name, phone_numbers = '555-1, 555-2')", bucket: "1NF", why: "A list in one value." },
        { text: "order_lines(order_id, product_id, qty, product_name), key (order_id, product_id)", bucket: "2NF", why: "product_name depends on part of the key." },
        { text: "employees(id, dept_id, dept_name)", bucket: "3NF", why: "dept_name depends on dept_id, a non-key column." },
        { text: "orders(id, item1, item2, item3)", bucket: "1NF", why: "A repeating group." }
      ],
      hint: "Lists, partial keys, or non-key dependencies?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "normalize-price",
      title: "Price on the order line?",
      instructions: "<p>A reviewer says storing <code>unit_price</code> on order_lines duplicates products.price and breaks 3NF. Is that right?</p>",
      options: [
        { text: "Yes: always read the price from products", why: "Old orders would change when prices change." },
        { text: "Yes: remove products.price", why: "The catalogue needs a current price." },
        { text: "No: the price paid at order time is a different fact from today's price, and must be kept", why: "Correct. It depends on the order line, not only on the product." }
      ],
      answer: 2,
      hint: "Does the price of an old order change when the catalogue changes?"
    }
  ],
  quiz: [
    { q: "What is an update anomaly?", options: ["A slow update", "A failed backup", "Changing a repeated fact in some rows but not others"], answer: 2, explain: "Contradictions." },
    { q: "3NF removes dependencies of non-key columns on:", options: ["The primary key", "Other non-key columns", "Nothing"], answer: 1, explain: "Nothing but the key." },
    { q: "2NF matters for tables with:", options: ["No keys", "One column", "Composite keys"], answer: 2, explain: "Partial dependencies." },
    { q: "What does 1NF require?", options: ["Foreign keys", "Indexes", "Atomic values and no repeating groups"], answer: 2, explain: "One value per cell." },
    { q: "BCNF requires that every determinant is:", options: ["A foreign key", "NULL", "A candidate key"], answer: 2, explain: "Stricter than 3NF." },
    { q: "A deletion anomaly is:", options: ["Deleting too slowly", "A missing index", "Losing unrelated facts when deleting a row"], answer: 2, explain: "Customer vanishes with their last order." }
  ],
  project: {
    id: "normalize-project",
    title: "Normalize a sales spreadsheet",
    kind: "decision",
    instructions: "<p>A spreadsheet has columns: invoice_no, invoice_date, customer_name, customer_email, customer_city, product_code, product_name, category, unit_price, quantity, salesperson, salesperson_region. Normalize it to 3NF.</p>",
    prompts: [
      { label: "The functional dependencies you see.", rows: 4 },
      { label: "Your tables, keys and foreign keys.", rows: 4 }
    ],
    checklist: ["Customers, products, salespeople and invoices separated.", "Invoice lines with (invoice, product) and quantity.", "Price paid kept on invoice lines.", "Region on salespeople, not invoices.", "Keys and foreign keys named."],
    model: "<p>Dependencies: customer_email → name, city; product_code → name, category, current price; salesperson → region; invoice_no → date, customer, salesperson; (invoice_no, product_code) → quantity, unit_price paid. Tables: customers(id, email UNIQUE, name, city), products(code PK, name, category_id FK, list_price), categories(id, name), salespeople(id, name, region), invoices(invoice_no PK, invoice_date, customer_id FK, salesperson_id FK), invoice_lines(invoice_no FK, product_code FK, quantity, unit_price, PK (invoice_no, product_code)).</p>",
    hint: "Ask what each column depends on.",
    stretch: ["Is your design in BCNF? Why?"]
  }
});
