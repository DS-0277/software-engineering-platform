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
  ],
  tags: { s: "Load balancer", m: "Worker pool", f: "requests" },
  warn: [
    [(a, b, n) => n > 20, (a, b, n) => `This needs ${n.toLocaleString('en-US')} workers but the group’s maximum is 20, so requests will queue and fail. Raise the maximum or make workers faster.`]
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
  ],
  tags: { s: "Producer", m: "Queue", d: "Workers", f: "jobs" },
  warn: [
    [(a, b, n) => n > 120, (a, b, n) => `The backlog takes ${Math.round(n).toLocaleString('en-US')} s to clear, past a 2-minute target. Add workers.`]
  ]
}, {
  id: "events",
  title: "Event-driven architecture and pub/sub",
  scene: "stream",
  x: "Events/s",
  y: "Subscribers",
  unit: "deliveries/s",
  a: 200,
  b: 5,
  maxA: 1000,
  maxB: 20,
  path: ["Publisher", "Topic", "Subscribers"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start at 200 events per second with 5 subscribers. Add a sixth subscriber and see deliveries grow without touching the publisher.",
  guide: [
    "The publisher emits each event once.",
    "The topic copies it to every subscription.",
    "Each subscriber processes its own copy."
  ],
  trial: [
    "Add a subscriber",
    200,
    6,
    "A sixth subscriber adds 200 deliveries per second. The publisher did not change at all."
  ],
  tags: { s: "Publisher", m: "Topic", d: "Subscribers", f: "events" },
  warn: [
    [(a, b, n) => n > 5000, (a, b, n) => `${n.toLocaleString('en-US')} deliveries/s passes the topic’s 5,000/s quota. Filter events per subscriber or ask for more quota.`]
  ]
});
