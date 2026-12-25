window.LESSONS.push({
  id: 'why-observe',
  title: 'Watching a system you can\'t see',
  summary: 'A website is not a machine that smokes when it is broken. So it needs signals.',
  sections: [
    {
      heading: '"It is slow"',
      html: `
<p>A guest writes: "Ordering takes forever." You open the website. For you, it is fast. Is the guest right? Since when? For everybody, or only for some? Without data, you can only guess and restart things.</p>
<p><b>Monitoring</b> answers questions you asked beforehand: "Is the error rate below 1 %?" <b>Observability</b> means that you can also ask <b>new</b> questions that nobody thought of in advance: "Is it slow only for orders with more than ten buns, since the last release?" You need both.</p>
`
    },
    {
      heading: 'Three signals',
      html: `
<div class="tbl"><table><tr><th>Signal</th><th>What it is</th><th>Answers</th><th>Costs</th></tr><tr><td><b>Metrics</b></td><td>numbers over time</td><td>How much? Since when? Is it getting worse?</td><td>little, whatever the number of guests</td></tr><tr><td><b>Logs</b></td><td>lines about single events</td><td>What exactly happened, with which values?</td><td>much, grows with each guest</td></tr><tr><td><b>Traces</b></td><td>the way of one request through all services</td><td>Where does the time go?</td><td>medium, you keep only a part</td></tr></table></div>
<p>A usual search goes from left to right: a <b>metric</b> raises the alarm, a <b>trace</b> shows the slow service, its <b>logs</b> show the reason.</p>
`
    },
    {
      heading: 'What to measure first',
      html: `
<p>For everything that answers requests, there are three numbers (<b>RED</b>): <b>R</b>ate (how many), <b>E</b>rrors (how many fail), <b>D</b>uration (how long). For machines and pools, there are three others (<b>USE</b>): <b>U</b>tilisation, <b>S</b>aturation (is there a queue?), <b>E</b>rrors.</p>
`,
      tip: 'Begin where the guests are: at the front door. "CPU at 80 %" is not a problem as long as everybody gets their buns.'
    }
  ],
  exercises: [
    {
      id: 'why-observe-1',
      title: 'Which signal?',
      instructions: `<p>Which signal do you look at first?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Metrics', 'Logs', 'Traces'],
      items: [
      { text: 'Has the error rate risen since noon?', bucket: 'Metrics', why: 'A number over time.' },
      { text: 'Will the disk be full by the weekend?', bucket: 'Metrics', why: 'A trend.' },
      { text: 'Why was order 4711 refused?', bucket: 'Logs', why: 'A single event with its details.' },
      { text: 'Which error message does the database give?', bucket: 'Logs', why: 'The exact words are in the log.' },
      { text: 'Ordering takes 3 seconds. In which of the five services?', bucket: 'Traces', why: 'A trace shows the share of each one.' },
      { text: 'Does the website ask the database once or 40 times per page?', bucket: 'Traces', why: '40 short bars one after the other cannot be overlooked.' }
    ]
    },
    {
      id: 'why-observe-2',
      title: '"It is slow", with data',
      instructions: `<p>You see three hours of the café. Type queries on the board, or in the console: <code>promtool query instant http://localhost:9090 'QUERY'</code>.</p>
<p>The guests' message arrived just now. Look at the graph of this query for the last three hours: <code>histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))</code> (95 of 100 requests are faster than this.)</p>
<p>Write into <code>answer.txt</code>:</p>
<ul><li><code>route:</code> which address is slow?</li><li><code>since:</code> for about how many minutes?</li><li><code>errors:</code> are there also more errors than usual? <code>yes</code> or <code>no</code> (<code>sum(rate(http_requests_total{code="500"}[5m]))</code>)</li></ul>`,
      kind: 'ops',
      files: {
      'answer.txt': `route:
since:
errors:
`
    },
      open: ["answer.txt"],
      boards: ["metrics"],
      world: function () { return {cwd: 'cafe', ...CAFE.watch({ lat: function (t, r) { return r === '/orders' ? (t > -2700 ? 1.6 : 0.18) : 0.06; } })}; },
      goals: [
      { t: 'The slow route', f: function (w, h) { return (/route:\s*\/?orders/i.test(h.file('answer.txt'))); } },
      { t: 'Since when, to within ten minutes', f: function (w, h) { return (Math.abs(+(/since:\s*(\d+)/.exec(h.file('answer.txt')) || [])[1] - 45) <= 10); } },
      { t: 'The errors', f: function (w, h) { return (/errors:\s*no/i.test(h.file('answer.txt'))); } }
    ],
      query: 'histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))',
      solution: { run: `promtool query instant http://localhost:9090 'histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))'
promtool query instant http://localhost:9090 'histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m] offset 50m)))'
promtool query instant http://localhost:9090 'sum(rate(http_requests_total{code="500"}[5m]))'
printf 'route: /orders\\nsince: 45\\nerrors: no\\n' > answer.txt` }
    }
  ],
  quiz: [
    { q: 'What is the difference between monitoring and observability?', options: ['Observability is only another word', 'Monitoring answers prepared questions, observability also new ones', 'Monitoring is only for servers', 'Observability needs no data'], answer: 1, explain: 'In an incident, the question is almost always a new one.' },
    { q: 'Which three numbers does RED stand for?', options: ['Restarts, errors, disk', 'Rate, errors, duration', 'Requests, events, data', 'RAM, energy, delay'], answer: 1, explain: 'With these three, you notice nearly everything that guests notice.' },
    { q: 'Why are metrics so much cheaper than logs?', options: ['They are compressed better', 'A counter stays one number, whether it counts ten guests or ten million', 'They are kept for only one day', 'They contain no labels'], answer: 1, explain: 'Until you give them too many labels. That comes in the next lesson.' }
  ],
  project:
  {
    id: 'why-observe-p',
    title: 'What do your guests notice?',
    instructions: `<p>Choose a service (the café, or one of your own) and decide what must be watched.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three things that guests notice at once', placeholder: 'Not "CPU", but "ordering fails"', rows: 4 }, { label: 'A metric for each of them', placeholder: 'Rate, errors or duration', rows: 4 }, { label: 'One question you could not answer today', placeholder: 'Which signal is missing for it?', rows: 4 }],
    checklist: ['No measurement of a machine among the first three', 'For each metric, it says where it is measured'],
    model: `<p><b>Guests notice:</b> 1. The menu does not open. 2. Ordering fails. 3. Ordering takes forever.</p>
<p><b>Metrics:</b> 1. Share of successful answers for <code>/menu</code>, measured at the load balancer. 2. Share of successful answers for <code>/orders</code>, also there, plus orders per minute. 3. Duration of <code>/orders</code>, 95th percentile.</p>
<p><b>Not answerable today:</b> "Which of our services takes the time when ordering is slow?" For this, we would need traces.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
