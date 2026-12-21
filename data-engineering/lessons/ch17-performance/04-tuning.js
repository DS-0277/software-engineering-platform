// Data Engineering · Chapter 17 · A tuning playbook
window.LESSONS.push({
  id: "tuning",
  title: "A database tuning playbook",
  summary: "A repeatable order for making databases faster and cheaper: measure, fix the top queries, fix application access patterns, cache, tune configuration, and only then buy hardware.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A database runs at 95% CPU. One engineer wants to tweak configuration parameters found in a blog post; another wants a bigger server; a third wants to add a cache in front of everything. All three may help a little. The fastest route is to measure where the time goes and fix the biggest consumers first, which is usually one or two queries.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A tuning playbook, in order of typical payoff:</p><ol><li><b>Measure</b>: pg_stat_statements by total time, wait events, plans (chapters 14 and 17.1).</li><li><b>Fix the top queries</b>: indexes, rewrites, removing unnecessary work.</li><li><b>Fix access patterns</b> in the application: N+1 queries, chatty round trips, fetching unneeded columns or rows, missing pagination.</li><li><b>Reduce repeated work</b>: caching, materialized results (chapter 10).</li><li><b>Tune configuration</b>: memory (shared_buffers, work_mem), checkpoints, autovacuum, parallelism.</li><li><b>Scale hardware</b> or architecture (replicas, partitioning, sharding).</li></ol><p>Repeat: after each fix, the profile changes and a new top consumer appears.</p><p>In the diorama, bring CPU under 50%.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>N+1 queries</b>: an ORM loads a list (1 query) and then each item's related rows (N queries). Fix with joins, eager loading or <code>WHERE id = ANY($1)</code>. Each round trip costs network latency even when the query is trivial.</p><p>Configuration matters but rarely by orders of magnitude once basics are right: memory sized to the working set, checkpoints spread out, autovacuum keeping up, statistics fresh, connection pooling. Use tools such as PGTune for starting points, and change one thing at a time with measurements.</p><p>Verify every change with before-and-after numbers on realistic load: replay production traffic or benchmark with pgbench or k6 in staging. Keep a performance log: what changed, why, and the effect.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Baseline: 95% CPU.</li><li>Index only: 54%.</li><li>Index + batch the N+1: 35%, no extra cost.</li><li>work_mem alone: 92%.</li><li>Double the hardware alone: 48% at $2,000 a month.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Build a profile: each task's share of total time.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>pg_stat_statements, auto_explain, pganalyze, PGTune, pgbench; MySQL Performance Schema and sys schema; SQL Server Query Store and Database Engine Tuning Advisor; APM tools (Datadog, New Relic, OpenTelemetry tracing) that reveal N+1 patterns from the application side.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Tuning parameters before queries.</b></li><li><b>Changing several things at once</b> without measuring.</li><li><b>Hardware first.</b></li><li><b>Ignoring the application's access pattern.</b></li><li><b>Benchmarking on tiny datasets.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Measure database time per query first.</li><li>Fix the biggest consumer, then re-measure.</li><li>Eliminate N+1 queries and chatty patterns.</li><li>Change one setting at a time with evidence.</li><li>Scale hardware last, deliberately.</li></ol>`
    }
  ],
  recap: [
    "Measure where database time goes.",
    "The top one or two queries usually dominate.",
    "Fix N+1 and chatty access patterns.",
    "Configuration tuning helps less than query fixes.",
    "Hardware is the last, most expensive lever."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "tuning-n1",
      title: "N+1 round trips",
      instructions: "<p>A page lists 50 orders and then runs one query per order for its customer. Each round trip takes 1.5 ms of network latency. How many ms of latency does batching into one extra query save?</p>",
      unit: "ms",
      answer: 73.5,
      range: [73, 74],
      steps: "Before: 1 + 50 = 51 round trips; after: 2. Saved 49 × 1.5 = 73.5 ms.",
      hint: "Round trips removed × latency."
    },
    {
      kind: "scenario",
      type: "order",
      id: "tuning-order",
      title: "Tuning order",
      instructions: "<p>Put the playbook steps in order.</p>",
      items: ["Measure database time per query", "Fix the top queries (indexes, rewrites)", "Fix application access patterns (N+1)", "Tune configuration", "Scale hardware"],
      hint: "Cheapest, biggest wins first.",
      explain: "Query and access fixes usually dwarf parameter changes and avoid hardware costs."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "tuning-blog",
      title: "Configuration from a blog post",
      instructions: "<p>An engineer wants to apply ten parameter changes from a blog post at once. What is the best response?</p>",
      options: [
        { text: "Apply all ten in production now", why: "Risky and unmeasurable." },
        { text: "Measure first, then change one relevant setting at a time and compare", why: "Correct." },
        { text: "Never change configuration", why: "Some settings do matter." }
      ],
      answer: 1,
      hint: "Evidence per change."
    }
  ],
  quiz: [
    { q: "What should tuning start with?", options: ["Buying hardware", "Changing every parameter", "Measuring where time goes"], answer: 2, explain: "pg_stat_statements." },
    { q: "An N+1 pattern is:", options: ["One query for a list plus one per item", "A join type", "An index"], answer: 0, explain: "Batch it." },
    { q: "Why re-measure after each fix?", options: ["It is required", "The top consumer changes", "To slow things down"], answer: 1, explain: "Iterate." },
    { q: "Configuration tuning usually gives:", options: ["Smaller gains than fixing top queries", "100× gains always", "Nothing ever"], answer: 0, explain: "Once basics are right." },
    { q: "When is hardware the right lever?", options: ["After query and pattern fixes, for real growth", "Always first", "Never"], answer: 0, explain: "Last and deliberate." },
    { q: "Which tool suggests starting PostgreSQL settings?", options: ["Kafka", "dbt", "PGTune"], answer: 2, explain: "A starting point." }
  ],
  project: {
    id: "tuning-project",
    title: "A 30-day performance plan",
    kind: "decision",
    instructions: "<p>A SaaS database is at 85% CPU at peak and the team asks for a bigger instance ($3,000 more a month). You have pg_stat_statements, APM traces and 30 days. Write a performance plan with measurable goals.</p>",
    prompts: [
      { label: "Week-by-week steps.", rows: 5 },
      { label: "Goals, measurements and the hardware decision.", rows: 3 }
    ],
    checklist: ["Baseline captured.", "Top queries fixed first.", "N+1 patterns from traces.", "Config reviewed with evidence.", "Hardware decision based on results."],
    model: "<p>Week 1: baseline (peak CPU, p95, top 20 queries by total time, waits); fix the top 3 queries (indexes, rewrites). Week 2: use APM traces to find N+1 and chatty endpoints; batch them. Week 3: cache hot reads with clear TTLs; review memory, autovacuum and checkpoint settings one by one. Week 4: load test at 1.5× peak; decide on hardware. Goal: peak CPU < 55% and p95 < 100 ms. If met, defer the $3,000 upgrade and revisit in a quarter.</p>",
    hint: "Measure, fix, re-measure, then decide.",
    stretch: ["How would you prevent regressions from creeping back?"]
  }
});
