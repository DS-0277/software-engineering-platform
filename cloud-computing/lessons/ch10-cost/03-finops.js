// Cloud Computing · Chapter 10 · FinOps: tagging, budgets and rightsizing
window.LESSONS.push({
  id: "finops",
  title: "FinOps: tagging, budgets and rightsizing",
  summary: "Make cloud cost a shared habit: give every dollar an owner, find waste and keep improving.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company’s cloud bill doubled in a year. Nobody can say which team caused it. Engineers never see costs, finance cannot read the bill, and leadership just asks everyone to “spend less”.</p><p><b>FinOps</b> (cloud financial operations) is a practice that brings engineering, finance and product together so teams make cost-aware decisions. It runs in a loop of three phases: <b>Inform</b> (see costs), <b>Optimize</b> (reduce waste) and <b>Operate</b> (make it routine).</p>`
    },
    {
      heading: "How it works",
      html: `<p>Inform means every resource is tagged with owner, product and environment, so costs can be shown back to teams (<b>showback</b>) or charged to their budgets (<b>chargeback</b>). Optimize means finding waste: idle resources, oversized instances, unattached disks and old snapshots.</p><p>Idle capacity is often large. If a team runs 50 instances and 30% of them are idle or unused, 15 instances’ worth of spend is waste.</p><p><strong>Wasted instances</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Rightsizing tools read utilization metrics over weeks and recommend smaller types, often with predicted savings. Scheduling turns off development environments outside working hours: running only 50 of 168 hours a week saves about 70% for those machines.</p><p>Common waste sources: unattached volumes and old snapshots, idle load balancers and public IPs, over-provisioned databases, forgotten test environments, logs kept forever at high resolution, and data transfer through NAT gateways.</p><p>Cost is also an architecture decision. Serverless versus containers, the number of zones and the size of caches all change the bill. Showing engineers the cost of a design in their own dashboards changes decisions more than a monthly finance email.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Enforce owner, product and environment tags</li><li>Show each team its own costs every week</li><li>Remove idle resources and rightsize oversized ones</li><li>Set budgets and anomaly alerts per team</li></ol><p>Do not optimize blindly. A cheaper setup that breaks the SLO or slows the team can cost more than it saves.</p><p>Further reading online · <a href="https://www.finops.org/framework/" target="_blank" rel="noopener">FinOps Foundation · FinOps framework</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>FinOps tooling.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Rightsizing recommendations</td><td>AWS Compute Optimizer</td><td>Azure Advisor</td><td>Recommender (Active Assist)</td></tr><tr><td>Anomaly detection</td><td>Cost Anomaly Detection</td><td>Cost anomaly alerts</td><td>Cost anomaly detection</td></tr><tr><td>Tag enforcement</td><td>Tag policies, SCPs</td><td>Azure Policy (require tags)</td><td>Organization policy, label requirements</td></tr><tr><td>Turn off on a schedule</td><td>Instance Scheduler</td><td>Start/Stop VMs v2, auto-shutdown</td><td>Instance schedules</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Leaving tagging optional.</b> Untagged spend becomes “unknown” and nobody acts. Enforce tags.</li><li><b>Making cost only finance’s job.</b> Engineers make the decisions that create cost; show them the numbers.</li><li><b>One big clean-up, then nothing.</b> Waste returns. Make reviews a routine.</li><li><b>Cutting resources that protect reliability.</b> Removing a standby to save money can cost more in an outage.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Tag everything and enforce it with policy.</li><li>Give each team a cost dashboard and a budget.</li><li>Schedule non-production resources off outside working hours.</li><li>Review rightsizing and commitment coverage monthly.</li></ol>`
    }
  ],
  recap: [
    "FinOps loops through Inform, Optimize and Operate.",
    "Tags enable showback and chargeback.",
    "Idle and oversized resources are the biggest easy savings.",
    "Make cost visible to the engineers who create it."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "finops-math",
      title: "Count the waste",
      instructions: `<p>A team runs 50 instances. 30% are idle or unused. How many instances’ worth of spend is waste?</p>`,
      unit: "instances",
      answer: 15,
      range: [14.99, 15.01],
      steps: "50 × 30 ÷ 100 = 15.",
      hint: "Multiply instances by the idle percentage and divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "finops-order",
      title: "Start FinOps",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Enforce owner, product and environment tags",
        "Show each team its own costs every week",
        "Remove idle resources and rightsize oversized ones",
        "Set budgets and anomaly alerts per team"
      ],
      hint: "You cannot assign costs without tags.",
      explain: "Tag → show → optimize → guard."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "finops-sort",
      title: "Inform, optimize or operate?",
      instructions: "<p>Sort each activity into a FinOps phase.</p>",
      buckets: ["Inform", "Optimize", "Operate"],
      items: [
        {
          text: "Weekly cost dashboard per team",
          bucket: "Inform",
          why: "Making costs visible."
        },
        {
          text: "Deleting unattached disks",
          bucket: "Optimize",
          why: "Removing waste."
        },
        {
          text: "Monthly review meeting with budget owners",
          bucket: "Operate",
          why: "Making it a routine."
        },
        {
          text: "Rightsizing an oversized database",
          bucket: "Optimize",
          why: "Reducing cost for the same work."
        }
      ],
      hint: "See, reduce, or make routine?"
    }
  ],
  quiz: [
    {
      q: "What are the three FinOps phases?",
      options: ["Inform, Optimize, Operate", "Build, Test, Deploy", "Plan, Do, Stop"],
      answer: 0,
      explain: "The FinOps lifecycle loops through them."
    },
    {
      q: "What is showback?",
      options: [
        "Showing teams their costs without billing them",
        "Refunding customers",
        "A backup method"
      ],
      answer: 0,
      explain: "Chargeback actually bills the team budget."
    },
    {
      q: "Dev VMs run only 50 of 168 hours a week. Roughly how much do they save?",
      options: ["About 30%", "About 70%", "Nothing"],
      answer: 1,
      explain: "118 of 168 hours off ≈ 70%."
    },
    {
      q: "Which is a common hidden waste?",
      options: ["Unattached disks and old snapshots", "Encrypted buckets", "DNS records"],
      answer: 0,
      explain: "They bill long after their VM is gone."
    },
    {
      q: "Who should see cost data?",
      options: ["Engineers who make design decisions, plus finance", "Only finance", "Nobody"],
      answer: 0,
      explain: "FinOps is cross-functional."
    },
    {
      q: "Why enforce tags with policy?",
      options: ["Untagged spend has no owner", "Tags make VMs faster", "Policy is free"],
      answer: 0,
      explain: "Ownership drives action."
    },
    {
      q: "Which AWS tool recommends rightsizing?",
      options: ["Compute Optimizer", "Route 53", "CloudTrail"],
      answer: 0,
      explain: "It analyzes utilization."
    }
  ],
  project: {
    id: "finops-project",
    title: "Explain a doubled bill",
    kind: "decision",
    instructions: `<p>A company’s monthly cloud bill rose from $40,000 to $80,000. 35% of spend is untagged. Leadership wants a plan within a month.</p>`,
    prompts: [
      {
        label: "What would you do in the first two weeks and the next two?",
        rows: 4
      },
      {
        label: "How would you prove savings without hurting reliability?",
        rows: 3
      }
    ],
    checklist: [
      "I made costs visible by owner first.",
      "I targeted concrete waste types.",
      "I protected SLOs while saving."
    ],
    model: `<p>Weeks 1–2: enforce tags with policy, assign the untagged 35% by account and resource history, give each team a cost dashboard and turn on anomaly alerts. Weeks 3–4: delete unattached disks and old snapshots, schedule dev and test off at night, rightsize instances under 40% utilization, and cover the steady baseline with a flexible commitment. Track cost per order alongside SLOs, and roll back any change that hurts reliability.</p>`,
    hint: "You cannot fix what nobody owns.",
    stretch: ["Which costs would you deliberately not cut?"]
  }
});
