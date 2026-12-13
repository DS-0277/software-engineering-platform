(function () {
  window.LESSONS.push({
    id: 'realtime',
    title: 'Real-Time: Polling, SSE and WebSockets',
    summary: 'When the server has news for the client, there are four ways to deliver it. Each trades freshness against the cost of requests or of holding connections open, and the bill changes completely at scale.',
    sections: [
      {
        heading: 'Four ways to get news to the browser',
        html: `
          <ul>
            <li><b>Short polling:</b> the client asks "anything new?" every few seconds. Simple, but most answers are "no", and news waits up to one interval.</li>
            <li><b>Long polling:</b> the client asks, and the server holds the request open until there is news (or a timeout), then the client asks again. Fresher, still plain HTTP.</li>
            <li><b>Server-sent events (SSE):</b> one long-lived HTTP response that the server keeps writing events into. One direction only (server → client), reconnects automatically, works through most proxies.</li>
            <li><b>WebSockets:</b> a long-lived, two-way connection. Best when both sides talk often: chat, multiplayer games, collaborative editing.</li>
          </ul>`
      },
      {
        heading: 'Requests cost CPU; connections cost memory',
        html: `
          <p>Polling's cost is <b>requests</b>: 100,000 clients polling every 5 seconds is 20,000 requests a second, mostly answering "nothing new".</p>
          <p>Push's cost is <b>open connections</b>: each one holds memory (often tens of kilobytes) and a slot on the gateway or load balancer, even when idle. A server might hold 50,000 to a few hundred thousand idle connections. Holding connections also makes deployments harder: restarting a server drops every client on it, and they all reconnect at once.</p>`
      },
      {
        heading: 'Watch the connections grow',
        html: '<p>Step through polling, then server-sent events, then WebSockets as the number of clients grows. Watch requests per second and connection memory.</p>'
      },
      {
        heading: 'Architecture for push at scale',
        html: `
          <ul>
            <li>Put connections on a separate <b>connection tier</b> (gateways that only hold sockets), so ordinary services stay stateless.</li>
            <li>Connect that tier to the rest through a <b>pub/sub</b> channel: a service publishes "order 42 updated", and whichever gateway holds that user\'s socket pushes it.</li>
            <li>Plan for <b>reconnect storms</b>: clients reconnect with random delays (jitter), and events carry ids so a client can ask "send me what I missed since event 812".</li>
          </ul>`,
        tip: 'Start with the simplest thing that meets the freshness need. A dashboard that refreshes every 30 seconds does not need WebSockets.'
      }
    ],
    mistakes: [
      'Short polling every second from a huge number of clients.',
      'Using WebSockets for one-way updates where SSE (or polling) would do.',
      'Holding sockets on the same servers as business logic, so every deploy disconnects everyone.',
      'No jitter on reconnect, so a restart becomes a thundering herd.'
    ],
    recap: [
      'Short polling, long polling, SSE, WebSockets: from simplest to most interactive.',
      'Polling costs requests; push costs open connections and memory.',
      'SSE is one-way and simple; WebSockets are two-way.',
      'At scale: a dedicated connection tier, pub/sub behind it, jittered reconnects.',
      'Choose by how fresh the data must be and who talks.'
    ],
    exercises: [
      {
        id: 'rt-pick',
        kind: 'scenario',
        type: 'sort',
        title: 'Which technique?',
        instructions: '<p>Pick the simplest technique that does the job.</p>',
        buckets: ['Short polling', 'Server-sent events', 'WebSockets'],
        items: [
          { text: 'An admin report page that refreshes every minute', bucket: 'Short polling', why: 'Freshness of a minute is fine.' },
          { text: 'Live sports scores pushed to millions of viewers', bucket: 'Server-sent events', why: 'One-way, frequent updates.' },
          { text: 'A multiplayer drawing game', bucket: 'WebSockets', why: 'Both sides send constantly.' },
          { text: 'A delivery-tracking screen showing the courier moving', bucket: 'Server-sent events', why: 'Server → client only.' },
          { text: 'A team chat app with typing indicators', bucket: 'WebSockets', why: 'Two-way, low latency.' }
        ],
        hint: 'Who sends, and how fresh must it be?'
      },
      {
        id: 'rt-estimate',
        kind: 'estimate',
        title: 'How many connection servers?',
        instructions: '<p>At peak, <b>1.2 million</b> users have the app open with an SSE connection. One connection server can hold <b>60,000</b> connections comfortably. You want to survive losing <b>one</b> server without overloading the rest. How many servers do you need?</p>',
        answer: 21,
        range: [21, 22],
        unit: 'servers',
        steps: '1,200,000 ÷ 60,000 = 20 servers just for the load. Add one spare so losing a server still fits: <b>21</b>.',
        hint: 'Load divided by capacity, plus a spare.'
      }
    ],
    quiz: [
      { q: 'What is the main cost of short polling at scale?', options: ['Memory per connection', 'A huge number of mostly empty requests', 'Encryption', 'DNS'], answer: 1, explain: 'Most answers are "nothing new".' },
      { q: 'Server-sent events are…', options: ['Two-way', 'One-way, server to client, over a long-lived HTTP response', 'A database feature', 'Only for mobile'], answer: 1, explain: 'With automatic reconnects.' },
      { q: 'Which needs WebSockets most?', options: ['A news ticker', 'A collaborative document editor', 'A weekly report', 'A product page'], answer: 1, explain: 'Both directions, low latency.' },
      { q: 'Why put sockets on a separate connection tier?', options: ['To use more CPU', 'So business services stay stateless and deploys do not drop every client', 'Browsers require it', 'To avoid HTTPS'], answer: 1, explain: 'Separation of concerns.' },
      { q: 'What prevents a reconnect storm after a restart?', options: ['Shorter timeouts', 'Random delays (jitter) before reconnecting', 'Bigger servers', 'Polling'], answer: 1, explain: 'Spread the herd.' }
    ],
    project: {
      id: 'rt-project',
      kind: 'decision',
      title: 'Live updates for an auction site',
      instructions: `<p>An online auction site wants bidders to see new bids within one second. Popular auctions have 20,000 watchers; there are 300,000 watchers at peak. Bidding itself must be reliable.</p>`,
      prompts: [
        { label: 'How updates reach watchers', rows: 3 },
        { label: 'How bids are sent, and why', rows: 2 },
        { label: 'How the design survives restarts and spikes', rows: 3 }
      ],
      checklist: [
        'Watchers get updates through SSE (or WebSockets) from a dedicated connection tier.',
        'Bids are normal POST requests with idempotency keys, not sent over the socket only.',
        'Bid events flow through pub/sub to the gateways that hold watchers for that auction.',
        'Reconnect with jitter and "events since id" so nobody misses a bid.'
      ],
      model: `<p><b>Updates:</b> SSE from a connection tier of about 6 servers (300,000 ÷ 60,000 plus a spare); each gateway subscribes to the auctions its clients watch.</p>
        <p><b>Bids:</b> <code>POST /auctions/{id}/bids</code> with an Idempotency-Key; the bidding service checks the amount, stores it, and publishes <code>BidPlaced</code>.</p>
        <p><b>Resilience:</b> events carry ids; clients reconnect with jitter and ask for events since their last id. Restart gateways one by one.</p>`,
      hint: 'Separate placing a bid from watching bids.'
    }
  });
})();
