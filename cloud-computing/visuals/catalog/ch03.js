// 3D labs for chapter 3 · Compute choices. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "instances",
  title: "Choosing virtual machines",
  scene: "fleet",
  x: "On-demand cost ($/day)",
  y: "Spot discount (%)",
  unit: "$ saved per day",
  a: 200,
  b: 70,
  maxA: 600,
  maxB: 90,
  path: ["Request", "Spot pool", "Savings"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Start at $200 a day and a 70% discount. Drop the discount to 40% for a scarce GPU type and compare the savings.",
  guide: [
    "The fleet asks the provider for spare capacity.",
    "Spare capacity is cheaper but can be reclaimed.",
    "Savings grow with both the bill and the discount."
  ],
  trial: [
    "Scarce GPUs",
    200,
    40,
    "A smaller 40% discount saves $80 a day, not $140. Scarce types are discounted less and interrupted more."
  ],
  tags: { s: "Spare capacity pool", m: "Spot pool", f: "batch jobs" },
  warn: [
    [(a, b, n) => b >= 85, (a, b, n) => `With a ${b}% discount you are on spare capacity that can be reclaimed with 2 minutes’ notice. Keep only interruptible, checkpointed work here.`]
  ]
}, {
  id: "packing",
  title: "VMs, images and containers",
  scene: "stack",
  x: "Host RAM (GiB)",
  y: "GiB per replica",
  unit: "replicas",
  a: 14,
  b: 3,
  maxA: 48,
  maxB: 12,
  path: ["Host", "Scheduler", "Replicas"],
  expr: "Math.floor(a/b)",
  rule: "Divide capacity by the request and round down",
  tryIt: "Set memory to 14 and requests to 3. Raise memory until one more replica fits.",
  guide: [
    "The host offers allocatable memory.",
    "Each replica must fit its whole request.",
    "Leftover memory may be too small for another copy."
  ],
  trial: ["Add 1 GiB", 15, 3, "The spare 2 GiB can now support a fifth replica with 1 GiB more."],
  tags: { s: "Scheduler", m: "Replicas", d: "Host", f: "placements" },
  warn: [
    [(a, b, n) => n === 0, (a, b, n) => `Each replica asks for ${b} GiB but the host has only ${a}. The scheduler cannot place any.`],
    [(a, b, n) => (a - n * b) / a > 0.25, (a, b, n) => `${a - n * b} GiB of ${a} is stranded: too small for another ${b} GiB replica. Resize requests or hosts.`]
  ]
}, {
  id: "containers",
  title: "Running containers: managed services and Kubernetes basics",
  scene: "fleet",
  x: "Nodes",
  y: "Pods per node",
  unit: "Pods",
  a: 5,
  b: 8,
  maxA: 12,
  maxB: 30,
  path: ["Control plane", "Nodes", "Pods"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 5 nodes of 8 Pods. Lose one node and see how many Pods still fit.",
  guide: [
    "The control plane decides where each Pod should run.",
    "Each node offers room for Pods by their requests.",
    "The lit capsules are Pods running on the nodes."
  ],
  trial: [
    "Lose a node",
    4,
    8,
    "One node fewer leaves room for 32 Pods. If 40 were running, 8 cannot be rescheduled. Keep spare capacity."
  ],
  tags: { s: "Control plane", m: "Node", f: "Pod schedules" },
  warn: [
    [(a, b, n) => a === 1, (a, b, n) => `One node only: if it fails, every Pod stops. Run at least two nodes.`],
    [(a, b, n) => b >= 25, (a, b, n) => `${b} Pods per node: losing one node displaces ${b} Pods at once. Keep spare room on the other nodes.`]
  ]
}, {
  id: "functions",
  title: "Serverless functions and concurrency",
  scene: "orbit",
  x: "Events per second",
  y: "Duration (tenths of a second)",
  unit: "average in flight",
  a: 40,
  b: 3,
  maxA: 200,
  maxB: 10,
  path: ["Events", "Functions", "Results"],
  expr: "a*b/10",
  rule: "Multiply the inputs and divide by 10",
  tryIt: "Keep throughput fixed. Compare 2 and 8 tenths of a second. Watch demand for execution slots grow.",
  guide: [
    "Events arrive at a steady average rate.",
    "Longer runs occupy more execution slots.",
    "The readout is average concurrency, not a peak limit."
  ],
  trial: [
    "Slow the handler",
    40,
    8,
    "The arrival rate is unchanged, but slower code holds 32 execution slots on average."
  ],
  tags: { s: "Event source", f: "events" },
  warn: [
    [(a, b, n) => n > 100, (a, b, n) => `${n.toLocaleString('en-US')} functions in flight passes the 100 concurrency limit, so new events get throttled. Speed up the handler or raise the limit.`]
  ]
});
