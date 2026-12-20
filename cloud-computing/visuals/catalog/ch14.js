// 3D labs for chapter 14 · Cloud interview prep. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "interview-concepts",
  title: "Interview prep · Core cloud questions",
  scene: "fleet",
  x: "VMs",
  y: "Price per VM ($/month)",
  unit: "$ per month",
  a: 10,
  b: 70,
  maxA: 60,
  maxB: 400,
  path: ["Assume", "Calculate", "Sanity-check"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 10 VMs at $70. The interviewer adds “what if traffic triples?” Try 30 VMs.",
  guide: [
    "State your assumptions out loud.",
    "Do the simple math step by step.",
    "Check the answer is the right order of magnitude."
  ],
  trial: [
    "Traffic triples",
    30,
    70,
    "Thirty VMs cost $2,100 a month. Mention that autoscaling and commitments could lower it: interviewers love the follow-up."
  ],
  tags: { s: "Estimate", m: "VM group", f: "costs" },
  warn: [
    [(a, b, n) => n > 15000, (a, b, n) => `$${n.toLocaleString('en-US')} a month. Sanity-check the inputs and mention reserved pricing and autoscaling.`]
  ]
}, {
  id: "interview-design",
  title: "Interview prep · Designing on the whiteboard",
  scene: "globe",
  x: "Daily users (thousands)",
  y: "Requests per user per day",
  unit: "average requests/s",
  a: 500,
  b: 20,
  maxA: 5000,
  maxB: 200,
  path: ["Users", "Edge", "Service"],
  expr: "a*b*1000/86400",
  rule: "Daily requests divided by 86,400 seconds",
  tryIt: "Start with 500 thousand users making 20 requests a day. The interviewer says the app goes viral: try 5 million users.",
  guide: [
    "Users all over the world make requests through the day.",
    "The edge spreads and caches traffic.",
    "The service must handle the average and the peak."
  ],
  trial: [
    "Go viral",
    5000,
    20,
    "Ten times the users means about 1,160 requests per second on average, and peaks several times higher: time to talk about caching and autoscaling."
  ],
  tags: { s: "Users", m: "Edge", d: "Service", f: "requests" },
  warn: [
    [(a, b, n) => n > 1000, (a, b, n) => `About ${Math.round(n).toLocaleString('en-US')} requests/s on average, with peaks several times higher. One server will not do: add caching, autoscaling and more zones.`]
  ]
}, {
  id: "interview-troubleshoot",
  title: "Interview prep · Troubleshooting scenarios",
  scene: "network",
  nodes: "a",
  x: "Dependent calls",
  y: "Timeout each (s)",
  unit: "seconds worst case",
  a: 4,
  b: 5,
  maxA: 9,
  maxB: 30,
  path: ["User", "Dependencies", "Response"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 4 calls at 5 seconds. Cut timeouts to 1 second with a fallback and compare the worst case.",
  guide: [
    "The user waits for the whole chain.",
    "Each dependency can stall until its timeout.",
    "Timeouts add up along sequential calls."
  ],
  trial: [
    "Shorten timeouts",
    4,
    1,
    "With 1-second timeouts and fallbacks the worst case drops from 20 to 4 seconds. Fail fast, degrade gracefully."
  ],
  tags: { s: "User", m: "Dependency", d: "Response", f: "calls" },
  warn: [
    [(a, b, n) => n > 10, (a, b, n) => `Worst case ${n.toLocaleString('en-US')} s: the user gives up. Shorten timeouts and add fallbacks.`]
  ]
});
