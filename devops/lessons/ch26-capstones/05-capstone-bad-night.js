window.LESSONS.push({
  id: 'capstone-bad-night',
  title: 'Observe it, then survive a bad night',
  summary: 'Set up the eyes of the café. Then the telephone rings.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p>The last project has two halves. First you make sure that the café can be watched. Then something breaks, and you do not know what.</p>
<p><b>Half one is finished when:</b></p>
<ol><li>there is an SLO, and an alarm that rings when its budget burns too fast;</li><li>a dashboard shows in its first row whether the guests are all right;</li><li>the alarm has been proved with three hours of history: nothing missed, nothing false.</li></ol>
<p><b>Half two is finished when:</b></p>
<ol><li>the guests are served again;</li><li>they were informed, before you repaired anything;</li><li><b>all</b> causes have been found, not only the loudest one;</li><li>a review exists from which somebody else can learn.</li></ol>
`
    },
    {
      heading: 'A search plan for the night',
      html: `
<ol><li>News to the guests, two sentences.</li><li>What do you see from the outside? (<code>curl</code>, the visitors on the board)</li><li>What changed? (<code>kubectl get events</code>, <code>rollout history</code>)</li><li>From the outside to the inside: Gateway or Service, endpoints, pods, logs, node, database.</li><li>One change at a time, and look after each one.</li><li>When it is good again: is <b>everything</b> good? The queue, the worker, the nodes?</li></ol>
`,
      tip: 'Write down each step with its time while you are working. In the morning, you will not remember it.'
    }
  ],
  exercises: [
    {
      id: 'capstone-bad-night-1',
      title: 'Half one: eyes for the café',
      instructions: `<p>The SLO: 99.5 % of the requests to <code>/orders</code> succeed.</p>
<ol><li><code>rules.yaml</code>: the alarm <code>OrdersBudget</code>, burn rate above 14.4 in the last hour <b>and</b> in the last 5 minutes, <code>severity: page</code>, with <code>summary</code> and <code>runbook</code>.</li><li>In addition the alarm <code>NoOrders</code>: <code>sum(rate(orders_total[10m])) == 0</code> for 5 minutes. (In one of the two incidents, there were no errors at all!)</li><li><code>dashboard.json</code>: a first row with at least three <code>stat</code>: requests per second, share of errors, 95th percentile, each with a unit.</li></ol>
<p>On the board "Alerts", both real incidents must be hit, and nothing else.</p>`,
      kind: 'ops',
      files: {
      'rules.yaml': `groups:
  - name: cafe
    rules: []
`,
      'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": []
}
`
    },
      open: ["rules.yaml","dashboard.json"],
      boards: ["alerts","dashboard","metrics"],
      world: function () { return {cwd: 'cafe', trouble: [[-9000, -7200, 'orders fail'], [-2700, -900, 'nobody can order']], ...CAFE.watch({ err: function (t, r) { return r === '/orders' && t > -9000 && t < -7200 ? 0.5 : t > -5200 && t < -5160 ? 0.3 : 0.001; }, sold: function (t) { return t > -2700 && t < -900 ? 0 : 0.7; } })}; },
      goals: [
      { t: 'Both alarms are complete', f: function (w, h) { return (h.sh('promtool check rules rules.yaml').code === 0 && ['OrdersBudget', 'NoOrders'].every(n => (r => r && r.labels.severity === 'page' && r.annotations.summary && r.annotations.runbook)(h.yml('rules.yaml')[0].groups[0].rules.filter(r => r.alert === n)[0]))); } },
      { t: 'Nothing missed, nothing false', f: function (w, h) { return ((s => !s.error && !s.missed.length && !s.wrong && s.hist.length > 1)(OPS.alertScore(w, h.file('rules.yaml')))); } },
      { t: 'The first row: rate, errors, duration, with units', f: function (w, h) { return ((P => P.length >= 3 && P.every(p => p.fieldConfig.defaults.unit && isFinite(h.prom(p.targets[0].expr))) && ['percentunit', 's'].every(u => P.some(p => p.fieldConfig.defaults.unit === u)))(JSON.parse(h.file('dashboard.json')).panels.filter(p => p.type === 'stat'))); } }
    ],
      query: 'sum(rate(orders_total[10m]))',
      solution: { files: {
      'rules.yaml': `groups:
  - name: cafe
    rules:
      - alert: OrdersBudget
        expr: |
          (sum(rate(http_requests_total{route="/orders",code="500"}[1h]))
          / sum(rate(http_requests_total{route="/orders"}[1h])) > 14.4 * 0.005)
          and
          (sum(rate(http_requests_total{route="/orders",code="500"}[5m]))
          / sum(rate(http_requests_total{route="/orders"}[5m])) > 14.4 * 0.005)
        labels:
          severity: page
        annotations:
          summary: "Orders are failing, the error budget is burning fast"
          runbook: "https://wiki.example/runbooks/orders-budget"

      - alert: NoOrders
        expr: sum(rate(orders_total[10m])) == 0
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "Not a single order for more than ten minutes"
          runbook: "https://wiki.example/runbooks/no-orders"
`,
      'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": [
    { "title": "Requests", "type": "stat", "gridPos": { "x": 0, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "reqps" } } },
    { "title": "Failed orders", "type": "stat", "gridPos": { "x": 8, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total{route=\\"/orders\\",code=\\"500\\"}[5m])) / sum(rate(http_requests_total{route=\\"/orders\\"}[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "percentunit", "thresholds": { "steps": [
        { "color": "green", "value": null }, { "color": "red", "value": 0.005 } ] } } } },
    { "title": "Duration (95 %)", "type": "stat", "gridPos": { "x": 16, "y": 0, "w": 8, "h": 4 },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))" }],
      "fieldConfig": { "defaults": { "unit": "s", "thresholds": { "steps": [
        { "color": "green", "value": null }, { "color": "red", "value": 0.5 } ] } } } }
  ]
}
`
    }, run: `promtool check rules rules.yaml` }
    }
  ],
  quiz: [
    { q: 'After the rollback, the guests are being served. Is the incident over?', options: ['Yes, at once', 'Only when you have checked whether everything else is running too: worker, queue, nodes', 'Only after the review', 'Only when the culprit is found'], answer: 1, explain: 'At night, two things often break at once, and the louder one hides the quieter.' },
    { q: 'Which alarm notices that the order button is broken?', options: ['Error rate of the API', 'CPU of the website', 'No orders for ten minutes, although it is noon', '<code>up == 0</code>'], answer: 2, explain: 'Nobody reaches the API, so nobody gets an error.' },
    { q: 'What do you do before the first repair?', options: ['Read the code', 'Send two sentences to the guests, and look at what has changed', 'Restart all pods', 'Wake the whole team'], answer: 1, explain: 'It takes one minute and gives you peace to work.' }
  ],
  project:
  {
    id: 'capstone-bad-night-p',
    title: 'Half two: the bad night',
    instructions: `<p>03:12. The telephone. More than one thing is broken. Nobody tells you what.</p>
<ol><li><b>First</b>: two sentences into <code>status.txt</code>, with the time of the next news.</li><li>Find out what is wrong. The guests come through the Service <code>api</code> to <code>/menu</code>. The <b>worker</b> processes the orders, one copy should be running. Four rafts belong to the cluster.</li><li>Make everything good again. (<code>kubectl</code> and <code>ssh raft-… 'systemctl …'</code> are at your disposal.)</li><li>Write <code>review.md</code>: <code>## Summary</code>, <code>## Timeline</code> (at least three times), <code>## Causes</code> (at least three points with <code>-</code>), <code>## Actions</code> (at least two, each with a name in brackets).</li></ol>`,
    kind: 'ops',
    files: {
    'status.txt': `
`,
    'review.md': `## Summary

## Timeline

## Causes

## Actions

`
  },
    open: ["status.txt","review.md"],
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 5 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 3, type: 'LoadBalancer', box: { readinessProbe: { httpGet: { path: '/readyz', port: 3000 }, periodSeconds: 3 } } }), CAFE.k('worker', 'ghcr.io/harbour/worker:1.5.0', { env: { DATABASE_URL: CAFE.dbUrl } })], settle: 30, ...CAFE.guests(20)}; },
    run: `kubectl set image deployment/api api=ghcr.io/harbour/api:1.6.0
kubectl set env deployment/worker DATABASE_URL=postgres://postgres:sesame@db-old/postgres
kubectl annotate deployment/api note="hotfix by night shift"
ssh raft-4 'systemctl stop kubelet'
sleep 60`,
    goals: [
    { t: 'The guests were informed, with a time for the next news', f: function (w, h) { return (h.file('status.txt').length > 40 && /\d{1,2}[:.]\d\d|minutes/.test(h.file('status.txt'))); } },
    { t: 'The guests are being served again', f: function (w, h) { return (h.ready('api') && !/1\.6\.0/.test(h.box('api').image) && w.visits.list.slice(-10).every(r => !r.bad)); } },
    { t: 'The worker is working again', f: function (w, h) { return (h.ready('worker') && /@db\//.test(h.box('worker').env[0].value)); } },
    { t: 'All four rafts are on duty', f: function (w, h) { return (w.k8s.all('Node').filter(n => n.status.ready).length === 5); } },
    { t: 'The review has everything', f: function (w, h) { return ((function () { const S = {}; h.file('review.md').split(/^## /m).slice(1).forEach(x => { S[x.split('\n')[0].trim()] = x.split('\n').slice(1).join('\n'); }); const n = (k, re) => (S[k] || '').split('\n').filter(l => re.test(l)).length; return (S.Summary || '').trim().length > 40 && n('Timeline', /\d\d:\d\d/) >= 3 && n('Causes', /^\s*[-*] \S/) >= 3 && n('Actions', /^\s*[-*0-9].*\(.+\)/) >= 2; })()); } }
  ],
    hint: '<code>kubectl get pods,nodes</code>, <code>kubectl logs deployment/worker</code>, <code>kubectl rollout history deployment api</code>. Three independent things.',
    solution: { files: {
    'status.txt': `Some orders and menu pages are failing at the moment. We are working on it.
Next news at 03:45.
`
  }, run: `kubectl get nodes,pods -o wide
kubectl rollout history deployment api
kubectl rollout undo deployment api
kubectl rollout status deployment api
kubectl logs deployment/worker --tail=5
kubectl set env deployment/worker DATABASE_URL=postgres://postgres:sesame@db/postgres
ssh raft-4 'systemctl status kubelet'
ssh raft-4 'systemctl start kubelet'
sleep 60
kubectl get nodes,pods
printf '## Summary\\nFor some minutes, a third of all requests failed. At the same time, orders were no longer processed, and a server was missing.\\n\\n## Timeline\\n03:12 alarm\\n03:14 news to the guests, rollback of the API to 1.5.0\\n03:17 worker connected to the right database again\\n03:19 raft-4 back in service\\n\\n## Causes\\n- Version 1.6.0 went to everybody at once, without a canary\\n- The address of the database was changed by hand and not checked\\n- Nobody noticed that raft-4 was missing, there is no alarm for it\\n\\n## Actions\\n- The API gets a canary with an analysis (Ann, 8 January)\\n- Changes only through Git, Argo CD undoes manual ones (Ben, 12 January)\\n- A ticket alarm when a node is missing for 10 minutes (Cleo, 9 January)\\n' > review.md` }
  }
});
