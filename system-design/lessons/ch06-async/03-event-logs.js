(function () {
  window.LESSONS.push({
    id: 'event-logs',
    title: 'Event Streaming Logs',
    summary: 'Logs as durable, replayable streams: append-only partitions, offsets, consumer groups, ordering per partition, retention and replay, and how a log differs from a queue.',
    sections: [
      {
        heading: 'A queue that remembers',
        html: `
          <p>A classic queue deletes a message once it is processed. An <b>event log</b> (a streaming platform) keeps every event in an <b>append-only</b> sequence for a <b>retention</b> period (days, weeks, or forever). Consumers do not delete anything; each one just remembers its <b>offset</b>, the position it has read up to.</p>
          <p>That gives powers a queue does not have:</p>
          <ul>
            <li>Many independent consumers read the same events at their own pace.</li>
            <li>A new consumer can start from the beginning and <b>replay</b> history (build a new search index from all past orders).</li>
            <li>After a bug, a consumer can rewind its offset and reprocess.</li>
          </ul>`
      },
      {
        heading: 'Partitions and consumer groups',
        html: `
          <p>One log on one machine cannot hold or serve everything, so a topic is split into <b>partitions</b>. Each event goes to a partition chosen by its <b>key</b> (for example, hash of the order id). Order is guaranteed <b>within a partition</b>, not across the topic.</p>
          <p>A <b>consumer group</b> is a set of instances sharing the work: each partition is read by exactly one instance in the group. Six partitions can keep at most six instances busy; a seventh would sit idle. When an instance joins or leaves, partitions are reassigned: a <b>rebalance</b>.</p>
          <p>Step through the scene below.</p>`
      },
      {
        heading: 'Ordering, keys and lag',
        html: `
          <p>Choose the key so that events that must stay in order share it. All events for one order (Placed, Paid, Shipped) keyed by order id land in one partition, in order. Key by something random and "Shipped" may be processed before "Placed".</p>
          <p>A hot key (one huge customer) makes one partition hot, just like a hot shard. Consumer <b>lag</b> (latest offset minus the group\'s offset) is the number to alert on: it says how far behind a consumer is.</p>
          <table class="tbl">
            <tr><th></th><th>Work queue</th><th>Event log</th></tr>
            <tr><td>After processing</td><td>Message deleted</td><td>Event kept until retention ends</td></tr>
            <tr><td>Many consumers</td><td>Share the messages</td><td>Each group reads everything</td></tr>
            <tr><td>Order</td><td>Roughly FIFO</td><td>Strict per partition</td></tr>
            <tr><td>Replay</td><td>No</td><td>Yes, rewind the offset</td></tr>
          </table>`,
        tip: 'Pick the partition count with growth in mind: it caps how many consumers in a group can work in parallel, and changing it later reshuffles keys.'
      }
    ],
    mistakes: [
      'Expecting global order across a whole topic.',
      'Keying events randomly, so related events are processed out of order.',
      'Running more consumers in a group than there are partitions and wondering why some are idle.',
      'Setting retention too short to replay after a bug is found.'
    ],
    recap: [
      'A log keeps events; consumers track their own offsets.',
      'Many groups can read the same events; history can be replayed.',
      'Topics are split into partitions; order holds per partition.',
      'In a group, each partition has one reader; partitions cap parallelism.',
      'Key events so that related ones share a partition; alert on lag.'
    ],
    exercises: [
      {
        id: 'esl-order',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is ordering lost?',
        instructions: '<p>Order events (Placed, Paid, Shipped) are published to a topic with 12 partitions, keyed by a random UUID per event. The shipping consumer sometimes sees "Shipped" before "Paid". Why, and what is the fix?</p>',
        options: [
          { text: 'The consumer is too slow; add instances.', why: 'More instances do not restore order across partitions.' },
          { text: 'Events of one order land in different partitions, read in parallel. Key events by order id so each order stays in one partition.', why: 'Yes. Order is per partition.' },
          { text: 'Use one partition for everything.', why: 'Restores order but kills parallelism.' },
          { text: 'Increase retention.', why: 'Unrelated.' }
        ],
        answer: 1,
        hint: 'Where is order guaranteed?'
      },
      {
        id: 'esl-idle',
        kind: 'estimate',
        title: 'Idle consumers',
        instructions: '<p>A topic has 8 partitions. A consumer group runs 11 instances. How many instances are idle?</p>',
        answer: 3,
        tolerance: 0,
        unit: 'instances',
        steps: 'Each partition has exactly one reader in the group: 8 busy, <b>3</b> idle (standing by if one fails).',
        hint: 'One reader per partition per group.'
      }
    ],
    quiz: [
      { q: 'In an event log, a consumer\'s progress is stored as…', options: ['An offset', 'A deleted message', 'A lock', 'A cache entry'], answer: 0, explain: 'Its position in each partition.' },
      { q: 'Order is guaranteed…', options: ['Within a partition', 'Across the whole topic', 'Never', 'Only for one consumer group'], answer: 0, explain: 'Key related events together.' },
      { q: 'A new service can build its data from history by…', options: ['Replaying the log from the beginning', 'Asking every service', 'Copying a cache', 'It cannot'], answer: 0, explain: 'Retention makes replay possible.' },
      { q: 'With 6 partitions, the useful maximum consumers in one group is…', options: ['6', '1', '12', 'Unlimited'], answer: 0, explain: 'One reader per partition.' },
      { q: 'Consumer lag measures…', options: ['How far behind the latest event a group is', 'Network latency', 'Disk speed', 'Partition count'], answer: 0, explain: 'Alert on it.' }
    ],
    project: {
      id: 'esl-project',
      kind: 'decision',
      title: 'Design the topics for a payments platform',
      instructions: '<p>A payments platform processes 20,000 payment events per second at peak. Consumers: fraud scoring (must see each payment\'s events in order), ledger, analytics, and customer notifications.</p>',
      prompts: [
        { label: 'Topics, keys and partition counts', rows: 3 },
        { label: 'Consumer groups and their scaling', rows: 3 },
        { label: 'Retention and replay plan', rows: 2 }
      ],
      checklist: [
        'Events keyed by payment (or account) id to keep order.',
        'Partition count sized for peak and future consumer parallelism.',
        'One consumer group per use, each scaling independently.',
        'Retention long enough to replay after a bug (days to weeks), with an archive for longer.'
      ],
      model: `<ul>
        <li><b>Topic:</b> payment-events, key = payment id, 96 partitions (each partition ~200 events/s at peak, room to grow).</li>
        <li><b>Groups:</b> fraud (up to 96 instances), ledger, analytics, notifications: each with its own lag alert.</li>
        <li><b>Retention:</b> 14 days on the log; everything archived to object storage for audits and full rebuilds.</li>
      </ul>`,
      hint: 'Partition count caps parallelism.'
    }
  });
})();
