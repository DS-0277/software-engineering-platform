(function () {
  var start = {
    nodes: [
      { id: 'apps', type: 'client', x: 20, y: 160, label: 'Applications' },
      { id: 'node', type: 'db', x: 300, y: 160, label: 'One big KV server' }
    ],
    edges: [{ from: 'apps', to: 'node' }]
  };
  var ref = {
    nodes: [
      { id: 'apps', type: 'client', x: 20, y: 180, label: 'Applications' },
      { id: 'coord', type: 'service', x: 220, y: 180, label: 'Coordinators (any node)', props: { replicas: 3 } },
      { id: 'a', type: 'db', x: 460, y: 40, label: 'Node A (ring)' },
      { id: 'b', type: 'db', x: 460, y: 180, label: 'Node B (ring)' },
      { id: 'c', type: 'db', x: 460, y: 320, label: 'Node C (ring)' },
      { id: 'meta', type: 'cache', x: 220, y: 330, label: 'Ring membership (gossip)' }
    ],
    edges: [{ from: 'apps', to: 'coord' }, { from: 'coord', to: 'a' }, { from: 'coord', to: 'b' }, { from: 'coord', to: 'c' }, { from: 'coord', to: 'meta' }]
  };

  window.LESSONS.push({
    id: 'kv-store',
    title: 'Case Study: Distributed Key-Value Store',
    summary: 'Put the data chapter together: a key-value store that partitions keys on a consistent-hashing ring, replicates each key to N nodes, uses tunable quorums, detects failures by gossip, and repairs itself.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> <code>put(key, value)</code>, <code>get(key)</code>, <code>delete(key)</code>; values up to a few hundred KB.</p>
          <p><b>Non-functional:</b> scale to hundreds of nodes and petabytes by adding machines; always writable even when nodes fail (for this design we choose availability, with tunable consistency); single-digit millisecond latency; no single point of failure.</p>`
      },
      {
        heading: 'Partitioning and replication',
        html: `
          <ul>
            <li><b>Consistent hashing</b>: nodes (as many virtual nodes each) sit on a hash ring; a key belongs to the first node clockwise from its hash. Adding a node moves only its neighbours' keys (Chapter 4 and 5 ideas together).</li>
            <li><b>Replication</b>: each key is stored on the next <b>N = 3</b> distinct nodes on the ring, ideally in different zones.</li>
            <li>Any node can act as <b>coordinator</b> for a request: it hashes the key, finds the N replicas and forwards the request.</li>
          </ul>`
      },
      {
        heading: 'Quorums and conflicts',
        html: `
          <p>With N = 3, a write waits for <b>W</b> acknowledgements and a read for <b>R</b> replies. <code>W + R &gt; N</code> (for example W = 2, R = 2) means every read overlaps the latest write. W = 1, R = 1 is fastest but may read stale data.</p>
          <p>Concurrent writes to the same key on different replicas can conflict. Simple stores use last-write-wins by timestamp (may lose an update); richer ones keep <b>version vectors</b> and return both versions for the application to merge. Step through the ring below.</p>`
      },
      {
        heading: 'Failure detection and repair',
        html: `
          <ul>
            <li><b>Gossip</b>: every second each node exchanges heartbeats and membership with a few random peers; a node silent for long enough is <i>suspected</i>, then declared down. No central master needed.</li>
            <li><b>Hinted handoff</b>: if a replica is down during a write, another node keeps the write with a hint and hands it over when the replica returns.</li>
            <li><b>Read repair</b>: a read that sees replicas disagree writes the newest version back to the stale ones.</li>
            <li><b>Anti-entropy</b>: background comparison of replicas (using hash trees) fixes anything the others missed.</li>
          </ul>`
      },
      {
        heading: 'Storage on each node and 10x',
        html: `
          <p>Each node writes to an append-only commit log and an in-memory table, flushing sorted immutable files and compacting them in the background (a log-structured design that makes writes sequential and fast). At 10x: add nodes and let virtual nodes spread the load; watch compaction, hot keys and the time to re-replicate a dead node's data.</p>`
      }
    ],
    mistakes: [
      'Partitioning with hash mod N (everything moves when N changes).',
      'Replicas all in one zone.',
      'Choosing W + R ≤ N and expecting to read your writes.',
      'A central master that must be up for every request.'
    ],
    recap: [
      'Consistent hashing with virtual nodes partitions keys.',
      'N replicas per key on distinct nodes and zones.',
      'Tunable quorums: W + R > N for overlap.',
      'Gossip detects failures; hinted handoff, read repair and anti-entropy heal.',
      'Log-structured storage per node.'
    ],
    exercises: [
      {
        id: 'kvs-design',
        kind: 'design',
        title: 'From one server to a ring',
        instructions: '<p>Replace the single server: applications talk to <b>coordinators</b> (services), which route to at least <b>three storage nodes</b>, and coordinators know ring membership from a small in-memory <b>cache</b> kept up by gossip.</p>',
        palette: ['client', 'lb', 'service', 'db', 'cache', 'stream'],
        starter: start,
        rubric: [
          { text: 'At least three storage nodes', has: 'db', min: 3, why: 'N = 3 replicas need three nodes.' },
          { text: 'Applications go through coordinators', path: ['client', 'service', 'db'], why: 'Coordinators route by key.' },
          { text: 'Applications do not depend on a single node', noEdge: ['client', 'db'], why: 'Go through the coordinators.' },
          { text: 'Coordinators read ring membership', edge: ['service', 'cache'], why: 'Know which nodes own a key.' },
          { text: 'At least 2 coordinators', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single point of failure.' }
        ],
        reference: ref,
        referenceNote: '<p>Any node can coordinate; it hashes the key onto the ring, writes to N = 3 owners and waits for W of them. Membership spreads by gossip.</p>',
        hint: 'Three db nodes, coordinators, membership.'
      },
      {
        id: 'kvs-quorum',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick a quorum',
        instructions: '<p>N = 3. A shopping-cart service wants reads to always see the latest write, and writes to keep working when one replica is down. Which settings?</p>',
        options: [
          { text: 'W = 1, R = 1', why: 'W + R = 2 is not greater than 3: reads may be stale.' },
          { text: 'W = 2, R = 2', why: 'Yes. 2 + 2 > 3 overlaps, and with one replica down both still reach 2.' },
          { text: 'W = 3, R = 1', why: 'Overlaps, but writes fail when any replica is down.' },
          { text: 'W = 3, R = 3', why: 'Any single failure blocks both.' }
        ],
        answer: 1,
        hint: 'W + R > N, and each must be ≤ N − 1 to survive one failure.'
      }
    ],
    quiz: [
      { q: 'With consistent hashing, adding a node moves…', options: ['Only the keys of its ring neighbours', 'Every key', 'No keys', 'Half the keys'], answer: 0, explain: 'About 1/N of the data.' },
      { q: 'N = 3, W = 2, R = 2 guarantees…', options: ['Reads overlap the latest acknowledged write', 'No conflicts ever', 'Single-node latency', 'Nothing'], answer: 0, explain: 'W + R > N.' },
      { q: 'Gossip is used to…', options: ['Spread membership and detect failed nodes', 'Encrypt data', 'Compact files', 'Route DNS'], answer: 0, explain: 'No central master.' },
      { q: 'Hinted handoff…', options: ['Holds writes for a down replica and passes them on later', 'Deletes data', 'Elects a leader', 'Caches reads'], answer: 0, explain: 'Keeps writes available.' },
      { q: 'Last-write-wins conflict resolution…', options: ['Can silently lose a concurrent update', 'Never loses data', 'Needs version vectors', 'Requires a leader'], answer: 0, explain: 'Simple but lossy.' }
    ],
    project: {
      id: 'kvs-project',
      kind: 'decision',
      title: 'Spread the store over two regions',
      instructions: '<p>Customers want the store in two regions, with local reads and writes in each. Explain replication, quorums and conflicts across regions.</p>',
      prompts: [
        { label: 'Replica placement', rows: 3 },
        { label: 'Quorums per request', rows: 3 },
        { label: 'Conflicts and repair', rows: 3 }
      ],
      checklist: [
        'Replicas in both regions (e.g. 3 + 3).',
        'Local quorum for latency; cross-region asynchronous.',
        'Conflict strategy stated (LWW or version vectors).',
        'Repair and failover described.'
      ],
      model: `<ul>
        <li><b>Placement:</b> 3 replicas in each region, spread over zones.</li>
        <li><b>Quorums:</b> "local quorum" (2 of 3 in the caller's region) for reads and writes; replication to the other region is asynchronous, so cross-region reads may be slightly stale.</li>
        <li><b>Conflicts:</b> version vectors for carts (merge items), last-write-wins for simple settings; anti-entropy across regions; if a region fails, clients switch to the other one.</li>
      </ul>`,
      hint: 'Local quorums, asynchronous between regions.'
    }
  });
})();
