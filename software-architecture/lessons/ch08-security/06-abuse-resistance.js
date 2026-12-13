(function () {
  var bare = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 150, label: 'Users and bots' },
      { id: 'lb', type: 'lb', x: 280, y: 150 },
      { id: 'app', type: 'service', x: 520, y: 150, label: 'Shop' },
      { id: 'db', type: 'db', x: 740, y: 150 }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'app' }, { from: 'app', to: 'db' }]
  };
  var shielded = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 150, label: 'Users and bots' },
      { id: 'cdn', type: 'cdn', x: 190, y: 150, label: 'CDN + WAF' },
      { id: 'gw', type: 'gateway', x: 370, y: 150, label: 'Gateway (rate limits)' },
      { id: 'lb', type: 'lb', x: 540, y: 60 },
      { id: 'app', type: 'service', x: 540, y: 240, label: 'Shop', props: { replicas: 3 } },
      { id: 'db', type: 'db', x: 740, y: 240 }
    ],
    edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'gw' }, { from: 'gw', to: 'lb' }, { from: 'lb', to: 'app' }, { from: 'app', to: 'db' }]
  };
  window.LESSONS.push({
    id: 'abuse-resistance',
    title: 'Abuse and Attack Resistance',
    summary: 'Some traffic is hostile: floods that try to knock you over, bots that scrape or stuff credentials, and customers who simply use too much. Layered defences at the edge stop most of it before it reaches your services.',
    sections: [
      {
        heading: 'Kinds of abuse',
        html: `
          <ul>
            <li><b>Volumetric DDoS:</b> enormous traffic (hundreds of gigabits) from many machines, to fill your network links.</li>
            <li><b>Protocol attacks:</b> half-open connections and malformed packets that exhaust load balancers and servers.</li>
            <li><b>Application-layer (layer 7) floods:</b> requests that look real but hit expensive pages (search, checkout) to exhaust CPU and databases.</li>
            <li><b>Bots:</b> credential stuffing, scraping prices, buying up tickets, fake sign-ups.</li>
            <li><b>Over-use:</b> a legitimate customer\'s script calling your API in a tight loop.</li>
          </ul>`
      },
      {
        heading: 'Layers of defence',
        html: `
          <ol>
            <li><b>CDN / DDoS protection at the edge:</b> a huge network absorbs volumetric floods and protocol attacks long before they reach you. Cached pages are served without touching your servers at all.</li>
            <li><b>Web application firewall (WAF):</b> rules that block known attack patterns (injection, bad bots, traffic from abusive sources).</li>
            <li><b>Rate limits and quotas</b> at the gateway: per IP, per user, per API key, per tenant. Answer <code>429</code> early and cheaply.</li>
            <li><b>Bot defences</b> on sensitive actions: challenges, device signals, MFA on suspicious logins.</li>
            <li><b>Elastic, protected core:</b> autoscaling, load shedding (drop low-priority work first) and caches in front of expensive queries.</li>
          </ol>`
      },
      {
        heading: 'A flood hits the shop',
        html: '<p>Step through a flood against a shop with no protection, then with each layer added.</p>'
      },
      {
        heading: 'Design for cheap rejection',
        html: `
          <p>The key idea: <b>rejecting bad traffic must be much cheaper than serving it</b>, and should happen as far out as possible. A request blocked at the CDN costs you nothing; one that reaches the database before being rejected costs as much as a real order.</p>
          <p>Also limit the expensive operations themselves: cap page sizes, time out slow queries, require sign-in for costly searches, and put an upper bound on what any one client can ask for.</p>`,
        tip: 'Turn on edge protection before you need it. Under attack is the worst time to move DNS and learn a new dashboard.'
      }
    ],
    mistakes: [
      'Origin servers reachable directly, so attackers bypass the CDN.',
      'Rate limiting only by IP, which botnets and shared offices defeat.',
      'Expensive endpoints (search, export) with no limits.',
      'Autoscaling as the only defence: the attacker sends the bill.'
    ],
    recap: [
      'Volumetric, protocol and application floods, bots and over-use need different defences.',
      'Layers: CDN/DDoS edge, WAF, rate limits and quotas, bot defences, an elastic core.',
      'Reject bad traffic early and cheaply.',
      'Hide origins behind the edge.',
      'Limit expensive operations themselves.'
    ],
    exercises: [
      {
        id: 'ab-design',
        kind: 'design',
        title: 'Put a shield in front',
        instructions: `<p>The shop has nothing in front of its load balancer. Add a <b>CDN</b> (with WAF) at the edge and an <b>API gateway</b> for rate limits, so traffic flows users → CDN → gateway → load balancer → shop. Users must not reach the load balancer directly.</p>`,
        palette: ['client', 'cdn', 'gateway', 'lb', 'service', 'db', 'cache'],
        starter: bare,
        rubric: [
          { text: 'There is a CDN at the edge', has: 'cdn', why: 'Add a CDN.' },
          { text: 'There is a gateway for rate limits', has: 'gateway', why: 'Add an API gateway.' },
          { text: 'Traffic goes users → CDN → gateway → load balancer', path: ['client', 'cdn', 'gateway', 'lb'], why: 'Connect them in that order.' },
          { text: 'Users cannot bypass the edge', noEdge: ['client', 'lb'], why: 'Remove the arrow from users to the load balancer; origins stay hidden.' },
          { text: 'The shop still reaches its database', path: ['lb', 'service', 'db'], why: 'Keep load balancer → shop → database.' }
        ],
        reference: shielded,
        referenceNote: '<p>Volumetric floods end at the CDN, the WAF filters known attacks, and the gateway answers 429 to anyone over their limit. Only real, limited traffic reaches the shop.</p>',
        hint: 'Remove users → load balancer, then add CDN and gateway in between.'
      },
      {
        id: 'ab-layer',
        kind: 'scenario',
        type: 'sort',
        title: 'Which layer stops it?',
        instructions: '<p>Which defence layer is the best first answer to each problem?</p>',
        buckets: ['CDN / DDoS edge', 'WAF', 'Rate limits / quotas', 'Bot defences'],
        items: [
          { text: '400 Gbit/s of junk UDP traffic', bucket: 'CDN / DDoS edge', why: 'Only a huge network can absorb it.' },
          { text: 'Requests containing SQL injection patterns', bucket: 'WAF', why: 'Known attack signatures.' },
          { text: 'A customer\'s script calling the API 3,000 times a second', bucket: 'Rate limits / quotas', why: 'Per key or tenant limits.' },
          { text: 'Thousands of login attempts with leaked passwords from residential IPs', bucket: 'Bot defences', why: 'Challenges, device signals, MFA.' }
        ],
        hint: 'Volume, pattern, amount per client, or automation?'
      }
    ],
    quiz: [
      { q: 'Where is it cheapest to reject a malicious request?', options: ['In the database', 'At the edge (CDN/WAF), before it reaches your servers', 'In the browser', 'In the logs'], answer: 1, explain: 'Reject early.' },
      { q: 'Why hide origin servers behind the CDN?', options: ['For SEO', 'So attackers cannot bypass the edge protection', 'To save DNS costs', 'It is required by HTTP'], answer: 1, explain: 'Otherwise the shield is useless.' },
      { q: 'What does a WAF do?', options: ['Stores web pages', 'Blocks requests matching known attack patterns', 'Encrypts disks', 'Balances load'], answer: 1, explain: 'Rules at the edge.' },
      { q: 'Why is autoscaling alone a weak DDoS defence?', options: ['It is too fast', 'You pay for serving the attack, and databases may still fall over', 'It does not exist', 'It blocks users'], answer: 1, explain: 'The attacker sends the bill.' },
      { q: 'A layer-7 flood targets…', options: ['Network cables', 'Expensive application operations such as search', 'DNS only', 'Email'], answer: 1, explain: 'Looks like real traffic.' }
    ],
    project: {
      id: 'ab-project',
      kind: 'decision',
      title: 'Prepare a ticket site for a big on-sale',
      instructions: `<p>A ticket site opens sales for a world tour on Friday at 10:00. Expect 2 million real fans in the first minutes, bots trying to buy tickets for resale, and possibly a DDoS from a competitor.</p>`,
      prompts: [
        { label: 'Edge and DDoS protection', rows: 3 },
        { label: 'Keeping bots from buying tickets', rows: 3 },
        { label: 'Protecting the core under real load', rows: 3 }
      ],
      checklist: [
        'CDN with DDoS protection and WAF; origins reachable only from the CDN; static pages cached.',
        'A virtual waiting room that admits fans at a controlled rate.',
        'Bot defences: challenges, verified accounts, per-account ticket limits, device signals.',
        'Rate limits per account and IP at the gateway; load shedding; expensive searches cached or limited.'
      ],
      model: `<p><b>Edge:</b> CDN with DDoS protection and WAF in front of everything; origins only accept CDN traffic; event pages fully cached.</p>
        <p><b>Bots:</b> a queue page (virtual waiting room) gives each visitor a signed place in line; entry needs a verified account and passes a challenge; 4 tickets per account; suspicious devices get extra checks.</p>
        <p><b>Core:</b> the waiting room admits fans at the rate checkout can handle; gateway rate limits per account; seat maps served from cache; low-priority work (emails, analytics) shed to queues during the peak.</p>`,
      hint: 'Control the rate at which anyone reaches checkout.'
    }
  });
})();
