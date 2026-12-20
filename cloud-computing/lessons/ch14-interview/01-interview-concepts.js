// Cloud Computing · Chapter 14 · Interview prep · Core cloud questions
window.LESSONS.push({
  id: "interview-concepts",
  title: "Interview prep · Core cloud questions",
  summary: "Answer the cloud concept questions that come up in almost every cloud, DevOps and backend interview, clearly and with trade-offs.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Cloud interviews start with concept questions: “What is the difference between a region and a zone?”, “When would you use serverless?”, “How do you secure an S3 bucket?”. Interviewers are not testing memory of product names. They want a clear definition, a real example and the trade-off.</p><p>A good answer pattern: <b>define</b> it in one sentence, <b>explain why it matters</b>, give a <b>concrete example</b> and name a <b>trade-off or pitfall</b>. Then stop and let the interviewer dig.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Interviewers often add a quick estimate to see if you can reason with numbers: “Roughly what would 10 VMs at $70 a month cost per year?” Say the assumptions, do simple math out loud and sanity-check. 10 × $70 = $700 a month, about $8,400 a year, before storage and transfer.</p><p>Rounding is fine. Showing the steps is what earns credit.</p><p><strong>Monthly cost ($)</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Q: Region vs availability zone?</b><br>A region is a geographic area with several isolated zones. Zones have separate power and networking, close enough for fast replication. Spread across zones for high availability; use a second region for disaster recovery or nearby users.</p><p><b>Q: IaaS vs PaaS vs SaaS?</b><br>They differ in what you manage. IaaS: you run the OS. PaaS: you deploy code on a managed runtime. SaaS: you use finished software. In all of them you own your data and access.</p><p><b>Q: Vertical vs horizontal scaling?</b><br>Vertical makes one machine bigger, simple but limited and often needs a restart. Horizontal adds copies, needs stateless design and a load balancer, but scales further and survives failures.</p><p><b>Q: How do you secure an object storage bucket?</b><br>Block public access, grant least-privilege access by role, encrypt with KMS, turn on versioning and access logging, use signed URLs for temporary sharing, and watch with posture management.</p><p><b>Q: When would you choose serverless?</b><br>Short, event-driven or spiky workloads where you do not want to manage servers. Not ideal for long steady heavy jobs or very latency-sensitive paths that cannot tolerate cold starts.</p><p><b>Q: RTO vs RPO?</b><br>RTO is how long you can be down; RPO is how much data (in time) you can lose. They drive the choice between backup-restore, pilot light, warm standby and active-active.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Define the concept in one sentence</li><li>Explain why it matters</li><li>Give a concrete example</li><li>Name a trade-off or pitfall</li></ol><p>If you do not know a specific product detail, say so and reason from principles: “I have not used that service, but I would expect it to…”. Honest reasoning beats a confident guess.</p><p>Further reading online · <a href="https://aws.amazon.com/certification/" target="_blank" rel="noopener">AWS · Certification exam guides</a> · <a href="https://learn.microsoft.com/en-us/credentials/" target="_blank" rel="noopener">Microsoft · Azure certifications</a> · <a href="https://cloud.google.com/learn/certification" target="_blank" rel="noopener">Google Cloud · Certifications</a></p>`
    },
    {
      heading: "More common questions",
      html: `<p><b>Q: Security group vs network ACL?</b><br>Security groups are stateful and attached to instances (allow rules only). Network ACLs are stateless, attached to subnets and have allow and deny rules. Most teams rely mainly on security groups.</p><p><b>Q: What is the shared responsibility model?</b><br>The provider secures the infrastructure; the customer secures configuration, identity, data and what they deploy. The split shifts with the service model.</p><p><b>Q: What is infrastructure as code and why use it?</b><br>Describing infrastructure in versioned files so changes are reviewed, repeatable and auditable, with a plan before apply.</p><p><b>Q: How do you control cloud costs?</b><br>Tag for ownership, rightsize, schedule non-production off, use commitments for the baseline and spot for interruptible work, watch egress, and set budgets and anomaly alerts.</p><p><b>Q: Containers vs VMs?</b><br>VMs virtualize hardware and run their own kernel; containers share the host kernel and package an app with its dependencies. Containers are lighter and faster to start; VMs give stronger isolation.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Listing product names without explaining.</b> Explain the idea first; names come second.</li><li><b>Never mentioning trade-offs.</b> Every choice has a cost. Naming it shows experience.</li><li><b>Talking for five minutes without pausing.</b> Answer, then invite a follow-up.</li><li><b>Bluffing on details you do not know.</b> Say what you know and reason honestly.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use define → why → example → trade-off.</li><li>Practice out loud, with a timer, about two minutes per answer.</li><li>Prepare two or three real stories from your own projects.</li><li>Know one provider well and how its names map to the others.</li></ol>`
    }
  ],
  recap: [
    "Answer with definition, why it matters, example and trade-off.",
    "Say assumptions and show steps for quick estimates.",
    "Honest reasoning beats bluffing.",
    "Prepare real stories from your own work."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "interview-concepts-math",
      title: "Estimate out loud",
      instructions: `<p>10 VMs cost $70 each per month. What is the monthly cost in dollars?</p>`,
      unit: "$",
      answer: 700,
      range: [699.99, 700.01],
      steps: "10 × 70 = $700 a month (about $8,400 a year).",
      hint: "Multiply count by unit price."
    },
    {
      kind: "scenario",
      type: "order",
      id: "interview-concepts-order",
      title: "Structure an answer",
      instructions: "<p>Order the parts of a strong concept answer.</p>",
      items: [
        "Define the concept in one sentence",
        "Explain why it matters",
        "Give a concrete example",
        "Name a trade-off or pitfall"
      ],
      hint: "Start with a crisp definition.",
      explain: "Define → why → example → trade-off."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "interview-concepts-best",
      title: "Pick the best answer",
      instructions: `<p>The interviewer asks: “What is an availability zone?” Which answer is strongest?</p>`,
      options: [
        {
          text: "“It is like us-east-1a.”",
          why: "An example without a definition or purpose."
        },
        {
          text: "“An isolated location in a region with its own power and networking. Spreading replicas across zones keeps a service up if one zone fails, though cross-zone traffic can add small latency and cost.”",
          why: "Correct. Definition, purpose and a trade-off."
        },
        {
          text: "“A zone where things are available.”",
          why: "Circular and vague."
        }
      ],
      answer: 1,
      hint: "Look for definition, why and trade-off."
    }
  ],
  quiz: [
    {
      q: "What does RPO measure?",
      options: [
        "How much data, in time, you can afford to lose",
        "How long recovery takes",
        "Requests per second"
      ],
      answer: 0,
      explain: "RTO is time to recover; RPO is data loss."
    },
    {
      q: "Security groups are…",
      options: [
        "Stateful and attached to instances",
        "Stateless and attached to subnets",
        "Billing groups"
      ],
      answer: 0,
      explain: "Network ACLs are the stateless, subnet-level ones."
    },
    {
      q: "Which is a horizontal scaling trait?",
      options: ["Adding copies behind a load balancer", "Making one VM larger", "Adding RAM to one host"],
      answer: 0,
      explain: "Horizontal means more instances."
    },
    {
      q: "What should you do if you do not know a product detail?",
      options: ["Say so and reason from principles", "Invent an answer", "Change the subject"],
      answer: 0,
      explain: "Honesty plus reasoning earns trust."
    },
    {
      q: "A good concept answer includes…",
      options: ["A trade-off or pitfall", "Only product names", "A ten-minute monologue"],
      answer: 0,
      explain: "Trade-offs show judgment."
    },
    {
      q: "10 VMs at $70/month is roughly how much per year?",
      options: ["$840", "$8,400", "$84,000"],
      answer: 1,
      explain: "$700 × 12 = $8,400."
    },
    {
      q: "Containers differ from VMs because they…",
      options: ["Share the host kernel", "Always run Windows", "Cannot be scheduled"],
      answer: 0,
      explain: "VMs each have their own kernel."
    }
  ],
  project: {
    id: "interview-concepts-project",
    title: "Mock interview answers",
    kind: "decision",
    instructions: `<p>Write your spoken answers to three questions: (1) Explain the shared responsibility model. (2) When would you not use serverless? (3) How would you reduce a cloud bill by 30%?</p>`,
    prompts: [
      {
        label: "Answer 1",
        rows: 3
      },
      {
        label: "Answer 2",
        rows: 3
      },
      {
        label: "Answer 3",
        rows: 3
      }
    ],
    checklist: [
      "Each answer defines, explains, gives an example and a trade-off.",
      "Each fits in about two minutes.",
      "I used at least one real or realistic example."
    ],
    model: `<p>(1) The provider secures the cloud, the customer secures what is in it: on VMs we patch the OS, on a managed database the provider patches the engine but we still control who connects, and in every model our data and access are ours. (2) Not for long, steady, CPU-heavy jobs, which cost less on containers or VMs, nor for paths that cannot tolerate cold starts unless we pay for warm capacity. (3) First make costs visible with tags, then remove idle resources, rightsize, schedule non-production off, buy commitments for the baseline, use spot for batch and cut egress with a CDN and private endpoints, while watching SLOs so savings do not hurt reliability.</p>`,
    hint: "Use define → why → example → trade-off.",
    stretch: ["Record yourself answering and time each answer."]
  }
});
