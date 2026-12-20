// Cloud Computing · Chapter 9 · Metrics, logs and distributed traces
window.LESSONS.push({
  id: "traces",
  title: "Metrics, logs and distributed traces",
  summary: "Follow a slow request across services and estimate telemetry volume.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Metrics aggregate measurements such as counts and durations. Logs describe individual events. A distributed trace links timed operations called spans using a shared trace ID. A slow checkout might spend most of its time waiting on one payment call.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Find a high-latency interval in a chart, inspect a trace from that interval and use the trace ID to locate detailed logs. On parallel branches, the longest dependent path determines elapsed time. Adding every span can double count overlapping work.</p><p><strong>Traces/s</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Instrumentation libraries create a <b>span</b> for each operation with a start time, duration, attributes and the IDs of its trace and parent span. When a service calls another, it passes the trace context in an HTTP header (the W3C <code>traceparent</code> standard), so the next service’s spans join the same trace.</p><p><b>OpenTelemetry</b> is the vendor-neutral standard for producing metrics, logs and traces. Code instrumented once can send data to any provider’s backend or an open-source one. A <b>collector</b> receives, filters, samples and forwards the data.</p><p><b>Head sampling</b> decides at the start of a request whether to keep its trace (cheap but blind to errors that happen later). <b>Tail sampling</b> waits until the trace finishes and keeps all slow or failed ones (smarter but needs buffering).</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Locate a latency spike</li><li>Open a trace from that interval</li><li>Identify its slowest dependent span</li><li>Find related logs by identifier</li></ol><p>Rare failures may be missed by sampling. Keep aggregate error counters and avoid recording secrets or personal payloads.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Observability services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Metrics and dashboards</td><td>CloudWatch</td><td>Azure Monitor</td><td>Cloud Monitoring</td></tr><tr><td>Logs</td><td>CloudWatch Logs</td><td>Log Analytics (Azure Monitor Logs)</td><td>Cloud Logging</td></tr><tr><td>Traces</td><td>AWS X-Ray, CloudWatch Application Signals</td><td>Application Insights</td><td>Cloud Trace</td></tr><tr><td>OpenTelemetry support</td><td>AWS Distro for OpenTelemetry</td><td>Azure Monitor OpenTelemetry Distro</td><td>OpenTelemetry collector / Ops Agent</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Logging everything at debug level in production.</b> Costs explode and signal drowns. Log at info, sample debug.</li><li><b>High-cardinality metric labels like user ID.</b> Each value creates a new time series and can multiply cost. Put IDs in logs or traces.</li><li><b>Unstructured log lines.</b> Use structured JSON with trace IDs so logs can be searched and joined.</li><li><b>Not propagating trace context.</b> Traces break at service boundaries.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Instrument with OpenTelemetry and propagate W3C trace context.</li><li>Use structured logs that include trace and request IDs.</li><li>Keep metrics low-cardinality; investigate individual requests with traces.</li><li>Set retention per data type to control cost.</li></ol>`
    }
  ],
  recap: [
    "A propagated identifier ties the request together across services.",
    "A time series summarizes change across many events.",
    "Multiply the inputs and divide by 100 to estimate traces/s.",
    "OpenTelemetry and W3C trace context link spans across services into one trace."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "traces-math",
      title: "Calculate traces/s",
      instructions: `<p>Requests/s = 4000 · Trace sample (%) = 10. Find traces/s (round to two decimals if needed).</p>`,
      unit: "traces/s",
      answer: 400,
      range: [399.996, 400.004],
      steps: "Multiply the inputs and divide by 100. 4000 × 10 ÷ 100 ≈ 400 traces/s.",
      hint: "Multiply the inputs and divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "traces-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Metrics, logs and distributed traces. Put the earliest action first.</p>`,
      items: [
        "Locate a latency spike",
        "Open a trace from that interval",
        "Identify its slowest dependent span",
        "Find related logs by identifier"
      ],
      hint: "Begin with this step — Locate a latency spike.",
      explain: "Rare failures may be missed by sampling. Keep aggregate error counters and avoid recording secrets or personal payloads."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "traces-sort",
      title: "Metric, log or trace?",
      instructions: "<p>Which signal best answers each question?</p>",
      buckets: ["Metric", "Log", "Trace"],
      items: [
        {
          text: "How many errors per minute did checkout have today?",
          bucket: "Metric",
          why: "Aggregated counts over time."
        },
        {
          text: "Which downstream call made this slow request slow?",
          bucket: "Trace",
          why: "Spans show time per hop."
        },
        {
          text: "What exact error message did order 7781 produce?",
          bucket: "Log",
          why: "Individual event details."
        },
        {
          text: "Is p95 latency rising this week?",
          bucket: "Metric",
          why: "Percentiles over time."
        }
      ],
      hint: "Aggregate, single event, or request path?"
    }
  ],
  quiz: [
    {
      q: "What connects spans from one request?",
      options: ["Trace ID", "Machine price", "Object size"],
      answer: 0,
      explain: "A propagated identifier ties the request together across services."
    },
    {
      q: "Requests/s = 6750 · Trace sample (%) = 10. Find traces/s (round to two decimals if needed).",
      options: ["675", "837", "513"],
      answer: 0,
      explain: "Multiply the inputs and divide by 100. 6750 × 10 ÷ 100 ≈ 675 traces/s."
    },
    {
      q: "Which signal best shows an aggregate trend?",
      options: ["A request-rate metric", "One isolated log line", "An image digest"],
      answer: 0,
      explain: "A time series summarizes change across many events."
    },
    {
      q: "In the lesson checklist, what follows “Open a trace from that interval”?",
      options: [
        "Locate a latency spike",
        "Find related logs by identifier",
        "Identify its slowest dependent span"
      ],
      answer: 2,
      explain: "Locate a latency spike → Open a trace from that interval → Identify its slowest dependent span → Find related logs by identifier."
    },
    {
      q: "Random sampling misses an unusual failure. Which signal should still count it?",
      options: ["A sampled trace only", "An unsampled error counter", "A storage lifecycle rule"],
      answer: 1,
      explain: "A counter incremented for every failure retains the total."
    },
    {
      q: "What is OpenTelemetry?",
      options: ["A vendor-neutral standard for telemetry", "A database", "A CDN"],
      answer: 0,
      explain: "It produces metrics, logs and traces portably."
    },
    {
      q: "Why avoid user ID as a metric label?",
      options: ["It creates huge numbers of time series", "It is illegal", "Metrics cannot store numbers"],
      answer: 0,
      explain: "High cardinality multiplies cost."
    },
    {
      q: "What does tail sampling do?",
      options: [
        "Keeps traces after seeing whether they were slow or failed",
        "Samples only the first request",
        "Deletes logs"
      ],
      answer: 0,
      explain: "Decisions happen at the end of the trace."
    }
  ],
  project: {
    id: "traces-project",
    title: "A slow checkout",
    kind: "decision",
    instructions: `<p>Parallel calls take 90 and 300 ms, then a final write takes 40 ms. Diagnose the fastest way to save time.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "How would you test the decision and handle a failure?",
        rows: 3
      }
    ],
    checklist: [
      "My proposal answers every part of the brief.",
      "I explained my assumptions and showed any arithmetic.",
      "I included a verification step and a failure response."
    ],
    model: `<p>The path takes about 340 ms without overhead. Focus on the 300 ms dependency. Compare its traces with healthy calls and verify the improvement in user latency.</p>`,
    hint: "Rare failures may be missed by sampling. Keep aggregate error counters and avoid recording secrets or personal payloads.",
    stretch: [
      "Sample 10% of 5,000 requests per second. Compare with 1%. The result is an expected rate for independent random sampling."
    ]
  }
});
