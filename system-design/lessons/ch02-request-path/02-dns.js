(function () {
  window.LESSONS.push({
    id: 'dns',
    title: 'DNS for System Designers',
    summary: 'How a name becomes an address, why answers are cached at every level, what TTLs control, and how GeoDNS and DNS failover work, including their limits.',
    sections: [
      {
        heading: 'The resolution chain',
        html: `
          <p>When a device needs the address of <code>shop.example.com</code>, it asks a <b>recursive resolver</b> (run by the internet provider, or a public one). If the resolver has no cached answer, it walks the hierarchy:</p>
          <ol>
            <li>A <b>root server</b> says which servers handle <code>.com</code>.</li>
            <li>A <b>.com TLD server</b> says which servers are authoritative for <code>example.com</code>.</li>
            <li>The <b>authoritative server</b> for <code>example.com</code> gives the actual address.</li>
          </ol>
          <p>Every answer comes with a <b>TTL</b> (time to live) that says how long it may be cached. Caches exist in the browser, the operating system, the resolver, and the resolver's caches of the root and TLD answers. Most lookups never reach your authoritative server at all.</p>`
      },
      {
        heading: 'Watch a lookup',
        html: `<p>Step through a cold lookup, then a warm one. Watch which caches answer, and how the time drops.</p>`
      },
      {
        heading: 'TTLs: a trade-off',
        html: `
          <ul>
            <li><b>Long TTL</b> (hours): fewer lookups, faster for users, less load on DNS, but changes spread slowly.</li>
            <li><b>Short TTL</b> (30-60 seconds): changes spread fast, but more lookups and a little more latency.</li>
          </ul>
          <p>A common practice: keep TTLs moderate (a few minutes) for records you may need to change in an emergency, and <b>lower the TTL well before a planned migration</b> so the old, long-cached answers expire in time.</p>`
      },
      {
        heading: 'GeoDNS and failover',
        html: `
          <p>The authoritative server can give <b>different answers to different users</b>:</p>
          <ul>
            <li><b>GeoDNS / latency-based routing:</b> users in Asia get the Singapore address, users in Europe the Frankfurt one.</li>
            <li><b>Weighted answers:</b> send 10% of users to a new setup.</li>
            <li><b>DNS failover:</b> health checks watch each region; when one fails, DNS stops handing out its address.</li>
          </ul>
          <p><b>The limits:</b> DNS failover is only as fast as caches expire. Some resolvers and devices keep answers longer than the TTL, and apps that already resolved the name keep their open connections. Failover often takes minutes, sometimes much longer for a few users. For fast failover inside a region, use load balancers with health checks; for global failover, use DNS together with anycast or a global load balancer.</p>`,
        tip: 'DNS is also a dependency. If your DNS provider is down, nobody can find you, even if every server is healthy. Large sites use two DNS providers.'
      }
    ],
    mistakes: [
      'Changing a record with a 24-hour TTL and expecting users to move in minutes.',
      'Relying on DNS failover for second-level recovery.',
      'Forgetting that clients keep connections open after DNS changes.',
      'Running DNS with a single provider for a critical site.'
    ],
    recap: [
      'Resolver → root → TLD → authoritative, with caching at every level.',
      'The TTL sets how long answers are cached: speed versus agility.',
      'Lower TTLs before planned changes.',
      'GeoDNS routes users to nearby regions; DNS failover works but is slow and uneven.'
    ],
    exercises: [
      {
        id: 'dns-slow',
        kind: 'scenario',
        type: 'choice',
        title: 'Why did failover take 20 minutes?',
        instructions: '<p>Your Europe region failed at 14:00. DNS health checks noticed within 30 seconds and removed its address. The record\'s TTL is 300 seconds. Yet some users still hit the dead region at 14:20. Why?</p>',
        options: [
          { text: 'The health check was broken.', why: 'It noticed in 30 seconds.' },
          { text: 'Some resolvers and devices cached the answer longer than the TTL, and some apps kept existing connections to the old address.', why: 'Yes. TTLs are advice that not every cache follows exactly, and open connections ignore DNS entirely.' },
          { text: 'DNS answers are never cached.', why: 'They are cached at many levels.' },
          { text: 'The TTL was 20 minutes.', why: 'It was 5 minutes.' }
        ],
        answer: 1,
        hint: 'Who else remembers the old answer?'
      },
      {
        id: 'dns-ttl',
        kind: 'estimate',
        title: 'Lookups saved by caching',
        instructions: '<p>A resolver serves 1 million users, who together look up your name 50,000 times per hour. With a TTL of 300 seconds, at most how many lookups per hour does this resolver send to your authoritative server?</p>',
        answer: 12,
        range: [12, 12],
        unit: 'lookups per hour',
        steps: 'It only asks again when the cached answer expires: 3,600 ÷ 300 = <b>12 times an hour</b>, instead of 50,000.',
        hint: 'How often does the cached answer expire?'
      },
      {
        id: 'dns-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Short or long TTL?',
        instructions: '<p>Choose a TTL style for each record.</p>',
        buckets: ['Short (≤ 1-5 min)', 'Long (hours or more)'],
        items: [
          { text: 'The main API name, used for regional failover', bucket: 'Short (≤ 1-5 min)', why: 'You may need to change it quickly.' },
          { text: 'A record you will migrate next week', bucket: 'Short (≤ 1-5 min)', why: 'Lower it now so old answers expire before the move.' },
          { text: 'The name servers of your domain, which never change', bucket: 'Long (hours or more)', why: 'Stable; caching saves lookups.' },
          { text: 'A mail server record that has not changed in years', bucket: 'Long (hours or more)', why: 'Stable.' }
        ],
        hint: 'Will you need to change it in a hurry?'
      }
    ],
    quiz: [
      { q: 'Which server gives the final answer for example.com?', options: ['Root', 'TLD', 'Authoritative', 'Browser'], answer: 2, explain: 'The authoritative server holds the records.' },
      { q: 'What does a TTL control?', options: ['How long an answer may be cached', 'Encryption', 'Server size', 'Request timeout'], answer: 0, explain: 'Time to live for cached answers.' },
      { q: 'Before a planned move to new servers, you should…', options: ['Raise the TTL', 'Lower the TTL in advance', 'Delete DNS', 'Do nothing'], answer: 1, explain: 'So old answers expire quickly at the switch.' },
      { q: 'GeoDNS…', options: ['Gives users different answers based on their location', 'Encrypts DNS', 'Speeds up databases', 'Replaces load balancers'], answer: 0, explain: 'Routes users to nearby regions.' },
      { q: 'Why is DNS failover slow for some users?', options: ['Caches and open connections keep old answers', 'DNS is always slow', 'Health checks take hours', 'TTL must be one day'], answer: 0, explain: 'Not every cache honours the TTL exactly.' }
    ],
    project: {
      id: 'dns-project',
      kind: 'decision',
      title: 'Plan a data-centre move',
      instructions: '<p>A shop moves from its old data centre to a cloud region next Saturday. Its main record <code>shop.example.com</code> has a 24-hour TTL. Write the DNS part of the migration plan.</p>',
      prompts: [
        { label: 'What to do this week', rows: 3 },
        { label: 'What to do on Saturday', rows: 3 },
        { label: 'How to handle users who still reach the old site', rows: 3 }
      ],
      checklist: [
        'I lowered the TTL at least 24 hours before the move.',
        'I kept the old site running (or forwarding) after the switch.',
        'I planned to watch traffic on the old site until it drops to near zero.',
        'I planned to raise the TTL again afterwards.'
      ],
      model: `<ul>
        <li><b>This week:</b> lower the TTL from 24 hours to 60 seconds at least a day (ideally two) before Saturday, so every cache picks up the short TTL.</li>
        <li><b>Saturday:</b> switch the record to the new address; most users move within minutes.</li>
        <li><b>Stragglers:</b> keep the old site up, forwarding or proxying to the new one, and watch its traffic for a few days. Then shut it down and raise the TTL to something like an hour.</li>
      </ul>`,
      hint: 'The old 24-hour TTL is what makes this hard.'
    }
  });
})();
