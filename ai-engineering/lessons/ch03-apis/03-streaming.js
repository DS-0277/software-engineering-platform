(function () {
  window.LESSONS.push({
    id: 'streaming',
    title: 'Streaming Responses',
    summary: 'Why chat products show answers word by word, how streaming works over server-sent events, the events you receive and how to assemble them, measuring time to first token, cancelling a stream, and handling errors that arrive halfway through an answer.',
    sections: [
      {
        heading: 'Why stream',
        html: `
          <p>A model writes its answer one token at a time. Without streaming, your app waits until the <b>last</b> token is written, then shows everything at once. A 400-token answer at 80 tokens per second means five seconds of a spinner.</p>
          <p>With <b>streaming</b>, the provider sends each piece as soon as it is generated. The user sees the first words after the <b>time to first token</b> (TTFT), often well under a second, and reads while the rest arrives. Total time is about the same; how it <b>feels</b> is completely different.</p>
          <p>Stream when a person is watching (chat, writing help, code assistants). Do not bother for background jobs (classifying a thousand tickets overnight), where only the full result matters and plain requests are simpler.</p>`
      },
      {
        heading: 'How it works on the wire',
        html: `
          <p>You add <code>"stream": true</code> to the request. The HTTP response stays open and the server sends <b>server-sent events</b> (SSE): small text chunks, each a line starting with <code>data:</code> followed by JSON, separated by blank lines:</p>
          <pre class="w-code">event: message_start
data: {"type":"message_start","message":{"model":"balanced-m","usage":{"input_tokens":41}}}

event: content_block_delta
data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Yes, unworn"}}

event: content_block_delta
data: {"type":"content_block_delta","delta":{"type":"text_delta","text":" shoes can"}}

event: message_delta
data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":14}}

event: message_stop
data: {"type":"message_stop"}</pre>
          <p>Names differ between providers, but the pattern is the same: a <b>start</b> event, many <b>delta</b> events carrying pieces of text, and a <b>stop</b> event with the stop reason and final usage. SDKs turn this into an iterator. The toy kit does the same: <code>for await (const ev of AI.stream(req))</code> gives you <code>start</code>, <code>delta</code> and <code>stop</code> events.</p>`,
        examples: [
          {
            code: `const req = { model: 'balanced-m', system: '[RET-01] Unworn shoes can be returned within 30 days.',
  messages: [{ role: 'user', content: 'Can I return unworn shoes?' }] };
const t0 = Date.now();
let text = '';
for await (const ev of AI.stream(req)) {
  if (ev.type === 'start') console.log('first event after', Date.now() - t0, 'ms');
  if (ev.type === 'delta') text += ev.text;
  if (ev.type === 'stop') console.log('done after', Date.now() - t0, 'ms, stop:', ev.stopReason, 'output tokens:', ev.usage.output);
}
console.log(text);`
          }
        ]
      },
      {
        heading: 'Rendering a stream well',
        html: `
          <ul>
            <li><b>Append, do not re-render everything.</b> Add each delta to the text on screen. Re-parsing a whole Markdown document on every token gets slow for long answers; batch updates to every 50 ms or so.</li>
            <li><b>Partial formatting.</b> Mid-stream you may have half a code block or half a link. Render forgivingly and tidy up at the end.</li>
            <li><b>Show progress honestly.</b> Before the first token, show that something is happening ("Thinking…", or the steps of a tool call). Reasoning models can take seconds before the first visible token.</li>
            <li><b>Keep the final message.</b> Store the assembled text and the final usage from the stop event in your history and logs, exactly as for a normal call.</li>
            <li><b>Stream through your own server.</b> The browser opens a stream to your server, which opens one to the provider and forwards the chunks. The key never leaves the server.</li>
          </ul>`
      },
      {
        heading: 'Cancelling',
        html: `
          <p>Users click "Stop generating", close the tab or ask a new question. When that happens, <b>close the stream</b> (abort the HTTP request). The provider stops generating, so you stop paying for tokens nobody will read. With an async iterator, <code>break</code> out of the loop; in a browser, call <code>abort()</code> on an <code>AbortController</code> passed to <code>fetch</code>.</p>
          <p>Decide what a cancelled answer means for your history: keep the partial text marked as stopped, or drop it. Either is fine; just be consistent.</p>`
      },
      {
        heading: 'Errors in the middle',
        html: `
          <p>A normal request either succeeds or fails. A stream can <b>start fine and fail halfway</b>: the connection drops, the provider sends an <code>error</code> event (for example "overloaded"), or your server times out. Plan for it:</p>
          <ul>
            <li>Errors <b>before</b> the first token can be retried invisibly, like any request (Lesson 3.4).</li>
            <li>Errors <b>after</b> text is on screen cannot be hidden. Show what arrived, mark it as interrupted, and offer "Try again". Do not silently append a second answer to the first half.</li>
            <li>Set two timeouts: one for the <b>first token</b> (say 10 to 20 seconds, longer for reasoning models) and one for <b>silence between tokens</b>.</li>
            <li>If there is no stop event, the answer is <b>incomplete</b>, even if the text looks finished.</li>
          </ul>`,
        tip: 'Log time to first token and total time separately. They respond to different fixes: TTFT to shorter prompts, caching and smaller models; total time to shorter answers.'
      }
    ],
    mistakes: [
      'Streaming background batch jobs that nobody watches.',
      'Forgetting to close the stream when the user cancels, and paying for unread tokens.',
      'Treating a stream that ended without a stop event as a complete answer.',
      'Retrying a half-shown answer and gluing the new text onto the old.',
      'Re-rendering the whole message on every token, so long answers stutter.'
    ],
    recap: [
      'Streaming shows tokens as they are generated: same total time, far better perceived speed.',
      'Providers send server-sent events: a start, many text deltas, and a stop with the stop reason and usage.',
      'Assemble deltas, render incrementally, and store the final text and usage as usual.',
      'Cancel by closing the stream; you stop paying for unread tokens.',
      'Streams can fail midway: retry only before the first token, and mark interrupted answers clearly.'
    ],
    exercises: [
      {
        id: 'st-when',
        kind: 'scenario',
        type: 'sort',
        title: 'Stream or not?',
        instructions: '<p>Would you stream the model\'s output in each case?</p>',
        buckets: ['Stream', 'Plain request'],
        items: [
          { text: 'A chat assistant on a help page', bucket: 'Stream', why: 'A person is waiting and reading.' },
          { text: 'Labelling 50,000 old tickets overnight', bucket: 'Plain request', why: 'Nobody is watching; simpler code and batch discounts matter more.' },
          { text: 'A code assistant writing a function in an editor', bucket: 'Stream', why: 'Developers start reading straight away.' },
          { text: 'Extracting JSON fields from an invoice to save in a database', bucket: 'Plain request', why: 'You need the whole valid JSON before doing anything.' },
          { text: 'Drafting an email reply the user will edit', bucket: 'Stream', why: 'The user watches it appear.' }
        ],
        hint: 'Is a person watching the words appear?'
      },
      {
        id: 'st-ttft',
        kind: 'estimate',
        title: 'How long until the full answer?',
        instructions: '<p>A model has a time to first token of <b>0.6 s</b> and writes <b>80 tokens per second</b>. The answer is <b>400 tokens</b>. How many seconds until the last token arrives (to one decimal place)?</p>',
        answer: 5.6,
        range: [5.4, 5.8],
        unit: 'seconds',
        steps: '0.6 s to the first token, then 400 ÷ 80 = 5 s of writing: about <b>5.6 s</b>. With streaming the user starts reading at 0.6 s; without it they wait 5.6 s.',
        hint: 'First token, then writing time.'
      },
      {
        id: 'st-collect',
        title: 'Assemble a stream',
        instructions: `<p>Write <code>async function collect(events)</code> that reads an async iterable of stream events and returns <code>{ text, stopReason, usage, complete }</code>. <code>text</code> joins every <code>delta</code>; <code>stopReason</code> and <code>usage</code> come from the <code>stop</code> event; <code>complete</code> is <code>true</code> only if a <code>stop</code> event arrived. If no stop event arrives, <code>stopReason</code> and <code>usage</code> are <code>null</code>.</p>`,
        starter: `async function collect(events) {
}

const req = { system: '[SHP-01] Standard delivery takes 3 to 5 working days.',
  messages: [{ role: 'user', content: 'How many days does standard delivery take?' }] };
console.log(await collect(AI.stream(req)));`,
        solution: `async function collect(events) {
  let text = '', stopReason = null, usage = null, complete = false;
  for await (const ev of events) {
    if (ev.type === 'delta') text += ev.text;
    if (ev.type === 'stop') { stopReason = ev.stopReason; usage = ev.usage; complete = true; }
  }
  return { text, stopReason, usage, complete };
}

const req = { system: '[SHP-01] Standard delivery takes 3 to 5 working days.',
  messages: [{ role: 'user', content: 'How many days does standard delivery take?' }] };
console.log(await collect(AI.stream(req)));`,
        tests: `
          async function* fake(list) { for (const e of list) yield e; }
          test('joins the deltas', async () => assertEqual((await collect(fake([{ type: 'start' }, { type: 'delta', text: 'Hel' }, { type: 'delta', text: 'lo' }, { type: 'stop', stopReason: 'end', usage: { input: 3, output: 2 } }]))).text, 'Hello'));
          test('takes stop reason and usage from the stop event', async () => { const r = await collect(fake([{ type: 'delta', text: 'x' }, { type: 'stop', stopReason: 'max_tokens', usage: { input: 1, output: 1 } }])); assertEqual([r.stopReason, r.usage, r.complete], ['max_tokens', { input: 1, output: 1 }, true]); });
          test('no stop event means incomplete', async () => { const r = await collect(fake([{ type: 'start' }, { type: 'delta', text: 'half an ans' }])); assertEqual([r.text, r.stopReason, r.usage, r.complete], ['half an ans', null, null, false]); });
          test('works with the toy model stream', async () => { const req = { system: '[SHP-01] Standard delivery takes 3 to 5 working days.', messages: [{ role: 'user', content: 'How many days does standard delivery take?' }] }; const r = await collect(AI.stream(req)); assertEqual(r.text, (await AI.chat(req)).text); assert(r.complete, 'complete'); });
        `,
        hint: 'for await over the events, with three variables you fill in as events arrive.'
      }
    ],
    quiz: [
      { q: 'What does streaming improve most?', options: ['How fast the answer feels, by showing the first words early', 'The total cost', 'The answer quality', 'The context window'], answer: 0, explain: 'Total time is similar; perceived speed is much better.' },
      { q: 'Streaming responses usually arrive as…', options: ['Server-sent events with start, delta and stop events', 'One big JSON object', 'Email', 'A WebSocket per token'], answer: 0, explain: 'SSE is the common transport.' },
      { q: 'A user clicks "Stop generating". You should…', options: ['Close the stream so the provider stops generating', 'Let it finish in the background', 'Start a new request', 'Hide the text but keep reading the stream'], answer: 0, explain: 'You stop paying for unread tokens.' },
      { q: 'The connection drops after half the answer is shown. Best handling?', options: ['Show what arrived, mark it interrupted, offer to try again', 'Silently retry and append the new answer', 'Delete everything without a message', 'Pretend it finished'], answer: 0, explain: 'Shown text cannot be hidden by a retry.' },
      { q: 'A stream ends with no stop event. The answer is…', options: ['Incomplete', 'Complete', 'Cached', 'A tool call'], answer: 0, explain: 'Only the stop event confirms the end.' },
      { q: 'Where do final token counts usually arrive in a stream?', options: ['In the final events (message delta or stop)', 'In the first delta', 'Never', 'In a separate email'], answer: 0, explain: 'Output usage is only known at the end.' }
    ],
    project: {
      id: 'st-project',
      title: 'A stream renderer with stop and timings',
      instructions: `<p>Write <code>async function render(events, { maxChars = Infinity } = {})</code> that plays a stream like a chat UI would:</p>
        <ol>
          <li>Measure <code>ttft</code>: milliseconds from the start of <code>render</code> until the first <code>delta</code> (use <code>Date.now()</code>; the sandbox clock is virtual but behaves like real time).</li>
          <li>Append deltas to <code>text</code>. If <code>text.length</code> reaches <code>maxChars</code> or more, the user "clicked stop": cut <code>text</code> to exactly <code>maxChars</code> characters, <code>break</code> out of the loop and set <code>status: 'cancelled'</code>.</li>
          <li>If a <code>stop</code> event arrives, <code>status: 'done'</code>. If the stream ends without one (and was not cancelled), <code>status: 'interrupted'</code>.</li>
          <li>Return <code>{ text, status, ttft, total }</code> where <code>total</code> is the milliseconds until <code>render</code> finished.</li>
        </ol>`,
      starter: `async function render(events, { maxChars = Infinity } = {}) {
}

const req = { model: 'fast-s', system: '[RET-01] Unworn shoes can be returned within 30 days for a full refund.',
  messages: [{ role: 'user', content: 'Can I return unworn shoes for a refund?' }] };
console.log(await render(AI.stream(req)));
console.log(await render(AI.stream(req), { maxChars: 12 }));`,
      solution: `async function render(events, { maxChars = Infinity } = {}) {
  const t0 = Date.now();
  let text = '', ttft = null, status = 'interrupted';
  for await (const ev of events) {
    if (ev.type === 'delta') {
      if (ttft === null) ttft = Date.now() - t0;
      text += ev.text;
      if (text.length >= maxChars) { text = text.slice(0, maxChars); status = 'cancelled'; break; }
    }
    if (ev.type === 'stop') status = 'done';
  }
  return { text, status, ttft, total: Date.now() - t0 };
}

const req = { model: 'fast-s', system: '[RET-01] Unworn shoes can be returned within 30 days for a full refund.',
  messages: [{ role: 'user', content: 'Can I return unworn shoes for a refund?' }] };
console.log(await render(AI.stream(req)));
console.log(await render(AI.stream(req), { maxChars: 12 }));`,
      tests: `
        const req = { model: 'fast-s', system: '[RET-01] Unworn shoes can be returned within 30 days for a full refund.', messages: [{ role: 'user', content: 'Can I return unworn shoes for a refund?' }] };
        async function* fake(list) { for (const e of list) yield e; }
        test('plays a full stream', async () => { const r = await render(AI.stream(req)); assertEqual(r.status, 'done'); assertEqual(r.text, (await AI.chat(req)).text); });
        test('measures time to first token', async () => { const r = await render(AI.stream(req)); assert(r.ttft >= 250 && r.ttft < 400, 'fast-s first token is ~250 ms, got ' + r.ttft); assert(r.total > r.ttft, 'total after ttft'); });
        test('stops at maxChars', async () => { const r = await render(AI.stream(req), { maxChars: 12 }); assertEqual([r.text.length, r.status], [12, 'cancelled']); });
        test('missing stop event means interrupted', async () => assertEqual((await render(fake([{ type: 'start' }, { type: 'delta', text: 'Half' }]))).status, 'interrupted'));
        test('ttft is null when no text arrives', async () => assertEqual((await render(fake([{ type: 'start' }]))).ttft, null));
      `,
      hint: 'Record Date.now() at the start; set ttft on the first delta only; break after cutting the text.'
    }
  });
})();
