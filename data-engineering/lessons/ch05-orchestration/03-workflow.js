// Data Engineering · Chapter 5 · Retries, timeouts and concurrency
window.LESSONS.push({
  id: "workflow",
  title: "Retries, timeouts and concurrency",
  summary: "Keep pipelines running through transient failures without hurting the systems they touch: retries with backoff, timeouts, pools, concurrency limits and alerting.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A pipeline copies twelve tables from the production database every hour. One night a brief network blip fails the payments copy, and nobody notices until morning. The team adds parallelism to make the run faster. Now all twelve copies open connections at once, the database refuses the extra ones, and real customers see checkout errors at the same moment. Reliability is about surviving failures <b>and</b> about not causing them.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Failures come in two kinds:</p><ul><li><b>Transient</b>: a timeout, a 503, a lock that clears, a dropped connection. Trying again a little later usually works.</li><li><b>Permanent</b>: a missing table, a syntax error, bad credentials. Retrying only wastes time; someone must fix it.</li></ul><p>Orchestrators give each task:</p><ul><li><b>Retries</b> with <b>exponential backoff</b>: wait 30 s, then 60 s, then 120 s, so a struggling system gets room to recover.</li><li><b>Timeouts</b>: a task that hangs is killed after a limit, instead of holding a worker forever.</li><li><b>Pools</b> and <b>concurrency limits</b>: at most N tasks that use a shared resource run at once, however many workers are free.</li></ul><p>In the diorama, twelve copy tasks share a database that allows 5 job connections. One task hits a network blip. Choose the pool size and whether to retry.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Retries are only safe when the task is <b>idempotent</b> (lesson 4.2). A retried load that appends will duplicate rows.</p><p>A pool is a counter of slots. A task takes a slot before it starts and gives it back when it ends; when no slot is free, the task waits in the queue. Size the pool <b>below</b> the resource's real limit, leaving room for other users, such as the application itself.</p><p>Retrying without a pool can make things worse: every failed task retries at once, and the overload repeats. This is called a <b>retry storm</b>. Backoff, jitter and pools together prevent it.</p><p>After the final retry fails, the task should <b>alert</b> a person, with the error and a link to the logs. A pipeline that fails silently is worse than one that fails loudly.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Twelve tasks, a 5-connection limit, one transient failure.</p><ul><li>Unlimited, no retries: 12 connections at once, 7 refused, plus the blip: only 4 tables copied.</li><li>Unlimited, retries: every table is copied in the end, but 10 connections are refused along the way, and checkout fails during each wave.</li><li>Pool of 4, no retries: never more than 4 connections, but the blip fails payments for good.</li><li>Pool of 4, retries: all 12 copied, nothing refused.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Orchestrators keep a record of every task run. List the failed tasks and how long they ran, so you can tell quick failures from slow ones.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Airflow</b>: <code>retries</code>, <code>retry_exponential_backoff</code>, <code>execution_timeout</code>, <b>pools</b> and <code>max_active_tasks</code>. <b>Dagster</b>: retry policies and concurrency limits by tag or pool. <b>Prefect</b>: <code>retries</code>, <code>retry_delay_seconds</code> and global concurrency limits. On the database side, <b>PgBouncer</b> caps connections, and PostgreSQL's <code>max_connections</code> sets the hard limit.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>No retries</b>, so a 2-second blip fails a night's run.</li><li><b>Retrying permanent errors</b> for hours.</li><li><b>Unlimited parallelism</b> against a shared production system.</li><li><b>No timeouts</b>, so one hung task blocks the DAG.</li><li><b>Retrying tasks that are not idempotent.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Retry transient failures 2 to 5 times with exponential backoff and jitter.</li><li>Fail fast on permanent errors.</li><li>Set a timeout on every task.</li><li>Put tasks that share a resource in a pool sized below its limit.</li><li>Alert a person when the final retry fails.</li></ol>`
    }
  ],
  recap: [
    "Transient failures pass with time; permanent ones need a fix.",
    "Retry with exponential backoff; only idempotent tasks are safe to retry.",
    "Timeouts stop hung tasks from holding workers.",
    "Pools cap how many tasks use a shared resource at once.",
    "Alert a person when retries are exhausted."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "workflow-backoff",
      title: "Total backoff wait",
      instructions: "<p>A task retries 4 times with exponential backoff starting at 30 seconds (30, 60, 120, 240). How many seconds does it wait in total before its last attempt?</p>",
      unit: "seconds",
      answer: 450,
      range: [449, 451],
      steps: "30 + 60 + 120 + 240 = 450 seconds.",
      hint: "Each wait doubles."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "workflow-kind",
      title: "Retry or fail fast?",
      instructions: "<p>Sort each failure.</p>",
      buckets: ["Retry with backoff", "Fail fast and alert"],
      items: [
        { text: "HTTP 503 Service Unavailable", bucket: "Retry with backoff", why: "Usually temporary." },
        { text: "relation \"orders_v2\" does not exist", bucket: "Fail fast and alert", why: "A missing table will not appear by waiting." },
        { text: "Connection reset by peer", bucket: "Retry with backoff", why: "A network blip." },
        { text: "Password authentication failed", bucket: "Fail fast and alert", why: "Credentials need a person." },
        { text: "Lock wait timeout exceeded", bucket: "Retry with backoff", why: "The lock usually clears." }
      ],
      hint: "Will waiting change the outcome?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "workflow-pool",
      title: "Size the pool",
      instructions: "<p>A database allows 100 connections. The application uses up to 80 at peak. How large should the pool for pipeline tasks be?</p>",
      options: [
        { text: "About 15, leaving headroom below the 20 that remain", why: "Correct. Stay below the real limit with a margin." },
        { text: "100", why: "The application would be starved." },
        { text: "Unlimited", why: "That is how outages start." }
      ],
      answer: 0,
      hint: "Others share the same limit."
    }
  ],
  quiz: [
    { q: "Which failure is worth retrying?", options: ["A SQL syntax error", "A missing table", "A network timeout"], answer: 2, explain: "Transient failures pass." },
    { q: "Why use exponential backoff?", options: ["To retry faster", "To save logs", "To give a struggling system more time between attempts"], answer: 2, explain: "Waits grow each time." },
    { q: "What does a pool limit?", options: ["How many tasks use a shared resource at once", "How many DAGs exist", "Disk size"], answer: 0, explain: "Slots for a resource." },
    { q: "What is a retry storm?", options: ["Many failed tasks retrying at once and overloading the system again", "A weather alert", "A slow query"], answer: 0, explain: "Backoff, jitter and pools prevent it." },
    { q: "Why set a timeout on every task?", options: ["To make tasks fail more", "Because SQL needs it", "So a hung task cannot hold a worker forever"], answer: 2, explain: "Hung tasks block the DAG." },
    { q: "Retries are safe only when the task is:", options: ["Fast", "Idempotent", "Written in Python"], answer: 1, explain: "Otherwise retries duplicate work." }
  ],
  project: {
    id: "workflow-project",
    title: "Harden a fragile pipeline",
    kind: "decision",
    instructions: "<p>A pipeline of 30 tasks calls two vendor APIs (rate-limited), copies from a production PostgreSQL database (200 connections, the app uses up to 170), and loads Snowflake. It fails about twice a week, usually on timeouts. Write its retry, timeout, pool and alert settings.</p>",
    prompts: [
      { label: "Retries, backoff and timeouts per kind of task.", rows: 4 },
      { label: "Pools and alerts.", rows: 3 }
    ],
    checklist: ["Transient failures retry with backoff.", "Permanent errors fail fast.", "Every task has a timeout.", "Pools keep the database below its limit.", "Final failures alert a named owner."],
    model: "<p>API tasks: 5 retries, exponential backoff from 30 s with jitter, honour Retry-After, 15-minute timeout, an API pool of 3 per vendor. Database copies: 3 retries from 60 s, 30-minute timeout, a pool of 20 (below the 30 free connections). Snowflake loads: 2 retries, 1-hour timeout. All tasks are idempotent (overwrite or MERGE). When a final retry fails, page the on-call data engineer with the task, error and log link; warnings go to the team channel.</p>",
    hint: "Each kind of task fails in its own way.",
    stretch: ["How would you notice a task that now always needs 2 retries to pass?"]
  }
});
