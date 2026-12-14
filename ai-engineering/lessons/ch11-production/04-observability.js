(function () {
  window.LESSONS.push({
    id: 'observability',
    title: 'Tracing and Observability',
    summary: 'Seeing what an AI system actually did: traces and spans for every model call, retrieval and tool step, what to record (and what not to), the metrics and alerts that matter, online quality signals, and debugging a bad answer from its trace.',
    sections: [
      {
        heading: 'Why ordinary logs are not enough',
        html: `
          <p>When a customer says "the bot told me something wrong", you need to see exactly what happened in that conversation: which prompt version ran, which documents were retrieved, what the model was sent, which tools it called with which arguments, what came back, which guards fired, how long each step took and what it cost.</p>
          <p>A line like <code>200 OK 3412ms</code> answers none of that. AI systems need <b>traces</b>: a structured record of every step in a request, linked together.</p>`
      },
      {
        heading: 'Traces and spans',
        html: `
          <p>A <b>trace</b> is one request end to end. It is made of <b>spans</b>, one per step, each with a start, an end, a parent, and attributes:</p>
          <pre>trace 7f3a "where is my sofa?"          4.1 s  £0.0061
 ├─ guard.input                    12 ms  pass
 ├─ retrieval                     310 ms
 │   ├─ embed query                40 ms
 │   └─ vector search top_k=20    210 ms  index=policies-v7
 ├─ llm.chat large prompt=v12     1.9 s  in=3,210 out=48 → get_order
 ├─ tool get_order OL-1043        180 ms  in_transit
 ├─ llm.chat large prompt=v12     1.6 s  in=3,402 out=96
 └─ guard.output                    9 ms  pass</pre>
          <p><b>OpenTelemetry</b> is the common open standard for traces, and it has semantic conventions for generative AI (attribute names such as <code>gen_ai.request.model</code> and <code>gen_ai.usage.input_tokens</code>). Those conventions are still marked as in development, so expect names to change; many LLM observability tools accept them. Use one <b>trace id</b> across agents and subagents (Lesson 8.5) so a whole task can be followed.</p>`
      },
      {
        heading: 'What to record, and what not to',
        html: `
          <ul>
            <li><b>Always</b>: model and version, prompt version, parameters, token counts, cost, latency per span (including time to first token), retrieved document ids and scores, tool names, arguments and result status, guard decisions, errors and retries, user feedback.</li>
            <li><b>Carefully</b>: full prompt and response text. They are the most useful debugging data and the most sensitive. Mask personal data before storing (Lesson 10.3), restrict access, and keep them for a short, fixed period.</li>
            <li><b>Sample</b> full text if volume is huge, but always keep traces with errors, guard trips, negative feedback or unusual cost.</li>
          </ul>`
      },
      {
        heading: 'Metrics and alerts',
        html: `
          <p>From traces you build dashboards. Watch four groups:</p>
          <table class="tbl">
            <tr><th>Group</th><th>Examples</th></tr>
            <tr><td><b>Health</b></td><td>Request rate, error and timeout rate per provider, fallback rate</td></tr>
            <tr><td><b>Speed</b></td><td>TTFT and total latency p50/p95 per feature and per step</td></tr>
            <tr><td><b>Cost</b></td><td>Tokens and spend per feature, tenant and outcome; cache hit rate</td></tr>
            <tr><td><b>Quality</b></td><td>Thumbs down rate, handoff to a person, guard trips, judge scores on sampled traffic, abstention rate, tool error rate</td></tr>
          </table>
          <p>Alert on <b>changes</b>, not only thresholds: guard trips tripling in an hour (Lesson 10.6), the abstention rate falling to zero after a prompt change, average output length doubling. Quality problems rarely show up as errors.</p>`,
        examples: [
          {
            code: `// Alert when a metric jumps compared with the same hour last week.
function jump(now, baseline, { ratio = 2, minCount = 20 } = {}) {
  if (now < minCount) return null;
  return now >= baseline * ratio ? 'ALERT: ' + now + ' vs usual ' + baseline : null;
}
console.log(jump(240, 2), '(promise guard trips)');
console.log(jump(31, 25), '(thumbs down)');
console.log(jump(8, 1), '(too few to judge)');`
          }
        ]
      },
      {
        heading: 'Debugging from a trace',
        html: `
          <p>With good traces, most AI bugs become quick to place. The widget below lets you open traces and find the faulty step:</p>
          <ul>
            <li>Wrong answer, right documents retrieved → a <b>prompt or model</b> problem.</li>
            <li>Wrong answer, wrong documents → a <b>retrieval</b> problem (Lesson 6.6).</li>
            <li>Right reasoning, wrong tool arguments → a <b>tool contract</b> problem (Lesson 7.2).</li>
            <li>Slow → find the longest span; often a long prompt, a slow tool, or extra agent turns.</li>
            <li>Expensive → input tokens per call creeping up as the conversation history grows.</li>
          </ul>
          <p>Then close the loop: turn the trace into an eval case (Lesson 9.5) so it stays fixed.</p>`,
        tip: 'Add a "copy trace as eval case" button to your trace viewer. The cheaper it is to turn a bad trace into a test, the faster your eval set grows.'
      }
    ],
    mistakes: [
      'Plain request logs with no record of prompts, retrieval, tools or guards.',
      'Separate trace ids per agent, so a multi-agent task cannot be followed.',
      'Storing full prompts and responses unmasked and forever.',
      'Sampling away the traces with errors and bad feedback.',
      'Only alerting on errors, so quality drops go unnoticed.',
      'Fixing a bug found in a trace without adding it to the eval set.'
    ],
    recap: [
      'AI requests need traces: linked spans for guards, retrieval, model calls, tools and checks.',
      'Record model, prompt version, tokens, cost, latency, retrieved ids, tool calls and guard decisions; handle full text carefully.',
      'OpenTelemetry has generative AI conventions, still in development; use one trace id across agents.',
      'Dashboards cover health, speed, cost and quality; alert on changes, because quality problems are not errors.',
      'Debug by finding the faulty span, then turn the trace into an eval case.'
    ],
    exercises: [
      {
        id: 'obs-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part broke?',
        instructions: '<p>Each finding comes from a trace. Where is the problem?</p>',
        buckets: ['Retrieval', 'Prompt or model', 'Tool contract', 'Cost or speed'],
        items: [
          { text: 'The returns policy was retrieved, but the answer contradicts it', bucket: 'Prompt or model', why: 'The right facts were there.' },
          { text: 'Only delivery documents were retrieved for a returns question', bucket: 'Retrieval', why: 'The facts never arrived.' },
          { text: 'get_order was called with "1043" instead of "OL-1043"', bucket: 'Tool contract', why: 'The format needs describing or checking.' },
          { text: 'Input tokens grow by 800 every turn', bucket: 'Cost or speed', why: 'History is never trimmed.' },
          { text: 'The rerank span takes 2.4 s of a 3 s request', bucket: 'Cost or speed', why: 'One slow step.' },
          { text: 'Top retrieved chunk is from a policy version replaced last month', bucket: 'Retrieval', why: 'A stale index.' }
        ],
        hint: 'Did the facts arrive, were they used, were tools called right, or is it time and money?'
      },
      {
        id: 'obs-store',
        kind: 'estimate',
        title: 'Sampling traces',
        instructions: '<p>You get 1,000,000 requests a day. You keep full text for a 5% random sample, plus every request with an error, guard trip or thumbs down, which is 3% of traffic (assume no overlap with the sample). How many full-text traces do you keep per day?</p>',
        answer: 80000,
        range: [79000, 81000],
        unit: 'traces',
        steps: ['Sample: 5% = 50,000', 'Flagged: 3% = 30,000', 'Total: 80,000'],
        hint: 'Add the two groups.'
      },
      {
        id: 'obs-tree',
        title: 'Summarise a trace',
        instructions: `<p>A trace is a flat list of spans <code>{ id, parent, name, ms, tokensIn = 0, tokensOut = 0, cost = 0 }</code>; the root has <code>parent: null</code>. Write <code>summarise(spans)</code> returning:</p>
          <ul>
            <li><code>total</code>: the root\'s <code>ms</code>;</li>
            <li><code>slowest</code>: the name of the slowest span that has <b>no children</b> (a leaf), so that parent spans do not hide the real culprit;</li>
            <li><code>tokens</code>: <code>{ in, out }</code> summed over all spans;</li>
            <li><code>cost</code>: summed over all spans, rounded to 4 decimals;</li>
            <li><code>depth</code>: the number of levels (a root alone is 1).</li>
          </ul>`,
        starter: `function summarise(spans) {
}

console.log(summarise([{ id: 1, parent: null, name: 'request', ms: 900 }, { id: 2, parent: 1, name: 'llm', ms: 800, tokensIn: 100, tokensOut: 20, cost: 0.001 }]));`,
        solution: `function summarise(spans) {
  const kids = new Map();
  for (const s of spans) if (s.parent != null) kids.set(s.parent, (kids.get(s.parent) || 0) + 1);
  const byId = new Map(spans.map((s) => [s.id, s]));
  const root = spans.find((s) => s.parent == null);
  let slowest = null, tin = 0, tout = 0, cost = 0, depth = 0;
  for (const s of spans) {
    tin += s.tokensIn || 0; tout += s.tokensOut || 0; cost += s.cost || 0;
    if (!kids.get(s.id) && (!slowest || s.ms > slowest.ms)) slowest = s;
    let d = 1, p = s.parent;
    while (p != null) { d++; p = byId.get(p).parent; }
    depth = Math.max(depth, d);
  }
  return { total: root.ms, slowest: slowest.name, tokens: { in: tin, out: tout }, cost: Math.round(cost * 1e4) / 1e4, depth };
}

console.log(summarise([{ id: 1, parent: null, name: 'request', ms: 900 }, { id: 2, parent: 1, name: 'llm', ms: 800, tokensIn: 100, tokensOut: 20, cost: 0.001 }]));`,
        tests: `
          const spans = [
            { id: 1, parent: null, name: 'request', ms: 4100 },
            { id: 2, parent: 1, name: 'retrieval', ms: 310 },
            { id: 3, parent: 2, name: 'embed', ms: 40, tokensIn: 8, cost: 0.00001 },
            { id: 4, parent: 2, name: 'search', ms: 210 },
            { id: 5, parent: 1, name: 'llm 1', ms: 1900, tokensIn: 3210, tokensOut: 48, cost: 0.0104 },
            { id: 6, parent: 1, name: 'get_order', ms: 180 },
            { id: 7, parent: 1, name: 'llm 2', ms: 1600, tokensIn: 3402, tokensOut: 96, cost: 0.0117 }
          ];
          test('summary', () => assertEqual(summarise(spans), { total: 4100, slowest: 'llm 1', tokens: { in: 6620, out: 144 }, cost: 0.0221, depth: 3 }));
          test('parents do not count as slowest', () => assertEqual(summarise([{ id: 'a', parent: null, name: 'root', ms: 50 }, { id: 'b', parent: 'a', name: 'wrap', ms: 45 }, { id: 'c', parent: 'b', name: 'inner', ms: 44 }]).slowest, 'inner'));
          test('root alone', () => assertEqual(summarise([{ id: 1, parent: null, name: 'r', ms: 5 }]), { total: 5, slowest: 'r', tokens: { in: 0, out: 0 }, cost: 0, depth: 1 }));
        `,
        hint: 'Count children per parent first; a leaf has none.'
      }
    ],
    quiz: [
      { q: 'What is a span?', options: ['A whole request', 'One step in a request, with timing, parent and attributes', 'A log file', 'A model'], answer: 1, explain: 'A trace is made of spans.' },
      { q: 'Why one trace id across a lead agent and its subagents?', options: ['Shorter logs', 'So the whole task can be followed end to end', 'Providers require it', 'It is cheaper'], answer: 1, explain: 'Otherwise the task is scattered.' },
      { q: 'How should full prompt and response text be stored?', options: ['Raw, forever', 'Masked, with restricted access and a short retention period', 'Never recorded', 'Emailed daily'], answer: 1, explain: 'Most useful and most sensitive.' },
      { q: 'Which traces should sampling always keep?', options: ['Only fast ones', 'Errors, guard trips, negative feedback and unusual cost', 'Only morning ones', 'None'], answer: 1, explain: 'Those are the ones you debug.' },
      { q: 'After a prompt change the abstention rate drops to zero and errors stay flat. Why alert?', options: ['No reason', 'The model may now be guessing instead of saying "I don\'t know"', 'Abstention is always bad', 'It saves money'], answer: 1, explain: 'Quality changes are not errors.' },
      { q: 'The right documents were retrieved but the answer is wrong. Where is the fault?', options: ['Retrieval', 'The prompt or model', 'The network', 'The cache key'], answer: 1, explain: 'The facts arrived and were not used well.' }
    ],
    project: {
      id: 'obs-project',
      title: 'A tiny tracer',
      instructions: `<p>Write <code>makeTracer(now = () =&gt; Date.now())</code> returning <code>{ span(name, fn, attrs = {}), spans() }</code>.</p>
        <ul>
          <li><code>span(name, fn, attrs)</code> runs <code>fn(setAttr)</code> (sync or async) inside a new span and returns (a promise of) its result. <code>setAttr(key, value)</code> adds an attribute to this span.</li>
          <li>Spans started inside <code>fn</code> get this span as their <code>parent</code>; top-level spans have <code>parent: null</code>. Ids are 1, 2, 3… in start order.</li>
          <li>Each finished span is recorded as <code>{ id, parent, name, ms, attrs, error }</code>, where <code>ms</code> = end − start and <code>error</code> is the error message or <code>null</code>. If <code>fn</code> throws or rejects, record the span and rethrow.</li>
          <li><code>spans()</code> returns the recorded spans sorted by id.</li>
        </ul>
        <p>Pass the parent explicitly through a closure rather than a global "current span", so parallel async spans get the right parent: <code>fn</code> receives <code>setAttr</code>, and has a <code>span</code> method on it for children: <code>setAttr.span(name, fn, attrs)</code>.</p>`,
      starter: `function makeTracer(now = () => Date.now()) {
}
`,
      solution: `function makeTracer(now = () => Date.now()) {
  const done = [];
  let next = 1;
  function run(parent, name, fn, attrs) {
    const id = next++, start = now(), a = { ...attrs };
    const setAttr = (k, v) => { a[k] = v; };
    setAttr.span = (n, f, at = {}) => run(id, n, f, at);
    const finish = (error) => done.push({ id, parent, name, ms: now() - start, attrs: a, error });
    let out;
    try { out = fn(setAttr); } catch (e) { finish(e.message); throw e; }
    if (out && typeof out.then === 'function') {
      return out.then((v) => { finish(null); return v; }, (e) => { finish(e.message); throw e; });
    }
    finish(null);
    return out;
  }
  return {
    span: (name, fn, attrs = {}) => run(null, name, fn, attrs),
    spans: () => [...done].sort((x, y) => x.id - y.id)
  };
}
`,
      tests: `
        test('nested sync spans', () => {
          let t = 0; const tr = makeTracer(() => t);
          const r = tr.span('request', (s) => { t += 1; const v = s.span('llm', (c) => { c('tokens', 40); t += 5; return 'hi'; }, { model: 'small' }); t += 2; return v + '!'; });
          assertEqual([r, tr.spans()], ['hi!', [{ id: 1, parent: null, name: 'request', ms: 8, attrs: {}, error: null }, { id: 2, parent: 1, name: 'llm', ms: 5, attrs: { model: 'small', tokens: 40 }, error: null }]]);
        });
        test('parallel async children keep the right parent', async () => {
          const tr = makeTracer();
          await tr.span('root', (s) => Promise.all([s.span('a', () => new Promise((r) => setTimeout(r, 20))), s.span('b', (b) => b.span('b1', async () => 1))]));
          assertEqual(tr.spans().map((x) => x.name + '<' + x.parent), ['root<null', 'a<1', 'b<1', 'b1<3']);
        });
        test('errors are recorded and rethrown', async () => {
          const tr = makeTracer();
          await assertRejects(() => tr.span('tool', async () => { throw new Error('timeout'); }));
          assertEqual(tr.spans()[0].error, 'timeout');
        });
      `,
      hint: 'A recursive run(parent, …) that gives fn a setAttr function with a span method bound to the new id.'
    }
  });
})();
