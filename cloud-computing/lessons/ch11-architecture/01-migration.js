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
      heading: "Operational checklist",
      html: `<ol><li>Seed a consistent snapshot</li><li>Replay changes after the snapshot</li><li>Fence source writes and verify final parity</li><li>Switch clients to the verified destination</li></ol><p>Switching back after new writes requires reconciliation. Define a single writer, a rollback boundary and a way to compare data before switching clients.</p>`
    }
  ],
  recap: [
    "Rehosting moves the existing application largely intact.",
    "Only positive net throughput reduces existing lag.",
    "Divide the first input by the second to estimate hours to catch up."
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
