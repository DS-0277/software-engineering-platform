(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Chat API (polling)' },
      { id: 'db', type: 'db', x: 500, y: 160, label: 'Messages' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 160, y: 160 },
      { id: 'gw', type: 'gateway', x: 320, y: 160, label: 'WebSocket gateways', props: { replicas: 4 } },
      { id: 'chat', type: 'service', x: 500, y: 160, label: 'Chat service' },
      { id: 'db', type: 'db', x: 700, y: 60, label: 'Messages (by conversation)' },
      { id: 'pres', type: 'cache', x: 500, y: 300, label: 'Presence + routing' },
      { id: 'bus', type: 'stream', x: 700, y: 260, label: 'Deliveries' },
      { id: 'push', type: 'worker', x: 880, y: 260, label: 'Push for offline' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'gw' }, { from: 'gw', to: 'chat' }, { from: 'chat', to: 'db' }, { from: 'chat', to: 'pres' }, { from: 'gw', to: 'pres' }, { from: 'chat', to: 'bus', mode: 'async' }, { from: 'bus', to: 'push', mode: 'async' }, { from: 'bus', to: 'gw', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'chat',
    title: 'Case Study: Chat and Messaging',
    summary: 'Design a messaging service: long-lived WebSocket connections on gateways, routing messages between users on different gateways, ordering per conversation, delivery and read receipts, presence, and offline push.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> one-to-one and group chats (up to 500 members); messages delivered in real time; sent, delivered and read receipts; online/last-seen presence; history synced across a user\'s devices; push notifications when offline.</p>
          <p><b>Non-functional:</b> delivery under 200 ms when both users are online; messages never lost and shown in the same order to everyone in a conversation; 50 M concurrent connections at peak.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>50 M concurrent connections; one gateway holds ~100,000 idle WebSockets → <b>500 gateway instances</b>.</li>
            <li>100 M daily users × 40 messages = 4 B messages/day ≈ 46,000/s average, ~150,000/s peak.</li>
            <li>Storage: 4 B × 200 bytes ≈ 800 GB/day → about 300 TB/year (before media, which goes to object storage).</li>
          </ul>`
      },
      {
        heading: 'Connections and routing',
        html: `
          <p>Polling ("any new messages?" every few seconds) wastes requests and adds delay. Clients instead keep a <b>WebSocket</b> open to a <b>gateway</b>. The hard part: Alice is connected to gateway 17 and Bob to gateway 203. When Alice sends a message, how does it reach gateway 203?</p>
          <ul>
            <li>A <b>session registry</b> (presence/routing store) records which gateway each user\'s devices are connected to.</li>
            <li>The chat service stores the message, looks up Bob\'s gateways, and sends the message to them (directly, or via a pub/sub channel per gateway).</li>
            <li>If Bob is offline, a push notification is sent instead; his devices fetch history when they reconnect.</li>
          </ul>
          <p>Step through it below.</p>`
      },
      {
        heading: 'Deep dive: ordering and receipts',
        html: `
          <ul>
            <li><b>Ordering:</b> assign each message a sequence number <i>per conversation</i> when it is stored (one writer per conversation, or the conversation\'s shard). Clients sort by it and detect gaps. Global ordering is unnecessary.</li>
            <li><b>Idempotent sends:</b> the client attaches a message id; a resend after a dropped connection does not create a duplicate.</li>
            <li><b>Receipts:</b> "delivered" when a recipient device acknowledges; "read" when the app reports it. Receipts are themselves small messages in the same pipeline.</li>
            <li><b>Sync:</b> each device remembers the last sequence number it has per conversation and asks for everything after it on reconnect.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Gateway crash:</b> 100,000 clients reconnect at once; spread reconnects with jittered backoff, and keep gateways stateless apart from sockets.</li>
            <li><b>Presence storms:</b> do not broadcast every online/offline change to every contact; fetch presence when a chat is opened, and batch updates.</li>
            <li><b>Big groups:</b> a 500-member group multiplies delivery; fan out in workers.</li>
            <li><b>At 10x:</b> shard messages by conversation id, regional gateways with cross-region routing, and tiered storage for old history.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Polling for new messages.',
      'Global ordering across all conversations.',
      'No idempotent message ids, so reconnects duplicate messages.',
      'Broadcasting every presence change to every contact.'
    ],
    recap: [
      'Clients hold WebSockets to gateways; a registry maps users to gateways.',
      'Store first, then deliver to online devices or push to offline ones.',
      'Order per conversation with sequence numbers; dedupe with client message ids.',
      'Receipts and sync use the same pipeline.',
      'Plan for reconnect storms and big groups.'
    ],
    exercises: [
      {
        id: 'chat-design',
        kind: 'design',
        title: 'Design real-time chat',
        instructions: '<p>Replace polling with <b>WebSocket gateways</b> (a gateway with several replicas behind a load balancer), add a <b>presence/routing cache</b> used by the chat service, and send deliveries <b>asynchronously</b> through a <b>stream</b> to a <b>push worker</b> for offline users.</p>',
        palette: ['client', 'lb', 'gateway', 'service', 'db', 'cache', 'stream', 'queue', 'worker'],
        starter: start,
        rubric: [
          { text: 'Users → LB → gateways → chat service', path: ['client', 'lb', 'gateway', 'service'], why: 'Clients connect to gateways.' },
          { text: 'Gateways have at least 2 replicas', prop: { type: 'gateway', key: 'replicas', min: 2 }, why: 'Millions of connections.' },
          { text: 'Chat service uses a presence/routing cache', edge: ['service', 'cache'], why: 'Find which gateway holds each user.' },
          { text: 'Deliveries go out asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Publish deliveries.' },
          { text: 'A push worker handles offline users', edge: [['stream', 'queue'], 'worker'], why: 'Add a push worker.' }
        ],
        reference: ref,
        referenceNote: '<p>Messages are stored with a per-conversation sequence number, then routed to recipients\' gateways via the deliveries stream; offline recipients get a push.</p>',
        hint: 'Gateways for connections, a cache for routing, a stream for delivery.'
      },
      {
        id: 'chat-gw',
        kind: 'estimate',
        title: 'How many gateways?',
        instructions: '<p>At peak, 18 million devices are connected. Each gateway instance holds up to 60,000 connections, and you want to stay under 70% so a failed gateway\'s clients can move. How many gateway instances?</p>',
        answer: 429,
        tolerance: 0.03,
        unit: 'instances',
        steps: '60,000 × 0.7 = 42,000 per instance. 18,000,000 ÷ 42,000 ≈ <b>429</b>.',
        hint: 'Usable connections per instance first.'
      }
    ],
    quiz: [
      { q: 'Why WebSockets instead of polling?', options: ['Messages are pushed instantly without wasted requests', 'They are cheaper to store', 'They need no servers', 'Polling is illegal'], answer: 0, explain: 'A long-lived connection.' },
      { q: 'How does a message reach a user on another gateway?', options: ['A registry says which gateway holds their connection', 'Broadcast to all gateways always', 'Email', 'DNS'], answer: 0, explain: 'Session registry.' },
      { q: 'Message ordering is usually guaranteed…', options: ['Per conversation', 'Globally', 'Per gateway', 'Not at all'], answer: 0, explain: 'Sequence numbers per conversation.' },
      { q: 'A client message id lets the server…', options: ['Drop duplicate sends after reconnects', 'Encrypt messages', 'Order globally', 'Skip storage'], answer: 0, explain: 'Idempotency.' },
      { q: 'When a gateway crashes, clients should…', options: ['Reconnect with jittered backoff', 'All reconnect at the same instant', 'Stop using chat', 'Switch to SMS'], answer: 0, explain: 'Avoid a reconnect storm.' }
    ],
    project: {
      id: 'chat-project',
      kind: 'decision',
      title: 'Chat across regions',
      instructions: '<p>Your chat app grows in Europe and South America. Users in different regions chat with each other. Plan the multi-region design.</p>',
      prompts: [
        { label: 'Where connections, messages and presence live', rows: 3 },
        { label: 'Routing a message between regions', rows: 3 },
        { label: 'Failure of one region', rows: 2 }
      ],
      checklist: [
        'Users connect to the nearest region.',
        'Each conversation has a home region for ordering.',
        'Cross-region delivery via replicated streams.',
        'Failover plan for conversation homes.'
      ],
      model: `<ul>
        <li><b>Placement:</b> gateways and presence per region; each conversation is owned by one region (where it started or where most members are), which assigns sequence numbers.</li>
        <li><b>Routing:</b> a message is sent to the conversation\'s home region, stored, then delivered to recipients\' regional gateways via a cross-region stream (~150 ms extra).</li>
        <li><b>Failure:</b> conversation ownership moves to the surviving region after a consensus-backed decision; clients resync from their last sequence number.</li>
      </ul>`,
      hint: 'Ordering needs one owner per conversation.'
    }
  });
})();
