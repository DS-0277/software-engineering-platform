// Cloud Computing · Chapter 13 · Capstone · Launch a photo platform
window.LESSONS.push({
  id: "launch",
  title: "Capstone · Launch a photo platform",
  summary: "Balance cache performance and worker capacity for a public gallery.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Build a gallery with public image reads and private uploads. Resolve the gallery name to an edge, serve versioned images from object storage through the edge and route misses through a worker pool that authorizes origin fetches. Queue thumbnail generation separately so upload bursts cannot block reads.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Each origin worker safely handles 50 misses per second. First remove edge hits, then divide misses by 50 and round up. At 2,000 reads per second and 90% hits, four workers suffice in steady state. Redundancy is additional.</p><p><strong>Origin workers</strong> · Divide misses per second by 50 and round up.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Measure peak reads and minimum expected hit rate</li><li>Size the surviving origin pool</li><li>Add zone redundancy</li><li>Run a cold-cache failure rehearsal</li></ol><p>The lab sizes only the read path. Private uploads need scoped permissions, independent limits and idempotent processing. Test cold keys as well as warm ones.</p>`
    },
    {
      heading: "Reference architecture",
      html: `<p>Put the whole course together. Viewers resolve the gallery name through managed DNS to a CDN with a WAF. Static images come from a private object storage bucket that only the CDN can read. Dynamic pages and authorized originals go to a layer 7 load balancer in front of a container service spread across three zones. Uploads go straight to storage with short-lived signed URLs; an upload event lands on a queue, and functions build thumbnails idempotently. Metadata lives in a managed database with multi-zone high availability; a cache absorbs hot reads.</p><p>Operations: everything is defined as code and deployed by a pipeline with canary releases; SLOs on gallery load success and latency drive burn-rate alerts; budgets and tags track cost per thousand views; posture management and threat detection run in every account.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>One possible build on each provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Edge</td><td>Route 53, CloudFront, AWS WAF</td><td>Azure DNS, Front Door with WAF</td><td>Cloud DNS, Cloud CDN, Cloud Armor</td></tr><tr><td>Compute</td><td>ECS on Fargate behind an ALB</td><td>Container Apps</td><td>Cloud Run</td></tr><tr><td>Storage and data</td><td>S3, RDS Multi-AZ, ElastiCache</td><td>Blob Storage, Azure Database for PostgreSQL (zone-redundant), Azure Managed Redis</td><td>Cloud Storage, Cloud SQL HA, Memorystore</td></tr><tr><td>Events</td><td>SQS + Lambda</td><td>Storage queues / Event Grid + Functions</td><td>Pub/Sub + Cloud Run functions</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Sizing only for a warm cache.</b> A deploy that changes cache keys or a cold region can multiply origin load.</li><li><b>Letting upload bursts share the read path.</b> Separate queues and limits keep viewers fast during a burst.</li><li><b>Making the bucket public to simplify the CDN.</b> Use origin access control so only the CDN can read it.</li></ul>`
    }
  ],
  recap: [
    "Queued work can proceed after upload acceptance.",
    "Access follows the publication policy independently of caching.",
    "Divide misses per second by 50 and round up to estimate origin workers."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "launch-math",
      title: "Calculate origin workers",
      instructions: `<p>Viewer reads/s = 1600 · Edge hits (%) = 90. Find origin workers (round to two decimals if needed).</p>`,
      unit: "origin workers",
      answer: 4,
      range: [3.996, 4.004],
      steps: "Divide misses per second by 50 and round up. ceil(1600 × (100-90) ÷ 100 ÷ 50) ≈ 4 origin workers.",
      hint: "Divide misses per second by 50 and round up."
    },
    {
      kind: "scenario",
      type: "order",
      id: "launch-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Capstone · Launch a photo platform. Put the earliest action first.</p>`,
      items: [
        "Measure peak reads and minimum expected hit rate",
        "Size the surviving origin pool",
        "Add zone redundancy",
        "Run a cold-cache failure rehearsal"
      ],
      hint: "Begin with this step — Measure peak reads and minimum expected hit rate.",
      explain: "The lab sizes only the read path. Private uploads need scoped permissions, independent limits and idempotent processing. Test cold keys as well as warm ones."
    }
  ],
  quiz: [
    {
      q: "Which component decouples uploads from thumbnail generation?",
      options: ["A longer hostname", "A durable queue", "A larger public cache key"],
      answer: 1,
      explain: "Queued work can proceed after upload acceptance."
    },
    {
      q: "Viewer reads/s = 2700 · Edge hits (%) = 90. Find origin workers (round to two decimals if needed).",
      options: ["7", "5", "6"],
      answer: 2,
      explain: "Divide misses per second by 50 and round up. ceil(2700 × (100-90) ÷ 100 ÷ 50) ≈ 6 origin workers."
    },
    {
      q: "What should happen before a private original is made publicly readable?",
      options: [
        "Every cache miss publishes it",
        "A retry automatically publishes it",
        "An explicit authorization and publishing decision"
      ],
      answer: 2,
      explain: "Access follows the publication policy independently of caching."
    },
    {
      q: "In the lesson checklist, what follows “Size the surviving origin pool”?",
      options: [
        "Add zone redundancy",
        "Measure peak reads and minimum expected hit rate",
        "Run a cold-cache failure rehearsal"
      ],
      answer: 0,
      explain: "Measure peak reads and minimum expected hit rate → Size the surviving origin pool → Add zone redundancy → Run a cold-cache failure rehearsal."
    },
    {
      q: "The CDN loses all cached objects at peak. What should the drill measure?",
      options: [
        "Only the number of filenames",
        "Only warm cache latency",
        "Origin saturation and client errors"
      ],
      answer: 2,
      explain: "During a cold start, misses can overwhelm a normally healthy origin."
    },
    {
      q: "How should viewers’ browsers upload photos in this design?",
      options: ["Directly to storage with short-lived signed URLs", "Through the database", "By email"],
      answer: 0,
      explain: "Signed URLs keep workers out of the upload path."
    },
    {
      q: "Who should be able to read the image bucket directly?",
      options: ["Only the CDN", "Everyone", "Every VM in the account"],
      answer: 0,
      explain: "Origin access control keeps it private."
    }
  ],
  project: {
    id: "launch-capstone",
    title: "Gallery launch review",
    kind: "steps",
    instructions: `<p>At 3,000 reads per second and 80% hits, keep serving after losing one of three equal zones. Include the upload path, release gate and rollback.</p>`,
    steps: [
      {
        id: "launch-gate-0",
        title: "Size the origin",
        instructions: `<p>3,000 reads/s, 80% hits. How many misses reach origin per second?</p>`,
        kind: "estimate",
        answer: 600,
        hint: "Use the miss fraction.",
        steps: "3,000 × 0.20 = 600 misses per second.",
        tolerance: 0
      },
      {
        id: "launch-gate-1",
        title: "Place workers",
        instructions: `<p>Each worker handles 50 misses/s. Use three equally sized zones. How many workers per zone are needed to survive losing one zone?</p>`,
        kind: "estimate",
        answer: 6,
        hint: "Two zones must carry the entire peak.",
        steps: "600 ÷ 50 = 12 surviving workers. Divide by two surviving zones for six each.",
        tolerance: 0
      },
      {
        id: "launch-gate-2",
        title: "Simulate a cold edge",
        instructions: `<p>If every read misses and only two zones remain, how many workers per remaining zone would you need?</p>`,
        kind: "estimate",
        answer: 30,
        hint: "Start from all 3,000 reads.",
        steps: "3,000 ÷ 50 ÷ 2 = 30 per surviving zone.",
        tolerance: 0
      },
      {
        id: "launch-project",
        title: "Write the operational review",
        kind: "decision",
        instructions: `<p>At 3,000 reads per second and 80% hits, keep serving after losing one of three equal zones. Include the upload path, release gate and rollback.</p>`,
        prompts: [
          {
            label: "What would you do, and why?",
            rows: 4
          },
          {
            label: "How would you test the decision and handle a failure?",
            rows: 3
          },
          {
            label: "How would you handle the cold edge without permanently paying for the burst fleet?"
          }
        ],
        checklist: [
          "My proposal answers every part of the brief.",
          "I explained my assumptions and showed any arithmetic.",
          "I included a verification step and a failure response."
        ],
        model: `<p>Expect 600 misses per second and 12 surviving workers. Deploy six per zone at minimum. Put authorized uploads in private storage and queue keyed thumbnail jobs. Roll out gradually and revert traffic if errors exceed the agreed budget. Rehearse a zone loss with the measured hit rate.</p><p>Warm popular keys before routing traffic, reserve a temporary worker pool and pace nonessential refreshes while watching the error rate.</p>`,
        hint: "The lab sizes only the read path. Private uploads need scoped permissions, independent limits and idempotent processing. Test cold keys as well as warm ones.",
        stretch: [
          "Drop hits to 60% at the same demand. Size the new origin pool, then decide how many to deploy across three zones to tolerate one outage."
        ]
      }
    ]
  }
});
