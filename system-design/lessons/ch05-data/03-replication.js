(function () {
  window.LESSONS.push({
    id: 'replication',
    title: 'Replication',
    summary: 'Keeping copies of data on several machines: leader-follower, multi-leader and leaderless replication, synchronous versus asynchronous copies, and the replication lag that surprises users.',
    sections: [
      {
        heading: 'Why copy data',
        html: `
          <p><b>Replication</b> keeps the same data on several machines. It gives three things:</p>
          <ul>
            <li><b>Availability:</b> if one machine dies, another has the data.</li>
            <li><b>Read scaling:</b> reads can be spread over the copies.</li>
            <li><b>Latency:</b> a copy near users in another region answers faster.</li>
          </ul>
          <p>The hard part is not copying; it is handling <b>changes</b>. Every write must reach every copy, and while it travels, the copies disagree.</p>`
      },
      {
        heading: 'Explore replication',
        html: `
          <p>Step through the scene: a leader in one region with followers in others. Watch a write spread, a follower fall behind, a user miss their own update, and the network split.</p>`
      },
      {
        heading: 'Three ways to replicate',
        html: `
          <table class="tbl">
            <tr><th>Style</th><th>How writes work</th><th>Good for</th><th>Watch out for</th></tr>
            <tr><td><b>Leader-follower</b></td><td>All writes go to one leader, which streams changes to followers</td><td>Most systems; simple and well understood</td><td>Leader failover; followers lag</td></tr>
            <tr><td><b>Multi-leader</b></td><td>Each region has a leader that accepts writes and syncs with the others</td><td>Writes from many regions, offline-capable apps</td><td>Write conflicts (two edits to the same record)</td></tr>
            <tr><td><b>Leaderless</b></td><td>Clients write to several replicas directly; quorums decide (next lesson)</td><td>High write availability</td><td>Reasoning about freshness</td></tr>
          </table>`
      },
      {
        heading: 'Synchronous, asynchronous and lag',
        html: `
          <p>With <b>synchronous</b> replication, the leader waits for a follower to confirm before saying "saved". No data is lost if the leader dies, but every write waits for the slowest copy, and a dead follower can block writes. With <b>asynchronous</b> replication, the leader confirms at once and followers catch up, which is fast but can lose the last few writes on failover. Many systems use one synchronous follower and the rest asynchronous.</p>
          <p>Asynchronous followers have <b>replication lag</b>: usually milliseconds, sometimes seconds or minutes under load. Lag creates anomalies:</p>
          <ul>
            <li><b>Read-your-writes broken:</b> a user saves a profile and then reads from a lagging follower and sees the old one.</li>
            <li><b>Time going backwards:</b> two reads hit two followers with different lag; a comment appears, then disappears.</li>
          </ul>
          <p>Fixes: read a user's own data from the leader for a short time after they write, pin each user to one follower, or track the version they last wrote and wait for a follower that has it.</p>`,
        tip: 'Failover is where replication bites. Practise it, and decide in advance what happens to writes the old leader accepted but never shipped.'
      }
    ],
    mistakes: [
      'Assuming followers are always up to date.',
      'Sending a user\'s read straight after their own write to a lagging follower.',
      'Using multi-leader replication without a plan for conflicts.',
      'Making every follower synchronous, so one slow follower stalls all writes.'
    ],
    recap: [
      'Replication gives availability, read scaling and lower latency.',
      'Leader-follower is the common default; multi-leader and leaderless trade simplicity for availability.',
      'Synchronous copies are safe but slow; asynchronous copies are fast but can lose recent writes.',
      'Replication lag breaks read-your-writes unless you design for it.',
      'Plan and practise failover.'
    ],
    exercises: [
      {
        id: 'rep-ryw',
        kind: 'scenario',
        type: 'choice',
        title: 'Read-your-writes broken. Why?',
        instructions: '<p>A user changes their display name, the page reloads, and the old name is shown. A second reload shows the new name. Reads go to followers; writes go to the leader. What happened, and what is the fix?</p>',
        options: [
          { text: 'The cache is broken; turn it off.', why: 'Nothing here involves a cache.' },
          { text: 'The reload read from a follower that had not yet received the write; read the user\'s own profile from the leader for a short time after they edit it.', why: 'Yes. Classic replication lag.' },
          { text: 'The write failed and was retried.', why: 'The second reload shows the new name, so it was saved.' },
          { text: 'The browser is too slow.', why: 'Not a browser issue.' }
        ],
        answer: 1,
        hint: 'Where did the first reload read from?'
      },
      {
        id: 'rep-style',
        kind: 'scenario',
        type: 'sort',
        title: 'Which replication style?',
        instructions: '<p>Pick the replication style that fits each case best.</p>',
        buckets: ['Leader-follower', 'Multi-leader', 'Leaderless'],
        items: [
          { text: 'A typical web shop database with read replicas', bucket: 'Leader-follower', why: 'Simple, well understood.' },
          { text: 'A notes app that must accept edits while offline on each device', bucket: 'Multi-leader', why: 'Each device is a leader; sync merges.' },
          { text: 'A shopping-cart store that must accept writes even when some nodes are down', bucket: 'Leaderless', why: 'Writes go to whichever replicas answer.' },
          { text: 'A company HR system', bucket: 'Leader-follower', why: 'Low write volume; simplicity wins.' }
        ],
        hint: 'Where must writes be accepted?'
      }
    ],
    quiz: [
      { q: 'With asynchronous replication, a failover may…', options: ['Lose the last writes the leader had not shipped', 'Never lose anything', 'Double every write', 'Stop all reads forever'], answer: 0, explain: 'The new leader never saw them.' },
      { q: 'Synchronous replication to every follower means…', options: ['Each write waits for the slowest follower', 'Writes are faster', 'Followers can lag', 'No failover is needed'], answer: 0, explain: 'Safe but slow and fragile.' },
      { q: 'Multi-leader replication must handle…', options: ['Conflicting writes to the same record', 'Only reads', 'DNS', 'Nothing special'], answer: 0, explain: 'Two leaders can accept different edits.' },
      { q: 'Replication lag causes…', options: ['Reads that miss recent writes', 'Faster writes', 'Lost DNS', 'More indexes'], answer: 0, explain: 'Followers are behind.' },
      { q: 'A fix for read-your-writes is…', options: ['Read the user\'s own recent data from the leader', 'Add more followers', 'Disable writes', 'Increase TTLs'], answer: 0, explain: 'Or wait for a follower at their version.' }
    ],
    project: {
      id: 'rep-project',
      kind: 'decision',
      title: 'Replicate a social app across regions',
      instructions: '<p>A social app has users in Europe and Asia. The database is in Frankfurt. Asian users complain feeds are slow. Writes (posts, likes) are 5% of traffic. Plan replication.</p>',
      prompts: [
        { label: 'Replication style and where copies live', rows: 3 },
        { label: 'Sync or async, and what failover loses', rows: 2 },
        { label: 'How users see their own posts immediately', rows: 2 }
      ],
      checklist: [
        'Followers near Asian users for reads.',
        'Writes still go to one leader (or a reasoned multi-leader plan with conflicts handled).',
        'One synchronous follower in another zone for safety; regional followers asynchronous.',
        'A read-your-writes strategy.'
      ],
      model: `<ul>
        <li><b>Style:</b> leader-follower. Leader in Frankfurt, a synchronous follower in a second Frankfurt zone, asynchronous followers in Singapore and Tokyo.</li>
        <li><b>Failover:</b> to the synchronous follower, so no confirmed writes are lost.</li>
        <li><b>Own posts:</b> for 30 seconds after a user writes, their reads of their own timeline go to the leader (or the app shows the post optimistically).</li>
      </ul>`,
      hint: 'Reads are 95% of traffic: put them near users.'
    }
  });
})();
