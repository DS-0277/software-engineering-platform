// Cloud Computing · Chapter 11 · Well-Architected reviews
window.LESSONS.push({
  id: "wellarchitected",
  title: "Well-Architected reviews",
  summary: "Review a design against the pillars of reliability, security, cost, performance, operations and sustainability, and fix the riskiest gaps first.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A system grew quickly. Nobody is sure whether it would survive a zone outage, who can access the data or why it costs so much. Rather than guessing, the team wants a structured review.</p><p>All three big providers publish a <b>Well-Architected Framework</b>: a set of pillars and questions that turn “is this design good?” into a checklist of specific risks.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The common pillars are <b>operational excellence</b>, <b>security</b>, <b>reliability</b>, <b>performance efficiency</b>, <b>cost optimization</b> and <b>sustainability</b>. A review walks through questions for each pillar, records high and medium risks, and builds an improvement plan.</p><p>Fixing everything at once is impossible. If a review finds 24 risks and the team can fix 4 per sprint, it needs 6 sprints, so ordering by impact matters.</p><p><strong>Sprints to fix</strong> · Divide risks by fixes per sprint and round up.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Each pillar has a few core ideas. <b>Operational excellence</b>: infrastructure as code, small reversible changes, runbooks and learning from incidents. <b>Security</b>: least privilege, traceability, protection at every layer and automated controls. <b>Reliability</b>: automatic recovery, tested restores, scaling and multi-zone designs. <b>Performance efficiency</b>: right resource types, measurement and experimentation. <b>Cost</b>: pay only for what you need, measure efficiency, attribute spend. <b>Sustainability</b>: maximize utilization and choose efficient regions and hardware to reduce environmental impact.</p><p>Trade-offs between pillars are normal: a second region improves reliability but raises cost and carbon. The review makes those trade-offs explicit and documented instead of accidental.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Pick one workload and gather its owners</li><li>Answer the questions for each pillar honestly</li><li>Rank the risks by impact and likelihood</li><li>Fix the top risks and review again in a few months</li></ol><p>A review is not an audit to pass. Its value comes from honest answers and from actually fixing the top items.</p><p>Further reading online · <a href="https://aws.amazon.com/architecture/well-architected/" target="_blank" rel="noopener">AWS · Well-Architected Framework</a> · <a href="https://learn.microsoft.com/en-us/azure/well-architected/" target="_blank" rel="noopener">Azure · Well-Architected Framework</a> · <a href="https://cloud.google.com/architecture/framework" target="_blank" rel="noopener">Google Cloud · Well-Architected Framework</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Review frameworks and tools.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Framework</td><td>AWS Well-Architected Framework (6 pillars)</td><td>Azure Well-Architected Framework (5 pillars)</td><td>Google Cloud Well-Architected Framework</td></tr><tr><td>Review tool</td><td>AWS Well-Architected Tool</td><td>Azure Well-Architected Review assessment</td><td>Architecture Framework checklists</td></tr><tr><td>Automated recommendations</td><td>Trusted Advisor</td><td>Azure Advisor</td><td>Recommender (Active Assist)</td></tr><tr><td>Specialized lenses</td><td>Serverless, SaaS, ML lenses</td><td>Workload guides (AI, SaaS…)</td><td>Industry and AI perspectives</td></tr></table><p>Azure folds sustainability into its workload guidance rather than a separate pillar; the ideas are the same.</p><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Treating the review as a pass/fail exam.</b> Teams hide problems. Make it a safe, improvement-focused conversation.</li><li><b>Reviewing once and never again.</b> Systems change. Re-review after big changes or every few months.</li><li><b>Fixing easy items instead of risky ones.</b> Rank by impact. A missing backup beats a dashboard tweak.</li><li><b>Optimizing one pillar blindly.</b> Cutting cost by removing a standby can wreck reliability.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Review each important workload at least yearly and after major changes.</li><li>Track risks in the team backlog with owners and dates.</li><li>Write down accepted trade-offs and why.</li><li>Use the provider’s automated advisors between reviews.</li></ol>`
    }
  ],
  recap: [
    "Pillars: operational excellence, security, reliability, performance, cost, sustainability.",
    "A review turns “is it good?” into specific, ranked risks.",
    "Trade-offs between pillars are normal; document them.",
    "Fix the riskiest items first and review again."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "wellarchitected-math",
      title: "Plan the fixes",
      instructions: `<p>A review found 24 risks. The team can fix 4 per sprint. How many sprints are needed?</p>`,
      unit: "sprints",
      answer: 6,
      range: [5.99, 6.01],
      steps: "24 ÷ 4 = 6 sprints.",
      hint: "Divide risks by fixes per sprint and round up."
    },
    {
      kind: "scenario",
      type: "order",
      id: "wellarchitected-order",
      title: "Run a review",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Pick one workload and gather its owners",
        "Answer the questions for each pillar honestly",
        "Rank the risks by impact and likelihood",
        "Fix the top risks and review again in a few months"
      ],
      hint: "Scope it first.",
      explain: "Scope → answer → rank → fix and repeat."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "wellarchitected-sort",
      title: "Name the pillar",
      instructions: "<p>Sort each finding into a pillar.</p>",
      buckets: ["Security", "Reliability", "Cost optimization", "Operational excellence"],
      items: [
        {
          text: "Developers share one admin login",
          bucket: "Security",
          why: "Identity and least privilege."
        },
        {
          text: "Database runs in a single zone with untested backups",
          bucket: "Reliability",
          why: "Recovery and resilience."
        },
        {
          text: "Dev environments run all weekend",
          bucket: "Cost optimization",
          why: "Paying for unused capacity."
        },
        {
          text: "Deploys are manual and undocumented",
          bucket: "Operational excellence",
          why: "Automation and runbooks."
        }
      ],
      hint: "Which pillar does each risk hurt most?"
    }
  ],
  quiz: [
    {
      q: "Which is a Well-Architected pillar?",
      options: ["Reliability", "Marketing", "Hiring"],
      answer: 0,
      explain: "Reliability is one of the core pillars."
    },
    {
      q: "How should you order fixes from a review?",
      options: ["By impact and likelihood", "Alphabetically", "Easiest first always"],
      answer: 0,
      explain: "Tackle the biggest risks first."
    },
    {
      q: "What does the sustainability pillar focus on?",
      options: [
        "Reducing environmental impact through efficiency",
        "Making servers louder",
        "Longer meetings"
      ],
      answer: 0,
      explain: "Utilization and efficient choices."
    },
    {
      q: "Which AWS tool gives automated best-practice checks?",
      options: ["Trusted Advisor", "Route 53", "Snowball"],
      answer: 0,
      explain: "Trusted Advisor checks cost, security and more."
    },
    {
      q: "A second region improves reliability but…",
      options: ["Raises cost", "Lowers security always", "Deletes data"],
      answer: 0,
      explain: "Pillars trade off."
    },
    {
      q: "When should you re-review?",
      options: ["After major changes or every few months", "Never", "Only if the CEO asks"],
      answer: 0,
      explain: "Designs drift."
    },
    {
      q: "Why make reviews blame-free?",
      options: ["Honest answers reveal real risks", "To save paper", "It is required by law"],
      answer: 0,
      explain: "Hidden problems cannot be fixed."
    }
  ],
  project: {
    id: "wellarchitected-project",
    title: "Review a tutoring app",
    kind: "decision",
    instructions: `<p>A tutoring app runs on one VM with a local database, deployed by hand. Backups are copied weekly to the same VM’s disk. Costs are low. Run a mini review across the pillars and pick the top three fixes.</p>`,
    prompts: [
      {
        label: "What risks do you see per pillar, and which three would you fix first?",
        rows: 4
      },
      {
        label: "How would you verify each fix?",
        rows: 3
      }
    ],
    checklist: [
      "I covered several pillars.",
      "I ranked by impact.",
      "I gave a verification for each fix."
    ],
    model: `<p>Risks: reliability (single VM, single zone, backups on the same disk), security (likely broad access, no audit), operations (manual deploys), cost (fine), performance (unknown). Top three: 1) Move the database to a managed service with automated backups and point-in-time recovery, verified by a timed restore. 2) Copy backups to separate storage in another account, verified by restoring from there. 3) Automate deploys with a pipeline and infrastructure as code, verified by recreating staging from code.</p>`,
    hint: "What would cause permanent data loss?",
    stretch: ["Which risk would you knowingly accept for now, and why?"]
  }
});
