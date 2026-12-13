(function () {
  var pipe = {
    nodes: [
      { id: 'agents', type: 'client', x: 20, y: 160, label: 'Agents on 50,000 hosts' },
      { id: 'lb', type: 'lb', x: 190, y: 160 },
      { id: 'ingest', type: 'service', x: 370, y: 160, label: 'Ingest API', props: { replicas: 3, cap: 600, ms: 8 } },
      { id: 'log', type: 'stream', x: 560, y: 160, label: 'Samples stream' },
      { id: 'writer', type: 'worker', x: 740, y: 160, label: 'TSDB writers', props: { replicas: 4 } }
    ],
    edges: [{ from: 'agents', to: 'lb' }, { from: 'lb', to: 'ingest' }, { from: 'ingest', to: 'log' }, { from: 'log', to: 'writer', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'metrics-platform',
    title: 'Case Study: Metrics and Monitoring Platform',
    summary: 'Design a platform that ingests millions of samples per second: write-heavy ingestion through a buffer, time-series storage with compression, downsampling and retention tiers, fast dashboards, and alerting that keeps working when everything else is on fire.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> agents on every host send metrics (name, labels, value, time); users query and graph them; alert rules fire notifications.</p>
          <p><b>Non-functional:</b> ingestion must never block or drop data during incidents (that is exactly when it matters); recent data is queried constantly, old data rarely; the monitoring system must be more reliable than the systems it watches.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>50,000 hosts × 2,000 series each = <b>100 million active series</b>.</li>
            <li>One sample every 10 seconds → <b>10 million samples/s</b>.</li>
            <li>A raw sample is 16 bytes (timestamp + value); time-series compression brings it to ~1.5 bytes. 10 M/s × 1.5 B × 86,400 ≈ <b>1.3 TB per day</b> at full resolution.</li>
          </ul>
          <p>Writes outnumber reads by thousands to one, and nearly all reads touch the last few hours.</p>`
      },
      {
        heading: 'Ingestion and storage',
        html: `
          <ul>
            <li>Agents batch samples and send them every few seconds. A stateless <b>ingest tier</b> validates and appends batches to a partitioned <b>stream</b>, which absorbs bursts and lets storage writers fall behind briefly without losing data.</li>
            <li><b>Time-series storage</b> shards by series (hash of metric name + labels), keeps recent blocks in memory, and writes compressed, immutable blocks (consecutive timestamps and similar values compress extremely well).</li>
            <li><b>Cardinality</b> is the enemy: a label like <code>user_id</code> turns one metric into millions of series. Enforce limits per team at ingest.</li>
          </ul>
          <p>Try the ingestion simulator in the exercise below.</p>`
      },
      {
        heading: 'Downsampling, retention and queries',
        html: `
          <p>Nobody needs 10-second points from last year. A background job <b>downsamples</b>: 10 s points kept 15 days, 1-minute averages (plus min and max) kept 90 days, 1-hour rollups kept 2 years. Older blocks move to object storage. Queries pick the coarsest resolution that still gives enough points for the graph. Use the retention calculator below.</p>`
      },
      {
        heading: 'Alerting and failure',
        html: `
          <ul>
            <li>Alert rules evaluate every 30-60 s against recent data, ideally close to ingestion, so a slow query tier does not delay pages.</li>
            <li>Run the alerting path in a separate failure domain; add a <b>dead man's switch</b> (an alert that fires when the monitoring system itself stops sending heartbeats).</li>
            <li>When overloaded, shed the least important data first (debug metrics) and never the alerting inputs.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Writing every sample synchronously into a general-purpose database.',
      'Unlimited label cardinality.',
      'Keeping full resolution forever.',
      'Monitoring the monitoring system with itself only.'
    ],
    recap: [
      'Batch at the agent; buffer through a stream.',
      'Shard series; compress immutable time blocks.',
      'Downsample into retention tiers; old data to object storage.',
      'Control cardinality.',
      'Alerting is isolated and watched by a dead man\'s switch.'
    ],
    exercises: [
      {
        id: 'met-sim',
        kind: 'sim',
        title: 'Size the ingest tier',
        instructions: '<p>Agents send <b>3,000 batches per second</b>. Each ingest instance handles about 600 batches/s. The stream and writers buffer behind it. Choose the number of ingest instances so p99 stays under 100 ms and errors under 0.5%, at a monthly cost of $1,200 or less.</p>',
        design: pipe,
        controls: [
          { node: 'ingest', prop: 'replicas', label: 'Ingest instances', min: 2, max: 14, step: 1, start: 3 },
          { node: 'writer', prop: 'replicas', label: 'TSDB writers', min: 1, max: 8, step: 1, start: 4 }
        ],
        load: { rps: 3000, seconds: 15, seed: 52 },
        targets: { p99Max: 100, errorMax: 0.005, costMax: 1200 },
        solution: [7, 2],
        explain: '7 instances give 4,200 batches/s of capacity for 3,000 (about 71% busy). The writers sit behind an asynchronous stream, so they do not affect ingest latency: two are enough here, which keeps the bill down.',
        hint: 'Instances ≈ 3,000 ÷ 600 ÷ 0.7. Writers are asynchronous.'
      },
      {
        id: 'met-est',
        kind: 'estimate',
        title: 'Samples per second',
        instructions: '<p>20,000 hosts each expose 1,500 series, scraped every 15 seconds. How many samples per second does the platform ingest?</p>',
        answer: 2000000,
        tolerance: 0.05,
        unit: 'samples/s',
        steps: '20,000 × 1,500 = 30 M series ÷ 15 s = <b>2 million samples/s</b>.',
        hint: 'Series ÷ interval.'
      }
    ],
    quiz: [
      { q: 'A metrics platform is…', options: ['Extremely write-heavy', 'Read-heavy', 'Balanced', 'Write-once read-never'], answer: 0, explain: 'Millions of samples per second.' },
      { q: 'Downsampling means…', options: ['Keeping coarser rollups of old data', 'Dropping all old data', 'Sampling fewer hosts', 'Compressing logs'], answer: 0, explain: 'Retention tiers.' },
      { q: 'High label cardinality causes…', options: ['An explosion in the number of series', 'Faster queries', 'Fewer alerts', 'Nothing'], answer: 0, explain: 'One label per user = millions of series.' },
      { q: 'A dead man\'s switch alert fires when…', options: ['The monitoring system stops sending heartbeats', 'CPU is high', 'A deploy happens', 'A user logs in'], answer: 0, explain: 'Watches the watcher.' },
      { q: 'A stream between ingest and storage…', options: ['Absorbs bursts so writers can fall behind briefly', 'Adds latency to dashboards only', 'Replaces storage', 'Prevents compression'], answer: 0, explain: 'A buffer.' }
    ],
    project: {
      id: 'met-project',
      kind: 'decision',
      title: 'Add logs and traces',
      instructions: '<p>The platform now must also take logs (2 GB/s) and traces (500,000 spans/s). Do you reuse the metrics storage? Plan ingestion, storage and retention for each signal.</p>',
      prompts: [
        { label: 'Shared parts', rows: 3 },
        { label: 'Separate storage per signal', rows: 3 },
        { label: 'Cost control', rows: 3 }
      ],
      checklist: [
        'Shared agents, ingest tier and stream.',
        'Different storage per signal (time series, log index, trace store).',
        'Sampling for traces, retention tiers for logs.',
        'Links between signals (trace ids in logs, exemplars in metrics).'
      ],
      model: `<ul>
        <li><b>Shared:</b> one agent, one ingest API, one partitioned stream with a topic per signal.</li>
        <li><b>Storage:</b> metrics in the TSDB; logs in a compressed, indexed log store with 7 days hot and 90 days in object storage; traces in a key-value store by trace id, tail-sampled (keep errors and slow traces).</li>
        <li><b>Cost:</b> per-team quotas, drop debug logs at the agent, link signals by trace id so fewer copies are needed.</li>
      </ul>`,
      hint: 'Share the pipe, not the storage.'
    }
  });
})();
