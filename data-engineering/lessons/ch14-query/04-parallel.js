// Data Engineering · Chapter 14 · Parallel and vectorised execution
window.LESSONS.push({
  id: "parallel",
  title: "Parallel and vectorised execution",
  summary: "How databases split one query across cores and machines (parallel scans, partial aggregates, exchanges), why speed-up stops (Amdahl's law, bandwidth, contention), and how vectorised and compiled execution make each core faster.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A report scans 8 GB and takes 8 seconds on one core. The server has 16 cores, so 16 workers should make it half a second. In practice four workers bring it to just under 3 seconds, eight are no faster, and when thirty analysts run reports at once, everyone's report is slower than with no parallelism at all.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Intra-query parallelism</b> splits one query's work:</p><ul><li>A <b>parallel scan</b> hands out block ranges of a table to workers.</li><li>Each worker computes a <b>partial aggregate</b> (partial sums and counts); a <b>Gather</b> node collects them and a <b>Finalize Aggregate</b> combines them.</li><li>Parallel hash joins share one hash table; parallel sorts merge sorted runs.</li></ul><p>Distributed engines (Spark, Trino, warehouses) do the same across machines, with <b>exchange</b> (shuffle) operators moving rows between stages by key.</p><p>Speed-up has limits. <b>Amdahl's law</b>: the serial part of the work caps it. Shared resources (disk or network bandwidth, memory bandwidth) cap it. And <b>concurrency</b>: when many queries each ask for many workers, they compete for the same cores.</p><p>In the diorama, choose workers per query, then add 30 concurrent reports.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Vectorised execution</b> processes batches of values (often 1,024 at a time) per operator call instead of one row at a time, using CPU caches and SIMD instructions; columnar engines (DuckDB, ClickHouse, Snowflake, Photon, Velox) rely on it. <b>Code generation</b> (JIT compilation, as in Spark's whole-stage codegen, PostgreSQL's JIT for expressions, Hyper/Umbra) compiles a query into tight machine code. Both make a single core several times faster before any parallelism.</p><p>Amdahl's law: with a serial fraction s, the speed-up with n workers is at most 1 ÷ (s + (1 − s) ÷ n). With s = 10%, even infinite workers give at most 10×.</p><p>Controls: PostgreSQL <code>max_parallel_workers_per_gather</code>, <code>max_parallel_workers</code>, <code>parallel_setup_cost</code>; warehouses use slots, warehouse sizes and concurrency scaling; Spark uses partitions and executor cores.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>1 worker: 8.1 s (CPU-bound).</li><li>2 workers: 4.1 s.</li><li>4 workers: 2.9 s; the 3 GB/s disk is now the limit.</li><li>8 workers: 3.1 s; no faster, more overhead.</li><li>30 concurrent reports with 4 workers each: 120 processes on 16 cores, 21.5 s each.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>An aggregate that parallelises as partial and final steps.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: Parallel Seq Scan, Parallel Index Scan, Parallel Hash Join, Gather and Gather Merge. SQL Server and Oracle: degree of parallelism (MAXDOP, DOP). Spark and Trino: stages, tasks and exchanges. DuckDB: morsel-driven parallelism with vectorised execution. Snowflake and BigQuery: parallelism managed by the service; scale with warehouse size or slots.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Maximum parallelism for every query</b> on a busy server.</li><li><b>Expecting linear speed-up</b> past bandwidth limits.</li><li><b>Parallelising tiny queries</b>, paying start-up cost for nothing.</li><li><b>Ignoring skew</b>: one worker with most of the data sets the pace.</li><li><b>Row-at-a-time UDFs</b> that defeat vectorisation.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Find the bottleneck (CPU, I/O, network) before adding workers.</li><li>Cap per-query parallelism by expected concurrency.</li><li>Use workload management to separate heavy and light queries.</li><li>Prefer engines and functions that vectorise.</li><li>Balance partitions to avoid stragglers.</li></ol>`
    }
  ],
  recap: [
    "Parallel queries split scans and combine partial results.",
    "Distributed engines exchange rows between stages.",
    "Speed-up is capped by serial work, bandwidth and contention.",
    "Vectorised and compiled execution speed up each core.",
    "Size parallelism for concurrency, not one query."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "parallel-amdahl",
      title: "Amdahl's law",
      instructions: "<p>20% of a query's work is serial. What is the best possible speed-up with 8 workers? (One decimal.)</p>",
      unit: "× faster",
      answer: 3.3,
      range: [3.3, 3.4],
      steps: "1 ÷ (0.2 + 0.8 ÷ 8) = 1 ÷ (0.2 + 0.1) = 3.33×.",
      hint: "1 ÷ (s + (1 − s) ÷ n)."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "parallel-help",
      title: "Will more workers help?",
      instructions: "<p>Decide for each situation.</p>",
      buckets: ["More workers help", "More workers do not help"],
      items: [
        { text: "CPU-bound aggregate using 1 of 32 idle cores", bucket: "More workers help", why: "Spare CPU." },
        { text: "Scan already saturating disk bandwidth", bucket: "More workers do not help", why: "I/O-bound." },
        { text: "Server at 100% CPU from 200 concurrent queries", bucket: "More workers do not help", why: "Contention." },
        { text: "A 5 ms point lookup", bucket: "More workers do not help", why: "Start-up cost dominates." }
      ],
      hint: "What is the bottleneck?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "parallel-vector",
      title: "Why is DuckDB so fast on a laptop?",
      instructions: "<p>DuckDB aggregates 100 million rows in about a second on one laptop. What is the main reason?</p>",
      options: [
        { text: "It skips rows randomly", why: "Results are exact." },
        { text: "Columnar storage with vectorised execution over batches, plus multi-core parallelism", why: "Correct." },
        { text: "It sends work to the cloud", why: "It runs locally." }
      ],
      answer: 1,
      hint: "Batches of values per operator."
    }
  ],
  quiz: [
    { q: "What does a Gather node do?", options: ["Sorts data", "Collects results from parallel workers", "Writes the WAL"], answer: 1, explain: "Then finalize." },
    { q: "Partial aggregation means:", options: ["Only half the rows are read", "Each worker aggregates its share; results are combined", "Approximate results"], answer: 1, explain: "Exact." },
    { q: "Amdahl's law says speed-up is limited by:", options: ["Disk size", "The serial fraction of work", "Table names"], answer: 1, explain: "1/(s + (1-s)/n)." },
    { q: "Vectorised execution processes:", options: ["One row per call", "Batches of values per operator call", "Only vectors from embeddings"], answer: 1, explain: "Cache and SIMD friendly." },
    { q: "Why can parallelism hurt under high concurrency?", options: ["It loses data", "It disables indexes", "Queries compete for the same cores"], answer: 2, explain: "Oversubscription." },
    { q: "In distributed engines, rows move between stages through:", options: ["The WAL", "Triggers", "Exchanges (shuffles)"], answer: 2, explain: "By key." }
  ],
  project: {
    id: "parallel-project",
    title: "Parallelism settings for a mixed server",
    kind: "decision",
    instructions: "<p>A 32-core PostgreSQL server runs an OLTP app (hundreds of short queries a second) and 5–40 analysts' reports on large tables during the day. Reports are slow and the app suffers at peaks. Plan parallelism and workload separation.</p>",
    prompts: [
      { label: "Parallel settings and limits.", rows: 4 },
      { label: "Workload separation and longer-term changes.", rows: 4 }
    ],
    checklist: ["Per-query worker limit.", "Global worker cap leaving cores for OLTP.", "Analyst role settings.", "Replica or warehouse for reports.", "Monitoring."],
    model: "<p>max_parallel_workers = 12 (leaving 20 cores for OLTP), max_parallel_workers_per_gather = 2 by default, 4 for the analyst role at quiet hours; parallel_setup_cost kept so short queries stay serial. Analysts connect to a read replica with its own limits; heavy reports move to the warehouse via CDC. Monitor CPU, run queue length and report p95; revisit caps when concurrency changes.</p>",
    hint: "Protect OLTP cores first.",
    stretch: ["How do warehouses handle this with concurrency scaling?"]
  }
});
