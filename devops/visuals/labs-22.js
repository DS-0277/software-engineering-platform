/* Consoles inside the lessons of chapter 22 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('scrape-and-store', {
    text: `<ol><li>Look at what a service says: <code>curl http://api:3000/metrics</code>. Then <code>curl http://node:9100/metrics</code> and <code>curl http://worker:9200/metrics</code>.</li><li>Extend <code>prometheus.yml</code>: a job <code>api</code>, a job <code>node</code>, and a job <code>worker</code>, each with its target. Check with <code>promtool check config prometheus.yml</code>.</li><li>Let a minute pass (<code>sleep 60</code>). Ask for <code>up</code>. One target says 0! Which one, and why? (Look at the address again. The worker is a bit special.)</li><li>Repair it, so that all three say 1.</li></ol>`,
    files: {
      'prometheus.yml': `global:
  scrape_interval: 15s

scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["localhost:9999"]
`
    },
    open: ["prometheus.yml"],
    boards: ["metrics"],
    world: function () { return {cwd: 'cafe', exporters: { 'api:3000': function (t) { return { 'http_requests_total{route="/menu",code="200"}': 48211 + Math.round(t * 28), 'http_requests_total{route="/orders",code="200"}': 9120 + Math.round(t * 8), 'http_requests_total{route="/orders",code="500"}': 37 + Math.round(t * 0.05) }; }, 'node:9100': function (t) { return { 'node_filesystem_avail_bytes{mountpoint="/"}': 21e9 - t * 1000, 'node_load1': 0.8 }; }, 'worker:9200': Object.assign(function (t) { return { 'orders_queue_length': 3 + Math.round(2 * Math.sin(t / 60)) }; }, { path: '/worker/metrics' }) }}; },
    goals: [
      { t: 'api and node are scraped', f: function (w, h) { return (h.prom('up{job="api",instance="api:3000"}') === 1 && h.prom('up{job="node"}') === 1); } },
      { t: 'The worker too', f: function (w, h) { return (h.prom('up{job="worker"}') === 1 && h.prom('orders_queue_length') > 0); } },
      { t: 'The requests are being counted', f: function (w, h) { return (h.prom('sum(rate(http_requests_total[1m]))') > 20); } }
    ],
    query: 'up',
    hint: 'If the numbers are not under <code>/metrics</code>, a job has its own <code>metrics_path</code>.',
    solution: { files: {
      'prometheus.yml': `global:
  scrape_interval: 15s

scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api:3000"]
  - job_name: node
    static_configs:
      - targets: ["node:9100"]
  - job_name: worker
    metrics_path: /worker/metrics
    static_configs:
      - targets: ["worker:9200"]
`
    }, run: `curl http://api:3000/metrics
curl http://worker:9200/metrics
promtool check config prometheus.yml
sleep 90
promtool query instant http://localhost:9090 'up'` }
  });

  OPSUI.lab('query-bench', {
    text: `<p>Write each query after its letter in <code>queries.txt</code>. (Try it out on the board first.) They must give a result <b>right now</b>.</p>
<ul><li><code>a:</code> requests per second, everything together (average over 5 minutes)</li><li><code>b:</code> the same, one number for each <code>route</code></li><li><code>c:</code> the share of errors (<code>code="500"</code>) in all requests</li><li><code>d:</code> the length of the queue <code>orders</code></li><li><code>e:</code> 95th percentile of the duration, everything together</li><li><code>f:</code> 95th percentile, one number for each <code>route</code></li><li><code>g:</code> memory of the hungriest API instance (<code>process_resident_memory_bytes</code>, <code>max</code>)</li><li><code>h:</code> how many orders (<code>orders_total</code>) in the <b>last hour</b>? (<code>increase</code>)</li></ul>`,
    files: {
      'queries.txt': `a:
b:
c:
d:
e:
f:
g:
h:
`
    },
    open: ["queries.txt"],
    boards: ["metrics"],
    world: function () { return {cwd: 'cafe', ...CAFE.watch({ err: function (t, r) { return r === '/orders' ? 0.06 : 0.004; }, mem: function (t, i) { return i === 'api-2' ? 340e6 : 210e6; } })}; },
    goals: [
      { t: 'a: requests per second', f: function (w, h) { return (h.same('a', 'sum(rate(http_requests_total[5m]))')); } },
      { t: 'b: for each route', f: function (w, h) { return (h.same('b', 'sum by (route) (rate(http_requests_total[5m]))')); } },
      { t: 'c: share of errors', f: function (w, h) { return (h.same('c', 'sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))')); } },
      { t: 'd: the queue', f: function (w, h) { return (Math.abs((OPS.list(h.ask('d').result)[0] || {}).v - 3) < 0.1); } },
      { t: 'e: 95th percentile', f: function (w, h) { return (h.same('e', 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))')); } },
      { t: 'f: for each route', f: function (w, h) { return (h.same('f', 'histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))')); } },
      { t: 'g: the hungriest', f: function (w, h) { return (Math.abs((OPS.list(h.ask('g').result)[0] || {}).v - 340e6) < 1e6 && h.ask('g').result.length === 1); } },
      { t: 'h: orders in the last hour', f: function (w, h) { return (Math.abs((OPS.list(h.ask('h').result)[0] || {}).v / h.prom('sum(increase(orders_total[1h]))') - 1) < 0.02); } }
    ],
    query: 'sum(rate(http_requests_total[5m]))',
    solution: { files: {
      'queries.txt': `a: sum(rate(http_requests_total[5m]))
b: sum by (route) (rate(http_requests_total[5m]))
c: sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))
d: orders_queue_length{queue="orders"}
e: histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
f: histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))
g: max(process_resident_memory_bytes)
h: increase(orders_total[1h])
`
    }, run: `promtool query instant http://localhost:9090 'sum by (route) (rate(http_requests_total[5m]))'` }
  });

  OPSUI.lab('dashboard-builder', {
    text: `<p>On the right, you see <code>dashboard.json</code>, as Grafana would show it. There is only one panel yet, and it is badly made.</p>
<ol><li>The first panel shows the raw counter. Turn it into <b>requests per second</b>, title <code>Requests</code>, unit <code>reqps</code>, width 8.</li><li>Beside it, <code>Errors</code>: the share of errors, unit <code>percentunit</code>, green, and red from 0.01 on.</li><li>Beside it, <code>Duration (95 %)</code>: 95th percentile, unit <code>s</code>, red from 0.5 on.</li><li>Below it, over the full width (24), a <code>timeseries</code> with the requests per second <b>for each route</b>.</li></ol>
<p>Which of the three large numbers is red?</p>`,
    files: {
      'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": [
    {
      "title": "http_requests_total",
      "type": "stat",
      "gridPos": { "x": 0, "y": 0, "w": 24, "h": 4 },
      "targets": [{ "expr": "sum(http_requests_total)" }]
    }
  ]
}
`
    },
    open: ["dashboard.json"],
    boards: ["dashboard"],
    world: function () { return {cwd: 'cafe', ...CAFE.watch({ err: function (t) { return t > -1500 ? 0.034 : 0.003; } })}; },
    goals: [
      { t: 'Requests per second', f: function (w, h) { return ((p => p && p.type === 'stat' && p.gridPos.w === 8 && p.fieldConfig.defaults.unit === 'reqps' && Math.abs(h.prom(p.targets[0].expr) / h.prom('sum(rate(http_requests_total[5m]))') - 1) < 0.1)(JSON.parse(h.file('dashboard.json')).panels.filter(p => /^requests/i.test(p.title))[0])); } },
      { t: 'Errors in percent, with red', f: function (w, h) { return ((p => p && p.fieldConfig.defaults.unit === 'percentunit' && p.fieldConfig.defaults.thresholds.steps.some(s => s.color === 'red' && s.value === 0.01) && Math.abs(h.prom(p.targets[0].expr) - 0.034) < 0.004)(JSON.parse(h.file('dashboard.json')).panels.filter(p => /^error/i.test(p.title))[0])); } },
      { t: 'Duration in seconds, with red', f: function (w, h) { return ((p => p && p.fieldConfig.defaults.unit === 's' && p.fieldConfig.defaults.thresholds.steps.some(s => s.color === 'red' && s.value === 0.5) && Math.abs(h.prom(p.targets[0].expr) / h.prom('histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))') - 1) < 0.1)(JSON.parse(h.file('dashboard.json')).panels.filter(p => /^duration/i.test(p.title))[0])); } },
      { t: 'A graph for each route', f: function (w, h) { return (JSON.parse(h.file('dashboard.json')).panels.some(p => p.type === 'timeseries' && p.gridPos.w === 24 && (r => !r.error && r.result.length === 3 && r.result.every(x => x.m.route))(OPS.promQuery(w, p.targets[0].expr)))); } }
    ],
    solution: { files: {
      'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": [
    {
      "title": "Requests",
      "type": "stat",
      "gridPos": { "x": 0, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "reqps" } }
    },
    {
      "title": "Errors",
      "type": "stat",
      "gridPos": { "x": 8, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=\\"500\\"}[5m])) / sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": {
        "unit": "percentunit",
        "thresholds": { "steps": [
          { "color": "green", "value": null },
          { "color": "red", "value": 0.01 }
        ] }
      } }
    },
    {
      "title": "Duration (95 %)",
      "type": "stat",
      "gridPos": { "x": 16, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))" }],
      "fieldConfig": { "defaults": {
        "unit": "s",
        "thresholds": { "steps": [
          { "color": "green", "value": null },
          { "color": "red", "value": 0.5 }
        ] }
      } }
    },
    {
      "title": "Requests for each route",
      "type": "timeseries",
      "gridPos": { "x": 0, "y": 4, "w": 24, "h": 8 },
      "targets": [{ "expr": "sum by (route) (rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "reqps" } }
    }
  ]
}
`
    }, run: `promtool query instant http://localhost:9090 'sum(rate(http_requests_total[5m]))'` }
  });

  OPSUI.lab('log-explorer', {
    text: `<p>Search on the board, or with <code>logcli query 'QUERY'</code>.</p>
<ol><li>All lines of the API: how many are there? Only the errors: <code>{app="api"} | json | level="error"</code>.</li><li>Count them by reason: <code>logcli query 'sum by (reason) (count_over_time({app="api"} | json | level="error" [3h]))'</code></li><li>The most frequent reason affects only <b>one</b> product. Which one?</li><li>In a warning, somebody writes a <b>password</b> into the log. Which app is it?</li></ol>
<p>Write into <code>answer.txt</code>: <code>reason:</code>, <code>product:</code>, <code>leak:</code></p>`,
    files: {
      'answer.txt': `reason:
product:
leak:
`
    },
    open: ["answer.txt"],
    boards: ["logs"],
    world: function () { return {cwd: 'cafe', logs: CAFE.logs(900, function (i, t) { var P = ['bun', 'roll', 'cake', 'tart'][i % 4]; if (i % 211 === 5) return { labels: { app: 'worker', namespace: 'default' }, line: { level: 'warn', msg: 'cannot reach the mail server', url: 'smtp://cafe:nutmeg-9@mail.example' } }; if (i % 7 === 3) return { labels: { app: 'web', namespace: 'default' }, line: { level: 'info', msg: 'page delivered', path: '/menu', ms: 12 + i % 9 } }; if (P === 'tart' && i % 3 === 0) return { labels: { app: 'api', namespace: 'default' }, line: { level: 'error', msg: 'order failed', order: String(4000 + i), product: P, reason: 'price missing' } }; if (i % 97 === 1) return { labels: { app: 'api', namespace: 'default' }, line: { level: 'error', msg: 'order failed', order: String(4000 + i), product: P, reason: 'payment refused' } }; return { labels: { app: 'api', namespace: 'default' }, line: { level: 'info', msg: 'order accepted', order: String(4000 + i), product: P, ms: 40 + i % 60 } }; })}; },
    goals: [
      { t: 'The most frequent reason', f: function (w, h) { return (/reason:\s*price missing/i.test(h.file('answer.txt'))); } },
      { t: 'The product', f: function (w, h) { return (/product:\s*tarts?\b/i.test(h.file('answer.txt'))); } },
      { t: 'The app with the password', f: function (w, h) { return (/leak:\s*worker/i.test(h.file('answer.txt'))); } }
    ],
    query: '{app="api"}',
    solution: { run: `logcli query 'sum by (reason) (count_over_time({app="api"} | json | level="error" [3h]))'
logcli query 'sum by (product) (count_over_time({app="api"} | json | reason="price missing" [3h]))'
logcli query '{app=~".+"} | json | level="warn"'
printf 'reason: price missing\\nproduct: tart\\nleak: worker\\n' > answer.txt` }
  });

  OPSUI.lab('alert-tuner', {
    text: `<p>On the board, the yellow areas are <b>real trouble</b>, the red bars are when your alarm would have rung.</p>
<p>At the moment, <code>HighCPU</code> rings during a harmless nightly job, and <code>Errors</code> at every little hiccup. The second real problem (everything slow) is not noticed at all.</p>
<ol><li>Throw <code>HighCPU</code> out, or make it harmless. (Is it a symptom?)</li><li><code>Errors</code>: a sensible threshold, and a <code>for</code>.</li><li>New: <code>Slow</code>, when the 95th percentile is above 1 second.</li></ol>
<p>Goal: nothing missed, no false alarm, and in both cases an alarm <b>within ten minutes</b>.</p>`,
    files: {
      'rules.yaml': `groups:
  - name: cafe
    rules:
      - alert: HighCPU
        expr: avg(rate(process_cpu_seconds_total[5m])) > 0.8
        labels:
          severity: page

      - alert: Errors
        expr: |
          sum(rate(http_requests_total{code="500"}[1m]))
          / sum(rate(http_requests_total[1m])) > 0.01
        labels:
          severity: page
`
    },
    open: ["rules.yaml"],
    boards: ["alerts","metrics"],
    world: function () { return {cwd: 'cafe', trouble: [[-8400, -6900, 'orders fail'], [-3000, -1500, 'everything slow']], ...CAFE.watch({ err: function (t) { return t > -8400 && t < -6900 ? 0.14 : t > -10000 && t < -9910 ? 0.4 : t > -5000 && t < -4940 ? 0.5 : 0.003; }, lat: function (t, r) { return t > -3000 && t < -1500 ? 1.4 : r === '/orders' ? 0.18 : 0.06; }, cpu: function (t) { return t > -6300 && t < -3600 ? 0.95 : 0.3; } })}; },
    goals: [
      { t: 'The rules can be read', f: function (w, h) { return (h.sh('promtool check rules rules.yaml').code === 0 && /Slow/.test(h.file('rules.yaml'))); } },
      { t: 'Nothing is missed', f: function (w, h) { return ((s => !s.error && s.missed.length === 0)(OPS.alertScore(w, h.file('rules.yaml')))); } },
      { t: 'No false alarm', f: function (w, h) { return ((s => !s.error && s.wrong === 0 && s.hist.length > 0)(OPS.alertScore(w, h.file('rules.yaml')))); } },
      { t: 'At the latest after ten minutes', f: function (w, h) { return ((s => !s.error && !s.missed.length && s.late <= 600)(OPS.alertScore(w, h.file('rules.yaml')))); } }
    ],
    query: 'sum(rate(http_requests_total{code="500"}[5m])) / sum(rate(http_requests_total[5m]))',
    hint: '<code>histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1</code>',
    solution: { files: {
      'rules.yaml': `groups:
  - name: cafe
    rules:
      - alert: Errors
        expr: |
          sum(rate(http_requests_total{code="500"}[5m]))
          / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: page

      - alert: Slow
        expr: |
          histogram_quantile(0.95,
            sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) > 1
        for: 5m
        labels:
          severity: page
`
    }, run: `promtool check rules rules.yaml` }
  });

  OPSUI.lab('find-the-cause', {
    text: `<p>The guests are annoyed, but nobody can reproduce it. Use the board (metrics and logs).</p>
<p>Divide the errors: by <code>route</code>? By <code>instance</code>? Then look into the logs of the culprit (<code>{app="api", instance="…"}</code>).</p>
<p>Write into <code>finding.txt</code>: <code>where:</code> (route or instance) and <code>why:</code> (from the log).</p>`,
    files: {
      'finding.txt': `where:
why:
`
    },
    open: ["finding.txt"],
    boards: ["metrics","logs"],
    world: function () { return {cwd: 'cafe', logs: CAFE.logs(600, function (i, t) { var n = 'api-' + (i % 3 + 1), bad = n === 'api-3' && t > -4000 && i % 9 !== 2; return { labels: { app: 'api', instance: n }, line: bad ? { level: 'error', msg: 'request failed', route: '/orders', reason: 'certificate has expired', host: 'payment.example' } : { level: 'info', msg: 'request done', route: i % 4 ? '/menu' : '/orders', ms: 40 + i % 70 } }; }), ...CAFE.watch({ err: function (t, r, i) { return i === 'api-3' && t > -4000 ? 0.95 : 0.002; } })}; },
    goals: [
      { t: 'Where', f: function (w, h) { return (/where:.*api-3/i.test(h.file('finding.txt'))); } },
      { t: 'Why', f: function (w, h) { return (/why:.*certificate/i.test(h.file('finding.txt'))); } }
    ],
    query: 'sum by (route) (rate(http_requests_total{code="500"}[5m]))',
    hint: 'One of three instances answers one third of the requests.',
    solution: { run: `promtool query instant http://localhost:9090 'sum by (instance) (rate(http_requests_total{code="500"}[5m]))'
logcli query '{app="api", instance="api-3"} | json | level="error"' --limit 3
printf 'where: instance api-3\\nwhy: its certificate for the payment provider has expired\\n' > finding.txt` }
  });
})();
