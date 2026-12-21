// Data Engineering · Chapter 18 · Replication and failover
window.LESSONS.push({
  id: "replication",
  title: "Replication and failover",
  summary: "Keep databases available through failures: streaming replicas, synchronous versus asynchronous commits, standbys across zones and regions, automatic failover with consensus, fencing and split brain.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A zone outage takes down the primary database. The standby was in the same zone. When it was in another zone, it was asynchronous, and the last few seconds of acknowledged orders vanished. When failover was automatic but naive, the old primary came back after the network healed and both accepted writes. High availability is a set of choices, each closing one of these gaps.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Streaming replication</b> sends WAL from the primary to one or more <b>standbys</b> that replay it continuously. Standbys can serve reads (hot standby) with some lag.</li><li><b>Asynchronous</b>: the primary acknowledges commits before standbys have them. Fast, but a failover can lose the last seconds (RPO &gt; 0).</li><li><b>Synchronous</b>: commits wait until a standby confirms (<code>synchronous_standby_names = 'ANY 1 (…)'</code>). RPO 0, at the cost of commit latency (a cross-zone round trip).</li><li><b>Placement</b>: standbys in other zones survive zone failure; cross-region replicas survive region failure (usually async because of distance).</li><li><b>Failover</b>: promote a standby and redirect clients (DNS, virtual IP, proxy). Automatic failover cuts downtime from tens of minutes to tens of seconds.</li></ul><p>In the diorama, lose a zone safely.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Automatic failover must answer "is the primary really dead?" without being fooled by a network partition. Robust managers use a <b>consensus</b> store (etcd, Consul, ZooKeeper) with a leader lease across three zones: only the holder of the lease may be primary (chapter 19 explains Raft). The old primary is <b>fenced</b>: it demotes itself when it loses the lease, or is cut off (STONITH). Without this, <b>split brain</b> lets two primaries accept diverging writes.</p><p>After failover, the old primary rejoins as a standby, often with <code>pg_rewind</code>. Clients must reconnect and retry: use connection strings with multiple hosts and <code>target_session_attrs=read-write</code>, or a proxy.</p><p>Managed services package this: RDS Multi-AZ (synchronous standby, ~60 s failover), Aurora (shared storage across 3 zones, ~30 s), Cloud SQL HA and Azure zone-redundant HA. Read replica lag should be monitored and bounded for read-your-writes needs.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Standby in the same zone: lost with the primary; 3 hours to restore.</li><li>Other zone, async, manual: 1,500 commits lost, 20 minutes down.</li><li>Sync, automatic without quorum: no loss, 30 s, but split brain later.</li><li>Sync, consensus and fencing: no loss, 30 s, one primary; commits take 3 ms instead of 1.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Rank replicas as failover candidates by data at risk.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL streaming replication, <code>pg_stat_replication</code>, synchronous_commit, pg_rewind; Patroni with etcd, repmgr, pg_auto_failover, CloudNativePG on Kubernetes; MySQL Group Replication and InnoDB Cluster, Orchestrator; RDS Multi-AZ (including clusters with two readable standbys), Aurora, Cloud SQL HA, Azure zone-redundant HA.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Standbys in the same zone.</b></li><li><b>Async replication with an RPO of zero</b> on paper.</li><li><b>Home-made failover scripts</b> without consensus or fencing.</li><li><b>Never practising failover.</b></li><li><b>Clients that do not reconnect</b> or retry.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Place standbys in other zones.</li><li>Use synchronous replication where RPO must be zero.</li><li>Use a proven failover manager or managed HA.</li><li>Test failover regularly, in production, at quiet times.</li><li>Make clients reconnect and retry safely.</li></ol>`
    }
  ],
  recap: [
    "Standbys replay the primary's WAL continuously.",
    "Async can lose recent commits; sync cannot but adds latency.",
    "Standbys belong in other zones.",
    "Automatic failover needs consensus and fencing.",
    "Practise failover and make clients reconnect."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "replication-loss",
      title: "Commits at risk",
      instructions: "<p>An async standby lags 2 seconds behind a primary handling 800 commits a second. How many acknowledged commits could a failover lose?</p>",
      unit: "commits",
      answer: 1600,
      range: [1600, 1600],
      steps: "2 s × 800 = 1,600 commits.",
      hint: "Lag × rate."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "replication-fail",
      title: "What does each choice protect against?",
      instructions: "<p>Match each design choice to the failure it handles.</p>",
      buckets: ["Zone outage", "Lost recent commits", "Split brain"],
      items: [
        { text: "Standby in another zone", bucket: "Zone outage", why: "Survives the zone." },
        { text: "Synchronous replication", bucket: "Lost recent commits", why: "RPO zero." },
        { text: "Leader lease in etcd with fencing", bucket: "Split brain", why: "Only one primary." },
        { text: "Old primary demotes itself when it loses the lease", bucket: "Split brain", why: "Fencing." }
      ],
      hint: "Location, durability, or coordination?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "replication-region",
      title: "Cross-region replica",
      instructions: "<p>Why is a replica in another region (80 ms away) usually asynchronous?</p>",
      options: [
        { text: "Regions cannot replicate synchronously by law", why: "Not a legal matter." },
        { text: "Async is safer", why: "It can lose data." },
        { text: "Synchronous commits would add at least 80 ms to every transaction", why: "Correct. Accept a small RPO for region failures." }
      ],
      answer: 2,
      hint: "Round-trip time."
    }
  ],
  quiz: [
    { q: "Asynchronous replication can:", options: ["Never lose data", "Lose recent commits on failover", "Double write speed"], answer: 1, explain: "RPO > 0." },
    { q: "Synchronous replication costs:", options: ["Data loss", "Nothing", "Extra commit latency"], answer: 2, explain: "Wait for a standby." },
    { q: "Split brain is:", options: ["A slow replica", "A failed backup", "Two primaries accepting writes"], answer: 2, explain: "Data diverges." },
    { q: "What prevents split brain?", options: ["Consensus with leases and fencing", "More replicas", "Bigger servers"], answer: 0, explain: "Patroni + etcd." },
    { q: "pg_rewind is used to:", options: ["Rejoin an old primary as a standby", "Back up WAL", "Rewind queries"], answer: 0, explain: "After failover." },
    { q: "Where should HA standbys live?", options: ["Another availability zone", "Same rack", "Same server"], answer: 0, explain: "Independent failure." }
  ],
  project: {
    id: "replication-project",
    title: "HA design for a payments database",
    kind: "decision",
    instructions: "<p>A payments database needs RPO 0 within a region, RTO under 1 minute for zone failure, and RPO under 1 minute / RTO under 1 hour for region failure. Self-managed PostgreSQL on Kubernetes or a managed service are both options. Design it.</p>",
    prompts: [
      { label: "Topology and replication modes.", rows: 4 },
      { label: "Failover, clients and testing.", rows: 4 }
    ],
    checklist: ["Sync standby in another zone.", "Async replica in another region.", "Consensus-based failover with fencing.", "Client reconnect/retry.", "Regular failover drills."],
    model: "<p>Primary in zone A, synchronous standbys in B and C with ANY 1 (RPO 0 even if one standby fails); async replica in a second region plus WAL archive there (RPO seconds). Failover: CloudNativePG or Patroni with a 3-zone consensus store, or RDS Multi-AZ cluster; fencing on lease loss. Clients use a multi-host connection string with target_session_attrs=read-write, idempotent payment requests with retry. Region failover is a documented manual promotion (RTO < 1 h). Monthly zone failover drill, twice-yearly region drill.</p>",
    hint: "Zone: sync + automatic. Region: async + practised.",
    stretch: ["How do idempotency keys make retries after failover safe?"]
  }
});
