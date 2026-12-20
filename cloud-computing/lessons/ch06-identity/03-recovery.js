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
      heading: "Under the hood",
      html: `<p>Cloud encryption at rest is usually <b>envelope encryption</b>: data is encrypted with a data key, and the data key is encrypted with a <b>key-encryption key</b> held in a key management service (KMS). You can use provider-managed keys or <b>customer-managed keys</b> (CMK) that you control, rotate and can disable, which also cuts off access to the data.</p><p>Disaster recovery strategies trade cost for speed: <b>backup and restore</b> (cheapest, RTO in hours), <b>pilot light</b> (core data replicated, servers off), <b>warm standby</b> (scaled-down copy running) and <b>multi-site active-active</b> (full copies serving traffic, near-zero RTO, highest cost).</p><p>Ransomware and mistakes target backups too. <b>Immutable</b> backups (vault lock, object lock) and copies in a separate account with separate credentials mean an attacker who controls production cannot delete them.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Select a known recovery point</li><li>Restore into isolation</li><li>Validate records and application behavior</li><li>Authorize traffic cutover</li></ol><p>A successful backup job cannot prove a restore works. Time the restore, verify application records and exercise key access.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Keys, backups and DR services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Key management</td><td>AWS KMS, CloudHSM</td><td>Azure Key Vault, Managed HSM</td><td>Cloud KMS, Cloud HSM</td></tr><tr><td>Central backup</td><td>AWS Backup (vault lock)</td><td>Azure Backup (immutable vaults)</td><td>Backup and DR Service (backup vaults)</td></tr><tr><td>Disaster recovery replication</td><td>AWS Elastic Disaster Recovery</td><td>Azure Site Recovery</td><td>Backup and DR Service</td></tr><tr><td>Point-in-time database restore</td><td>RDS point-in-time recovery</td><td>Azure SQL point-in-time restore</td><td>Cloud SQL point-in-time recovery</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Backups in the same account as production.</b> Compromised admin credentials can delete both. Copy to an isolated account.</li><li><b>Never testing restores.</b> You discover missing keys, permissions or steps during the outage.</li><li><b>Deleting a customer-managed key casually.</b> Data encrypted with it becomes unreadable forever. Schedule deletion with a waiting period.</li><li><b>Choosing active-active for everything.</b> It is the most expensive. Match the strategy to each system’s RTO and RPO.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Follow the 3-2-1 idea: three copies, two kinds of storage, one isolated off-site.</li><li>Make backups immutable for a retention period.</li><li>Set RTO and RPO per system and pick the cheapest DR strategy that meets them.</li><li>Run timed restore drills at least quarterly.</li></ol>`
    }
  ],
  recap: [
    "Recovery time covers service restoration.",
    "Recovery needs the ability to decrypt the copy.",
    "Multiply the two inputs to estimate minutes of exposure.",
    "Pick backup-restore, pilot light, warm standby or active-active by each system’s RTO and RPO."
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
    },
    {
      kind: "scenario",
      type: "sort",
      id: "recovery-sort",
      title: "Pick a DR strategy",
      instructions: "<p>Sort each system to the cheapest strategy that fits.</p>",
      buckets: ["Backup and restore", "Warm standby", "Active-active"],
      items: [
        {
          text: "Internal wiki; a day of downtime is acceptable",
          bucket: "Backup and restore",
          why: "Long RTO allowed, so cheapest wins."
        },
        {
          text: "Online store; must recover within 15 minutes",
          bucket: "Warm standby",
          why: "A running scaled-down copy can take over quickly."
        },
        {
          text: "Global payments; seconds of downtime is costly",
          bucket: "Active-active",
          why: "Near-zero RTO needs full copies serving traffic."
        },
        {
          text: "Archive of old reports",
          bucket: "Backup and restore",
          why: "Rarely used; restore when needed."
        }
      ],
      hint: "How fast must it be back?"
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
    },
    {
      q: "What is envelope encryption?",
      options: [
        "Data keys encrypted by a key-encryption key in KMS",
        "Encrypting emails",
        "A paper backup"
      ],
      answer: 0,
      explain: "KMS protects the keys that protect data."
    },
    {
      q: "Which DR strategy is cheapest?",
      options: ["Active-active", "Warm standby", "Backup and restore"],
      answer: 2,
      explain: "It runs nothing extra until needed."
    },
    {
      q: "Why keep backups in a separate account?",
      options: [
        "So compromised production credentials cannot delete them",
        "It is faster",
        "It is required by DNS"
      ],
      answer: 0,
      explain: "Isolation protects against attackers and mistakes."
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
