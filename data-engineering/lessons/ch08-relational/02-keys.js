// Data Engineering · Chapter 8 · Keys and integrity constraints
window.LESSONS.push({
  id: "keys",
  title: "Keys and integrity constraints",
  summary: "Primary, natural, surrogate and composite keys; foreign keys and referential actions; UNIQUE, NOT NULL and CHECK; and why the database is the last line of defence.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A finance report shows a customer that does not exist, two copies of the same order, and a refund of minus five dollars charged as a sale. Every app that writes to the database validates its input. The import script that ran last night did not. The database accepted whatever it was given.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Keys</b> identify rows:</p><ul><li>A <b>primary key</b> uniquely identifies each row and cannot be NULL.</li><li>A <b>natural key</b> comes from the business (email, ISBN, country code). A <b>surrogate key</b> is generated (an identity column, a UUID) and has no business meaning. Surrogate keys are stable when business values change; keep a UNIQUE constraint on the natural key too.</li><li>A <b>composite key</b> spans several columns, such as (student_id, course_id).</li></ul><p><b>Constraints</b> are rules the database enforces on every write, from every client:</p><ul><li><b>NOT NULL</b>: a value is required.</li><li><b>UNIQUE</b>: no two rows share the value.</li><li><b>CHECK</b>: a condition must hold, such as <code>amount &gt; 0</code>.</li><li><b>FOREIGN KEY</b>: the value must exist in the referenced table, so no orphans.</li></ul><p>In the diorama, turn constraints on and send six writes, four of them bad.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Primary keys and UNIQUE constraints are enforced with unique indexes. Foreign keys check the parent on insert and the children on parent delete; index the foreign key column, or deletes on the parent scan the whole child table.</p><p><b>Referential actions</b> decide what happens when a parent is deleted or its key changes: <code>RESTRICT</code>/<code>NO ACTION</code> (refuse), <code>CASCADE</code> (delete or update children too), <code>SET NULL</code>, <code>SET DEFAULT</code>. Cascades are convenient and dangerous: one delete can remove thousands of rows.</p><p>Constraints can be <b>deferred</b> to commit time, useful when inserting rows that reference each other. Large loads sometimes add constraints as <code>NOT VALID</code> and validate later to avoid long locks.</p><p>Analytical warehouses (Snowflake, BigQuery, Redshift) accept primary and foreign key declarations but mostly <b>do not enforce</b> them; they use them as optimizer hints. Data pipelines must test uniqueness and relationships themselves, for example with dbt tests.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Six writes: two valid orders, a retried duplicate, an order for customer 99, an amount of −5, and a second account for an existing email. With no constraints, all four bad rows are stored. Each constraint stops one: PRIMARY KEY the duplicate, FOREIGN KEY the orphan, CHECK the negative amount, UNIQUE the email. With all four, exactly the 2 good rows are stored.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find the orphans that a foreign key would have refused: orders whose customer does not exist.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>GENERATED ALWAYS AS IDENTITY</code>, <code>uuid</code> (with <code>gen_random_uuid()</code> or time-ordered UUIDv7), <code>EXCLUDE</code> constraints for non-overlapping ranges, <code>DEFERRABLE</code>. MySQL InnoDB enforces foreign keys; MyISAM does not. Warehouses: declared but unenforced keys; dbt tests <code>unique</code>, <code>not_null</code>, <code>relationships</code>, <code>accepted_values</code>.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>No primary key</b> on a table.</li><li><b>Validation only in the app</b>, skipped by scripts and imports.</li><li><b>Unindexed foreign keys</b> making parent deletes slow.</li><li><b>CASCADE deletes</b> without thinking about how far they reach.</li><li><b>Trusting warehouse key declarations</b> to block duplicates.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Every table gets a primary key.</li><li>Use surrogate keys, plus UNIQUE on natural keys.</li><li>Declare NOT NULL, CHECK and FOREIGN KEY constraints in OLTP databases.</li><li>Index foreign key columns.</li><li>In warehouses, test keys in the pipeline.</li></ol>`
    }
  ],
  recap: [
    "Primary keys identify rows uniquely.",
    "Surrogate keys are stable; natural keys still need UNIQUE.",
    "Foreign keys prevent orphans.",
    "CHECK, NOT NULL and UNIQUE enforce rules for every client.",
    "Warehouses rarely enforce keys: test them."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "keys-uuid",
      title: "Key storage",
      instructions: "<p>A table has 500 million rows. A UUID key is 16 bytes and a BIGINT is 8 bytes. How many GB more does the UUID key column take, ignoring index overhead? (1 GB = 1,000,000,000 bytes.)</p>",
      unit: "GB",
      answer: 4,
      range: [4, 4],
      steps: "8 extra bytes × 500 million = 4,000,000,000 bytes = 4 GB, and the same again in every index and foreign key that copies it.",
      hint: "Extra bytes per row × rows."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "keys-which",
      title: "Which constraint stops it?",
      instructions: "<p>Match each bad write to the constraint that blocks it.</p>",
      buckets: ["PRIMARY KEY or UNIQUE", "FOREIGN KEY", "CHECK", "NOT NULL"],
      items: [
        { text: "A second user with the same username", bucket: "PRIMARY KEY or UNIQUE", why: "Duplicate value." },
        { text: "An order line for product 777, which does not exist", bucket: "FOREIGN KEY", why: "Orphan reference." },
        { text: "A discount of 150%", bucket: "CHECK", why: "Range rule." },
        { text: "An invoice with no customer at all", bucket: "NOT NULL", why: "Missing required value." }
      ],
      hint: "Duplicate, missing parent, rule, or missing value?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "keys-natural",
      title: "Email as primary key?",
      instructions: "<p>A team wants to use customers' email address as the primary key. What is the main risk?</p>",
      options: [
        { text: "Emails are too short", why: "Length is not the issue." },
        { text: "Primary keys cannot be text", why: "They can." },
        { text: "Emails change, and every foreign key that copies it must change too", why: "Correct. Use a surrogate key with UNIQUE(email)." }
      ],
      answer: 2,
      hint: "What happens when someone changes email?"
    }
  ],
  quiz: [
    { q: "What does a foreign key prevent?", options: ["References to rows that do not exist", "Duplicate rows", "NULL values"], answer: 0, explain: "No orphans." },
    { q: "A surrogate key is:", options: ["A generated key with no business meaning", "An email address", "A composite of all columns"], answer: 0, explain: "Identity or UUID." },
    { q: "Why are database constraints better than app checks alone?", options: ["They are faster to write", "They apply to every client, including scripts", "They replace backups"], answer: 1, explain: "Last line of defence." },
    { q: "What does ON DELETE CASCADE do?", options: ["Refuses the delete", "Sets children to NULL", "Deletes child rows when the parent is deleted"], answer: 2, explain: "Can reach far." },
    { q: "Do most cloud warehouses enforce primary keys?", options: ["Yes, always", "Only on Sundays", "No, they are mostly hints"], answer: 2, explain: "Test them in pipelines." },
    { q: "Why index foreign key columns?", options: ["SQL requires it", "To save space", "So parent deletes and joins do not scan the child table"], answer: 2, explain: "Faster checks." }
  ],
  project: {
    id: "keys-project",
    title: "Constrain a payments schema",
    kind: "decision",
    instructions: "<p>Tables: customers, accounts (each belongs to a customer), payments (from one account to another, amount, currency, status). Bad data seen so far: duplicate payments from retries, payments to closed or missing accounts, negative amounts, unknown currencies. Write the keys and constraints.</p>",
    prompts: [
      { label: "Keys for each table.", rows: 3 },
      { label: "Constraints and referential actions.", rows: 4 }
    ],
    checklist: ["Surrogate primary keys.", "An idempotency key to stop retry duplicates.", "Foreign keys from payments to accounts, with RESTRICT.", "CHECK on amount and currency.", "Foreign key columns indexed."],
    model: "<p>customers(id PK), accounts(id PK, customer_id FK → customers ON DELETE RESTRICT, status CHECK IN ('open','closed')), payments(id PK, idempotency_key UNIQUE NOT NULL, from_account FK, to_account FK, amount NUMERIC CHECK (amount > 0), currency CHAR(3) FK → currencies(code), status CHECK IN (...), CHECK (from_account <> to_account)). Index both account columns. 'Payments only to open accounts' depends on another row's state, so enforce it in the transaction that inserts the payment (lock the account row and check its status).</p>",
    hint: "Retries need a key from the client.",
    stretch: ["Why can a CHECK constraint not look at another table?"]
  }
});
