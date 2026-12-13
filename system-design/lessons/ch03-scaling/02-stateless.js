(function () {
  var stateful = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'lb', type: 'lb', x: 220, y: 140, label: 'Load balancer (sticky)' },
      { id: 'web', type: 'service', x: 440, y: 140, label: 'Web app (sessions in memory)', props: { replicas: 3 } },
      { id: 'db', type: 'db', x: 680, y: 140 }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'db' }]
  };
  var stateless = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'lb', type: 'lb', x: 200, y: 140 },
      { id: 'web', type: 'service', x: 390, y: 140, label: 'Web app (stateless)', props: { replicas: 3 } },
      { id: 'sess', type: 'cache', x: 590, y: 50, label: 'Session store' },
      { id: 'db', type: 'db', x: 590, y: 230 }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'sess' }, { from: 'web', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'stateless-sessions',
    title: 'Stateless Services and Sessions',
    summary: 'Why state kept inside a server blocks scaling and failover, and three ways out: sticky sessions, a shared session store, and self-contained tokens.',
    sections: [
      {
        heading: 'What "stateless" means',
        html: `
          <p>A service is <b>stateless</b> when it keeps nothing between requests that another copy would need. Every request carries what it needs (or the service fetches it from a shared store), so <b>any copy can answer any request</b>.</p>
          <p>The classic piece of state is the <b>session</b>: who is logged in, what is in the basket. If server 2 keeps your session in its memory, only server 2 can serve you. That causes three problems:</p>
          <ul>
            <li>If server 2 dies or is redeployed, you are logged out and your basket is gone.</li>
            <li>The load balancer cannot spread load freely, so one server can be overloaded while others are idle.</li>
            <li>Autoscaling cannot remove server 2 without kicking its users out.</li>
          </ul>`
      },
      {
        heading: 'Watch sticky sessions fail',
        html: `<p>Step through a deploy with sessions kept in server memory, then the same deploy with a shared session store.</p>`
      },
      {
        heading: 'Three ways to handle sessions',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>How</th><th>Good</th><th>Bad</th></tr>
            <tr><td><b>Sticky sessions</b></td><td>The load balancer always sends a user to the same server (by cookie)</td><td>No code change</td><td>Server loss logs users out; uneven load; blocks scale-in</td></tr>
            <tr><td><b>Session store</b></td><td>Sessions live in a fast shared store (a distributed cache or database); servers look them up</td><td>Any server can serve anyone; simple to reason about</td><td>One more dependency to keep fast and available</td></tr>
            <tr><td><b>Tokens</b></td><td>The client carries a signed token (for example a JWT) with its identity; servers verify the signature</td><td>No lookup at all; scales trivially</td><td>Hard to revoke before expiry; keep tokens small and short-lived</td></tr>
          </table>
          <p>Many systems combine them: a short-lived signed token for identity, plus a session store for bigger or changeable data such as a basket.</p>`
      },
      {
        heading: 'Other hidden state',
        html: `
          <p>Sessions are not the only trap. Watch for:</p>
          <ul>
            <li><b>Uploaded files on local disk:</b> put them in object storage.</li>
            <li><b>In-memory caches</b> that must be correct: fine as a speed-up, but not as the only copy.</li>
            <li><b>Scheduled jobs</b> that run "on the server": with ten copies they run ten times. Use one scheduler or a lock.</li>
            <li><b>WebSocket connections:</b> long-lived by nature; route messages through a shared channel (Chapter 9, chat).</li>
          </ul>`,
        tip: 'A good test: could you kill any server at any moment, and would a user notice nothing worse than one retried request? If yes, it is stateless enough.'
      }
    ],
    mistakes: [
      'Keeping sessions in server memory and using sticky sessions as a permanent fix.',
      'Storing uploads on a server\'s local disk.',
      'Putting large, frequently changing data into a token.',
      'Running cron jobs on every replica.'
    ],
    recap: [
      'Stateless: any copy can serve any request.',
      'In-memory sessions break failover, load spreading and scale-in.',
      'Options: sticky sessions (quick, fragile), a session store (common), signed tokens (no lookup, hard to revoke).',
      'Look for other hidden state: files, jobs, connections.'
    ],
    exercises: [
      {
        id: 'sl-design',
        kind: 'design',
        title: 'Make the app stateless',
        instructions: '<p>The web app keeps sessions in memory and the load balancer is sticky. Change the design so sessions live in a shared <b>session store</b> (use a Cache box) that every replica reads, and the app keeps its 3 replicas.</p>',
        palette: ['client', 'lb', 'service', 'cache', 'db'],
        starter: stateful,
        rubric: [
          { text: 'Users → load balancer → web app', path: ['client', 'lb', 'service'], why: 'Keep the main path.' },
          { text: 'The app reads sessions from a shared store', edge: ['service', 'cache'], why: 'Add a Cache box as the session store and connect the app to it.' },
          { text: 'The app still has 2+ replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'The point is to scale out.' },
          { text: 'Data still goes to the database', edge: ['service', 'db'], why: 'Keep the database.' }
        ],
        reference: stateless,
        referenceNote: '<p>Now the load balancer can send any request anywhere, any server can be replaced at any time, and autoscaling can remove servers freely.</p>',
        hint: 'Add a Cache, rename it "Session store", and connect the service to it.'
      },
      {
        id: 'sl-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'Log out everywhere',
        instructions: '<p>A banking app uses signed tokens that are valid for 24 hours, with no server-side session. A customer reports a stolen phone and wants to be logged out immediately. What is the problem?</p>',
        options: [
          { text: 'There is none: tokens can be deleted from the phone.', why: 'The thief has the phone.' },
          { text: 'A valid token cannot easily be revoked before it expires; the thief stays logged in for up to 24 hours.', why: 'Yes. Use short-lived tokens (minutes) with a refresh step that checks a server-side list, or keep a deny-list of revoked tokens.' },
          { text: 'Tokens are always encrypted, so it is safe.', why: 'Signed is not the same as revocable.' },
          { text: 'The load balancer will notice.', why: 'It does not inspect token revocation.' }
        ],
        answer: 1,
        hint: 'What does the server check when it sees a token?'
      },
      {
        id: 'sl-hidden',
        kind: 'scenario',
        type: 'sort',
        title: 'Spot the hidden state',
        instructions: '<p>A team wants to run 10 copies of their app. Which of these break when they do?</p>',
        buckets: ['Breaks with 10 copies', 'Fine with 10 copies'],
        items: [
          { text: 'Profile photos saved to /var/uploads on the server', bucket: 'Breaks with 10 copies', why: 'Other copies cannot see that disk.' },
          { text: 'A nightly email job started by each server at 02:00', bucket: 'Breaks with 10 copies', why: 'Users get 10 emails.' },
          { text: 'Sessions in a shared session store', bucket: 'Fine with 10 copies', why: 'Every copy reads the same store.' },
          { text: 'A small in-memory cache of the product list, refreshed every minute', bucket: 'Fine with 10 copies', why: 'It is only a speed-up; the database is the source of truth.' },
          { text: 'Shopping basket kept in server memory', bucket: 'Breaks with 10 copies', why: 'A different copy will not have it.' }
        ],
        hint: 'Would another copy need it?'
      }
    ],
    quiz: [
      { q: 'A service is stateless when…', options: ['It has no database', 'Any copy can serve any request', 'It never logs', 'It uses UDP'], answer: 1, explain: 'Nothing a request needs is stuck in one server.' },
      { q: 'A downside of sticky sessions is…', options: ['Users lose their session when their server dies', 'They are too fast', 'They need tokens', 'They block DNS'], answer: 0, explain: 'And uneven load, and blocked scale-in.' },
      { q: 'A drawback of long-lived signed tokens is…', options: ['They are hard to revoke before expiry', 'They need a session store', 'They cannot hold a user id', 'They slow servers'], answer: 0, explain: 'Keep them short-lived.' },
      { q: 'Where should user uploads go?', options: ['Local disk of one server', 'Object storage', 'Browser memory', 'The load balancer'], answer: 1, explain: 'Shared, durable, cheap.' },
      { q: 'A good statelessness test is…', options: ['Kill any server any time and users barely notice', 'Count lines of code', 'Check the logo', 'Run one server'], answer: 0, explain: 'That is what scaling and failover need.' }
    ],
    project: {
      id: 'sl-project',
      kind: 'decision',
      title: 'Plan a move off sticky sessions',
      instructions: '<p>A shop runs 4 servers with sticky sessions. Sessions hold the login and the basket. Deploys log everyone out, and Black Friday traffic lands unevenly. Write the plan.</p>',
      prompts: [
        { label: 'Where login and basket will live, and why', rows: 3 },
        { label: 'How you migrate without logging everyone out', rows: 3 },
        { label: 'What new risk you add, and how you handle it', rows: 3 }
      ],
      checklist: [
        'Identity uses a short-lived token or a session store; the basket lives in a shared store or database.',
        'The migration reads old in-memory sessions and new store sessions side by side for a while.',
        'Stickiness is turned off only after all sessions are in the store.',
        'I made the session store highly available and fast (replicas, timeouts).'
      ],
      model: `<ul>
        <li><b>Where:</b> login as a short-lived signed token plus a refresh token checked against the store; basket in the session store (or the database for logged-in users, so it survives across devices).</li>
        <li><b>Migration:</b> deploy code that writes sessions to both memory and the store and reads from the store first; after the longest session lifetime has passed, turn off stickiness.</li>
        <li><b>New risk:</b> the session store becomes critical. Run it replicated across zones, keep lookups under a few ms with tight timeouts, and degrade gracefully (keep the basket in the browser as a fallback).</li>
      </ul>`,
      hint: 'Write to both, read from the new one, then switch.'
    }
  });
})();
