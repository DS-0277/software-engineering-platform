// Cloud Computing · Chapter 8 · Kubernetes and canary releases
window.LESSONS.push({
  id: "rollout",
  title: "Kubernetes and canary releases",
  summary: "Control exposure to a new version before rolling it out widely.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A Kubernetes Pod groups containers scheduled together. A Deployment reconciles a desired replica count and version. A Service gives eligible Pods a stable endpoint. Readiness tells the routing layer when a new Pod can receive traffic.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A canary exposes a small audience to a release. A weighted router sending 5% of 2,000 requests per second sends about 100 to the new version. Compare errors and latency by version. Replica percentages alone do not guarantee precise traffic weights.</p><p><strong>Canary requests/s</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Deploy the candidate without traffic</li><li>Wait for readiness</li><li>Route a small weighted share</li><li>Compare versions before promotion</li></ol><p>Rollback can restore an old binary. A destructive schema change may still prevent that binary from working.</p><p>Further reading online · <a href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">Kubernetes · Deployments</a></p>`
    }
  ],
  recap: [
    "A running process may still be loading data.",
    "The healthy majority can hide a failing minority.",
    "Multiply the inputs and divide by 100 to estimate canary requests/s."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "rollout-math",
      title: "Calculate canary requests/s",
      instructions: `<p>Requests/s = 1600 · Canary share (%) = 5. Find canary requests/s (round to two decimals if needed).</p>`,
      unit: "canary requests/s",
      answer: 80,
      range: [79.996, 80.004],
      steps: "Multiply the inputs and divide by 100. 1600 × 5 ÷ 100 ≈ 80 canary requests/s.",
      hint: "Multiply the inputs and divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "rollout-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Kubernetes and canary releases. Put the earliest action first.</p>`,
      items: [
        "Deploy the candidate without traffic",
        "Wait for readiness",
        "Route a small weighted share",
        "Compare versions before promotion"
      ],
      hint: "Begin with this step — Deploy the candidate without traffic.",
      explain: "Rollback can restore an old binary. A destructive schema change may still prevent that binary from working."
    }
  ],
  quiz: [
    {
      q: "Which signal controls admission to normal traffic?",
      options: ["Image size", "Readiness", "Log retention"],
      answer: 1,
      explain: "A running process may still be loading data."
    },
    {
      q: "Requests/s = 2700 · Canary share (%) = 5. Find canary requests/s (round to two decimals if needed).",
      options: ["135", "167", "103"],
      answer: 0,
      explain: "Multiply the inputs and divide by 100. 2700 × 5 ÷ 100 ≈ 135 canary requests/s."
    },
    {
      q: "What isolates a canary regression?",
      options: [
        "Look only at combined totals",
        "Compare error rates by version",
        "Count repository branches"
      ],
      answer: 1,
      explain: "The healthy majority can hide a failing minority."
    },
    {
      q: "In the lesson checklist, what follows “Wait for readiness”?",
      options: [
        "Deploy the candidate without traffic",
        "Compare versions before promotion",
        "Route a small weighted share"
      ],
      answer: 2,
      explain: "Deploy the candidate without traffic → Wait for readiness → Route a small weighted share → Compare versions before promotion."
    },
    {
      q: "Which change keeps rollback feasible during a schema migration?",
      options: [
        "Immediately drop fields used by old code",
        "Skip readiness checks",
        "Maintain compatibility with both versions"
      ],
      answer: 2,
      explain: "Both versions may need the same data during rollout."
    }
  ],
  project: {
    id: "rollout-project",
    title: "A cautious release",
    kind: "decision",
    instructions: `<p>Expose 5% of 4,000 requests per second to a new search build. Canary errors reach 8% versus 0.2% baseline.</p>`,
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
    model: `<p>Expect 200 candidate requests per second. Stop promotion and return its traffic to the stable version. Preserve traces and verify that overall errors recover.</p>`,
    hint: "Rollback can restore an old binary. A destructive schema change may still prevent that binary from working.",
    stretch: [
      "Try 5%, 25% and 100%. Assume a weighted router with enough traffic for the average split."
    ]
  }
});
