// Cloud Computing · Chapter 7 · Autoscaling and headroom
window.LESSONS.push({
  id: "scaling",
  title: "Autoscaling and headroom",
  summary: "Find the smallest fleet that can absorb a measured arrival rate.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Vertical scaling increases one machine’s resources. Horizontal scaling adds copies. A stateless service can route consecutive requests to different copies because session data lives elsewhere. Autoscaling adjusts the desired count from measured demand.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Divide peak demand by tested safe throughput and round up. At 241 requests per second and 60 per worker, four fall short by one. Five are needed. A target below saturation leaves headroom while new workers start.</p><p><strong>Workers required</strong> · Divide demand by safe capacity and round up.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>An autoscaler is a control loop. Every minute or so it reads a metric, compares it to a target and changes the desired count. <b>Target tracking</b> keeps a metric near a value (“average CPU 60%” or “100 requests per target”). <b>Step scaling</b> adds a fixed number at thresholds. <b>Scheduled scaling</b> changes capacity at known times. <b>Predictive scaling</b> forecasts daily patterns from history and scales ahead of them.</p><p>Scaling in is deliberately slower than scaling out: a <b>cooldown</b> or stabilization window stops the fleet from flapping up and down. New instances need time to boot, pull images and warm caches, so readiness checks keep them out of traffic until they are truly ready.</p><p>Not everything scales horizontally. A single database, a third-party API with a rate limit or a license cap can become the bottleneck. Autoscaling the web tier just moves the queue downstream.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Benchmark safe throughput</li><li>Calculate desired count</li><li>Provision and warm new workers</li><li>Admit ready workers to traffic</li></ol><p>A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Autoscaling on each provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>VM fleets</td><td>EC2 Auto Scaling groups</td><td>Virtual Machine Scale Sets</td><td>Managed instance groups with autoscaler</td></tr><tr><td>Containers</td><td>ECS Service Auto Scaling, EKS (Karpenter, HPA)</td><td>Container Apps scale rules (KEDA), AKS</td><td>Cloud Run autoscaling, GKE autoscalers</td></tr><tr><td>Predictive</td><td>Predictive scaling policies</td><td>Predictive autoscale for VMSS</td><td>Predictive autoscaling for MIGs</td></tr><tr><td>Scale on queue length</td><td>Custom metric / target tracking</td><td>KEDA scalers</td><td>Cloud Monitoring custom metrics</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Scaling on CPU for an I/O-bound service.</b> CPU stays low while requests queue. Scale on requests per target or latency.</li><li><b>Minimum of one instance.</b> One failure leaves zero. Keep at least two, in different zones.</li><li><b>No maximum.</b> A bug or attack can scale you into a huge bill. Set a sensible cap and alert on it.</li><li><b>Forgetting warm-up time.</b> Scale out earlier or keep headroom for sudden spikes.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Scale on the metric closest to user experience: requests per target or queue depth.</li><li>Set minimum, maximum and desired counts deliberately.</li><li>Use scheduled or predictive scaling for known peaks.</li><li>Load test the scale-out path, including downstream limits.</li></ol>`
    }
  ],
  recap: [
    "A replacement worker can retrieve the session.",
    "Instances must start and pass readiness checks.",
    "Divide demand by safe capacity and round up to estimate workers required.",
    "An autoscaler is a control loop: read a metric, compare with a target, adjust the count."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "scaling-math",
      title: "Calculate workers required",
      instructions: `<p>Requests/s = 192 · Safe requests/s per worker = 60. Find workers required (round to two decimals if needed).</p>`,
      unit: "workers required",
      answer: 4,
      range: [3.996, 4.004],
      steps: "Divide demand by safe capacity and round up. ceil(192 ÷ 60) ≈ 4 workers required.",
      hint: "Divide demand by safe capacity and round up."
    },
    {
      kind: "scenario",
      type: "order",
      id: "scaling-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Autoscaling and headroom. Put the earliest action first.</p>`,
      items: [
        "Benchmark safe throughput",
        "Calculate desired count",
        "Provision and warm new workers",
        "Admit ready workers to traffic"
      ],
      hint: "Begin with this step — Benchmark safe throughput.",
      explain: "A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "scaling-metric",
      title: "Pick a scaling metric",
      instructions: `<p>An API spends most time waiting on a database. CPU stays at 20% even when users see slow pages. What should it scale on?</p>`,
      options: [
        {
          text: "CPU utilization",
          why: "CPU stays low, so it will never scale."
        },
        {
          text: "Requests per target or latency",
          why: "Correct. These track what users feel."
        },
        {
          text: "Disk size",
          why: "Unrelated to request load."
        }
      ],
      answer: 1,
      hint: "What actually rises under load?"
    }
  ],
  quiz: [
    {
      q: "Why keep session state in shared storage?",
      options: [
        "Every request needs a new account",
        "It makes VM startup instant",
        "Any healthy replica can resume a session"
      ],
      answer: 2,
      explain: "A replacement worker can retrieve the session."
    },
    {
      q: "Requests/s = 325 · Safe requests/s per worker = 60. Find workers required (round to two decimals if needed).",
      options: ["6", "7", "5"],
      answer: 0,
      explain: "Divide demand by safe capacity and round up. ceil(325 ÷ 60) ≈ 6 workers required."
    },
    {
      q: "What delays capacity after a scale-out request?",
      options: ["A completed scale-in yesterday", "A shorter page title", "Worker initialization"],
      answer: 2,
      explain: "Instances must start and pass readiness checks."
    },
    {
      q: "In the lesson checklist, what follows “Calculate desired count”?",
      options: [
        "Provision and warm new workers",
        "Benchmark safe throughput",
        "Admit ready workers to traffic"
      ],
      answer: 0,
      explain: "Benchmark safe throughput → Calculate desired count → Provision and warm new workers → Admit ready workers to traffic."
    },
    {
      q: "More app workers leave database latency unchanged at saturation. What should you inspect?",
      options: ["The database bottleneck", "The application logo", "Number of DNS aliases"],
      answer: 0,
      explain: "Scaling one tier cannot remove a different tier’s limit."
    },
    {
      q: "Why is scale-in slower than scale-out?",
      options: ["To avoid flapping", "To save electricity", "It is a bug"],
      answer: 0,
      explain: "Stabilization windows prevent oscillation."
    },
    {
      q: "Which scaling uses history to scale before a daily peak?",
      options: ["Predictive", "Step", "Manual"],
      answer: 0,
      explain: "Predictive scaling forecasts load."
    },
    {
      q: "Why set a maximum instance count?",
      options: [
        "To cap cost if something goes wrong",
        "It improves latency",
        "It is required for health checks"
      ],
      answer: 0,
      explain: "Runaway scaling can be expensive."
    }
  ],
  project: {
    id: "scaling-project",
    title: "Midnight sale",
    kind: "decision",
    instructions: `<p>Serve 710 requests per second at 90 safe requests per worker. Startup takes four minutes and the sale time is known.</p>`,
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
    model: `<p>Prepare eight workers at least four minutes before launch plus a margin. Check readiness and database load before opening. Scale down gradually after demand falls.</p>`,
    hint: "A scale-out decision precedes actual capacity. Warm-up time, quotas and downstream limits can dominate a sudden burst.",
    stretch: [
      "Find the exact demand at which a fifth worker becomes necessary. Compare with the fourth worker’s full capacity."
    ]
  }
});
