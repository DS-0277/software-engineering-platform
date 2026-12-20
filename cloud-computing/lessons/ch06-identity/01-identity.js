// Cloud Computing · Chapter 6 · Roles and temporary access
window.LESSONS.push({
  id: "identity",
  title: "Roles and temporary access",
  summary: "Limit which resources a workload can reach and how long credentials last.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Authentication identifies a caller. Authorization evaluates whether that identity can perform an action on a resource. A workload role supplies an identity without embedding a permanent key in the image. Temporary credentials expire and can be renewed by the authorized workload.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Write a permission as actor, action and resource. A thumbnail generator reads originals and writes previews. It needs no delete permission. Count workload-resource pairs for one action to see how a broad grant grows. Ten workers with read access to three stores create 30 pairs.</p><p><strong>Access pairs</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Inventory required operations</li><li>Grant those operations on named resources</li><li>Verify required access</li><li>Verify unrelated access is denied</li></ol><p>Expiration limits the lifetime of credentials but does not narrow what they permit while valid.</p><p>Further reading online · <a href="https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html" target="_blank" rel="noopener">AWS · Identity and access practices</a></p>`
    }
  ],
  recap: [
    "Authorization evaluates a specific requested action.",
    "A workload can obtain renewable credentials through its assigned role.",
    "Multiply the two inputs to estimate access pairs."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "identity-math",
      title: "Calculate access pairs",
      instructions: `<p>Workloads = 8 · Allowed resources each = 3. Find access pairs (round to two decimals if needed).</p>`,
      unit: "access pairs",
      answer: 24,
      range: [23.996, 24.004],
      steps: "Multiply the two inputs. 8 × 3 ≈ 24 access pairs.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "identity-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Roles and temporary access. Put the earliest action first.</p>`,
      items: [
        "Inventory required operations",
        "Grant those operations on named resources",
        "Verify required access",
        "Verify unrelated access is denied"
      ],
      hint: "Begin with this step — Inventory required operations.",
      explain: "Expiration limits the lifetime of credentials but does not narrow what they permit while valid."
    }
  ],
  quiz: [
    {
      q: "Which question is authorization?",
      options: ["Who signed in?", "May this role read this object?", "How fast is the disk?"],
      answer: 1,
      explain: "Authorization evaluates a specific requested action."
    },
    {
      q: "Workloads = 13 · Allowed resources each = 3. Find access pairs (round to two decimals if needed).",
      options: ["48", "30", "39"],
      answer: 2,
      explain: "Multiply the two inputs. 13 × 3 ≈ 39 access pairs."
    },
    {
      q: "What reduces dependence on permanent embedded keys?",
      options: ["A public repository", "A longer password in the image", "Temporary role credentials"],
      answer: 2,
      explain: "A workload can obtain renewable credentials through its assigned role."
    },
    {
      q: "In the lesson checklist, what follows “Grant those operations on named resources”?",
      options: [
        "Verify required access",
        "Inventory required operations",
        "Verify unrelated access is denied"
      ],
      answer: 0,
      explain: "Inventory required operations → Grant those operations on named resources → Verify required access → Verify unrelated access is denied."
    },
    {
      q: "A short-lived role still reads every bucket. What should change?",
      options: ["Only token duration", "Only the worker count", "Resource scope"],
      answer: 2,
      explain: "Narrowing resource grants addresses excessive reach directly."
    }
  ],
  project: {
    id: "identity-project",
    title: "A preview worker",
    kind: "decision",
    instructions: `<p>Specify read and write grants for a thumbnail worker. Prove it cannot delete originals.</p>`,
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
    model: `<p>Assign a workload role with read on originals and write on previews. Test a normal conversion and a denied delete in a sandbox. Inspect inherited grants and audit logs.</p>`,
    hint: "Expiration limits the lifetime of credentials but does not narrow what they permit while valid.",
    stretch: [
      "Reduce allowed stores while keeping workers fixed. Count distinct identities with equal grants. This measures scope for one action, not overall risk."
    ]
  }
});
