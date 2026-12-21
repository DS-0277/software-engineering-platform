// Data Engineering · Chapter 16 · Provisioning and capacity planning
window.LESSONS.push({
  id: "provision",
  title: "Provisioning and capacity planning",
  summary: "Choose and size database infrastructure: managed vs self-hosted, CPU, memory, storage IOPS and throughput, high-availability options, environments, infrastructure as code, and planning for growth and cost.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A shop's database runs fine for months on a small instance. On Black Friday, CPU hits 100%, the disk throttles at its IOPS limit, and when the provider's zone has a hiccup the site is down for an hour. The fix that follows is a panic upgrade to the largest instance available, which costs four times what was needed. Capacity planning is deciding, before the peak, what the database needs and what it should cost.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Size each resource from measured demand at peak, plus headroom (often 30–50%):</p><ul><li><b>CPU</b>: busy cores at peak (from monitoring), not average.</li><li><b>Memory</b>: the working set (hot data and indexes) plus per-connection and per-query memory (chapter 13).</li><li><b>Storage</b>: capacity with growth, <b>IOPS</b> (operations per second) and <b>throughput</b> (MB/s). Cloud volumes have limits per volume and per instance.</li><li><b>Network</b>: replication and backup traffic count too.</li><li><b>Availability</b>: a standby in another zone (Multi-AZ, zone-redundant HA) for zone failures; cross-region replicas for region failures (chapter 18).</li></ul><p>Managed services (RDS, Aurora, Cloud SQL, AlloyDB, Azure Database) handle patching, backups and failover; self-hosting gives control and sometimes lower cost at large scale, with more operational work.</p><p>In the diorama, meet four peak requirements at the lowest cost.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Provision with <b>infrastructure as code</b> (Terraform, Pulumi, CloudFormation): instance class, storage, parameter groups, network, backups and alarms reviewed and versioned. Separate environments (dev, staging, production) with production-like data volume in staging for performance tests.</p><p>Plan growth: track data size, peak QPS and IOPS monthly; project forward; set triggers ("scale up at 60% peak CPU for two weeks"). Scale <b>vertically</b> (bigger instance; often a short failover) before <b>horizontally</b> (read replicas, then sharding; chapter 19). Serverless options (Aurora Serverless v2, Neon, Azure SQL serverless) scale capacity automatically for spiky workloads, with cold starts and per-unit pricing.</p><p>Cost levers: right-sizing, reserved instances or committed-use discounts, storage tiers, deleting idle dev databases, and Graviton/ARM instances.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>4 vCPU, 3,000 IOPS, single zone: 0 of 4 requirements, $350.</li><li>16 vCPU, 64 GB, 12,000 provisioned IOPS, Multi-AZ: all 4, $2,700 a month.</li><li>64 vCPU, io2, Multi-AZ: all 4, $11,000 a month: four times the need.</li><li>16 vCPU with baseline 3,000 IOPS: storage throttles despite the big instance.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find hosts above 70% disk usage.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>AWS RDS/Aurora (instance classes, gp3/io2 storage, Multi-AZ, Performance Insights), Google Cloud SQL/AlloyDB, Azure Database for PostgreSQL Flexible Server, Neon and Supabase. Terraform providers for each. Monitoring: CloudWatch, Cloud Monitoring, Datadog, pg_stat_statements. Load testing: pgbench, sysbench, k6 against staging.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Sizing from averages</b>, not peaks.</li><li><b>Forgetting IOPS limits</b> of storage.</li><li><b>Single-zone production databases.</b></li><li><b>Hand-clicked infrastructure</b> nobody can reproduce.</li><li><b>Over-provisioning</b> out of fear, then never revisiting.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Measure peak demand per resource.</li><li>Add headroom and growth triggers.</li><li>Use Multi-AZ for production.</li><li>Manage databases with infrastructure as code.</li><li>Review size and cost quarterly.</li></ol>`
    }
  ],
  recap: [
    "Size CPU, memory, IOPS and throughput from peak demand.",
    "Storage IOPS limits can throttle a big instance.",
    "Multi-AZ survives zone failures.",
    "Infrastructure as code makes databases reproducible.",
    "Right-size and review cost regularly."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "provision-growth",
      title: "When will the disk fill?",
      instructions: "<p>A database uses 1.2 TB of a 2 TB volume and grows 60 GB a month. You want to expand when it reaches 80% full. In how many months?</p>",
      unit: "months",
      answer: 6.7,
      range: [6.5, 6.8],
      steps: "80% of 2 TB = 1,600 GB. (1,600 − 1,200) ÷ 60 ≈ 6.7 months.",
      hint: "Gap to threshold ÷ growth."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "provision-bottleneck",
      title: "Which resource is short?",
      instructions: "<p>Match each symptom to the resource to scale.</p>",
      buckets: ["CPU", "Memory", "Storage IOPS"],
      items: [
        { text: "Run queue long, CPU 98% at peak", bucket: "CPU", why: "Compute-bound." },
        { text: "Buffer hit ratio 85%, many disk reads", bucket: "Memory", why: "Working set does not fit." },
        { text: "Disk queue depth high, IOPS flat at the volume limit", bucket: "Storage IOPS", why: "Throttled." },
        { text: "Sorts spilling with plenty of CPU idle", bucket: "Memory", why: "Per-query memory." }
      ],
      hint: "Where does the time go?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "provision-iac",
      title: "Why infrastructure as code?",
      instructions: "<p>A production database was configured by hand over two years. What is the main risk?</p>",
      options: [
        { text: "It runs slower", why: "Speed is unrelated." },
        { text: "Nobody can reproduce or review its exact configuration after a disaster or for a new environment", why: "Correct." },
        { text: "Managed services forbid it", why: "They allow it." }
      ],
      answer: 1,
      hint: "Rebuild it from scratch tomorrow."
    }
  ],
  quiz: [
    { q: "Size databases from:", options: ["Average load", "Disk size only", "Peak demand plus headroom"], answer: 2, explain: "Peaks break systems." },
    { q: "IOPS means:", options: ["Input/output operations per second", "Instances per server", "Index pages"], answer: 0, explain: "Storage limit." },
    { q: "Multi-AZ protects against:", options: ["Losing one availability zone", "Bad queries", "Data deletion"], answer: 0, explain: "Standby elsewhere." },
    { q: "Scale up before scaling out because:", options: ["It is always cheaper", "It is simpler and keeps one database", "Replicas are illegal"], answer: 1, explain: "Sharding is complex." },
    { q: "Infrastructure as code gives:", options: ["Reviewed, reproducible configuration", "Faster SQL", "Free instances"], answer: 0, explain: "Terraform, Pulumi." },
    { q: "Serverless databases suit:", options: ["Constant heavy load always", "Spiky or intermittent workloads", "Only analytics"], answer: 1, explain: "Auto-scaling capacity." }
  ],
  project: {
    id: "provision-project",
    title: "Capacity plan for the next year",
    kind: "decision",
    instructions: "<p>Today: 8 vCPU / 32 GB instance at 70% peak CPU, 900 GB of 1.5 TB used growing 50 GB/month, 6,000 IOPS peak on a 7,000 IOPS volume, single AZ. Traffic is expected to double in 12 months. Write a capacity plan with costs considered.</p>",
    prompts: [
      { label: "Changes now, and at which triggers later.", rows: 5 },
      { label: "Availability and cost actions.", rows: 3 }
    ],
    checklist: ["IOPS headroom fixed now.", "CPU scale-up trigger.", "Storage growth trigger.", "Multi-AZ added.", "Reserved pricing or right-sizing."],
    model: "<p>Now: raise provisioned IOPS to 12,000 (85% used today), enable Multi-AZ, move to 16 vCPU/64 GB at the next maintenance window since doubling traffic would exceed CPU. Storage: enable autoscaling with a 2.5 TB max; alarm at 75%. Triggers: peak CPU > 60% for 2 weeks → plan next size or read replicas for reads. Cost: buy a 1-year reservation for the new size after a month of stable use; delete stale dev snapshots. Re-forecast quarterly.</p>",
    hint: "Fix the nearest limit first.",
    stretch: ["When would Aurora Serverless v2 be worth it here?"]
  }
});
