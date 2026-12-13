(function () {
  window.LESSONS.push({
    id: 'evaluating',
    title: 'Evaluating an Architecture',
    summary: 'How to check, before it is too late, whether a design will meet its quality goals: quality attribute scenarios, utility trees, the ATAM method, and lightweight risk storming.',
    sections: [
      {
        heading: 'Check the design, not just the code',
        html: `
          <p>Tests check that code does what it should. But "will this design survive Black Friday?" or "can we add a new payment method in a week?" are questions about the architecture, and they are expensive to answer after launch. An <b>architecture evaluation</b> asks them on purpose, with the people who care, while change is still cheap.</p>`
      },
      {
        heading: 'Quality attribute scenarios',
        html: `
          <p>"The system must be fast" cannot be checked. A <b>quality attribute scenario</b> makes it concrete with six parts:</p>
          <ul>
            <li><b>Source:</b> who or what causes it (customers, an attacker, a developer).</li>
            <li><b>Stimulus:</b> what happens (2,000 orders a minute arrive; a database node fails; a new tax rule is needed).</li>
            <li><b>Environment:</b> when (normal load, peak, during a deploy).</li>
            <li><b>Artifact:</b> which part is affected.</li>
            <li><b>Response:</b> what the system does.</li>
            <li><b>Response measure:</b> the number that says pass or fail.</li>
          </ul>
          <p>Example: "At the Friday lunch peak (environment), 2,000 customers a minute (source, stimulus) place orders through the checkout (artifact); orders are accepted (response) with p99 under 800 ms and fewer than 0.1% errors (measure)."</p>`
      },
      {
        heading: 'Build a utility tree',
        html: '<p>Place each scenario under its quality attribute, then rate how much it matters to the business and how hard it is for the architecture. The ones rated high on both are where the evaluation should spend its time.</p>'
      },
      {
        heading: 'ATAM in brief',
        html: `
          <p>The <b>Architecture Tradeoff Analysis Method (ATAM)</b> from the Software Engineering Institute is the best-known formal evaluation. Over a few days, architects and stakeholders:</p>
          <ol>
            <li>present the business drivers and the architecture;</li>
            <li>build a <b>utility tree</b>: quality attributes → refinements → concrete scenarios, each rated for importance and difficulty;</li>
            <li>analyse the top scenarios against the design, finding <b>sensitivity points</b> (one decision strongly affects one quality), <b>trade-off points</b> (one decision affects several qualities in opposite directions), <b>risks</b> and <b>non-risks</b>;</li>
            <li>brainstorm more scenarios with a wider group and check them too;</li>
            <li>report the risks grouped into themes.</li>
          </ol>
          <p>The real output is not a score but a shared list of risks, and the reasons behind each.</p>`
      },
      {
        heading: 'Risk storming: the lightweight version',
        html: `
          <p>Most teams do not run a full ATAM. <b>Risk storming</b> (from Simon Brown) takes an hour:</p>
          <ol>
            <li>Print or share the container diagram.</li>
            <li>Everyone, alone and in silence for 10 minutes, puts sticky notes on the parts they think are risky, rated by likelihood × impact (low, medium, high).</li>
            <li>Put all notes on the diagram together. Clusters show where the risks are; disagreements show where knowledge differs.</li>
            <li>Discuss the top risks and agree mitigations, owners and dates.</li>
          </ol>`,
        tip: 'Working alone first matters. If people talk before writing, everyone ends up agreeing with the loudest voice.'
      }
    ],
    mistakes: [
      'Quality goals with no numbers ("fast", "scalable").',
      'Evaluating only with architects, without the people who own the business goals.',
      'Treating the evaluation as a pass or fail exam instead of a risk-finding exercise.',
      'Finding risks and not giving each mitigation an owner.',
      'Evaluating once at the start and never again.'
    ],
    recap: [
      'Quality attribute scenarios: source, stimulus, environment, artifact, response, measure.',
      'A utility tree ranks scenarios by business importance and architectural difficulty.',
      'ATAM finds sensitivity points, trade-off points, risks and non-risks.',
      'Risk storming is a quick, visual, team-wide way to find risks on a diagram.'
    ],
    exercises: [
      {
        id: 'ea-measure',
        kind: 'scenario',
        type: 'choice',
        title: 'Which one can you test?',
        instructions: '<p>Which is a complete, testable quality attribute scenario?</p>',
        options: [
          { text: 'The system must be highly scalable.', why: 'No stimulus, environment or measure.' },
          { text: 'If one of the three API instances crashes during peak load, the load balancer stops sending it traffic and customers see no more than 0.5% failed requests for at most 30 seconds.', why: 'Yes: source, stimulus, environment, artifact, response and measure are all there.' },
          { text: 'We use Kubernetes so it will be reliable.', why: 'A technology, not a scenario.' },
          { text: 'Checkout should be fast for users.', why: 'How fast, for how many, when?' }
        ],
        answer: 1,
        hint: 'Look for a number and a situation.'
      },
      {
        id: 'ea-points',
        kind: 'scenario',
        type: 'sort',
        title: 'Sensitivity point, trade-off point or risk?',
        instructions: '<p>Classify each ATAM finding.</p>',
        buckets: ['Sensitivity point', 'Trade-off point', 'Risk'],
        items: [
          { text: 'The cache time-to-live strongly affects how fresh menu prices are', bucket: 'Sensitivity point', why: 'One decision, one quality, strongly.' },
          { text: 'Encrypting every internal call improves security but adds latency', bucket: 'Trade-off point', why: 'One decision, two qualities in opposite directions.' },
          { text: 'All services share one database user with full rights; nobody has decided how to split it', bucket: 'Risk', why: 'A decision (or lack of one) that may stop a quality goal being met.' },
          { text: 'More replicas raise availability but also raise cost and consistency lag', bucket: 'Trade-off point', why: 'Several qualities move in opposite directions.' },
          { text: 'The payment provider\'s timeout is unknown and the checkout waits for it synchronously', bucket: 'Risk', why: 'May break the latency and availability goals.' }
        ],
        hint: 'One quality, several in tension, or a likely problem?'
      }
    ],
    quiz: [
      { q: 'What makes a quality attribute scenario testable?', options: ['A technology name', 'A concrete stimulus, environment and response measure', 'A long description', 'An owner'], answer: 1, explain: 'Numbers and situations.' },
      { q: 'In a utility tree, scenarios rated high on both axes are…', options: ['Ignored', 'High business importance and high architectural difficulty: analyse them first', 'Already solved', 'Optional'], answer: 1, explain: 'Spend time where it matters and is hard.' },
      { q: 'A trade-off point is…', options: ['A bug', 'A decision that affects several qualities in opposite directions', 'A meeting', 'A cost estimate'], answer: 1, explain: 'For example security versus latency.' },
      { q: 'Why do risk storming participants work alone first?', options: ['To save time', 'To avoid group-think and get independent views', 'Because it is quieter', 'There is no reason'], answer: 1, explain: 'Then compare.' },
      { q: 'The main output of ATAM is…', options: ['A score out of 10', 'Risks, sensitivity and trade-off points, with reasons', 'Code', 'A budget'], answer: 1, explain: 'Shared understanding of risks.' }
    ],
    project: {
      id: 'ea-project',
      kind: 'decision',
      title: 'Risk-storm a reference design',
      instructions: `<p>Here is Lunchbox\'s container design: a mobile app and web app call one <b>API gateway</b>; behind it an <b>Ordering service</b> and a <b>Menu service</b> share one <b>PostgreSQL</b> database (single instance). Ordering calls the <b>card provider</b> synchronously with no timeout set. Notifications go through a <b>queue</b> to a worker. Everything runs in one cloud region. Friday lunch is 20× normal traffic. Run a risk storm on your own.</p>`,
      prompts: [
        { label: 'Your top three risks (part, what could go wrong, likelihood × impact)', rows: 5 },
        { label: 'One sensitivity or trade-off point you notice', rows: 2 },
        { label: 'Mitigation, owner and first step for the top risk', rows: 3 }
      ],
      checklist: [
        'The single database instance (and its shared use by two services) is named as a high risk.',
        'The synchronous card call with no timeout is named.',
        'Single region and the 20× Friday peak are considered.',
        'Each risk has likelihood and impact, not just a label.',
        'The mitigation is concrete with an owner, such as "add a standby replica with automatic failover: platform team, this sprint".'
      ],
      model: `<p><b>Top risks:</b> (1) single PostgreSQL instance shared by Ordering and Menu: a failure or a heavy menu import stops all orders. Likelihood medium, impact high. (2) synchronous card call without a timeout: a slow provider ties up every ordering thread at peak. Likelihood high on Fridays, impact high. (3) one region: a regional outage stops the business. Likelihood low, impact high.</p>
        <p><b>Trade-off point:</b> putting a read cache in front of the Menu service lowers database load and latency but makes price changes appear later.</p>
        <p><b>Top mitigation:</b> set a 2-second timeout, a circuit breaker and an idempotent retry on the card call; save orders as "payment pending" and settle later. Owner: ordering team; first step this week: add the timeout and a dashboard for provider latency.</p>`,
      hint: 'Look for single points of failure, unbounded waits and the peak.'
    }
  });
})();
