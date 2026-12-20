// 3D labs for chapter 12 · Cloud security and compliance. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "shared-security",
  title: "Security in the cloud: shared responsibility and misconfiguration",
  scene: "stack",
  x: "Controls needed",
  y: "Provider-owned (%)",
  unit: "team-owned controls",
  a: 40,
  b: 60,
  maxA: 100,
  maxB: 100,
  path: ["Provider", "Line", "Customer"],
  expr: "a*(100-b)/100",
  rule: "Multiply controls by the share you keep",
  tryIt: "Start with 40 controls and 60% provider-owned. Switch to raw VMs at 30% and count how many controls come back to your team.",
  guide: [
    "Lower layers are run by the provider.",
    "The responsibility line depends on the service model.",
    "Everything above the line is your team’s job."
  ],
  trial: [
    "Move to raw VMs",
    40,
    30,
    "On VMs your team owns 28 controls instead of 16, including OS patching and hardening."
  ],
  tags: { s: "Cloud provider", m: "Security controls", d: "Your team", f: "responsibilities" },
  warn: [
    [(a, b, n) => b >= 90, (a, b, n) => `No service takes over everything. You always own identities, data and configuration.`],
    [(a, b, n) => n > 25, (a, b, n) => `Your team now owns ${Math.round(n).toLocaleString('en-US')} controls, including OS patching. Use managed services or automate hardening.`]
  ]
}, {
  id: "network-security",
  title: "Network security: firewalls, WAF, DDoS and zero trust",
  scene: "network",
  nodes: "a",
  x: "Open ports",
  y: "Allowed source ranges",
  unit: "port-source openings",
  a: 5,
  b: 4,
  maxA: 9,
  maxB: 20,
  path: ["Internet", "Rules", "Workloads"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 5 ports open to 4 source ranges. Close 3 unused ports and narrow sources to 1.",
  guide: [
    "Traffic arrives from many sources.",
    "Each open port is a door in the rules.",
    "Every door times every allowed source is surface to defend."
  ],
  trial: [
    "Close and narrow",
    2,
    1,
    "Two ports from one source range leaves 2 openings instead of 20: a 90% smaller attack surface."
  ],
  tags: { s: "Internet", m: "Firewall rule", d: "Workloads", f: "connections" },
  warn: [
    [(a, b, n) => n > 8, (a, b, n) => `${n.toLocaleString('en-US')} port-and-source openings widen the attack surface. Close unused ports and narrow the sources.`]
  ]
}, {
  id: "compliance",
  title: "Compliance, privacy and data residency",
  scene: "stack",
  x: "Audit logs per day (GB)",
  y: "Retention (days)",
  unit: "GB retained",
  a: 20,
  b: 365,
  maxA: 100,
  maxB: 2555,
  path: ["Collect", "Retain", "Prove"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start at 20 GB a day for 365 days. Some rules require 7 years; set 2,555 days and see the archive grow.",
  guide: [
    "Every account sends its audit logs to one place.",
    "Logs are locked for the retention period.",
    "Auditors can trace any action back in time."
  ],
  trial: [
    "Keep 7 years",
    20,
    2555,
    "Seven years means about 51,000 GB. Move older logs to archive storage to keep the cost low."
  ],
  tags: { s: "Audit logs", m: "Log archive", d: "Auditor", f: "log data" },
  warn: [
    [(a, b, n) => b < 365, (a, b, n) => `Keeping logs for ${b} day${b === 1 ? '' : 's'} fails audits that need 12 months, such as PCI DSS.`]
  ]
}, {
  id: "detection",
  title: "Threat detection and incident response",
  scene: "orbit",
  x: "Alerts per day",
  y: "False positives (%)",
  unit: "real alerts per day",
  a: 200,
  b: 90,
  maxA: 1000,
  maxB: 100,
  path: ["Logs", "Detection", "Response"],
  expr: "a*(100-b)/100",
  rule: "Multiply alerts by the true share",
  tryIt: "Start with 200 alerts and 90% false positives. Tune rules down to 50 alerts a day with 60% false positives and compare.",
  guide: [
    "Audit, flow and DNS logs stream in.",
    "Detection turns patterns into alerts.",
    "People and playbooks respond to the real ones."
  ],
  trial: [
    "Tune the rules",
    50,
    60,
    "Now 20 of 50 alerts are real: the same real alerts, with 150 fewer distractions for analysts."
  ],
  tags: { s: "Security logs", f: "alerts" },
  warn: [
    [(a, b, n) => a * b / 100 > 100, (a, b, n) => `${Math.round(a * b / 100).toLocaleString('en-US')} false alarms a day. Analysts will start ignoring alerts. Tune the rules.`]
  ]
});
