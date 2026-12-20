// Cloud Computing · Chapter 5 · Managed databases and read replicas
window.LESSONS.push({
  id: "reads",
  title: "Managed databases and read replicas",
  summary: "Separate transaction correctness from read throughput.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A booking service must sell each seat once. A relational database can enforce a unique seat constraint in a transaction. A key-value store can also protect a single record with an appropriate conditional write. Choose around the access pattern and guarantees you need.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A primary accepts writes. Asynchronous replicas apply changes later. Splitting 600 catalog reads evenly across three replicas gives 200 per replica. A just-confirmed booking may be missing on a lagging replica, so use a read path that guarantees the required freshness.</p><p><strong>Reads/s per replica</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Begin a reservation transaction</li><li>Insert the uniquely keyed seat assignment</li><li>Commit the successful write</li><li>Show a fresh confirmation</li></ol><p>A managed database still needs indexes and sensible queries. Read replicas do little for a saturated write path.</p>`
    }
  ],
  recap: [
    "The database rejects a conflicting seat assignment.",
    "Changes take time to propagate.",
    "Divide the first input by the second to estimate reads/s per replica."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "reads-math",
      title: "Calculate reads/s per replica",
      instructions: `<p>Total reads/s = 480 · Read replicas = 3. Find reads/s per replica (round to two decimals if needed).</p>`,
      unit: "reads/s per replica",
      answer: 160,
      range: [159.996, 160.004],
      steps: "Divide the first input by the second. 480 ÷ 3 ≈ 160 reads/s per replica.",
      hint: "Divide the first input by the second."
    },
    {
      kind: "scenario",
      type: "order",
      id: "reads-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Managed databases and read replicas. Put the earliest action first.</p>`,
      items: [
        "Begin a reservation transaction",
        "Insert the uniquely keyed seat assignment",
        "Commit the successful write",
        "Show a fresh confirmation"
      ],
      hint: "Begin with this step — Begin a reservation transaction.",
      explain: "A managed database still needs indexes and sensible queries. Read replicas do little for a saturated write path."
    }
  ],
  quiz: [
    {
      q: "What prevents two committed bookings for the same seat in the example?",
      options: ["A unique seat constraint", "A read replica", "A longer cache TTL"],
      answer: 0,
      explain: "The database rejects a conflicting seat assignment."
    },
    {
      q: "Total reads/s = 810 · Read replicas = 3. Find reads/s per replica (round to two decimals if needed).",
      options: ["270", "335", "205"],
      answer: 0,
      explain: "Divide the first input by the second. 810 ÷ 3 ≈ 270 reads/s per replica."
    },
    {
      q: "Why can a replica return an older value?",
      options: ["Replication lag", "A smaller hostname", "Extra client memory"],
      answer: 0,
      explain: "Changes take time to propagate."
    },
    {
      q: "In the lesson checklist, what follows “Insert the uniquely keyed seat assignment”?",
      options: [
        "Begin a reservation transaction",
        "Commit the successful write",
        "Show a fresh confirmation"
      ],
      answer: 1,
      explain: "Begin a reservation transaction → Insert the uniquely keyed seat assignment → Commit the successful write → Show a fresh confirmation."
    },
    {
      q: "Writes hit the primary limit. Which change addresses the write path?",
      options: ["Add only read replicas", "Increase image cache space", "Reduce unnecessary writes"],
      answer: 2,
      explain: "Removing redundant updates directly reduces work at the writer."
    }
  ],
  project: {
    id: "reads-project",
    title: "Concert seating",
    kind: "decision",
    instructions: `<p>Route 900 browsing reads per second across three followers. Decide where checkout reads should go.</p>`,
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
    model: `<p>Route 300 browsing reads per follower. Confirm purchases against the primary with the required consistency. Attempt simultaneous bookings to verify only one succeeds.</p>`,
    hint: "A managed database still needs indexes and sensible queries. Read replicas do little for a saturated write path.",
    stretch: [
      "Double the replicas at fixed traffic. Assume all reads tolerate lag and the primary handles none of them."
    ]
  }
});
