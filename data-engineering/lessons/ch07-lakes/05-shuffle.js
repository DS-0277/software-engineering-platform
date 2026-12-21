// Data Engineering · Chapter 7 · Shuffles, skew and join strategies
window.LESSONS.push({
  id: "shuffle",
  title: "Shuffles, skew and join strategies",
  summary: "Why distributed joins and aggregations move data across the network, how skew creates stragglers, and how broadcast joins, salting and adaptive execution fix them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A Spark job joining orders to customers runs 200 tasks. 199 finish in two minutes. The last one runs for forty, and sometimes dies of memory errors. Its input is ten times bigger than the others: it received every order of one giant marketplace customer. The whole job waits for that one task.</p>`
    },
    {
      heading: "How it works",
      html: `<p>To join or group by a key across many machines, rows with the same key must end up in the same task. Moving them there is a <b>shuffle</b>: each task hashes the key, sends rows over the network to the task that owns that hash, and writes them to disk on the way. Shuffles are usually the most expensive part of a distributed query.</p><ul><li><b>Shuffle (hash) join</b>: both tables are shuffled by the join key. Works for two large tables.</li><li><b>Broadcast join</b>: a small table is copied whole to every executor; the big table never moves. Much faster, but only when the small table fits in memory.</li><li><b>Skew</b>: when one key has far more rows than others, the task owning it becomes a <b>straggler</b>.</li><li><b>Salting</b>: add a random number (salt) to the hot key so its rows spread over several tasks, and copy the matching rows of the other table to every salt value.</li></ul><p>In the diorama, choose a join strategy, then make the customers table huge.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Spark's <b>Adaptive Query Execution</b> (AQE, on by default since Spark 3.2) measures shuffle output at runtime. It can switch a join to broadcast when one side turns out small, merge tiny shuffle partitions, and split skewed partitions automatically. The broadcast threshold (<code>spark.sql.autoBroadcastJoinThreshold</code>, 10 MB by default) decides when Spark broadcasts on its own.</p><p>Other ways to reduce shuffles: filter and aggregate before joining, store tables <b>bucketed</b> or co-partitioned by the join key, and avoid shuffling the same data twice. Warehouses face the same choices: Redshift uses distribution keys (KEY, ALL, EVEN), and MPP engines choose between broadcast and redistribution in their plans.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>12 GB of orders on 3 executors; C1 has 6 GB; 1 GB/s per task.</p><ul><li>Shuffle join: C1 and C4 hash to task 1, which gets 8 GB: 8 s, while others finish in 2 s.</li><li>Salted: C1 spreads 2 GB per task: every task 4 GB, 4 s.</li><li>Broadcast a 20 MB customers table: 4 s and about 0.06 GB of network instead of 8 GB.</li><li>A 40 GB customers table cannot be broadcast to 16 GB executors; salting still gives 4 s, with 48 GB shuffled.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find skew before it hurts: count orders per customer_id, busiest first.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Spark UI: the stage page shows task durations and shuffle read sizes (look for one task far above the median). Hints: <code>/*+ BROADCAST(c) */</code>, <code>/*+ SHUFFLE_HASH */</code>. Settings: <code>spark.sql.adaptive.skewJoin.enabled</code>, <code>spark.sql.shuffle.partitions</code>. Trino: join distribution types (broadcast, partitioned). Snowflake and BigQuery choose automatically; their query profiles show bytes shuffled and skew.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Broadcasting a table that is not small.</b></li><li><b>Ignoring the straggler</b> and adding machines instead.</li><li><b>Joining before filtering.</b></li><li><b>Null or default keys</b> ('unknown', 0) that pile up as one giant key.</li><li><b>Too few shuffle partitions</b> for big data, or far too many for small.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Filter and aggregate before joins.</li><li>Broadcast small dimension tables.</li><li>Keep AQE on and check the Spark UI for stragglers.</li><li>Handle hot keys explicitly: salt them, or process them separately.</li><li>Check key distributions before writing a join.</li></ol>`
    }
  ],
  recap: [
    "A shuffle moves rows across the network so equal keys meet.",
    "Broadcast joins copy a small table to every executor.",
    "Skewed keys create stragglers that the whole job waits for.",
    "Salting spreads a hot key over many tasks.",
    "Adaptive execution fixes many of these at runtime."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "shuffle-straggler",
      title: "Cost of a straggler",
      instructions: "<p>200 tasks: 199 process 1 GB each, one processes 40 GB, at 0.5 GB per second per task. With enough executors to run all at once, how many seconds does the stage take?</p>",
      unit: "seconds",
      answer: 80,
      range: [80, 80],
      steps: "The stage ends when the slowest task ends: 40 GB ÷ 0.5 GB/s = 80 s. Without skew it would take 2 s.",
      hint: "The stage waits for its slowest task."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "shuffle-strategy",
      title: "Choose a join strategy",
      instructions: "<p>Pick the best strategy for each join.</p>",
      buckets: ["Broadcast join", "Shuffle join", "Salt the hot key"],
      items: [
        { text: "2 TB of sales joined to a 5 MB country table", bucket: "Broadcast join", why: "Tiny dimension." },
        { text: "Two 3 TB tables, keys evenly spread", bucket: "Shuffle join", why: "Both big, no skew." },
        { text: "Two big tables where one user has 30% of rows", bucket: "Salt the hot key", why: "Skew on a big-big join." },
        { text: "1 TB of clicks joined to a 50 MB campaign table", bucket: "Broadcast join", why: "Small enough to copy." }
      ],
      hint: "Size first, then skew."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "shuffle-null",
      title: "A mystery hot key",
      instructions: "<p>A join's straggler task holds 25% of all rows. The hot key turns out to be NULL. What is the cleanest fix?</p>",
      options: [
        { text: "Filter out or handle NULL-key rows separately; they can never match in an inner join", why: "Correct. NULL never equals NULL, so they were wasted work." },
        { text: "Add more executors", why: "One task still gets all NULLs." },
        { text: "Broadcast the big table", why: "It does not fit." }
      ],
      answer: 0,
      hint: "Can a NULL key match anything?"
    }
  ],
  quiz: [
    { q: "What is a shuffle?", options: ["Randomly reordering a file", "Compressing data", "Moving rows across the network so equal keys meet"], answer: 2, explain: "The cost of distributed joins." },
    { q: "When is a broadcast join right?", options: ["When both sides are huge", "When one side is small enough to fit in memory", "Never"], answer: 1, explain: "Copy the small side." },
    { q: "What is a straggler?", options: ["A failed node", "A task much slower than the rest", "A late event"], answer: 1, explain: "Usually caused by skew." },
    { q: "How does salting help?", options: ["It encrypts keys", "It spreads a hot key over several tasks", "It removes duplicates"], answer: 1, explain: "Random suffix on the hot key." },
    { q: "What does Spark AQE do?", options: ["Re-plans joins and splits skewed partitions at runtime", "Writes data to disk", "Deletes small files"], answer: 0, explain: "Adaptive Query Execution." },
    { q: "A cheap way to shrink a shuffle is:", options: ["Add columns", "Filter and aggregate before the join", "Sort the output"], answer: 1, explain: "Move less data." }
  ],
  project: {
    id: "shuffle-project",
    title: "Fix a slow nightly join",
    kind: "decision",
    instructions: "<p>A nightly Spark job joins 5 TB of events to 800 GB of sessions and a 30 MB product table, then aggregates by product. It takes 3 hours; the Spark UI shows one task running 2.5 hours. Diagnose and fix it.</p>",
    prompts: [
      { label: "What do you check first, and what do you expect to find?", rows: 3 },
      { label: "The changes you make, in order.", rows: 4 }
    ],
    checklist: ["Checked key distribution of the big join.", "Broadcast the product table.", "Handled the hot key (salt, split, or AQE).", "Filtered and pruned before joining.", "Measured the result."],
    model: "<p>Check the straggler's shuffle read size and the key counts of the events–sessions join; likely a hot key (a bot session, or NULL/'unknown'). Fixes: drop NULL keys before the join; broadcast the 30 MB product table; enable AQE skew join, or salt the hot session id over 32 values and explode the matching sessions; prune events to the needed partitions and columns first. Re-run and compare stage times and shuffle sizes in the Spark UI.</p>",
    hint: "The straggler tells you which key.",
    stretch: ["How would bucketing both tables by session_id change the plan?"]
  }
});
