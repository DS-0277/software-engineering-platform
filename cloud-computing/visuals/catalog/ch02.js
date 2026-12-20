// 3D labs for chapter 2 · Geography and resilience. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "regions",
  title: "Regions and latency",
  scene: "globe",
  x: "Serial trips",
  y: "Round trip (ms)",
  unit: "ms",
  a: 5,
  b: 80,
  maxA: 10,
  maxB: 200,
  path: ["Client", "Region", "Client"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Compare five trips at 80 ms with two at 80 ms. Exclude server work. Then halve RTT instead.",
  guide: [
    "The client sends its first request.",
    "Each dependent exchange waits for a reply.",
    "The final reply completes the sequence."
  ],
  trial: ["Batch requests", 2, 80, "Two serial trips save 240 ms compared with five on this path."]
}, {
  id: "zones",
  title: "Surviving a zone outage",
  scene: "fleet",
  x: "Zones online",
  y: "Workers per zone",
  unit: "workers",
  a: 3,
  b: 4,
  maxA: 6,
  maxB: 10,
  path: ["Distribute", "Outage", "Survivors"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start at three zones of four, then remove one. Can you still run nine workers? Increase the per-zone setting until you can.",
  guide: [
    "Each island represents one online zone.",
    "Removing a zone takes all of its workers with it.",
    "The meter counts the workers still available."
  ],
  trial: [
    "Lose a zone",
    2,
    4,
    "Four workers disappear together. The remaining eight must handle the peak."
  ]
}, {
  id: "availability",
  title: "Availability math and SLAs",
  scene: "network",
  x: "Components in chain",
  y: "Downtime each (min/month)",
  unit: "minutes down per month",
  a: 4,
  b: 43,
  maxA: 9,
  maxB: 120,
  nodes: "a",
  path: ["User", "Chain", "Checkout"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with four components at 43 minutes each. Then cut the chain to three by making one dependency optional.",
  guide: [
    "A request enters the chain from the user.",
    "Every node in the middle must be working at once.",
    "Checkout succeeds only when the whole chain is up."
  ],
  trial: [
    "Remove a dependency",
    3,
    43,
    "Making one dependency optional removes 43 minutes of monthly downtime from checkout."
  ]
});
