(function () {
  window.LESSONS.push({
    id: 'how-systems-fail',
    title: 'How Systems Fail',
    summary: 'The kinds of failure real systems meet (hardware, software, human, dependency), how one slow part cascades into a total outage, and gray failures that health checks miss.',
    sections: [
      {
        heading: 'Everything fails, all the time',
        html: `
          <p>At scale, failure is not an event; it is the weather. With 10,000 disks, several die every day. Designing for reliability starts with knowing what goes wrong:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>Examples</th></tr>
            <tr><td><b>Hardware</b></td><td>Disks, memory, power supplies, network cards, a whole rack losing power</td></tr>
            <tr><td><b>Software</b></td><td>Bugs, memory leaks, a leap second, a certificate expiring, a config typo</td></tr>
            <tr><td><b>Human</b></td><td>A bad deploy, a wrong command in production, a deleted table. The most common cause of big outages.</td></tr>
            <tr><td><b>Dependencies</b></td><td>A cloud region, DNS, a payment provider, an internal service owned by another team</td></tr>
            <tr><td><b>Load</b></td><td>A traffic spike, a retry storm, a batch job at the wrong time</td></tr>
          </table>`
      },
      {
        heading: 'Watch a cascade',
        html: `
          <p>Step through the scene: one slow dependency, deep inside, slowly takes down services that never touch it directly.</p>`
      },
      {
        heading: 'Cascading failure',
        html: `
          <p>Most big outages are <b>cascades</b>: a small problem spreads. The classic chain:</p>
          <ol>
            <li>A dependency gets slow (not down, slow).</li>
            <li>Callers wait for it, so their threads and connections stay busy longer.</li>
            <li>Their pools fill up; now they are slow for <i>everything</i>, including requests that do not need that dependency.</li>
            <li>Their callers wait on them… and retries multiply the load on the part that was already struggling.</li>
          </ol>
          <p>The defences in this chapter each break one link in that chain: timeouts (stop waiting), retries with backoff (do not multiply load), circuit breakers (stop calling), bulkheads (keep pools separate), load shedding (refuse early).</p>`
      },
      {
        heading: 'Gray failure',
        html: `
          <p>A <b>gray failure</b> is a component that is broken for users but looks healthy to its monitors: the health check passes but 20% of real requests time out; one network path drops packets; a disk is slow but not dead. Gray failures cause the longest incidents because automation does not react.</p>
          <p>Defences: measure from the <b>client\'s side</b> (what callers experience), compare instances with each other (outlier detection), and alert on user-facing symptoms, not just on "is it up".</p>`,
        tip: 'In a post-incident review, ask "why did this spread?" as well as "why did this break?" The spreading is usually the part you can fix for good.'
      }
    ],
    mistakes: [
      'Planning only for components that crash cleanly, not ones that get slow.',
      'Treating human error as the root cause instead of asking why the system allowed it.',
      'Shared thread pools, so one slow dependency blocks unrelated requests.',
      'Health checks that test "the process is running" rather than "users are served".'
    ],
    recap: [
      'Hardware, software, humans, dependencies and load all cause failures.',
      'Slow is often worse than down.',
      'Cascades spread through waiting, full pools and retries.',
      'Each resilience pattern breaks one link in the chain.',
      'Gray failures look healthy to monitors; measure from the caller\'s side.'
    ],
    exercises: [
      {
        id: 'hsf-root',
        kind: 'scenario',
        type: 'choice',
        title: 'Find the root cause',
        instructions: '<p>Timeline: 14:02 the recommendations service gets slow (a bad index). 14:05 product pages time out. 14:07 checkout times out too, although checkout never calls recommendations. 14:09 everything is down. Product pages and checkout run in the same web servers with one shared pool of 200 worker threads. What let the failure spread to checkout?</p>',
        options: [
          { text: 'Checkout has a bug.', why: 'Checkout code did not change.' },
          { text: 'Product-page requests waiting on recommendations used up the shared thread pool, so checkout requests had no threads left.', why: 'Yes. A shared pool turned one slow dependency into a full outage.' },
          { text: 'The database was down.', why: 'Nothing points to the database.' },
          { text: 'Too many users.', why: 'Traffic was normal.' }
        ],
        answer: 1,
        hint: 'What do checkout and product pages share?'
      },
      {
        id: 'hsf-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Classify the failure',
        instructions: '<p>Sort each incident by its main cause.</p>',
        buckets: ['Hardware', 'Software', 'Human', 'Dependency'],
        items: [
          { text: 'A TLS certificate expired and all API calls failed', bucket: 'Software', why: 'A time bomb in configuration.' },
          { text: 'An engineer ran a delete script against production instead of staging', bucket: 'Human', why: 'Wrong environment.' },
          { text: 'A rack\'s power supply failed', bucket: 'Hardware', why: 'Physical failure.' },
          { text: 'The SMS provider was down for two hours', bucket: 'Dependency', why: 'A third party.' },
          { text: 'A memory leak crashed servers every 3 days', bucket: 'Software', why: 'A bug.' }
        ],
        hint: 'What actually broke first?'
      }
    ],
    quiz: [
      { q: 'Why is a slow dependency often worse than a dead one?', options: ['Callers keep waiting, tying up threads and connections', 'It uses more disk', 'It is cheaper', 'It is not worse'], answer: 0, explain: 'A dead one fails fast.' },
      { q: 'A gray failure is…', options: ['Broken for users but healthy-looking to monitors', 'A planned outage', 'A disk failure', 'A failure at night'], answer: 0, explain: 'Health checks pass; users suffer.' },
      { q: 'The most common cause of big outages is…', options: ['Human changes such as deploys and config', 'Cosmic rays', 'Disk failures', 'DNS always'], answer: 0, explain: 'Changes cause most incidents.' },
      { q: 'Retries during a slowdown tend to…', options: ['Multiply load on the struggling part', 'Fix the problem', 'Reduce load', 'Have no effect'], answer: 0, explain: 'Hence backoff and budgets.' },
      { q: 'A shared thread pool lets a slow dependency…', options: ['Block unrelated requests', 'Run faster', 'Restart itself', 'Use a cache'], answer: 0, explain: 'Use bulkheads.' }
    ],
    project: {
      id: 'hsf-project',
      kind: 'decision',
      title: 'Failure inventory for a booking site',
      instructions: '<p>A hotel booking site has: web servers, a search service, a pricing service (calls 3 partner APIs), a bookings database, a payment provider, and an email service. List how each can fail and how failure could spread.</p>',
      prompts: [
        { label: 'Top failure modes per component', rows: 5 },
        { label: 'The most likely cascade and how it spreads', rows: 3 },
        { label: 'One gray failure and how you would detect it', rows: 2 }
      ],
      checklist: [
        'Covers crash, slow and wrong-answer failures, not just crashes.',
        'Names the partner APIs as the likeliest slow dependency.',
        'Explains the cascade path (waiting, pools, retries).',
        'Detection measured from the caller\'s side.'
      ],
      model: `<ul>
        <li><b>Modes:</b> partner APIs slow or down; pricing overloaded by retries; database failover; payment provider timeouts; email delayed; bad deploys anywhere.</li>
        <li><b>Cascade:</b> one partner API slows → pricing threads wait → search pages (which call pricing) slow → web pool full → booking pages fail too.</li>
        <li><b>Gray:</b> one partner returns stale prices without errors; detect by comparing its prices with the others and with recent bookings.</li>
      </ul>`,
      hint: 'Start with what depends on outside parties.'
    }
  });
})();
