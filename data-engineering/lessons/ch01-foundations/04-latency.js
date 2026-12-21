// Data Engineering · Chapter 1 · Batch, streaming and freshness
window.LESSONS.push({
  id: "latency",
  title: "Batch, streaming and freshness",
  summary: "Measure how old data is when someone sees it, and pick batch, micro-batch or streaming from what each consumer really needs.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Three teams read the same purchases. Finance closes the books once a day. Operations watches a dashboard during the day. The fraud team must block a stolen card within a minute. If one pipeline serves all three, it is either too slow for fraud or needlessly expensive for finance.</p><p>The useful measure is <b>freshness</b>: how old the newest data is when someone can actually see it.</p>`
    },
    {
      heading: "How it works",
      html: `<p>There are three ways to process data:</p><ul><li><b>Batch</b>: collect a bounded set (for example, yesterday) and process it in one run. Simple, cheap, easy to rerun.</li><li><b>Micro-batch</b>: run small batches every few minutes. Still batch logic, but fresher.</li><li><b>Streaming</b>: process each event as it arrives, keeping results continuously up to date.</li></ul><p>End-to-end delay is the sum of every wait: <b>time until the next run</b>, plus <b>processing time</b>, plus publishing. An event that just misses an hourly run waits almost an hour, then waits for processing too.</p><p>In the diorama, pick who is waiting and how often the pipeline runs. Watch the worst delay, and how many runs a day each choice costs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Three clocks describe each event:</p><ul><li><b>Event time</b>: when it happened in the real world.</li><li><b>Ingestion time</b>: when the platform received it.</li><li><b>Processing time</b>: when the computation ran.</li></ul><p>Phones go offline and networks retry, so events can arrive minutes or hours after they happened. A batch job "for 10:00 to 11:00" must decide how long to wait for late events. Streaming systems use <b>watermarks</b> for the same decision (chapter 6).</p><p>Freshness costs money. A job every 5 minutes runs 288 times a day instead of once; a stream runs all the time. Choose the slowest option that still meets the need.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>An hourly job runs on the hour and takes 5 minutes. A purchase at 10:02 waits for the 11:00 run and is visible at 11:05.</p><p>Delay = 58 minutes waiting + 5 minutes processing = <b>63 minutes</b>. A "data within 60 minutes" promise is broken by the hourly schedule, even though the job "runs every hour". A 15-minute schedule with 3 minutes of processing has a worst case of about 18 minutes.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>The sample <code>events</code> table records <code>event_min</code> (when it happened) and <code>arrival_min</code> (when it arrived). Find the worst gap.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Batch: SQL in <b>Snowflake</b>, <b>BigQuery</b> or <b>Spark</b>, scheduled by <b>Airflow</b> or <b>Dagster</b>. Micro-batch: <b>Spark Structured Streaming</b> triggers, <b>Snowpipe</b>. Streaming: <b>Apache Flink</b>, <b>Kafka Streams</b>, <b>Google Dataflow</b> (Apache Beam). Many teams run a stream for the few real-time needs and batch for everything else.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Measuring "job succeeded" instead of data age.</b> A successful run can process an old snapshot.</li><li><b>Forgetting processing time.</b> An interval equal to the target always misses it.</li><li><b>Streaming everything.</b> Most reports do not need it, and streams cost more to build and run.</li><li><b>Ignoring late events.</b> Yesterday's total keeps changing if late events arrive after the run.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write a freshness target per consumer, such as "99% of events visible within 15 minutes".</li><li>Measure the newest event time in the served table and alert on its age.</li><li>Pick the slowest, cheapest mode that meets the target.</li><li>Decide how long to wait for late data, and how to correct totals when it arrives.</li></ol>`
    }
  ],
  recap: [
    "Freshness is the age of the newest data a person can see.",
    "End-to-end delay = wait for the next run + processing + publishing.",
    "Batch is simple and cheap; streaming is fresh and costly; micro-batch sits between.",
    "Event time, ingestion time and processing time are different clocks.",
    "Choose the slowest mode that meets each consumer's target."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "latency-worst",
      title: "Worst case delay",
      instructions: "<p>A job runs every 30 minutes and takes 4 minutes. What is the worst-case delay, in minutes, for an event that just misses a run?</p>",
      unit: "minutes",
      answer: 34,
      range: [33.5, 34.5],
      steps: "Up to 30 minutes waiting + 4 minutes processing = 34.",
      hint: "Add the interval and the processing time."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "latency-sort",
      title: "Batch or stream?",
      instructions: "<p>Sort each need into the cheapest approach that meets it.</p>",
      buckets: ["Daily batch", "Micro-batch (minutes)", "Streaming (seconds)"],
      items: [
        { text: "Monthly invoice totals", bucket: "Daily batch", why: "Nobody needs it fresher than a day." },
        { text: "Blocking a card on a suspicious purchase", bucket: "Streaming (seconds)", why: "A decision is needed before the next purchase." },
        { text: "A warehouse stock dashboard refreshed during the day", bucket: "Micro-batch (minutes)", why: "Minutes are fine; seconds are not needed." },
        { text: "Training a recommendation model each night", bucket: "Daily batch", why: "Nightly runs match the training schedule." },
        { text: "Live ride-sharing driver locations on a map", bucket: "Streaming (seconds)", why: "Positions are useless after a few seconds." }
      ],
      hint: "Pick the slowest option that still works."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "latency-monitor",
      title: "Is the data fresh?",
      instructions: "<p>The dashboard job ran successfully at 09:00. How do you know the data is fresh?</p>",
      options: [
        { text: "Check the newest event time in the served table and alert if it is older than the target", why: "Correct. Measure the data's age, not the job's status." },
        { text: "The job succeeded, so it is fresh", why: "The job may have read a source that stopped updating at 03:00." },
        { text: "Run the job more often", why: "More runs of a stale source are still stale." }
      ],
      answer: 0,
      hint: "Measure the data, not the job."
    }
  ],
  quiz: [
    { q: "What is freshness?", options: ["How fast a query runs", "The age of the newest data a user can see", "How often the job is edited"], answer: 1, explain: "It measures data age at the point of use." },
    { q: "An event happens at 10:02; an hourly job runs on the hour and takes 5 minutes. When is it visible?", options: ["10:05", "10:07", "11:05"], answer: 2, explain: "It waits for the 11:00 run, then 5 minutes of processing." },
    { q: "What is event time?", options: ["When something happened", "When it was processed", "When it was deleted"], answer: 0, explain: "Event time is the real-world time of the event." },
    { q: "Which mode keeps results continuously up to date?", options: ["Streaming", "Daily batch", "Monthly batch"], answer: 0, explain: "Streams process each event on arrival." },
    { q: "Why not stream everything?", options: ["It costs more to build and run than most needs justify", "Streams lose data", "Streams cannot use SQL"], answer: 0, explain: "Use streaming where freshness pays for itself." },
    { q: "How many runs a day does a 5-minute micro-batch make?", options: ["24", "96", "288"], answer: 2, explain: "1,440 minutes ÷ 5 = 288." }
  ],
  project: {
    id: "latency-project",
    title: "Freshness targets for three teams",
    kind: "decision",
    instructions: "<p>Finance, operations and fraud all read purchase events. Write a freshness target for each, choose how to process each, and explain how you would prove the targets are met.</p>",
    prompts: [
      { label: "Target and processing mode for each team.", rows: 4 },
      { label: "How you measure and alert on freshness.", rows: 3 }
    ],
    checklist: ["I wrote measurable targets.", "I chose the cheapest mode that meets each.", "I measure data age, not job success."],
    model: "<p>Finance: complete previous day by 06:00, daily batch after a 2-hour wait for late events. Operations: 99% of events visible within 20 minutes, batch every 15 minutes (worst case about 18). Fraud: decision within 1 minute, a stream feeding the fraud model. Each served table exposes MAX(event_time); a monitor compares it with the clock and alerts the owning team when the age exceeds the target.</p>",
    hint: "Each team gets its own target and its own path.",
    stretch: ["How would you correct yesterday's finance numbers when late events arrive?"]
  }
});
