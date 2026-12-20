// 3D labs for chapter 12 · Capstone projects. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "launch",
  title: "Capstone · Launch a photo platform",
  scene: "globe",
  x: "Viewer reads/s",
  y: "Edge hits (%)",
  unit: "origin workers",
  a: 2000,
  b: 90,
  maxA: 5000,
  maxB: 100,
  path: ["Viewers", "CDN", "Workers"],
  expr: "Math.ceil(a*(100-b)/100/50)",
  rule: "Divide misses per second by 50 and round up",
  tryIt: "Drop hits to 60% at the same demand. Size the new origin pool, then decide how many to deploy across three zones to tolerate one outage.",
  guide: [
    "Start with all gallery reads.",
    "Hits stop here, misses continue to the worker fleet.",
    "One worker handles 50 misses per second. Zone redundancy is extra."
  ],
  trial: [
    "Flush the cache",
    2000,
    0,
    "All requests reach the origin. The service needs ten times the warm worker count."
  ]
}, {
  id: "failover",
  title: "Capstone · Recover a regional service",
  scene: "network",
  x: "Unapplied orders",
  y: "Replay orders/s",
  unit: "seconds of replay",
  a: 1200,
  b: 60,
  maxA: 3600,
  maxB: 120,
  path: ["Old region", "Log", "Standby"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Set 1,200 orders and a rate of 60. Halve replay throughput. How much of a 90-second recovery window remains for all other operations?",
  guide: [
    "Stop the old writer before promotion.",
    "Only records already copied to the standby can be replayed.",
    "Add validation and cutover to replay time for the full recovery estimate."
  ],
  trial: [
    "Slow the standby",
    1200,
    30,
    "Replay consumes 40 seconds of a 90-second window, leaving 50 for everything else."
  ]
});
