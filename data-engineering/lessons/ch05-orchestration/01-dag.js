// Data Engineering · Chapter 5 · DAGs and the critical path
window.LESSONS.push({
  id: "dag",
  title: "DAGs, dependencies and the critical path",
  summary: "Model pipelines as directed acyclic graphs: dependencies, parallelism, the critical path, fan-out and fan-in, and why more workers stop helping.",
  sections: [
    {
      heading: "The problem",
      html: `<p>The nightly pipeline runs a little longer each month. It used to finish at 06:30; now it finishes at 07:05 and the morning report is late. The team doubles the workers. The run gets faster, but only a little, and then not at all. Speeding up a pipeline means knowing which tasks the finish time really depends on.</p>`
    },
    {
      heading: "How it works",
      html: `<p>An orchestrator describes a pipeline as a <b>DAG</b>: a <b>directed acyclic graph</b>. Each node is a <b>task</b>; each arrow says "this task needs that one to finish first". Acyclic means no loops: a task can never wait on itself.</p><ul><li>Tasks with no path between them can run <b>in parallel</b>, if workers are free.</li><li><b>Fan-out</b>: one task feeds many (split a job by region). <b>Fan-in</b>: many tasks feed one (a join waits for every input).</li><li>The <b>critical path</b> is the longest chain of dependent tasks, measured in time. The run can never finish faster than it, however many workers you add.</li></ul><p>In the diorama, a nightly DAG must publish by 07:00. Change the number of workers and split the slow join into parallel parts. The blocks show each task; after the run, the critical path lights up.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A scheduler keeps a queue of <b>ready</b> tasks (all upstream tasks done) and hands them to free workers. When several are ready, good schedulers start the one with the longest remaining path first.</p><p>Two limits decide the finish time:</p><ul><li><b>Total work ÷ workers</b>: with 1 worker, every minute of work happens one after another.</li><li><b>The critical path</b>: with unlimited workers, dependent tasks still run in sequence.</li></ul><p>The run takes at least the larger of the two. Once workers are enough, only shortening the critical path helps: split a long task into parallel parts, make it incremental, or remove an unnecessary dependency.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Tasks: extract_orders 20 → clean_orders 25; extract_payments 15 → clean_payments 10; extract_crm 10; all feed join_revenue 40 → publish 5. Total work: 125 minutes. Critical path: 20 + 25 + 40 + 5 = <b>90 minutes</b>.</p><ul><li>1 worker: 125 minutes, 07:05. Late.</li><li>2 workers: 90 minutes, 06:30. 4 workers: still 90.</li><li>Split the join into three 14-minute parts plus a 3-minute combine: the critical path becomes 20 + 25 + 14 + 3 + 5 = <b>67 minutes</b>.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Orchestrators record every task run. From the audit table, find the longest task in each stage: the best candidates for shortening.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Airflow</b> builds DAGs in Python with <code>&gt;&gt;</code> between tasks; <b>Dagster</b> derives the graph from asset dependencies; <b>Prefect</b> from function calls in a flow; <b>dbt</b> from <code>ref()</code>. Airflow's Gantt view and Dagster's run timeline show where time goes. Concurrency settings such as <code>max_active_tasks</code> and pools cap parallelism.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Adding workers</b> when the critical path is the limit.</li><li><b>Unneeded dependencies</b>, such as making every task wait for every extract.</li><li><b>One giant task</b> that hides parallelism inside.</li><li><b>Cycles</b> sneaking in through shared tables written and read by different DAGs.</li><li><b>Not measuring</b> task durations over time.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Draw the DAG and find the critical path before optimising.</li><li>Keep tasks small and focused, so they can run in parallel.</li><li>Depend only on what a task really reads.</li><li>Track task durations and alert when the critical path grows.</li><li>Split long tasks by partition (date, region) for fan-out.</li></ol>`
    }
  ],
  recap: [
    "A DAG is tasks plus dependencies, with no cycles.",
    "Independent tasks can run in parallel; fan-in waits for all inputs.",
    "The critical path is the longest dependent chain; it bounds the run time.",
    "Run time is at least max(total work ÷ workers, critical path).",
    "Shorten the critical path by splitting or removing dependencies."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "dag-crit",
      title: "Find the critical path",
      instructions: "<p>A → B → D and A → C → D. A takes 10 min, B 30, C 45, D 5. With unlimited workers, how many minutes does the run take?</p>",
      unit: "minutes",
      answer: 60,
      range: [59, 61],
      steps: "Paths: A-B-D = 45, A-C-D = 60. The longest is 60.",
      hint: "D waits for both B and C."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "dag-speed",
      title: "Workers did not help",
      instructions: "<p>Going from 4 to 16 workers did not change a 3-hour run. Its longest chain of tasks adds up to 2 h 55 min. What helps?</p>",
      options: [
        { text: "Go to 64 workers", why: "More workers cannot shorten a chain of dependent tasks." },
        { text: "Shorten the critical path: split or speed up tasks on it", why: "Correct. The run is bound by the chain, not by workers." },
        { text: "Run the DAG twice", why: "That doubles the work." }
      ],
      answer: 1,
      hint: "Compare the run time with its longest chain."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "dag-shape",
      title: "Fan-out or fan-in?",
      instructions: "<p>Sort each pattern.</p>",
      buckets: ["Fan-out", "Fan-in"],
      items: [
        { text: "One extract feeds loads for 20 regions", bucket: "Fan-out", why: "One to many." },
        { text: "A report waits for orders, payments and CRM", bucket: "Fan-in", why: "Many to one." },
        { text: "A model build triggers 6 dashboard refreshes", bucket: "Fan-out", why: "One to many." },
        { text: "A combine step waits for 3 regional joins", bucket: "Fan-in", why: "Many to one." }
      ],
      hint: "Count arrows in and out."
    }
  ],
  quiz: [
    { q: "What does acyclic mean in a DAG?", options: ["No task can depend on itself through a loop", "Tasks run once a year", "There is only one path"], answer: 0, explain: "No cycles." },
    { q: "What is the critical path?", options: ["The longest chain of dependent tasks by time", "The task with the most retries", "The first task"], answer: 0, explain: "It bounds the run time." },
    { q: "With unlimited workers, a run takes at least:", options: ["Zero", "The shortest task", "The length of the critical path"], answer: 2, explain: "Dependencies are sequential." },
    { q: "Which change shortens the critical path?", options: ["Adding workers", "Splitting a long task on it into parallel parts", "Adding a dependency"], answer: 1, explain: "Parallel parts shorten the chain." },
    { q: "Fan-in means:", options: ["One task feeds many", "A task retries", "One task waits for several upstream tasks"], answer: 2, explain: "Many to one." },
    { q: "With one worker, run time equals:", options: ["The critical path", "The sum of all task durations", "The longest task"], answer: 1, explain: "Everything runs in sequence." }
  ],
  project: {
    id: "dag-project",
    title: "Speed up a slow nightly DAG",
    kind: "decision",
    instructions: "<p>A nightly DAG has 40 tasks and takes 4 hours with 8 workers; it must finish in 2.5. The Gantt chart shows a chain of 6 tasks taking 3 h 40 min, including one 2-hour full rebuild of a 1-billion-row fact. Plan the fix.</p>",
    prompts: [
      { label: "What limits the run, and how do you know?", rows: 3 },
      { label: "Which changes will you make, and what run time do you expect?", rows: 4 }
    ],
    checklist: ["I identified the critical path as the limit.", "I proposed shortening it, not adding workers.", "I estimated the new run time."],
    model: "<p>Total work spread over 8 workers is not the limit; the 3 h 40 min chain is. Make the 2-hour full rebuild incremental (only yesterday's partitions, about 10 minutes) or split it by date range into parallel parts, and check whether every dependency on the chain is real. Removing 1 h 50 min from the chain brings the run to about 1 h 50 min to 2 h, within the 2.5-hour window.</p>",
    hint: "Workers do not shorten chains.",
    stretch: ["How would you alert when the critical path grows by 20% month over month?"]
  }
});
