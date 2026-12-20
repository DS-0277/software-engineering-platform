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
      heading: "Under the hood",
      html: `<p>Good SLIs measure what users feel: the share of valid requests that succeed, and the share that complete faster than a threshold (for example 95% under 300 ms). They are measured at the load balancer or from synthetic and real user monitoring, not from CPU graphs.</p><p>Windows are usually rolling 28 or 30 days. The <b>error budget policy</b> is an agreement written in advance: when the budget is healthy, ship freely; when it is nearly spent, slow releases and prioritize reliability work; when it is exhausted, freeze risky changes until it recovers.</p><p>Setting a target of 100% is a mistake: it is impossible, it blocks all change, and users cannot tell the difference between 99.99% and 100% because their own networks fail more often.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Define eligible requests and success</li><li>Measure the indicator</li><li>Compare failures with the allowed budget</li><li>Apply the agreed release policy</li></ol><p>Request-based budgets count events. Converting them directly to minutes assumes traffic is uniform and failures affect all requests equally.</p><p>Further reading online · <a href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">Google SRE · Service level objectives</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>SLO tooling.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Define SLOs</td><td>CloudWatch Application Signals SLOs</td><td>Azure Monitor SLOs (via workbooks / Application Insights)</td><td>Cloud Monitoring service monitoring SLOs</td></tr><tr><td>Synthetic checks</td><td>CloudWatch Synthetics</td><td>Application Insights availability tests</td><td>Uptime checks</td></tr><tr><td>Real user monitoring</td><td>CloudWatch RUM</td><td>Application Insights browser SDK</td><td>Firebase Performance / third-party</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>SLIs based on server CPU.</b> Users do not feel CPU. Measure request success and latency.</li><li><b>A 100% target.</b> Impossible and blocks all releases.</li><li><b>An SLO with no policy.</b> Without agreed consequences the number is decoration.</li><li><b>Too many SLOs.</b> Start with two or three per user journey.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Pick SLIs per critical user journey: availability and latency.</li><li>Set the SLO slightly below what users truly need and what you can sustain.</li><li>Write and agree an error budget policy before you need it.</li><li>Review SLOs quarterly with product owners.</li></ol>`
    }
  ],
  recap: [
    "An objective attaches a threshold and a window to the measurement.",
    "Reducing change risk protects the customer while the service recovers.",
    "Multiply the two inputs to estimate allowed failures.",
    "An error budget policy agreed in advance turns an SLO into decisions."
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
    },
    {
      kind: "estimate",
      id: "budget-latency",
      title: "Latency budget",
      instructions: `<p>An SLO says 95% of requests must finish under 300 ms. Out of 40,000 requests, how many may be slower?</p>`,
      unit: "requests",
      answer: 2000,
      range: [1999.99, 2000.01],
      steps: "5% of 40,000 = 2,000.",
      hint: "The budget is the 5% that may miss."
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
    },
    {
      q: "Which is a good SLI?",
      options: ["Share of valid requests that succeed", "Average CPU", "Number of servers"],
      answer: 0,
      explain: "Measure what users experience."
    },
    {
      q: "What happens when the error budget is exhausted under a typical policy?",
      options: ["Freeze risky releases and focus on reliability", "Ship faster", "Delete monitoring"],
      answer: 0,
      explain: "The policy guides priorities."
    },
    {
      q: "Why not target 100%?",
      options: ["It is impossible and blocks all change", "It is too cheap", "Users demand downtime"],
      answer: 0,
      explain: "Some failure is inevitable."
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
