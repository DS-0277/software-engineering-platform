// Cloud Computing · Chapter 7 · Autoscaling and headroom
window.LESSONS.push({
  id: "scaling",
  title: "Autoscaling and headroom",
  summary: "Find the smallest fleet that can absorb a measured arrival rate.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Vertical scaling increases one machine’s resources. Horizontal scaling adds copies. A stateless service can route consecutive requests to different copies because session data lives elsewhere. Autoscaling adjusts the desired count from measured demand.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Divide peak demand by tested safe throughput and round up. At 241 requests per second and 60 per worker, four fall short by one. Five are needed. A target below saturation leaves headroom while new workers start.</p><p><strong>Workers required</strong> · Divide demand by safe capacity and round up.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Benchmark safe throughput</li><li>Calculate desired count</li><li>Provision and warm new workers</li><li>Admit ready workers to traffic</li></ol><p>A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst.</p>`
    }
  ],
  recap: [
    "A replacement worker can retrieve the session.",
    "Instances must start and pass readiness checks.",
    "Divide demand by safe capacity and round up to estimate workers required."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "scaling-math",
      title: "Calculate workers required",
      instructions: `<p>Requests/s = 192 · Safe requests/s per worker = 60. Find workers required (round to two decimals if needed).</p>`,
      unit: "workers required",
      answer: 4,
      range: [3.996, 4.004],
      steps: "Divide demand by safe capacity and round up. ceil(192 ÷ 60) ≈ 4 workers required.",
      hint: "Divide demand by safe capacity and round up."
    },
    {
      kind: "scenario",
      type: "order",
      id: "scaling-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Autoscaling and headroom. Put the earliest action first.</p>`,
      items: [
        "Benchmark safe throughput",
        "Calculate desired count",
        "Provision and warm new workers",
        "Admit ready workers to traffic"
      ],
      hint: "Begin with this step — Benchmark safe throughput.",
      explain: "A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst."
    }
  ],
  quiz: [
    {
      q: "Why keep session state in shared storage?",
      options: [
        "Every request needs a new account",
        "It makes VM startup instant",
        "Any healthy replica can resume a session"
      ],
      answer: 2,
      explain: "A replacement worker can retrieve the session."
    },
    {
      q: "Requests/s = 325 · Safe requests/s per worker = 60. Find workers required (round to two decimals if needed).",
      options: ["6", "7", "5"],
      answer: 0,
      explain: "Divide demand by safe capacity and round up. ceil(325 ÷ 60) ≈ 6 workers required."
    },
    {
      q: "What delays capacity after a scale-out request?",
      options: ["A completed scale-in yesterday", "A shorter page title", "Worker initialization"],
      answer: 2,
      explain: "Instances must start and pass readiness checks."
    },
    {
      q: "In the lesson checklist, what follows “Calculate desired count”?",
      options: [
        "Provision and warm new workers",
        "Benchmark safe throughput",
        "Admit ready workers to traffic"
      ],
      answer: 0,
      explain: "Benchmark safe throughput → Calculate desired count → Provision and warm new workers → Admit ready workers to traffic."
    },
    {
      q: "More app workers leave database latency unchanged at saturation. What should you inspect?",
      options: ["The database bottleneck", "The application logo", "Number of DNS aliases"],
      answer: 0,
      explain: "Scaling one tier cannot remove a different tier’s limit."
    }
  ],
  project: {
    id: "scaling-project",
    title: "Midnight sale",
    kind: "decision",
    instructions: `<p>Serve 710 requests per second at 90 safe requests per worker. Startup takes four minutes and the sale time is known.</p>`,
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
    model: `<p>Prepare eight workers at least four minutes before launch plus a margin. Check readiness and database load before opening. Scale down gradually after demand falls.</p>`,
    hint: "A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst.",
    stretch: [
      "Find the exact demand at which a fifth worker becomes necessary. Compare with the fourth worker’s full capacity."
    ]
  }
});
