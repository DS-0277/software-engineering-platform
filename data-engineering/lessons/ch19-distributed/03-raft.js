// Data Engineering · Chapter 19 · Consensus and Raft
window.LESSONS.push({
  id: "raft",
  title: "Consensus and Raft",
  summary: "How replicated databases agree on one history: leaders, terms, elections, log replication and majority commit in Raft, why clusters have odd sizes, and how placement across zones decides what failures they survive.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Several copies of a database must agree on the order of writes, even when nodes crash and messages are delayed, and must never accept two conflicting histories. Without agreement, a failover can produce two primaries (lesson 18.3). <b>Consensus</b> protocols solve this, and they sit inside etcd, Consul, Kafka's KRaft, CockroachDB, TiDB, YugabyteDB, MongoDB and Spanner.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Raft</b> in brief:</p><ul><li>Time is divided into <b>terms</b>. In each term at most one <b>leader</b> is elected.</li><li>Followers that stop hearing heartbeats become <b>candidates</b> and request votes; a candidate with votes from a <b>majority</b> becomes leader. Each node votes once per term, and only for candidates whose log is at least as up to date as its own.</li><li>The leader appends client writes to its <b>log</b> and replicates entries to followers. An entry is <b>committed</b> once a majority stores it; then it is applied to the state machine (the database).</li></ul><p>Any two majorities overlap, so a new leader always has every committed entry, and a minority can never commit on its own: no split brain.</p><p>In the diorama, break a cluster.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A cluster of n nodes needs ⌊n/2⌋ + 1 to agree and tolerates ⌊(n−1)/2⌋ failures: 3 nodes tolerate 1, 5 tolerate 2. Even sizes add cost without tolerance (4 nodes still tolerate 1).</p><p><b>Placement</b> matters as much as count: with two zones, one zone holds the majority, and losing it stops the cluster. Three zones (or regions) let any one fail. Every write waits for the slowest node in the fastest majority, so cross-region clusters pay round-trip latency (PACELC).</p><p>Reads: serving from the leader is not enough after a partition (a deposed leader may not know). <b>Read index</b> or <b>leader leases</b> make reads linearizable cheaply. Logs are compacted with snapshots. Distributed SQL databases run thousands of Raft groups, one per data range, spreading leaders across nodes. Paxos is the older family of protocols with the same guarantees.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>3 nodes in two zones (2+1), zone A fails: 1 of 3 left, no quorum.</li><li>3 nodes in three zones: zone A fails, 2 of 3, writable.</li><li>3 nodes, two crash: no quorum.</li><li>5 nodes in three zones (2+2+1): survives a zone outage or any two crashes.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Count reachable voters by zone.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>etcd (Kubernetes' store), Consul, HashiCorp Raft, Kafka KRaft controllers, CockroachDB and TiKV (Multi-Raft), YugabyteDB, MongoDB replica sets (Raft-like elections), Patroni using etcd for leader election, Spanner and Chubby (Paxos).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Even cluster sizes.</b></li><li><b>Two-zone placement</b> for a consensus cluster.</li><li><b>Running consensus on overloaded disks</b>, causing election storms.</li><li><b>Assuming leader reads are always fresh.</b></li><li><b>Spreading across distant regions</b> without accepting the latency.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use 3 or 5 voting members.</li><li>Spread them across three failure domains.</li><li>Give them fast, dedicated disks.</li><li>Use linearizable reads where correctness needs them.</li><li>Monitor leader changes and commit latency.</li></ol>`
    }
  ],
  recap: [
    "Raft elects one leader per term by majority vote.",
    "Entries commit when a majority stores them.",
    "Majorities overlap, so committed data survives elections.",
    "n nodes tolerate ⌊(n−1)/2⌋ failures.",
    "Three failure domains let any one fail."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "raft-tolerate",
      title: "Failures tolerated",
      instructions: "<p>How many node failures can a 7-node Raft cluster tolerate while staying writable?</p>",
      unit: "nodes",
      answer: 3,
      range: [3, 3],
      steps: "Majority = 4; 7 − 4 = 3.",
      hint: "n − majority."
    },
    {
      kind: "scenario",
      type: "order",
      id: "raft-write",
      title: "Life of a write",
      instructions: "<p>Order what happens to a write in Raft.</p>",
      items: ["Client sends the write to the leader", "Leader appends it to its log", "Leader replicates the entry to followers", "A majority acknowledges: the entry is committed", "Leader applies it and replies to the client"],
      hint: "Append, replicate, commit, apply.",
      explain: "The client is answered only after a majority stores the entry."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "raft-four",
      title: "Four nodes?",
      instructions: "<p>A team adds a fourth node to a 3-node etcd cluster 'for safety'. What changes?</p>",
      options: [
        { text: "It now tolerates 2 failures", why: "4 − 3 = 1." },
        { text: "Majority rises to 3, so it still tolerates only 1 failure, with more nodes that can fail", why: "Correct. Use 5 for 2 failures." },
        { text: "Writes get faster", why: "More acks are needed." }
      ],
      answer: 1,
      hint: "Compute the majority."
    }
  ],
  quiz: [
    { q: "In Raft, an entry is committed when:", options: ["The leader stores it", "All nodes store it", "A majority stores it"], answer: 2, explain: "Majority." },
    { q: "Why can't a minority partition elect a leader?", options: ["It lacks a majority of votes", "It has no disks", "It is too slow"], answer: 0, explain: "Prevents split brain." },
    { q: "A 5-node cluster tolerates:", options: ["1 failure", "4 failures", "2 failures"], answer: 2, explain: "Majority 3." },
    { q: "Why three zones?", options: ["It is cheaper", "Raft requires exactly three", "Any one zone can fail with a majority left"], answer: 2, explain: "Placement." },
    { q: "Terms in Raft are:", options: ["Election periods with at most one leader", "Log entries", "Tables"], answer: 0, explain: "Logical time." },
    { q: "Which uses Raft?", options: ["Parquet", "dbt", "etcd"], answer: 2, explain: "Also CockroachDB, KRaft." }
  ],
  project: {
    id: "raft-project",
    title: "Place a distributed SQL cluster",
    kind: "decision",
    instructions: "<p>A CockroachDB-style cluster must survive a full region outage. Users are in EU (60%), US (30%) and APAC (10%). Writes need under 100 ms. Choose regions, replica counts and placement, and explain write latency.</p>",
    prompts: [
      { label: "Regions, replicas and leaseholders.", rows: 4 },
      { label: "Latency and failure behaviour.", rows: 4 }
    ],
    checklist: ["Three or more regions.", "5 replicas for region survival.", "Leaseholders near users.", "Latency estimate.", "Behaviour when a region fails."],
    model: "<p>Regions: eu-west, eu-central, us-east (plus APAC read replicas/non-voting). Region survival: 5 voting replicas spread 2+2+1 so any region can fail. Home rows by user region (regional-by-row tables) so leaseholders sit near users: EU writes need a majority, reachable within the two EU regions (~20 ms); US writes need one EU region (~80 ms). APAC reads from non-voting replicas (follower reads, slightly stale). If an EU region fails, the other EU region plus us-east keep a majority; latency for EU rises.</p>",
    hint: "Majority within the nearest regions.",
    stretch: ["When would you accept zone survival only, for lower latency?"]
  }
});
