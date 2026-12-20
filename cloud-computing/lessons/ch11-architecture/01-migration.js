// Cloud Computing · Chapter 11 · Hybrid migration and cutover
window.LESSONS.push({
  id: "migration",
  title: "Hybrid migration and cutover",
  summary: "Move a live dataset while the source keeps changing.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Hybrid systems connect existing infrastructure with cloud resources. Rehosting keeps most of an application intact, replatforming changes a managed component and refactoring changes application structure. Inventory dependencies and verify connectivity before choosing a migration path.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Seed the destination with a snapshot, then replay changes. At 80 GB per hour applied and 30 generated, net progress is 50 GB per hour. A 200 GB backlog takes four hours. When source changes arrive faster than replay, cutover never catches up.</p><p><strong>Hours to catch up</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Migration strategies are often called the <b>7 Rs</b>: <b>retire</b> (switch it off), <b>retain</b> (keep it where it is for now), <b>rehost</b> (lift and shift VMs as they are), <b>relocate</b> (move a whole virtualization platform, such as VMware, to the cloud), <b>repurchase</b> (replace with SaaS), <b>replatform</b> (small changes such as moving to a managed database) and <b>refactor</b> (re-architect to be cloud-native).</p><p>Database moves usually combine a full copy with <b>change data capture (CDC)</b>: after the initial load, the migration tool reads the source database’s transaction log and replays every change on the target until they are in sync. Cutover then needs only seconds or minutes of write freeze.</p><p>Large datasets can be shipped physically when networks are too slow: a 100 TB transfer over a 1 Gbps link takes about 9 days at full speed, so providers offer rugged storage devices you fill and mail back.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Seed a consistent snapshot</li><li>Replay changes after the snapshot</li><li>Fence source writes and verify final parity</li><li>Switch clients to the verified destination</li></ol><p>Switching back after new writes requires reconciliation. Define a single writer, a rollback boundary and a way to compare data before switching clients.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Migration services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Discovery and planning</td><td>AWS Migration Hub, Application Discovery Service</td><td>Azure Migrate</td><td>Migration Center</td></tr><tr><td>Server rehosting</td><td>AWS Application Migration Service</td><td>Azure Migrate server migration</td><td>Migrate to Virtual Machines</td></tr><tr><td>Database migration with CDC</td><td>AWS DMS</td><td>Azure Database Migration Service</td><td>Database Migration Service</td></tr><tr><td>Offline data transfer</td><td>AWS Snowball</td><td>Azure Data Box</td><td>Transfer Appliance</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Moving everything at once.</b> Migrate in waves, starting with low-risk systems.</li><li><b>Rehosting without rightsizing.</b> On-premises sizes are usually generous. Measure and shrink.</li><li><b>Forgetting hidden dependencies.</b> A forgotten file share or license server breaks the app after cutover. Use discovery tools.</li><li><b>No rollback plan.</b> Decide in advance when and how you would switch back.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Inventory and assign one of the 7 Rs to every application.</li><li>Migrate in waves with a tested runbook for each.</li><li>Use CDC to keep the cutover window short.</li><li>Retire what nobody uses before moving anything.</li></ol>`
    }
  ],
  recap: [
    "Rehosting moves the existing application largely intact.",
    "Only positive net throughput reduces existing lag.",
    "Divide the first input by the second to estimate hours to catch up.",
    "The 7 Rs: retire, retain, rehost, relocate, repurchase, replatform, refactor."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "migration-math",
      title: "Calculate hours to catch up",
      instructions: `<p>Remaining GB = 160 · Net copy GB/hour = 50. Find hours to catch up (round to two decimals if needed).</p>`,
      unit: "hours to catch up",
      answer: 3.2,
      range: [3.196, 3.204],
      steps: "Divide the first input by the second. 160 ÷ 50 ≈ 3.2 hours to catch up.",
      hint: "Divide the first input by the second."
    },
    {
      kind: "scenario",
      type: "order",
      id: "migration-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Hybrid migration and cutover. Put the earliest action first.</p>`,
      items: [
        "Seed a consistent snapshot",
        "Replay changes after the snapshot",
        "Fence source writes and verify final parity",
        "Switch clients to the verified destination"
      ],
      hint: "Begin with this step — Seed a consistent snapshot.",
      explain: "Switching back after new writes requires reconciliation. Define a single writer, a rollback boundary and a way to compare data before switching clients."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "migration-sort",
      title: "Pick an R",
      instructions: "<p>Sort each plan into its migration strategy.</p>",
      buckets: ["Rehost", "Replatform", "Repurchase", "Retire"],
      items: [
        {
          text: "Copy the VMs as they are to cloud VMs",
          bucket: "Rehost",
          why: "Lift and shift."
        },
        {
          text: "Move the app’s self-managed MySQL to a managed MySQL service",
          bucket: "Replatform",
          why: "Small change to a managed component."
        },
        {
          text: "Replace the self-hosted email server with a SaaS suite",
          bucket: "Repurchase",
          why: "Switch to a product."
        },
        {
          text: "Switch off a reporting tool nobody has opened in two years",
          bucket: "Retire",
          why: "No longer needed."
        }
      ],
      hint: "How much changes?"
    }
  ],
  quiz: [
    {
      q: "Which strategy changes the least application code?",
      options: ["Refactoring into services", "Rehosting", "Rewriting every client"],
      answer: 1,
      explain: "Rehosting moves the existing application largely intact."
    },
    {
      q: "Remaining GB = 270 · Net copy GB/hour = 50. Find hours to catch up (round to two decimals if needed).",
      options: ["5.4", "6.4", "4.4"],
      answer: 0,
      explain: "Divide the first input by the second. 270 ÷ 50 ≈ 5.4 hours to catch up."
    },
    {
      q: "When does replay catch up?",
      options: [
        "Apply rate exceeds change rate",
        "Both rates are equal with a backlog",
        "Change rate is higher"
      ],
      answer: 0,
      explain: "Only positive net throughput reduces existing lag."
    },
    {
      q: "In the lesson checklist, what follows “Replay changes after the snapshot”?",
      options: [
        "Fence source writes and verify final parity",
        "Seed a consistent snapshot",
        "Switch clients to the verified destination"
      ],
      answer: 0,
      explain: "Seed a consistent snapshot → Replay changes after the snapshot → Fence source writes and verify final parity → Switch clients to the verified destination."
    },
    {
      q: "The destination already accepted new orders. Why avoid a blind rollback?",
      options: [
        "The old source may lack those orders",
        "DNS never changes",
        "Snapshots cannot store orders"
      ],
      answer: 0,
      explain: "New writes must be reconciled to avoid loss."
    },
    {
      q: "What is rehosting?",
      options: ["Lift and shift without changes", "Rewriting the app", "Buying SaaS"],
      answer: 0,
      explain: "Rehost moves VMs as they are."
    },
    {
      q: "What does change data capture do in a migration?",
      options: [
        "Replays ongoing changes from the source log to the target",
        "Deletes the source",
        "Compresses backups"
      ],
      answer: 0,
      explain: "It keeps the target in sync until cutover."
    },
    {
      q: "Why ship storage devices instead of using the network?",
      options: [
        "Very large datasets would take too long to transfer",
        "Networks are illegal",
        "It is always cheaper"
      ],
      answer: 0,
      explain: "Physical transfer can beat slow links."
    }
  ],
  project: {
    id: "migration-project",
    title: "Migrate the catalog",
    kind: "decision",
    instructions: `<p>A 300 GB backlog receives 25 GB per hour while replication applies 75. Design a cutover check.</p>`,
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
    model: `<p>Allow six hours at 50 GB per hour net. Fence writes, finish replay and compare counts and checksums before switching. Reconcile destination writes before any later rollback.</p>`,
    hint: "Switching back after new writes requires reconciliation. Define a single writer, a rollback boundary and a way to compare data before switching clients.",
    stretch: ["Set backlog to 200. Compare net progress of 50 and 25. Keep units in GB per hour."]
  }
});
