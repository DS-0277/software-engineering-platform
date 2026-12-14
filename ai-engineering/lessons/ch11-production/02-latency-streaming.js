(function () {
  window.LESSONS.push({
    id: 'latency-streaming',
    title: 'Latency and Streaming UX',
    summary: 'Where the time in an AI request goes, measuring it with time to first token and percentiles, the main ways to cut it (smaller models, shorter outputs, parallel calls, caching, speculative work), and designing interfaces that feel fast while the model is still working.',
    sections: [
      {
        heading: 'Where the time goes',
        html: `
          <p>A typical assistant reply passes through several stages, and the model is only part of it:</p>
          <table class="tbl">
            <tr><th>Stage</th><th>Typical time</th></tr>
            <tr><td>Network, auth, guards</td><td>20–100 ms</td></tr>
            <tr><td>Retrieval (embed, search, rerank)</td><td>100–500 ms</td></tr>
            <tr><td>Model: reading the prompt (<b>prefill</b>)</td><td>grows with prompt length</td></tr>
            <tr><td>Model: writing the answer (<b>decode</b>)</td><td>output tokens ÷ tokens per second</td></tr>
            <tr><td>Tool calls, each a round trip</td><td>a model turn plus the tool time</td></tr>
            <tr><td>Output checks</td><td>10 ms (rules) to 1 s (a judge model)</td></tr>
          </table>
          <p>Decode usually dominates: 400 output tokens at 80 tokens per second is 5 seconds. That is why <b>output length</b> is the biggest single latency lever, and why agents with many tool turns feel slow.</p>`
      },
      {
        heading: 'Measure the right numbers',
        html: `
          <ul>
            <li><b>Time to first token (TTFT)</b>: how long until something appears. This is what "feels slow" mostly tracks in a streaming interface.</li>
            <li><b>Tokens per second</b> during decode: how fast the text arrives once it starts.</li>
            <li><b>Total time</b>: matters for anything not streamed (JSON for code, tool turns, background jobs).</li>
          </ul>
          <p>Report <b>percentiles</b>, not averages. If p50 is 1.2 s and p95 is 9 s, one user in twenty waits 9 seconds, and those are often the most complex, valuable requests. Set targets per feature, for example "TTFT p95 under 1.5 s, total p95 under 8 s", and alert when they slip.</p>`,
        examples: [
          {
            code: `function percentile(xs, p) {
  const s = [...xs].sort((a, b) => a - b);
  const i = Math.ceil(p / 100 * s.length) - 1;
  return s[Math.max(0, i)];
}
const ms = [820, 900, 950, 1010, 1100, 1150, 1200, 1300, 1400, 1500, 1600, 1700, 1900, 2100, 2400, 2600, 3100, 4200, 7800, 9600];
const avg = ms.reduce((a, b) => a + b) / ms.length;
console.log('average', Math.round(avg), 'p50', percentile(ms, 50), 'p95', percentile(ms, 95), 'p99', percentile(ms, 99));`
          }
        ]
      },
      {
        heading: 'Making it faster',
        html: `
          <ol>
            <li><b>Shorter outputs</b>: ask for brevity, cap max tokens, use structured output instead of prose for machine steps.</li>
            <li><b>Smaller, faster models</b> for steps that do not need the big one: routing, classification, rewriting the query (Lesson 3.6).</li>
            <li><b>Parallel work</b>: run retrieval, guards and independent tool calls at the same time, not one after another.</li>
            <li><b>Fewer round trips</b>: a workflow with fixed steps beats an agent loop that rediscovers them (Lesson 8.3).</li>
            <li><b>Caching</b>: exact and semantic caches skip the model; prompt caching makes prefill of long stable prefixes faster and cheaper.</li>
            <li><b>Shorter prompts</b>: fewer retrieved chunks after reranking (Lesson 6.3) means less prefill.</li>
            <li><b>Start early</b>: begin retrieval while the user is still typing, or prefetch likely next answers, when it is cheap and safe to do so.</li>
          </ol>`
      },
      {
        heading: 'Interfaces that feel fast',
        html: `
          <p>Perceived speed is a design problem as much as an engineering one. The widget below compares the same 6-second reply shown three ways.</p>
          <ul>
            <li><b>Stream</b> text as it arrives (Lesson 3.3), with answer-first writing so the useful part comes early.</li>
            <li><b>Show progress</b> for multi-step work: "Searching orders… Checking the returns policy… Writing a reply". Real steps, not a fake progress bar.</li>
            <li><b>Show partial results</b>: the sources found, then the answer.</li>
            <li><b>Let people stop</b> a long generation, and keep what was written.</li>
            <li><b>Go async</b> for long jobs: "We\'ll email you the report in about 2 minutes" beats a spinner.</li>
            <li><b>Stay accessible</b>: announce per sentence and respect reduced motion (Lesson 10.5).</li>
          </ul>`
      },
      {
        heading: 'Streaming in production',
        html: `
          <p>Streaming changes the rest of the system:</p>
          <ul>
            <li><b>Output guards</b> must work on a stream: check each sentence as it completes, and be ready to stop and replace the reply if one fails. For high-risk outputs, buffer and check before showing anything.</li>
            <li><b>Proxies and load balancers</b> must not buffer server-sent events; set the right headers and timeouts.</li>
            <li><b>Errors mid-stream</b> need a visible message, not text that silently stops.</li>
            <li><b>Logging</b> records the full reply and the timings (TTFT, total) once the stream ends.</li>
          </ul>`,
        tip: 'Track TTFT and total time per stage in traces (Lesson 11.4). "The bot is slow" turns into "reranking p95 doubled after the index grew", which you can fix.'
      }
    ],
    mistakes: [
      'Reporting average latency, hiding the slow tail.',
      'Long, chatty outputs where a short answer would do.',
      'Running retrieval, guards and tools one after another when they could run in parallel.',
      'A big model for every small step.',
      'A spinner for a 2-minute job instead of async delivery.',
      'Streaming high-risk output before any check has run.'
    ],
    recap: [
      'Decode time, set by output length, usually dominates; tool round trips add up fast.',
      'Measure TTFT, tokens per second and total time, as percentiles with per-feature targets.',
      'Cut latency with shorter outputs, smaller models, parallel work, fewer round trips, caching and shorter prompts.',
      'Make it feel fast: stream answer-first, show real progress and partial results, allow stopping, go async for long jobs.',
      'Streaming needs sentence-level guards, unbuffered proxies, visible mid-stream errors and logging at the end.'
    ],
    exercises: [
      {
        id: 'lat-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Faster, or feels faster?',
        instructions: '<p>Does each change reduce real latency, or only perceived latency?</p>',
        buckets: ['Really faster', 'Feels faster'],
        items: [
          { text: 'Capping replies at 150 tokens', bucket: 'Really faster', why: 'Less decode time.' },
          { text: 'Streaming the reply as it is written', bucket: 'Feels faster', why: 'Same total time, earlier first words.' },
          { text: 'Running the guard check and retrieval in parallel', bucket: 'Really faster', why: 'Removes waiting.' },
          { text: 'Showing "Checking your order…" while a tool runs', bucket: 'Feels faster', why: 'The wait is explained.' },
          { text: 'Using a small model to classify the request', bucket: 'Really faster', why: 'A quicker step.' },
          { text: 'Showing the sources before the answer', bucket: 'Feels faster', why: 'Something useful appears early.' }
        ],
        hint: 'Does the total time change?'
      },
      {
        id: 'lat-total',
        kind: 'estimate',
        title: 'A reply\'s total time',
        instructions: '<p>Retrieval takes 300 ms, prefill 400 ms, and the model writes 360 tokens at 90 tokens per second. Then a 200 ms output check runs. What is the total time in seconds, if nothing runs in parallel?</p>',
        answer: 4.9,
        range: [4.8, 5],
        unit: 's',
        steps: ['Decode: 360 ÷ 90 = 4 s', '0.3 + 0.4 + 4 + 0.2 = 4.9 s'],
        hint: 'Decode is output tokens divided by speed.'
      },
      {
        id: 'lat-pct',
        title: 'Latency report',
        instructions: `<p>Write <code>latencyReport(samples)</code>. Each sample is <code>{ ttft, total }</code> in ms. Return <code>{ count, ttft: { p50, p95 }, total: { p50, p95 }, slowest }</code> using the nearest-rank percentile (sort ascending, take the value at position <code>ceil(p/100 × n)</code>, counting from 1). <code>slowest</code> is the index in the original list of the sample with the largest <code>total</code> (the first if tied). For an empty list return <code>null</code>.</p>`,
        starter: `function latencyReport(samples) {
}

console.log(latencyReport([{ ttft: 400, total: 2000 }, { ttft: 900, total: 6000 }, { ttft: 500, total: 2500 }]));`,
        solution: `function latencyReport(samples) {
  if (!samples.length) return null;
  const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.max(0, Math.ceil(p / 100 * s.length) - 1)]; };
  const t = samples.map((s) => s.ttft), tot = samples.map((s) => s.total);
  let slowest = 0;
  tot.forEach((v, i) => { if (v > tot[slowest]) slowest = i; });
  return { count: samples.length, ttft: { p50: pct(t, 50), p95: pct(t, 95) }, total: { p50: pct(tot, 50), p95: pct(tot, 95) }, slowest };
}

console.log(latencyReport([{ ttft: 400, total: 2000 }, { ttft: 900, total: 6000 }, { ttft: 500, total: 2500 }]));`,
        tests: `
          test('three samples', () => assertEqual(latencyReport([{ ttft: 400, total: 2000 }, { ttft: 900, total: 6000 }, { ttft: 500, total: 2500 }]), { count: 3, ttft: { p50: 500, p95: 900 }, total: { p50: 2500, p95: 6000 }, slowest: 1 }));
          test('twenty samples', () => { const s = Array.from({ length: 20 }, (_, i) => ({ ttft: (i + 1) * 10, total: (i + 1) * 100 })); assertEqual(latencyReport(s).total, { p50: 1000, p95: 1900 }); });
          test('empty', () => assertEqual(latencyReport([]), null));
          test('does not reorder input', () => { const s = [{ ttft: 3, total: 3 }, { ttft: 1, total: 1 }]; latencyReport(s); assertEqual(s[0].total, 3); });
        `,
        hint: 'Copy before sorting.'
      }
    ],
    quiz: [
      { q: 'What usually dominates the time of a long reply?', options: ['DNS', 'Decode: writing output tokens', 'Auth', 'Logging'], answer: 1, explain: 'Output length is the main lever.' },
      { q: 'Which metric best tracks how fast a streaming chat feels?', options: ['Total time', 'Time to first token', 'Model size', 'Prompt length'], answer: 1, explain: 'Something appears quickly.' },
      { q: 'Why report p95 rather than the average?', options: ['It is smaller', 'It shows the slow tail that many users still hit', 'Averages are illegal', 'Providers ask for it'], answer: 1, explain: 'Averages hide the tail.' },
      { q: 'Guards and retrieval run one after another. What helps?', options: ['A bigger model', 'Running them in parallel', 'Longer prompts', 'A slower network'], answer: 1, explain: 'Independent work should overlap.' },
      { q: 'A report takes 2 minutes to generate. Best UX?', options: ['A spinner', 'Run it async and notify when it is ready', 'Block the page', 'Make it shorter by force'], answer: 1, explain: 'Do not hold people at a spinner.' },
      { q: 'What must change in output guards when you stream?', options: ['Nothing', 'Check sentence by sentence, and be ready to stop and replace; buffer for high-risk output', 'Remove them', 'Run them only weekly'], answer: 1, explain: 'Text is shown before it is complete.' }
    ],
    project: {
      id: 'lat-project',
      title: 'Hedged requests',
      instructions: `<p>A <b>hedged request</b> fights the slow tail: if the first attempt has not answered within <code>hedgeAfterMs</code>, start a second attempt and use whichever finishes first.</p>
        <p>Write <code>async hedged(send, { hedgeAfterMs, maxAttempts = 2 })</code>. <code>send(attempt)</code> (attempt = 0, 1, …) returns a promise. Start attempt 0. Every <code>hedgeAfterMs</code> without a result, start another, up to <code>maxAttempts</code>. Resolve with <code>{ result, attempt, started }</code> from the first attempt that <b>resolves</b>, where <code>started</code> is how many attempts were started. An attempt that rejects is ignored unless all <code>maxAttempts</code> have been started and all have rejected; then reject with the last error. Start no more attempts once one has resolved.</p>`,
      starter: `async function hedged(send, { hedgeAfterMs, maxAttempts = 2 }) {
}
`,
      solution: `function hedged(send, { hedgeAfterMs, maxAttempts = 2 }) {
  return new Promise((resolve, reject) => {
    let started = 0, failed = 0, done = false, timer = null;
    function start() {
      if (done || started >= maxAttempts) return;
      const attempt = started++;
      Promise.resolve().then(() => send(attempt)).then((result) => {
        if (done) return;
        done = true; clearTimeout(timer);
        resolve({ result, attempt, started });
      }, (err) => {
        if (done) return;
        failed++;
        if (failed === maxAttempts) { done = true; clearTimeout(timer); reject(err); }
        else if (failed === started) { clearTimeout(timer); start(); schedule(); }
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (started < maxAttempts) timer = setTimeout(() => { start(); schedule(); }, hedgeAfterMs);
    }
    start(); schedule();
  });
}
`,
      tests: `
        const after = (ms, v, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));
        test('fast first attempt, no hedge', async () => assertEqual(await hedged((a) => after(10, 'r' + a), { hedgeAfterMs: 50 }), { result: 'r0', attempt: 0, started: 1 }));
        test('slow first attempt is hedged', async () => assertEqual(await hedged((a) => (a === 0 ? after(300, 'slow') : after(20, 'fast')), { hedgeAfterMs: 40 }), { result: 'fast', attempt: 1, started: 2 }));
        test('a failure does not end it', async () => assertEqual((await hedged((a) => (a === 0 ? after(5, 'boom', true) : after(10, 'ok')), { hedgeAfterMs: 100 })).result, 'ok'));
        test('all fail rejects', async () => assertRejects(() => hedged(() => after(5, 'down', true), { hedgeAfterMs: 10, maxAttempts: 2 })));
        test('max attempts respected', async () => { let n = 0; await hedged(() => { n++; return after(120, 'x'); }, { hedgeAfterMs: 20, maxAttempts: 3 }); assertEqual(n, 3); });
      `,
      hint: 'A Promise you resolve yourself, a counter of started and failed attempts, and a timer that starts the next one.'
    }
  });
})();
