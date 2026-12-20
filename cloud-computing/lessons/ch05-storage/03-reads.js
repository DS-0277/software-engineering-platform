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
      heading: "Under the hood",
      html: `<p>A managed relational database is a database engine (PostgreSQL, MySQL, SQL Server, Oracle and others) that the provider installs, patches, backs up and fails over for you. In a <b>multi-zone</b> setup, a standby in another zone receives every change synchronously; if the primary fails, the endpoint switches to the standby in roughly a minute. The standby normally serves no reads.</p><p><b>Read replicas</b> are different: they receive changes asynchronously and serve read-only queries. The delay is called <b>replication lag</b>, usually milliseconds but seconds under heavy write load. Cloud-native engines such as Aurora, AlloyDB and Azure SQL Hyperscale separate compute from a shared, replicated storage layer, which makes replicas faster to add and failover quicker.</p><p>Scaling writes is harder: a single primary accepts them. Options are a larger primary, fewer and smaller writes, sharding the data across several databases, or a distributed SQL database such as Spanner or Cosmos DB for PostgreSQL.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Begin a reservation transaction</li><li>Insert the uniquely keyed seat assignment</li><li>Commit the successful write</li><li>Show a fresh confirmation</li></ol><p>A managed database still needs indexes and sensible queries. Read replicas do little for a saturated write path.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Managed relational databases.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Managed engines</td><td>Amazon RDS (PostgreSQL, MySQL, SQL Server, Oracle…)</td><td>Azure SQL Database, Azure Database for PostgreSQL/MySQL</td><td>Cloud SQL</td></tr><tr><td>Cloud-native engine</td><td>Aurora</td><td>Azure SQL Hyperscale</td><td>AlloyDB</td></tr><tr><td>Globally distributed SQL</td><td>Aurora DSQL, Aurora Global Database</td><td>Cosmos DB for PostgreSQL</td><td>Spanner</td></tr><tr><td>High availability</td><td>Multi-AZ deployments</td><td>Zone-redundant configuration</td><td>Regional HA configuration</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Reading right after writing from a replica.</b> Lag means the user may not see their own change. Read your own writes from the primary.</li><li><b>Adding replicas to fix slow writes.</b> Replicas only add read capacity. Fix queries or scale the primary.</li><li><b>Skipping indexes because it is “managed”.</b> Managed means patched and backed up, not tuned. You still design schemas and indexes.</li><li><b>Opening thousands of connections from serverless code.</b> Use a connection pooler or proxy.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Turn on multi-zone high availability for production databases.</li><li>Route lag-tolerant reads (catalogs, reports) to replicas and keep critical reads on the primary.</li><li>Monitor replication lag and slow queries, and alert on them.</li></ol>`
    }
  ],
  recap: [
    "The database rejects a conflicting seat assignment.",
    "Changes take time to propagate.",
    "Divide the first input by the second to estimate reads/s per replica.",
    "Multi-zone standbys are for failover; read replicas are for read scaling and can lag."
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
    },
    {
      kind: "scenario",
      type: "sort",
      id: "reads-sort",
      title: "Primary or replica?",
      instructions: "<p>Where should each read go?</p>",
      buckets: ["Primary", "Replica"],
      items: [
        {
          text: "Show the seat a user just booked",
          bucket: "Primary",
          why: "The user must see their own write."
        },
        {
          text: "Render the public concert catalog",
          bucket: "Replica",
          why: "A second of lag is fine."
        },
        {
          text: "Monthly sales report",
          bucket: "Replica",
          why: "Reports tolerate lag and are heavy."
        },
        {
          text: "Check remaining seats before charging a card",
          bucket: "Primary",
          why: "Must be current to avoid overselling."
        }
      ],
      hint: "Does a stale answer cause harm?"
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
    },
    {
      q: "What is replication lag?",
      options: ["Delay before a replica shows a change", "Network packet loss", "Disk size"],
      answer: 0,
      explain: "Asynchronous replicas apply changes later."
    },
    {
      q: "Will read replicas help a database that is slow at writes?",
      options: ["Yes", "No", "Only with DNS"],
      answer: 1,
      explain: "Writes still all go to the primary."
    },
    {
      q: "What does a multi-zone standby mainly provide?",
      options: ["Automatic failover", "Extra read capacity", "Cheaper storage"],
      answer: 0,
      explain: "It takes over if the primary fails."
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
