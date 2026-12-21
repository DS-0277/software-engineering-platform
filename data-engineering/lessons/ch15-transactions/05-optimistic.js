// Data Engineering · Chapter 15 · Optimistic and pessimistic concurrency
window.LESSONS.push({
  id: "optimistic",
  title: "Optimistic and pessimistic concurrency",
  summary: "Prevent lost updates in applications: atomic updates, pessimistic locking, optimistic version checks and ETags, and how to choose by contention, plus idempotency keys for retries.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Two staff members open the same product in an admin screen. One lowers the price; the other, from an older screen, updates the stock and saves the whole form. The price change silently disappears. No error, no lock, no warning: a <b>lost update</b>. It is one of the most common data bugs in web applications, because the time between reading and saving is seconds or minutes, far longer than any database transaction.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Atomic updates</b>: when the change can be expressed in SQL, do it in one statement: <code>SET stock = stock - 1 WHERE id = 5 AND stock &gt; 0</code>. No read-modify-write gap.</li><li><b>Pessimistic concurrency</b>: lock the row while working (<code>SELECT … FOR UPDATE</code>). Safe, but others wait; only suitable for short, in-transaction work, never while a person edits a form.</li><li><b>Optimistic concurrency</b>: read a <b>version</b> (or timestamp, or ETag); on save, update only if the version is unchanged: <code>UPDATE … SET …, version = version + 1 WHERE id = 5 AND version = 7</code>. Zero rows updated means someone else saved first: reload and retry or merge.</li></ul><p>Optimistic control suits low contention and long think times; pessimistic suits short operations with high contention; atomic updates suit counters and balances.</p><p>In the diorama, protect two editors' saves, then add 50 editors on one row.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>HTTP uses the same idea: an API returns an <b>ETag</b>, and the client sends <code>If-Match</code> on update; the server answers 412 Precondition Failed if the resource changed. DynamoDB uses condition expressions; Elasticsearch uses sequence numbers; ORMs offer version columns (JPA <code>@Version</code>, Rails <code>lock_version</code>).</p><p><b>Hot rows</b> (a global counter, a popular item's stock) defeat both approaches: optimistic retries storm, pessimistic locks queue. Use atomic increments, split the counter into several rows and sum them, or buffer increments and apply them in batches.</p><p>Retries create another risk: a client times out and resends, and the work happens twice. <b>Idempotency keys</b> (a unique request id stored with the result) make retries safe: the second request returns the first result.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No protection: Ben's save overwrites Ana's price: 1 lost update.</li><li>Pessimistic: Ben waits 45 s while Ana edits.</li><li>Optimistic: Ben's save updates 0 rows; he reloads and reapplies: no loss, no waiting.</li><li>50 editors on one row: optimistic gives 49 conflicts per round; no protection loses 49 updates.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Spot version jumps that suggest skipped or lost updates.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Version columns in ORMs (JPA/Hibernate <code>@Version</code>, Entity Framework concurrency tokens, Django with conditional updates), HTTP ETags and <code>If-Match</code>, DynamoDB <code>ConditionExpression</code>, MongoDB conditional updates, Stripe-style <code>Idempotency-Key</code> headers, PostgreSQL <code>INSERT … ON CONFLICT</code> for idempotent writes.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Read-modify-write in application code</b> without protection.</li><li><b>Saving whole objects</b> when only one field changed.</li><li><b>Holding database locks during user think time.</b></li><li><b>Optimistic retries on hot rows</b> without backoff.</li><li><b>Retries without idempotency keys</b>, doubling payments or orders.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Prefer atomic SQL updates for counters and balances.</li><li>Use version checks for user edits.</li><li>Use short pessimistic locks inside transactions only.</li><li>Split or batch hot rows.</li><li>Make every retried write idempotent.</li></ol>`
    }
  ],
  recap: [
    "Lost updates come from read-modify-write gaps.",
    "Atomic updates avoid the gap entirely.",
    "Pessimistic locks make others wait.",
    "Optimistic version checks detect conflicts on save.",
    "Idempotency keys make retries safe."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "optimistic-conflict",
      title: "Conflict rate",
      instructions: "<p>Each product is edited about 6 times an hour by different staff, and an edit takes 1 minute from opening to saving. Roughly what percentage of saves meet a conflict (another save during that minute)?</p>",
      unit: "%",
      answer: 10,
      range: [8, 12],
      steps: "Other edits arrive about 6 per 60 minutes = 0.1 per minute, so roughly a 10% chance one lands in your minute. Optimistic control fits.",
      hint: "Expected other saves per minute."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "optimistic-pick",
      title: "Pick the technique",
      instructions: "<p>Choose for each case.</p>",
      buckets: ["Atomic update", "Optimistic version check", "Pessimistic lock"],
      items: [
        { text: "Decrement stock when an order is placed", bucket: "Atomic update", why: "SET stock = stock - 1 WHERE stock > 0." },
        { text: "Admin edits a product description over several minutes", bucket: "Optimistic version check", why: "Long think time, few conflicts." },
        { text: "A batch job recalculates one account's interest in a short transaction while other jobs may touch it", bucket: "Pessimistic lock", why: "Short, contended." },
        { text: "Increment a page-view counter", bucket: "Atomic update", why: "No read needed." }
      ],
      hint: "Can SQL do it in one statement? How long is the gap?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "optimistic-idem",
      title: "Double charge",
      instructions: "<p>A mobile app's payment request times out and the app retries; the customer is charged twice. What prevents this?</p>",
      options: [
        { text: "A longer timeout", why: "Timeouts still happen." },
        { text: "Optimistic locking on the order row", why: "Does not stop two charges at the provider." },
        { text: "An idempotency key sent with the request and stored with the result", why: "Correct. The retry returns the original result." }
      ],
      answer: 2,
      hint: "Recognise the same request."
    }
  ],
  quiz: [
    { q: "A lost update is:", options: ["A failed insert", "A crash", "A save that silently overwrites another's change"], answer: 2, explain: "Read-modify-write." },
    { q: "Optimistic concurrency checks:", options: ["Locks while editing", "Nothing", "The version on save"], answer: 2, explain: "WHERE version = n." },
    { q: "Why not hold FOR UPDATE while a user edits?", options: ["It is invalid SQL", "Others wait for as long as the user thinks", "It loses data"], answer: 1, explain: "Short locks only." },
    { q: "Which HTTP header supports optimistic updates?", options: ["If-Match", "Accept", "Cookie"], answer: 0, explain: "With ETags." },
    { q: "Best for hot counters:", options: ["Optimistic retries", "Atomic increments or split counters", "Long locks"], answer: 1, explain: "Avoid conflicts." },
    { q: "Idempotency keys make what safe?", options: ["Deletes", "Schema changes", "Retries"], answer: 2, explain: "Same request, same result." }
  ],
  project: {
    id: "optimistic-project",
    title: "Concurrency design for an inventory API",
    kind: "decision",
    instructions: "<p>An inventory API supports: product edits from an admin UI, stock decrements from checkout (500/s at peak on popular items), stock adjustments from warehouse scanners, and partner systems that retry requests on timeouts. Design concurrency control for each.</p>",
    prompts: [
      { label: "Technique per operation.", rows: 4 },
      { label: "Hot items, retries and API contract.", rows: 4 }
    ],
    checklist: ["Optimistic edits with ETags.", "Atomic decrements with a floor.", "Scanner adjustments as atomic deltas.", "Idempotency keys for partners.", "Hot item handling."],
    model: "<p>Admin edits: GET returns ETag (version); PUT requires If-Match, else 412 and the UI reloads. Checkout: UPDATE stock SET qty = qty - :n WHERE sku = :sku AND qty >= :n; 0 rows = out of stock. Scanners: send deltas (+5, −2) applied atomically, never absolute values. Partners: Idempotency-Key header stored in a requests table with the response for 24 h. Hot items: split stock into 8 bucket rows chosen at random for decrements, with periodic rebalancing.</p>",
    hint: "Each operation has its own best tool.",
    stretch: ["How would you show conflicts to admin users helpfully?"]
  }
});
