(function () {
  window.LESSONS.push({
    id: 'request-life',
    title: 'Life of a Request',
    summary: 'Follow one request from a phone to a server and back: DNS, TCP, TLS, HTTP, the load balancer, the app and the data, and where the milliseconds go.',
    sections: [
      {
        heading: 'From tap to answer',
        html: `
          <p>When someone taps "Open feed", a lot happens before the first byte of the answer arrives:</p>
          <ol>
            <li><b>DNS:</b> the phone turns <code>api.example.com</code> into an IP address (often answered from a cache).</li>
            <li><b>TCP:</b> it opens a connection with a three-way handshake: one round trip.</li>
            <li><b>TLS:</b> it agrees on encryption keys and checks the certificate: one more round trip with TLS 1.3 (two with older versions).</li>
            <li><b>HTTP request:</b> the request travels to the server: half a round trip.</li>
            <li><b>Load balancer → app → cache or database:</b> work inside the data centre.</li>
            <li><b>Response:</b> the answer travels back: the other half of the round trip.</li>
          </ol>
          <p>Each round trip costs the distance between the user and the server, there and back. That is why the network often costs more than the work itself.</p>`
      },
      {
        heading: 'Follow one request',
        html: `<p>Step through one request from a phone in Berlin to servers in Virginia, USA. The timing strip adds up each hop. Notice how much of the total is spent just crossing the ocean, before the app does anything.</p>`
      },
      {
        heading: 'Where the time goes',
        html: `
          <p>For a user 6,000 km from the server (about 80 ms round trip), a first request looks roughly like this:</p>
          <table class="tbl">
            <tr><th>Step</th><th>Time</th></tr>
            <tr><td>DNS lookup (not cached)</td><td>20-60 ms</td></tr>
            <tr><td>TCP handshake (1 round trip)</td><td>80 ms</td></tr>
            <tr><td>TLS 1.3 handshake (1 round trip)</td><td>80 ms</td></tr>
            <tr><td>Request + response (1 round trip)</td><td>80 ms</td></tr>
            <tr><td>Load balancer, app, cache, database</td><td>10-50 ms</td></tr>
            <tr><td><b>Total</b></td><td><b>about 270-350 ms</b></td></tr>
          </table>
          <p>The second request on the same connection skips DNS, TCP and TLS: only about 80 ms plus server time. That is why <b>connection reuse</b> (keep-alive, HTTP/2 and HTTP/3 multiplexing) matters so much.</p>`
      },
      {
        heading: 'Making it faster',
        html: `
          <ul>
            <li><b>Move the handshakes closer:</b> a CDN or edge proxy near the user does TCP and TLS over a short distance, then uses a warm, long-lived connection to the origin.</li>
            <li><b>Reuse connections:</b> keep-alive and HTTP/2 send many requests over one connection.</li>
            <li><b>Fewer round trips:</b> TLS 1.3 needs one round trip instead of two; HTTP/3 (over QUIC) combines the transport and TLS handshakes, and can resume with zero.</li>
            <li><b>Cache DNS answers:</b> sensible TTLs mean most lookups never leave the device.</li>
            <li><b>Do less in series:</b> inside the data centre, call services in parallel where you can.</li>
          </ul>`,
        tip: 'When a page feels slow, first ask how many round trips it needs and how long each one is. Server time is often the smaller part.'
      }
    ],
    mistakes: [
      'Optimising server code by 5 ms while every request pays 250 ms of handshakes across an ocean.',
      'Opening a new connection for every request.',
      'Forgetting DNS in latency estimates for first visits.',
      'Calling backend services one after another when they could run in parallel.'
    ],
    recap: [
      'A first request pays for DNS, a TCP handshake, a TLS handshake and the request round trip.',
      'Each round trip costs the distance there and back.',
      'Connection reuse and newer protocols cut round trips.',
      'Edges near users shorten the expensive handshakes.'
    ],
    exercises: [
      {
        id: 'rl-300',
        kind: 'estimate',
        title: 'Where do the 300 ms go?',
        instructions: '<p>A user in Sydney opens an app whose servers are in London. The round trip is about 250 ms. The DNS answer is cached on the phone. The app uses TLS 1.3 and the server takes 30 ms to answer. How long until the first response arrives, in ms? (TCP: 1 round trip, TLS: 1, request/response: 1.)</p>',
        answer: 780,
        range: [740, 820],
        unit: 'ms',
        steps: 'Three round trips: 3 × 250 = 750 ms, plus 30 ms server time = <b>780 ms</b>. The server\'s 30 ms is under 4% of the total.',
        hint: 'Count round trips, multiply by 250, then add server time.'
      },
      {
        id: 'rl-second',
        kind: 'scenario',
        type: 'choice',
        title: 'The second request',
        instructions: '<p>Same user, same app. They tap again 10 seconds later and the connection is still open. Roughly how long now?</p>',
        options: [
          { text: 'About 780 ms again.', why: 'The connection is reused, so no new handshakes.' },
          { text: 'About 280 ms: one round trip plus server time.', why: 'Yes. Only the request and response cross the ocean.' },
          { text: 'About 30 ms.', why: 'The request still has to travel to London and back.' },
          { text: 'About 2 seconds.', why: 'Reusing a connection makes it faster, not slower.' }
        ],
        answer: 1,
        hint: 'Which steps does a reused connection skip?'
      },
      {
        id: 'rl-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the steps',
        instructions: '<p>Put the steps of a first HTTPS request in order.</p>',
        items: ['DNS lookup', 'TCP handshake', 'TLS handshake', 'HTTP request reaches the load balancer', 'App reads from cache or database', 'Response travels back'],
        hint: 'You need an address before a connection, and a connection before encryption.'
      }
    ],
    quiz: [
      { q: 'What does DNS do?', options: ['Encrypts traffic', 'Turns a name into an IP address', 'Balances load', 'Stores data'], answer: 1, explain: 'It resolves names to addresses.' },
      { q: 'How many round trips does a TLS 1.3 handshake add?', options: ['0', '1', '3', '10'], answer: 1, explain: 'One (older TLS needed two).' },
      { q: 'Why does connection reuse matter?', options: ['It skips the TCP and TLS handshakes on later requests', 'It makes servers cheaper', 'It hides errors', 'It is required by law'], answer: 0, explain: 'Fewer round trips.' },
      { q: 'A user is far from the server. What usually dominates first-request latency?', options: ['Server CPU', 'Network round trips', 'Disk size', 'Logo size'], answer: 1, explain: 'Distance × number of round trips.' },
      { q: 'How does a nearby edge proxy help?', options: ['It does the handshakes over a short distance and keeps warm connections to the origin', 'It deletes requests', 'It makes the database bigger', 'It removes TLS'], answer: 0, explain: 'Short handshakes, long-lived back-end connections.' }
    ],
    project: {
      id: 'rl-project',
      kind: 'decision',
      title: 'Speed up a slow first load',
      instructions: '<p>An online learning app is hosted only in Frankfurt. Students in Brazil report that the app takes 2 seconds to show anything. The page makes 6 API calls, one after another, each on a new connection. Propose changes, in order of impact.</p>',
      prompts: [
        { label: 'What you measured or estimated first', rows: 3 },
        { label: 'Your changes, biggest impact first', rows: 5 }
      ],
      checklist: [
        'I estimated the round-trip time (Brazil to Frankfurt is roughly 200 ms).',
        'I reused connections instead of a new one per call.',
        'I ran independent calls in parallel or combined them.',
        'I moved handshakes or content closer to users (CDN or edge).',
        'I considered a region closer to the users if latency still matters.'
      ],
      model: `<p><b>Estimate:</b> about 200 ms per round trip. Six sequential calls on new connections each need TCP + TLS + request = 3 round trips: 6 × 600 ms ≈ 3.6 s. That explains the slowness.</p>
        <ol>
          <li>Reuse one connection (keep-alive / HTTP/2): 1 handshake, then 6 × 200 ms ≈ 1.6 s.</li>
          <li>Run the independent calls in parallel, or add one endpoint that returns everything the first screen needs: about 600 ms.</li>
          <li>Put a CDN / edge in São Paulo: static files and handshakes become local; API calls use warm connections to Frankfurt.</li>
          <li>If Brazil grows, add a region nearby for the read-heavy APIs.</li>
        </ol>`,
      hint: 'Count round trips per call, then remove as many as you can.'
    }
  });
})();
