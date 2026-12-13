(function () {
  var fat = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 180, y: 160 },
      { id: 'api', type: 'service', x: 360, y: 160, label: 'API', props: { replicas: 12, cap: 80 } },
      { id: 'cache', type: 'cache', x: 540, y: 60, props: { replicas: 3, hitRate: 0.5 } },
      { id: 'db', type: 'db', x: 720, y: 160, props: { cap: 400 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'cost-aware',
    title: 'Cost-Aware Architecture',
    summary: 'Cost as a quality attribute: unit economics, where cloud bills really come from (compute, storage, egress, managed services), reserved versus on-demand capacity, and FinOps habits.',
    sections: [
      {
        heading: 'Cost is a design decision',
        html: `
          <p>Every design choice in this course has a price: a replica, a region, a cache, a log line. Cost belongs beside latency and availability as a <b>quality attribute</b>, with a target.</p>
          <p>The most useful number is <b>unit cost</b>: cost per order, per active user, per GB processed, per 1,000 API calls. A bill that doubles is fine if orders tripled; a flat bill with falling orders is a problem.</p>`
      },
      {
        heading: 'Where the money goes',
        html: `
          <ul>
            <li><b>Compute:</b> instances sized for peaks and left running; idle dev environments.</li>
            <li><b>Storage:</b> data that grows forever; snapshots and backups nobody deletes; hot storage for cold data.</li>
            <li><b>Data transfer (egress):</b> traffic leaving the cloud or crossing regions and zones is often charged; chatty cross-zone calls add up.</li>
            <li><b>Managed services:</b> convenient but priced per request or per GB; at high volume they can dominate.</li>
            <li><b>Observability:</b> logs and metrics can rival the system\'s own cost (lesson 1).</li>
          </ul>
          <p>Use the dashboard below to change design choices and watch the monthly bill.</p>`
      },
      {
        heading: 'Paying less for the same thing',
        html: `
          <ul>
            <li><b>Right-size:</b> match instance sizes to measured use; autoscale to follow demand.</li>
            <li><b>Commit for the baseline:</b> reserved or committed-use capacity is much cheaper for load that is always there; on-demand for peaks; spot/preemptible instances for interruptible batch work.</li>
            <li><b>Storage tiers:</b> move old data to cheaper classes automatically; set retention.</li>
            <li><b>Architecture:</b> a CDN and caches cut origin compute and egress; batch small requests; keep chatty services in one zone where availability allows.</li>
            <li><b>FinOps habits:</b> tag every resource with a team and product, show each team its bill, review monthly, alert on anomalies.</li>
          </ul>`,
        tip: 'Do the cheap fixes first: delete what is unused, turn off idle environments at night, set log retention. They are often 20-30% of the bill.'
      }
    ],
    mistakes: [
      'Looking only at the total bill instead of unit cost.',
      'Paying on-demand prices for load that never goes away.',
      'Ignoring egress and cross-zone traffic in designs.',
      'Untagged resources nobody owns.'
    ],
    recap: [
      'Cost is a quality attribute with a target.',
      'Track unit cost (per order, per user).',
      'Compute, storage, egress, managed services and telemetry drive bills.',
      'Right-size, commit for the baseline, tier storage, cache and use CDNs.',
      'Tag, show, review: FinOps is a habit.'
    ],
    exercises: [
      {
        id: 'cost-sim',
        kind: 'sim',
        title: 'Cut cost 30% without breaking the SLO',
        instructions: '<p>The API serves <b>400 requests per second</b> but was sized for a launch that never came. The bill is about $1,435 a month. Cut it to <b>$1,000 or less</b> while keeping p99 under 300 ms and errors under 1%. Each API instance handles about 80 req/s.</p>',
        design: fat,
        controls: [
          { node: 'api', prop: 'replicas', label: 'API instances', min: 2, max: 12, step: 1, start: 12 },
          { node: 'cache', prop: 'replicas', label: 'Cache nodes', min: 1, max: 3, step: 1, start: 3 }
        ],
        load: { rps: 400, seconds: 20, seed: 44 },
        targets: { p99Max: 300, errorMax: 0.01, costMax: 1000 },
        solution: [7, 1],
        explain: '7 instances give 560 req/s of capacity for 400 req/s of load (about 70% busy), and one cache node easily handles the reads. That saves about $440 a month (31%).',
        hint: 'Instances needed ≈ 400 ÷ 80 ÷ 0.7.'
      },
      {
        id: 'cost-unit',
        kind: 'estimate',
        title: 'Unit cost',
        instructions: '<p>A food delivery platform spends $180,000 a month on cloud and handles 1.2 million orders a month. What is the infrastructure cost per order, in cents?</p>',
        answer: 15,
        tolerance: 0.02,
        unit: 'cents',
        steps: '$180,000 ÷ 1,200,000 = $0.15 = <b>15 cents</b> per order.',
        hint: 'Bill ÷ orders.'
      }
    ],
    quiz: [
      { q: 'Unit cost means…', options: ['Cost per business unit such as an order or user', 'Cost per server', 'Total monthly bill', 'Cost of one engineer'], answer: 0, explain: 'Tracks efficiency as you grow.' },
      { q: 'Load that is always present is cheapest on…', options: ['Reserved or committed capacity', 'On-demand', 'Spot only', 'Free tier'], answer: 0, explain: 'Commit for the baseline.' },
      { q: 'Spot/preemptible instances suit…', options: ['Interruptible batch jobs', 'The primary database', 'Payment processing', 'Login service'], answer: 0, explain: 'They can be taken away.' },
      { q: 'An often-forgotten cost is…', options: ['Data transfer out of regions and zones', 'DNS names', 'Source code', 'Keyboards'], answer: 0, explain: 'Egress adds up.' },
      { q: 'FinOps habits include…', options: ['Tagging resources and showing teams their costs', 'Never looking at bills', 'Deleting backups', 'Turning off monitoring'], answer: 0, explain: 'Visibility drives action.' }
    ],
    project: {
      id: 'cost-project',
      kind: 'decision',
      title: 'Halve the cost per user',
      instructions: '<p>A video-learning startup spends $90,000/month: compute $40k (on-demand, sized for peaks), video storage $20k (all hot), egress $18k (videos served from origin), logging $12k (debug logs kept 1 year). Plan to halve cost per user without hurting experience.</p>',
      prompts: [
        { label: 'Changes per cost line', rows: 4 },
        { label: 'Expected savings', rows: 2 },
        { label: 'Guardrails so cost stays down', rows: 2 }
      ],
      checklist: [
        'CDN for video (cuts egress and origin compute).',
        'Committed capacity for baseline, autoscaling for peaks.',
        'Storage tiering for old videos.',
        'Log level and retention changes.',
        'Tags, team dashboards and anomaly alerts.'
      ],
      model: `<ul>
        <li><b>Egress:</b> serve video via a CDN: −$12k. <b>Compute:</b> commit for the baseline, autoscale peaks: −$14k. <b>Storage:</b> videos not watched in 90 days to a cold tier: −$8k. <b>Logging:</b> info level, 30-day retention, sampled traces: −$9k.</li>
        <li><b>Total:</b> about −$43k (−48%), more as users grow.</li>
        <li><b>Guardrails:</b> cost per active learner on the main dashboard; budget alerts per team; monthly review.</li>
      </ul>`,
      hint: 'Attack the biggest lines with the simplest changes.'
    }
  });
})();
