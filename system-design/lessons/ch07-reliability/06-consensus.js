(function () {
  window.LESSONS.push({
    id: 'consensus',
    title: 'Consensus and Leader Election',
    summary: 'How a group of machines agrees on one leader or one value despite failures: majorities, leases, Raft at a high level, split brain, and fencing tokens.',
    sections: [
      {
        heading: 'Why agreement is hard',
        html: `
          <p>Many systems need exactly one of something: one database leader, one scheduler running a nightly job, one owner of a lock. With machines that crash and networks that drop messages, a node cannot tell "the leader is dead" from "I cannot reach the leader". If two nodes both decide they are leader, you get <b>split brain</b>: two writers, diverging data.</p>
          <p><b>Consensus</b> algorithms (Raft, Paxos, Zab) solve this. You rarely implement them; you use systems built on them (etcd, ZooKeeper, Consul, managed databases). But you must understand what they promise and cost.</p>`
      },
      {
        heading: 'Watch an election',
        html: `
          <p>Step through a five-node cluster: normal operation, the leader dies, an election, a network split where the minority cannot elect a leader, and an old leader stopped by a fencing token.</p>`
      },
      {
        heading: 'Raft in five ideas',
        html: `
          <ol>
            <li><b>Terms:</b> time is divided into numbered terms; each term has at most one leader.</li>
            <li><b>Heartbeats:</b> the leader sends regular heartbeats. A follower that hears nothing for a random timeout becomes a candidate and asks for votes for a new term.</li>
            <li><b>Majority votes:</b> a candidate needs votes from a majority (3 of 5). Two majorities always overlap, so two leaders cannot win the same term.</li>
            <li><b>Log replication:</b> the leader appends each change to its log and sends it to followers; once a majority have it, it is <b>committed</b>.</li>
            <li><b>Safety:</b> nodes only vote for candidates whose log is at least as up to date as theirs, so committed changes are never lost.</li>
          </ol>
          <p>Consequences: a cluster of <b>5 survives 2 failures</b>, a cluster of 3 survives 1. Even numbers add cost without adding tolerance (4 survives only 1). Every write waits for a majority round trip, so consensus clusters are kept small and close together.</p>`
      },
      {
        heading: 'Leases and fencing',
        html: `
          <p>A <b>lease</b> is a lock with an expiry: "you are leader until 12:00:10; renew before then". If the holder pauses (a long garbage-collection pause, a frozen VM) past its lease, someone else becomes leader. When the old leader wakes up, it may still believe it is in charge.</p>
          <p><b>Fencing tokens</b> fix this. Each new lease comes with a higher number (the term). Every write to storage carries the token, and the storage rejects any write with a token lower than the highest it has seen. The stale leader\'s writes bounce.</p>`,
        tip: 'If you need a lock or a leader across machines, use a consensus-backed service and fencing tokens. A lock in a single Redis without fencing is not safe for correctness.'
      }
    ],
    mistakes: [
      'Running a consensus cluster with an even number of nodes.',
      'Spreading a consensus cluster across distant regions without accepting slow writes.',
      'Trusting a lease without fencing, so a paused node corrupts data.',
      'Building your own leader election with timestamps and hope.'
    ],
    recap: [
      'Consensus lets machines agree on one leader or value despite failures.',
      'Majorities overlap, preventing two leaders in one term.',
      'A cluster of 2f + 1 nodes survives f failures.',
      'Writes are committed once a majority has them.',
      'Leases expire; fencing tokens stop stale leaders.'
    ],
    exercises: [
      {
        id: 'cons-size',
        kind: 'estimate',
        title: 'Cluster size',
        instructions: '<p>A consensus cluster must keep working with any 3 nodes failed. What is the smallest number of nodes?</p>',
        answer: 7,
        tolerance: 0,
        unit: 'nodes',
        steps: 'To survive f failures you need 2f + 1 nodes: 2 × 3 + 1 = <b>7</b>. With 7, the 4 survivors are still a majority.',
        hint: '2f + 1.'
      },
      {
        id: 'cons-split',
        kind: 'scenario',
        type: 'choice',
        title: 'Is this split brain?',
        instructions: '<p>A 5-node cluster is split by a network failure into a group of 2 (including the old leader) and a group of 3. The group of 3 elects a new leader for term 8. The old leader (term 7) keeps accepting writes from clients that can still reach it. What happens to those writes?</p>',
        options: [
          { text: 'They are committed; both sides are fine.', why: 'The old leader cannot reach a majority.' },
          { text: 'They never commit, because the old leader cannot get a majority (only 2 of 5); clients get timeouts, and when the network heals the old leader steps down and discards them.', why: 'Yes. Majorities prevent split brain in Raft.' },
          { text: 'They overwrite the new leader\'s data.', why: 'Committed data requires a majority.' },
          { text: 'The cluster deletes all data.', why: 'No.' }
        ],
        answer: 1,
        hint: 'What does a write need to commit?'
      }
    ],
    quiz: [
      { q: 'A 5-node Raft cluster tolerates how many failed nodes?', options: ['2', '1', '3', '4'], answer: 0, explain: '3 of 5 is still a majority.' },
      { q: 'Split brain means…', options: ['Two nodes both act as leader', 'A cluster has two regions', 'A network is fast', 'Data is sharded'], answer: 0, explain: 'Two writers, diverging data.' },
      { q: 'A fencing token is…', options: ['A rising number storage uses to reject stale leaders', 'A password', 'A TLS certificate', 'A rate limit'], answer: 0, explain: 'Higher token wins.' },
      { q: 'Why avoid 4-node consensus clusters?', options: ['They tolerate only 1 failure, same as 3 nodes', 'They are illegal', 'They are faster', 'They cannot elect leaders'], answer: 0, explain: 'Majority of 4 is 3.' },
      { q: 'A Raft write is committed when…', options: ['A majority of nodes have it', 'The leader has it', 'All nodes have it', 'A client reads it'], answer: 0, explain: 'Majority replication.' }
    ],
    project: {
      id: 'cons-project',
      kind: 'decision',
      title: 'One scheduler, many machines',
      instructions: '<p>A billing job must run exactly once per hour, across 6 scheduler machines in 3 zones (so it survives machine and zone failures). Design how they decide who runs it.</p>',
      prompts: [
        { label: 'How the leader is chosen', rows: 3 },
        { label: 'How a paused or partitioned old leader is prevented from double billing', rows: 3 },
        { label: 'What happens when a zone fails', rows: 2 }
      ],
      checklist: [
        'Uses a consensus-backed lock service (not a home-made one).',
        'Lease with expiry and renewal.',
        'Fencing token checked by the billing store, plus idempotent billing per hour.',
        'Consensus nodes spread across 3 zones.'
      ],
      model: `<ul>
        <li><b>Leader:</b> schedulers compete for a lease in a 3-node etcd cluster (one node per zone); the holder runs the hourly job.</li>
        <li><b>Stale leader:</b> the lease returns a fencing token; billing writes carry it and the database rejects lower tokens. Each run is also keyed by hour (idempotent).</li>
        <li><b>Zone failure:</b> etcd keeps a majority (2 of 3); a scheduler in another zone takes the lease after expiry (~10 s).</li>
      </ul>`,
      hint: 'Lease + fencing + idempotency.'
    }
  });
})();
