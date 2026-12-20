// Cloud Computing · Chapter 8 · Infrastructure as code and drift
window.LESSONS.push({
  id: "infra",
  title: "Infrastructure as code and drift",
  summary: "Reproduce environments from reviewed declarations.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Infrastructure as code describes desired resources in versioned files. A tool compares the declaration with tracked and observed state, then proposes changes. A module groups reusable declarations. Environment-specific inputs can choose region, size and names.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A team repeats a four-resource module across three environments. A shared edit can affect twelve resources if all four change everywhere. Review the actual plan for replacements, protect state and apply first to a low-risk environment.</p><p><strong>Managed resources</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Declarative tools such as Terraform/OpenTofu, AWS CloudFormation, Azure Bicep and Pulumi follow the same loop. You write the desired resources. The tool reads its <b>state</b> (its record of what it created), asks the provider APIs what really exists, computes a <b>plan</b> (create, update in place, replace or delete) and, after approval, applies it in dependency order.</p><p>Some changes cannot be made in place, so the tool <b>replaces</b> the resource: delete and recreate. For a database or a bucket that can mean data loss, which is why plans must be read and why critical resources get <b>deletion protection</b> or lifecycle guards such as <code>prevent_destroy</code>.</p><p>State is sensitive: it may contain secrets and it must not be edited by two people at once. Teams store it remotely (an object storage bucket or a managed service) with encryption, versioning and a lock.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Edit the module in version control</li><li>Generate a plan for the revision</li><li>Review replacements and approve</li><li>Apply the approved revision and verify</li></ol><p>Drift is a difference between intended and actual configuration. Reconcile emergency edits deliberately before the next apply.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Infrastructure-as-code options.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Provider-native</td><td>CloudFormation, AWS CDK</td><td>Bicep, ARM templates</td><td>Infrastructure Manager (Terraform-based)</td></tr><tr><td>Cross-cloud</td><td>Terraform / OpenTofu, Pulumi</td><td>Terraform / OpenTofu, Pulumi</td><td>Terraform / OpenTofu, Pulumi</td></tr><tr><td>Detect drift</td><td>CloudFormation drift detection</td><td>Deployment stacks, what-if</td><td>Terraform plan in CI</td></tr><tr><td>Policy as code</td><td>CloudFormation Guard, SCPs</td><td>Azure Policy</td><td>Organization Policy, Policy Controller</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Applying without reading the plan.</b> A rename can become a delete-and-recreate of a production database.</li><li><b>Local state files on laptops.</b> They get lost or conflict. Use locked remote state.</li><li><b>Fixing production by clicking in the console.</b> The next apply may undo it. Bring the fix back into code.</li><li><b>Hard-coding secrets in templates.</b> Reference a secrets manager instead.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Run plan automatically on every pull request and require review.</li><li>Protect critical resources from deletion.</li><li>Keep modules small and versioned; promote changes from dev to staging to production.</li><li>Check plans with policy-as-code rules before apply.</li></ol>`
    }
  ],
  recap: [
    "Planning exposes intended resource operations.",
    "The observed value can diverge from the declaration.",
    "Multiply the two inputs to estimate managed resources.",
    "Always read the plan: a “replace” can delete and recreate a resource."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "infra-math",
      title: "Calculate managed resources",
      instructions: `<p>Environments = 2 · Resources per environment = 4. Find managed resources (round to two decimals if needed).</p>`,
      unit: "managed resources",
      answer: 8,
      range: [7.996, 8.004],
      steps: "Multiply the two inputs. 2 × 4 ≈ 8 managed resources.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "infra-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Infrastructure as code and drift. Put the earliest action first.</p>`,
      items: [
        "Edit the module in version control",
        "Generate a plan for the revision",
        "Review replacements and approve",
        "Apply the approved revision and verify"
      ],
      hint: "Begin with this step — Edit the module in version control.",
      explain: "Drift is a difference between intended and actual configuration. Reconcile emergency edits deliberately before the next apply."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "infra-plan",
      title: "Read the plan",
      instructions: `<p>A plan for renaming a database shows “-/+ replace aws_db_instance.main”. What should you do?</p>`,
      options: [
        {
          text: "Apply it; it is only a rename",
          why: "Replace means delete and recreate. Data could be lost."
        },
        {
          text: "Stop, and find a way to rename in place or migrate the data first",
          why: "Correct. Replacements of stateful resources need a migration plan."
        },
        {
          text: "Delete the state file",
          why: "That makes the tool forget the database and causes worse problems."
        }
      ],
      answer: 1,
      hint: "What does replace mean for a database?"
    }
  ],
  quiz: [
    {
      q: "Which artifact shows proposed replacements?",
      options: ["A runtime access token", "A change plan", "A latency histogram"],
      answer: 1,
      explain: "Planning exposes intended resource operations."
    },
    {
      q: "Environments = 4 · Resources per environment = 4. Find managed resources (round to two decimals if needed).",
      options: ["20", "12", "16"],
      answer: 2,
      explain: "Multiply the two inputs. 4 × 4 ≈ 16 managed resources."
    },
    {
      q: "A console edit changes a declared setting. What can result?",
      options: ["Configuration drift", "Automatic replication", "An extra availability zone"],
      answer: 0,
      explain: "The observed value can diverge from the declaration."
    },
    {
      q: "In the lesson checklist, what follows “Generate a plan for the revision”?",
      options: [
        "Edit the module in version control",
        "Apply the approved revision and verify",
        "Review replacements and approve"
      ],
      answer: 2,
      explain: "Edit the module in version control → Generate a plan for the revision → Review replacements and approve → Apply the approved revision and verify."
    },
    {
      q: "A manual emergency fix should persist. What next?",
      options: [
        "Blindly restore the old declaration",
        "Encode it and review the new plan",
        "Remove the entire state store"
      ],
      answer: 1,
      explain: "Capturing the intended change prevents later reversal."
    },
    {
      q: "What does the IaC state file record?",
      options: ["What the tool created and their IDs", "User passwords only", "DNS caches"],
      answer: 0,
      explain: "State maps code to real resources."
    },
    {
      q: "Why lock remote state?",
      options: ["So two applies cannot run at once", "To make it faster", "To delete it"],
      answer: 0,
      explain: "Concurrent applies can corrupt state."
    },
    {
      q: "Which tool is Azure’s native IaC language?",
      options: ["Bicep", "CloudFormation", "Helm"],
      answer: 0,
      explain: "Bicep compiles to ARM templates."
    }
  ],
  project: {
    id: "infra-project",
    title: "A reusable staging environment",
    kind: "decision",
    instructions: `<p>Plan a change to a module used in five environments with six resources each. One disk replacement appears.</p>`,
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
    model: `<p>Inventory 30 managed objects. Pause the destructive change, verify migration and recovery, then test on a disposable environment and review each remaining plan.</p>`,
    hint: "Drift is a difference between intended and actual configuration. Reconcile emergency edits deliberately before the next apply.",
    stretch: [
      "Change the number of environments using the same module. Count managed objects, assuming no shared objects."
    ]
  }
});
