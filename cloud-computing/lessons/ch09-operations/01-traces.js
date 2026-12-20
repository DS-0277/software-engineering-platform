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
      heading: "Operational checklist",
      html: `<ol><li>Locate a latency spike</li><li>Open a trace from that interval</li><li>Identify its slowest dependent span</li><li>Find related logs by identifier</li></ol><p>Rare failures may be missed by sampling. Keep aggregate error counters and avoid recording secrets or personal payloads.</p>`
    }
  ],
  recap: [
    "A propagated identifier ties the request together across services.",
    "A time series summarizes change across many events.",
    "Multiply the inputs and divide by 100 to estimate traces/s."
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
