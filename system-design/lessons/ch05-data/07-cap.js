(function () {
  window.LESSONS.push({
    id: 'cap-consistency',
    title: 'CAP, PACELC and Consistency Models',
    summary: 'Network partitions are not optional, so during one a system must choose between consistency and availability; the rest of the time it trades latency for consistency. Strong, linearizable, causal, eventual and read-your-writes consistency in plain terms.',
    sections: [
      {
        heading: 'CAP in one sentence',
        html: `
          <p>When the network between two parts of a system breaks (a <b>partition</b>), each side can either keep answering with possibly stale or conflicting data (<b>available</b>) or refuse some requests until it can be sure (<b>consistent</b>). It cannot do both. That is the CAP theorem, and since partitions do happen, the real question is: <b>during a partition, C or A?</b></p>
          <ul>
            <li><b>CP:</b> bank balances, seat booking, leader election, inventory that must not oversell. Better to show an error than a wrong answer.</li>
            <li><b>AP:</b> shopping carts, likes, social feeds, DNS. Better a slightly stale answer than none.</li>
          </ul>`
      },
      {
        heading: 'Cut the network',
        html: `
          <p>Step through the scene: two regions, a partition between them, and what users on each side experience when the system chooses consistency or availability.</p>`
      },
      {
        heading: 'PACELC: the other 99.9% of the time',
        html: `
          <p>Partitions are rare. <b>PACELC</b> adds the everyday trade-off: if there is a <b>P</b>artition, choose <b>A</b> or <b>C</b>; <b>E</b>lse (normal operation), choose <b>L</b>atency or <b>C</b>onsistency. Waiting for a write to reach a replica in another region makes it consistent but adds that round trip to every write. Answering from the local copy is fast but may be stale.</p>
          <p>So a system can be described as PA/EL (available and fast, eventually consistent), PC/EC (always consistent, slower), and so on.</p>`
      },
      {
        heading: 'Consistency models',
        html: `
          <table class="tbl">
            <tr><th>Model</th><th>What users see</th><th>Example need</th></tr>
            <tr><td><b>Linearizable (strong)</b></td><td>As if there were one copy: once a write is done, every later read sees it</td><td>Locks, leader election, unique usernames, stock levels</td></tr>
            <tr><td><b>Sequential / snapshot</b></td><td>Everyone sees changes in the same order, maybe slightly late</td><td>Reports that must add up</td></tr>
            <tr><td><b>Causal</b></td><td>Things that depend on each other appear in order (a reply never before its question)</td><td>Comments, chat</td></tr>
            <tr><td><b>Read-your-writes</b></td><td>You always see your own changes; others may lag</td><td>Profiles, settings</td></tr>
            <tr><td><b>Monotonic reads</b></td><td>You never see time go backwards</td><td>Feeds, timelines</td></tr>
            <tr><td><b>Eventual</b></td><td>If writes stop, all copies converge, eventually</td><td>Like counts, view counters</td></tr>
          </table>
          <p>Stronger models cost latency and availability. Pick the weakest model each feature can tolerate, and pick it per feature, not per system.</p>`,
        tip: '"Eventually consistent" is not a design. Say how long "eventually" usually is, and what users see meanwhile.'
      }
    ],
    mistakes: [
      'Saying "we choose CA": with a network, partitions happen, so the choice is C or A during one.',
      'Applying one consistency model to every feature.',
      'Promising strong consistency across regions without accepting the latency.',
      'Calling a system eventually consistent without saying how long convergence takes.'
    ],
    recap: [
      'During a partition, choose consistency (refuse) or availability (answer, maybe stale).',
      'CP for money, bookings and locks; AP for carts, likes and feeds.',
      'PACELC: without a partition, trade latency against consistency.',
      'Models range from linearizable to eventual; stronger costs more.',
      'Choose the weakest model each feature can tolerate.'
    ],
    exercises: [
      {
        id: 'cap-classify',
        kind: 'scenario',
        type: 'sort',
        title: 'C or A during a partition?',
        instructions: '<p>For each feature, which should win during a network partition?</p>',
        buckets: ['Consistency (refuse if unsure)', 'Availability (answer anyway)'],
        items: [
          { text: 'Booking the last seat on a flight', bucket: 'Consistency (refuse if unsure)', why: 'Double-booking is worse than an error.' },
          { text: 'Adding an item to a shopping cart', bucket: 'Availability (answer anyway)', why: 'Merge carts later; never lose a sale.' },
          { text: 'Transferring money between accounts', bucket: 'Consistency (refuse if unsure)', why: 'Money must add up.' },
          { text: 'Showing the number of likes on a post', bucket: 'Availability (answer anyway)', why: 'A slightly old count is fine.' },
          { text: 'Claiming a unique username', bucket: 'Consistency (refuse if unsure)', why: 'Two people must not get the same name.' },
          { text: 'Loading a news feed', bucket: 'Availability (answer anyway)', why: 'Stale beats empty.' }
        ],
        hint: 'Is a wrong answer worse than no answer?'
      },
      {
        id: 'cap-model',
        kind: 'scenario',
        type: 'choice',
        title: 'Which model?',
        instructions: '<p>In a comment thread, users sometimes see a reply ("Yes, agreed!") before the comment it replies to. Which consistency model would prevent this, at the lowest cost?</p>',
        options: [
          { text: 'Linearizable', why: 'Works but is far stronger (and costlier) than needed.' },
          { text: 'Causal consistency', why: 'Yes. A reply depends on its parent, so it is never shown first.' },
          { text: 'Eventual consistency', why: 'That is what allows the problem.' },
          { text: 'Read-your-writes', why: 'Only covers a user\'s own writes.' }
        ],
        answer: 1,
        hint: 'The reply depends on the comment.'
      }
    ],
    quiz: [
      { q: 'During a network partition a system must choose between…', options: ['Consistency and availability', 'Speed and cost', 'SQL and NoSQL', 'Reads and writes'], answer: 0, explain: 'That is CAP.' },
      { q: 'PACELC says that without a partition you trade…', options: ['Latency against consistency', 'Cost against security', 'Reads against writes', 'Nothing'], answer: 0, explain: 'Waiting for replicas costs time.' },
      { q: 'Linearizable means…', options: ['It behaves as if there is one copy; reads see every completed write', 'Data is sorted', 'Writes are batched', 'Eventually the same'], answer: 0, explain: 'The strongest common model.' },
      { q: 'A like counter usually needs…', options: ['Eventual consistency', 'Linearizability', 'Two-phase commit', 'A global lock'], answer: 0, explain: 'Exactness does not matter.' },
      { q: '"We chose CA" is a red flag because…', options: ['Partitions happen, so you must choose C or A during one', 'CA is too expensive', 'CA is illegal', 'CA means no database'], answer: 0, explain: 'You cannot opt out of partitions.' }
    ],
    project: {
      id: 'cap-project',
      kind: 'decision',
      title: 'Consistency per feature for a ticketing app',
      instructions: '<p>A concert ticketing app runs in two regions. Features: browsing events, seat map availability, buying a seat, the user\'s ticket wallet, and "X people are viewing this event". Choose a consistency model and partition behaviour for each.</p>',
      prompts: [
        { label: 'Each feature: model, and C or A during a partition', rows: 5 },
        { label: 'Where you pay latency for consistency', rows: 2 }
      ],
      checklist: [
        'Buying a seat is linearizable / CP.',
        'Seat map may be slightly stale, with a final check at purchase.',
        'Wallet gives read-your-writes.',
        'Browsing and viewer counts are eventual / AP.',
        'The cross-region latency cost is placed only on purchase.'
      ],
      model: `<ul>
        <li><b>Browse:</b> eventual, AP. <b>Viewer count:</b> eventual, AP.</li>
        <li><b>Seat map:</b> a few seconds stale is fine (AP), because purchase re-checks.</li>
        <li><b>Buy:</b> linearizable, CP: each event's seats are owned by one region's leader; buyers elsewhere pay the round trip, and during a partition the far side shows "try again shortly".</li>
        <li><b>Wallet:</b> read-your-writes: read from the leader for a minute after purchase.</li>
      </ul>`,
      hint: 'Only one feature truly needs strong consistency.'
    }
  });
})();
