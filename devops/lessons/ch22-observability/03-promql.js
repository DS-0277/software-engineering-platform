window.LESSONS.push({
  id: 'promql',
  title: 'PromQL',
  summary: 'The language for questions to numbers. The queries here are calculated by the real Prometheus engine.',
  sections: [
    {
      heading: 'Step by step to a useful number',
      html: `
<p>Take the counter <code>http_requests_total</code>:</p>
<ol><li><code>http_requests_total</code> gives all series: huge numbers that only grow. Useless.</li><li><code>http_requests_total{code="500"}</code> gives only the errors.</li><li><code>rate(http_requests_total[5m])</code> gives <b>per second</b>, averaged over 5 minutes. Now it becomes interesting.</li><li><code>sum(rate(http_requests_total[5m]))</code> gives one number for everything.</li><li><code>sum by (route) (rate(http_requests_total[5m]))</code> gives one number per route.</li></ol>
`
    },
    {
      heading: 'The error rate',
      html: `
<p>The result is a share: 0.02 means 2 %. It is important that the sum is on <b>both</b> sides. Otherwise Prometheus divides only series with exactly equal labels, and the result is empty or 1.</p>
`,
      examples: [
        { caption: 'Errors divided by everything', noRun: true, lang: 'promql', code: `sum(rate(http_requests_total{code="500"}[5m]))
/
sum(rate(http_requests_total[5m]))` }
      ]
    },
    {
      heading: 'Percentiles',
      html: `
<p>The average lies: if 95 guests wait 0.1 s and five wait 10 s, the average is 0.6 s, and nobody has experienced that. Better: "95 of 100 are faster than …":</p>
<p>The label <code>le</code> ("less or equal") is the border of the drawer. It must survive the sum.</p>
`,
      examples: [
        { caption: 'The 95th percentile', noRun: true, lang: 'promql', code: `histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` }
      ]
    },
    {
      heading: 'The usual mistakes',
      html: `
<div class="tbl"><table><tr><th>Wrong</th><th>Right</th><th>Why</th></tr><tr><td><code>rate(sum(x)[5m])</code></td><td><code>sum(rate(x[5m]))</code></td><td>First rate, then sum. Otherwise a restart looks like a cliff.</td></tr><tr><td><code>rate(queue_length[5m])</code></td><td><code>queue_length</code> or <code>delta()</code></td><td><code>rate</code> only for counters</td></tr><tr><td><code>rate(x[15s])</code></td><td>at least four times the scrape interval</td><td>Otherwise there are too few points</td></tr><tr><td>average of percentiles</td><td>percentile of the summed drawers</td><td>One cannot average percentiles</td></tr></table></div>
`,
      tip: 'When a query is empty, take it apart from the inside to the outside: first only the name, then with labels, then <code>rate</code>, then <code>sum</code>. The mistake is where it disappears.'
    }
  ],
  exercises: [
    {
      id: 'promql-1',
      title: 'Repair four queries',
      instructions: `<p>Four queries from the wiki. All of them run, or nearly, but none of them is right. Repair them in <code>queries.txt</code>.</p>
<ul><li><code>errors:</code> "Error rate", but it always shows 1</li><li><code>total:</code> "Requests per second", but after each restart it shows a cliff, and the syntax is not even right</li><li><code>slow:</code> "95th percentile over all routes", but an average is taken of three percentiles</li><li><code>disk:</code> "Free space on the disk of <code>db-1</code> in percent" (0 to 100), but it shows giant numbers</li></ul>`,
      kind: 'ops',
      files: {
      'queries.txt': `errors: sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total{code="500"}[5m]))
total: rate(sum(http_requests_total)[5m])
slow: avg(histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m]))))
disk: node_filesystem_avail_bytes{instance="db-1"}
`
    },
      open: ["queries.txt"],
      boards: ["metrics"],
      world: function () { return {cwd: 'cafe', ...CAFE.watch({ err: 0.03, lat: function (t, r) { return r === '/orders' ? 1.3 : 0.05; }, disk: function (t, n) { return n === 'db-1' ? 0.72 : 0.4; } })}; },
      goals: [
      { t: 'errors: about 3 %', f: function (w, h) { return (h.same('errors', 'sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))')); } },
      { t: 'total: first rate, then sum', f: function (w, h) { return (h.same('total', 'sum(rate(http_requests_total[5m]))')); } },
      { t: 'slow: from the summed drawers', f: function (w, h) { return (h.same('slow', 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))')); } },
      { t: 'disk: 28 percent', f: function (w, h) { return (Math.abs((OPS.list(h.ask('disk').result)[0] || {}).v - 28) < 0.5); } }
    ],
      query: 'sum(rate(http_requests_total[5m]))',
      solution: { files: {
      'queries.txt': `errors: sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))
total: sum(rate(http_requests_total[5m]))
slow: histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
disk: 100 * node_filesystem_avail_bytes{instance="db-1"} / node_filesystem_size_bytes{instance="db-1"}
`
    }, run: `promtool query instant http://localhost:9090 'sum(rate(http_requests_total[5m]))'` }
    }
  ],
  quiz: [
    { q: 'Why do you nearly always put <code>rate()</code> around a counter?', options: ['It is faster to calculate', 'The absolute number says little; what matters is how fast it grows', 'Prometheus requires it', 'To delete old data'], answer: 1, explain: 'And <code>rate</code> copes with restarts, at which the counter begins at 0 again.' },
    { q: 'What does a 95th percentile of 0.8 s mean?', options: ['The average is 0.8 s', '95 requests took 0.8 s', '95 of 100 requests were answered within 0.8 s, five took longer', 'The slowest request took 0.8 s'], answer: 2, explain: 'With 10 000 guests a day, those five in a hundred are 500 people.' },
    { q: 'What is wrong with <code>rate(orders_queue_length[5m])</code>?', options: ['Nothing', 'The queue length is a gauge, and <code>rate</code> is only for counters', '<code>5m</code> is too short', '<code>sum</code> is missing'], answer: 1, explain: 'Each time the queue becomes shorter, <code>rate</code> believes in a restart.' }
  ],
  project:
  {
    id: 'promql-p',
    title: 'Five numbers for the morning meeting',
    instructions: `<p>Each morning, the café wants to see the same five numbers. Write them as <b>recording rules</b> into <code>rules.yaml</code>, so that nobody has to type the queries again. (A recording rule stores the result of a query under a new name.)</p>
<p>Group <code>morning</code>, with these names:</p>
<ol><li><code>job:requests:rate5m</code>: requests per second</li><li><code>job:errors:ratio5m</code>: share of errors</li><li><code>job:duration:p95</code>: 95th percentile</li><li><code>job:orders:hour</code>: orders in the last hour</li><li><code>node:disk_free:min_ratio</code>: the smallest share of free disk space over all servers (0 to 1)</li></ol>
<p><code>promtool check rules rules.yaml</code> must be content.</p>`,
    kind: 'ops',
    files: {
    'rules.yaml': `groups:
  - name: morning
    rules:
      - record: job:requests:rate5m
        expr: sum(rate(http_requests_total[5m]))
`
  },
    open: ["rules.yaml"],
    boards: ["metrics"],
    world: function () { return {cwd: 'cafe', ...CAFE.watch({ err: 0.01, disk: function (t, n) { return n === 'db-1' ? 0.81 : 0.4; } })}; },
    goals: [
    { t: 'The file is correct', f: function (w, h) { return (h.sh('promtool check rules rules.yaml').code === 0 && h.yml('rules.yaml')[0].groups[0].rules.length >= 5); } },
    { t: 'Requests, errors, duration', f: function (w, h) { return ((R => R('job:requests:rate5m', 'sum(rate(http_requests_total[5m]))') && R('job:errors:ratio5m', 'sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))') && R('job:duration:p95', 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))'))((n, q) => Math.abs(h.prom(h.yml('rules.yaml')[0].groups[0].rules.filter(r => r.record === n)[0].expr) / h.prom(q) - 1) < 0.02)); } },
    { t: 'Orders and disk', f: function (w, h) { return ((R => R('job:orders:hour', 'sum(increase(orders_total[1h]))') && R('node:disk_free:min_ratio', 'min(node_filesystem_avail_bytes / node_filesystem_size_bytes)'))((n, q) => Math.abs(h.prom(h.yml('rules.yaml')[0].groups[0].rules.filter(r => r.record === n)[0].expr) / h.prom(q) - 1) < 0.02)); } }
  ],
    query: 'sum(rate(http_requests_total[5m]))',
    solution: { files: {
    'rules.yaml': `groups:
  - name: morning
    rules:
      - record: job:requests:rate5m
        expr: sum(rate(http_requests_total[5m]))
      - record: job:errors:ratio5m
        expr: >
          sum(rate(http_requests_total{code="500"}[5m]))
          / sum(rate(http_requests_total[5m]))
      - record: job:duration:p95
        expr: >
          histogram_quantile(0.95,
          sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
      - record: job:orders:hour
        expr: sum(increase(orders_total[1h]))
      - record: node:disk_free:min_ratio
        expr: min(node_filesystem_avail_bytes / node_filesystem_size_bytes)
`
  }, run: `promtool check rules rules.yaml` }
  }
});
