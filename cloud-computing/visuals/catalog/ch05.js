// 3D labs for chapter 5 · Storage and databases. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "storage",
  title: "Objects, blocks and shared files",
  scene: "stack",
  x: "Data per version (GB)",
  y: "Full versions",
  unit: "GB retained",
  a: 50,
  b: 3,
  maxA: 200,
  maxB: 10,
  path: ["Original", "Versions", "Retention"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Set versions to one and then four. Assume all bytes change, with no compression or deduplication.",
  guide: [
    "Start with a full copy of the collection.",
    "Every additional version keeps another full copy.",
    "Expiring an old copy releases its retained bytes."
  ],
  trial: [
    "Keep four versions",
    50,
    4,
    "An extra full version adds 50 GB even when traffic stays flat."
  ]
}, {
  id: "reads",
  title: "Managed databases and read replicas",
  scene: "network",
  x: "Total reads/s",
  y: "Read replicas",
  unit: "reads/s per replica",
  a: 600,
  b: 3,
  maxA: 1800,
  maxB: 8,
  path: ["Readers", "Router", "Followers"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Double the replicas at fixed traffic. Assume all reads tolerate lag and the primary handles none of them.",
  guide: [
    "Catalog requests tolerate some replica delay.",
    "Divide reads evenly between available replicas.",
    "Additional replicas reduce the average per replica."
  ],
  trial: [
    "Lose one follower",
    600,
    2,
    "Two replicas now carry the same 600 reads per second. Each receives 50% more work."
  ]
});
