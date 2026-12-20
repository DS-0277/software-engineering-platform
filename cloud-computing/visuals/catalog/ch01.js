// 3D labs for chapter 1 · Cloud foundations. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "meter",
  title: "Cloud computing on demand",
  scene: "fleet",
  x: "Machines",
  y: "Hours running",
  unit: "machine-hours",
  a: 4,
  b: 2,
  maxA: 12,
  maxB: 24,
  path: ["Provision", "Render", "Release"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Compare 2 × 6 with 6 × 2. Why is the meter unchanged even though the deadline might move?",
  guide: [
    "Allocate one worker for each running machine.",
    "Each active machine adds one unit per hour.",
    "Release idle machines to stop the compute meter."
  ],
  trial: [
    "Double the fleet",
    8,
    2,
    "Twice as many machines run for the same duration. The compute meter doubles."
  ],
  tags: { s: "Cloud provider", m: "Machine pool", f: "render jobs" },
  warn: [
    [(a, b, n) => b >= 20, (a, b, n) => `${a} machines left running ${b} hours bill ${n.toLocaleString('en-US')} machine-hours. Release machines when the render finishes, or the meter keeps running.`]
  ]
}, {
  id: "history",
  title: "From server rooms to the cloud",
  scene: "stack",
  x: "Owned servers",
  y: "Idle capacity (%)",
  unit: "idle servers",
  a: 40,
  b: 75,
  maxA: 120,
  maxB: 100,
  path: ["Own", "Pool", "Rent"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Start at 40 servers that are 75% idle. Lower idle capacity to 20% and see how much less waste a busy, pooled fleet carries.",
  guide: [
    "Each plate is part of a company’s own server rack.",
    "A provider pools many customers so plates stay busy.",
    "Renting means paying only for the plates you light up."
  ],
  trial: [
    "Pool the fleet",
    40,
    20,
    "At 20% idle only 8 servers’ worth sits unused, compared with 30 before. Pooling demand is why providers can run busier."
  ],
  tags: { s: "Your server room", m: "Owned servers", d: "Shared cloud pool", f: "workloads" },
  warn: [
    [(a, b, n) => b >= 60, (a, b, n) => `${Math.round(n).toLocaleString('en-US')} of ${a} owned servers sit idle (${b}%), but you paid for all of them. Pool demand so the fleet runs busier.`]
  ]
}, {
  id: "layers",
  title: "Service models and responsibility",
  scene: "orbit",
  x: "Apps",
  y: "Tasks per app",
  unit: "team tasks",
  a: 6,
  b: 3,
  maxA: 12,
  maxB: 6,
  path: ["Team", "Runtime", "Provider"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Model six apps with three duties each, then transfer one duty per app. Count tasks, assuming equal effort.",
  guide: [
    "Count the applications your team supports.",
    "Assign recurring duties to the platform or your team.",
    "Only duties retained by the team count here."
  ],
  trial: [
    "Move OS patching",
    6,
    2,
    "Moving one responsibility per app removes six recurring tasks from the team."
  ],
  tags: { s: "Your app", f: "operations tasks" },
  warn: [
    [(a, b, n) => b >= 5, (a, b, n) => `Your team still does ${b} jobs for every app, ${n.toLocaleString('en-US')} tasks in all. Hand runtime and OS work to a managed service.`]
  ]
}, {
  id: "providers",
  title: "A tour of AWS, Azure and Google Cloud",
  scene: "orbit",
  x: "Teams",
  y: "Environments per team",
  unit: "accounts or projects",
  a: 6,
  b: 3,
  maxA: 20,
  maxB: 5,
  path: ["Organization", "Accounts", "Resources"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Start with 6 teams and 3 environments. Add a fourth environment for load testing and count the new containers.",
  guide: [
    "The organization sits at the center and sets shared rules.",
    "Each orbit holds the accounts or projects for one kind of environment.",
    "Resources live inside exactly one account or project."
  ],
  trial: [
    "Add load testing",
    6,
    4,
    "A fourth environment adds six more containers, one per team. Automate account creation before it becomes a chore."
  ],
  tags: { s: "Organization", f: "policies" },
  warn: [
    [(a, b, n) => b === 1, (a, b, n) => `One environment per team means testing happens next to production. Give each team at least separate dev and prod.`],
    [(a, b, n) => n > 60, (a, b, n) => `${n.toLocaleString('en-US')} accounts created by hand is slow and error-prone. Automate account creation with a landing zone.`]
  ]
});
