// 3D labs for chapter 13 · Capstone projects. The engine is visuals/labs.js; visuals/visuals.js places each lab.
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
  ],
  tags: { s: "Viewers", m: "CDN edge", d: "Origin workers", f: "requests" },
  warn: [
    [(a, b, n) => n > 12, (a, b, n) => `The origin now needs ${n.toLocaleString('en-US')} workers. A cold cache like this can overwhelm it. Warm the cache or scale up first.`]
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
  ],
  tags: { s: "Old region", m: "Replay worker", d: "Standby region", f: "orders" },
  warn: [
    [(a, b, n) => n > 60, (a, b, n) => `Replay alone takes ${Math.round(n).toLocaleString('en-US')} s of the 90-second recovery window. Speed up replay.`]
  ]
}, {
  id: "modernize",
  title: "Capstone · Move a school system to the cloud",
  scene: "fleet",
  x: "VMs on premises",
  y: "Retired or replaced (%)",
  unit: "VMs to migrate",
  a: 60,
  b: 25,
  maxA: 200,
  maxB: 100,
  path: ["Inventory", "Choose Rs", "Migrate"],
  expr: "a*(100-b)/100",
  rule: "Multiply VMs by the share that remains",
  tryIt: "Start with 60 VMs and 25% retired or replaced. Find 15% more to retire and see how the migration shrinks.",
  guide: [
    "Every system in the server room is listed.",
    "Each gets a strategy; some never move.",
    "Only the remaining VMs are migrated in waves."
  ],
  trial: [
    "Retire more",
    60,
    40,
    "Retiring or replacing 40% leaves 36 VMs to move instead of 45: less work, less risk and a smaller bill."
  ],
  tags: { s: "Migration plan", m: "Wave", f: "VMs" },
  warn: [
    [(a, b, n) => n > 100, (a, b, n) => `${Math.round(n).toLocaleString('en-US')} VMs to move is too many for a safe plan. Retire or replace more first.`]
  ]
});
