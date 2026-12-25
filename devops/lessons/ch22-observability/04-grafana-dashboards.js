window.LESSONS.push({
  id: 'grafana-dashboards',
  title: 'Dashboards with Grafana',
  summary: 'A page that at three in the morning answers one question: is it bad, and where?',
  sections: [
    {
      heading: 'Not a cockpit',
      html: `
<p>Many dashboards look like an aeroplane: 60 graphs in 12 colours. Nobody finds anything in them. A good dashboard is read from <b>top to bottom</b>:</p>
<ol><li><b>Are the guests all right?</b> Large, few, coloured: rate, errors, duration (RED).</li><li><b>Which part is to blame?</b> The same three for each service or route.</li><li><b>What is it lacking?</b> Machines, database, queue (USE): processor, memory, connections, disk.</li></ol>
<p>Whoever is woken up needs row 1 in five seconds.</p>
`
    },
    {
      heading: 'Dashboards belong in Git',
      html: `
<p>A dashboard clicked together by hand gets lost, or is "just quickly" changed. <b>Grafana</b> can load it from a file, as JSON. Each box is a <b>panel</b> with a place and a query:</p>
<p>The page is 24 columns wide. <code>stat</code> is a large number, <code>timeseries</code> a graph. The <b>unit</b> is important: <code>0.034</code> says nothing, <code>3.4 %</code> says everything.</p>
`,
      examples: [
        { caption: 'A panel', noRun: true, lang: 'json', code: `{
  "title": "Errors",
  "type": "stat",
  "gridPos": { "x": 8, "y": 0, "w": 8, "h": 4 },
  "targets": [{ "expr": "sum(rate(...)) / sum(rate(...))" }],
  "fieldConfig": { "defaults": {
    "unit": "percentunit",
    "thresholds": { "steps": [
      { "color": "green", "value": null },
      { "color": "red", "value": 0.01 }
    ] }
  } }
}` }
      ]
    },
    {
      heading: 'Small things with a large effect',
      html: `
<ul><li>Units and thresholds everywhere. Red means: somebody has to act.</li><li>The same order on every dashboard.</li><li>A line for "last release". Most problems begin with a change.</li><li>Axes that start at zero for rates and shares.</li><li>A link to the runbook beside every red number.</li></ul>
`,
      tip: 'Look at who opens a dashboard, and when. If nobody has opened it for three months, delete it. In Git, it is not lost.'
    }
  ],
  exercises: [
    {
      id: 'grafana-dashboards-1',
      title: 'Which row?',
      instructions: `<p>Where on the dashboard for the night does each number belong?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Row 1, guests', 'Row 2, services', 'Row 3, machines'],
      items: [
      { text: 'Share of failed orders', bucket: 'Row 1, guests', why: 'What the guests notice comes first.' },
      { text: '95th percentile of the answer time', bucket: 'Row 1, guests', why: 'Slow is almost as bad as broken.' },
      { text: 'Errors for each route', bucket: 'Row 2, services', why: 'This is how you find the part that is to blame.' },
      { text: 'Duration of the calls to the payment provider', bucket: 'Row 2, services', why: 'Others can be to blame too.' },
      { text: 'Used connections of the database', bucket: 'Row 3, machines', why: 'A reason, not a complaint from the guests.' },
      { text: 'Free disk space', bucket: 'Row 3, machines', why: 'Explains why something fails.' }
    ]
    }
  ],
  quiz: [
    { q: 'What should somebody who is woken up at night see first?', options: ['The processor load of all servers', 'Whether the guests are affected, and how badly', 'The version of Kubernetes', 'The logs'], answer: 1, explain: 'Everything else is only interesting after that.' },
    { q: 'Why does a dashboard belong in Git as a file?', options: ['Grafana is faster then', 'It has a history, can be reviewed, and is the same everywhere', 'Otherwise the queries do not work', 'To save memory'], answer: 1, explain: 'And a new Grafana has it at once.' },
    { q: 'A panel shows <code>0.034</code>. What is missing?', options: ['A second graph', 'More decimals', 'A unit: 3.4 %', 'An animation'], answer: 2, explain: 'Whoever has to calculate at night calculates wrongly.' }
  ],
  project:
  {
    id: 'grafana-dashboards-p',
    title: 'The second and third rows',
    instructions: `<p>The first row is finished. Add below it:</p>
<ol><li><b>Row 2</b>: two <code>timeseries</code>, each 12 wide: errors <b>for each route</b> as a share (<code>percentunit</code>), and the 95th percentile <b>for each route</b> (<code>s</code>).</li><li><b>Row 3</b>: three <code>stat</code>, each 8 wide: queue <code>orders</code>; connections of the database <b>in percent of the maximum</b> (<code>percentunit</code>, red from 0.8 on); fullest disk <b>in percent used</b> (<code>percentunit</code>, red from 0.85 on).</li></ol>
<p>Then look: what is wrong tonight? Write it into <code>finding.txt</code> in one sentence, with the number.</p>`,
    kind: 'ops',
    files: {
    'finding.txt': `
`,
    'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": [
    {
      "title": "Requests",
      "type": "stat",
      "gridPos": { "x": 0, "y": 0, "w": 12, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "reqps" } }
    },
    {
      "title": "Errors",
      "type": "stat",
      "gridPos": { "x": 12, "y": 0, "w": 12, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=\\"500\\"}[5m])) / sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": {
        "unit": "percentunit",
        "thresholds": { "steps": [
          { "color": "green", "value": null },
          { "color": "red", "value": 0.01 }
        ] }
      } }
    }
  ]
}
`
  },
    open: ["dashboard.json","finding.txt"],
    boards: ["dashboard"],
    world: function () { return {cwd: 'cafe', ...CAFE.watch({ err: function (t, r) { return r === '/orders' && t > -2400 ? 0.09 : 0.002; }, conn: function (t) { return t > -2600 ? 97 : 22; }, lat: function (t, r) { return r === '/orders' ? (t > -2600 ? 0.9 : 0.18) : 0.06; } })}; },
    goals: [
    { t: 'Errors and duration for each route', f: function (w, h) { return ((P => P.some(p => /500/.test(p.targets[0].expr) && (r => !r.error && r.result.length === 3 && r.result.every(x => x.v <= 1))(OPS.promQuery(w, p.targets[0].expr))) && P.some(p => /histogram_quantile/.test(p.targets[0].expr) && OPS.list(OPS.promQuery(w, p.targets[0].expr).result).length === 3))(JSON.parse(h.file('dashboard.json')).panels.filter(p => p.type === 'timeseries' && p.gridPos.w === 12))); } },
    { t: 'The connections as a share, red from 80 % on', f: function (w, h) { return (JSON.parse(h.file('dashboard.json')).panels.some(p => p.type === 'stat' && /pg_/.test(p.targets[0].expr) && Math.abs(h.prom(p.targets[0].expr) - 0.97) < 0.01 && p.fieldConfig.defaults.thresholds.steps.some(s => s.color === 'red' && s.value === 0.8))); } },
    { t: 'Queue and disk', f: function (w, h) { return (JSON.parse(h.file('dashboard.json')).panels.some(p => /orders_queue_length/.test(p.targets[0].expr)) && JSON.parse(h.file('dashboard.json')).panels.some(p => /node_filesystem/.test(p.targets[0].expr) && Math.abs(h.prom(p.targets[0].expr) - 0.45) < 0.01)); } },
    { t: 'The culprit is found', f: function (w, h) { return (/connection/i.test(h.file('finding.txt')) && /9[678]/.test(h.file('finding.txt'))); } }
  ],
    solution: { files: {
    'dashboard.json': `{
  "title": "Harbour Cafe",
  "panels": [
    { "title": "Requests", "type": "stat", "gridPos": { "x": 0, "y": 0, "w": 12, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "reqps" } } },
    { "title": "Errors", "type": "stat", "gridPos": { "x": 12, "y": 0, "w": 12, "h": 4 },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=\\"500\\"}[5m])) / sum(rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "percentunit", "thresholds": { "steps": [
        { "color": "green", "value": null }, { "color": "red", "value": 0.01 } ] } } } },
    { "title": "Errors for each route", "type": "timeseries", "gridPos": { "x": 0, "y": 4, "w": 12, "h": 8 },
      "targets": [{ "expr": "sum by (route) (rate(http_requests_total{code=\\"500\\"}[5m])) / sum by (route) (rate(http_requests_total[5m]))" }],
      "fieldConfig": { "defaults": { "unit": "percentunit" } } },
    { "title": "Duration for each route (95 %)", "type": "timeseries", "gridPos": { "x": 12, "y": 4, "w": 12, "h": 8 },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))" }],
      "fieldConfig": { "defaults": { "unit": "s" } } },
    { "title": "Queue", "type": "stat", "gridPos": { "x": 0, "y": 12, "w": 8, "h": 4 },
      "targets": [{ "expr": "orders_queue_length{queue=\\"orders\\"}" }] },
    { "title": "Database connections", "type": "stat", "gridPos": { "x": 8, "y": 12, "w": 8, "h": 4 },
      "targets": [{ "expr": "sum(pg_stat_activity_count) / sum(pg_settings_max_connections)" }],
      "fieldConfig": { "defaults": { "unit": "percentunit", "thresholds": { "steps": [
        { "color": "green", "value": null }, { "color": "red", "value": 0.8 } ] } } } },
    { "title": "Fullest disk", "type": "stat", "gridPos": { "x": 16, "y": 12, "w": 8, "h": 4 },
      "targets": [{ "expr": "max(1 - node_filesystem_avail_bytes / node_filesystem_size_bytes)" }],
      "fieldConfig": { "defaults": { "unit": "percentunit", "thresholds": { "steps": [
        { "color": "green", "value": null }, { "color": "red", "value": 0.85 } ] } } } }
  ]
}
`
  }, run: `echo 'The database has 97 % of its connections in use, so orders are slow and fail.' > finding.txt` }
  }
});
