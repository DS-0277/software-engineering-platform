window.LESSONS.push({
  id: 'traces-otel',
  title: 'Traces and OpenTelemetry',
  summary: 'One request, five services, one tracking number. And a standard that all tools understand.',
  sections: [
    {
      heading: 'Where does the time go?',
      html: `
<p>Ordering takes 2.1 seconds. The website says: "I am waiting for the API." The API says: "I am waiting for the warehouse." A <b>trace</b> shows the whole way of one request:</p>
<ul><li>Each step is a <b>span</b>: a name, a start, a duration, a few details.</li><li>Spans lie inside each other: "order" contains "ask for the price", which contains "SQL query".</li><li>All of them carry the same <b>trace ID</b>. It is passed on from service to service, in the header <code>traceparent</code>.</li></ul>
`
    },
    {
      heading: 'OpenTelemetry',
      html: `
<p>In the past, each tool had its own libraries. Whoever changed the tool had to change all their programs. <b>OpenTelemetry</b> (OTel) is the common standard for metrics, logs and traces: libraries for all languages, one format (OTLP), and the <b>Collector</b>, a program in between:</p>
<p>The programs know only the Collector. If you change the tool behind it (Tempo, Jaeger or a provider), you change this one file. Many libraries can be observed <b>without a single line of code</b>: for Node.js, it is enough to load a package at the start.</p>
`,
      examples: [
        { caption: 'Collector: in, through, out', noRun: true, lang: 'yaml', code: `receivers:
  otlp:
    protocols: {http: {}, grpc: {}}
processors:
  batch: {}
exporters:
  otlp/tempo:
    endpoint: tempo:4317
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp/tempo]` }
      ]
    },
    {
      heading: 'Not everything has to be kept',
      html: `
<p>A trace for each of a million requests is expensive, and 99 % of them say "everything is fine".</p>
<ul><li><b>Head sampling</b>: decide at the start, by chance, such as 5 %. Simple, but the one bad request is probably missing.</li><li><b>Tail sampling</b>: the Collector waits until the trace is complete, and <b>then</b> decides: all with errors, all slow ones, and 5 % of the rest.</li></ul>
`,
      tip: 'Write the <code>trace_id</code> into each log line. Then it is one click from the slow span to the matching error message.'
    }
  ],
  exercises: [
    {
      id: 'traces-otel-1',
      title: 'Read the traces',
      instructions: `<p>On the right, there are eight traces of orders. Click on them.</p>
<ol><li>The normal ones take about 200 ms. Which <b>service</b> is to blame for the slow ones?</li><li>One trace shows an error. Which <b>span</b> (name) fails?</li><li>One trace is slow for another reason: the same small query 25 times in a row. What is its ID?</li></ol>
<p>Write into <code>answer.txt</code>: <code>slow service:</code>, <code>failed span:</code>, <code>many queries:</code></p>`,
      kind: 'ops',
      files: {
      'answer.txt': `slow service:
failed span:
many queries:
`
    },
      open: ["answer.txt"],
      boards: ["traces"],
      world: function () { return {cwd: 'cafe', traces: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { var id = ['a81f', 'b207', 'c5d0', 'd911', 'e3aa', 'f04c', '1b7e', '2cc9'][n], S = [['1', null, 'web', 'POST /orders', 0, 210], ['2', '1', 'api', 'order', 8, 195], ['3', '2', 'api', 'SELECT price', 14, 9], ['4', '2', 'stock', 'reserve', 30, 40], ['5', '2', 'payment', 'charge card', 78, 110]]; if (n === 1 || n === 4) { S[3][5] = 1840; S[4][4] = 1880; S[1][5] = 1990; S[0][5] = 2005; S.splice(4, 0, ['6', '4', 'stock', 'wait for a lock', 32, 1790]); } if (n === 6) { S[4][6] = true; S[4][7] = { 'http.status_code': 402, reason: 'card expired' }; } if (n === 3) { S = [['1', null, 'web', 'POST /orders', 0, 690], ['2', '1', 'api', 'order', 8, 675]]; for (var i = 0; i < 25; i++) S.push(['q' + i, '2', 'api', 'SELECT price', 14 + i * 21, 19]); S.push(['5', '2', 'payment', 'charge card', 560, 110]); } return CAFE.trace(id, S); })}; },
      goals: [
      { t: 'The slow service', f: function (w, h) { return (/slow service:\s*stock/i.test(h.file('answer.txt'))); } },
      { t: 'The span with the error', f: function (w, h) { return (/failed span:\s*charge card/i.test(h.file('answer.txt'))); } },
      { t: 'The one with 25 queries', f: function (w, h) { return (/many queries:\s*d911/i.test(h.file('answer.txt'))); } }
    ],
      solution: { run: `printf 'slow service: stock\\nfailed span: charge card\\nmany queries: d911\\n' > answer.txt` }
    },
    {
      id: 'traces-otel-2',
      title: 'The way of a trace ID',
      instructions: `<p>Put the steps of an order in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The website receives the request and invents a trace ID', 'It sends the ID in the header traceparent to the API', 'The API opens its own span with the same trace ID', 'The API passes the header on to the payment service', 'All services send their finished spans to the Collector', 'The Collector puts them together and decides whether to keep them']
    }
  ],
  quiz: [
    { q: 'What do all spans of one request have in common?', options: ['The same duration', 'The same service', 'The same trace ID', 'The same name'], answer: 2, explain: 'Without passing on the header, the trace falls apart into pieces.' },
    { q: 'Why is the Collector useful?', options: ['It makes the programs faster', 'The programs know only it, and the tools behind it can be exchanged', 'It is required by Kubernetes', 'It stores all data'], answer: 1, explain: 'It can also tidy up, thin out and remove secrets on the way.' },
    { q: 'You want to keep all traces with errors, but only 5 % of the good ones. What do you need?', options: ['Head sampling with 5 %', 'Tail sampling in the Collector', 'More memory', 'No sampling'], answer: 1, explain: 'At the start, nobody can know whether an error will come.' }
  ],
  project:
  {
    id: 'traces-otel-p',
    title: 'A Collector for the café',
    instructions: `<p>Complete <code>collector.yaml</code>, so that it does this:</p>
<ol><li>Receives traces, metrics and logs by <code>otlp</code>.</li><li><b>Traces</b>: <code>tail_sampling</code> with three policies: all with an error, all slower than 1000 ms, and 10 % of the rest. Then <code>batch</code>, then to <code>otlp/tempo</code>.</li><li><b>Metrics</b>: <code>batch</code>, then to <code>prometheusremotewrite</code>.</li><li><b>Logs</b>: an <code>attributes</code> processor deletes the key <code>email</code>. Then <code>batch</code>, then to <code>otlphttp/loki</code>.</li></ol>
<p>Check it: <code>otelcol validate --config=collector.yaml</code></p>`,
    kind: 'ops',
    files: {
    'collector.yaml': `receivers:
  otlp:
    protocols:
      grpc: {}
      http: {}

processors:
  batch: {}
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: errors
        type: status_code
        status_code: {status_codes: [ERROR]}
      # slow:  type latency, latency: {threshold_ms: ...}
      # rest:  type probabilistic, probabilistic: {sampling_percentage: ...}
  # attributes/private:
  #   actions:
  #     - {key: ..., action: delete}

exporters:
  otlp/tempo:
    endpoint: tempo:4317
  prometheusremotewrite:
    endpoint: http://prometheus:9090/api/v1/write
  otlphttp/loki:
    endpoint: http://loki:3100/otlp

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp/tempo]
`
  },
    open: ["collector.yaml"],
    boards: [],
    world: function () { return {cwd: 'cafe', traces: (function () { var L = []; for (var i = 0; i < 200; i++) L.push(CAFE.trace('t' + i, [['1', null, 'web', 'POST /orders', 0, i % 40 === 7 ? 2300 : 180 + i % 50, i % 50 === 3]])); return L; })()}; },
    goals: [
    { t: 'The configuration is valid', f: function (w, h) { return (h.ran(/otelcol validate/) && h.sh('otelcol validate --config=collector.yaml').code === 0); } },
    { t: 'All errors and all slow traces are kept', f: function (w, h) { return ((K => w.traces.filter(t => t.spans[0].err || t.spans[0].ms > 1000).every(t => K.some(k => k.id === t.id)) && K.length > 9)(OPS.sampled(w, h.file('collector.yaml')))); } },
    { t: 'Of the rest, only about a tenth', f: function (w, h) { return ((K => K.length > 14 && K.length < 45)(OPS.sampled(w, h.file('collector.yaml')))); } },
    { t: 'Metrics and logs have their own ways, and logs lose the address', f: function (w, h) { return ((Y => Y.service.pipelines.metrics.exporters.includes('prometheusremotewrite') && Y.service.pipelines.logs.exporters.includes('otlphttp/loki') && Y.service.pipelines.logs.processors.some(p => /^attributes/.test(p) && Y.processors[p].actions.some(a => a.key === 'email' && a.action === 'delete')))(h.yml('collector.yaml')[0])); } }
  ],
    solution: { files: {
    'collector.yaml': `receivers:
  otlp:
    protocols:
      grpc: {}
      http: {}

processors:
  batch: {}
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: errors
        type: status_code
        status_code: {status_codes: [ERROR]}
      - name: slow
        type: latency
        latency: {threshold_ms: 1000}
      - name: a-few-others
        type: probabilistic
        probabilistic: {sampling_percentage: 10}
  attributes/private:
    actions:
      - {key: email, action: delete}

exporters:
  otlp/tempo:
    endpoint: tempo:4317
  prometheusremotewrite:
    endpoint: http://prometheus:9090/api/v1/write
  otlphttp/loki:
    endpoint: http://loki:3100/otlp

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp/tempo]
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [prometheusremotewrite]
    logs:
      receivers: [otlp]
      processors: [attributes/private, batch]
      exporters: [otlphttp/loki]
`
  }, run: `otelcol validate --config=collector.yaml` }
  }
});
