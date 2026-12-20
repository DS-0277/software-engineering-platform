// Cloud Computing · Chapter 9 · Service objectives and error budgets
window.LESSONS.push({
  id: "budget",
  title: "Service objectives and error budgets",
  summary: "Decide whether an unreliable service can afford a risky deployment.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A service level indicator (SLI) measures an outcome such as the fraction of valid requests completed successfully. A service level objective (SLO) sets a target over a window. A service level agreement (SLA) describes commitments and potential consequences.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A 99.9% success target allows one bad request per thousand. Over 200,000 valid requests the error budget is 200. If 160 fail, 40 remain. Decide which requests count and what success means before measuring.</p><p><strong>Allowed failures</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Define eligible requests and success</li><li>Measure the indicator</li><li>Compare failures with the allowed budget</li><li>Apply the agreed release policy</li></ol><p>Request-based budgets count events. Converting them directly to minutes assumes traffic is uniform and failures affect all requests equally.</p><p>Further reading online · <a href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">Google SRE · Service level objectives</a></p>`
    }
  ],
  recap: [
    "An objective attaches a threshold and a window to the measurement.",
    "Reducing change risk protects the customer while the service recovers.",
    "Multiply the two inputs to estimate allowed failures."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "budget-math",
      title: "Calculate allowed failures",
      instructions: `<p>Requests in thousands = 160 · Allowed failures per thousand = 1. Find allowed failures (round to two decimals if needed).</p>`,
      unit: "allowed failures",
      answer: 160,
      range: [159.996, 160.004],
      steps: "Multiply the two inputs. 160 × 1 ≈ 160 allowed failures.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "budget-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Service objectives and error budgets. Put the earliest action first.</p>`,
      items: [
        "Define eligible requests and success",
        "Measure the indicator",
        "Compare failures with the allowed budget",
        "Apply the agreed release policy"
      ],
      hint: "Begin with this step — Define eligible requests and success.",
      explain: "Request-based budgets count events. Converting them directly to minutes assumes traffic is uniform and failures affect all requests equally."
    }
  ],
  quiz: [
    {
      q: "What specifies the target for an indicator?",
      options: ["SLI", "Trace ID", "SLO"],
      answer: 2,
      explain: "An objective attaches a threshold and a window to the measurement."
    },
    {
      q: "Requests in thousands = 270 · Allowed failures per thousand = 1. Find allowed failures (round to two decimals if needed).",
      options: ["335", "270", "205"],
      answer: 1,
      explain: "Multiply the two inputs. 270 × 1 ≈ 270 allowed failures."
    },
    {
      q: "If a budget is exhausted, which policy reduces further risk?",
      options: [
        "Prioritize reliability repairs",
        "Increase risky changes",
        "Stop counting failed requests"
      ],
      answer: 0,
      explain: "Reducing change risk protects the customer while the service recovers."
    },
    {
      q: "In the lesson checklist, what follows “Measure the indicator”?",
      options: [
        "Define eligible requests and success",
        "Compare failures with the allowed budget",
        "Apply the agreed release policy"
      ],
      answer: 1,
      explain: "Define eligible requests and success → Measure the indicator → Compare failures with the allowed budget → Apply the agreed release policy."
    },
    {
      q: "Which statement describes an SLA?",
      options: ["A sampled request", "A list of Pods", "A customer commitment with defined consequences"],
      answer: 2,
      explain: "An agreement formalizes service commitments."
    }
  ],
  project: {
    id: "budget-project",
    title: "A release gate",
    kind: "decision",
    instructions: `<p>With a 99.9% objective over 500,000 requests, 480 have failed. A release could add 40 more at fixed volume.</p>`,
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
    model: `<p>The allowance is 500 and only 20 remain. Postpone or reduce exposure until projected failures fit. Investigate the dominant error before increasing traffic.</p>`,
    hint: "Request-based budgets count events. Converting them directly to minutes assumes traffic is uniform and failures affect all requests equally.",
    stretch: [
      "At 100 thousand requests compare 1 and 5 allowed failures per thousand. Which setting represents 99.5% success?"
    ]
  }
});
