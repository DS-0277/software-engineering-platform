// 3D labs for chapter 8 · Automated delivery. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "infra",
  title: "Infrastructure as code and drift",
  scene: "stack",
  x: "Environments",
  y: "Resources per environment",
  unit: "managed resources",
  a: 3,
  b: 4,
  maxA: 10,
  maxB: 16,
  path: ["Module", "Plan", "Resources"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Change the number of environments using the same module. Count managed objects, assuming no shared objects.",
  guide: [
    "Define a repeatable group of resources.",
    "Review each environment for unintended replacements.",
    "Apply only the approved changes."
  ],
  trial: [
    "Add production",
    4,
    4,
    "A new environment brings four more managed objects into the review."
  ]
}, {
  id: "pipelines",
  title: "CI/CD pipelines",
  scene: "stream",
  x: "Deploys per day",
  y: "Minutes per pipeline",
  unit: "pipeline minutes per day",
  a: 20,
  b: 15,
  maxA: 100,
  maxB: 60,
  path: ["Commit", "Pipeline", "Production"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start at 20 deploys a day and 15-minute pipelines. Cache dependencies to cut runs to 8 minutes.",
  guide: [
    "Each commit enters the pipeline.",
    "Build, test and deploy stages run in order.",
    "The same artifact reaches production."
  ],
  trial: [
    "Add caching",
    20,
    8,
    "Cutting runs to 8 minutes saves 140 pipeline minutes a day and gives developers feedback almost twice as fast."
  ]
}, {
  id: "rollout",
  title: "Kubernetes and canary releases",
  scene: "network",
  x: "Requests/s",
  y: "Canary share (%)",
  unit: "canary requests/s",
  a: 2000,
  b: 5,
  maxA: 5000,
  maxB: 100,
  path: ["Router", "Stable", "Canary"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Try 5%, 25% and 100%. Assume a weighted router with enough traffic for the average split.",
  guide: [
    "Split incoming requests using a weighted router.",
    "The stable version gets the remaining traffic.",
    "Compare the new release against the stable one."
  ],
  trial: [
    "Expand the canary",
    2000,
    25,
    "One in four requests now reaches the candidate. Compare errors by version before promoting."
  ]
});
