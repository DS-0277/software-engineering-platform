// Data Engineering · Chapter 6 · Event time, windows and watermarks
window.LESSONS.push({
  id: "windows",
  title: "Event time, windows and watermarks",
  summary: "Aggregate unbounded streams correctly: event time vs processing time, tumbling, sliding and session windows, watermarks, late data and the latency trade-off.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A live dashboard counts orders per 10 minutes. During a mobile network outage, phones queue their events and send them 15 minutes later. The dashboard shows a dip followed by a spike that never happened. It counted events when they <b>arrived</b>, not when they <b>happened</b>. And when it switches to event time, it has to decide how long to wait for stragglers before publishing a number.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every event has two times:</p><ul><li><b>Event time</b>: when it happened, stamped by the device or source.</li><li><b>Processing time</b>: when the stream processor sees it.</li></ul><p>Streams are endless, so aggregates are computed over <b>windows</b>:</p><ul><li><b>Tumbling</b>: fixed, back to back, no overlap (10:00–10:10, 10:10–10:20).</li><li><b>Sliding (hopping)</b>: fixed size, overlapping (10 minutes, every minute).</li><li><b>Session</b>: per key, closed after a gap of inactivity (a user session ends after 30 idle minutes).</li></ul><p>With event time, the processor must guess when a window is complete. A <b>watermark</b> is that guess: "no events older than T should still arrive". Typically T is the largest event time seen minus an allowed lateness. When the watermark passes a window's end, the window closes and emits its result. Events that arrive after that are <b>late</b>.</p><p>In the diorama, choose the time basis and the allowed lateness, and watch windows close.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The watermark trades <b>completeness</b> for <b>latency</b>: wait longer and fewer events are late, but results come out later, and the processor keeps more windows open in memory.</p><p>Late events can be handled in three ways: drop them, send them to a <b>side output</b> for later correction, or <b>update</b> the already-emitted result (allowed lateness with retractions or upserts), which downstream systems must be able to accept.</p><p>Watermarks are per partition and the overall watermark is the <b>minimum</b>, so one idle or slow partition holds every window open. Processors offer idleness timeouts for this.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Eight events (event time → arrival): a 8→9, b 12→13, c 12→14, a 8→16 (repeat), d 16→19, f 25→28, e 19→29, g 25→30. True counts per event-time window: 2, 4, 2.</p><ul><li>Processing time: 1, 4, 2, and 1 spilled into 10:30–10:40.</li><li>Event time, 0 lateness: window 1 closes when b arrives, so the repeated a is dropped; window 2 closes at f, dropping e. Counts 1, 3, 2.</li><li>5 minutes: the repeat of a is kept, e still dropped: 2, 3, 2.</li><li>10 minutes: 2, 4, 2, published 10 minutes later.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Tumbling windows in SQL are integer division of the event time. Count events per 10-minute window.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Apache Flink</b> has the richest event-time model (watermark strategies, allowed lateness, side outputs) and Flink SQL <code>TUMBLE</code>, <code>HOP</code>, <code>SESSION</code>. <b>Spark Structured Streaming</b> uses <code>withWatermark</code> and <code>window()</code>. <b>Kafka Streams</b> has grace periods. <b>Google Dataflow</b> (Apache Beam) introduced much of this vocabulary. Streaming databases such as <b>RisingWave</b> and <b>Materialize</b> express windows in SQL.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Processing-time windows</b> for business metrics.</li><li><b>Zero lateness</b> on mobile or IoT data.</li><li><b>Unbounded lateness</b>, so state grows forever.</li><li><b>Ignoring idle partitions</b> that stall the watermark.</li><li><b>Trusting device clocks</b> blindly; sanity-check far-future timestamps.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Window by event time.</li><li>Measure real lateness (arrival − event time) and set the watermark from its high percentiles.</li><li>Send late events to a side output and correct, rather than silently dropping them.</li><li>Set idleness timeouts.</li><li>Document how final a streamed number is.</li></ol>`
    }
  ],
  recap: [
    "Event time is when it happened; processing time is when it was seen.",
    "Tumbling, sliding and session windows group endless streams.",
    "A watermark says when a window is complete enough to emit.",
    "Waiting longer means fewer late events but slower results.",
    "Late events: drop, side output, or update results."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "windows-state",
      title: "Open windows",
      instructions: "<p>Tumbling windows of 5 minutes, allowed lateness 20 minutes. At any moment, roughly how many windows per key are still open (the current one plus those still accepting late events)?</p>",
      unit: "windows",
      answer: 5,
      range: [5, 5],
      steps: "20 minutes of lateness ÷ 5-minute windows = 4 earlier windows, plus the current one: 5.",
      hint: "How many windows fit in the lateness?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "windows-kind",
      title: "Which window?",
      instructions: "<p>Choose the window type.</p>",
      buckets: ["Tumbling", "Sliding", "Session"],
      items: [
        { text: "Orders per hour for a report", bucket: "Tumbling", why: "Fixed, non-overlapping buckets." },
        { text: "A moving 10-minute average updated every minute", bucket: "Sliding", why: "Overlapping windows." },
        { text: "Pages viewed per visit, a visit ending after 30 idle minutes", bucket: "Session", why: "Defined by gaps." },
        { text: "Daily active users per calendar day", bucket: "Tumbling", why: "Fixed days." }
      ],
      hint: "Fixed, overlapping, or gap-based?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "windows-late",
      title: "Late but important",
      instructions: "<p>A billing stream must count every usage event, even ones that arrive hours late after an outage, but also needs a live estimate. What do you do?</p>",
      options: [
        { text: "Emit live results with a short watermark, send late events to a side output, and correct billing in a batch job", why: "Correct. Fast and complete, at different times." },
        { text: "Drop late events", why: "Billing must be complete." },
        { text: "Wait 24 hours before emitting anything", why: "No live estimate." }
      ],
      answer: 0,
      hint: "Two needs, two paths."
    }
  ],
  quiz: [
    { q: "Which time should business metrics use?", options: ["Processing time", "Server boot time", "Event time"], answer: 2, explain: "When things really happened." },
    { q: "What is a watermark?", options: ["A guess that no events older than T should still arrive", "A logo", "A checksum"], answer: 0, explain: "It closes windows." },
    { q: "What does more allowed lateness cost?", options: ["Nothing", "Lost events", "Later results and more state"], answer: 2, explain: "Completeness vs latency." },
    { q: "A session window closes after:", options: ["A gap of inactivity for that key", "A fixed hour", "Every message"], answer: 0, explain: "Gap-based." },
    { q: "Why can one idle partition stall results?", options: ["Idle partitions delete data", "It cannot", "The overall watermark is the minimum across partitions"], answer: 2, explain: "Use idleness timeouts." },
    { q: "Where can late events go instead of being dropped?", options: ["A side output for correction", "Nowhere", "Back to the producer"], answer: 0, explain: "Keep them for later." }
  ],
  project: {
    id: "windows-project",
    title: "Live sales per minute",
    kind: "decision",
    instructions: "<p>A store wants live sales per minute on a wall screen, from tills that sometimes go offline for up to 20 minutes, plus an exact daily total for finance. Design the windows, watermark and late-data handling.</p>",
    prompts: [
      { label: "Window type, time basis and watermark.", rows: 3 },
      { label: "How late events reach the screen and finance.", rows: 4 }
    ],
    checklist: ["Event-time tumbling windows of 1 minute.", "Watermark from measured lateness.", "Late events go to a side output, not dropped.", "Finance total comes from a complete batch."],
    model: "<p>1-minute tumbling windows on event time, with a 2-minute watermark so the screen stays live. Late till events (up to 20 minutes) go to a side output that updates the affected minutes in the store's table, so the screen corrects itself. Finance reads a daily batch total computed after midnight plus a 1-hour grace, from the complete event log.</p>",
    hint: "The screen and finance need different completeness.",
    stretch: ["What if a till's clock is 3 hours wrong?"]
  }
});
