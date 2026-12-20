// 3D labs for chapter 11 · Advanced cloud architecture. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "migration",
  title: "Hybrid migration and cutover",
  scene: "stream",
  x: "Remaining GB",
  y: "Net copy GB/hour",
  unit: "hours to catch up",
  a: 200,
  b: 50,
  maxA: 600,
  maxB: 100,
  path: ["Source", "Log", "Destination"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Set backlog to 200. Compare net progress of 50 and 25. Keep units in GB per hour.",
  guide: [
    "The source is still receiving changes.",
    "Subtract change generation from replay capacity.",
    "A smaller positive net rate means a longer migration."
  ],
  trial: [
    "Slow replication",
    200,
    25,
    "Net progress falls from 50 to 25 GB per hour. The cutover window must grow."
  ],
  tags: { s: "Source database", m: "Change log", d: "Cloud database", f: "changes" },
  warn: [
    [(a, b, n) => n > 6, (a, b, n) => `Catching up takes ${Number(n.toFixed(1))} hours, longer than the 6-hour cutover window. Speed up replication.`]
  ]
}, {
  id: "quorum",
  title: "Replication, quorums and partitions",
  scene: "network",
  x: "Voting replicas",
  y: "Unavailable voters",
  unit: "votes above majority",
  a: 5,
  b: 2,
  maxA: 9,
  maxB: 8,
  path: ["Leader", "Voters", "Commit"],
  expr: "a-b-Math.floor(a/2)-1",
  rule: "Subtract unavailable votes and the majority threshold from all votes",
  tryIt: "Start with five voters. Remove two and then three. Compare three voters with four when one voter fails.",
  guide: [
    "The leader proposes a log entry.",
    "Only reachable voters can acknowledge the entry.",
    "Zero margin means exactly enough votes. Negative means no commit."
  ],
  trial: [
    "Partition the cluster",
    5,
    3,
    "Only two voters remain reachable. The commit path stops until a majority returns."
  ],
  tags: { s: "Leader", m: "Voter", d: "Commit", f: "votes" },
  warn: [
    [(a, b, n) => n < 0, (a, b, n) => `Only ${a - b} of ${a} voters are reachable but ${Math.floor(a / 2) + 1} are needed. Writes are blocked.`],
    [(a, b, n) => a % 2 === 0, (a, b, n) => `${a} voters tolerate no more failures than ${a - 1}. Use an odd number of voters.`]
  ]
}, {
  id: "multicloud",
  title: "Multi-cloud and hybrid strategies",
  scene: "globe",
  x: "Shared capabilities",
  y: "Cloud providers",
  unit: "integrations to maintain",
  a: 8,
  b: 2,
  maxA: 15,
  maxB: 4,
  path: ["Capabilities", "Providers", "Integrations"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 8 capabilities on 2 providers. Add a third provider and count the extra integrations.",
  guide: [
    "Each capability, such as logging or identity, is needed everywhere.",
    "Every provider needs its own integration.",
    "Work grows with capabilities times providers."
  ],
  trial: [
    "Add a third cloud",
    8,
    3,
    "A third provider adds 8 more integrations to build, secure and keep running: 24 in total."
  ],
  tags: { s: "AWS", m: "Azure", d: "Google Cloud", f: "integrations" },
  warn: [
    [(a, b, n) => n > 30, (a, b, n) => `${n.toLocaleString('en-US')} integrations to build, secure and run. Use a second cloud only where a capability really needs it.`]
  ]
}, {
  id: "wellarchitected",
  title: "Well-Architected reviews",
  scene: "orbit",
  x: "Risks found",
  y: "Fixes per sprint",
  unit: "sprints",
  a: 24,
  b: 4,
  maxA: 60,
  maxB: 10,
  path: ["Review", "Rank", "Improve"],
  expr: "Math.ceil(a/b)",
  rule: "Divide risks by fixes per sprint and round up",
  tryIt: "Start with 24 risks at 4 fixes per sprint. Find one more risk and see whether the plan grows.",
  guide: [
    "The review gathers risks from every pillar.",
    "Rank them by impact and likelihood.",
    "Fix a few each sprint and review again."
  ],
  trial: [
    "Find one more risk",
    25,
    4,
    "One extra risk needs a seventh sprint because the last partial sprint still counts. Rank so the riskiest land first."
  ],
  tags: { s: "Workload", f: "findings" },
  warn: [
    [(a, b, n) => n > 8, (a, b, n) => `${n.toLocaleString('en-US')} sprints to clear ${a} risks. Rank them and fix the high risks first.`]
  ]
});
