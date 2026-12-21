// Data Engineering · Chapter 6 · Stream joins and enrichment
window.LESSONS.push({
  id: "streamjoin",
  title: "Stream joins and enrichment",
  summary: "Join streams to streams and streams to tables: interval joins, state size, temporal (as-of) joins, lookups and choosing what to keep in memory.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A real-time job marks orders as paid or unpaid by joining the orders stream with the payments stream. Customer service starts chasing customers who did pay: their payment arrived 12 minutes after the order, and the join only waited 5. The same job labels old orders with each customer's <b>current</b> loyalty tier, so last month's reports change every time someone upgrades.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Joins on endless streams need limits, or the processor would keep every row forever.</p><ul><li><b>Stream-stream (interval) join</b>: match an order with a payment whose time falls within an interval, such as 0 to 30 minutes after the order. Both sides are kept in state until the interval passes.</li><li><b>Stream-table join (enrichment)</b>: look up extra fields for each event in a table: customer tier, product name. The table can be a compacted topic, a CDC stream, or an external database.</li><li><b>Temporal (as-of) join</b>: use the table row that was valid <b>at the event's time</b>, not the current one. This keeps history stable.</li></ul><p>When the interval passes without a match, a left join emits the unmatched row (order unpaid).</p><p>In the diorama, choose how long to wait for payments and whether to look up the tier as of the order time.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>State size is roughly <b>event rate × interval × row size</b>, per side. A 30-minute window at 2,000 orders/s with 1 KB rows holds about 3.6 GB. Choose the interval from measured delays (for example the 99.9th percentile of payment delay), not from guesses.</p><p>Temporal joins need a <b>versioned table</b>: every change of a customer row is kept with its valid-from time, typically built from a CDC stream. The processor keeps versions as long as events might still need them (governed by the watermark).</p><p>Lookups against an external database per event are simple but slow and can overload the database; caching and async lookups help, but the cache may serve stale values. Loading the table as a stream into local state is faster and consistent.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Payments arrive 2, 8, 14, 22 and 3 minutes after orders 1, 2, 3, 4 and 6; order 5 is never paid.</p><ul><li>5-minute interval: only orders 1 and 6 matched; 2, 3 and 4 wrongly emitted as unpaid.</li><li>15 minutes: order 4 still wrong.</li><li>30 minutes: 5 paid, 1 unpaid, correct, with 6× the state of the 5-minute join.</li><li>Order 3's customer was silver at order time and gold later: only the as-of join labels it silver.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A temporal join in batch SQL is a range join on validity dates. Give each order the region its customer had on that day.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Flink SQL</b>: interval joins and <code>FOR SYSTEM_TIME AS OF</code> temporal joins, lookup joins with caching. <b>Kafka Streams</b>: KStream-KStream windowed joins, KStream-KTable and GlobalKTable joins. <b>Spark Structured Streaming</b>: stream-stream joins with watermarks and time-range conditions. <b>Materialize</b> and <b>RisingWave</b> maintain joins incrementally in SQL.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Intervals guessed</b> rather than measured.</li><li><b>Unbounded joins</b> with no time condition: state grows forever.</li><li><b>Joining to the current row</b> when history matters.</li><li><b>Per-event database lookups</b> at high rates.</li><li><b>Forgetting the unmatched side</b>: inner joins silently drop unpaid orders.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Measure delays between related events and set intervals from high percentiles.</li><li>Always bound stream-stream joins in time.</li><li>Use temporal joins on versioned tables for anything reported historically.</li><li>Keep lookup tables in local state, fed by CDC.</li><li>Estimate state size before deploying.</li></ol>`
    }
  ],
  recap: [
    "Stream-stream joins need a time interval to bound state.",
    "State ≈ rate × interval × row size, per side.",
    "Enrichment joins events to tables.",
    "Temporal joins use the row valid at the event time.",
    "Left joins emit unmatched rows when the interval passes."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "streamjoin-state",
      title: "Join state size",
      instructions: "<p>Orders arrive at 1,000 per second, each 2 KB. An interval join keeps orders for 20 minutes. About how many GB of order state is held?</p>",
      unit: "GB",
      answer: 2.4,
      range: [2.3, 2.5],
      steps: "1,000/s × 1,200 s = 1.2 million orders × 2 KB = 2.4 GB.",
      hint: "Rate × seconds × size."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "streamjoin-asof",
      title: "Reports keep changing",
      instructions: "<p>Last quarter's revenue by customer segment changes every week, although no orders changed. The stream job enriches orders with the customer's segment. Why?</p>",
      options: [
        { text: "Orders are duplicated", why: "Counts would rise, not shift between segments." },
        { text: "It joins to the current customer row; use a temporal join as of the order time", why: "Correct. Segment changes rewrite history otherwise." },
        { text: "The watermark is too short", why: "That drops events; it does not move them." }
      ],
      answer: 1,
      hint: "Which version of the customer row is used?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "streamjoin-kind",
      title: "Which join?",
      instructions: "<p>Pick the join for each need.</p>",
      buckets: ["Interval join", "Temporal join", "Lookup join"],
      items: [
        { text: "Match ad clicks to impressions within 1 hour", bucket: "Interval join", why: "Two streams, bounded in time." },
        { text: "Price each order with the price valid when it was placed", bucket: "Temporal join", why: "Version at event time." },
        { text: "Add a product name from a small, rarely changing catalogue service", bucket: "Lookup join", why: "Simple enrichment from an external store." },
        { text: "Match shipments to orders within 7 days", bucket: "Interval join", why: "Two streams with a time bound." }
      ],
      hint: "Two streams, history, or a simple lookup?"
    }
  ],
  quiz: [
    { q: "Why must stream-stream joins be bounded in time?", options: ["SQL requires it", "To sort output", "Otherwise state grows forever"], answer: 2, explain: "Endless streams." },
    { q: "What does a temporal join use?", options: ["The newest row", "A random row", "The table row valid at the event time"], answer: 2, explain: "As-of semantics." },
    { q: "What happens to an order with no payment in a left interval join?", options: ["It waits forever", "It is emitted as unmatched when the interval passes", "It is deleted"], answer: 1, explain: "Unpaid." },
    { q: "How should the join interval be chosen?", options: ["From measured delays, such as a high percentile", "Always 5 minutes", "As long as possible"], answer: 0, explain: "Measure, then set." },
    { q: "What feeds a versioned table for temporal joins?", options: ["A CDC stream of changes", "A daily CSV", "Nothing"], answer: 0, explain: "Every version with valid-from times." },
    { q: "A risk of per-event database lookups is:", options: ["Losing state", "Too much compaction", "Overloading the database and adding latency"], answer: 2, explain: "Prefer local state." }
  ],
  project: {
    id: "streamjoin-project",
    title: "Real-time order enrichment",
    kind: "decision",
    instructions: "<p>Build a stream that emits each order with its payment status (payments arrive up to 40 minutes later, 99.9th percentile), the product's price at order time, and the customer's region. 3,000 orders/s, 1 KB each.</p>",
    prompts: [
      { label: "Which joins, intervals and tables?", rows: 4 },
      { label: "State size and how you keep it in bounds.", rows: 3 }
    ],
    checklist: ["Interval join with payments, 40+ minutes.", "Temporal join for price.", "Region from CDC-fed local state.", "State estimated and bounded by watermarks."],
    model: "<p>Left interval join orders to payments over 0–45 minutes (above the 99.9th percentile of 40), emitting unpaid when it closes. Temporal join to a versioned price table from CDC (<code>FOR SYSTEM_TIME AS OF order_time</code>). Join customer region from a compacted, CDC-fed table held in local state. Order state: 3,000 × 2,700 s × 1 KB ≈ 8 GB, spread over the job's parallel instances with RocksDB; payments state is similar. Watermarks expire old state.</p>",
    hint: "Each enrichment has its own join type.",
    stretch: ["What would you emit when a payment arrives after 45 minutes?"]
  }
});
