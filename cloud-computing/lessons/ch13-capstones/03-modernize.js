// Cloud Computing · Chapter 13 · Capstone · Move a school system to the cloud
window.LESSONS.push({
  id: "modernize",
  title: "Capstone · Move a school system to the cloud",
  summary: "Plan a full migration of an on-premises school platform: inventory, choose the Rs, design landing zones, secure, cut over and run it.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A school district runs 60 VMs in an aging server room: a student information system, a learning portal, file shares, an email server, reporting tools and dozens of small apps. The hardware support contract ends in nine months. The district wants to move to the cloud safely, keep student data in its own country and cut running costs.</p><p>This capstone combines everything: migration strategies, landing zones, identity, networking, storage, databases, security, compliance, cost and operations.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Start by shrinking the problem. Every VM gets one of the 7 Rs. Often a good share can be <b>retired</b> (unused) or <b>repurchased</b> (replaced by SaaS such as a hosted email suite). Only the rest actually move.</p><p>If 25% of the 60 VMs are retired or repurchased, 45 remain to rehost or replatform. Each one cut from the list saves migration work and future running costs.</p><p><strong>VMs left to migrate</strong> · Multiply VMs by the share that remains (100 − retired %), divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A <b>landing zone</b> is the prepared foundation: an organization with separate accounts or subscriptions for shared services, security logging, networking and each environment; SSO with MFA; guard rails such as allowed regions and blocked public storage; a hub network connected to the district office by VPN; centralized logging and budgets. Providers offer accelerators: AWS Control Tower, Azure landing zones and Google Cloud’s landing zone blueprints.</p><p>Migrate in <b>waves</b>: a pilot wave of simple, low-risk apps proves the process, then larger waves follow. Each app has a runbook: pre-checks, data sync with change data capture, freeze, cutover, validation and a rollback point. Weekends and school holidays make good cutover windows.</p><p>After cutover comes optimization: rightsize the rehosted VMs, move databases to managed services, schedule non-production off at night and turn on reserved capacity for the steady baseline.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Inventory every system and assign one of the 7 Rs</li><li>Build the landing zone with identity, guard rails and networking</li><li>Migrate a pilot wave, then the remaining waves</li><li>Optimize cost and retire the old server room</li></ol><p>Student data is sensitive. Keep it in an in-country region, restrict who can access it, encrypt it, and make sure backups and logs stay in-country too.</p><p>Further reading online · <a href="https://aws.amazon.com/controltower/" target="_blank" rel="noopener">AWS · Control Tower</a> · <a href="https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/" target="_blank" rel="noopener">Azure · Landing zones</a> · <a href="https://cloud.google.com/architecture/landing-zones" target="_blank" rel="noopener">Google Cloud · Landing zone design</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Landing zone and migration accelerators.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Landing zone</td><td>AWS Control Tower</td><td>Azure landing zones (Cloud Adoption Framework)</td><td>Landing zone blueprints, Cloud Foundation Toolkit</td></tr><tr><td>Adoption framework</td><td>AWS Cloud Adoption Framework</td><td>Microsoft Cloud Adoption Framework</td><td>Google Cloud Adoption Framework</td></tr><tr><td>Discovery</td><td>Application Discovery Service</td><td>Azure Migrate discovery</td><td>Migration Center</td></tr><tr><td>Server move</td><td>Application Migration Service</td><td>Azure Migrate</td><td>Migrate to Virtual Machines</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Migrating before the landing zone exists.</b> Apps land in a messy single account and must be moved again.</li><li><b>Moving all 60 VMs in one weekend.</b> Too much risk at once. Use waves.</li><li><b>Skipping the retire step.</b> You pay to move and run systems nobody uses.</li><li><b>Forgetting staff training.</b> Operations stall if the team cannot run the new platform.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Retire and repurchase first; move only what remains.</li><li>Build a landing zone before the first workload.</li><li>Pilot with low-risk apps, then migrate in waves with runbooks.</li><li>Optimize after each wave and track cost per student.</li></ol>`
    }
  ],
  recap: [
    "Shrink the migration by retiring and repurchasing first.",
    "A landing zone gives a secure, organized foundation.",
    "Migrate in waves with runbooks and rollback points.",
    "Optimize after cutover; the work does not end at the move."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "modernize-math",
      title: "Shrink the migration",
      instructions: `<p>A district has 60 VMs. 25% will be retired or replaced by SaaS. How many VMs still need to be migrated?</p>`,
      unit: "VMs",
      answer: 45,
      range: [44.99, 45.01],
      steps: "60 × (100 − 25) ÷ 100 = 45.",
      hint: "Find the share that remains, then multiply."
    },
    {
      kind: "scenario",
      type: "order",
      id: "modernize-order",
      title: "Run the program",
      instructions: "<p>Order the program phases.</p>",
      items: [
        "Inventory every system and assign one of the 7 Rs",
        "Build the landing zone with identity, guard rails and networking",
        "Migrate a pilot wave, then the remaining waves",
        "Optimize cost and retire the old server room"
      ],
      hint: "Know what you have first.",
      explain: "Inventory → foundation → waves → optimize."
    },
    {
      kind: "steps",
      id: "modernize-steps",
      title: "Plan the first wave",
      instructions: "<p>Work through the first decisions of the migration program.</p>",
      steps: [
        {
          kind: "scenario",
          type: "choice",
          id: "modernize-step-email",
          title: "Email server",
          instructions: `<p>The district runs its own email server on two VMs. What is the best strategy?</p>`,
          options: [
            {
              text: "Rehost the VMs as they are",
              why: "You would keep patching and running mail servers."
            },
            {
              text: "Repurchase: move to a SaaS email suite",
              why: "Correct. Email is a commodity better bought as a service."
            },
            {
              text: "Refactor it into microservices",
              why: "Far too much work for a commodity service."
            }
          ],
          answer: 1,
          hint: "Is running email your core job?"
        },
        {
          kind: "estimate",
          id: "modernize-step-sync",
          title: "Sync the student database",
          instructions: `<p>The student database has 300 GB left to replicate. Change data capture applies 80 GB/hour while the source generates 20 GB/hour. How many hours until caught up?</p>`,
          unit: "hours",
          answer: 5,
          range: [4.99, 5.01],
          steps: "Net progress is 80 − 20 = 60 GB/hour. 300 ÷ 60 = 5 hours.",
          hint: "Use net progress per hour."
        },
        {
          kind: "scenario",
          type: "sort",
          id: "modernize-step-wave",
          title: "Pick the pilot wave",
          instructions: "<p>Which apps belong in the pilot wave?</p>",
          buckets: ["Pilot wave", "Later wave"],
          items: [
            {
              text: "Internal staff wiki with few users",
              bucket: "Pilot wave",
              why: "Low risk, simple."
            },
            {
              text: "Student information system used daily by every school",
              bucket: "Later wave",
              why: "Critical; move after the process is proven."
            },
            {
              text: "Cafeteria menu web page",
              bucket: "Pilot wave",
              why: "Low risk."
            },
            {
              text: "Exam results database",
              bucket: "Later wave",
              why: "Sensitive and critical."
            }
          ],
          hint: "Low risk first."
        }
      ]
    }
  ],
  quiz: [
    {
      q: "What is a landing zone?",
      options: [
        "A prepared, governed cloud foundation of accounts, identity, network and guard rails",
        "An airport",
        "A storage class"
      ],
      answer: 0,
      explain: "It is built before workloads arrive."
    },
    {
      q: "Why migrate in waves?",
      options: ["To limit risk and learn from a pilot", "It is required by law", "To spend more"],
      answer: 0,
      explain: "Waves reduce blast radius."
    },
    {
      q: "Which strategy suits a district-run email server?",
      options: ["Repurchase as SaaS", "Refactor", "Retain forever"],
      answer: 0,
      explain: "Email is a commodity service."
    },
    {
      q: "Which tool sets up a landing zone on AWS?",
      options: ["Control Tower", "CloudFront", "Lambda"],
      answer: 0,
      explain: "Control Tower automates account setup and guard rails."
    },
    {
      q: "Where must student data backups live if data must stay in-country?",
      options: ["In-country as well", "Anywhere", "On a USB stick"],
      answer: 0,
      explain: "Residency applies to copies too."
    },
    {
      q: "What comes after cutover?",
      options: ["Optimization: rightsizing, managed services, schedules", "Nothing", "Buying new servers"],
      answer: 0,
      explain: "Cost and operations keep improving."
    },
    {
      q: "What should happen to the old server room at the end?",
      options: ["Retire it once everything is moved and verified", "Keep it running forever", "Double it"],
      answer: 0,
      explain: "Stop paying for what you no longer need."
    }
  ],
  project: {
    id: "modernize-project",
    title: "Present the migration plan",
    kind: "decision",
    instructions: `<p>Write the one-page plan you would present to the district board: scope, foundation, waves, security and compliance, cost and timeline within nine months.</p>`,
    prompts: [
      {
        label: "Your plan (scope, foundation, waves, security, cost, timeline).",
        rows: 6
      },
      {
        label: "Top three risks and how you reduce them.",
        rows: 4
      }
    ],
    checklist: [
      "I shrank scope with the 7 Rs.",
      "I built a secure, in-country landing zone first.",
      "I planned waves with rollback and a realistic timeline.",
      "I included cost tracking and staff training."
    ],
    model: `<p>Scope: of 60 VMs, retire 8 unused apps and move email and file shares to a SaaS suite (15 VMs out), leaving 45 to rehost or replatform. Months 1–2: landing zone in an in-country region (accounts per environment, SSO with MFA, guard rails, hub network with VPN, central logs, budgets) and staff training. Month 3: pilot wave of low-risk apps. Months 4–7: waves of 8–10 apps, student information system during the spring holiday with CDC sync, a freeze window and a rollback point. Months 8–9: move databases to managed services, rightsize, schedule non-production off, buy commitments for the baseline and decommission the server room. Risks: data exposure (encryption, least privilege, posture management), cutover failure (rehearsals and rollback), cost surprise (tags, budgets, monthly reviews).</p>`,
    hint: "Bring together everything from the course.",
    stretch: [
      "How would the plan change if the district also had to support offline schools with poor internet?"
    ]
  }
});
