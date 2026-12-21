// Data Engineering · Chapter 5 · Schedules, logical dates and backfills
window.LESSONS.push({
  id: "schedule",
  title: "Schedules, logical dates and backfills",
  summary: "Cron schedules, data intervals and logical dates, catchup after outages, backfills of history, time zones and sensors.",
  sections: [
    {
      heading: "The problem",
      html: `<p>The scheduler was down for three days during an upgrade. When it came back, the team turned on catchup and watched three missed runs go green. A week later finance notices that days 2, 3 and 4 hold identical numbers. Every run had loaded "yesterday" by the wall clock, which was the same day each time. The runs succeeded. The data was wrong.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A schedule (often a <b>cron</b> expression like <code>0 5 * * *</code>, 05:00 daily) creates one <b>run per interval</b>. Each run should know which slice of time it is responsible for:</p><ul><li>The <b>data interval</b>: for a daily job, [day D, day D+1). Half-open: includes the start, excludes the end.</li><li>The <b>logical date</b> (Airflow's <code>{{ ds }}</code>): the start of that interval. A run for day 5 normally starts after day 5 ends, on day 6.</li></ul><p>If the job reads the clock (<code>CURRENT_DATE - 1</code>), its result depends on <b>when</b> it runs. If it reads its logical date, it loads the same slice whenever it runs: today, during catchup, or in a backfill a year later.</p><p><b>Catchup</b> tells the scheduler to create runs for intervals it missed. A <b>backfill</b> is a deliberate run of past intervals, for example after fixing a bug.</p><p>In the diorama, the scheduler restarts after three missed days. Turn catchup on and choose what date the job reads.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Half-open intervals avoid double counting: an order at exactly midnight belongs to the next day only. Write filters as <code>ts &gt;= start AND ts &lt; end</code>, never <code>BETWEEN</code> on timestamps.</p><p><b>Time zones</b> bite twice a year: a daily job in local time has a 23-hour and a 25-hour day around daylight saving changes. Store timestamps in UTC; define business days explicitly.</p><p>Backfills can overload sources and warehouses. Limit how many past runs execute at once (<code>max_active_runs</code>), and make sure every run overwrites only its own partition, so the order of runs does not matter.</p><p><b>Sensors</b> wait for a condition (a file exists, a partition is ready) before a task starts. Long-running sensors hold worker slots; prefer deferrable or event-based waits.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Runs for days 2, 3, 4 were missed; day 5's run is due on day 6.</p><ul><li>No catchup: only day 5 runs. Days 2-4 stay empty.</li><li>Catchup, job reads <code>CURRENT_DATE - 1</code>: all four runs happen on day 6 and all read day 5. Partitions 2, 3 and 4 contain day 5's orders.</li><li>Catchup, job reads <code>{{ ds }}</code>: each run loads its own day. All four partitions are right.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A data interval is half-open. Return the orders in [day 2, day 4).</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Airflow</b>: <code>schedule</code>, <code>catchup</code>, <code>{{ ds }}</code> and <code>data_interval_start</code>, <code>airflow dags backfill</code>, deferrable sensors. <b>Dagster</b>: partitioned assets and backfills over partition ranges. <b>Prefect</b>: schedules with parameters. <b>dbt</b>: <code>--vars</code> to pass a date. Cloud schedulers (EventBridge Scheduler, Cloud Scheduler) only fire at times; the job must handle intervals itself.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Reading the clock</b> inside jobs.</li><li><b>Catchup on</b> for a job that is not idempotent.</li><li><b>BETWEEN on timestamps</b>, double counting midnight.</li><li><b>Local-time schedules</b> without thinking about daylight saving.</li><li><b>Unbounded backfills</b> that start 365 runs at once.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Pass the logical date or data interval into every job.</li><li>Use half-open intervals in filters.</li><li>Make runs overwrite their own partition so catchup and backfills are safe.</li><li>Limit concurrent backfill runs.</li><li>Keep timestamps in UTC and define business days explicitly.</li></ol>`
    }
  ],
  recap: [
    "Each scheduled run owns a data interval; its logical date is the interval start.",
    "Jobs should read their logical date, not the clock.",
    "Catchup creates missed runs; backfills re-run chosen past intervals.",
    "Half-open intervals: start inclusive, end exclusive.",
    "Limit backfill concurrency and watch time zones."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "schedule-backfill",
      title: "Backfill duration",
      instructions: "<p>You must backfill 90 daily runs. Each run takes 12 minutes and you allow 6 at a time. About how many minutes does the backfill take?</p>",
      unit: "minutes",
      answer: 180,
      range: [179, 181],
      steps: "90 runs ÷ 6 at a time = 15 waves. 15 × 12 = 180 minutes.",
      hint: "How many waves of 6?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "schedule-interval",
      title: "Midnight orders",
      instructions: "<p>A daily job filters <code>created_at BETWEEN '2025-03-01' AND '2025-03-02'</code>. What is wrong?</p>",
      options: [
        { text: "Nothing", why: "Midnight is included twice." },
        { text: "BETWEEN is slower than >=", why: "Speed is not the issue." },
        { text: "Orders at exactly midnight on 03-02 are counted in both days", why: "Correct. BETWEEN includes both ends; use >= start AND < end." }
      ],
      answer: 2,
      hint: "BETWEEN is inclusive on both ends."
    },
    {
      kind: "scenario",
      type: "order",
      id: "schedule-fix",
      title: "Fix and restate history",
      instructions: "<p>A bug corrupted 30 days of a daily table. Order the recovery steps.</p>",
      items: ["Deploy the fixed job that reads its logical date", "Backfill the 30 affected days with limited concurrency", "Compare restated totals with the source", "Tell users which days changed"],
      hint: "Fix, re-run, verify, communicate.",
      explain: "Fix the code, backfill, check, then announce."
    }
  ],
  quiz: [
    { q: "What is a run's logical date?", options: ["The time it started", "The start of the data interval it is responsible for", "The date it was written"], answer: 1, explain: "It names the slice of data." },
    { q: "Why should jobs not read CURRENT_DATE?", options: ["Their result would depend on when they run", "It is slow", "It is not SQL"], answer: 0, explain: "Catchup and backfills would load the wrong day." },
    { q: "What does catchup do?", options: ["Speeds up runs", "Creates runs for missed intervals", "Deletes old runs"], answer: 1, explain: "It fills gaps after downtime." },
    { q: "A half-open interval [a, b) includes:", options: ["b but not a", "both", "a but not b"], answer: 2, explain: "Start inclusive, end exclusive." },
    { q: "Why limit concurrent backfill runs?", options: ["Because only one is allowed", "To avoid overloading sources and warehouses", "To save logs"], answer: 1, explain: "Hundreds at once can take systems down." },
    { q: "What does a sensor do?", options: ["Waits for a condition before a task starts", "Measures CPU", "Encrypts data"], answer: 0, explain: "For example, wait for a file." }
  ],
  project: {
    id: "schedule-project",
    title: "Make a job backfill-safe",
    kind: "decision",
    instructions: "<p>A job runs at 02:00 Berlin time: <code>INSERT INTO sales_daily SELECT ... WHERE sold_at::date = CURRENT_DATE - 1</code>. You must backfill 2 years. Rewrite the plan.</p>",
    prompts: [
      { label: "What changes in the query and the write?", rows: 4 },
      { label: "How will you run the 2-year backfill safely?", rows: 3 }
    ],
    checklist: ["The query uses the data interval.", "The write overwrites one partition.", "Timestamps and business days are explicit about time zone.", "Backfill concurrency is limited."],
    model: "<p>Pass the interval in: <code>WHERE sold_at &gt;= :start AND sold_at &lt; :end</code>, with start and end computed as Berlin midnights converted to UTC. Replace INSERT with an atomic overwrite of <code>sale_date = :ds</code>. Backfill 730 runs with at most 8 at a time, watch warehouse load, then compare monthly totals with the source system.</p>",
    hint: "Interval in, one partition out.",
    stretch: ["What happens on the 23-hour day in March?"]
  }
});
