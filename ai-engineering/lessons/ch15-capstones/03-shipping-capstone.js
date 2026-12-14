(function () {
  window.LESSONS.push({
    id: 'shipping-capstone',
    title: 'Capstone: Ship the AI Service',
    summary: 'Run a real local Node.js service for the policy assistant: a versioned health endpoint, a streamed answer protocol a browser can trust, input limits, privacy-aware logs, a frozen evaluation in the test suite and a rollback drill. Download it, run the tests, then break and fix it.',
    sections: [
      {
        heading: 'The project',
        html: `
          <p>The last capstone leaves the browser sandbox. Download a small, real <b>Node.js</b> project that serves a policy assistant over HTTP, streams answers to a web page and ships with seven automated tests. It uses a fictional corpus and a keyword retriever, so it runs offline with no model and no API key.</p>
          <p><a class="btn primary" href="downloads/shipping-capstone.zip" download>Download shipping-capstone.zip</a> (8 KB, 7 files)</p>
          <p>You need Node.js 22 or newer. Unzip it, open a terminal in the folder and run:</p>
          <pre><code>node --test
node server.mjs</code></pre>
          <p>Then open <code>http://127.0.0.1:8787</code>. It listens only on your own machine (loopback). Try "standard shipping after dispatch" for a grounded answer and "weekend store hours" for an abstention, and press Cancel halfway through an answer.</p>
          <table class="tbl">
            <tr><th>File</th><th>What it does</th></tr>
            <tr><td><code>policy.mjs</code></td><td>The corpus, the retriever and the answer events</td></tr>
            <tr><td><code>server.mjs</code></td><td>HTTP routes, input checks, streaming and logs</td></tr>
            <tr><td><code>client.js</code>, <code>index.html</code></td><td>The browser page that reads the stream</td></tr>
            <tr><td><code>policy.test.mjs</code></td><td>The frozen evaluation and the service tests</td></tr>
          </table>`
      },
      {
        heading: 'A streaming protocol you can trust',
        html: `
          <p><code>POST /api/answer</code> replies with <b>newline-delimited JSON</b> (NDJSON): one small JSON event per line, sent as soon as it is ready.</p>
          <pre><code>{"type":"start","requestId":"…"}
{"type":"source","id":"SHIP-01","title":"Shipping times","passage":"…"}
{"type":"delta","text":"Standard "}
{"type":"delta","text":"shipping "}
…
{"type":"done","outcome":"grounded"}</code></pre>
          <p>The rule that matters: <b>an answer is complete only when a <code>done</code> event arrives</b>. If the connection ends first, or the user cancels, the client shows the text as incomplete and does not show the source as confirmed. The client also splits on newlines itself, because one network chunk can hold half a line or three lines.</p>
          <p>Play the stream below, then cut the connection halfway and watch the client refuse to call it complete.</p>`
      },
      {
        heading: 'Limits, logs and versions',
        html: `
          <ul>
            <li><b>Input checks before streaming</b>: JSON content type only (415 otherwise), body at most 4,096 bytes (413), valid JSON (400), a non-empty query of at most 320 characters (400). A bad request gets a clear JSON error and never reaches the retriever.</li>
            <li><b>Timeouts</b>: the server sets request and header timeouts, so a slow client cannot hold a connection forever.</li>
            <li><b>Logs</b>: one line per request with request id, outcome (grounded, abstained or incomplete), duration and versions. The query text is <b>not</b> logged: it may hold personal data (Lesson 10.3). A test checks that.</li>
            <li><b>Versions</b>: <code>GET /api/healthz</code> returns the app version and the corpus version, so you always know which knowledge answered a question.</li>
          </ul>`,
        examples: [
          {
            code: `// The same checks as server.mjs, as a pure function.
function check(contentType, body) {
  if (contentType !== 'application/json') return { status: 415, error: 'json_required' };
  if (body.length > 4096) return { status: 413, error: 'body_too_large' };
  let data; try { data = JSON.parse(body); } catch { return { status: 400, error: 'invalid_json' }; }
  const query = typeof data?.query === 'string' ? data.query.trim() : '';
  if (!query) return { status: 400, error: 'query_required' };
  if (query.length > 320) return { status: 400, error: 'query_too_long' };
  return { query };
}
console.log(check('application/json', '{"query":"  refund timing "}'));
console.log(check('application/json', '{"query":" "}'));
console.log(check('text/plain', 'hello'));`
          }
        ]
      },
      {
        heading: 'The rollback drill',
        html: `
          <p>The test file starts with a <b>frozen evaluation</b>: eight questions with the expected source id, or <code>null</code> for "should abstain". It runs with every <code>node --test</code>, so a change that breaks retrieval fails the build. Practise a bad release and a rollback:</p>
          <ol>
            <li>Copy <code>policy.mjs</code> to <code>policy.backup.mjs</code>.</li>
            <li>"Release" a bad change: delete the <code>SHIP-02</code> line from the corpus.</li>
            <li>Run <code>node --test</code>. The frozen evaluation fails on "shipping tracking email".</li>
            <li>Roll back: restore the backup, then run the tests again and check they pass.</li>
            <li>Write two lines on how you would have caught it: the eval in CI, and the corpus version in health checks and logs.</li>
          </ol>
          <p>In production the same idea becomes: deploy behind a version, watch the eval and live metrics, and keep the previous version ready to switch back to in one step (Lesson 11.5).</p>`
      },
      {
        heading: 'Before real users',
        html: `
          <p>This project is deliberately local. Before anyone else uses a service like it you would add: authentication and per-user rate limits, HTTPS hosting, a real model behind an adapter with timeouts and retries (Chapter 3), monitoring with alerts, a data-handling and retention review, and an incident runbook. The README ends with the same list.</p>`,
        tip: 'Put the downloaded project in your portfolio with your rollback notes and one improvement of your own, such as a hybrid retriever, with the eval results before and after.'
      }
    ],
    mistakes: [
      'Treating the end of a stream as success without a done event.',
      'Splitting a stream on network chunks instead of on newlines.',
      'Validating input after starting the stream, so errors arrive mid-answer.',
      'Logging the user\'s question text.',
      'No corpus version, so nobody knows which knowledge gave an answer.',
      'Keeping the evaluation outside the test suite, so a bad change still ships.'
    ],
    recap: [
      'NDJSON streams one event per line: start, source, deltas, done.',
      'Only a done event makes an answer complete; anything else is incomplete.',
      'Check content type, size, JSON and query length before streaming.',
      'Log request id, outcome, duration and versions, never the question text.',
      'A frozen eval in the test suite plus a rehearsed rollback makes releases safe.'
    ],
    exercises: [
      {
        id: 'shp-order',
        kind: 'scenario',
        type: 'order',
        title: 'The rollback drill',
        instructions: '<p>Order the steps of the rollback drill.</p>',
        items: ['Back up policy.mjs', 'Remove the SHIP-02 source', 'Run node --test and see the eval fail', 'Restore the backup', 'Run the tests again and see them pass', 'Write down how CI and versions would catch it'],
        hint: 'Back up before you break anything.'
      },
      {
        id: 'shp-parse',
        title: 'Read the stream safely',
        instructions: `<p>Write <code>readStream(chunks)</code>. <code>chunks</code> are strings as they arrive from the network; a line may be split across chunks. Join them, split into lines on <code>'\\n'</code>, skip empty lines and parse each as JSON.</p>
          <p>Return <code>{ status, text, source, outcome }</code>:</p>
          <ul>
            <li><code>text</code>: all <code>delta</code> texts joined. <code>source</code>: the source event\'s id, or <code>null</code>.</li>
            <li><code>status 'complete'</code> and <code>outcome</code> from the done event, if a done event arrived and the text after the last newline is empty or whitespace.</li>
            <li><code>status 'error'</code> if any event comes after done, a line is not valid JSON, or an event type is unknown. Then <code>source</code> and <code>outcome</code> are <code>null</code>.</li>
            <li>Otherwise <code>status 'incomplete'</code>, with <code>source</code> and <code>outcome</code> <code>null</code> (the text is kept, but it is not confirmed).</li>
          </ul>`,
        starter: `function readStream(chunks) {
}
`,
        solution: `function readStream(chunks) {
  const all = chunks.join('');
  const lines = all.split('\\n');
  const rest = lines.pop();
  let text = '', source = null, outcome = null, done = false;
  for (const line of lines) {
    if (!line.trim()) continue;
    let e;
    try { e = JSON.parse(line); } catch { return { status: 'error', text, source: null, outcome: null }; }
    if (done) return { status: 'error', text, source: null, outcome: null };
    if (e.type === 'start') continue;
    else if (e.type === 'delta') text += e.text;
    else if (e.type === 'source') source = e.id;
    else if (e.type === 'done') { done = true; outcome = e.outcome; }
    else return { status: 'error', text, source: null, outcome: null };
  }
  if (!done || rest.trim()) return { status: 'incomplete', text, source: null, outcome: null };
  return { status: 'complete', text, source, outcome };
}
`,
        tests: `
          const ev = (o) => JSON.stringify(o) + '\\n';
          const full = ev({ type: 'start', requestId: 'r1' }) + ev({ type: 'source', id: 'SHIP-01', title: 'Shipping times' }) + ev({ type: 'delta', text: 'Standard ' }) + ev({ type: 'delta', text: 'shipping.' }) + ev({ type: 'done', outcome: 'grounded' });
          test('complete in one chunk', () => assertEqual(readStream([full]), { status: 'complete', text: 'Standard shipping.', source: 'SHIP-01', outcome: 'grounded' }));
          test('split across chunks', () => assertEqual(readStream([full.slice(0, 37), full.slice(37, 90), full.slice(90)]), readStream([full])));
          test('cut before done', () => assertEqual(readStream([full.slice(0, full.indexOf('{"type":"done"'))]), { status: 'incomplete', text: 'Standard shipping.', source: null, outcome: null }));
          test('half a line left over', () => assertEqual(readStream([full + '{"type":"del']).status, 'incomplete'));
          test('event after done', () => assertEqual(readStream([full + ev({ type: 'delta', text: 'x' })]).status, 'error'));
          test('unknown type', () => assertEqual(readStream([ev({ type: 'start' }) + ev({ type: 'banner' }) + ev({ type: 'done', outcome: 'abstained' })]).status, 'error'));
          test('abstention', () => assertEqual(readStream([ev({ type: 'start' }) + ev({ type: 'delta', text: 'No evidence.' }) + ev({ type: 'done', outcome: 'abstained' })]), { status: 'complete', text: 'No evidence.', source: null, outcome: 'abstained' }));
        `,
        hint: 'Join first, then split; whatever follows the last newline is an unfinished line.'
      }
    ],
    quiz: [
      { q: 'When is a streamed answer complete?', options: ['When the connection closes', 'When a done event arrives with nothing unfinished after it', 'After 10 seconds', 'When the first delta arrives'], answer: 1, explain: 'End of file alone may mean a dropped connection.' },
      { q: 'Why does the client split on newlines itself?', options: ['Style', 'A network chunk can hold part of a line or several lines', 'JSON requires it', 'To save memory'], answer: 1, explain: 'Chunks and events do not line up.' },
      { q: 'A 10 KB request body arrives. The service should…', options: ['Stream an answer anyway', 'Reply 413 before streaming', 'Truncate it silently', 'Crash'], answer: 1, explain: 'Check limits before doing work.' },
      { q: 'What should the request log not contain?', options: ['Request id', 'Duration', 'The user\'s question text', 'Corpus version'], answer: 2, explain: 'Questions can hold personal data.' },
      { q: 'Why expose the corpus version in /api/healthz?', options: ['Marketing', 'To know which knowledge answered and to spot a bad index release', 'For the browser cache', 'It is not useful'], answer: 1, explain: 'Versions make debugging and rollback possible.' },
      { q: 'Where should the frozen evaluation run?', options: ['Once a year', 'In the test suite, on every change', 'Only in production', 'Nowhere'], answer: 1, explain: 'Then a regression fails the build.' }
    ],
    project: {
      id: 'shp-project',
      title: 'Validate a request',
      instructions: `<p>Write <code>readQuery(headers, body)</code>, the same checks the server makes before it streams. <code>headers['content-type']</code> may include parameters such as <code>'; charset=utf-8'</code> and any capitalisation. <code>body</code> is a string.</p>
        <ol>
          <li>Media type (before any <code>;</code>, trimmed, lower-cased) not <code>application/json</code> → <code>{ status: 415, error: 'json_required' }</code></li>
          <li>Body longer than 4096 characters → <code>{ status: 413, error: 'body_too_large' }</code></li>
          <li>Not valid JSON → <code>{ status: 400, error: 'invalid_json' }</code></li>
          <li><code>query</code> missing, not a string, or empty after trimming → <code>{ status: 400, error: 'query_required' }</code></li>
          <li>Trimmed query longer than 320 characters → <code>{ status: 400, error: 'query_too_long' }</code></li>
          <li>Otherwise <code>{ query }</code> with the trimmed query.</li>
        </ol>`,
      starter: `function readQuery(headers, body) {
}
`,
      solution: `function readQuery(headers, body) {
  const type = String(headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return { status: 415, error: 'json_required' };
  if (body.length > 4096) return { status: 413, error: 'body_too_large' };
  let data;
  try { data = JSON.parse(body); } catch { return { status: 400, error: 'invalid_json' }; }
  const query = data && typeof data.query === 'string' ? data.query.trim() : '';
  if (!query) return { status: 400, error: 'query_required' };
  if (query.length > 320) return { status: 400, error: 'query_too_long' };
  return { query };
}
`,
      tests: `
        const J = { 'content-type': 'Application/JSON; charset=utf-8' };
        test('valid and trimmed', () => assertEqual(readQuery(J, '{"query":"  refund timing  "}'), { query: 'refund timing' }));
        test('wrong type', () => assertEqual(readQuery({ 'content-type': 'text/plain' }, '{"query":"x"}'), { status: 415, error: 'json_required' }));
        test('missing type', () => assertEqual(readQuery({}, '{"query":"x"}').status, 415));
        test('too large', () => assertEqual(readQuery(J, JSON.stringify({ query: 'x'.repeat(4100) })), { status: 413, error: 'body_too_large' }));
        test('bad json', () => assertEqual(readQuery(J, '{'), { status: 400, error: 'invalid_json' }));
        test('blank or wrong query', () => assertEqual([readQuery(J, '{"query":"   "}').error, readQuery(J, '{"query":42}').error, readQuery(J, 'null').error], ['query_required', 'query_required', 'query_required']));
        test('too long', () => assertEqual(readQuery(J, JSON.stringify({ query: 'x'.repeat(321) })), { status: 400, error: 'query_too_long' }));
      `,
      hint: 'Order matters: type, size, JSON, then the query itself. JSON.parse("null") gives null, so guard before reading .query.'
    }
  });
})();
