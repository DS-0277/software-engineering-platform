// 3D labs for chapter 5 · Storage and databases. The engine is visuals/labs.js; visuals/visuals.js places each lab.
window.cloudLabs = window.cloudLabs || [];
window.cloudLabs.push({
  id: "storage",
  title: "Objects, blocks and shared files",
  scene: "stack",
  x: "Data per version (GB)",
  y: "Full versions",
  unit: "GB retained",
  a: 50,
  b: 3,
  maxA: 200,
  maxB: 10,
  path: ["Original", "Versions", "Retention"],
  expr: "a*b",
  rule: "Multiply the two inputs",
  tryIt: "Set versions to one and then four. Assume all bytes change, with no compression or deduplication.",
  guide: [
    "Start with a full copy of the collection.",
    "Every additional version keeps another full copy.",
    "Expiring an old copy releases its retained bytes."
  ],
  trial: [
    "Keep four versions",
    50,
    4,
    "An extra full version adds 50 GB even when traffic stays flat."
  ],
  tags: { s: "New upload", m: "Versions", d: "Lifecycle rule", f: "writes" },
  warn: [
    [(a, b, n) => b === 1, (a, b, n) => `Only one version is kept: an accidental overwrite or ransomware leaves nothing to restore.`],
    [(a, b, n) => n > 1000, (a, b, n) => `${n.toLocaleString('en-US')} GB retained and growing. Add a lifecycle rule that expires old versions.`]
  ]
}, {
  id: "storageclasses",
  title: "Storage classes and lifecycle rules",
  scene: "stack",
  x: "Data stored (GB)",
  y: "Cents per GB-month",
  unit: "$ per month",
  a: 5000,
  b: 2,
  maxA: 20000,
  maxB: 5,
  path: ["Hot", "Cool", "Archive"],
  expr: "a*b/100",
  rule: "Multiply the inputs and divide by 100",
  tryIt: "Start at 5,000 GB and 2 cents. Move the data to a 1-cent class and compare the bill.",
  guide: [
    "New data lands in the hot class.",
    "Lifecycle rules move older layers to cheaper classes.",
    "Archive is cheapest to keep but slow and costly to read."
  ],
  trial: [
    "Move to a cool class",
    5000,
    1,
    "At 1 cent per GB-month the same data costs $50, not $100, if you rarely read it."
  ],
  tags: { s: "Hot tier", m: "Stored data", d: "Archive tier", f: "lifecycle moves" },
  warn: [
    [(a, b, n) => n > 400, (a, b, n) => `$${n.toFixed(2)} a month for storage. Move rarely read data to a cooler class.`]
  ]
}, {
  id: "reads",
  title: "Managed databases and read replicas",
  scene: "network",
  x: "Total reads/s",
  y: "Read replicas",
  unit: "reads/s per replica",
  a: 600,
  b: 3,
  maxA: 1800,
  maxB: 8,
  path: ["Readers", "Router", "Followers"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Double the replicas at fixed traffic. Assume all reads tolerate lag and the primary handles none of them.",
  guide: [
    "Catalog requests tolerate some replica delay.",
    "Divide reads evenly between available replicas.",
    "Additional replicas reduce the average per replica."
  ],
  trial: [
    "Lose one follower",
    600,
    2,
    "Two replicas now carry the same 600 reads per second. Each receives 50% more work."
  ],
  tags: { s: "App readers", m: "Read replica", d: "Primary", f: "reads" },
  warn: [
    [(a, b, n) => n > 300, (a, b, n) => `Each replica serves ${Math.round(n).toLocaleString('en-US')} reads/s, above its 300 limit. Add a replica.`]
  ]
}, {
  id: "nosql",
  title: "Managed NoSQL databases",
  scene: "network",
  nodes: "b",
  x: "Requests/s",
  y: "Partitions",
  unit: "requests/s per partition",
  a: 3000,
  b: 6,
  maxA: 9000,
  maxB: 9,
  path: ["App", "Hash", "Partitions"],
  expr: "a/b",
  rule: "Divide the first input by the second",
  tryIt: "Start at 3,000 requests per second over 6 partitions. Then imagine a bad key that uses only one partition.",
  guide: [
    "The app sends each item with its partition key.",
    "The key is hashed to choose a partition.",
    "An even spread gives each partition an equal share."
  ],
  trial: [
    "Use a bad key",
    3000,
    1,
    "With a date as the key, one partition takes all 3,000 requests per second and gets throttled while the others idle."
  ],
  tags: { s: "App", m: "Partition", d: "Table storage", f: "requests" },
  warn: [
    [(a, b, n) => n > 1000, (a, b, n) => `Each partition gets ${Math.round(n).toLocaleString('en-US')} requests/s, above the 1,000 it can take, so requests are throttled. Spread keys over more partitions.`]
  ]
}, {
  id: "caching",
  title: "Managed caches",
  scene: "stack",
  x: "Reads/s",
  y: "Cache hit (%)",
  unit: "database reads/s",
  a: 10000,
  b: 95,
  maxA: 40000,
  maxB: 100,
  path: ["App", "Cache", "Database"],
  expr: "a*(100-b)/100",
  rule: "Multiply reads by the miss fraction",
  tryIt: "Start at 10,000 reads per second and a 95% hit rate. Flush the cache to 0% and see the full load hit the database.",
  guide: [
    "The app asks the cache first.",
    "Hits return from memory; misses continue down.",
    "Only misses reach the database."
  ],
  trial: [
    "Flush the cache",
    10000,
    0,
    "With a cold cache all 10,000 reads hit the database, 20 times the warm load. This is why cold-cache tests matter."
  ],
  tags: { s: "App", m: "Cache", d: "Database", f: "reads" },
  warn: [
    [(a, b, n) => n > 2000, (a, b, n) => `${Math.round(n).toLocaleString('en-US')} reads/s reach the database, above the 2,000 it can serve. Warm the cache or raise the hit rate.`]
  ]
});
