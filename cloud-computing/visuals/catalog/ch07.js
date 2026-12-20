// 3D labs for chapter 7 · Elastic workloads. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "scaling",
  title: "Autoscaling and headroom",
  scene: "fleet",
  x: "Requests/s",
  y: "Safe requests/s per worker",
  unit: "workers required",
  a: 241,
  b: 60,
  maxA: 900,
  maxB: 150,
  path: ["Traffic", "Balancer", "Workers"],
  expr: "Math.ceil(a/b)",
  rule: "Divide demand by safe capacity and round up",
  tryIt: "Find the exact demand at which a fifth worker becomes necessary. Compare with the fourth worker’s full capacity.",
  guide: [
    "Start from measured peak traffic.",
    "Send work only to ready replicas.",
    "Round up to cover the last fraction of demand."
  ],
  trial: [
    "Remove one request/s",
    240,
    60,
    "Four workers now fit the exact load. A single extra request per second needed a fifth."
  ]
}, {
  id: "queue",
  title: "Queues, retries and duplicate events",
  scene: "stream",
  x: "Waiting jobs",
  y: "Net drain per second",
  unit: "seconds to empty",
  a: 600,
  b: 20,
  maxA: 2000,
  maxB: 100,
  path: ["Producer", "Queue", "Workers"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Halve net drain while holding the backlog fixed. This model assumes positive, constant net drain.",
  guide: [
    "Jobs wait for available consumers.",
    "The backlog shrinks only at the net drain rate.",
    "Worker capacity must exceed new arrivals."
  ],
  trial: [
    "Halve drain speed",
    600,
    10,
    "With the same starting backlog, halving net capacity doubles the wait."
  ]
});
