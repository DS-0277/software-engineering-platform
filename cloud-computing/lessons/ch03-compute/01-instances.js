// Cloud Computing · Chapter 3 · Choosing virtual machines
window.LESSONS.push({
  id: "instances",
  title: "Choosing virtual machines",
  summary: "Read an instance type, pick a family and size, and decide between on-demand, reserved and spot capacity.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team needs servers for a web app, a nightly batch job and a machine-learning experiment. The catalog lists hundreds of machine types with names like <code>m7g.large</code>, <code>Standard_D4s_v5</code> and <code>n2-standard-4</code>. Picking wrong wastes money or leaves the app slow.</p><p>The trick is to read the name: it encodes the <b>family</b> (what the machine is balanced for), the <b>generation</b> and the <b>size</b> (how many vCPUs and how much memory).</p>`
    },
    {
      heading: "How it works",
      html: `<p>Families: <b>general purpose</b> (balanced CPU and memory, good for web apps), <b>compute optimized</b> (more CPU per GB), <b>memory optimized</b> (large caches and in-memory databases), <b>storage optimized</b> (fast local disks) and <b>accelerated</b> (GPUs or AI chips). <b>Burstable</b> types are cheap but earn CPU credits while idle and slow down when credits run out.</p><p>Pricing models: <b>on-demand</b> (pay per second, no commitment), <b>commitments</b> (reserved instances or savings plans, often 30–70% cheaper for 1 or 3 years) and <b>spot</b> (spare capacity, often 60–90% cheaper, but the provider can reclaim it with short notice). If a batch job costs $200 a day on demand and spot is 70% cheaper, spot saves about $140 a day.</p><p><strong>Saved per day ($)</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A <b>vCPU</b> is usually one hardware thread of a physical core. Two vCPUs may be one core with hyper-threading. Newer generations are faster per vCPU, so a newer, smaller machine can beat an older, larger one. Arm-based chips (AWS Graviton, Azure Cobalt, Google Axion) often give better price-performance if your software runs on Arm.</p><p>Spot capacity is the provider’s unsold inventory. When on-demand customers need it back, spot VMs receive an interruption notice (two minutes on AWS, about 30 seconds on Azure and Google Cloud) and are stopped or deleted. Workloads that checkpoint progress and can restart handle this well; a single database does not.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Measure CPU, memory, disk and network needs on a test run</li><li>Pick the family that matches the bottleneck</li><li>Choose the smallest size with headroom and test under load</li><li>Choose a pricing model for each part of the fleet</li></ol><p>Rightsize after launch. Most fleets start oversized. Review utilization monthly and step down sizes that stay under about 40% busy.</p><p>Further reading online · <a href="https://aws.amazon.com/ec2/instance-types/" target="_blank" rel="noopener">AWS · Instance types</a> · <a href="https://cloud.google.com/compute/docs/machine-resource" target="_blank" rel="noopener">Google Cloud · Machine families</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Reading names across providers.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>General purpose example</td><td><code>m7i.large</code>: m family, gen 7, Intel, 2 vCPU</td><td><code>Standard_D2s_v5</code>: D series, 2 vCPU, premium storage, v5</td><td><code>n2-standard-2</code>: N2 series, standard ratio, 2 vCPU</td></tr><tr><td>Arm-based</td><td>Graviton (<code>m7g</code>, <code>c7g</code>)</td><td>Cobalt (<code>Dpsv6</code> series)</td><td>Axion (<code>c4a</code>), Tau T2A</td></tr><tr><td>Spare capacity</td><td>Spot Instances</td><td>Azure Spot Virtual Machines</td><td>Spot VMs</td></tr><tr><td>Commitment discounts</td><td>Savings Plans, Reserved Instances</td><td>Azure Reservations, Savings plan for compute</td><td>Committed use discounts</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Picking the biggest machine “to be safe”.</b> You pay for idle headroom every hour. Start smaller, load test and scale.</li><li><b>Running a database on spot.</b> An interruption can cause downtime or corruption. Use spot for stateless or checkpointed work.</li><li><b>Committing for 3 years before usage is stable.</b> Commit only to the steady baseline you are confident about.</li><li><b>Using burstable instances for constant heavy load.</b> Credits run out and the machine is throttled. Use a fixed-performance type.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Mix pricing: commitments for the steady baseline, on-demand for daily variation, spot for fault-tolerant batch work.</li><li>Diversify spot across several instance types and zones to reduce interruptions.</li><li>Try newer generations and Arm before scaling up.</li></ol>`
    }
  ],
  recap: [
    "An instance name encodes family, generation and size.",
    "Pick the family by the bottleneck: CPU, memory, storage or accelerator.",
    "Spot is much cheaper but can be reclaimed; use it for interruptible work.",
    "Commit only the steady baseline; rightsize regularly."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "instances-math",
      title: "Price a spot fleet",
      instructions: `<p>A batch fleet costs $200 per day on demand. Spot is 70% cheaper. How many dollars per day does spot save?</p>`,
      unit: "$",
      answer: 140,
      range: [139.99, 140.01],
      steps: "200 × 70 ÷ 100 = $140 saved per day.",
      hint: "Multiply cost by the discount percentage, then divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "instances-order",
      title: "Pick a machine",
      instructions: "<p>Order the steps for choosing a VM.</p>",
      items: [
        "Measure CPU, memory, disk and network needs on a test run",
        "Pick the family that matches the bottleneck",
        "Choose the smallest size with headroom and test under load",
        "Choose a pricing model for each part of the fleet"
      ],
      hint: "Measure before choosing.",
      explain: "Measure → family → size → pricing."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "instances-sort",
      title: "Pick the pricing model",
      instructions: "<p>Sort each workload to the best pricing model.</p>",
      buckets: ["On-demand", "Commitment", "Spot"],
      items: [
        {
          text: "A production database running all year",
          bucket: "Commitment",
          why: "Steady, always on and not interruptible."
        },
        {
          text: "A nightly image-processing batch that checkpoints",
          bucket: "Spot",
          why: "Interruptible and restartable."
        },
        {
          text: "A two-week marketing campaign site",
          bucket: "On-demand",
          why: "Short and uncertain; no commitment."
        },
        {
          text: "Rendering frames that can be retried",
          bucket: "Spot",
          why: "Each frame can simply run again."
        },
        {
          text: "The always-on baseline of a web fleet",
          bucket: "Commitment",
          why: "Predictable minimum usage."
        }
      ],
      hint: "Is it steady? Can it be interrupted?"
    }
  ],
  quiz: [
    {
      q: "Which family suits an in-memory cache?",
      options: ["Compute optimized", "Memory optimized", "Storage optimized"],
      answer: 1,
      explain: "Caches need lots of RAM per vCPU."
    },
    {
      q: "What is the main risk of spot capacity?",
      options: [
        "It is more expensive",
        "The provider can reclaim it with short notice",
        "It cannot run Linux"
      ],
      answer: 1,
      explain: "Spot VMs can be interrupted."
    },
    {
      q: "A burstable VM slows down under constant heavy load. Why?",
      options: ["Its CPU credits run out", "The disk fills up", "DNS fails"],
      answer: 0,
      explain: "Burstable types earn and spend CPU credits."
    },
    {
      q: "What is a vCPU usually?",
      options: ["A whole physical server", "One hardware thread", "A GPU"],
      answer: 1,
      explain: "Often one hyper-thread of a physical core."
    },
    {
      q: "Which is the best use of a 3-year commitment?",
      options: ["A one-week test", "The steady baseline you are confident about", "Spiky experiments"],
      answer: 1,
      explain: "Commit only to stable usage."
    },
    {
      q: "Why consider Arm-based instances?",
      options: ["Often better price-performance", "They run only Windows", "They have no memory"],
      answer: 0,
      explain: "Graviton, Cobalt and Axion can be cheaper per unit of work."
    },
    {
      q: "A web fleet averages 15% CPU on large machines. What should you try?",
      options: ["Rightsize to smaller machines", "Buy bigger machines", "Turn off monitoring"],
      answer: 0,
      explain: "Low utilization means you pay for idle capacity."
    }
  ],
  project: {
    id: "instances-project",
    title: "Price a mixed fleet",
    kind: "decision",
    instructions: `<p>An analytics company runs 10 web VMs all day every day, adds up to 10 more during business hours and runs a 4-hour nightly batch on 30 VMs that can checkpoint. Propose families and pricing models.</p>`,
    prompts: [
      {
        label: "What would you choose for each part, and why?",
        rows: 4
      },
      {
        label: "How would you check the choice after a month?",
        rows: 3
      }
    ],
    checklist: [
      "I matched pricing models to steady, variable and interruptible work.",
      "I justified the instance family.",
      "I included a review metric."
    ],
    model: `<p>Web baseline: 10 general-purpose VMs on a 1-year commitment. Business-hours peak: on-demand autoscaling of up to 10 more. Nightly batch: 30 compute-optimized spot VMs diversified across 3 instance types and zones, with checkpoints so interrupted work restarts. After a month, review CPU and memory utilization to rightsize, and check spot interruption rate and batch finish times.</p>`,
    hint: "Split the fleet into steady, variable and interruptible parts.",
    stretch: ["How would Arm instances change the plan if the software already supports Arm?"]
  }
});
