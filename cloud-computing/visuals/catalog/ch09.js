// 3D labs for chapter 9 · Operating a cloud service. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "traces",
  title: "Metrics, logs and distributed traces",
  scene: "stream",
  x: "Requests/s",
  y: "Trace sample (%)",
  unit: "traces/s",
  a: 5000,
  b: 10,
  maxA: 10000,
  maxB: 100,
  path: ["Requests", "Sampler", "Traces"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Sample 10% of 5,000 requests per second. Compare with 1%. The result is an expected rate for independent random sampling.",
  guide: [
    "Each request can generate a trace.",
    "The sampler keeps only a fraction of traces.",
    "The retained traces help diagnose individual requests."
  ],
  trial: [
    "Sample 1%",
    5000,
    1,
    "Keeping one request in a hundred reduces volume but may miss rare latency spikes."
  ],
  tags: { s: "Requests", m: "Sampler", d: "Trace store", f: "traces" },
  warn: [
    [(a, b, n) => b === 0, (a, b, n) => `Sampling 0% keeps no traces, so you are blind during an incident.`],
    [(a, b, n) => n > 1500, (a, b, n) => `${Math.round(n).toLocaleString('en-US')} traces/s is costly to store and search. Lower the sample rate.`]
  ]
}, {
  id: "budget",
  title: "Service objectives and error budgets",
  scene: "orbit",
  x: "Requests in thousands",
  y: "Allowed failures per thousand",
  unit: "allowed failures",
  a: 200,
  b: 1,
  maxA: 500,
  maxB: 10,
  path: ["Requests", "SLO", "Budget"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "At 100 thousand requests compare 1 and 5 allowed failures per thousand. Which setting represents 99.5% success?",
  guide: [
    "Count all eligible requests in the window.",
    "Choose how many failures are allowed per thousand.",
    "Subtract observed failures from this allowance."
  ],
  trial: [
    "Set 99.5% success",
    200,
    5,
    "The larger allowance permits five times as many failures in the same window."
  ],
  tags: { s: "Service", f: "requests" },
  warn: [
    [(a, b, n) => b >= 8, (a, b, n) => `Allowing ${b} failures per thousand is a ${(100 - b / 10).toFixed(1)}% target. Users will notice. Tighten the SLO.`]
  ]
}, {
  id: "alerting",
  title: "Alerting, on-call and incident response",
  scene: "orbit",
  x: "Observed failures per thousand",
  y: "Allowed failures per thousand",
  unit: "× burn rate",
  a: 10,
  b: 1,
  maxA: 50,
  maxB: 10,
  path: ["Symptom", "Burn rate", "Page"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Start with 10 failures per thousand against an allowance of 1. Then relax the SLO to 5 per thousand and see the burn rate fall.",
  guide: [
    "Users feel failures; the alert watches that symptom.",
    "Burn rate compares the pace of failures with the allowance.",
    "A high, sustained burn rate pages a human."
  ],
  trial: [
    "Relax the SLO",
    10,
    5,
    "Against a 99.5% target the same failures burn at only 2×. The SLO you choose decides how urgent an incident is."
  ],
  tags: { s: "Error budget", f: "failures" },
  warn: [
    [(a, b, n) => n >= 6, (a, b, n) => `The budget is burning ${Number(n.toFixed(1))}× too fast: a 30-day budget would be gone in ${(30 / n).toFixed(1)} days. Page the on-call engineer now.`]
  ]
});
