window.LESSONS.push({
  id: 'observe-break-fix',
  title: 'Break-fix: find the cause',
  summary: 'Five incidents, and you may not touch anything: only metrics, logs and traces.',
  sections: [
    {
      heading: 'A way through the data',
      html: `
<ol><li><b>What do the guests notice?</b> Rate, errors, duration. Since when?</li><li><b>Divide it up</b>: <code>by (route)</code>, <code>by (instance)</code>, <code>by (code)</code>. If only one part is affected, you are nearly there.</li><li><b>What changed at that time?</b> Release, load, a full disk, somebody else's service.</li><li><b>Check your suspicion</b> with a second signal. A graph alone is a guess; the matching log line makes it knowledge.</li></ol>
<p>Each time, write your finding into <code>finding.txt</code>. Then the ticket is solved: somebody else will repair it, with your sentence.</p>
`
    }
  ],
  exercises: [
    {
      id: 'observe-break-fix-1',
      title: 'Incident 2: "It gets slower and slower, then it is good again"',
      instructions: `<p>"Every hour or so, everything is slow for a while, and then suddenly fine. Nobody does anything."</p>
<p>Look at the memory (<code>process_resident_memory_bytes</code>) over three hours, and at the logs with <code>level="fatal"</code> or <code>warn</code>. In <code>finding.txt</code>: <code>metric:</code> (what grows?), <code>event:</code> (what happens at the peak?).</p>`,
      kind: 'ops',
      files: {
      'finding.txt': `metric:
event:
`
    },
      open: ["finding.txt"],
      boards: ["metrics","logs"],
      world: function () { return {cwd: 'cafe', logs: CAFE.logs(400, function (i, t) { var ph = (t + 10800) % 3600; if (ph < 27 && t > -10700) return { labels: { app: 'api' }, line: { level: 'fatal', msg: 'JavaScript heap out of memory', rss_mb: 498 } }; if (ph > 3000 && i % 3 === 0) return { labels: { app: 'api' }, line: { level: 'warn', msg: 'garbage collection takes long', ms: 400 + i % 300 } }; return { labels: { app: 'api' }, line: { level: 'info', msg: 'request done', ms: 50 + i % 50 } }; }), ...CAFE.watch({ mem: function (t) { return 180e6 + ((t + 10800) % 3600) / 3600 * 320e6; }, lat: function (t, r) { return ((t + 10800) % 3600) > 2800 ? 0.9 : 0.08; } })}; },
      goals: [
      { t: 'What grows', f: function (w, h) { return (/metric:.*memory/i.test(h.file('finding.txt'))); } },
      { t: 'What happens then', f: function (w, h) { return (/event:.*(out of memory|restart|killed|crash|oom)/i.test(h.file('finding.txt'))); } }
    ],
      query: 'process_resident_memory_bytes',
      solution: { run: `promtool query instant http://localhost:9090 'process_resident_memory_bytes'
logcli query '{app="api"} | json | level="fatal"'
printf 'metric: memory of the API grows all the time (a leak)\\nevent: out of memory, the process is restarted\\n' > finding.txt` }
    },
    {
      id: 'observe-break-fix-2',
      title: 'Incident 3: "Ordering is slow, the menu is not"',
      instructions: `<p>"The menu opens at once. Ordering takes ages, and sometimes it fails altogether."</p>
<p>Both run in the same API. What does ordering need that the menu does not? In <code>finding.txt</code>: <code>resource:</code> (what has run out?), <code>evidence:</code> (a line from the log).</p>`,
      kind: 'ops',
      files: {
      'finding.txt': `resource:
evidence:
`
    },
      open: ["finding.txt"],
      boards: ["metrics","logs"],
      world: function () { return {cwd: 'cafe', logs: CAFE.logs(500, function (i, t) { if (t > -3300 && i % 4 === 1) return { labels: { app: 'api' }, line: { level: 'error', msg: 'order failed', reason: 'FATAL: sorry, too many clients already' } }; if (t > -3500 && t < -3480) return { labels: { app: 'report' }, line: { level: 'info', msg: 'nightly report started', connections: 80 } }; return { labels: { app: 'api' }, line: { level: 'info', msg: 'request done', route: i % 3 ? '/menu' : '/orders', ms: 50 + i % 40 } }; }), ...CAFE.watch({ conn: function (t) { return t > -3400 ? 100 : 20; }, lat: function (t, r) { return r === '/orders' && t > -3400 ? 2.2 : 0.07; }, err: function (t, r) { return r === '/orders' && t > -3300 ? 0.25 : 0.002; } })}; },
      goals: [
      { t: 'What has run out', f: function (w, h) { return (/resource:.*connection/i.test(h.file('finding.txt'))); } },
      { t: 'The evidence', f: function (w, h) { return (/evidence:.*too many clients/i.test(h.file('finding.txt'))); } }
    ],
      query: 'histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))',
      hint: '<code>pg_stat_activity_count</code> and <code>pg_settings_max_connections</code>',
      solution: { run: `promtool query instant http://localhost:9090 'pg_stat_activity_count / pg_settings_max_connections'
logcli query '{app="api"} | json | level="error"' --limit 2
printf 'resource: connections of the database, 100 of 100 used\\nevidence: FATAL: sorry, too many clients already\\n' > finding.txt` }
    },
    {
      id: 'observe-break-fix-3',
      title: 'Incident 4: "Nothing is wrong yet"',
      instructions: `<p>No guest complains. But a ticket says: "<code>node_filesystem_avail_bytes</code> on <code>db-1</code> is falling."</p>
<p>Calculate: <b>in how many hours</b> will it be full if it goes on like this? <code>predict_linear(metric[1h], seconds)</code> continues the line into the future. Try different times until the result falls below zero.</p>
<p>In <code>finding.txt</code>: <code>hours:</code> (a whole number), and <code>urgent:</code> <code>page</code>, <code>today</code> or <code>next month</code>.</p>`,
      kind: 'ops',
      files: {
      'finding.txt': `hours:
urgent:
`
    },
      open: ["finding.txt"],
      boards: ["metrics"],
      world: function () { return {cwd: 'cafe', ...CAFE.watch({ disk: function (t, n) { return n === 'db-1' ? 0.80 + (t + 10800) / 3600 * 0.02 : 0.4; } })}; },
      goals: [
      { t: 'The time', f: function (w, h) { return (Math.abs(+(/hours:\s*(\d+)/.exec(h.file('finding.txt')) || [])[1] - 7) <= 1); } },
      { t: 'How urgent', f: function (w, h) { return (/urgent:\s*today/i.test(h.file('finding.txt'))); } }
    ],
      query: 'node_filesystem_avail_bytes{instance="db-1"}',
      solution: { run: `promtool query instant http://localhost:9090 'predict_linear(node_filesystem_avail_bytes{instance="db-1"}[1h], 6 * 3600)'
promtool query instant http://localhost:9090 'predict_linear(node_filesystem_avail_bytes{instance="db-1"}[1h], 8 * 3600)'
printf 'hours: 7\\nurgent: today\\n' > finding.txt` }
    },
    {
      id: 'observe-break-fix-4',
      title: 'Incident 5: "Everything is green, and nobody can order"',
      instructions: `<p>"All services are up, no errors, everything is fast. But for half an hour, no order has arrived!"</p>
<p>Metrics of technology say nothing here. Look at <code>rate(orders_total[5m])</code>, then at the traces and the logs of <code>web</code>. In <code>finding.txt</code>: <code>since:</code> (minutes), <code>why:</code>.</p>`,
      kind: 'ops',
      files: {
      'finding.txt': `since:
why:
`
    },
      open: ["finding.txt"],
      boards: ["metrics","logs"],
      world: function () { return {cwd: 'cafe', logs: CAFE.logs(300, function (i, t) { if (t > -2000 && i % 5 === 0) return { labels: { app: 'web' }, line: { level: 'warn', msg: 'browser error reported', error: 'Uncaught TypeError: button is null at checkout.js:12', release: 'web-2.4.0' } }; if (t > -2030 && t < -1990) return { labels: { app: 'web' }, line: { level: 'info', msg: 'release', version: 'web-2.4.0' } }; return { labels: { app: 'web' }, line: { level: 'info', msg: 'page delivered', path: '/menu' } }; }), ...CAFE.watch({ sold: function (t) { return t > -2000 ? 0 : 0.8; }, rps: function (t, r) { return r === '/orders' && t > -2000 ? 0.5 : 40; } })}; },
      goals: [
      { t: 'Since when', f: function (w, h) { return (Math.abs(+(/since:\s*(\d+)/.exec(h.file('finding.txt')) || [])[1] - 33) <= 8); } },
      { t: 'Why', f: function (w, h) { return (/why:.*(checkout|button|browser|2\.4\.0|release|javascript)/i.test(h.file('finding.txt'))); } }
    ],
      query: 'sum(rate(orders_total[5m]))',
      solution: { run: `promtool query instant http://localhost:9090 'sum(rate(orders_total[5m]))'
logcli query '{app="web"} | json | level="warn"' --limit 3
printf 'since: 33\\nwhy: release web-2.4.0, the order button is broken in the browser (checkout.js)\\n' > finding.txt` }
    }
  ],
  quiz: [
    { q: 'Errors occur "only sometimes, and the second attempt works". What do you suspect first?', options: ['The database is full', 'One of several instances is broken', 'The guests are typing wrongly', 'The certificate of the website'], answer: 1, explain: 'So divide by <code>instance</code>.' },
    { q: 'Two routes of the same service, only one is slow. What does that tell you?', options: ['The server is too small', 'Something that only this route needs is to blame, such as the database or another service', 'The network is slow', 'Nothing'], answer: 1, explain: 'Differences are the best clues.' },
    { q: 'Which metric notices a broken order button first?', options: ['CPU', 'Error rate of the API', 'Memory', 'Orders per minute'], answer: 3, explain: 'The API does not even get a request from a broken button, so it makes no errors.' }
  ],
  project:
  {
    id: 'observe-break-fix-p',
    title: 'A runbook',
    instructions: `<p>Choose one of the five incidents and write a runbook for it, so that a colleague who has just been woken up can manage it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How do you recognise it?', placeholder: 'Alarm, first look', rows: 4 }, { label: 'What do you check, in which order?', placeholder: 'Finished queries to copy', rows: 4 }, { label: 'What may one do at once?', placeholder: 'The quick relief', rows: 4 }, { label: 'What must be done afterwards?', placeholder: 'The real solution', rows: 4 }],
    checklist: ['At least two finished queries', 'It is understandable without previous knowledge'],
    model: `<p><b>Database without free connections</b></p>
<p><b>Recognise it:</b> Alarm <code>OrdersFail</code> or <code>Slow</code>, only for <code>/orders</code>. The menu is fine.</p>
<p><b>Check:</b></p>
<ol><li><code>pg_stat_activity_count / pg_settings_max_connections</code>: above 0.9? Then you are right here.</li><li><code>{app="api"} |= "too many clients"</code>: does the line appear?</li><li>Who holds them? <code>kubectl exec db-0 -- psql -c "select application_name, count(*) from pg_stat_activity group by 1 order by 2 desc"</code></li></ol>
<p><b>At once:</b> If it is the report: <code>kubectl scale deployment report --replicas=0</code>. If it is the API: restart it one after the other, <code>kubectl rollout restart deployment api</code>. Never simply increase <code>max_connections</code>: each one costs memory.</p>
<p><b>Afterwards:</b> Limit the report to five connections. Put a pooler in front of the database. An alarm as a ticket at 80 %.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
