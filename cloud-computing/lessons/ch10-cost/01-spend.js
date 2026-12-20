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
      heading: "Under the hood",
      html: `<p>A cloud bill is built from <b>usage records</b>: every resource emits meter readings (seconds of a VM type, GB-months of storage, requests, GB transferred) and each is multiplied by a rate from the price list for that region. Detailed exports (AWS Cost and Usage Report / Data Exports, Azure cost exports, Google Cloud Billing export to BigQuery) give one line per resource per hour, which is what you analyze.</p><p>Commitments come in two shapes. <b>Reserved capacity</b> commits to a specific instance family or size in a region. <b>Spend-based plans</b> (AWS Savings Plans, Azure savings plan for compute, Google Cloud flexible committed use discounts) commit to a dollar amount per hour across many services and are easier to keep fully used.</p><p>Amortization spreads an upfront payment across the months it covers, so reports show the real monthly cost of each workload instead of a spike in the month you paid.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Group usage by owner</li><li>Identify stable baseline demand</li><li>Compare commitment and flexible costs</li><li>Commit only the justified baseline</li></ol><p>Commitments can save money on a stable baseline but leave idle capacity paid for. Budget alerts may arrive after usage accrues.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Cost tools.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Explore costs</td><td>Cost Explorer</td><td>Cost analysis</td><td>Cloud Billing reports</td></tr><tr><td>Detailed export</td><td>Data Exports / Cost and Usage Report</td><td>Cost Management exports</td><td>Billing export to BigQuery</td></tr><tr><td>Budgets and alerts</td><td>AWS Budgets</td><td>Budgets in Cost Management</td><td>Budgets and alerts</td></tr><tr><td>Commitment discounts</td><td>Savings Plans, Reserved Instances</td><td>Reservations, savings plan for compute</td><td>Committed use discounts (resource and flexible)</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Committing to a peak instead of the baseline.</b> Unused commitment is still paid for.</li><li><b>Budget alerts on total spend only.</b> A runaway service hides inside the total. Alert per team or service.</li><li><b>Untagged resources.</b> Nobody knows who owns the cost. Enforce tags at creation.</li><li><b>Reading only the monthly invoice.</b> By then the money is spent. Watch daily trends and anomalies.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Turn on detailed billing export on day one.</li><li>Cover the steady baseline with flexible commitments; leave peaks on demand.</li><li>Use anomaly detection for sudden cost changes.</li><li>Report cost per product or per customer, not just per account.</li></ol>`
    }
  ],
  recap: [
    "Stable demand is more likely to consume the paid commitment.",
    "Tags connect costs to teams or services.",
    "Multiply the inputs and divide by 100 to estimate compute cost ($).",
    "Detailed billing exports, amortized commitments and tags turn a bill into per-workload cost."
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
    },
    {
      kind: "scenario",
      type: "choice",
      id: "spend-commit",
      title: "How much to commit?",
      instructions: `<p>A fleet uses at least 400 hours a day of compute, sometimes up to 900. How much should a 1-year commitment cover?</p>`,
      options: [
        {
          text: "900 hours a day, the peak",
          why: "You would pay for unused commitment most days."
        },
        {
          text: "About 400 hours a day, the steady baseline",
          why: "Correct. Commit to what you always use."
        },
        {
          text: "Nothing; commitments are always bad",
          why: "They save a lot on steady usage."
        }
      ],
      answer: 1,
      hint: "What is always used?"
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
    },
    {
      q: "What is amortization in cloud cost reports?",
      options: [
        "Spreading an upfront payment over the months it covers",
        "Deleting old bills",
        "A type of VM"
      ],
      answer: 0,
      explain: "It shows true monthly cost."
    },
    {
      q: "Which is easier to keep fully used across changing instance types?",
      options: ["A spend-based savings plan", "A specific reserved instance", "Neither"],
      answer: 0,
      explain: "Spend-based plans apply across families."
    },
    {
      q: "Where do you analyze per-resource hourly costs?",
      options: ["The detailed billing export", "The login page", "DNS logs"],
      answer: 0,
      explain: "Exports have line-level detail."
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
