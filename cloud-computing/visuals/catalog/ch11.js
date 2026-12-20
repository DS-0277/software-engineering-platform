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
  ]
});
