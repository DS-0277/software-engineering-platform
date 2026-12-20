// Cloud Computing · Chapter 10 · Compute cost and commitments
window.LESSONS.push({
  id: "spend",
  title: "Compute cost and commitments",
  summary: "Compare flexible rates with a fixed commitment for steady demand.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Usage pricing multiplies a metered quantity by a unit rate. Compute hours, storage capacity and transferred data can appear as separate line items. Tag resources with an owner and service so a cost change can be traced to the workload.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Suppose flexible compute costs 20 cents per hour and a fixed package costs $120 for up to 1,000 hours. Break-even is 600 hours. At 400 hours flexible costs $80. At 900 hours the package saves $60. These are hypothetical rates.</p><p><strong>Compute cost ($)</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Group usage by owner</li><li>Identify stable baseline demand</li><li>Compare commitment and flexible costs</li><li>Commit only the justified baseline</li></ol><p>Commitments can save money on a stable baseline but leave idle capacity paid for. Budget alerts may arrive after usage accrues.</p>`
    }
  ],
  recap: [
    "Stable demand is more likely to consume the paid commitment.",
    "Tags connect costs to teams or services.",
    "Multiply the inputs and divide by 100 to estimate compute cost ($)."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "spend-math",
      title: "Calculate compute cost ($)",
      instructions: `<p>Worker-hours = 480 · Cents per hour = 20. Find compute cost ($) (round to two decimals if needed).</p>`,
      unit: "compute cost ($)",
      answer: 96,
      range: [95.996, 96.004],
      steps: "Multiply the inputs and divide by 100. 480 × 20 ÷ 100 ≈ 96 compute cost ($).",
      hint: "Multiply the inputs and divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "spend-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Compute cost and commitments. Put the earliest action first.</p>`,
      items: [
        "Group usage by owner",
        "Identify stable baseline demand",
        "Compare commitment and flexible costs",
        "Commit only the justified baseline"
      ],
      hint: "Begin with this step — Group usage by owner.",
      explain: "Commitments can save money on a stable baseline but leave idle capacity paid for. Budget alerts may arrive after usage accrues."
    }
  ],
  quiz: [
    {
      q: "Which workload best supports a long commitment?",
      options: ["A one-day experiment", "A predictable baseline", "An unknown seasonal peak"],
      answer: 1,
      explain: "Stable demand is more likely to consume the paid commitment."
    },
    {
      q: "Worker-hours = 810 · Cents per hour = 20. Find compute cost ($) (round to two decimals if needed).",
      options: ["201", "162", "123"],
      answer: 1,
      explain: "Multiply the inputs and divide by 100. 810 × 20 ÷ 100 ≈ 162 compute cost ($)."
    },
    {
      q: "What helps attribute a sudden bill increase?",
      options: ["Longer request IDs", "Ownership tags", "A bigger machine image"],
      answer: 1,
      explain: "Tags connect costs to teams or services."
    },
    {
      q: "In the lesson checklist, what follows “Identify stable baseline demand”?",
      options: [
        "Group usage by owner",
        "Compare commitment and flexible costs",
        "Commit only the justified baseline"
      ],
      answer: 1,
      explain: "Group usage by owner → Identify stable baseline demand → Compare commitment and flexible costs → Commit only the justified baseline."
    },
    {
      q: "Which action verifies savings after resizing?",
      options: ["Compare cost per successful job", "Check only the hourly rate", "Count machine names"],
      answer: 0,
      explain: "A slower machine may consume more hours per job."
    }
  ],
  project: {
    id: "spend-project",
    title: "A research cluster",
    kind: "decision",
    instructions: `<p>A package costs $120 for up to 1,000 hours. Compare 350 and 850 hours at $0.20 per hour.</p>`,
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
    model: `<p>Flexible costs $70 or $170 respectively. Use flexible pricing at 350 hours. At a reliable 850 hours the package saves $50. Revisit usage before renewal.</p>`,
    hint: "Commitments can save money on a stable baseline but leave idle capacity paid for. Budget alerts may arrive after usage accrues.",
    stretch: ["Find the flexible bill at 600 hours and 20 cents. Vary utilization before committing."]
  }
});
