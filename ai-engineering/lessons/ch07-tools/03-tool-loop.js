(function () {
  window.LESSONS.push({
    id: 'tool-loop',
    title: 'The Tool Loop and Tool Errors',
    summary: 'Turning one round trip into a loop that runs until the model is done, the kinds of failure a loop meets, where each kind should be retried or reported, timeouts and parallel calls, and the stop conditions every loop needs.',
    sections: [
      {
        heading: 'From one round to a loop',
        html: `
          <p>Lesson 7.1 ran one round. Real questions often need several: "my email is ana@example.com, where is my latest order?" needs <code>find_customer</code> to learn the order ids, then <code>get_order</code> on the newest one. The model cannot plan both calls up front, because the second depends on the first result.</p>
          <p>So you run a <b>loop</b>:</p>
          <pre class="w-code">messages = [user question]
repeat:
  reply = model(messages, tools)
  if reply.stopReason is not 'tool_use': return reply.text
  append the assistant message
  run every tool call, append one result per call
  if a stop condition is hit: stop</pre>
          <p>This loop is the heart of every agent (Chapter 8). Step through it below with real toy-model calls and watch the conversation grow by two messages per round.</p>`
      },
      {
        heading: 'The loop in code',
        html: `
          <p>A complete, honest loop is about fifteen lines. Note the step limit: without it, a confused model could keep calling tools forever, and you would pay for every round.</p>`,
        examples: [
          {
            code: `async function runLoop(question, shop, maxSteps = 5) {
  const messages = [{ role: 'user', content: question }];
  for (let step = 1; step <= maxSteps; step++) {
    const reply = await AI.chat({ tools: shop.tools, messages });
    if (reply.stopReason !== 'tool_use') return { text: reply.text, steps: step };
    messages.push({ role: 'assistant', content: reply.text, toolCalls: reply.toolCalls });
    for (const call of reply.toolCalls) {
      const out = shop.run(call.name, call.input);
      console.log('  step', step, call.name, JSON.stringify(call.input), out.isError ? '✗ ' + out.content : '✓');
      messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
    }
  }
  return { text: 'Stopped: too many steps.', steps: maxSteps };
}

console.log(await runLoop('My email is ana@example.com. Where is my latest order?', AI.shop()));
console.log(await runLoop('Where is order 1043?', AI.shop()));`
          }
        ]
      },
      {
        heading: 'Kinds of failure',
        html: `
          <table class="tbl">
            <tr><th>Failure</th><th>Example</th><th>Who should handle it</th></tr>
            <tr><td><b>Bad arguments</b></td><td><code>order_id: "1043"</code> fails the pattern</td><td>The <b>model</b>: return the validation message; it usually fixes the call</td></tr>
            <tr><td><b>Not found / business rule</b></td><td>No such order; refund exceeds the total</td><td>The <b>model</b>: it can ask the user or explain</td></tr>
            <tr><td><b>Transient</b></td><td>Timeout, 503, rate limit from your own backend</td><td>Your <b>code</b>: retry with backoff inside the tool wrapper (Lesson 3.4), then report</td></tr>
            <tr><td><b>Unknown tool</b></td><td>The model invents <code>cancel_order</code></td><td>Return an error listing the real tools</td></tr>
            <tr><td><b>Permanent / auth</b></td><td>The backend key is revoked</td><td>Your <b>code</b>: stop, alert a person; the model cannot fix it</td></tr>
            <tr><td><b>Loop trouble</b></td><td>The same call again and again</td><td>Your <b>code</b>: stop conditions (below)</td></tr>
          </table>
          <p>The rule of thumb: <b>retry mechanical failures in code, report meaningful failures to the model</b>. A model that sees "timeout" three times learns nothing; a model that sees "no order OL-9999, ask for the confirmation email" can help the user.</p>`
      },
      {
        heading: 'Timeouts and parallel calls',
        html: `
          <p>Tools call real systems, and real systems hang. Give every tool call a <b>timeout</b>; when it fires, return an error result such as "the order service did not answer within 5 seconds". Never let one slow tool hold the whole conversation.</p>
          <p>When the model asks for several independent calls in one reply, run them <b>together</b> with <code>Promise.all</code>, then append the results <b>in the same order as the calls</b>. Total wait becomes the slowest call, not the sum.</p>`,
        examples: [
          {
            code: `function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve({ content: label + ' did not answer within ' + ms + ' ms', isError: true }), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const slow = (ms, value) => new Promise((r) => setTimeout(() => r({ content: value, isError: false }), ms));

const t0 = Date.now();
const results = await Promise.all([
  withTimeout(slow(200, 'orders ok'), 1000, 'get_order'),
  withTimeout(slow(300, 'stock ok'), 1000, 'get_stock'),
  withTimeout(slow(5000, 'never'), 1000, 'get_weather')
]);
console.log(results, 'took', Date.now() - t0, 'ms (not 5,500)');`
          }
        ]
      },
      {
        heading: 'Stop conditions',
        html: `
          <p>Every loop needs more than one way to end:</p>
          <ul>
            <li><b>Done</b>: the model answered (<code>stopReason: 'end'</code>).</li>
            <li><b>Step limit</b>: at most N rounds. Five to ten is plenty for a support assistant.</li>
            <li><b>Repetition</b>: the same tool with the same arguments twice in a row means the model is stuck.</li>
            <li><b>Budget</b>: tokens, money or wall-clock time (Lesson 8.6).</li>
            <li><b>Hard failure</b>: an error the model cannot fix.</li>
          </ul>
          <p>When a limit stops the loop, do not just drop the conversation. Make one last call with <code>toolChoice: 'none'</code> so the model can tell the user what it found so far, or hand the trace to a person.</p>`,
        tip: 'Record a trace for every loop: each step\'s tool calls, arguments, results, timings and tokens. It is the only way to debug "why did the bot say that?" a week later.'
      }
    ],
    mistakes: [
      'A loop with no step limit, so a stuck model burns money forever.',
      'Sending timeouts and 503s to the model instead of retrying them in code.',
      'Throwing an exception from a tool and losing the whole conversation, instead of returning an error result.',
      'Running independent calls one after another when they could run together.',
      'Appending parallel results in finishing order instead of call order.',
      'Stopping at the limit with no message, leaving the user with nothing.'
    ],
    recap: [
      'The tool loop repeats model call, run tools, append results, until the model answers or a stop condition hits.',
      'Return validation and business errors to the model; retry transient errors in code; stop on permanent ones.',
      'Every tool call gets a timeout, and its failure becomes an error result.',
      'Run independent calls with Promise.all and keep results in call order.',
      'Stop on done, a step limit, repetition, a budget, or a hard failure, then let the model summarise.'
    ],
    exercises: [
      {
        id: 'tl-where',
        kind: 'scenario',
        type: 'sort',
        title: 'Where should this failure go?',
        instructions: '<p>Decide how the loop should handle each failure.</p>',
        buckets: ['Retry in code', 'Report to the model', 'Stop and alert a person'],
        items: [
          { text: 'The stock service timed out once', bucket: 'Retry in code', why: 'Transient; a retry with backoff usually works and the model gains nothing from knowing.' },
          { text: 'order_id "1043" failed the OL-#### pattern', bucket: 'Report to the model', why: 'The model can fix the argument itself.' },
          { text: 'No customer with that email', bucket: 'Report to the model', why: 'The model can ask the user to check the spelling.' },
          { text: 'The backend API key was revoked', bucket: 'Stop and alert a person', why: 'Nothing in the conversation can fix credentials.' },
          { text: 'Your own backend returned 503 Service Unavailable', bucket: 'Retry in code', why: 'Mechanical and usually temporary.' },
          { text: 'A refund would exceed the order total', bucket: 'Report to the model', why: 'A business rule the model should explain to the user.' },
          { text: 'The same call failed after all retries, on every request this hour', bucket: 'Stop and alert a person', why: 'An outage needs a human and probably a fallback message for users.' }
        ],
        hint: 'Mechanical and temporary → code. Meaningful → model. Unfixable → person.'
      },
      {
        id: 'tl-latency',
        kind: 'estimate',
        title: 'How long does the loop take?',
        instructions: '<p>A question needs three tool rounds, one call per round, then a final answer. Each model call takes 1.2 seconds and each tool call 0.3 seconds, all run one after another. How many seconds until the answer?</p>',
        answer: 5.7,
        range: [5.6, 5.8],
        unit: 'seconds',
        steps: ['Model calls: 3 that ask for tools + 1 final = 4', '4 × 1.2 = 4.8 s', 'Tool calls: 3 × 0.3 = 0.9 s', '4.8 + 0.9 = 5.7 s'],
        hint: 'Count the final model call too.'
      },
      {
        id: 'tl-loop',
        title: 'Write the tool loop',
        instructions: `<p>Write <code>async runToolLoop({ chat, tools, run, question, maxSteps = 5 })</code>:</p>
          <ul>
            <li><code>chat(request)</code> is a model function like <code>AI.chat</code>; <code>run(name, input)</code> returns <code>{ content, isError }</code>.</li>
            <li>Call <code>chat({ tools, messages })</code>. If the reply is not <code>tool_use</code>, return <code>{ text, steps, calls, stopped: 'end' }</code>, where <code>steps</code> counts model calls so far and <code>calls</code> lists every tool name that ran, in order.</li>
            <li>Otherwise append the assistant message and one tool result per call, and go round again.</li>
            <li>After <code>maxSteps</code> model calls that all asked for tools, return <code>{ text: '', steps: maxSteps, calls, stopped: 'max-steps' }</code>.</li>
          </ul>`,
        starter: `async function runToolLoop({ chat, tools, run, question, maxSteps = 5 }) {
}

const shop = AI.shop();
console.log(await runToolLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question: 'My email is ana@example.com. Where is my latest order?' }));`,
        solution: `async function runToolLoop({ chat, tools, run, question, maxSteps = 5 }) {
  const messages = [{ role: 'user', content: question }];
  const calls = [];
  for (let step = 1; step <= maxSteps; step++) {
    const reply = await chat({ tools, messages });
    if (reply.stopReason !== 'tool_use') return { text: reply.text, steps: step, calls, stopped: 'end' };
    messages.push({ role: 'assistant', content: reply.text, toolCalls: reply.toolCalls });
    for (const call of reply.toolCalls) {
      const out = run(call.name, call.input);
      calls.push(call.name);
      messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
    }
  }
  return { text: '', steps: maxSteps, calls, stopped: 'max-steps' };
}

const shop = AI.shop();
console.log(await runToolLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question: 'My email is ana@example.com. Where is my latest order?' }));`,
        tests: `
          const go = (question, extra = {}) => { const shop = AI.shop(); return runToolLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question, ...extra }); };
          test('two chained tools', async () => { const r = await go('My email is ana@example.com. Where is my latest order?'); assertEqual(r.calls, ['find_customer', 'get_order']); assertEqual(r.steps, 3); assertEqual(r.stopped, 'end'); assert(r.text.includes('OL-1043'), r.text); });
          test('recovers from a bad argument', async () => { const r = await go('Where is order 1043?'); assertEqual(r.calls, ['get_order', 'get_order']); assert(r.text.includes('on its way'), r.text); });
          test('no tools needed', async () => { const r = await go('Where is my order?'); assertEqual(r.calls, []); assertEqual(r.steps, 1); });
          test('stops at the step limit', async () => {
            const stuck = AI.scripted([{ toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] }]);
            const shop = AI.shop();
            const r = await runToolLoop({ chat: stuck, tools: shop.tools, run: shop.run, question: 'q', maxSteps: 3 });
            assertEqual(r, { text: '', steps: 3, calls: ['get_order', 'get_order', 'get_order'], stopped: 'max-steps' });
            assertEqual(stuck.calls(), 3);
          });
        `,
        hint: 'A for loop over steps; return as soon as the reply is not tool_use.'
      }
    ],
    quiz: [
      { q: 'Why does "my email is …, where is my latest order?" need a loop rather than one round?', options: ['The second call needs data from the first call\'s result', 'Models can only make one call ever', 'Emails are slow', 'It does not'], answer: 0, explain: 'The order id comes from find_customer.' },
      { q: 'Your backend returned 503 once. What should the loop do?', options: ['Tell the model and let it decide', 'Retry in code with backoff, then report if it keeps failing', 'Crash', 'Ask the user to try later immediately'], answer: 1, explain: 'Mechanical failures belong in code.' },
      { q: 'The model sent order_id "1043" and validation failed. What should the loop do?', options: ['Retry the same call in code', 'Return the validation message as an error result so the model can fix it', 'Stop the conversation', 'Silently add the prefix'], answer: 1, explain: 'The model can correct its own argument.' },
      { q: 'The model asked for three independent calls. How should you run them?', options: ['One after another', 'Together with Promise.all, results in call order', 'Only the first', 'Together, results in finishing order'], answer: 1, explain: 'Parallel for speed, call order for correctness.' },
      { q: 'Which is NOT a sensible stop condition?', options: ['A step limit', 'The same call repeated', 'A token budget', 'The model used the word "maybe"'], answer: 3, explain: 'The other three are standard.' },
      { q: 'The step limit is hit. What is the friendliest next move?', options: ['Return nothing', 'One last call with toolChoice none so the model summarises what it found', 'Start again from scratch', 'Raise the limit to 1,000'], answer: 1, explain: 'The user gets an honest partial answer.' }
    ],
    project: {
      id: 'tl-project',
      title: 'A robust tool loop',
      instructions: `<p>Write <code>async robustLoop({ chat, tools, run, question, maxSteps = 6, timeoutMs = 1000 })</code>. Here <code>run(name, input)</code> may return a value or a Promise, and may throw. Return <code>{ text, stopped, trace }</code>:</p>
        <ol>
          <li><b>Timeouts</b>: give every call <code>timeoutMs</code>. If it does not settle in time, its result is <code>{ content: name + ' timed out', isError: true }</code>. If it throws or rejects, the result is <code>{ content: 'Tool failed: ' + message, isError: true }</code>.</li>
          <li><b>Parallel</b>: run all calls of one reply together and append results in call order.</li>
          <li><b>Repetition</b>: if a reply asks for a call whose name and input (compared with <code>JSON.stringify</code>) already ran earlier in this loop, stop with <code>stopped: 'repeat'</code> before running anything in that reply.</li>
          <li><b>Step limit</b>: after <code>maxSteps</code> model calls that asked for tools, stop with <code>stopped: 'max-steps'</code>.</li>
          <li>When stopped by repeat or max-steps, make one final call with <code>toolChoice: 'none'</code> and use its text. On a normal end, <code>stopped</code> is <code>'end'</code>.</li>
          <li><code>trace</code> lists one entry per tool call that ran: <code>{ name, isError }</code>, in order.</li>
        </ol>`,
      starter: `async function robustLoop({ chat, tools, run, question, maxSteps = 6, timeoutMs = 1000 }) {
}

const shop = AI.shop();
console.log(await robustLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question: 'Where are orders OL-1043 and OL-1050?' }));`,
      solution: `async function robustLoop({ chat, tools, run, question, maxSteps = 6, timeoutMs = 1000 }) {
  const messages = [{ role: 'user', content: question }];
  const trace = [], seen = new Set();
  async function runOne(call) {
    let timer;
    const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve({ content: call.name + ' timed out', isError: true }), timeoutMs); });
    const work = (async () => {
      try { return await run(call.name, call.input); } catch (e) { return { content: 'Tool failed: ' + e.message, isError: true }; }
    })();
    const result = await Promise.race([work, timeout]);
    clearTimeout(timer);
    return result;
  }
  async function finish(stopped) {
    const last = await chat({ tools, messages, toolChoice: 'none' });
    return { text: last.text, stopped, trace };
  }
  for (let step = 1; step <= maxSteps; step++) {
    const reply = await chat({ tools, messages });
    if (reply.stopReason !== 'tool_use') return { text: reply.text, stopped: 'end', trace };
    const keys = reply.toolCalls.map((c) => c.name + JSON.stringify(c.input));
    if (keys.some((k) => seen.has(k))) return finish('repeat');
    keys.forEach((k) => seen.add(k));
    messages.push({ role: 'assistant', content: reply.text, toolCalls: reply.toolCalls });
    const results = await Promise.all(reply.toolCalls.map(runOne));
    reply.toolCalls.forEach((call, i) => {
      trace.push({ name: call.name, isError: !!results[i].isError });
      messages.push({ role: 'tool', toolCallId: call.id, content: results[i].content, isError: !!results[i].isError });
    });
  }
  return finish('max-steps');
}

const shop = AI.shop();
console.log(await robustLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question: 'Where are orders OL-1043 and OL-1050?' }));`,
      tests: `
        const shop0 = AI.shop();
        test('a normal chained answer', async () => { const shop = AI.shop(); const r = await robustLoop({ chat: AI.chat, tools: shop.tools, run: shop.run, question: 'My email is ana@example.com. Where is my latest order?' }); assertEqual(r.stopped, 'end'); assertEqual(r.trace, [{ name: 'find_customer', isError: false }, { name: 'get_order', isError: false }]); });
        test('a slow tool times out and the loop carries on', async () => {
          const chat = AI.scripted([{ toolCalls: [{ name: 'slow', input: {} }, { name: 'fast', input: {} }] }, { text: 'done' }]);
          const run = (name) => name === 'slow' ? new Promise((r) => setTimeout(() => r({ content: 'late', isError: false }), 5000)) : { content: 'ok', isError: false };
          const r = await robustLoop({ chat, tools: shop0.tools, run, question: 'q', timeoutMs: 100 });
          assertEqual(r, { text: 'done', stopped: 'end', trace: [{ name: 'slow', isError: true }, { name: 'fast', isError: false }] });
        });
        test('a throwing tool becomes an error result', async () => {
          let seenMsgs;
          const chat = async (req) => { seenMsgs = req.messages; return req.messages.length > 1 ? { text: 'sorry', toolCalls: [], stopReason: 'end' } : { text: '', stopReason: 'tool_use', toolCalls: [{ id: 'c1', name: 'boom', input: {} }] }; };
          const r = await robustLoop({ chat, tools: shop0.tools, run: () => { throw new Error('db down'); }, question: 'q' });
          assertEqual(r.trace, [{ name: 'boom', isError: true }]);
          assertEqual(seenMsgs[2], { role: 'tool', toolCallId: 'c1', content: 'Tool failed: db down', isError: true });
        });
        test('repeated identical call stops the loop', async () => {
          const chat = AI.scripted([{ toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] }, { toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] }, { text: 'summary' }]);
          const shop = AI.shop();
          const r = await robustLoop({ chat, tools: shop.tools, run: shop.run, question: 'q' });
          assertEqual(r, { text: 'summary', stopped: 'repeat', trace: [{ name: 'get_order', isError: false }] });
          assertEqual(shop.calls.length, 1);
        });
        test('step limit, then a final summary call with toolChoice none', async () => {
          let n = 0, lastChoice;
          const chat = async (req) => { lastChoice = req.toolChoice; if (req.toolChoice === 'none') return { text: 'partial', toolCalls: [], stopReason: 'end' }; n++; return { text: '', stopReason: 'tool_use', toolCalls: [{ id: 'c' + n, name: 'get_order', input: { order_id: 'OL-10' + (40 + n) } }] }; };
          const shop = AI.shop();
          const r = await robustLoop({ chat, tools: shop.tools, run: shop.run, question: 'q', maxSteps: 3 });
          assertEqual(r.stopped, 'max-steps'); assertEqual(r.text, 'partial'); assertEqual(r.trace.length, 3); assertEqual(lastChoice, 'none');
        });
        test('parallel calls keep call order', async () => {
          const chat = AI.scripted([{ toolCalls: [{ name: 'a', input: {} }, { name: 'b', input: {} }] }, { text: 'ok' }]);
          const run = (name) => new Promise((r) => setTimeout(() => r({ content: name, isError: name === 'b' }), name === 'a' ? 60 : 10));
          assertEqual((await robustLoop({ chat, tools: shop0.tools, run, question: 'q' })).trace, [{ name: 'a', isError: false }, { name: 'b', isError: true }]);
        });
      `,
      hint: 'Write a runOne(call) helper with Promise.race and try/catch, and keep a Set of name + JSON input keys.'
    }
  });
})();
