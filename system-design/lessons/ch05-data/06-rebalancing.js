(function () {
  window.LESSONS.push({
    id: 'rebalancing',
    title: 'Rebalancing',
    summary: 'Moving data when shards are added, removed or uneven: fixed numbers of partitions, splitting partitions as they grow, consistent hashing with virtual nodes, and doing it without an outage.',
    sections: [
      {
        heading: 'Data has to move',
        html: `
          <p>Shards fill up, traffic grows, machines die. <b>Rebalancing</b> moves data so the load is even again. It must:</p>
          <ul>
            <li>Move as little data as possible (moving data costs network, disk and time).</li>
            <li>Keep serving reads and writes while it happens.</li>
            <li>End with load spread fairly.</li>
          </ul>
          <p>You already met the worst way in Chapter 4: <code>hash mod N</code> moves almost everything when N changes. Here are the ways real systems do it.</p>`
      },
      {
        heading: 'Watch partitions move',
        html: `
          <p>Step through three approaches. Count how much data moves in each, compared with naive hashing.</p>`
      },
      {
        heading: 'Three approaches',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>How it works</th><th>Trade-off</th></tr>
            <tr><td><b>Fixed partitions</b></td><td>Create many more partitions than nodes up front (say 1,000 for 10 nodes). Keys map to partitions forever; a new node takes whole partitions from the others.</td><td>Simple and predictable. You must guess the partition count; too few limits growth, too many adds overhead.</td></tr>
            <tr><td><b>Dynamic splitting</b></td><td>When a partition grows past a size, split it in two; merge small neighbours. Common with range partitioning.</td><td>Adapts to data. Splits and moves need care; a new empty system starts with one partition (pre-split it).</td></tr>
            <tr><td><b>Consistent hashing + virtual nodes</b></td><td>Each node owns many small ranges on a ring; a new node takes small slices from everyone.</td><td>Moves about 1/N of data; widely used in caches and leaderless stores.</td></tr>
          </table>
          <p>All three keep a <b>routing map</b> (which partition lives where) that clients or a router read. Some systems store it in a coordination service; others gossip it between nodes.</p>`
      },
      {
        heading: 'Rebalancing safely',
        html: `
          <ul>
            <li><b>Copy, then switch:</b> copy the partition to its new node while the old one keeps serving, catch up on changes made during the copy, then flip the routing map.</li>
            <li><b>Throttle:</b> limit how fast data moves so customer traffic does not suffer.</li>
            <li><b>Humans in the loop:</b> fully automatic rebalancing can make a bad day worse (a slow node is declared dead, its data moves, the extra load slows the others). Many teams let the system propose a plan and have a person approve it.</li>
          </ul>`,
        tip: 'Rebalance before you need to. Moving data off a shard that is already at 100% makes it slower still.'
      }
    ],
    mistakes: [
      'Using hash mod N for a store that will grow.',
      'Creating exactly as many partitions as nodes, so growth means re-partitioning everything.',
      'Letting automatic rebalancing kick in during an overload and making it worse.',
      'Moving data at full speed during peak traffic.'
    ],
    recap: [
      'Rebalancing moves data to even out load while staying online.',
      'Fixed partitions: many more partitions than nodes; move whole partitions.',
      'Dynamic splitting: split partitions as they grow.',
      'Consistent hashing with virtual nodes moves about 1/N of data.',
      'Copy, catch up, switch; throttle; keep humans in the loop.'
    ],
    exercises: [
      {
        id: 'reb-move',
        kind: 'estimate',
        title: 'Partitions to move',
        instructions: '<p>A store has 1,200 fixed partitions spread evenly over 8 nodes. You add 2 nodes and rebalance evenly. How many partitions move to the new nodes?</p>',
        answer: 240,
        tolerance: 0,
        unit: 'partitions',
        steps: 'After: 1,200 ÷ 10 = 120 per node. The 2 new nodes take 120 each = <b>240</b> partitions. Nothing else moves.',
        hint: 'What does each node hold after?'
      },
      {
        id: 'reb-order',
        kind: 'scenario',
        type: 'order',
        title: 'Move a partition with no downtime',
        instructions: '<p>Order the steps for moving one partition to a new node while it keeps serving traffic.</p>',
        items: ['Start copying the partition\'s data to the new node', 'Keep serving reads and writes from the old node during the copy', 'Replay the changes made during the copy onto the new node', 'Switch the routing map to the new node', 'Delete the old copy after a safety period'],
        hint: 'Copy, catch up, switch, clean up.'
      }
    ],
    quiz: [
      { q: 'Why create many more partitions than nodes?', options: ['So new nodes can take whole partitions without re-hashing keys', 'To use more disk', 'For security', 'To slow writes'], answer: 0, explain: 'Keys never change partition.' },
      { q: 'Dynamic splitting fits best with…', options: ['Range partitioning', 'DNS', 'Object storage only', 'No partitioning'], answer: 0, explain: 'Ranges split at a middle key.' },
      { q: 'Fully automatic rebalancing can be dangerous because…', options: ['It can move data during overload and add load', 'It never moves data', 'It deletes backups', 'It disables replication'], answer: 0, explain: 'A slow node can look dead.' },
      { q: 'Before switching the routing map you should…', options: ['Catch up on changes made during the copy', 'Delete the old copy', 'Restart every node', 'Flush all caches'], answer: 0, explain: 'Otherwise recent writes are missing.' },
      { q: 'Adding a 10th node with consistent hashing moves roughly…', options: ['1/10 of the data', 'All of it', 'Half', 'None'], answer: 0, explain: 'The new node takes its share.' }
    ],
    project: {
      id: 'reb-project',
      kind: 'decision',
      title: 'Plan a growth runbook',
      instructions: '<p>Your key-value store has 6 nodes at 70% disk, and data grows 5% a month. Write the rebalancing plan for the next year.</p>',
      prompts: [
        { label: 'Partitioning scheme and how many partitions', rows: 2 },
        { label: 'When to add nodes, and how many at a time', rows: 2 },
        { label: 'How a move is done safely', rows: 3 }
      ],
      checklist: [
        'A partition count well above the expected node count.',
        'A trigger based on headroom (for example, add nodes at 60-65% disk).',
        'Nodes added one or two at a time, off-peak.',
        'Copy, catch up, switch, with throttling and a person approving.'
      ],
      model: `<ul>
        <li><b>Scheme:</b> 1,024 fixed partitions (enough for 100+ nodes).</li>
        <li><b>When:</b> add 2 nodes now (to reach ~53%), then whenever average disk passes 65%; about every 4-5 months at this growth.</li>
        <li><b>How:</b> one partition at a time, throttled to 20% of network, during low traffic; the system proposes the moves and an engineer approves them; old copies kept 24 hours.</li>
      </ul>`,
      hint: 'Leave headroom: moving data needs spare capacity.'
    }
  });
})();
