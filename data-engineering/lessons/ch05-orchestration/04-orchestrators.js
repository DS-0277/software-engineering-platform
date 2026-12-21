// Data Engineering · Chapter 5 · Airflow, Dagster and Prefect compared
window.LESSONS.push({
  id: "orchestrators",
  title: "Airflow, Dagster and Prefect compared",
  summary: "What an orchestrator does, task-based vs asset-based thinking, time vs data-aware triggers, and how to choose between Airflow, Dagster, Prefect and managed services.",
  sections: [
    {
      heading: "The problem",
      html: `<p>The sales report runs at 03:00 every night because the CRM sync is "usually done by 02:00". Tonight the sync finishes at 03:40. The report runs on yesterday's CRM data, looks perfectly normal, and the sales team works from wrong numbers all day. The schedule was a guess about when data would be ready. Modern orchestrators can trigger on the data itself.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every orchestrator does the same core jobs: define dependencies, trigger runs, retry and time out, pass parameters such as the logical date, keep run history and logs, and alert. They differ in how you think about the work:</p><ul><li><b>Task-based</b> (<b>Airflow</b>, <b>Prefect</b>): you describe steps to run. The data they produce is implicit.</li><li><b>Asset-based</b> (<b>Dagster</b>, and dbt for SQL): you describe the tables and files that should exist and how each is computed from others. The orchestrator knows what is stale and what depends on it.</li></ul><p>Triggers can be:</p><ul><li><b>Time</b>: cron schedules. Simple, but a guess about readiness.</li><li><b>Data-aware</b>: run when upstream data updates (Airflow Datasets/Assets, Dagster sensors and automation conditions, Prefect event triggers).</li><li><b>Events</b>: a file lands, a message arrives, an API calls in.</li></ul><p>In the diorama, choose how the report pipeline is triggered on a night when one input is late.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Airflow</b> is the most widely used: Python DAG files, a scheduler, workers (Celery, Kubernetes), a large library of operators. Since version 2.4 it supports data-aware scheduling, and Airflow 3 renames datasets to assets. <b>Dagster</b> models software-defined assets with types, partitions and lineage, and is strong at local development and testing. <b>Prefect</b> turns ordinary Python functions into flows with little ceremony, with a hosted control plane. Managed options include <b>Astronomer</b>, <b>Amazon MWAA</b> and <b>Google Cloud Composer</b> (all Airflow), <b>Dagster+</b> and <b>Prefect Cloud</b>.</p><p>Whatever the tool, a <b>freshness check</b> is a cheap safety net: if inputs are not updated by a deadline, alert before the report is due.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Inputs finish at 01:10, 01:30 and 03:40 tonight. The report takes 20 minutes and is due by 04:30.</p><ul><li>Cron 03:00: ready at 03:20, built on stale CRM data.</li><li>Cron 05:00: always fresh, but ready at 05:20, late every night.</li><li>Data-aware: starts at 03:40 when the last input updates, ready at 04:00, fresh and on time.</li><li>Plus a 03:30 freshness alert: the CRM owner hears about the delay before anyone else.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A freshness check compares expected days with delivered ones. For each calendar day, show whether a delivery row exists.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Choose by team and workload: Airflow for a big operator ecosystem and hiring pool; Dagster for asset lineage, partitions and testing; Prefect for Python-first teams that want little ceremony; cloud-native services (<b>AWS Step Functions</b>, <b>Azure Data Factory</b>, <b>Google Workflows</b>) for simple flows inside one cloud; <b>dbt Cloud</b> jobs when the work is only SQL models. Many platforms combine an orchestrator with dbt for the SQL layer.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Cron times as readiness guesses.</b></li><li><b>Heavy processing inside the orchestrator</b> instead of in the warehouse or Spark.</li><li><b>One DAG per table</b> with hidden cross-DAG dependencies.</li><li><b>Choosing a tool by popularity</b> without trying local development and testing.</li><li><b>No freshness alerts.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Trigger on data where readiness varies; use time where it does not.</li><li>Let the orchestrator coordinate, and engines do the heavy work.</li><li>Model dependencies on data explicitly, across pipelines.</li><li>Add freshness checks with deadlines and owners.</li><li>Pick a tool by trying a real pipeline in it, including tests and local runs.</li></ol>`
    }
  ],
  recap: [
    "Orchestrators handle dependencies, triggers, retries, parameters, history and alerts.",
    "Task-based tools describe steps; asset-based tools describe the data to produce.",
    "Cron triggers guess readiness; data-aware triggers wait for real updates.",
    "Airflow, Dagster and Prefect differ in model and developer experience.",
    "Freshness checks catch late inputs before reports are due."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "orchestrators-wait",
      title: "Cost of waiting",
      instructions: "<p>Inputs are ready between 01:30 and 03:40 on different nights. A report is scheduled at a fixed 04:00 so it is always fresh. On a night when inputs are ready at 01:30, how many minutes later is the report than a data-aware trigger would make it?</p>",
      unit: "minutes",
      answer: 150,
      range: [149, 151],
      steps: "Data-aware starts at 01:30; cron starts at 04:00. 04:00 − 01:30 = 150 minutes.",
      hint: "Compare the two start times."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "orchestrators-pick",
      title: "Pick a tool",
      instructions: "<p>A small team builds pipelines that produce about 200 warehouse tables, wants to see which tables are stale and what depends on them, and wants to unit-test pipelines locally. Which fits best?</p>",
      options: [
        { text: "Cron on one virtual machine", why: "No lineage, retries or visibility." },
        { text: "Dagster, with software-defined assets", why: "Correct. Asset lineage, staleness and local testing are its strengths." },
        { text: "A spreadsheet of start times", why: "Not an orchestrator." }
      ],
      answer: 1,
      hint: "They think in tables, not steps."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "orchestrators-trigger",
      title: "Time or data?",
      instructions: "<p>Choose the trigger for each job.</p>",
      buckets: ["Time trigger", "Data-aware trigger"],
      items: [
        { text: "A report that needs three syncs that finish at varying times", bucket: "Data-aware trigger", why: "Readiness varies." },
        { text: "A weekly email sent every Monday at 09:00", bucket: "Time trigger", why: "The time itself matters." },
        { text: "Rebuild a model whenever its source table updates", bucket: "Data-aware trigger", why: "Run when data changes." },
        { text: "Monthly invoice run on the 1st", bucket: "Time trigger", why: "A calendar event." }
      ],
      hint: "Does the time matter, or the data?"
    }
  ],
  quiz: [
    { q: "What is an asset-based orchestrator's central idea?", options: ["Describe only cron times", "Describe the data that should exist and how it is computed", "Run SQL by hand"], answer: 1, explain: "Dagster's software-defined assets." },
    { q: "Why can a cron trigger give wrong results without failing?", options: ["Cron is buggy", "It may run before inputs are updated", "Cron deletes data"], answer: 1, explain: "It guesses readiness." },
    { q: "Which tool is the most widely used open-source orchestrator?", options: ["Airflow", "Excel", "Git"], answer: 0, explain: "Huge ecosystem." },
    { q: "What does a data-aware trigger wait for?", options: ["A fixed time", "Upstream data to update", "A person to click"], answer: 1, explain: "Datasets/assets, sensors, events." },
    { q: "Where should heavy data processing happen?", options: ["In the warehouse, Spark or other engines", "Inside the scheduler process", "In the browser"], answer: 0, explain: "Orchestrators coordinate." },
    { q: "Managed Airflow services include:", options: ["Only Dagster+", "Astronomer, MWAA and Cloud Composer", "None exist"], answer: 1, explain: "Several clouds offer it." }
  ],
  project: {
    id: "orchestrators-project",
    title: "Choose an orchestrator",
    kind: "decision",
    instructions: "<p>A company has 150 cron jobs on two servers, some Python, some SQL, some dbt. Failures are found by users. Recommend an orchestrator and a migration plan.</p>",
    prompts: [
      { label: "Which tool and why, compared with at least one alternative?", rows: 4 },
      { label: "How will you migrate, and what do you gain first?", rows: 4 }
    ],
    checklist: ["I compared tools on model, testing, ecosystem and hosting.", "I planned an incremental migration.", "I added retries, alerts and freshness checks early.", "I replaced time guesses with data-aware triggers where readiness varies."],
    model: "<p>Choose managed Dagster or Airflow. Dagster fits if the team thinks in tables and wants lineage and local tests; Airflow if it needs many ready-made operators and a large hiring pool. Start by wrapping the most critical cron jobs as tasks with retries, timeouts and failure alerts, then move dbt into the orchestrator as assets, then replace fixed times with data-aware triggers for jobs with variable inputs. Retire the cron servers once all jobs have run cleanly for two weeks.</p>",
    hint: "Visibility and alerts are the first win.",
    stretch: ["How would you run old and new schedulers side by side without double runs?"]
  }
});
