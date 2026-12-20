// Cloud Computing · Chapter 11 · Multi-cloud and hybrid strategies
window.LESSONS.push({
  id: "multicloud",
  title: "Multi-cloud and hybrid strategies",
  summary: "Weigh the real reasons for using several clouds against the extra work, and design for portability where it pays.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A board member reads that “multi-cloud avoids lock-in” and asks why the company only uses one provider. Should the team run every service on two clouds?</p><p>Multi-cloud has real uses, but running the same workload on several clouds multiplies the work: every integration, pipeline, security control and skill must exist for each provider.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Common, sensible patterns: <b>best of breed</b> (analytics on one provider, the main app on another), <b>acquisitions</b> (a bought company arrives on a different cloud), <b>regulation or sovereignty</b> (a specific provider or region is required), and <b>edge or on-premises</b> extensions through hybrid platforms. Running one app active-active across two clouds is rare and expensive.</p><p>Work scales with combinations. If 8 shared capabilities (identity, logging, CI/CD, secrets, networking, monitoring, backup, policy) must be integrated with each of 2 providers, that is 16 integrations to build and maintain; with 3 providers, 24.</p><p><strong>Integrations to maintain</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Portability comes in layers. <b>Containers and Kubernetes</b> make compute fairly portable. <b>Terraform/OpenTofu</b> gives one workflow, though each provider’s resources are still written differently. <b>Open data formats</b> (Parquet, PostgreSQL, S3-compatible APIs) make data easier to move. Proprietary managed services (DynamoDB, Cosmos DB, BigQuery) give great value but are the stickiest.</p><p>Data gravity is the strongest force: large datasets are slow and costly to move because of egress fees and transfer time, so compute tends to move to where data already lives.</p><p><b>Hybrid platforms</b> extend one provider’s control plane to your own data center or edge sites: AWS Outposts, Azure Arc and Azure Local, and Google Distributed Cloud. They let you manage on-premises resources with the same tools and policies.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Write down the business reason for each additional provider</li><li>Decide which shared capabilities must span providers</li><li>Standardize identity, logging and policy across them</li><li>Review the extra cost and skills each year</li></ol><p>An <b>exit plan</b> is a cheaper answer to lock-in worries than running everything twice: document how you would move, keep data exportable and test the export.</p><p>Further reading online · <a href="https://cloud.google.com/architecture/hybrid-multicloud-patterns" target="_blank" rel="noopener">Google Cloud · Hybrid and multicloud patterns</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Hybrid and multi-cloud tooling.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Run provider services on premises</td><td>AWS Outposts</td><td>Azure Local (with Azure Arc)</td><td>Google Distributed Cloud</td></tr><tr><td>Manage resources in other clouds</td><td>Systems Manager hybrid nodes, EKS Anywhere</td><td>Azure Arc</td><td>GKE Enterprise (multi-cloud clusters)</td></tr><tr><td>Query data in other clouds</td><td>Athena federated queries</td><td>Fabric shortcuts</td><td>BigQuery Omni</td></tr><tr><td>Cross-cloud networking</td><td>Site-to-Site VPN, Direct Connect partners</td><td>ExpressRoute, VPN</td><td>Cross-Cloud Interconnect</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Multi-cloud “just in case”.</b> You pay double complexity for a benefit you may never use. Have a reason.</li><li><b>Using only the lowest common denominator.</b> Avoiding every managed service to stay portable throws away most of the cloud’s value.</li><li><b>Separate security setups per cloud.</b> Gaps appear between them. Centralize identity, logging and policy.</li><li><b>Ignoring egress between clouds.</b> Chatty cross-cloud traffic is slow and expensive.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Default to one primary provider and add others for clear reasons.</li><li>Keep data in open formats and maintain a tested exit plan.</li><li>Centralize identity (one IdP), logging and policy across all environments.</li><li>Place compute next to the data it uses.</li></ol>`
    }
  ],
  recap: [
    "Multi-cloud has real uses: best of breed, acquisitions, regulation.",
    "Work grows with capabilities × providers.",
    "Data gravity pulls compute to where data lives.",
    "An exit plan often beats running everything twice."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "multicloud-math",
      title: "Count integrations",
      instructions: `<p>8 shared capabilities must each be integrated with 3 cloud providers. How many integrations?</p>`,
      unit: "integrations",
      answer: 24,
      range: [23.99, 24.01],
      steps: "8 × 3 = 24.",
      hint: "Multiply capabilities by providers."
    },
    {
      kind: "scenario",
      type: "order",
      id: "multicloud-order",
      title: "Adopt a second cloud",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Write down the business reason for each additional provider",
        "Decide which shared capabilities must span providers",
        "Standardize identity, logging and policy across them",
        "Review the extra cost and skills each year"
      ],
      hint: "Start with why.",
      explain: "Reason → scope → standardize → review."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "multicloud-reason",
      title: "A good reason?",
      instructions: "<p>Which is the strongest reason to add a second cloud provider?</p>",
      options: [
        {
          text: "A blog post says multi-cloud is modern",
          why: "Not a business reason."
        },
        {
          text: "A newly acquired company runs all its data on that provider",
          why: "Correct. Moving it would be costly; integrating is practical."
        },
        {
          text: "To run every app active-active on both by default",
          why: "Rarely worth the cost and complexity."
        }
      ],
      answer: 1,
      hint: "Look for a concrete business driver."
    }
  ],
  quiz: [
    {
      q: "What is data gravity?",
      options: [
        "Large data is hard to move, so compute moves to it",
        "Data falls to the floor",
        "A storage class"
      ],
      answer: 0,
      explain: "Egress and time make big data sticky."
    },
    {
      q: "Which is usually the most portable layer?",
      options: ["Containerized compute", "A proprietary NoSQL database", "Provider-specific AI APIs"],
      answer: 0,
      explain: "Containers run almost anywhere."
    },
    {
      q: "What is Azure Arc for?",
      options: ["Managing servers and Kubernetes outside Azure with Azure tools", "A CDN", "A database"],
      answer: 0,
      explain: "Arc extends Azure management."
    },
    {
      q: "Which is a cheaper answer to lock-in worries?",
      options: ["A tested exit plan with exportable data", "Running everything twice", "Using no cloud"],
      answer: 0,
      explain: "Plan and test the exit."
    },
    {
      q: "What should be centralized across clouds?",
      options: ["Identity, logging and policy", "Nothing", "Only DNS"],
      answer: 0,
      explain: "Avoid security gaps."
    },
    {
      q: "What does BigQuery Omni allow?",
      options: ["Querying data stored in other clouds", "Hosting VMs", "Sending email"],
      answer: 0,
      explain: "It runs analytics near data in AWS or Azure."
    },
    {
      q: "Integrations for 5 capabilities across 2 providers?",
      options: ["7", "10", "25"],
      answer: 1,
      explain: "5 × 2 = 10."
    }
  ],
  project: {
    id: "multicloud-project",
    title: "Answer the board",
    kind: "decision",
    instructions: `<p>The company runs everything on one provider. The board asks whether to go multi-cloud to avoid lock-in. You have 2 platform engineers.</p>`,
    prompts: [
      {
        label: "What do you recommend and why?",
        rows: 4
      },
      {
        label: "What would you do to reduce lock-in risk anyway?",
        rows: 3
      }
    ],
    checklist: [
      "I weighed benefits against cost and skills.",
      "I proposed concrete lock-in mitigations.",
      "I gave a trigger for revisiting the decision."
    ],
    model: `<p>Recommend staying on one primary provider: with two platform engineers, doubling every integration would slow delivery and weaken security. Reduce lock-in by keeping compute in containers, data in open formats (PostgreSQL, Parquet), using Terraform/OpenTofu, centralizing identity in one identity provider and writing and testing an exit plan yearly. Revisit if a regulation, acquisition or a clearly better service on another provider appears.</p>`,
    hint: "What would multi-cloud cost this small team?",
    stretch: ["Which single service would be hardest to move, and what would you do about it?"]
  }
});
