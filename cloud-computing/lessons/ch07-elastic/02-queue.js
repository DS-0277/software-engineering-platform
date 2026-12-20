// Cloud Computing · Chapter 7 · Queues, retries and duplicate events
window.LESSONS.push({
  id: "queue",
  title: "Queues, retries and duplicate events",
  summary: "Drain a backlog and make retries safe for customers.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A producer sends jobs to a queue. Consumers pull jobs and acknowledge completion. If a worker crashes after writing but before acknowledging, the same message may return. An idempotent operation produces the same intended effect when repeated with the same key.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Net drain is processing rate minus arrival rate. If workers finish 70 per second and 50 arrive, a backlog of 600 drains in 30 seconds. At zero or negative net drain it never clears under steady arrivals.</p><p><strong>Seconds to empty</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Receive the job</li><li>Check its stable event key</li><li>Commit the effect and key together</li><li>Acknowledge delivery</li></ol><p>Record the event ID and business change atomically when possible. Limit repeated failures and route poison messages to a separate queue for investigation.</p>`
    }
  ],
  recap: [
    "A repeated event key does not create a second effect.",
    "More jobs enter than leave.",
    "Divide the first input by the second to estimate seconds to empty."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "queue-math",
      title: "Calculate seconds to empty",
      instructions: `<p>Waiting jobs = 480 · Net drain per second = 20. Find seconds to empty (round to two decimals if needed).</p>`,
      unit: "seconds to empty",
      answer: 24,
      range: [23.996, 24.004],
      steps: "Divide the first input by the second. 480 ÷ 20 ≈ 24 seconds to empty.",
      hint: "Divide the first input by the second."
    },
    {
      kind: "scenario",
      type: "order",
      id: "queue-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Queues, retries and duplicate events. Put the earliest action first.</p>`,
      items: [
        "Receive the job",
        "Check its stable event key",
        "Commit the effect and key together",
        "Acknowledge delivery"
      ],
      hint: "Begin with this step — Receive the job.",
      explain: "Record the event ID and business change atomically when possible. Limit repeated failures and route poison messages to a separate queue for investigation."
    }
  ],
  quiz: [
    {
      q: "What makes a repeat delivery harmless?",
      options: ["A longer message body", "More retries alone", "An idempotent handler"],
      answer: 2,
      explain: "A repeated event key does not create a second effect."
    },
    {
      q: "Waiting jobs = 810 · Net drain per second = 20. Find seconds to empty (round to two decimals if needed).",
      options: ["50.5", "30.5", "40.5"],
      answer: 2,
      explain: "Divide the first input by the second. 810 ÷ 20 ≈ 40.5 seconds to empty."
    },
    {
      q: "When does backlog grow?",
      options: [
        "Completions exceed arrivals",
        "The queue is empty with no arrivals",
        "Arrivals exceed completions"
      ],
      answer: 2,
      explain: "More jobs enter than leave."
    },
    {
      q: "In the lesson checklist, what follows “Check its stable event key”?",
      options: ["Receive the job", "Commit the effect and key together", "Acknowledge delivery"],
      answer: 1,
      explain: "Receive the job → Check its stable event key → Commit the effect and key together → Acknowledge delivery."
    },
    {
      q: "A worker crashes after committing and before acknowledgment. What should the next handler do?",
      options: ["Always repeat the effect", "Delete every pending job", "Recognize the committed key"],
      answer: 2,
      explain: "Delivery and business completion are separate events."
    }
  ],
  project: {
    id: "queue-project",
    title: "An email backlog",
    kind: "decision",
    instructions: `<p>Clear 1,200 queued messages with 50 new jobs per second and 80 completions per second. Handle duplicate delivery.</p>`,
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
    model: `<p>Net drain is 30 per second so recovery takes 40 seconds. Pass a stable idempotency key to a sender that supports deduplication. Monitor queue age and isolate repeated failures.</p>`,
    hint: "Record the event ID and business change atomically when possible. Limit repeated failures and route poison messages to a separate queue for investigation.",
    stretch: [
      "Halve net drain while holding the backlog fixed. This model assumes positive, constant net drain."
    ]
  }
});
