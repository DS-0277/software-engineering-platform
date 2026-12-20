// Cloud Computing · Chapter 2 · Surviving a zone outage
window.LESSONS.push({
  id: "zones",
  title: "Surviving a zone outage",
  summary: "Remove a failure domain and size the surviving fleet.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Two replicas on the same power domain can disappear together. Spread replaceable workers across zones, route traffic only to healthy targets and keep sessions outside individual workers. A load balancer is the entry point that selects a healthy destination.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Calculate surviving workers after subtracting the failed zone. With three zones of four workers, losing one leaves eight. At 50 requests per second per worker that is 400 requests per second before safety margin. Check shared dependencies separately.</p><p><strong>Workers</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>An <b>availability zone</b> is one or more data centers with independent power, cooling and networking, a few kilometers to tens of kilometers from the other zones in the same region. They are close enough for fast, synchronous links (often under 2 ms round trip) but far enough apart that a fire, flood or power failure is unlikely to hit two at once.</p><p>A load balancer runs health checks against every target and removes the ones that fail. When a whole zone fails, its targets fail their checks and traffic flows to the survivors. That only works if the survivors can carry the load: the rule of thumb is <b>N+1</b> (enough capacity to lose one zone), which across three zones means running each at no more than about two thirds of its capacity.</p><p>Some data services replicate synchronously across zones (for example a multi-zone managed database). A write is confirmed only after a second zone has it, so a zone loss does not lose confirmed data.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Measure required worker count</li><li>Distribute surplus capacity</li><li>Disable one zone in a rehearsal</li><li>Check client success and surviving load</li></ol><p>A single database in the failed zone can make every surviving application worker useless.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>All three offer zones in most regions, but how you place resources differs.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Zone</td><td>Availability Zone (e.g. us-east-1a)</td><td>Availability zone (1, 2, 3)</td><td>Zone (e.g. us-central1-a)</td></tr><tr><td>Spread VMs across zones</td><td>Auto Scaling group across subnets in several AZs</td><td>Virtual Machine Scale Sets with zones</td><td>Regional managed instance group</td></tr><tr><td>Zone-redundant database</td><td>RDS Multi-AZ</td><td>Azure SQL zone-redundant configuration</td><td>Cloud SQL high availability (regional)</td></tr><tr><td>Zone-redundant storage</td><td>S3 Standard (multi-AZ by default)</td><td>Zone-redundant storage (ZRS)</td><td>Regional Cloud Storage buckets</td></tr></table><p>Zone letters can map to different physical zones for different accounts, so “zone a” in two accounts may not be the same building. Use zone IDs when coordinating across accounts.</p><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Running two replicas in the same zone.</b> They share fate. Spread replicas across at least two zones, ideally three.</li><li><b>Sizing for normal traffic only.</b> After losing a zone, the survivors must carry the peak. Plan N+1 capacity.</li><li><b>Storing sessions in worker memory.</b> Users get logged out when their worker’s zone fails. Keep session state in a shared store.</li><li><b>Forgetting the single NAT gateway or database.</b> One zonal dependency can take down every zone. Look for hidden single points of failure.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Deploy stateless workers in three zones behind a load balancer with health checks.</li><li>Use zone-redundant managed databases and storage for state.</li><li>Rehearse a zone loss (game day) and measure what actually happens.</li></ol>`
    }
  ],
  recap: [
    "Shared infrastructure creates correlated failures.",
    "Readiness indicates ability to serve new traffic.",
    "Multiply the two inputs to estimate workers.",
    "Plan N+1: after losing one zone, the remaining zones must still carry peak load."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "zones-math",
      title: "Calculate workers",
      instructions: `<p>Zones online = 2 · Workers per zone = 4. Find workers (round to two decimals if needed).</p>`,
      unit: "workers",
      answer: 8,
      range: [7.996, 8.004],
      steps: "Multiply the two inputs. 2 × 4 ≈ 8 workers.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "zones-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Surviving a zone outage. Put the earliest action first.</p>`,
      items: [
        "Measure required worker count",
        "Distribute surplus capacity",
        "Disable one zone in a rehearsal",
        "Check client success and surviving load"
      ],
      hint: "Begin with this step — Measure required worker count.",
      explain: "A single database in the failed zone can make every surviving application worker useless."
    },
    {
      kind: "estimate",
      id: "zones-headroom",
      title: "Size for a zone loss",
      instructions: `<p>Peak load needs 12 workers. You spread workers evenly across 3 zones and must survive losing one zone. How many workers must you run in total?</p>`,
      unit: "workers",
      answer: 18,
      range: [17.99, 18.01],
      steps: "After losing a zone, 2 zones must hold 12 workers, so 6 per zone. 6 × 3 = 18 workers.",
      hint: "First find how many each surviving zone must carry."
    }
  ],
  quiz: [
    {
      q: "Which failure removes both workers together?",
      options: ["They use different names", "They run different builds", "Both use the same failed zone"],
      answer: 2,
      explain: "Shared infrastructure creates correlated failures."
    },
    {
      q: "Zones online = 4 · Workers per zone = 4. Find workers (round to two decimals if needed).",
      options: ["20", "12", "16"],
      answer: 2,
      explain: "Multiply the two inputs. 4 × 4 ≈ 16 workers."
    },
    {
      q: "What should stop receiving new work?",
      options: ["A target failing readiness checks", "Every healthy target", "An idle healthy worker"],
      answer: 0,
      explain: "Readiness indicates ability to serve new traffic."
    },
    {
      q: "In the lesson checklist, what follows “Distribute surplus capacity”?",
      options: [
        "Disable one zone in a rehearsal",
        "Measure required worker count",
        "Check client success and surviving load"
      ],
      answer: 0,
      explain: "Measure required worker count → Distribute surplus capacity → Disable one zone in a rehearsal → Check client success and surviving load."
    },
    {
      q: "Six servers share one rack. What change reduces rack-level risk?",
      options: ["Raise memory in the rack", "Rename the machines", "Place replicas in distinct racks"],
      answer: 2,
      explain: "Separate failure domains reduce correlated loss."
    },
    {
      q: "What makes availability zones independent?",
      options: [
        "Separate power, cooling and networking",
        "Different operating systems",
        "Different providers"
      ],
      answer: 0,
      explain: "Zones are isolated so one physical failure does not hit them all."
    },
    {
      q: "Peak needs 6 workers across 2 zones. To survive one zone failure, how many per zone?",
      options: ["3", "6", "4"],
      answer: 1,
      explain: "One zone alone must carry all 6."
    },
    {
      q: "Why use zone IDs instead of zone letters across accounts?",
      options: [
        "Letters may map to different physical zones per account",
        "IDs are cheaper",
        "Letters are deprecated"
      ],
      answer: 0,
      explain: "Providers can shuffle letter-to-zone mappings per account."
    }
  ],
  project: {
    id: "zones-project",
    title: "Ticket day",
    kind: "decision",
    instructions: `<p>Keep at least ten workers after losing any one of three equal zones. Specify a drill.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "How would you test the decision and handle a failure?",
        rows: 3
      }
    ],
    checklist: [
      "My proposal answers every part of the brief.",
      "I explained my assumptions and showed any arithmetic.",
      "I included a verification step and a failure response."
    ],
    model: `<p>Place five per zone for 15 total. Remove a zone in staging, confirm ten remain ready, then test checkout including the data store. Budget extra headroom for bursts.</p>`,
    hint: "A single database in the failed zone can make every surviving application worker useless.",
    stretch: [
      "Start at three zones of four, then remove one. Can you still run nine workers? Increase the per-zone setting until you can."
    ]
  }
});
