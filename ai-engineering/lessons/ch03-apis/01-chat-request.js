(function () {
  window.LESSONS.push({
    id: 'chat-request',
    title: 'Anatomy of a Chat Request',
    summary: 'What actually travels over the wire when you call a model: the endpoint, the API key, the model name, the system prompt, the list of messages and the token limit, and what comes back: the text, the stop reason and the token usage. Why every call is stateless, and how a chat app keeps a conversation going.',
    sections: [
      {
        heading: 'A model is a web API',
        html: `
          <figure class="ai-cover"><img src="images/oak-integration.jpg" alt="A row of green ceramic tiles on an oak rail between two cream ceramic stands, like messages travelling between two systems."><figcaption>Your app on one side, the model provider on the other, and a row of messages in between.</figcaption></figure>
          <p>From an engineer's point of view, a hosted language model is just a <b>web API</b>. Your code sends an HTTPS <code>POST</code> request with a JSON body; a few hundred milliseconds to a few seconds later, a JSON reply comes back. Everything in this chapter (streaming, retries, rate limits, costs) is ordinary API engineering applied to this one, slightly unusual, endpoint.</p>
          <p>Every major provider has the same basic shape, even though the field names differ a little:</p>
          <ul>
            <li>An <b>endpoint</b>, such as <code>https://api.provider.com/v1/messages</code>.</li>
            <li>An <b>API key</b> sent in a header. It identifies your account and is billed for every token, so it lives on your server, never in a browser or mobile app.</li>
            <li>A <b>JSON body</b> that says which model to use, what to tell it and how much it may write.</li>
          </ul>
          <p>Providers ship <b>SDKs</b> (client libraries for Python, JavaScript and others) that build the HTTP request for you and add retries and types. Underneath, it is the same JSON.</p>`
      },
      {
        heading: 'The request body',
        html: `
          <p>A typical request body looks like this:</p>
          <pre class="w-code">{
  "model": "balanced-m",
  "max_tokens": 500,
  "system": "You are a support assistant for an online shop. Answer in two sentences.",
  "messages": [
    { "role": "user", "content": "Can I return unworn shoes?" }
  ]
}</pre>
          <table class="tbl">
            <tr><th>Field</th><th>What it is</th></tr>
            <tr><td><code>model</code></td><td>Which model (and often which version) to run. Pin an exact version in production so behaviour does not change under you.</td></tr>
            <tr><td><code>max_tokens</code></td><td>The most tokens the model may <b>write</b>. A safety cap on cost and time, not a target length. Some APIs require it.</td></tr>
            <tr><td><code>system</code></td><td>Instructions that frame the whole conversation: the role, the rules, the format. Some APIs put it in a separate field, others as the first message with role <code>system</code>.</td></tr>
            <tr><td><code>messages</code></td><td>The conversation so far, oldest first. Each has a <code>role</code> (<code>user</code> or <code>assistant</code>) and <code>content</code>.</td></tr>
          </table>
          <p>Optional fields control sampling (<code>temperature</code>, <code>top_p</code>), stop sequences, tools, structured output and streaming. The next lessons cover them.</p>`
      },
      {
        heading: 'The response',
        html: `
          <p>The reply is also JSON. Simplified:</p>
          <pre class="w-code">{
  "id": "msg_01H...",
  "model": "balanced-m",
  "content": [{ "type": "text", "text": "Yes, unworn shoes can be returned within 30 days." }],
  "stop_reason": "end_turn",
  "usage": { "input_tokens": 41, "output_tokens": 14 }
}</pre>
          <ul>
            <li><b>The content</b> is a list of blocks, because a reply can mix text with other things (tool calls, images, thinking). For plain chat you join the text blocks.</li>
            <li><b>The stop reason</b> says why the model stopped. <code>end_turn</code> (or <code>stop</code>) means it finished naturally. <code>max_tokens</code> (or <code>length</code>) means it was <b>cut off</b> by your limit, so the answer is incomplete. Others are a stop sequence, a tool call, or a refusal. Always check it.</li>
            <li><b>Usage</b> counts the input and output tokens you are billed for. Log it with every call; it is the raw data for your cost dashboard.</li>
            <li>The <b>id</b> identifies the call for support tickets and logs.</li>
          </ul>
          <p>The toy kit's <code>AI.chat</code> mirrors this in a flattened form: <code>{ text, stopReason, usage: { input, output } }</code>. Build a request and look at the reply in the widget.</p>`,
        examples: [
          {
            code: `const reply = await AI.chat({
  model: 'balanced-m',
  maxTokens: 500,
  system: 'Answer only from the documents. [RET-01] Unworn shoes can be returned within 30 days.',
  messages: [{ role: 'user', content: 'Can I return unworn shoes?' }]
});
console.log(reply.text);
console.log('stopped because:', reply.stopReason);
console.log('tokens in/out:', reply.usage.input, reply.usage.output);`
          }
        ]
      },
      {
        heading: 'Every call is stateless',
        html: `
          <p>The model keeps <b>nothing</b> between calls. If you send "What about boots?" on its own, the model has no idea you were talking about returns. A chat app works because <b>your code</b> stores the conversation and sends all of it again each turn:</p>
          <ol>
            <li>Turn 1: send <code>[user: "Can I return unworn shoes?"]</code>, receive the answer.</li>
            <li>Append the answer as an <code>assistant</code> message.</li>
            <li>Turn 2: send <code>[user, assistant, user: "What about boots?"]</code>.</li>
          </ol>
          <p>Three consequences every engineer must design for:</p>
          <ul>
            <li><b>Cost grows each turn</b>, because the whole history is input again. A 30-turn chat pays for turn 1 thirty times (prompt caching, Chapter 4, softens this).</li>
            <li><b>You own the memory.</b> Where the history lives (database, session), how long, and who can see it are your decisions, with privacy consequences.</li>
            <li><b>You can edit history.</b> Trim it, summarise it, remove a bad answer, or insert retrieved documents. That freedom is the basis of context engineering.</li>
          </ul>`,
        tip: 'Some providers offer server-side conversation state or "threads". They are a convenience that stores the same history for you; the model itself is still stateless.'
      },
      {
        heading: 'Keys, environments and where calls belong',
        html: `
          <ul>
            <li><b>Never ship the key to the client.</b> Anyone can read a key in a web page or app bundle and spend your money. The browser calls <b>your</b> server; your server calls the model.</li>
            <li><b>Keep keys in a secret store</b> or environment variables, separate keys per environment (development, staging, production) and per service, so you can rotate one without breaking everything.</li>
            <li><b>Set spending limits</b> in the provider console, and alerts. A bug in a loop can make thousands of calls a minute.</li>
            <li><b>Wrap the call</b> in one function in your code base (a "model client"). Logging, retries, timeouts, cost tracking and switching providers then happen in one place, which the rest of this chapter builds up.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Putting the API key in front-end code.',
      'Ignoring the stop reason, so truncated answers are shown as if complete.',
      'Expecting the model to remember the previous request.',
      'Using an unpinned model alias in production, so behaviour changes when the provider updates it.',
      'Not logging token usage, then being surprised by the bill.'
    ],
    recap: [
      'A hosted model is an HTTPS JSON API, called from your server with a secret key.',
      'The request names the model, the output limit, the system prompt and the message list.',
      'The response gives content blocks, a stop reason and token usage: check the stop reason, log the usage.',
      'Calls are stateless: your code stores and re-sends the conversation, so cost grows each turn.',
      'Wrap model calls in one client function so logging, retries and cost tracking live in one place.'
    ],
    exercises: [
      {
        id: 'cr-fields',
        kind: 'scenario',
        type: 'sort',
        title: 'Request or response?',
        instructions: '<p>Sort each field into where it appears.</p>',
        buckets: ['Request', 'Response'],
        items: [
          { text: 'model name', bucket: 'Request', why: 'You choose the model. (The response echoes it back too, but you set it here.)' },
          { text: 'max_tokens', bucket: 'Request', why: 'Your cap on how much the model may write.' },
          { text: 'system prompt', bucket: 'Request', why: 'Your instructions.' },
          { text: 'stop_reason', bucket: 'Response', why: 'Why generation ended.' },
          { text: 'usage (input and output tokens)', bucket: 'Response', why: 'What you are billed for.' },
          { text: 'messages with user and assistant roles', bucket: 'Request', why: 'The conversation you send.' },
          { text: 'content blocks', bucket: 'Response', why: 'The model\'s reply.' }
        ],
        hint: 'What do you decide, and what does the provider tell you?'
      },
      {
        id: 'cr-cutoff',
        kind: 'scenario',
        type: 'choice',
        title: 'The half-finished summary',
        instructions: '<p>Users report that some summaries end in the middle of a sentence. The logs show <code>stop_reason: "max_tokens"</code> on those calls. What is the right fix?</p>',
        options: [
          { text: 'Switch to a bigger model', why: 'The model is not the problem; your limit cut it off.' },
          { text: 'Raise max_tokens to a safe ceiling, ask for a shorter summary in the prompt, and handle max_tokens explicitly (retry or show "summary truncated")', why: 'Yes. The limit is a safety cap; set it with headroom, control length through the instructions, and never present a cut-off answer as complete.' },
          { text: 'Lower the temperature', why: 'Temperature does not change length limits.' },
          { text: 'Remove max_tokens entirely', why: 'Some APIs require it, and without a cap a runaway answer costs money and time.' }
        ],
        answer: 1,
        hint: 'The stop reason says who stopped the answer.'
      },
      {
        id: 'cr-turn',
        title: 'Keep the conversation going',
        instructions: `<p>Write <code>nextRequest(history, userText)</code>. <code>history</code> is an array of messages so far. Return a <b>new</b> request object <code>{ model: 'balanced-m', maxTokens: 300, system: SYSTEM, messages }</code> where <code>messages</code> is the history plus the new user message at the end. Do not change the <code>history</code> array you were given.</p>
          <p>Then write <code>afterReply(history, userText, reply)</code> that returns the new history: the old messages, the user message, and an <code>assistant</code> message with <code>reply.text</code>.</p>`,
        starter: `const SYSTEM = 'You are a helpful shop assistant.';

function nextRequest(history, userText) {
}

function afterReply(history, userText, reply) {
}

let history = [];
const req = nextRequest(history, 'Hello!');
const reply = await AI.chat(req);
history = afterReply(history, 'Hello!', reply);
console.log(history);`,
        solution: `const SYSTEM = 'You are a helpful shop assistant.';

function nextRequest(history, userText) {
  return {
    model: 'balanced-m',
    maxTokens: 300,
    system: SYSTEM,
    messages: [...history, { role: 'user', content: userText }]
  };
}

function afterReply(history, userText, reply) {
  return [...history, { role: 'user', content: userText }, { role: 'assistant', content: reply.text }];
}

let history = [];
const req = nextRequest(history, 'Hello!');
const reply = await AI.chat(req);
history = afterReply(history, 'Hello!', reply);
console.log(history);`,
        tests: `
          const h0 = [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello!' }];
          test('the request has the model, limit and system prompt', () => { const r = nextRequest([], 'x'); assertEqual([r.model, r.maxTokens, r.system], ['balanced-m', 300, SYSTEM]); });
          test('the new message goes last', () => assertEqual(nextRequest(h0, 'Boots?').messages, [...h0, { role: 'user', content: 'Boots?' }]));
          test('the history array is not changed', () => { nextRequest(h0, 'Boots?'); assertEqual(h0.length, 2); });
          test('afterReply adds the user and assistant turns', () => assertEqual(afterReply(h0, 'Boots?', { text: 'Yes.' }).slice(2), [{ role: 'user', content: 'Boots?' }, { role: 'assistant', content: 'Yes.' }]));
          test('afterReply does not change the old history', () => { afterReply(h0, 'a', { text: 'b' }); assertEqual(h0.length, 2); });
          test('it works with the real toy model', async () => { const r = await AI.chat(nextRequest([], 'Hello')); assertEqual(afterReply([], 'Hello', r).length, 2); });
        `,
        hint: 'Spread the old array into a new one: [...history, newMessage].'
      }
    ],
    quiz: [
      { q: 'Where should the model API key live?', options: ['In the web page', 'On your server or in a secret store', 'In the mobile app bundle', 'In the system prompt'], answer: 1, explain: 'Anything sent to a client can be read and abused.' },
      { q: 'What does max_tokens limit?', options: ['The input length', 'How many tokens the model may write', 'The number of messages', 'The price per token'], answer: 1, explain: 'It is a cap on output, not a target length.' },
      { q: 'stop_reason is "max_tokens". This means…', options: ['The answer is complete', 'The answer was cut off by your limit', 'The model refused', 'A tool was called'], answer: 1, explain: 'Handle it: retry with more room, or tell the user.' },
      { q: 'How does a chat app remember earlier turns?', options: ['The model remembers them', 'The app sends the whole history in each request', 'The API key stores them', 'It cannot'], answer: 1, explain: 'Calls are stateless.' },
      { q: 'Why does a long conversation cost more per turn?', options: ['Each turn re-sends all earlier messages as input', 'Providers charge a session fee', 'Later answers are longer', 'It does not'], answer: 0, explain: 'History is input every time.' },
      { q: 'Why pin an exact model version in production?', options: ['So behaviour does not change when the provider updates an alias', 'It is cheaper', 'It is faster', 'It is required by law'], answer: 0, explain: 'Upgrade on purpose, after running your evals.' }
    ],
    project: {
      id: 'cr-project',
      title: 'A model client with logging',
      instructions: `<p>Build the one function the rest of your app will use to call the model. Write <code>createClient(chat)</code> that takes a chat function (like <code>AI.chat</code>) and returns <code>{ ask, log }</code>:</p>
        <ol>
          <li><code>ask(system, messages, maxTokens = 400)</code> calls <code>chat({ model: 'balanced-m', system, messages, maxTokens })</code> and returns the reply text.</li>
          <li>If the reply's <code>stopReason</code> is <code>'max_tokens'</code>, return the text followed by <code>' […]'</code> so a cut-off answer is visible.</li>
          <li>Every call adds an entry to <code>log</code> (an array): <code>{ input, output, stopReason }</code> taken from the reply.</li>
        </ol>`,
      starter: `function createClient(chat) {
}

const client = createClient(AI.chat);
console.log(await client.ask('Be brief.', [{ role: 'user', content: 'Hello' }]));
console.log(await client.ask('Be brief.', [{ role: 'user', content: 'Hello' }], 3));
console.log(client.log);`,
      solution: `function createClient(chat) {
  const log = [];
  async function ask(system, messages, maxTokens = 400) {
    const reply = await chat({ model: 'balanced-m', system, messages, maxTokens });
    log.push({ input: reply.usage.input, output: reply.usage.output, stopReason: reply.stopReason });
    return reply.stopReason === 'max_tokens' ? reply.text + ' […]' : reply.text;
  }
  return { ask, log };
}

const client = createClient(AI.chat);
console.log(await client.ask('Be brief.', [{ role: 'user', content: 'Hello' }]));
console.log(await client.ask('Be brief.', [{ role: 'user', content: 'Hello' }], 3));
console.log(client.log);`,
      tests: `
        const msgs = [{ role: 'user', content: 'Hello' }];
        test('returns the reply text', async () => { const c = createClient(AI.chat); assertEqual(await c.ask('x', msgs), (await AI.chat({ messages: msgs })).text); });
        test('passes the request through', async () => { let seen; const c = createClient(async (r) => { seen = r; return { text: 'ok', stopReason: 'end', usage: { input: 1, output: 1 } }; }); await c.ask('S', msgs, 99); assertEqual(seen, { model: 'balanced-m', system: 'S', messages: msgs, maxTokens: 99 }); });
        test('default maxTokens is 400', async () => { let seen; const c = createClient(async (r) => { seen = r; return { text: 'ok', stopReason: 'end', usage: { input: 1, output: 1 } }; }); await c.ask('S', msgs); assertEqual(seen.maxTokens, 400); });
        test('marks cut-off answers', async () => { const c = createClient(AI.chat); const t = await c.ask('x', msgs, 3); assert(t.endsWith(' […]'), 'got ' + t); });
        test('logs every call', async () => { const c = createClient(AI.chat); await c.ask('x', msgs); await c.ask('x', msgs, 3); assertEqual(c.log.length, 2); assertEqual(c.log[1].stopReason, 'max_tokens'); assert(c.log[0].input > 0, 'input tokens logged'); });
      `,
      hint: 'Keep the log array in the closure, push to it inside ask, and return both.'
    }
  });
})();
