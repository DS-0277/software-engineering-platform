// Cloud Computing · Chapter 6 · Encryption, backups and recovery
window.LESSONS.push({
  id: "recovery",
  title: "Encryption, backups and recovery",
  summary: "Rehearse restoration with measurable data-loss and downtime targets.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Encryption in transit protects a connection. Encryption at rest protects stored bytes. An authorized deletion can still remove encrypted data. Keep recoverable copies with appropriate isolation and make sure the recovery identity can use their encryption keys.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The recovery point objective (RPO) is tolerable data loss measured in time. The recovery time objective (RTO) is tolerable downtime. With snapshots every 15 minutes and one missed snapshot, exposure can approach 30 minutes just before the next run. Restore duration is a separate measurement.</p><p><strong>Minutes of exposure</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Select a known recovery point</li><li>Restore into isolation</li><li>Validate records and application behavior</li><li>Authorize traffic cutover</li></ol><p>A successful backup job cannot prove a restore works. Time the restore, verify application records and exercise key access.</p>`
    }
  ],
  recap: [
    "Recovery time covers service restoration.",
    "Recovery needs the ability to decrypt the copy.",
    "Multiply the two inputs to estimate minutes of exposure."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "recovery-math",
      title: "Calculate minutes of exposure",
      instructions: `<p>Snapshot interval (min) = 12 · Intervals since last good copy = 2. Find minutes of exposure (round to two decimals if needed).</p>`,
      unit: "minutes of exposure",
      answer: 24,
      range: [23.996, 24.004],
      steps: "Multiply the two inputs. 12 × 2 ≈ 24 minutes of exposure.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "recovery-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Encryption, backups and recovery. Put the earliest action first.</p>`,
      items: [
        "Select a known recovery point",
        "Restore into isolation",
        "Validate records and application behavior",
        "Authorize traffic cutover"
      ],
      hint: "Begin with this step — Select a known recovery point.",
      explain: "A successful backup job cannot prove a restore works. Time the restore, verify application records and exercise key access."
    }
  ],
  quiz: [
    {
      q: "Which target limits time offline?",
      options: ["RTO", "RPO", "TTL"],
      answer: 0,
      explain: "Recovery time covers service restoration."
    },
    {
      q: "Snapshot interval (min) = 20 · Intervals since last good copy = 2. Find minutes of exposure (round to two decimals if needed).",
      options: ["50", "30", "40"],
      answer: 2,
      explain: "Multiply the two inputs. 20 × 2 ≈ 40 minutes of exposure."
    },
    {
      q: "Why could an intact encrypted copy be unusable?",
      options: ["A short DNS name", "A spare VM", "Loss of access to its key"],
      answer: 2,
      explain: "Recovery needs the ability to decrypt the copy."
    },
    {
      q: "In the lesson checklist, what follows “Restore into isolation”?",
      options: [
        "Select a known recovery point",
        "Validate records and application behavior",
        "Authorize traffic cutover"
      ],
      answer: 1,
      explain: "Select a known recovery point → Restore into isolation → Validate records and application behavior → Authorize traffic cutover."
    },
    {
      q: "Restoration finishes on time but loses too much recent work. Which target failed?",
      options: ["RPO", "RTO only", "Response latency"],
      answer: 0,
      explain: "The restored state is older than the permitted recovery point."
    }
  ],
  project: {
    id: "recovery-project",
    title: "Restore the student portal",
    kind: "decision",
    instructions: `<p>RPO is 20 minutes and RTO is 60. Snapshots run every 15 minutes and a full drill takes 45. Evaluate a missed snapshot.</p>`,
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
    model: `<p>Normal worst exposure is about 15 minutes and recovery fits 60. One missed copy raises exposure to 30 minutes. Alert on copy age and add a log-based recovery path.</p>`,
    hint: "A successful backup job cannot prove a restore works. Time the restore, verify application records and exercise key access.",
    stretch: [
      "Try one interval and then two. Compare each with a 20-minute RPO assuming no change log."
    ]
  }
});
