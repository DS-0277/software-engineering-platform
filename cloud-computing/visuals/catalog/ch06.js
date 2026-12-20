// 3D labs for chapter 6 · Identity and data protection. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "identity",
  title: "Roles and temporary access",
  scene: "orbit",
  x: "Workloads",
  y: "Allowed resources each",
  unit: "access pairs",
  a: 10,
  b: 3,
  maxA: 20,
  maxB: 10,
  path: ["Identity", "Role", "Resources"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Reduce allowed stores while keeping workers fixed. Count distinct identities with equal grants. This measures scope for one action, not overall risk.",
  guide: [
    "A workload presents its identity.",
    "The role grants one action over a set of resources.",
    "Each permitted identity and resource forms one pair."
  ],
  trial: [
    "Limit the scope",
    10,
    1,
    "Granting one resource per workload removes 20 workload-resource pairs."
  ],
  tags: { s: "Workload identity", f: "access checks" },
  warn: [
    [(a, b, n) => b >= 6, (a, b, n) => `Each workload can reach ${b} resources, close to admin access. Grant only what each one needs.`]
  ]
}, {
  id: "secrets",
  title: "Secrets, keys and rotation",
  scene: "orbit",
  x: "Secrets",
  y: "Rotations per year",
  unit: "rotations per year",
  a: 20,
  b: 4,
  maxA: 100,
  maxB: 12,
  path: ["Vault", "Rotation", "Apps"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 20 secrets rotated 4 times a year. Rotate monthly instead and count the work.",
  guide: [
    "The vault at the center holds every secret.",
    "Rotation creates new versions on a schedule.",
    "Apps pick up the current version through their role."
  ],
  trial: [
    "Rotate monthly",
    20,
    12,
    "Monthly rotation means 240 rotations a year. Only automation makes that practical."
  ],
  tags: { s: "Secrets vault", f: "rotations" },
  warn: [
    [(a, b, n) => b === 1, (a, b, n) => `Rotated once a year: a leaked secret stays valid for months. Rotate at least every quarter.`]
  ]
}, {
  id: "recovery",
  title: "Encryption, backups and recovery",
  scene: "stack",
  x: "Snapshot interval (min)",
  y: "Intervals since last good copy",
  unit: "minutes of exposure",
  a: 15,
  b: 2,
  maxA: 60,
  maxB: 6,
  path: ["Backup", "Gap", "Restore"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Try one interval and then two. Compare each with a 20-minute RPO assuming no change log.",
  guide: [
    "Take a usable snapshot.",
    "Missing a scheduled copy increases the exposed window.",
    "The restore point determines which changes survive."
  ],
  trial: [
    "Repair the schedule",
    15,
    1,
    "One interval of exposure fits a 20-minute recovery point objective. Two would exceed it."
  ],
  tags: { s: "Live database", m: "Snapshots", d: "Restore point", f: "backups" },
  warn: [
    [(a, b, n) => n > 20, (a, b, n) => `Up to ${n.toLocaleString('en-US')} minutes of data could be lost, past the 20-minute recovery point objective. Snapshot more often or ship logs.`]
  ]
});
