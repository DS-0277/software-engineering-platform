window.LESSONS.push({
  id: 'prometheus-metrics',
  title: 'Metrics with Prometheus',
  summary: 'A program that visits all the others every 15 seconds and writes down what they say.',
  sections: [
    {
      heading: 'Fetching instead of sending',
      html: `
<p><b>Prometheus</b> asks each service for its numbers: it calls the address <code>/metrics</code>. This is called <b>scraping</b>. The answer is simple text:</p>
<p>A <b>name</b>, <b>labels</b> in curly brackets, a value. Each different combination of labels is its own <b>time series</b>. If a service does not answer, Prometheus notes that too, in the metric <code>up</code>: 1 or 0.</p>
`,
      examples: [
        { caption: 'http://api:3000/metrics', noRun: true, lang: 'text', code: `# TYPE http_requests_total counter
http_requests_total{route="/menu",code="200"} 48211
http_requests_total{route="/orders",code="500"} 37
# TYPE orders_queue_length gauge
orders_queue_length 3` }
      ]
    },
    {
      heading: 'Three kinds',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Behaviour</th><th>Example</th><th>What you do with it</th></tr><tr><td><b>Counter</b></td><td>only goes up (or back to 0 at a restart)</td><td><code>http_requests_total</code></td><td><code>rate()</code>: how fast?</td></tr><tr><td><b>Gauge</b></td><td>up and down</td><td><code>orders_queue_length</code></td><td>look at it directly</td></tr><tr><td><b>Histogram</b></td><td>counts in drawers: "faster than 0.1 s", "faster than 0.25 s" …</td><td><code>http_request_duration_seconds</code></td><td>percentiles</td></tr></table></div>
`
    },
    {
      heading: 'Whom should it visit?',
      html: `
<p>In Kubernetes, nobody writes lists. Prometheus finds the pods by itself, or the operator does it with a <code>ServiceMonitor</code>.</p>
`,
      examples: [
        { caption: 'prometheus.yml', noRun: true, lang: 'yaml', code: `global:
  scrape_interval: 15s
scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api:3000"]` }
      ]
    },
    {
      heading: 'Too many labels',
      html: `
<p>Each combination costs memory. <code>route</code> (5) × <code>code</code> (4) × <code>instance</code> (3) = 60 series: fine. Add <code>user_id</code> with 100 000 guests: <b>6 million</b>. Prometheus falls over. That is called a <b>cardinality</b> explosion. Never use as a label: user IDs, order numbers, e-mail addresses, complete URLs with parameters.</p>
`,
      tip: 'Counters end in <code>_total</code>, and units are part of the name: <code>_seconds</code>, <code>_bytes</code>. Always basic units, no milliseconds. Then everybody can read other people\'s metrics.'
    }
  ],
  exercises: [
    {
      id: 'prometheus-metrics-1',
      title: 'A label too many',
      instructions: `<p>Since the last release, Prometheus needs four times as much memory. Somebody has added a label.</p>
<ol><li>How many series are there? <code>count(http_requests_total)</code>. Look with <code>curl http://api:3000/metrics</code> for the culprit.</li><li>The right place for the repair is the code. Until that is done, throw the label away while scraping:</li></ol>
<p>\`\`<code> metric_relabel_configs:   - action: labeldrop     regex: NAME_OF_THE_LABEL </code>\`\`</p>
<ol><li>After two minutes, there should be only as many series as there are combinations of <code>route</code> and <code>code</code>: <code>count(http_requests_total)</code> for the last data.</li></ol>`,
      kind: 'ops',
      files: {
      'prometheus.yml': `global:
  scrape_interval: 15s

scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api:3000"]
`
    },
      open: ["prometheus.yml"],
      boards: ["metrics"],
      world: function () { return {cwd: 'cafe', exporters: { 'api:3000': function (t) { var o = {}; for (var i = 0; i < 60; i++) o['http_requests_total{route="' + (i % 3 ? '/menu' : '/orders') + '",code="200",guest="g-' + (1000 + i * 7) + '"}'] = 100 + Math.round(t * (1 + i % 4)); return o; } }}; },
      run: `sleep 60`,
      goals: [
      { t: 'You counted the series', f: function (w, h) { return (w.log.some(l => /count\s*\(/.test(l.line))); } },
      { t: 'The label is thrown away', f: function (w, h) { return (h.prom('count(http_requests_total{guest!=""}) or vector(0)') === 0 && h.prom('count(http_requests_total)') === 2); } },
      { t: 'The sums are still right', f: function (w, h) { return (/labeldrop/.test(h.file('prometheus.yml')) && h.prom('sum(rate(http_requests_total[1m]))') > 80); } }
    ],
      query: 'count(http_requests_total)',
      solution: { files: {
      'prometheus.yml': `global:
  scrape_interval: 15s

scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api:3000"]
    metric_relabel_configs:
      - action: labeldrop
        regex: guest
`
    }, run: `promtool query instant http://localhost:9090 'count(http_requests_total)'
curl http://api:3000/metrics
sleep 420
promtool query instant http://localhost:9090 'count(http_requests_total)'` }
    }
  ],
  quiz: [
    { q: 'What kind of metric is "number of orders since the start"?', options: ['Gauge', 'Counter', 'Histogram', 'Label'], answer: 1, explain: 'It only goes up. What is interesting is how fast.' },
    { q: 'Which of these must never be a label?', options: ['<code>route</code>', '<code>code</code>', '<code>email</code>', '<code>instance</code>'], answer: 2, explain: 'Nearly every guest would create a new series. And it is personal data as well.' },
    { q: 'What does <code>up == 0</code> say?', options: ['The service has no visitors', 'Prometheus could not fetch the metrics of this target', 'The counter was reset', 'The disk is full'], answer: 1, explain: 'The service is down, the address is wrong, or the network is blocked.' }
  ],
  project:
  {
    id: 'prometheus-metrics-p',
    title: 'Metrics for the bakery',
    instructions: `<p>The bakery has an oven, a shop and a delivery bicycle. Which metrics would you invent?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Two counters', placeholder: 'Name with unit and `_total`', rows: 4 }, { label: 'Two gauges |', placeholder: '', rows: 4 }, { label: 'One histogram', placeholder: 'With sensible drawers', rows: 4 }, { label: 'One label that would be a mistake', placeholder: 'And why', rows: 4 }],
    checklist: ['The names follow the rules (basic units, `_total`)', 'No label with an unlimited number of values'],
    model: `<p><b>Counters:</b> <code>buns_baked_total{kind}</code>, <code>deliveries_total{result="ok|late|lost"}</code></p>
<p><b>Gauges:</b> <code>oven_temperature_celsius</code>, <code>queue_length{place="shop"}</code></p>
<p><b>Histogram:</b> <code>delivery_duration_seconds</code> with drawers at 300, 600, 900, 1800, 3600 (guests expect half an hour, so the borders are around it).</p>
<p><b>A mistake:</b> <code>customer_name</code>. Every new customer creates new series for ever, and it is personal data. Whoever wants to know what happened to Mr Berg's delivery looks in the log.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
