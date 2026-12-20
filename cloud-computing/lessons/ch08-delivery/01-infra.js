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
      heading: "Operational checklist",
      html: `<ol><li>Edit the module in version control</li><li>Generate a plan for the revision</li><li>Review replacements and approve</li><li>Apply the approved revision and verify</li></ol><p>Drift is a difference between intended and actual configuration. Reconcile emergency edits deliberately before the next apply.</p>`
    }
  ],
  recap: [
    "Planning exposes intended resource operations.",
    "The observed value can diverge from the declaration.",
    "Multiply the two inputs to estimate managed resources."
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
