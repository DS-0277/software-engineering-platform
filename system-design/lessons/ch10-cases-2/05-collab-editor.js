(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160, label: 'Editors (browsers)' },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Docs API (save whole document)' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Documents' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160, label: 'Editors (WebSocket)' },
      { id: 'lb', type: 'lb', x: 180, y: 160, label: 'Sticky by document' },
      { id: 'collab', type: 'service', x: 360, y: 160, label: 'Collaboration servers', props: { replicas: 4 } },
      { id: 'ops', type: 'db', x: 560, y: 60, label: 'Operation log' },
      { id: 'snap', type: 'objectstore', x: 560, y: 260, label: 'Snapshots' },
      { id: 'pres', type: 'cache', x: 360, y: 320, label: 'Presence (cursors)' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'collab' }, { from: 'collab', to: 'ops' }, { from: 'collab', to: 'snap', mode: 'async' }, { from: 'collab', to: 'pres' }]
  };

  window.LESSONS.push({
    id: 'collab-editor',
    title: 'Case Study: Collaborative Document Editor',
    summary: 'Design real-time co-editing: every keystroke is an operation, a collaboration server orders operations per document, transformation or CRDTs make concurrent edits converge, and presence shows who is where.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> several people edit the same document at the same time and see each other's changes and cursors live; editing continues offline and merges later; full version history.</p>
          <p><b>Non-functional:</b> local typing must feel instant (never wait for the server); remote edits appear within ~100-200 ms; <b>everyone ends up with exactly the same document</b>; no edit is lost.</p>`
      },
      {
        heading: 'Operations, not documents',
        html: `
          <p>Saving the whole document on every keystroke would make the last writer overwrite everyone else. Instead every change is a small <b>operation</b>: <code>insert "big " at 4</code>, <code>delete 3 chars at 8</code>. The editor applies it locally at once and sends it to the server over a WebSocket.</p>
          <p>Operations for one document go to <b>one collaboration server</b> (route by document id), which gives each operation a sequence number and broadcasts it to the other editors. The ordered operation log is the document's history; periodic snapshots make loading fast.</p>`
      },
      {
        heading: 'Making concurrent edits converge',
        html: `
          <p>Alice and Bob both edit "The cat sat" at the same moment. Alice inserts "big " at position 4; Bob deletes "sat" at position 8. If Bob applies Alice's insert first, his delete position is now wrong: it must shift by 4. Two families of techniques fix this:</p>
          <table class="tbl">
            <tr><th></th><th>Operational transformation (OT)</th><th>CRDTs</th></tr>
            <tr><td>Idea</td><td>A server orders operations and transforms each against concurrent ones (shift positions)</td><td>Each character has a unique, ordered id, so operations commute: any order gives the same result</td></tr>
            <tr><td>Needs a central server?</td><td>Usually yes, one per document</td><td>No; works peer-to-peer and offline</td></tr>
            <tr><td>Cost</td><td>Tricky transform functions</td><td>Extra metadata per character</td></tr>
          </table>
          <p>You do not need to implement either in an interview; you need to know <i>why</i> they exist and the trade-off. Step through the animation below.</p>`
      },
      {
        heading: 'Presence, offline and history',
        html: `
          <ul>
            <li><b>Presence</b> (cursors, selections, who is viewing) is high-frequency and disposable: keep it in memory, broadcast it, never store it durably.</li>
            <li><b>Offline</b>: the editor buffers operations and sends them when it reconnects; the server transforms (or the CRDT merges) them against what happened meanwhile.</li>
            <li><b>History</b>: the operation log plus snapshots gives version history and undo per user.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>A huge, popular document</b> (a company-wide doc with 500 editors) concentrates on one server: limit live editors, batch broadcasts, make viewers read-only subscribers.</li>
            <li><b>Collaboration server crash</b>: clients reconnect to the new owner of the document, which loads the latest snapshot plus the log; clients re-send unacknowledged operations (with ids, so duplicates are ignored).</li>
            <li><b>At 10x</b>: more collaboration servers with consistent hashing by document id; cold documents unloaded from memory.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Saving whole documents (last writer wins).',
      'Waiting for the server before showing local typing.',
      'Storing cursor movements durably.',
      'Spreading one document\'s operations over many servers without ordering.'
    ],
    recap: [
      'Send small operations over a persistent connection.',
      'One server orders each document\'s operations.',
      'OT transforms concurrent operations; CRDTs make them commute.',
      'Presence is in memory only.',
      'Operation log + snapshots = history and fast loads.'
    ],
    exercises: [
      {
        id: 'collab-design',
        kind: 'design',
        title: 'Design the collaboration back end',
        instructions: '<p>Replace "save whole document" with real-time collaboration: editors connect through a <b>load balancer</b> to several <b>collaboration servers</b>; operations are appended to an <b>operation log</b> database; snapshots go <b>asynchronously</b> to <b>object storage</b>; presence lives in a <b>cache</b>.</p>',
        palette: ['client', 'lb', 'gateway', 'service', 'db', 'objectstore', 'cache', 'stream', 'queue'],
        starter: start,
        rubric: [
          { text: 'Editors reach collaboration servers via a load balancer', path: ['client', 'lb', 'service'], why: 'Route by document.' },
          { text: 'Operations are stored in a database', edge: ['service', 'db'], why: 'The ordered operation log.' },
          { text: 'Snapshots go asynchronously to object storage', asyncEdge: ['service', 'objectstore'], why: 'Fast loads without slowing edits.' },
          { text: 'Presence lives in a cache', edge: ['service', 'cache'], why: 'Disposable, high-frequency state.' },
          { text: 'At least 2 collaboration servers', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Survive a crash.' }
        ],
        reference: ref,
        referenceNote: '<p>Editors hold WebSockets routed by document id. The owning server orders operations, appends them to the log, broadcasts them, snapshots in the background and keeps cursors in memory.</p>',
        hint: 'LB, replicas, op log, snapshots, presence.'
      },
      {
        id: 'collab-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Durable or disposable?',
        instructions: '<p>Sort each piece of state.</p>',
        buckets: ['Store durably', 'Keep in memory only'],
        items: [
          { text: 'Inserted and deleted text (operations)', bucket: 'Store durably', why: 'It is the document.' },
          { text: 'Alice\'s cursor position', bucket: 'Keep in memory only', why: 'Changes many times a second; worthless later.' },
          { text: 'Periodic document snapshots', bucket: 'Store durably', why: 'Fast loading and history.' },
          { text: '"Bob is viewing" indicator', bucket: 'Keep in memory only', why: 'Presence is disposable.' },
          { text: 'Comments on a paragraph', bucket: 'Store durably', why: 'User content.' }
        ],
        hint: 'Would anyone miss it tomorrow?'
      }
    ],
    quiz: [
      { q: 'Why send operations rather than whole documents?', options: ['So concurrent edits merge instead of overwriting', 'To save disk only', 'Because HTTP cannot send documents', 'For caching'], answer: 0, explain: 'Last writer wins loses work.' },
      { q: 'Operational transformation needs…', options: ['A server that orders operations per document', 'No server at all', 'A CDN', 'Strong DNS'], answer: 0, explain: 'Transforms against concurrent ops.' },
      { q: 'CRDTs converge because…', options: ['Their operations commute: any order gives the same result', 'They lock the document', 'They use timestamps only', 'They reject conflicts'], answer: 0, explain: 'Unique ordered ids per element.' },
      { q: 'Cursor positions should be…', options: ['Broadcast in memory, not stored', 'Written to the operation log', 'Backed up hourly', 'Sent by email'], answer: 0, explain: 'Disposable presence.' },
      { q: 'Local typing should appear…', options: ['Immediately, before the server answers', 'After the server confirms', 'After a snapshot', 'After a refresh'], answer: 0, explain: 'Optimistic local apply.' }
    ],
    project: {
      id: 'collab-project',
      kind: 'decision',
      title: 'Offline-first notes app',
      instructions: '<p>A notes app must work fully offline on phones for days, then sync with a laptop where the same notes were edited. Would you choose OT or CRDTs, and how does sync work?</p>',
      prompts: [
        { label: 'Your choice and why', rows: 3 },
        { label: 'How sync works', rows: 3 },
        { label: 'Costs and limits', rows: 3 }
      ],
      checklist: [
        'Chooses CRDTs (or justifies OT) for long offline periods.',
        'Explains sync as exchanging operations since the last known state.',
        'Mentions metadata growth and compaction.',
        'Keeps the server as a relay and backup, not the only orderer.'
      ],
      model: `<ul>
        <li><b>Choice:</b> CRDTs, because edits made days apart on two devices must merge without a central server ordering them.</li>
        <li><b>Sync:</b> each device keeps a version vector; on reconnect it sends operations the other side has not seen; the server stores and relays them.</li>
        <li><b>Costs:</b> per-character metadata grows; compact (garbage-collect tombstones) once all devices have seen a state.</li>
      </ul>`,
      hint: 'Long offline periods favour one of the two.'
    }
  });
})();
