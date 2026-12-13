(function () {
  window.LESSONS.push({
    id: 'distributed-cache',
    title: 'Distributed Caches',
    summary: 'When one cache node is not enough: partitioning keys across a cluster, consistent hashing so adding a node moves few keys, replication, and the hot-key problem.',
    sections: [
      {
        heading: 'Many nodes, one cache',
        html: `
          <p>One cache node holds tens of GB and serves perhaps 100,000 operations per second. Past that, the cache becomes a <b>cluster</b>: keys are <b>partitioned</b> (sharded) across nodes, so each node holds part of the data and takes part of the traffic. Every client must agree which node owns which key.</p>
          <p>The naive way is <code>node = hash(key) mod N</code>. It spreads keys evenly, but when N changes (a node is added or dies), almost every key maps to a different node. The whole cache goes cold at once and the database is flooded.</p>`
      },
      {
        heading: 'Consistent hashing on a ring',
        html: `
          <p><b>Consistent hashing</b> places nodes and keys on the same circle (the "ring") of hash values. A key belongs to the first node clockwise from it. When a node is added, it takes over only the keys between it and its neighbour; everything else stays put. Adding the 5th node moves about 1/5 of the keys instead of about 4/5.</p>
          <p>Each physical node is usually placed on the ring many times as <b>virtual nodes</b>, so its share is even and a failed node's keys spread across all the others instead of landing on one neighbour.</p>
          <p>Step through the ring below.</p>`
      },
      {
        heading: 'Replication and failure',
        html: `
          <p>A cache node can die. Options:</p>
          <ul>
            <li><b>No replication:</b> its keys simply miss and reload from the database. Fine if the database can absorb one node's share of misses.</li>
            <li><b>Replicas:</b> each partition has a primary and one or more replicas that take over. Needed when a cold partition would hurt (sessions, rate-limit counters, or a database that cannot take the misses).</li>
          </ul>
          <p>Remember that a cache is usually <b>not the source of truth</b>. Losing it should cost speed, not data.</p>`
      },
      {
        heading: 'Hot keys',
        html: `
          <p>Partitioning spreads <i>keys</i>, not <i>traffic</i>. If one key (a celebrity profile, a viral video, the home page) gets 200,000 reads per second, the one node that owns it melts while others idle. Fixes:</p>
          <ul>
            <li><b>Local cache in front:</b> each app server keeps the hottest keys in memory for a second or two.</li>
            <li><b>Key replication:</b> store copies under several keys (<code>home#1</code> … <code>home#8</code>) on different nodes and read a random one.</li>
            <li><b>Detect and react:</b> track per-key request rates and promote hot keys automatically.</li>
          </ul>`,
        tip: 'Plan cluster changes like deployments: add nodes one at a time, at quiet hours, and watch the database while keys move.'
      }
    ],
    mistakes: [
      'Using hash mod N, so any change to the node count empties the whole cache.',
      'Ignoring hot keys because "the cluster has plenty of capacity".',
      'Treating the cache as the only copy of important data.',
      'Adding many nodes at once during peak traffic.'
    ],
    recap: [
      'A cache cluster partitions keys across nodes.',
      'hash mod N moves almost every key when N changes; consistent hashing moves about 1/N.',
      'Virtual nodes even out shares and spread a failed node\'s load.',
      'Replicate partitions when a cold partition would hurt.',
      'Hot keys need local caching or key replication.'
    ],
    exercises: [
      {
        id: 'dc-moved',
        kind: 'estimate',
        title: 'Keys moved',
        instructions: '<p>A cache cluster of 9 nodes uses consistent hashing and holds 90 million keys evenly. You add a 10th node. Roughly how many million keys move?</p>',
        answer: 9,
        range: [8, 10],
        unit: 'million keys',
        steps: 'The new node takes about 1/10 of all keys: <b>9 million</b>. With hash mod N, about 90% (81 million) would have moved.',
        hint: 'The new node ends up with its fair share.'
      },
      {
        id: 'dc-hot',
        kind: 'scenario',
        type: 'choice',
        title: 'One node melts',
        instructions: '<p>A 12-node cache cluster is at 15% CPU on average, but one node is at 100% and timing out. Its traffic is almost all reads of one key: the home page of a viral livestream. Best fix?</p>',
        options: [
          { text: 'Add 12 more nodes.', why: 'The key still lives on one node.' },
          { text: 'Cache that key in each app server\'s memory for 1-2 seconds, and/or replicate it under several keys on different nodes.', why: 'Yes. Spread the one key\'s traffic instead of the keys.' },
          { text: 'Increase the TTL.', why: 'Hits still go to the same node.' },
          { text: 'Switch to hash mod N.', why: 'One key still maps to one node.' }
        ],
        answer: 1,
        hint: 'The problem is one key, not many.'
      }
    ],
    quiz: [
      { q: 'With hash mod N, adding one node to 10 moves about…', options: ['10% of keys', '50%', '90%', '0%'], answer: 2, explain: 'Almost every key maps somewhere new.' },
      { q: 'Consistent hashing assigns a key to…', options: ['The first node clockwise on the ring', 'A random node', 'The biggest node', 'Every node'], answer: 0, explain: 'Adding a node only steals its neighbour\'s range.' },
      { q: 'Virtual nodes help by…', options: ['Evening out shares and spreading a failed node\'s keys', 'Making keys smaller', 'Encrypting data', 'Removing replication'], answer: 0, explain: 'Many small ranges per node.' },
      { q: 'A hot key is a problem because…', options: ['Partitioning spreads keys, not traffic; one node gets all of it', 'It uses too much disk', 'It cannot be cached', 'It breaks TLS'], answer: 0, explain: 'Spread the key\'s reads.' },
      { q: 'If a cache node dies without replicas…', options: ['Its keys miss and reload from the database', 'Data is lost forever', 'The cluster stops', 'Users are logged out always'], answer: 0, explain: 'The cache is not the source of truth.' }
    ],
    project: {
      id: 'dc-project',
      kind: 'decision',
      title: 'Design a cache cluster',
      instructions: '<p>A social app needs to cache 400 GB of profile and post data, serving 600,000 reads per second at peak. Each node has 64 GB usable memory and handles about 100,000 operations per second. Design the cluster.</p>',
      prompts: [
        { label: 'Number of nodes and why', rows: 2 },
        { label: 'Partitioning and replication', rows: 3 },
        { label: 'Hot keys and growth', rows: 3 }
      ],
      checklist: [
        'Node count covers both memory and throughput, with headroom.',
        'Consistent hashing with virtual nodes.',
        'A replication choice justified by what a cold partition would do to the database.',
        'A plan for celebrity / viral keys.'
      ],
      model: `<ul>
        <li><b>Nodes:</b> memory needs 400 ÷ 64 ≈ 7; throughput needs 600k ÷ (100k × 0.6) = 10. Take 12 for headroom and failure.</li>
        <li><b>Partitioning:</b> consistent hashing with ~100 virtual nodes each; one replica per partition in another zone, because a cold 1/12 of the data would send 50k extra reads per second to the database.</li>
        <li><b>Hot keys:</b> 1-second in-process cache on app servers for the top 1,000 keys; celebrity profiles replicated under 8 keys. Grow by adding nodes one at a time off-peak.</li>
      </ul>`,
      hint: 'Check memory and throughput separately; take the larger.'
    }
  });
})();
