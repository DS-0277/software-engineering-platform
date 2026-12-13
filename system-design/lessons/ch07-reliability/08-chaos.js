(function () {
  window.LESSONS.push({
    id: 'chaos-engineering',
    title: 'Chaos Engineering and Game Days',
    summary: 'Finding weaknesses before customers do: steady state and hypotheses, injecting failures with a controlled blast radius, and running game days that test people and runbooks as well as systems.',
    sections: [
      {
        heading: 'Break it on purpose',
        html: `
          <p>Every pattern in this chapter is a claim: "if a server dies, traffic moves", "if the cache flushes, the database survives", "if payments are slow, the breaker opens". <b>Chaos engineering</b> tests those claims by causing the failure deliberately, in a controlled way, and watching what happens.</p>
          <p>The method:</p>
          <ol>
            <li>Define the <b>steady state</b>: measurable normal behaviour ("checkout success rate above 99.5%, p99 under 800 ms").</li>
            <li>Write a <b>hypothesis</b>: "if one zone is lost, steady state holds".</li>
            <li><b>Inject</b> the failure: kill instances, add latency, drop a zone, fill a disk, expire a certificate in staging.</li>
            <li><b>Compare</b> with steady state; stop at once if customers are hurt.</li>
            <li><b>Fix</b> what you learned and repeat.</li>
          </ol>`
      },
      {
        heading: 'Run a chaos panel',
        html: `
          <p>The panel below runs a reference shop. Pick failures to inject and defences to enable, then see which experiments keep the steady state.</p>`
      },
      {
        heading: 'Blast radius and game days',
        html: `
          <ul>
            <li><b>Blast radius:</b> start small: one instance, one percent of traffic, staging before production, business hours with people watching. Have an abort switch.</li>
            <li><b>Automate</b> the experiments that pass, so they keep passing after future changes.</li>
            <li><b>Game days:</b> a planned session where the team runs a bigger scenario ("the primary region is gone") and practises the human side: who notices, who decides, whether the runbook is right, whether dashboards show the truth.</li>
          </ul>
          <p>Many game days find that the system was fine but the <b>people and tools</b> were not: an alert went to an old channel, a runbook command was outdated, nobody had permission to fail over.</p>`,
        tip: 'Chaos without monitoring is just breaking things. Make sure you can see steady state before you start.'
      }
    ],
    mistakes: [
      'Starting with a huge blast radius in production.',
      'Running experiments without a clear steady state or abort plan.',
      'Fixing nothing afterwards.',
      'Testing only machines and not the on-call process.'
    ],
    recap: [
      'Chaos engineering tests resilience claims by injecting failures deliberately.',
      'Define steady state, form a hypothesis, inject, compare, fix.',
      'Keep the blast radius small and have an abort switch.',
      'Automate experiments that pass.',
      'Game days test people, runbooks and tools too.'
    ],
    exercises: [
      {
        id: 'chaos-order',
        kind: 'scenario',
        type: 'order',
        title: 'Plan an experiment',
        instructions: '<p>Order the steps of a chaos experiment.</p>',
        items: ['Define steady state with a metric', 'Write a hypothesis about a failure', 'Limit the blast radius and prepare an abort switch', 'Inject the failure and watch the metric', 'Record findings and fix weaknesses'],
        hint: 'Measure, predict, protect, test, learn.'
      },
      {
        id: 'chaos-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'The first experiment',
        instructions: '<p>A team has never run chaos experiments. Which is the best first one?</p>',
        options: [
          { text: 'Shut down the primary database region in production at peak.', why: 'Far too big a blast radius.' },
          { text: 'Kill one stateless API instance in staging (then in production during working hours) and check the load balancer and autoscaler recover with no errors.', why: 'Yes. Small, safe, and tests a basic claim.' },
          { text: 'Delete backups to see if alerts fire.', why: 'Destroys the thing you need in a disaster.' },
          { text: 'Inject random failures everywhere at once.', why: 'You will learn nothing clear.' }
        ],
        answer: 1,
        hint: 'Small and clear.'
      }
    ],
    quiz: [
      { q: 'Steady state is…', options: ['A measurable description of normal behaviour', 'A server that never changes', 'A frozen deploy', 'Zero traffic'], answer: 0, explain: 'What you compare against.' },
      { q: 'Blast radius means…', options: ['How much could be affected by an experiment', 'The size of a server', 'Network range', 'Disk size'], answer: 0, explain: 'Keep it small.' },
      { q: 'A game day mostly tests…', options: ['Systems and the people, runbooks and tools around them', 'Only code', 'Only hardware', 'Only network speed'], answer: 0, explain: 'Humans are part of the system.' },
      { q: 'If an experiment starts hurting customers you should…', options: ['Abort at once', 'Finish it', 'Make it bigger', 'Ignore it'], answer: 0, explain: 'Always have an abort switch.' },
      { q: 'Experiments that pass should be…', options: ['Automated to keep checking', 'Forgotten', 'Deleted', 'Run once a decade'], answer: 0, explain: 'Systems change.' }
    ],
    project: {
      id: 'chaos-project',
      kind: 'decision',
      title: 'Run a game day on your own design',
      instructions: '<p>Take one of your designs from this course (for example the checkout from lesson 5). Plan a two-hour game day.</p>',
      prompts: [
        { label: 'Steady state metrics', rows: 2 },
        { label: 'Three experiments with hypotheses, in order of blast radius', rows: 4 },
        { label: 'Abort criteria, roles and what you will record', rows: 3 }
      ],
      checklist: [
        'Steady state uses user-facing metrics.',
        'Experiments start small and grow.',
        'Each has a hypothesis and expected defence.',
        'Clear abort criteria and roles (lead, observer, scribe).',
        'Findings become tickets.'
      ],
      model: `<ul>
        <li><b>Steady state:</b> checkout success ≥ 99.5%, p99 ≤ 800 ms.</li>
        <li><b>Experiments:</b> (1) kill one API instance: no errors; (2) add 2 s latency to the payment provider: breaker opens, "confirming payment" page shown; (3) flush the cart cache: database stays below 80% thanks to coalescing.</li>
        <li><b>Abort:</b> success &lt; 98% for 1 minute. Roles: lead, operator, observer watching dashboards, scribe. Each finding becomes a ticket with an owner.</li>
      </ul>`,
      hint: 'Small first, then bigger.'
    }
  });
})();
