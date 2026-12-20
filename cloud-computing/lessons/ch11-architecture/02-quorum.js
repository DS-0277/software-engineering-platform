// Cloud Computing · Chapter 11 · Replication, quorums and partitions
window.LESSONS.push({
  id: "quorum",
  title: "Replication, quorums and partitions",
  summary: "Explore when a majority can still accept writes.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A distributed system can lose communication between groups of replicas. In a majority-based consensus system a leader needs acknowledgments from a majority, including itself, to commit under the simplified stable-membership model. Two majorities must overlap.</p>`
    },
    {
      heading: "How it works",
      html: `<p>For N voters a majority is floor(N ÷ 2) + 1. Five voters need three. If two are offline the margin is zero, just enough. A negative margin means the remaining group cannot form a majority. The model assumes all remaining voters can communicate.</p><p><strong>Votes above majority</strong> · Subtract unavailable votes and the majority threshold from all votes.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The <b>CAP theorem</b> says that during a network <b>partition</b> a distributed system must choose between <b>consistency</b> (every read sees the latest write, or gets an error) and <b>availability</b> (every request gets a response, maybe stale). PACELC extends it: even without a partition, there is a trade-off between latency and consistency.</p><p>Consensus algorithms such as <b>Raft</b> and <b>Paxos</b> elect a leader and replicate an ordered log to a majority. They are the heart of etcd (Kubernetes), many managed databases and coordination services. Cloud databases expose these choices: synchronous multi-zone replication inside a region, and asynchronous replication across regions for disaster recovery, or globally consistent databases such as Spanner that use tightly synchronized clocks to commit across regions.</p><p>Odd numbers of voters are common because adding a fourth voter to three does not improve tolerance: 3 voters tolerate 1 failure, and so do 4 (majority 3). Five tolerate 2.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Count configured voters</li><li>Compute the majority threshold</li><li>Count reachable voters in the leader group</li><li>Compare reachable votes with the threshold</li></ol><p>Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Consistency choices in managed databases.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Strongly consistent across regions</td><td>Aurora DSQL, DynamoDB global tables (strong consistency mode)</td><td>Cosmos DB (strong consistency)</td><td>Spanner (multi-region)</td></tr><tr><td>Async cross-region replicas</td><td>Aurora Global Database, RDS cross-region replicas</td><td>Azure SQL geo-replication</td><td>Cloud SQL cross-region replicas</td></tr><tr><td>Tunable consistency</td><td>DynamoDB read consistency per request</td><td>Cosmos DB five consistency levels</td><td>Firestore / Bigtable options</td></tr><tr><td>Coordination service</td><td>Managed etcd inside EKS</td><td>Managed etcd inside AKS</td><td>Managed etcd inside GKE</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Running two voters for “redundancy”.</b> Losing either one stops the majority. Use three or five.</li><li><b>Placing all voters in one zone.</b> One zone failure takes the majority. Spread voters across zones.</li><li><b>Expecting strong consistency from async replicas.</b> Cross-region async replicas lag and can lose recent writes on failover.</li><li><b>Ignoring latency of cross-region consensus.</b> Each commit waits for a distant majority.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use odd voter counts spread across zones.</li><li>Choose per data type: strong consistency for money and inventory, eventual for feeds and counters.</li><li>Measure the write latency of any cross-region consistent design before committing to it.</li></ol>`
    }
  ],
  recap: [
    "Two subsets larger than half cannot be disjoint.",
    "Three votes meet the threshold. Two do not.",
    "Subtract unavailable votes and the majority threshold from all votes to estimate votes above majority.",
    "During a partition you choose consistency or availability; odd voter counts across zones tolerate failures."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "quorum-math",
      title: "Calculate votes above majority",
      instructions: `<p>Voting replicas = 7 · Unavailable voters = 2. Find votes above majority (round to two decimals if needed).</p>`,
      unit: "votes above majority",
      answer: 1,
      range: [0.996, 1.004],
      steps: "Subtract unavailable votes and the majority threshold from all votes. 7-2-floor(7 ÷ 2)-1 ≈ 1 votes above majority.",
      hint: "Subtract unavailable votes and the majority threshold from all votes."
    },
    {
      kind: "scenario",
      type: "order",
      id: "quorum-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Replication, quorums and partitions. Put the earliest action first.</p>`,
      items: [
        "Count configured voters",
        "Compute the majority threshold",
        "Count reachable voters in the leader group",
        "Compare reachable votes with the threshold"
      ],
      hint: "Begin with this step — Count configured voters.",
      explain: "Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "quorum-cap",
      title: "Choose for a partition",
      instructions: `<p>During a network partition, a bank balance service cannot reach the majority. What should it do?</p>`,
      options: [
        {
          text: "Keep accepting withdrawals from both sides",
          why: "Balances could go wrong: two sides could spend the same money."
        },
        {
          text: "Refuse writes on the minority side until the majority returns",
          why: "Correct. Money needs consistency over availability."
        },
        {
          text: "Delete the minority replicas",
          why: "Destroys data and solves nothing."
        }
      ],
      answer: 1,
      hint: "What is worse for a bank: an error or a wrong balance?"
    }
  ],
  quiz: [
    {
      q: "What property do two strict majorities share?",
      options: ["Every voter", "At least one voter", "No members"],
      answer: 1,
      explain: "Two subsets larger than half cannot be disjoint."
    },
    {
      q: "Voting replicas = 7 · Unavailable voters = 3. Find votes above majority (round to two decimals if needed).",
      options: ["0", "1", "-1"],
      answer: 0,
      explain: "Subtract unavailable votes and the majority threshold from all votes. 7-3-floor(7 ÷ 2)-1 ≈ 0 votes above majority."
    },
    {
      q: "Which side can commit in a stable five-voter split of three and two with a functioning leader on the larger side?",
      options: ["The three-voter side", "Both sides", "The two-voter side"],
      answer: 0,
      explain: "Three votes meet the threshold. Two do not."
    },
    {
      q: "In the lesson checklist, what follows “Compute the majority threshold”?",
      options: [
        "Count configured voters",
        "Count reachable voters in the leader group",
        "Compare reachable votes with the threshold"
      ],
      answer: 1,
      explain: "Count configured voters → Compute the majority threshold → Count reachable voters in the leader group → Compare reachable votes with the threshold."
    },
    {
      q: "Why might moving from three voters to four leave fault tolerance unchanged?",
      options: [
        "Majority increases from two to three",
        "Every voter becomes optional",
        "Four voters need only two votes"
      ],
      answer: 0,
      explain: "Both groups can lose one voter while retaining a majority."
    },
    {
      q: "During a partition, CAP says you must choose between…",
      options: ["Consistency and availability", "CPU and memory", "Cost and color"],
      answer: 0,
      explain: "Partitions force the trade-off."
    },
    {
      q: "How many failures do 4 voters tolerate?",
      options: ["1", "2", "3"],
      answer: 0,
      explain: "Majority of 4 is 3, so only 1 can fail."
    },
    {
      q: "Which algorithm does etcd use?",
      options: ["Raft", "Round robin", "MD5"],
      answer: 0,
      explain: "etcd is built on Raft consensus."
    }
  ],
  project: {
    id: "quorum-project",
    title: "Place five voters",
    kind: "decision",
    instructions: `<p>Place five voters across three zones to survive any one zone loss. Explain why 3, 1, 1 is risky.</p>`,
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
    model: `<p>Use 2, 2, 1 so the largest loss leaves three connected voters. Losing the group of three in 3, 1, 1 leaves two, below majority. Test leader replacement during the drill.</p>`,
    hint: "Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads.",
    stretch: [
      "Start with five voters. Remove two and then three. Compare three voters with four when one voter fails."
    ]
  }
});
