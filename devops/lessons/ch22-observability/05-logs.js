window.LESSONS.push({
  id: 'logs',
  title: 'Logs',
  summary: 'One line for each event, written so that machines can search it, and people still like to read it.',
  sections: [
    {
      heading: 'From prose to data',
      html: `
<p><code>Error: order of Mr Berg failed after 3 tries!!</code> is nice to read, and hard to search. How many orders failed? For which product? <b>Structured</b> logs are data, usually one JSON object per line:</p>
<p>Four habits:</p>
<ul><li><b><code>msg</code> stays always the same</b>; what changes stands in its own fields.</li><li><b>Levels</b> with a meaning: <code>error</code> = somebody should look; <code>warn</code> = unusual; <code>info</code> = normal events; <code>debug</code> = usually switched off.</li><li><b>A common number</b> for one request (<code>trace_id</code>), so that the lines of five services can be found together.</li><li><b>No secrets and no personal data</b>: no passwords, no card numbers, no complete e-mail addresses.</li></ul>
`,
      examples: [
        { caption: 'One event, one line', noRun: true, lang: 'json', code: `{"time":"2026-12-25T09:14:03Z","level":"error","msg":"order failed","order":"4711","reason":"payment refused","tries":3,"trace_id":"a81f"}` }
      ]
    },
    {
      heading: 'The way of a line',
      html: `
<p>A program writes to its <b>standard output</b>, not to files (lesson 8.8 and 12.1). On each node, a collector runs (Fluent Bit, Grafana Alloy or the OpenTelemetry Collector). It adds labels such as <code>app</code> and <code>namespace</code>, and sends everything to a central place:</p>
<div class="tbl"><table><tr><th></th><th>Loki</th><th>Elasticsearch, OpenSearch</th></tr><tr><td>What is indexed?</td><td>only the labels</td><td>every word</td></tr><tr><td>Costs</td><td>low</td><td>high</td></tr><tr><td>Good for</td><td>"show me the lines of this app from 9 to 10"</td><td>complicated full-text searches</td></tr></table></div>
`
    },
    {
      heading: 'LogQL',
      html: `
<p>Loki's language resembles PromQL: first labels, then filters:</p>
`,
      examples: [
        { caption: 'From coarse to fine', noRun: true, lang: 'text', code: `{app="api"}                                       all lines of the API
{app="api"} |= "order failed"                     contain this text
{app="api"} | json | level="error"                read as JSON, then by field
{app="api"} | json | ms > 1000                    slow ones
sum by (reason) (count_over_time({app="api"} | json | level="error" [1h]))` }
      ]
    },
    {
      heading: 'What logs cost',
      html: `
<p>Logs grow with each guest. A chatty service can cost more in logs than in servers. What helps: do not log <code>debug</code> in production, keep successful requests only in part (they are already in the metrics), short retention (14 to 30 days), and a separate, longer place only for what the law demands.</p>
`,
      tip: 'Whatever you want to <b>count</b>, make a metric of it. Logs are for the details of a single case.'
    }
  ],
  exercises: [
    {
      id: 'logs-1',
      title: 'Rewrite the logger',
      instructions: `<p><code>order.js</code> writes prose. Rewrite it, so that each event is one line of JSON:</p>
<ol><li>Fields: <code>time</code>, <code>level</code>, <code>msg</code>, and what belongs to the event (<code>order</code>, <code>product</code>, <code>reason</code>).</li><li><code>msg</code> is always the same for the same event: <code>order accepted</code> or <code>order failed</code>.</li><li>The guest's e-mail address and card number do not appear. The order number is enough.</li><li>Test it: <code>node order.js</code>, and <code>node order.js | jq -r '.msg'</code></li></ol>`,
      kind: 'ops',
      files: {
      'order.js': `const orders = [
  { id: 4711, product: 'bun', email: 'ann@example.com', card: '4000 1234 5678 9010', ok: true },
  { id: 4712, product: 'tart', email: 'ben@example.com', card: '4000 9999 8888 7777', ok: false, reason: 'price missing' },
];

for (const o of orders) {
  if (o.ok) {
    console.log('Yippee, ' + o.email + ' has ordered a ' + o.product + '!');
  } else {
    console.log('!!! ERROR !!! order ' + o.id + ' of ' + o.email + ' (' + o.card + ') failed: ' + o.reason);
  }
}
`
    },
      open: ["order.js"],
      boards: [],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'Each line is JSON with the three fields', f: function (w, h) { return ((L => L.length === 2 && L.every(l => (o => o.time && o.level && o.msg)(JSON.parse(l))))(h.sh('node order.js').out.trim().split('\n'))); } },
      { t: 'The same event, the same words', f: function (w, h) { return ((L => L[0].msg === 'order accepted' && L[1].msg === 'order failed' && L[1].level === 'error' && String(L[1].order) === '4712' && L[1].reason === 'price missing')(h.sh('node order.js').out.trim().split('\n').map(l => JSON.parse(l)))); } },
      { t: 'No address, no card number', f: function (w, h) { return (h.ran(/node order\.js/) && !/@example|4000/.test(h.sh('node order.js').out) && h.sh('node order.js').out.indexOf('{') === 0); } }
    ],
      solution: { files: {
      'order.js': `const orders = [
  { id: 4711, product: 'bun', email: 'ann@example.com', card: '4000 1234 5678 9010', ok: true },
  { id: 4712, product: 'tart', email: 'ben@example.com', card: '4000 9999 8888 7777', ok: false, reason: 'price missing' },
];

function log(level, msg, fields) {
  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, ...fields }));
}

for (const o of orders) {
  if (o.ok) {
    log('info', 'order accepted', { order: o.id, product: o.product });
  } else {
    log('error', 'order failed', { order: o.id, product: o.product, reason: o.reason });
  }
}
`
    }, run: `node order.js
node order.js | jq -r '.msg'` }
    }
  ],
  quiz: [
    { q: 'Why should <code>msg</code> be the same for each event of one kind?', options: ['It saves ink', 'So you can search for it and count it', 'JSON requires it', 'It is shorter'], answer: 1, explain: 'What changes belongs in its own fields.' },
    { q: 'What does Loki index?', options: ['Every word', 'Only the labels', 'Nothing at all', 'Only errors'], answer: 1, explain: 'That makes it cheap. So here too: only a few labels with few values.' },
    { q: 'You want to know how many orders fail per minute, for years. What do you use?', options: ['A search in the logs', 'A counter as a metric', 'A trace', 'A screenshot'], answer: 1, explain: 'Counting is what metrics are for. The logs may be deleted after 30 days.' }
  ],
  project:
  {
    id: 'logs-p',
    title: 'Rules for our logs',
    instructions: `<p>Write the logging rules for your team, on half a page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which fields does every line have? |', placeholder: '', rows: 4 }, { label: 'What does each level mean?', placeholder: 'With an example each', rows: 4 }, { label: 'What must never be in it? |', placeholder: '', rows: 4 }, { label: 'How long do we keep them, and who pays? |', placeholder: '', rows: 4 }],
    checklist: ['There is an example of a good line', 'Personal data is mentioned'],
    model: `<p><b>Every line:</b> <code>time</code> (UTC), <code>level</code>, <code>msg</code> (fixed words), <code>service</code>, <code>trace_id</code>. One line of JSON to standard output.</p>
<p><b>Levels:</b> <code>error</code>: somebody should look today ("order failed"). <code>warn</code>: unusual, but it goes on ("second attempt at the mail server"). <code>info</code>: normal events that matter ("order accepted"). <code>debug</code>: only switched on for a search, for an hour.</p>
<p><b>Never:</b> passwords, tokens, card numbers, addresses with a password in them, complete e-mail addresses. The order number is enough to find a guest.</p>
<p><b>Retention:</b> 14 days for everything, 90 days for <code>error</code>. The team sees its costs each month; whoever writes more than 5 GB per day has to explain it.</p>
<p><b>Example:</b> <code>{"time":"…","level":"error","msg":"order failed","order":"4711","reason":"payment refused","trace_id":"a81f"}</code></p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
