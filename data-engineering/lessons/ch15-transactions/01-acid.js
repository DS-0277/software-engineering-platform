// Data Engineering · Chapter 15 · ACID transactions
window.LESSONS.push({
  id: "acid",
  title: "ACID transactions",
  summary: "Atomicity, consistency, isolation and durability: what each guarantee means, how databases provide them (logs, undo, locks, constraints), and how to use transactions correctly in applications and pipelines.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A transfer debits one account and credits another. The app crashes between the two statements. If each statement committed on its own, $100 has vanished. Another day, a bug sends a transfer larger than the balance, and an account goes negative. Transactions are the database's promise that a group of changes happens completely, correctly, without interference and permanently.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Atomicity</b>: all statements in a transaction take effect, or none do. A crash, error or ROLLBACK undoes the partial work.</li><li><b>Consistency</b>: a transaction moves the database from one valid state to another, as defined by constraints (primary and foreign keys, CHECK, NOT NULL, UNIQUE) and by the application's rules.</li><li><b>Isolation</b>: concurrent transactions do not see each other's partial work; how strictly depends on the isolation level (lessons 2 and 3).</li><li><b>Durability</b>: once committed, changes survive crashes (the WAL, chapter 13).</li></ul><p>Group related statements with <code>BEGIN … COMMIT</code>. Without it, most databases <b>auto-commit</b> each statement separately.</p><p>In the diorama, transfer money with and without a transaction, a constraint and a crash.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Atomicity is implemented with logs: PostgreSQL marks a transaction's row versions as committed or aborted in its commit log, so an aborted transaction's versions are simply invisible; InnoDB and Oracle keep <b>undo</b> records to roll changes back. Durability comes from flushing the WAL or redo log at commit.</p><p><b>Savepoints</b> allow partial rollback inside a transaction. Errors in PostgreSQL abort the whole transaction until ROLLBACK (or ROLLBACK TO SAVEPOINT).</p><p>For pipelines, transactions make loads atomic: load a batch into a table and update the watermark in the same transaction, or swap a table in one transaction, so readers never see half a load (chapter 4). Across systems (a database and a message queue) there is no shared transaction: use the outbox pattern or sagas (chapter 19).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Auto-commit + crash: A = $250, B = $450, total $700.</li><li>Transaction + crash: rolled back, $800.</li><li>$400 with no constraint: A = −$50.</li><li>$400 with CHECK (balance &gt;= 0) in a transaction: rejected and rolled back, $800.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Preview a transfer's effect and confirm the total stays the same.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>All relational databases are ACID; MongoDB, DynamoDB and Cassandra (lightweight transactions) offer more limited forms. Application frameworks manage transactions (Django <code>atomic</code>, Spring <code>@Transactional</code>, SQLAlchemy sessions). Lakehouse table formats (Delta, Iceberg, Hudi) give ACID commits to file-based tables (chapter 7).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Relying on auto-commit</b> for multi-step changes.</li><li><b>Enforcing rules only in application code</b> instead of constraints.</li><li><b>Long transactions</b> holding locks and snapshots (lesson 2).</li><li><b>Calling external APIs inside a transaction</b>, which cannot be rolled back.</li><li><b>Swallowing errors</b> and continuing in an aborted transaction.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Wrap each business operation in one short transaction.</li><li>Enforce invariants with constraints.</li><li>Keep network calls outside transactions.</li><li>Make pipeline loads atomic.</li><li>Handle errors by rolling back and retrying deliberately.</li></ol>`
    }
  ],
  recap: [
    "Atomicity: all or nothing.",
    "Consistency: constraints keep data valid.",
    "Isolation: concurrent work does not interfere.",
    "Durability: commits survive crashes.",
    "Auto-commit makes each statement its own transaction."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "acid-loss",
      title: "Half transfers",
      instructions: "<p>An app makes 2 million two-step transfers a month without transactions. 1 in 100,000 is interrupted between the steps. How many half-finished transfers a month?</p>",
      unit: "transfers",
      answer: 20,
      range: [20, 20],
      steps: "2,000,000 ÷ 100,000 = 20 corrupted transfers every month.",
      hint: "Volume × failure rate."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "acid-letter",
      title: "Which ACID property?",
      instructions: "<p>Match each guarantee.</p>",
      buckets: ["Atomicity", "Consistency", "Isolation", "Durability"],
      items: [
        { text: "A crash mid-transfer leaves neither account changed", bucket: "Atomicity", why: "All or nothing." },
        { text: "A foreign key prevents orders for unknown customers", bucket: "Consistency", why: "Constraints." },
        { text: "A report does not see a transfer half done", bucket: "Isolation", why: "No partial visibility." },
        { text: "A confirmed payment survives a power cut", bucket: "Durability", why: "Committed to the log." }
      ],
      hint: "All-or-nothing, valid, separate, permanent."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "acid-api",
      title: "Payment API inside a transaction",
      instructions: "<p>Code opens a transaction, inserts an order, calls a card payment API, then commits. The commit fails. What is the problem?</p>",
      options: [
        { text: "Nothing: the transaction undoes the charge", why: "The database cannot undo the payment provider." },
        { text: "The card was charged but the order rolled back; external calls cannot be rolled back", why: "Correct. Use an outbox or a two-step process." },
        { text: "The API call is too fast", why: "Speed is not the issue." }
      ],
      answer: 1,
      hint: "What can ROLLBACK undo?"
    }
  ],
  quiz: [
    { q: "Atomicity means:", options: ["Data is encrypted", "Queries are fast", "All statements in a transaction apply, or none"], answer: 2, explain: "No partial transactions." },
    { q: "What enforces consistency in the database?", options: ["Constraints", "Indexes", "Caches"], answer: 0, explain: "Keys, CHECK, NOT NULL." },
    { q: "What does auto-commit do?", options: ["Never commits", "Commits each statement separately", "Commits once a day"], answer: 1, explain: "Use BEGIN for groups." },
    { q: "Durability is provided by:", options: ["Indexes", "Read replicas", "Flushing the log at commit"], answer: 2, explain: "WAL/redo." },
    { q: "A savepoint allows:", options: ["Skipping constraints", "Faster commits", "Rolling back part of a transaction"], answer: 2, explain: "ROLLBACK TO SAVEPOINT." },
    { q: "Why avoid external API calls inside transactions?", options: ["They are illegal", "They are free", "They cannot be rolled back and hold locks"], answer: 2, explain: "Outbox pattern." }
  ],
  project: {
    id: "acid-project",
    title: "Make an order flow transactional",
    kind: "decision",
    instructions: "<p>An order flow: reserve stock, create the order and lines, charge the card (external), send a confirmation email (external), and publish an event to Kafka. Today each step commits separately and failures leave inconsistent data. Redesign it.</p>",
    prompts: [
      { label: "What goes in the database transaction.", rows: 3 },
      { label: "How external steps are handled reliably.", rows: 4 }
    ],
    checklist: ["Stock, order and lines in one transaction.", "Constraints for stock and keys.", "Payment handled outside with idempotency.", "Outbox for events and email.", "Compensation on failure."],
    model: "<p>Transaction 1: reserve stock (UPDATE … WHERE stock >= qty, CHECK stock >= 0), insert order (status 'pending') and lines, insert an outbox row 'order_created'. Commit. Then charge the card with an idempotency key = order id. Transaction 2: mark order paid and insert outbox rows for the email and the 'order_paid' event. A relay publishes outbox rows to Kafka and the email service. If payment fails, a compensating transaction releases stock and marks the order cancelled.</p>",
    hint: "Local ACID, outbox for the rest.",
    stretch: ["How would you make the relay itself exactly-once in effect?"]
  }
});
