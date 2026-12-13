(function () {
  window.LESSONS.push({
    id: 'health-checks',
    title: 'Health Checks and Failover',
    summary: 'How a load balancer knows a server is broken: active and passive checks, liveness and readiness, connection draining, and what to do when every server looks unhealthy.',
    sections: [
      {
        heading: 'Active and passive checks',
        html: `
          <ul>
            <li><b>Active checks:</b> the balancer calls a health endpoint (for example <code>GET /healthz</code>) every few seconds. After a few failures in a row it marks the server <i>unhealthy</i> and stops sending traffic; after a few successes it brings it back.</li>
            <li><b>Passive checks</b> (outlier detection): the balancer watches real traffic. A server returning many errors or timing out is ejected for a while, even if its health endpoint says it is fine.</li>
          </ul>
          <p>Use both. Active checks catch servers that are down; passive checks catch servers that are up but broken.</p>`
      },
      {
        heading: 'Watch a server fail',
        html: `<p>Step through a server crash, a "zombie" server that passes its health check but fails real requests, a deploy with draining, and a dependency outage that makes every server fail its check.</p>`
      },
      {
        heading: 'What a health check should check',
        html: `
          <ul>
            <li><b>Liveness:</b> "is the process alive and not stuck?" If not, restart it. Keep it simple; do not check dependencies here, or a database blip restarts every server at once.</li>
            <li><b>Readiness:</b> "can this instance serve traffic right now?" False while starting up, warming caches, or shutting down. The balancer only sends traffic to ready instances.</li>
          </ul>
          <p><b>Too strict</b> (checks every dependency, short timeouts, one failure ejects): servers flap in and out, and a shared dependency hiccup ejects all of them. <b>Too loose</b> (only "process exists"): broken servers keep receiving traffic.</p>`
      },
      {
        heading: 'Draining and failing open',
        html: `
          <p><b>Connection draining:</b> before a server is removed (deploy, scale-in), mark it not-ready, stop sending new requests, let in-flight ones finish (say up to 30 seconds), then stop it. Users see nothing.</p>
          <p><b>Failing open:</b> if <i>every</i> server fails its health check, something shared is probably wrong (or the check itself is). Many balancers then send traffic to all of them anyway, because "maybe broken" beats "certainly down". The opposite, <b>failing closed</b>, is right where a wrong answer is worse than no answer, for example a security check.</p>`,
        tip: 'Test your health checks by breaking things on purpose (Chapter 7, chaos engineering). A check that has never failed in testing will surprise you in production.'
      }
    ],
    mistakes: [
      'Putting database checks in the liveness probe, so a database blip restarts everything.',
      'Ejecting a server after a single failed check.',
      'Killing servers during deploys without draining.',
      'Trusting the health endpoint while real requests fail.'
    ],
    recap: [
      'Active checks call a health endpoint; passive checks watch real traffic.',
      'Liveness: restart if stuck. Readiness: send traffic only when able to serve.',
      'Use thresholds (several failures) to avoid flapping.',
      'Drain before removing; fail open when everything looks down, fail closed for security checks.'
    ],
    exercises: [
      {
        id: 'hc-strict',
        kind: 'scenario',
        type: 'choice',
        title: 'Too strict or too loose?',
        instructions: '<p>Every server\'s health check calls the database with a 200 ms timeout. Last night the database had a 3-second pause. All 20 servers were marked unhealthy at once and the site returned errors for 4 minutes, longer than the pause itself. What went wrong?</p>',
        options: [
          { text: 'The check was too loose.', why: 'It was too strict: it failed on a short shared blip.' },
          { text: 'The check was too strict: it tied every server\'s health to a shared dependency, so all were ejected together and took minutes to come back.', why: 'Yes. Check the server itself for readiness; handle dependency failures with timeouts and fallbacks, and let the balancer fail open.' },
          { text: 'There were too many servers.', why: 'Server count was not the issue.' },
          { text: 'The database should have no timeouts.', why: 'Then requests would hang instead.' }
        ],
        answer: 1,
        hint: 'What did all 20 checks have in common?'
      },
      {
        id: 'hc-time',
        kind: 'estimate',
        title: 'Time to eject',
        instructions: '<p>The balancer checks every 5 seconds and marks a server unhealthy after 3 failures in a row. A server crashes just after a successful check. About how many seconds until it stops receiving traffic?</p>',
        answer: 15,
        range: [14, 16],
        unit: 'seconds',
        steps: 'Three failed checks, 5 seconds apart, starting 5 seconds after the crash: about <b>15 seconds</b>. Passive checks on real traffic could eject it within a second or two.',
        hint: 'Interval × failures needed.'
      },
      {
        id: 'hc-order',
        kind: 'scenario',
        type: 'order',
        title: 'Remove a server gracefully',
        instructions: '<p>Order the steps for removing a server during a deploy.</p>',
        items: ['Mark the instance not ready', 'The load balancer stops sending new requests', 'In-flight requests finish (drain period)', 'Stop the process', 'Start the new version and wait until it is ready'],
        hint: 'Stop new work before stopping old work.'
      }
    ],
    quiz: [
      { q: 'A passive health check…', options: ['Watches real traffic for errors and timeouts', 'Calls /healthz', 'Restarts servers', 'Deletes logs'], answer: 0, explain: 'Also called outlier detection.' },
      { q: 'What should a liveness check avoid?', options: ['Depending on shared dependencies like the database', 'Returning 200', 'Being fast', 'Existing'], answer: 0, explain: 'Or every server restarts together.' },
      { q: 'Readiness is false while…', options: ['Starting up or draining', 'Serving normally', 'Never', 'The CPU is at 10%'], answer: 0, explain: 'Only ready instances get traffic.' },
      { q: 'Why fail open when every server is unhealthy?', options: ['The check or a shared dependency is probably at fault; maybe-broken beats certainly-down', 'It is always safer', 'It is required by law', 'To save money'], answer: 0, explain: 'But fail closed for security checks.' },
      { q: 'Connection draining means…', options: ['Letting in-flight requests finish before stopping a server', 'Deleting connections immediately', 'Emptying the database', 'Removing DNS'], answer: 0, explain: 'No user sees an error.' }
    ],
    project: {
      id: 'hc-project',
      kind: 'decision',
      title: 'Design health checks for a payment API',
      instructions: '<p>A payment API runs 12 instances behind a layer 7 load balancer. It depends on a database and an external card processor. Design its health checking.</p>',
      prompts: [
        { label: 'Liveness: what it checks and what happens on failure', rows: 2 },
        { label: 'Readiness: what it checks', rows: 2 },
        { label: 'Passive checks and thresholds', rows: 2 },
        { label: 'Behaviour when the card processor is down', rows: 2 }
      ],
      checklist: [
        'Liveness is simple and local.',
        'Readiness covers start-up, warm-up and draining, not shared dependencies.',
        'Thresholds avoid flapping; passive checks catch zombie servers.',
        'A card processor outage is handled by timeouts and clear errors, not by ejecting every instance.'
      ],
      model: `<ul>
        <li><b>Liveness:</b> the process answers a trivial endpoint within 1 s; 3 failures → restart.</li>
        <li><b>Readiness:</b> false until config is loaded and connection pools are open; false during drain. Not tied to the database's every hiccup.</li>
        <li><b>Passive:</b> eject an instance for 30 s if over 20% of its requests fail in 10 s while others are fine; never eject more than half the fleet.</li>
        <li><b>Processor down:</b> instances stay in rotation; calls time out fast, a circuit breaker (Chapter 7) opens, and users get "payment temporarily unavailable, try again" instead of hanging.</li>
      </ul>`,
      hint: 'Separate "this instance is broken" from "a shared dependency is broken".'
    }
  });
})();
