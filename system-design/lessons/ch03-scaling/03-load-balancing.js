(function () {
  window.LESSONS.push({
    id: 'load-balancing',
    title: 'Load Balancing',
    summary: 'Layer 4 versus layer 7 balancers, and the algorithms that pick a server: round robin, least connections, weighted, and hashing. What each does with slow servers and uneven requests.',
    sections: [
      {
        heading: 'Layer 4 and layer 7',
        html: `
          <p>A load balancer spreads requests across servers. It can work at two levels:</p>
          <ul>
            <li><b>Layer 4 (transport):</b> it sees IP addresses and ports, and forwards whole TCP connections. Very fast and cheap, but it cannot see URLs or headers.</li>
            <li><b>Layer 7 (application):</b> it understands HTTP. It can route <code>/api</code> and <code>/images</code> differently, terminate TLS, retry a failed request on another server, and balance each request separately even on one long-lived connection.</li>
          </ul>
          <p>Many setups use both: a layer 4 balancer at the edge in front of a fleet of layer 7 proxies.</p>`
      },
      {
        heading: 'The algorithms',
        html: `
          <ul>
            <li><b>Round robin:</b> 1, 2, 3, 1, 2, 3… Simple and fair when servers are equal and requests cost the same.</li>
            <li><b>Weighted round robin:</b> a bigger server gets proportionally more turns.</li>
            <li><b>Least connections</b> (or least outstanding requests): send to the server with the fewest requests in progress. Adapts naturally to slow servers and expensive requests.</li>
            <li><b>Power of two choices:</b> pick two servers at random and send to the less busy one. Nearly as good as least connections, with far less coordination between many balancers.</li>
            <li><b>Hashing</b> (for example by user id or URL): the same key always goes to the same server, so that server's local cache stays warm. Consistent hashing keeps most keys in place when servers are added or removed (Chapter 4 and Chapter 5 cover it).</li>
          </ul>`
      },
      {
        heading: 'Try the algorithms',
        html: `<p>The scene steps through the same traffic under each algorithm, with one server that has become slow. Below it, a live simulation lets you switch algorithms, make a server slow, and mix in heavy requests while you watch each server\'s queue.</p>`
      },
      {
        heading: 'Choosing',
        html: `
          <ul>
            <li>Equal servers, cheap equal requests: round robin is fine.</li>
            <li>Requests of very different cost (search vs. ping), or servers that sometimes slow down: least connections or power of two choices.</li>
            <li>A cache on each server, or work tied to a key: hashing, ideally consistent hashing.</li>
            <li>Mixed hardware: weights.</li>
          </ul>`,
        tip: 'The load balancer itself must not be a single point of failure. Run it as a managed, redundant service, or as a pair (or fleet) with a shared address.'
      }
    ],
    mistakes: [
      'Using round robin when some requests are 100× more expensive than others.',
      'Keeping a slow server in rotation at full share.',
      'Hashing with plain modulo, so adding one server reshuffles nearly every key.',
      'Running a single load balancer instance.'
    ],
    recap: [
      'Layer 4 forwards connections; layer 7 understands HTTP and routes per request.',
      'Round robin for equal work; least connections or two choices for uneven work and slow servers.',
      'Hashing keeps a key on one server; consistent hashing limits reshuffling.',
      'Make the balancer itself redundant.'
    ],
    exercises: [
      {
        id: 'lb-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'Uneven requests',
        instructions: '<p>An API mixes tiny requests (5 ms) with report exports (5 seconds). With round robin, some servers pile up exports while others sit idle, and p99 is terrible. Which algorithm fits best?</p>',
        options: [
          { text: 'Round robin with more servers', why: 'It still ignores how busy each server is.' },
          { text: 'Least outstanding requests (or power of two choices)', why: 'Yes. Servers busy with exports get fewer new requests automatically.' },
          { text: 'Hashing by user id', why: 'That ties users to servers regardless of load.' },
          { text: 'Random', why: 'Random also ignores load.' }
        ],
        answer: 1,
        hint: 'Which algorithm looks at current load?'
      },
      {
        id: 'lb-code',
        title: 'Pick the least busy server',
        instructions: '<p>Write <code>pick(servers)</code>. Each server is <code>{ name, active, healthy }</code>. Return the <b>name</b> of the healthy server with the fewest active requests. If two tie, return the first one in the list. If none is healthy, return <code>null</code>.</p>',
        starter: `function pick(servers) {
  // your code here
}

console.log(pick([
  { name: 'a', active: 4, healthy: true },
  { name: 'b', active: 1, healthy: true },
  { name: 'c', active: 0, healthy: false }
]));`,
        solution: `function pick(servers) {
  let best = null;
  for (const s of servers) {
    if (!s.healthy) continue;
    if (best === null || s.active < best.active) best = s;
  }
  return best ? best.name : null;
}

console.log(pick([
  { name: 'a', active: 4, healthy: true },
  { name: 'b', active: 1, healthy: true },
  { name: 'c', active: 0, healthy: false }
]));`,
        tests: `
          test('skips unhealthy servers', () => assertEqual(pick([{ name: 'a', active: 4, healthy: true }, { name: 'b', active: 1, healthy: true }, { name: 'c', active: 0, healthy: false }]), 'b'));
          test('first wins a tie', () => assertEqual(pick([{ name: 'x', active: 2, healthy: true }, { name: 'y', active: 2, healthy: true }]), 'x'));
          test('null when none healthy', () => assertEqual(pick([{ name: 'x', active: 0, healthy: false }]), null));
          test('empty list', () => assertEqual(pick([]), null));
        `,
        hint: 'Loop once, remembering the best healthy server so far. Use < (not <=) so the first one wins a tie.'
      },
      {
        id: 'lb-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Layer 4 or layer 7?',
        instructions: '<p>Which kind of balancer can do each job?</p>',
        buckets: ['Needs layer 7', 'Layer 4 is enough'],
        items: [
          { text: 'Send /images/* to a different pool than /api/*', bucket: 'Needs layer 7', why: 'Needs to read the URL.' },
          { text: 'Spread raw TCP connections for a database proxy fleet', bucket: 'Layer 4 is enough', why: 'No HTTP involved.' },
          { text: 'Retry a failed HTTP request on another server', bucket: 'Needs layer 7', why: 'Must understand requests and responses.' },
          { text: 'Forward game traffic (UDP) to game servers', bucket: 'Layer 4 is enough', why: 'Transport level only.' },
          { text: 'Route by a header such as X-Tenant', bucket: 'Needs layer 7', why: 'Must read headers.' }
        ],
        hint: 'Does it need to read HTTP?'
      }
    ],
    quiz: [
      { q: 'A layer 7 load balancer can…', options: ['Route by URL path', 'Only see IP and port', 'Not terminate TLS', 'Only handle UDP'], answer: 0, explain: 'It understands HTTP.' },
      { q: 'Which algorithm adapts to a slow server automatically?', options: ['Round robin', 'Least connections', 'Fixed weights', 'Hashing'], answer: 1, explain: 'A slow server keeps more requests open, so gets fewer new ones.' },
      { q: 'What does "power of two choices" do?', options: ['Picks two random servers and uses the less busy one', 'Uses two balancers', 'Doubles capacity', 'Sends every request twice'], answer: 0, explain: 'Cheap and effective.' },
      { q: 'Why hash by URL or user?', options: ['To keep a server\'s local cache warm for that key', 'For security', 'To slow down attackers', 'It is the fastest algorithm'], answer: 0, explain: 'Same key, same server.' },
      { q: 'Plain modulo hashing has the problem that…', options: ['Adding one server moves most keys', 'It is too slow', 'It needs layer 7', 'It cannot hash strings'], answer: 0, explain: 'Consistent hashing fixes that.' }
    ],
    project: {
      id: 'lb-project',
      kind: 'decision',
      title: 'Choose balancing for three services',
      instructions: '<p>Pick a load-balancing approach for each service and justify it.</p><ol><li>A stateless JSON API with equal servers and cheap, similar requests.</li><li>An image thumbnail service where each server keeps a local cache of recent thumbnails.</li><li>A search service where queries take 10 ms to 3 s, and servers sometimes slow down during garbage collection.</li></ol>',
      prompts: [
        { label: 'JSON API', rows: 2 },
        { label: 'Thumbnail service', rows: 2 },
        { label: 'Search service', rows: 2 }
      ],
      checklist: [
        'I used a simple algorithm where work is even.',
        'I used key-based (consistent) hashing where local caches matter.',
        'I used a load-aware algorithm where work is uneven.',
        'I kept health checks in all three.'
      ],
      model: `<ol>
        <li><b>JSON API:</b> round robin (or two choices) behind a layer 7 balancer with health checks.</li>
        <li><b>Thumbnails:</b> consistent hashing by image id so each thumbnail is cached on one server; adding a server moves only a small share of keys.</li>
        <li><b>Search:</b> least outstanding requests or power of two choices, plus timeouts, so slow servers get less work automatically.</li>
      </ol>`,
      hint: 'Even work, cache locality, uneven work.'
    }
  });
})();
