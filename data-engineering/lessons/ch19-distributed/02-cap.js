// Data Engineering · Chapter 19 · CAP, PACELC and consistency models
window.LESSONS.push({
  id: "cap",
  title: "CAP, PACELC and consistency models",
  summary: "What distributed databases can promise during network partitions and in normal operation: the CAP and PACELC trade-offs, strong and eventual consistency, quorums, and conflict resolution with last-write-wins and CRDTs.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company runs its database in two regions. The link between them fails. A customer withdraws money in Europe while the same account is debited in the US. Should the US side refuse, or accept and sort it out later? There is no option that keeps both sides working <i>and</i> perfectly consistent. Every distributed database makes this choice, and you should know which one yours makes.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The <b>CAP theorem</b>: when a network <b>P</b>artition separates nodes, a system must choose between <b>C</b>onsistency (every read sees the latest write; the minority side refuses) and <b>A</b>vailability (every side keeps answering, possibly with stale or conflicting data).</p><p><b>PACELC</b> adds the normal case: <b>E</b>lse (no partition), choose between <b>L</b>atency and <b>C</b>onsistency. Strong consistency across regions costs a cross-region round trip on every write.</p><ul><li><b>PC/EC</b> systems: Spanner, CockroachDB, etcd (consensus; chapter 19.3).</li><li><b>PA/EL</b> systems: Cassandra, DynamoDB (default), Riak: fast and available, eventually consistent.</li></ul><p>Choose per data type: money and inventory counts need consistency; carts, likes and presence can merge.</p><p>In the diorama, choose for balances and carts.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Consistency models</b>, strongest first: linearizable (behaves like one copy), sequential, causal, read-your-writes and monotonic reads, eventual (replicas converge if writes stop).</p><p><b>Quorums</b> in leaderless stores: with N replicas, writes to W and reads from R; if R + W &gt; N, a read overlaps the latest write (Cassandra QUORUM, chapter 11). Tunable per query.</p><p><b>Conflict resolution</b> when both sides accepted writes: <b>last-write-wins</b> (by timestamp; silently drops one), application merge, or <b>CRDTs</b> (conflict-free replicated data types: counters, sets, maps) that merge mathematically without loss. Version vectors detect concurrent updates. Some operations cannot be merged after the fact (paying out cash), which is why they need CP.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Balances AP with last-write-wins: €150 paid from €100.</li><li>Carts CP: US shoppers get errors for 10 minutes.</li><li>Carts AP with last-write-wins: the phone disappears.</li><li>Balances CP, carts AP with merge: correct, at the price of 85 ms balance writes every day (PACELC).</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Detect divergent version histories.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Google Spanner (TrueTime, external consistency), CockroachDB, YugabyteDB, TiDB; Cassandra and ScyllaDB (tunable consistency), DynamoDB (eventually or strongly consistent reads, global tables with last-writer-wins), Azure Cosmos DB (five consistency levels), Riak and Redis Enterprise active-active (CRDTs), Automerge and Yjs (CRDT libraries).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Believing a system is "CA"</b>: partitions happen.</li><li><b>Eventual consistency for money.</b></li><li><b>Last-write-wins</b> where updates should merge.</li><li><b>Ignoring the latency cost</b> of strong consistency.</li><li><b>Unknown defaults</b>: not checking a database's actual guarantees.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Decide consistency per data type.</li><li>Use CP stores for invariants (balances, stock).</li><li>Use mergeable data types for collaborative and high-availability data.</li><li>Know your database's consistency defaults.</li><li>Measure the latency cost of cross-region consistency.</li></ol>`
    }
  ],
  recap: [
    "During a partition, choose consistency or availability.",
    "PACELC: otherwise, choose latency or consistency.",
    "Quorums with R + W > N give overlapping reads and writes.",
    "Last-write-wins loses data; CRDTs merge.",
    "Choose per data type."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "cap-quorum",
      title: "Quorum sizes",
      instructions: "<p>A store keeps N = 5 replicas and writes to W = 3. What is the smallest read quorum R that guarantees reads overlap the latest write?</p>",
      unit: "replicas",
      answer: 3,
      range: [3, 3],
      steps: "R + W > N → R > 2 → R = 3.",
      hint: "R + W > N."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "cap-which",
      title: "Consistent or available?",
      instructions: "<p>Choose for each kind of data during a partition.</p>",
      buckets: ["Consistent (CP)", "Available (AP)"],
      items: [
        { text: "Seat reservations on a flight", bucket: "Consistent (CP)", why: "No double booking." },
        { text: "Like counts on posts", bucket: "Available (AP)", why: "Counters merge." },
        { text: "Bank account withdrawals", bucket: "Consistent (CP)", why: "Invariant." },
        { text: "Online/offline presence indicators", bucket: "Available (AP)", why: "Staleness is fine." }
      ],
      hint: "Can it be merged later?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "cap-lww",
      title: "Lost edits",
      instructions: "<p>Two users edit the same document offline; when they reconnect, one user's changes vanish. Which approach fixes it?</p>",
      options: [
        { text: "Use more accurate clocks", why: "LWW still drops one edit." },
        { text: "Use a CRDT or operational merge instead of last-write-wins", why: "Correct. Both edits are kept." },
        { text: "Use a bigger server", why: "Not a capacity issue." }
      ],
      answer: 1,
      hint: "Merge, not overwrite."
    }
  ],
  quiz: [
    { q: "CAP says during a partition you choose:", options: ["Speed or cost", "Consistency or availability", "SQL or NoSQL"], answer: 1, explain: "P is a given." },
    { q: "PACELC adds:", options: ["Price vs capacity", "Latency vs consistency without partitions", "Partition counts"], answer: 1, explain: "Else latency or consistency." },
    { q: "With N=3, W=2, which R guarantees overlap?", options: ["1", "0", "2"], answer: 2, explain: "R + W > N." },
    { q: "Last-write-wins can:", options: ["Never lose data", "Merge sets", "Silently lose concurrent updates"], answer: 2, explain: "One side is dropped." },
    { q: "A CRDT is:", options: ["A backup format", "A data type that merges without conflicts", "An index type"], answer: 1, explain: "Counters, sets." },
    { q: "Which is a PC/EC system?", options: ["Cassandra (default)", "Riak", "Spanner"], answer: 2, explain: "Consensus-based." }
  ],
  project: {
    id: "cap-project",
    title: "Consistency choices for a ticketing platform",
    kind: "decision",
    instructions: "<p>A concert ticketing site runs in three regions. Data: seat inventory, user carts, user profiles, view counts, and payment records. Choose a consistency model and store for each, and explain the latency costs.</p>",
    prompts: [
      { label: "Per data type: model and store.", rows: 5 },
      { label: "Latency impact and how to hide it.", rows: 3 }
    ],
    checklist: ["Seats: strongly consistent.", "Payments: consistent and durable.", "Carts: available with merge.", "View counts: eventual counters.", "Latency mitigations."],
    model: "<p>Seats: CP, e.g. Spanner/CockroachDB with rows homed in the event's region (writes local to that region, fast for most buyers). Payments: CP in the same store; idempotency keys. Carts: AP, multi-region with set-merge (DynamoDB global table storing items as a map, or CRDT). Profiles: single-home region with read replicas elsewhere (read-your-writes via home routing). View counts: eventual counters (CRDT/aggregated stream). Latency: home data near its users, hold seats with short reservations, async confirmation emails.</p>",
    hint: "Invariants need consensus; everything else can relax.",
    stretch: ["How does a short seat hold reduce contention?"]
  }
});
