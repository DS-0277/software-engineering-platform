// Cloud Computing · Chapter 1 · Service models and responsibility
window.LESSONS.push({
  id: "layers",
  title: "Service models and responsibility",
  summary: "Choose infrastructure, a managed runtime or a finished application for a small team.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A school needs email and a custom timetable. Software as a service (SaaS) delivers a finished application. Platform as a service (PaaS) runs your code on a managed runtime. Infrastructure as a service (IaaS) gives you machines and more control over the operating system. The school can mix these choices.</p>`
    },
    {
      heading: "How it works",
      html: `<p>List each recurring task once per app. On rented VMs the team might patch the guest OS, update dependencies and review access. A managed runtime can move OS patching to the provider. Data permissions and application behavior still need an owner. Use the actual service agreement to assign duties.</p><p><strong>Team tasks</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Picture a stack of layers: physical building, network, servers, virtualization, operating system, runtime (for example a language version), application code and finally data and access. In your own data center you run all of them. Each service model hands a slice of that stack to the provider.</p><p><table class="tbl"><tr><th>Layer</th><th>On premises</th><th>IaaS</th><th>PaaS / serverless</th><th>SaaS</th></tr><tr><td>Data and who can see it</td><td>You</td><td>You</td><td>You</td><td>You</td></tr><tr><td>Application code</td><td>You</td><td>You</td><td>You</td><td>Provider</td></tr><tr><td>Runtime and middleware</td><td>You</td><td>You</td><td>Provider</td><td>Provider</td></tr><tr><td>Operating system</td><td>You</td><td>You</td><td>Provider</td><td>Provider</td></tr><tr><td>Virtualization, servers, network, building</td><td>You</td><td>Provider</td><td>Provider</td><td>Provider</td></tr></table></p><p>Notice the top row: in every model you still own your data and who is allowed to access it. Providers call this the <b>shared responsibility model</b>. Containers as a service and serverless functions sit between IaaS and PaaS, and each managed product draws the line in a slightly different place, which is why you read its documentation rather than relying on the label.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>List required customizations</li><li>Choose the least operationally demanding model that supports them</li><li>Assign remaining duties</li><li>Audit ownership after launch</li></ol><p>Public, private and hybrid describe deployment arrangements. They do not specify who patches a particular runtime.</p><p>Further reading online · <a href="https://aws.amazon.com/compliance/shared-responsibility-model/" target="_blank" rel="noopener">AWS · Shared responsibility</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>The same school can pick a different model per job.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>IaaS (you run the OS)</td><td>EC2</td><td>Azure Virtual Machines</td><td>Compute Engine</td></tr><tr><td>PaaS (you deploy code)</td><td>Elastic Beanstalk, App Runner</td><td>Azure App Service</td><td>App Engine, Cloud Run</td></tr><tr><td>Serverless functions</td><td>Lambda</td><td>Azure Functions</td><td>Cloud Run functions</td></tr><tr><td>SaaS examples</td><td>Amazon WorkMail</td><td>Microsoft 365</td><td>Google Workspace</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Choosing IaaS “for control” and then not patching.</b> Control means duty. Unpatched VMs are a classic breach path. Only take a layer you will actually run.</li><li><b>Believing SaaS means no security work.</b> You still configure sharing, multi-factor sign-in and who can export data.</li><li><b>Picking PaaS for an app that needs a custom kernel module or OS agent.</b> Check the required customizations first; some apps really do need a VM.</li><li><b>Treating “public cloud” and “PaaS” as the same kind of word.</b> Public, private and hybrid describe where things run. IaaS, PaaS and SaaS describe what you manage.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Default to the most managed model that meets your requirements, and move down the stack only for a stated reason.</li><li>Write a one-page responsibility list per app: who patches, who backs up, who reviews access.</li><li>Re-check the list when you change service; managed products move the line differently.</li></ol>`
    }
  ],
  recap: [
    "SaaS delivers an application the school can use directly.",
    "The tenant controls the guest system, while the provider maintains the underlying infrastructure.",
    "Multiply the two inputs to estimate team tasks.",
    "In every model you still own your data and who can access it."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "layers-math",
      title: "Calculate team tasks",
      instructions: `<p>Apps = 4 · Tasks per app = 3. Find team tasks (round to two decimals if needed).</p>`,
      unit: "team tasks",
      answer: 12,
      range: [11.996, 12.004],
      steps: "Multiply the two inputs. 4 × 3 ≈ 12 team tasks.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "layers-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Service models and responsibility. Put the earliest action first.</p>`,
      items: [
        "List required customizations",
        "Choose the least operationally demanding model that supports them",
        "Assign remaining duties",
        "Audit ownership after launch"
      ],
      hint: "Begin with this step — List required customizations.",
      explain: "Public, private and hybrid describe deployment arrangements. They do not specify who patches a particular runtime."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "layers-sort",
      title: "Who runs it?",
      instructions: `<p>A school runs a custom timetable app on a PaaS and uses a SaaS email suite. Sort each duty by who owns it.</p>`,
      buckets: ["School", "Provider"],
      items: [
        {
          text: "Patching the timetable app’s operating system",
          bucket: "Provider",
          why: "On PaaS the platform patches the OS underneath your code."
        },
        {
          text: "Fixing a bug in the timetable code",
          bucket: "School",
          why: "Application code is always yours on PaaS."
        },
        {
          text: "Deciding which teachers can read student email",
          bucket: "School",
          why: "Access to your data is yours in every model, even SaaS."
        },
        {
          text: "Replacing a failed disk in the data center",
          bucket: "Provider",
          why: "Physical hardware belongs to the provider in every cloud model."
        },
        {
          text: "Turning on multi-factor sign-in for staff",
          bucket: "School",
          why: "The provider offers the feature; the customer must enable and enforce it."
        }
      ],
      hint: "Start from the shared responsibility table: data and access are always yours."
    }
  ],
  quiz: [
    {
      q: "Which option supplies a finished inbox?",
      options: ["IaaS", "SaaS", "A raw disk"],
      answer: 1,
      explain: "SaaS delivers an application the school can use directly."
    },
    {
      q: "Apps = 8 · Tasks per app = 3. Find team tasks (round to two decimals if needed).",
      options: ["30", "18", "24"],
      answer: 2,
      explain: "Multiply the two inputs. 8 × 3 ≈ 24 team tasks."
    },
    {
      q: "Who typically patches the guest OS on a self-managed VM?",
      options: ["The network carrier", "The tenant", "The domain registrar"],
      answer: 1,
      explain: "The tenant controls the guest system, while the provider maintains the underlying infrastructure."
    },
    {
      q: "In the lesson checklist, what follows “Choose the least operationally demanding model that supports them”?",
      options: ["List required customizations", "Audit ownership after launch", "Assign remaining duties"],
      answer: 2,
      explain: "List required customizations → Choose the least operationally demanding model that supports them → Assign remaining duties → Audit ownership after launch."
    },
    {
      q: "An app requires a custom kernel module. Which option gives the most guest control?",
      options: ["Hosted mail", "A configurable VM", "A managed spreadsheet"],
      answer: 1,
      explain: "A VM gives control of the guest kernel subject to platform support."
    },
    {
      q: "In which models does the customer own data and access control?",
      options: ["Only IaaS", "IaaS and PaaS, but not SaaS", "Every model"],
      answer: 2,
      explain: "Shared responsibility always leaves your data and its access rules with you."
    },
    {
      q: "A team needs to install a custom kernel driver. Which model fits best?",
      options: ["IaaS", "SaaS", "Serverless functions"],
      answer: 0,
      explain: "Only IaaS gives you control of the operating system and kernel."
    },
    {
      q: "Which statement about “hybrid cloud” is correct?",
      options: [
        "It means using PaaS and SaaS together",
        "It describes connecting on-premises and cloud deployments",
        "It is a pricing plan"
      ],
      answer: 1,
      explain: "Hybrid is a deployment model: part of the system runs on premises and part in a cloud."
    }
  ],
  project: {
    id: "layers-project",
    title: "A school rollout",
    kind: "decision",
    instructions: `<p>Select a service model for email and for custom timetable code. Name a duty retained for each.</p>`,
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
    model: `<p>Buy hosted email and review mailbox membership. Deploy timetable code on PaaS and test authorization for student records. Verify runtime support before signing up.</p>`,
    hint: "Public, private and hybrid describe deployment arrangements. They do not specify who patches a particular runtime.",
    stretch: [
      "Model six apps with three duties each, then transfer one duty per app. Count tasks, assuming equal effort."
    ]
  }
});
