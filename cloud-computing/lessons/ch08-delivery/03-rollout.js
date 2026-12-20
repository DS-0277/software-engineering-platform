// Cloud Computing · Chapter 8 · Rolling, blue-green and canary releases
window.LESSONS.push({
  id: "rollout",
  title: "Rolling, blue-green and canary releases",
  summary: "Release new versions gradually, compare them with the old one and roll back fast.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A bad release is one of the most common causes of outages. Instead of switching every user to a new version at once, teams release gradually. A <b>rolling update</b> replaces instances a few at a time. <b>Blue-green</b> runs the new version (green) beside the old (blue) and switches traffic in one step, keeping blue ready for instant rollback. A <b>canary</b> sends a small share of real traffic to the new version first.</p><p>Orchestrators such as Kubernetes do rolling updates out of the box: a Deployment replaces Pods gradually and only sends traffic to Pods that pass their readiness check. More advanced traffic splitting usually comes from a load balancer, service mesh or a managed deployment tool.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A canary exposes a small audience to a release. A weighted router sending 5% of 2,000 requests per second sends about 100 to the new version. Compare errors and latency by version. Replica percentages alone do not guarantee precise traffic weights.</p><p><strong>Canary requests/s</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Weighted routing happens at a load balancer or proxy: each request is sent to a version with the configured probability. Automated <b>canary analysis</b> compares the canary’s error rate and latency with the stable version over the same period and promotes or rolls back automatically.</p><p><b>Feature flags</b> separate deploying code from releasing a feature: the code ships dark and a flag turns it on for chosen users, which allows instant switch-off without a redeploy.</p><p>Database changes need care because both versions run at once. The <b>expand and contract</b> pattern adds new columns or tables first (compatible with both versions), migrates data, switches the code and only later removes old columns.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Deploy the candidate without traffic</li><li>Wait for readiness</li><li>Route a small weighted share</li><li>Compare versions before promotion</li></ol><p>Rollback can restore an old binary. A destructive schema change may still prevent that binary from working.</p><p>Further reading online · <a href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">Kubernetes · Deployments</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Deployment tooling.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Managed deployments</td><td>CodeDeploy (blue/green, canary)</td><td>App Service deployment slots, Container Apps revisions</td><td>Cloud Deploy, Cloud Run traffic splitting</td></tr><tr><td>Weighted traffic</td><td>ALB weighted target groups</td><td>Front Door / Application Gateway weights</td><td>Load balancer traffic splitting</td></tr><tr><td>Feature flags</td><td>AppConfig feature flags</td><td>Azure App Configuration</td><td>Firebase Remote Config, or third-party</td></tr><tr><td>Kubernetes rollouts</td><td>EKS + Argo Rollouts / Flagger</td><td>AKS + Argo Rollouts / Flagger</td><td>GKE + Cloud Deploy canary</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Canary with too little traffic to judge.</b> A 1% canary on a quiet service may see no errors by chance. Wait for enough requests.</li><li><b>Comparing a canary against last week.</b> Compare against the stable version during the same window.</li><li><b>Destructive schema change in the same release.</b> Rollback breaks. Use expand and contract.</li><li><b>No automatic rollback trigger.</b> Define error and latency thresholds that roll back without waiting for a human.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Release gradually: canary, then increasing steps, with automated analysis.</li><li>Keep rollback one command (or automatic) and rehearse it.</li><li>Separate deploy from release with feature flags.</li><li>Make every schema change backward compatible.</li></ol>`
    }
  ],
  recap: [
    "A running process may still be loading data.",
    "The healthy majority can hide a failing minority.",
    "Multiply the inputs and divide by 100 to estimate canary requests/s.",
    "Rolling, blue-green and canary releases limit how many users see a bad version."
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
    },
    {
      kind: "scenario",
      type: "sort",
      id: "rollout-sort",
      title: "Name the strategy",
      instructions: "<p>Sort each description.</p>",
      buckets: ["Rolling", "Blue-green", "Canary"],
      items: [
        {
          text: "Replace instances a few at a time",
          bucket: "Rolling",
          why: "Gradual instance replacement."
        },
        {
          text: "Switch all traffic from old to new stack in one step, old kept warm",
          bucket: "Blue-green",
          why: "Two full environments."
        },
        {
          text: "Send 5% of traffic to the new version and compare",
          bucket: "Canary",
          why: "A small, measured share first."
        },
        {
          text: "Instant rollback by pointing traffic back to the old stack",
          bucket: "Blue-green",
          why: "The old environment is still running."
        }
      ],
      hint: "How is traffic moved?"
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
    },
    {
      q: "What does a feature flag separate?",
      options: ["Deploying code from releasing a feature", "CPU from memory", "DNS from HTTP"],
      answer: 0,
      explain: "Code ships dark; flags turn features on."
    },
    {
      q: "What is expand and contract?",
      options: ["Backward-compatible schema changes in steps", "Autoscaling", "Compression"],
      answer: 0,
      explain: "Add first, remove later."
    },
    {
      q: "What should a canary be compared against?",
      options: ["The stable version in the same window", "Last year", "Nothing"],
      answer: 0,
      explain: "Same time, same traffic conditions."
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
