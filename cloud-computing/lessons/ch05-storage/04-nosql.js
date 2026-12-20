// Cloud Computing · Chapter 5 · Managed NoSQL databases
window.LESSONS.push({
  id: "nosql",
  title: "Managed NoSQL databases",
  summary: "Pick a managed key-value or document database, choose its capacity and consistency settings, and avoid hot partitions.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A game stores player profiles and scores for ten million players. Every request looks up one player by ID. It needs single-digit-millisecond reads at any scale and does not need complex joins. A relational database could work, but a <b>NoSQL</b> database built around keys can scale almost without limit, as long as the data is designed for it.</p><p>NoSQL families: <b>key-value</b> (get and put by key), <b>document</b> (JSON documents with flexible fields), <b>wide-column</b> (huge sparse tables) and <b>graph</b> (nodes and relationships).</p>`
    },
    {
      heading: "How it works",
      html: `<p>These databases split data into <b>partitions</b> using a <b>partition key</b>. The key is hashed to choose a partition, and each partition has its own throughput limit. Good keys (such as player ID) spread traffic evenly. Bad keys (such as today’s date) send everything to one <b>hot partition</b>.</p><p>If 3,000 requests per second spread evenly across 6 partitions, each serves 500. If one popular key takes all the traffic, one partition gets 3,000 and is throttled while the rest idle.</p><p><strong>Requests/s per partition</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>From the cloud point of view, the service handles partitioning, replication across zones, backups and scaling for you. Your main choices are the <b>capacity mode</b> (pay per request, or provision throughput in advance), <b>read consistency</b> (cheaper eventually consistent reads or strongly consistent reads), <b>global replication</b> (copies in several regions) and <b>backup settings</b> such as point-in-time recovery.</p><p>You still shape keys around the questions your app asks (“get player by ID”), because that decides how evenly traffic spreads. Deeper data modeling, such as sort keys, secondary index design and transactions, belongs to the separate Data Engineering course; here we stay with choosing and running the managed service.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>List every access pattern the app needs</li><li>Pick a high-cardinality partition key</li><li>Choose capacity mode, consistency and backups</li><li>Load test with realistic key distribution</li></ol><p>Test with real-looking data. A test that uses random keys hides hot partitions that real traffic, with its celebrities and viral items, will create.</p><p>Further reading online · <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html" target="_blank" rel="noopener">Amazon DynamoDB · Partition key design</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>NoSQL services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Key-value / document</td><td>Amazon DynamoDB</td><td>Azure Cosmos DB</td><td>Firestore, Bigtable</td></tr><tr><td>MongoDB-compatible</td><td>Amazon DocumentDB</td><td>Cosmos DB for MongoDB</td><td>Firestore with MongoDB compatibility</td></tr><tr><td>Wide-column</td><td>Amazon Keyspaces (Cassandra)</td><td>Cosmos DB for Apache Cassandra</td><td>Bigtable</td></tr><tr><td>Graph</td><td>Amazon Neptune</td><td>Cosmos DB for Apache Gremlin</td><td>Spanner Graph</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Using a low-cardinality key such as country or date.</b> Traffic piles onto a few partitions. Use IDs, or add a suffix to spread hot keys.</li><li><b>Designing tables like a relational schema.</b> Joins are not available. Start from access patterns.</li><li><b>Scanning the whole table for a query.</b> Scans read everything and cost a lot. Add a key or index.</li><li><b>Assuming reads are always up to date.</b> Default reads may be eventually consistent. Ask for strong reads when needed.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write down access patterns before creating tables.</li><li>Choose keys with many distinct, evenly used values.</li><li>Turn on point-in-time recovery and multi-zone replication (default on most services).</li><li>Pick relational when you need flexible queries and joins; NoSQL when you need predictable key access at scale.</li></ol>`
    }
  ],
  recap: [
    "NoSQL databases partition data by a key; each partition has limits.",
    "Hot partitions come from low-cardinality or popular keys.",
    "Design tables from access patterns, not entities.",
    "Choose strong or eventual consistency per read when offered."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "nosql-math",
      title: "Spread the load",
      instructions: `<p>3,000 requests per second spread evenly over 6 partitions. How many requests per second does each partition serve?</p>`,
      unit: "requests/s",
      answer: 500,
      range: [499.99, 500.01],
      steps: "3,000 ÷ 6 = 500.",
      hint: "Divide requests by partitions."
    },
    {
      kind: "scenario",
      type: "order",
      id: "nosql-order",
      title: "Design a NoSQL table",
      instructions: "<p>Order the steps.</p>",
      items: [
        "List every access pattern the app needs",
        "Pick a high-cardinality partition key",
        "Choose capacity mode, consistency and backups",
        "Load test with realistic key distribution"
      ],
      hint: "Access patterns come first.",
      explain: "Patterns → key → sort keys and indexes → realistic test."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "nosql-key",
      title: "Pick a partition key",
      instructions: `<p>An orders table gets thousands of writes per second. Which partition key is best?</p>`,
      options: [
        {
          text: "Order date",
          why: "All of today’s writes hit one partition."
        },
        {
          text: "Customer country",
          why: "Only a few values; big countries become hot."
        },
        {
          text: "Order ID",
          why: "Correct. Many distinct values spread evenly."
        }
      ],
      answer: 2,
      hint: "Look for many distinct, evenly used values."
    }
  ],
  quiz: [
    {
      q: "What causes a hot partition?",
      options: ["Too much traffic on one key or a few keys", "Too many partitions", "Encryption"],
      answer: 0,
      explain: "Uneven keys concentrate load."
    },
    {
      q: "How should you design NoSQL tables?",
      options: ["From access patterns", "Exactly like relational tables", "Randomly"],
      answer: 0,
      explain: "Shape keys to answer each query directly."
    },
    {
      q: "What does on-demand (per-request) capacity mode suit best?",
      options: ["Unpredictable or spiky traffic", "Perfectly flat traffic only", "Offline backups"],
      answer: 0,
      explain: "You pay per request with no capacity planning."
    },
    {
      q: "Which read might return slightly stale data?",
      options: ["Eventually consistent", "Strongly consistent", "Neither"],
      answer: 0,
      explain: "Eventual reads trade freshness for cost."
    },
    {
      q: "What does turning on point-in-time recovery give you?",
      options: ["Restore the table to any second in a recent window", "Faster reads", "Free egress"],
      answer: 0,
      explain: "It protects against bad writes and deletes."
    },
    {
      q: "Which is Google Cloud’s wide-column database?",
      options: ["Bigtable", "DynamoDB", "Cosmos DB"],
      answer: 0,
      explain: "Bigtable is wide-column."
    },
    {
      q: "When is a relational database often the better choice?",
      options: ["When you need flexible queries and joins", "Never", "Only for images"],
      answer: 0,
      explain: "SQL shines for ad-hoc queries and relationships."
    }
  ],
  project: {
    id: "nosql-project",
    title: "Design a leaderboard",
    kind: "decision",
    instructions: `<p>A game needs: get a player’s profile by ID, update scores thousands of times per second, and show the global top 100 every few seconds. Design the keys.</p>`,
    prompts: [
      {
        label: "What keys, indexes or extra components would you use?",
        rows: 4
      },
      {
        label: "How would you test for hot partitions?",
        rows: 3
      }
    ],
    checklist: [
      "I used a high-cardinality key for profiles.",
      "I handled the top-100 query without scanning.",
      "I tested realistic traffic."
    ],
    model: `<p>Store profiles with player ID as the partition key. Do not query the top 100 by scanning; maintain it separately, for example in a sorted set in a managed Redis cache updated on each score change, or in a sharded “leaderboard” partition that is aggregated every few seconds. Load test with realistic skew, including a few very active players, and watch per-partition throttling metrics.</p>`,
    hint: "A global top-100 cannot come from one hot key.",
    stretch: ["How would you show a weekly leaderboard per country?"]
  }
});
