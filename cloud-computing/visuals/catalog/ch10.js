// 3D labs for chapter 10 · Cost and efficiency. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "spend",
  title: "Compute cost and commitments",
  scene: "fleet",
  x: "Worker-hours",
  y: "Cents per hour",
  unit: "compute cost ($)",
  a: 600,
  b: 20,
  maxA: 1000,
  maxB: 50,
  path: ["Fleet", "Meter", "Bill"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Find the flexible bill at 600 hours and 20 cents. Vary utilization before committing.",
  guide: [
    "Collect hours across all active workers.",
    "Apply the same illustrative rate to each hour.",
    "Divide cents by 100 to read dollars."
  ],
  trial: [
    "Drop utilization",
    400,
    20,
    "At this volume the flexible bill falls below the illustrative $120 commitment."
  ]
}, {
  id: "egress",
  title: "Data transfer and unit economics",
  scene: "globe",
  x: "Outbound GB",
  y: "Cents per GB",
  unit: "transfer cost ($)",
  a: 200,
  b: 6,
  maxA: 1000,
  maxB: 30,
  path: ["Origin", "Edge", "Viewers"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Compare halving outbound bytes with halving the rate. Try both together and explain the combined effect.",
  guide: [
    "Count outbound data on one leg.",
    "The edge may still send bytes after a cache hit.",
    "Delivery cost follows billed volume on this leg."
  ],
  trial: [
    "Compress the clips",
    120,
    6,
    "Smaller media saves $4.80 on this delivery leg before encoding costs."
  ]
});
