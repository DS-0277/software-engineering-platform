(function () {
  window.LESSONS.push({
    id: 'quorums',
    title: 'Quorums',
    summary: 'How leaderless stores decide a write is saved and a read is fresh: N copies, W write acknowledgements, R read replies, the W + R > N rule, sloppy quorums and hinted handoff.',
    sections: [
      {
        heading: 'N, W and R',
        html: `
          <p>In a leaderless store, each piece of data lives on <b>N</b> replicas. A client (or a coordinator node) sends each write to all N and calls it saved once <b>W</b> of them confirm. It sends each read to the replicas and waits for <b>R</b> answers, keeping the newest version it sees.</p>
          <p>If <b>W + R &gt; N</b>, every read set overlaps every write set in at least one replica, so a read always sees the latest confirmed write. With N = 3, W = 2, R = 2 (a common choice) you can lose one replica and still read and write, with fresh reads.</p>
          <p>Lower numbers trade freshness and safety for speed and availability: W = 1 makes writes fast and always possible, but a read may miss them.</p>`
      },
      {
        heading: 'Try N, W and R',
        html: `
          <p>Choose N, W and R below and kill replicas. The lab shows whether writes and reads still succeed and whether a read is guaranteed to see the latest write.</p>`
      },
      {
        heading: 'Repair, sloppy quorums and hinted handoff',
        html: `
          <p>Replicas that missed a write must catch up. <b>Read repair</b> fixes stale copies when a read notices them; <b>anti-entropy</b> background jobs compare replicas and copy missing data.</p>
          <p>When too many of a key's home replicas are unreachable, a <b>sloppy quorum</b> lets the write land on other healthy nodes instead, with a note saying where it belongs. When the home replica returns, the stand-in passes the data back: <b>hinted handoff</b>. This keeps writes available during failures, at the cost that W + R &gt; N no longer guarantees fresh reads until the hints are delivered.</p>
          <p>Quorums also do not make the system strongly consistent by themselves: concurrent writes to the same key still need a rule (last-write-wins, or keeping both versions for the app to merge).</p>`,
        tip: 'Say the numbers out loud in interviews: "N = 3, W = 2, R = 2, so we survive one failure and reads see the latest write."'
      }
    ],
    mistakes: [
      'Choosing W = 1 and R = 1 and expecting fresh reads.',
      'Forgetting that sloppy quorums weaken the W + R > N guarantee.',
      'Using last-write-wins for data where losing a concurrent write matters.',
      'Setting W = N, so one dead replica blocks all writes.'
    ],
    recap: [
      'N copies; a write needs W confirmations; a read waits for R replies.',
      'W + R > N means reads overlap the latest write.',
      'N = 3, W = 2, R = 2 survives one failure with fresh reads.',
      'Read repair and anti-entropy bring stale replicas up to date.',
      'Sloppy quorums and hinted handoff keep writes available but weaken freshness.'
    ],
    exercises: [
      {
        id: 'quo-fail',
        kind: 'estimate',
        title: 'Failures you survive',
        instructions: '<p>A store uses N = 5, W = 3, R = 3. How many replicas can be down while both reads and writes still succeed?</p>',
        answer: 2,
        tolerance: 0,
        unit: 'replicas',
        steps: 'Writes need 3 of 5 and reads need 3 of 5, so up to 5 − 3 = <b>2</b> can be down. W + R = 6 &gt; 5, so reads are fresh too.',
        hint: 'N minus the larger of W and R.'
      },
      {
        id: 'quo-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick the settings',
        instructions: '<p>A shopping-cart store has N = 3. Carts must accept items even when two replicas are down; a slightly stale read is fine because the app merges cart versions. Which settings fit?</p>',
        options: [
          { text: 'W = 3, R = 1', why: 'One dead replica blocks writes.' },
          { text: 'W = 1, R = 1 (with read repair)', why: 'Yes. Writes succeed with one replica alive; merging handles staleness.' },
          { text: 'W = 2, R = 2', why: 'Fails when two replicas are down.' },
          { text: 'W = 3, R = 3', why: 'Any failure blocks everything.' }
        ],
        answer: 1,
        hint: 'Writes must work with only one replica up.'
      }
    ],
    quiz: [
      { q: 'With N = 3, W = 2, R = 2, reads see the latest write because…', options: ['W + R > N, so read and write sets overlap', 'Every replica is synchronous', 'There is a leader', 'Reads go to the cache'], answer: 0, explain: 'At least one replica in the read set has the write.' },
      { q: 'W = N means…', options: ['One dead replica blocks writes', 'Writes are fastest', 'Reads are stale', 'Nothing changes'], answer: 0, explain: 'Every replica must confirm.' },
      { q: 'Hinted handoff…', options: ['Passes writes held by a stand-in back to the home replica when it returns', 'Deletes old data', 'Elects a leader', 'Encrypts writes'], answer: 0, explain: 'Part of sloppy quorums.' },
      { q: 'Read repair fixes…', options: ['Stale replicas noticed during a read', 'Broken disks', 'Network partitions', 'DNS'], answer: 0, explain: 'The reader writes back the newest version.' },
      { q: 'N = 5, W = 1, R = 1 gives…', options: ['Fast, available operations but no fresh-read guarantee', 'Strong consistency', 'No availability', 'Exactly-once writes'], answer: 0, explain: '1 + 1 is not more than 5.' }
    ],
    project: {
      id: 'quo-project',
      kind: 'decision',
      title: 'Quorum settings for three features',
      instructions: '<p>A leaderless store with N = 3 backs three features: (a) user session tokens, (b) "last seen online" timestamps, (c) account balance for in-app coins. Choose W and R for each and justify.</p>',
      prompts: [
        { label: 'Sessions', rows: 2 },
        { label: 'Last seen', rows: 2 },
        { label: 'Coin balance (and whether this store is the right place)', rows: 3 }
      ],
      checklist: [
        'Settings stated as W and R with N = 3.',
        'Freshness requirement matched to W + R > N or not.',
        'Recognises that a quorum store with last-write-wins is risky for balances.'
      ],
      model: `<ul>
        <li><b>Sessions:</b> W = 2, R = 2: a logout must be seen by the next request.</li>
        <li><b>Last seen:</b> W = 1, R = 1: a few seconds of staleness is fine; speed matters.</li>
        <li><b>Coins:</b> concurrent spends could both win with last-write-wins. Keep balances in a store with transactions (a relational leader), or record spends as events and sum them.</li>
      </ul>`,
      hint: 'What happens if two updates arrive at once?'
    }
  });
})();
