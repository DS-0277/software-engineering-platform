(function () {
  var chat = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 220, y: 160, label: 'Chat API' },
      { id: 'db', type: 'db', x: 440, y: 160, label: 'Messages DB' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var sharded = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 200, y: 160, label: 'Chat API' },
      { id: 'router', type: 'gateway', x: 380, y: 160, label: 'Shard router' },
      { id: 's1', type: 'db', x: 580, y: 60, label: 'Shard 1' },
      { id: 's2', type: 'db', x: 580, y: 160, label: 'Shard 2' },
      { id: 's3', type: 'db', x: 580, y: 260, label: 'Shard 3' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'router' }, { from: 'router', to: 's1' }, { from: 'router', to: 's2' }, { from: 'router', to: 's3' }]
  };

  window.LESSONS.push({
    id: 'sharding',
    title: 'Partitioning and Sharding',
    summary: 'Splitting data across machines when one is not enough: range versus hash partitioning, choosing a shard key, hot spots, and queries that must ask every shard.',
    sections: [
      {
        heading: 'When one machine is not enough',
        html: `
          <p>Replication copies all data to every node, so it scales reads but not writes or storage. When writes or data size outgrow one machine, the data is <b>partitioned</b> (sharded): each shard holds a slice and takes the writes for that slice. Ten shards give roughly ten times the write capacity and storage.</p>
          <p>Each shard is usually replicated too, so a sharded database is a grid: shards across, replicas down.</p>`
      },
      {
        heading: 'Range or hash',
        html: `
          <ul>
            <li><b>Range partitioning:</b> keys A-F on shard 1, G-M on shard 2, and so on, or by date. Range queries ("all orders in March") hit one or few shards. But sequential keys (timestamps, increasing ids) all land on the last shard: a <b>hot spot</b>.</li>
            <li><b>Hash partitioning:</b> shard = hash(key). Spreads keys evenly, even sequential ones. Range queries must ask every shard.</li>
          </ul>
          <p>Many systems combine them: hash on one part of the key to pick the shard, sort by another part within it (for example, hash by user, sort by time).</p>`
      },
      {
        heading: 'Explore shards',
        html: `
          <p>Step through the scene: keys landing on shards, a bad shard key that makes one shard hot, a better key, and a query that has to ask every shard.</p>`
      },
      {
        heading: 'Choosing a shard key',
        html: `
          <p>The <b>shard key</b> is the most important decision in a sharded system, and the hardest to change. A good key:</p>
          <ul>
            <li>Has <b>many distinct values</b> (high cardinality), so data can spread.</li>
            <li>Spreads <b>traffic</b> evenly, not just data; no single value gets a huge share.</li>
            <li>Matches the <b>main query</b>, so most requests go to one shard.</li>
          </ul>
          <p>For a chat app, <code>conversation_id</code> keeps each conversation on one shard (loading a chat is one query) and spreads well. <code>sender_id</code> would scatter a conversation across shards; <code>created_date</code> would put all of today's messages on one shard.</p>
          <p><b>Secondary lookups</b> (find messages by sender) then need either a query to every shard (scatter-gather) or a separate index partitioned by that other key, kept in sync.</p>`,
        tip: 'Celebrity keys break even good shard keys. Plan for the one user, tenant or product that is a thousand times bigger than average.'
      }
    ],
    mistakes: [
      'Sharding by a timestamp or increasing id, so all new writes hit one shard.',
      'Choosing a shard key that does not match the main query, so every request fans out.',
      'Sharding too early, when one machine with replicas would do for years.',
      'Forgetting that cross-shard joins and transactions become hard.'
    ],
    recap: [
      'Sharding splits data so writes and storage scale out.',
      'Range partitioning keeps ranges together but risks hot spots.',
      'Hash partitioning spreads load but scatters ranges.',
      'A good shard key has many values, spreads traffic, and matches the main query.',
      'Other lookups need scatter-gather or a separate index.'
    ],
    exercises: [
      {
        id: 'shd-design',
        kind: 'design',
        title: 'Shard the chat database',
        instructions: '<p>One messages database can no longer keep up. Put a <b>shard router</b> (gateway) between the Chat API and <b>three</b> database shards. The router will send each message to the shard that owns its <code>conversation_id</code>.</p>',
        palette: ['client', 'service', 'gateway', 'db', 'cache'],
        starter: chat,
        rubric: [
          { text: 'API → router → shards', path: ['service', 'gateway', 'db'], why: 'All queries go through the router.' },
          { text: 'At least three shards', has: 'db', min: 3, why: 'Spread the writes.' },
          { text: 'The API does not talk to a database directly', noEdge: ['service', 'db'], why: 'The router decides the shard.' },
          { text: 'Users still reach the Chat API', path: ['client', 'service'], why: 'Keep the entry path.' }
        ],
        reference: sharded,
        referenceNote: '<p>Each conversation lives on one shard, so opening a chat is a single-shard query, and millions of conversations spread evenly.</p>',
        hint: 'Delete the arrow from the API straight to the old database.'
      },
      {
        id: 'shd-hot',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is shard 4 on fire?',
        instructions: '<p>An events table is range-partitioned by <code>created_at</code> into monthly shards. Shard 4 (this month) is at 100% CPU; the other 11 are idle. Why, and what would fix it?</p>',
        options: [
          { text: 'Shard 4 has bad hardware; replace it.', why: 'Any shard holding "now" would be hot.' },
          { text: 'All new writes have recent timestamps, so they all land on the current month\'s shard. Partition by a hash of another key (e.g. device id) and sort by time inside each shard.', why: 'Yes. Sequential keys make a moving hot spot.' },
          { text: 'Add an index on created_at.', why: 'Adds work to the same shard.' },
          { text: 'Add a cache.', why: 'Writes are the problem.' }
        ],
        answer: 1,
        hint: 'Where does every new row go?'
      }
    ],
    quiz: [
      { q: 'Sharding mainly scales…', options: ['Writes and storage', 'Only reads', 'DNS', 'Latency of a single read'], answer: 0, explain: 'Replication scales reads.' },
      { q: 'Range partitioning by timestamp often causes…', options: ['A hot spot on the newest shard', 'Perfect balance', 'Lost data', 'Slow DNS'], answer: 0, explain: 'All new data is "now".' },
      { q: 'Hash partitioning makes which query expensive?', options: ['A range query across keys', 'A lookup by the shard key', 'A single write', 'A health check'], answer: 0, explain: 'Adjacent keys are scattered.' },
      { q: 'A good shard key…', options: ['Has many values, spreads traffic and matches the main query', 'Is always a timestamp', 'Has 3 values', 'Changes often'], answer: 0, explain: 'All three matter.' },
      { q: 'Looking up by a field that is not the shard key needs…', options: ['Scatter-gather or a separate index', 'Nothing special', 'A bigger shard', 'A CDN'], answer: 0, explain: 'Otherwise you do not know the shard.' }
    ],
    project: {
      id: 'shd-project',
      kind: 'decision',
      title: 'Shard a multi-tenant SaaS',
      instructions: '<p>A B2B project tool has 20,000 customer companies (tenants). Most have 5-50 users; three have 40,000 users each. Data is growing past one database. Plan the sharding.</p>',
      prompts: [
        { label: 'Shard key and why', rows: 2 },
        { label: 'How the three giant tenants are handled', rows: 3 },
        { label: 'Queries that cross shards and how they are served', rows: 2 }
      ],
      checklist: [
        'tenant_id as the shard key so each tenant\'s queries hit one shard.',
        'A directory (lookup table) mapping tenants to shards, so tenants can be moved.',
        'Giant tenants on dedicated shards, or split by project inside them.',
        'Cross-tenant reporting served from a separate analytics copy.'
      ],
      model: `<ul>
        <li><b>Key:</b> tenant_id, mapped through a directory table, so a tenant can be moved between shards without changing the hashing.</li>
        <li><b>Giants:</b> each gets its own shard; if one outgrows that, split it by project_id inside.</li>
        <li><b>Cross-shard:</b> internal admin reports read a nightly-loaded analytics warehouse, never the live shards.</li>
      </ul>`,
      hint: 'Small tenants pack together; giants need their own space.'
    }
  });
})();
