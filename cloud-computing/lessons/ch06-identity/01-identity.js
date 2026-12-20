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
      heading: "Under the hood",
      html: `<p>Every API call carries credentials. For people, that is usually a short session from <b>single sign-on (SSO)</b> with multi-factor authentication. For workloads, the platform gives a VM, container or function an <b>attached role</b> (instance profile, managed identity, service account) and a metadata endpoint hands out short-lived tokens that rotate automatically. Nothing is stored in code.</p><p>Each request is evaluated against <b>policies</b>. An IAM policy is a list of statements: effect (allow or deny), actions (such as <code>s3:GetObject</code>), resources and optional conditions (source network, time, tags). The default is <b>deny</b>; an explicit deny always wins over any allow. Organization-level guard rails (AWS SCPs, Azure Policy, Google Cloud organization policies) can cap what any account may do.</p><p><b>Workload identity federation</b> lets outside systems, such as a GitHub Actions pipeline or another cloud, exchange their own signed token for short-lived cloud credentials, removing the need to store long-lived keys in CI.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Inventory required operations</li><li>Grant those operations on named resources</li><li>Verify required access</li><li>Verify unrelated access is denied</li></ol><p>Expiration limits the lifetime of credentials but does not narrow what they permit while valid.</p><p>Further reading online · <a href="https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html" target="_blank" rel="noopener">AWS · Identity and access practices</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Identity building blocks by provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>People sign-in</td><td>IAM Identity Center (SSO)</td><td>Microsoft Entra ID</td><td>Cloud Identity / Google Workspace</td></tr><tr><td>Workload identity</td><td>IAM roles (instance profiles, task roles)</td><td>Managed identities</td><td>Service accounts (attached)</td></tr><tr><td>Permission model</td><td>IAM policies (JSON)</td><td>Azure RBAC role assignments</td><td>IAM roles bound to principals</td></tr><tr><td>Keyless CI access</td><td>OIDC federation to IAM roles</td><td>Workload identity federation</td><td>Workload Identity Federation</td></tr><tr><td>Find unused access</td><td>IAM Access Analyzer</td><td>Entra ID access reviews</td><td>IAM Recommender</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Granting <code>*</code> actions on <code>*</code> resources “for now”.</b> “For now” lasts years. Start narrow and add what is needed.</li><li><b>Long-lived access keys in code or CI.</b> Keys leak through repos and logs. Use roles and federation.</li><li><b>Shared admin accounts.</b> You lose accountability. Each person signs in as themselves.</li><li><b>Never removing old permissions.</b> Use access analyzers and reviews to trim unused grants.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Least privilege: grant specific actions on specific resources, with conditions where possible.</li><li>Use SSO with MFA for people and attached roles for workloads.</li><li>Set organization guard rails that block dangerous actions everywhere.</li><li>Review and remove unused permissions every quarter.</li></ol>`
    }
  ],
  recap: [
    "Authorization evaluates a specific requested action.",
    "A workload can obtain renewable credentials through its assigned role.",
    "Multiply the two inputs to estimate access pairs.",
    "Default deny, explicit deny wins, and workloads should use attached roles, not stored keys."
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
    },
    {
      kind: "scenario",
      type: "choice",
      id: "identity-ci",
      title: "Give CI access",
      instructions: `<p>A GitHub Actions pipeline must deploy to the cloud. What is the safest setup?</p>`,
      options: [
        {
          text: "Store an admin access key as a repository secret",
          why: "Long-lived and over-privileged; a leak is serious."
        },
        {
          text: "Federate the pipeline’s OIDC token to a deploy-only role",
          why: "Correct. Short-lived credentials with narrow permissions and no stored key."
        },
        {
          text: "Share a developer’s password",
          why: "Never share personal credentials."
        }
      ],
      answer: 1,
      hint: "Avoid long-lived keys."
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
    },
    {
      q: "If one policy allows an action and another explicitly denies it, the result is…",
      options: ["Allow", "Deny", "Random"],
      answer: 1,
      explain: "Explicit deny always wins."
    },
    {
      q: "How should a VM get cloud credentials?",
      options: [
        "From an attached role via the metadata endpoint",
        "From a file in the image",
        "From an email"
      ],
      answer: 0,
      explain: "Attached roles rotate tokens automatically."
    },
    {
      q: "What does workload identity federation remove?",
      options: ["The need to store long-lived keys in external systems", "All permissions", "MFA"],
      answer: 0,
      explain: "External tokens are exchanged for short-lived credentials."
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
