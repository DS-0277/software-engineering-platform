(function () {
  window.LESSONS.push({
    id: 'adapters-routing',
    title: 'Provider Adapters and Model Routing',
    summary: 'Keeping your code independent of any one provider with a small adapter layer, the differences adapters must hide, gateways and OpenAI-compatible APIs, and routing: sending each request to the cheapest model that can handle it, with cascades, fallbacks and per-feature configuration.',
    sections: [
      {
        heading: 'Why not call the SDK everywhere?',
        html: `
          <figure class="ai-cover"><img src="images/oak-routing.jpg" alt="Oak and ceramic pieces arranged along branching paths."><figcaption>One way in, several ways out: an adapter layer decides which model answers.</figcaption></figure>
          <p>It is tempting to call a provider's SDK directly wherever you need a model. Six months later, you want to try a cheaper model from another lab, or a provider has an outage, or legal asks for all European traffic to go to a European region. Now the SDK is in forty files.</p>
          <p>The fix is the same as for databases and payment providers: an <b>adapter layer</b>. Your app calls one internal interface, such as <code>complete({ system, messages, maxTokens })</code>, and a small adapter per provider translates it to that provider's API and translates the answer back into your own shape.</p>
          <p>This is the "model client" from Lesson 3.1, grown up. Logging, retries, cost tracking, budgets and routing all live behind it.</p>`
      },
      {
        heading: 'What adapters must hide',
        html: `
          <p>The big providers have converged on similar ideas but differ in the details:</p>
          <table class="tbl">
            <tr><th>Difference</th><th>Examples</th></tr>
            <tr><td>Where the system prompt goes</td><td>A separate <code>system</code> field, or a first message with role <code>system</code> (or <code>developer</code>)</td></tr>
            <tr><td>Field names</td><td><code>max_tokens</code> / <code>max_output_tokens</code> / <code>maxOutputTokens</code>; <code>stop</code> / <code>stop_sequences</code></td></tr>
            <tr><td>Response shape</td><td>A list of content blocks, or a list of "choices" with a message, or "candidates" with "parts"</td></tr>
            <tr><td>Stop reasons</td><td><code>end_turn</code> / <code>stop</code> / <code>STOP</code>; <code>max_tokens</code> / <code>length</code> / <code>MAX_TOKENS</code></td></tr>
            <tr><td>Usage names</td><td><code>input_tokens</code> / <code>prompt_tokens</code>; <code>output_tokens</code> / <code>completion_tokens</code></td></tr>
            <tr><td>Features</td><td>Tool calling formats, structured output options, caching controls, streaming event names, image input formats</td></tr>
          </table>
          <p>Your adapter maps all of these to <b>your</b> names, for example always <code>{ text, stopReason: 'end' | 'max_tokens' | 'stop_sequence', usage: { input, output } }</code>. The widget shows one request translated two ways.</p>`,
        tip: 'Keep your internal interface small. Hide only what you use; adding a feature later is easy, but a giant abstraction over every provider\'s every option is a project of its own.'
      },
      {
        heading: 'Gateways and compatible APIs',
        html: `
          <p>You do not always need to write adapters yourself:</p>
          <ul>
            <li><b>OpenAI-compatible endpoints.</b> Many providers and open-model hosts accept the same request format as OpenAI\'s chat API, so one client works with all of them by changing the base URL and key. Compatibility is usually good for basic chat and partial for advanced features.</li>
            <li><b>LLM gateways</b> (open-source proxies or hosted services) sit between your app and many providers. They offer one API, central keys, logging, caching, rate limiting, fallbacks and spend tracking.</li>
            <li><b>Framework abstractions</b> in agent and RAG libraries do the same inside your code.</li>
          </ul>
          <p>Each adds a dependency and can lag behind new provider features. A thin adapter of your own plus, at scale, a gateway is a common combination.</p>`
      },
      {
        heading: 'Routing: the right model for each request',
        html: `
          <p>Once calls go through one place, you can <b>route</b>: choose a model per request instead of per app. Common patterns:</p>
          <ul>
            <li><b>Per-feature configuration.</b> The simplest and most common: classification uses a small model, the main assistant a mid-size one, the monthly report a frontier reasoning model. Stored in config, not code.</li>
            <li><b>Rule-based routing.</b> Long documents go to a model with a big context window; requests with images to a vision model; EU users to an EU region; free-tier users to a cheaper model.</li>
            <li><b>Classifier routing.</b> A small, fast model (or a simple classifier) labels each request "easy" or "hard" first, and hard ones go to the big model.</li>
            <li><b>Cascades.</b> Try the cheap model first; if a check fails (invalid JSON, low confidence, a failed test), escalate to a bigger model. Most requests stop at the cheap step.</li>
            <li><b>Fallbacks</b> (Lesson 3.4). If the chosen model is down or overloaded, use the next one in the list.</li>
          </ul>
          <p>The 3D scene below sends requests through a router. Watch easy ones take the fast lane and hard ones go to the large model.</p>`
      },
      {
        heading: 'Routing safely',
        html: `
          <ul>
            <li><b>Evaluate every route.</b> A request routed to the small model must meet your quality bar on that kind of request. Run your evaluation set per model and per route.</li>
            <li><b>Prompts are not perfectly portable.</b> A prompt tuned for one model may behave differently on another. Keep a prompt version per model family if needed, and test both.</li>
            <li><b>Log the route</b> with each call, so you can see what share goes where and what it costs.</li>
            <li><b>Watch the router\'s own cost and latency.</b> A classifier call before every request adds both; it must save more than it costs.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Calling one provider\'s SDK directly from all over the code base.',
      'Building a giant abstraction over every option of every provider.',
      'Assuming a prompt works the same on every model after switching.',
      'Routing to a cheap model without evaluating it on that kind of request.',
      'A router that costs more time and money than it saves.'
    ],
    recap: [
      'Put an adapter layer between your app and model providers: one internal interface, one adapter per provider.',
      'Adapters hide differences in system prompt placement, field names, response shapes, stop reasons and usage names.',
      'OpenAI-compatible endpoints and gateways reduce the work, at the cost of a dependency.',
      'Route per feature, by rules, by a classifier, or as a cascade, with fallbacks for outages.',
      'Evaluate each route, keep prompts per model family if needed, and log which route served each call.'
    ],
    exercises: [
      {
        id: 'ar-route',
        kind: 'scenario',
        type: 'sort',
        title: 'Which model for which job?',
        instructions: '<p>A product has three configured models: <b>small</b> (fast, cheap), <b>mid</b> (balanced) and <b>large reasoning</b> (slow, expensive, best on hard problems). Route each feature.</p>',
        buckets: ['small', 'mid', 'large reasoning'],
        items: [
          { text: 'Label incoming emails as billing / delivery / returns / other', bucket: 'small', why: 'Simple classification; validate the label in code.' },
          { text: 'The everyday customer chat assistant', bucket: 'mid', why: 'Good quality at a sustainable price and speed.' },
          { text: 'Analysing a 40-page contract for unusual risks once a week', bucket: 'large reasoning', why: 'Rare, high value, hard: quality matters more than cost.' },
          { text: 'Suggesting a title for a support ticket', bucket: 'small', why: 'Short, low risk.' },
          { text: 'Planning a multi-step data migration and writing the SQL', bucket: 'large reasoning', why: 'Multi-step reasoning and code, where mistakes are costly.' },
          { text: 'Summarising a chat for the human agent taking over', bucket: 'mid', why: 'Needs good comprehension, runs often.' }
        ],
        hint: 'How hard, how frequent, and how costly a mistake is.'
      },
      {
        id: 'ar-cascade',
        kind: 'estimate',
        title: 'Is the cascade worth it?',
        instructions: '<p>Each request costs <b>$0.001</b> on the small model and <b>$0.02</b> on the large one. In a cascade, every request tries the small model first; <b>15%</b> fail a check and are re-run on the large model. What is the average cost per request in dollars (to 4 decimal places)?</p>',
        answer: 0.004,
        range: [0.0039, 0.0041],
        unit: 'dollars',
        steps: 'Every request pays $0.001. 15% also pay $0.02: 0.15 × 0.02 = $0.003. Total <b>$0.004</b>, a fifth of sending everything to the large model.',
        hint: 'Everyone pays the small cost; some also pay the large cost.'
      },
      {
        id: 'ar-adapter',
        title: 'Two adapters, one interface',
        instructions: `<p>Your app uses requests like <code>{ system, messages, maxTokens }</code> and wants replies like <code>{ text, stopReason, usage: { input, output } }</code> with <code>stopReason</code> one of <code>'end'</code>, <code>'max_tokens'</code>.</p>
          <p>Write two adapters:</p>
          <ul>
            <li><code>toBlocksApi(req)</code> → <code>{ system, messages, max_tokens }</code>, and <code>fromBlocksApi(res)</code> where <code>res</code> looks like <code>{ content: [{ type: 'text', text }], stop_reason: 'end_turn' | 'max_tokens', usage: { input_tokens, output_tokens } }</code>. Join all text blocks.</li>
            <li><code>toChoicesApi(req)</code> → <code>{ messages: [{ role: 'system', content: system }, ...messages], max_tokens }</code>, and <code>fromChoicesApi(res)</code> where <code>res</code> looks like <code>{ choices: [{ message: { content }, finish_reason: 'stop' | 'length' }], usage: { prompt_tokens, completion_tokens } }</code>.</li>
          </ul>`,
        starter: `function toBlocksApi(req) {}
function fromBlocksApi(res) {}
function toChoicesApi(req) {}
function fromChoicesApi(res) {}

const req = { system: 'Be brief.', messages: [{ role: 'user', content: 'Hi' }], maxTokens: 100 };
console.log(toBlocksApi(req));
console.log(toChoicesApi(req));
console.log(fromChoicesApi({ choices: [{ message: { content: 'Hello!' }, finish_reason: 'stop' }], usage: { prompt_tokens: 9, completion_tokens: 2 } }));`,
        solution: `function toBlocksApi(req) {
  return { system: req.system, messages: req.messages, max_tokens: req.maxTokens };
}
function fromBlocksApi(res) {
  return {
    text: res.content.filter((b) => b.type === 'text').map((b) => b.text).join(''),
    stopReason: res.stop_reason === 'max_tokens' ? 'max_tokens' : 'end',
    usage: { input: res.usage.input_tokens, output: res.usage.output_tokens }
  };
}
function toChoicesApi(req) {
  return { messages: [{ role: 'system', content: req.system }, ...req.messages], max_tokens: req.maxTokens };
}
function fromChoicesApi(res) {
  const c = res.choices[0];
  return {
    text: c.message.content,
    stopReason: c.finish_reason === 'length' ? 'max_tokens' : 'end',
    usage: { input: res.usage.prompt_tokens, output: res.usage.completion_tokens }
  };
}

const req = { system: 'Be brief.', messages: [{ role: 'user', content: 'Hi' }], maxTokens: 100 };
console.log(toBlocksApi(req));
console.log(toChoicesApi(req));
console.log(fromChoicesApi({ choices: [{ message: { content: 'Hello!' }, finish_reason: 'stop' }], usage: { prompt_tokens: 9, completion_tokens: 2 } }));`,
        tests: `
          const req = { system: 'Be brief.', messages: [{ role: 'user', content: 'Hi' }], maxTokens: 100 };
          test('blocks request', () => assertEqual(toBlocksApi(req), { system: 'Be brief.', messages: req.messages, max_tokens: 100 }));
          test('choices request puts the system prompt first', () => assertEqual(toChoicesApi(req), { messages: [{ role: 'system', content: 'Be brief.' }, { role: 'user', content: 'Hi' }], max_tokens: 100 }));
          test('choices request does not change the input', () => { toChoicesApi(req); assertEqual(req.messages.length, 1); });
          test('blocks response joins text blocks', () => assertEqual(fromBlocksApi({ content: [{ type: 'text', text: 'Hel' }, { type: 'thinking', thinking: '…' }, { type: 'text', text: 'lo' }], stop_reason: 'end_turn', usage: { input_tokens: 5, output_tokens: 2 } }), { text: 'Hello', stopReason: 'end', usage: { input: 5, output: 2 } }));
          test('blocks max_tokens', () => assertEqual(fromBlocksApi({ content: [{ type: 'text', text: 'x' }], stop_reason: 'max_tokens', usage: { input_tokens: 1, output_tokens: 1 } }).stopReason, 'max_tokens'));
          test('choices response', () => assertEqual(fromChoicesApi({ choices: [{ message: { content: 'Hi!' }, finish_reason: 'length' }], usage: { prompt_tokens: 9, completion_tokens: 2 } }), { text: 'Hi!', stopReason: 'max_tokens', usage: { input: 9, output: 2 } }));
        `,
        hint: 'Each function is a small object literal that renames fields.'
      }
    ],
    quiz: [
      { q: 'What is the main benefit of an adapter layer?', options: ['You can switch or mix providers without changing the rest of the app', 'Faster tokens', 'Lower prices automatically', 'Better answers'], answer: 0, explain: 'The rest of the code talks to one interface.' },
      { q: 'Which is a typical provider difference an adapter hides?', options: ['Where the system prompt goes and what usage fields are called', 'The laws of physics', 'Your database schema', 'The user\'s browser'], answer: 0, explain: 'Field names and shapes differ.' },
      { q: 'An "OpenAI-compatible" endpoint means…', options: ['It accepts the same request format, so one client works by changing the base URL', 'It is run by OpenAI', 'It is free', 'It supports every feature identically'], answer: 0, explain: 'Basic chat is usually compatible; advanced features vary.' },
      { q: 'In a cascade, what decides whether to escalate?', options: ['A check on the cheap model\'s output (validation, confidence, tests)', 'A coin flip', 'The time of day', 'The user\'s name'], answer: 0, explain: 'Escalate only when the cheap answer fails a check.' },
      { q: 'Before routing a feature to a small model, you should…', options: ['Run your evaluation set on that model for that feature', 'Raise its temperature', 'Remove the system prompt', 'Turn off logging'], answer: 0, explain: 'Every route must meet the quality bar.' },
      { q: 'Why log the route of each call?', options: ['To see traffic share, quality and cost per model', 'It is required by the API', 'To speed up calls', 'To reduce tokens'], answer: 0, explain: 'You cannot tune what you cannot see.' }
    ],
    project: {
      id: 'ar-project',
      title: 'A routing model client',
      instructions: `<p>Build a small router on top of the toy kit. Write <code>createRouter(config)</code> returning <code>{ complete, log }</code>, where <code>config</code> maps features to model lists, for example <code>{ classify: ['fast-s'], chat: ['balanced-m', 'fast-s'], report: ['frontier-xl', 'balanced-m'] }</code>.</p>
        <p><code>complete(feature, req, opts = {})</code>:</p>
        <ol>
          <li>Throws <code>Error('unknown feature')</code> if the feature is not in config.</li>
          <li>Builds the model list. If <code>opts.longContext</code> is a number, drop models whose <code>AI.model(id).context</code> is smaller than it.</li>
          <li>Tries the models in order with <code>opts.chat || AI.chat</code>, passing <code>{ ...req, model: id }</code>. On a retryable error (<code>err.retryable === true</code>), go on to the next model; any other error is thrown.</li>
          <li>On success, pushes <code>{ feature, model, cost }</code> to <code>log</code> (cost from <code>AI.cost(model, reply.usage)</code>) and returns <code>{ text: reply.text, model }</code>.</li>
          <li>If no model is left, throws <code>Error('no model available')</code>.</li>
        </ol>`,
      starter: `function createRouter(config) {
}

const router = createRouter({ classify: ['fast-s'], chat: ['balanced-m', 'fast-s'], report: ['frontier-xl', 'balanced-m'] });
const req = { messages: [{ role: 'user', content: 'Hello' }] };
console.log(await router.complete('chat', req));
console.log(await router.complete('chat', req, { chat: AI.flaky(['529']) }));
console.log(await router.complete('report', req, { longContext: 500000 }));
console.log(router.log);`,
      solution: `function createRouter(config) {
  const log = [];
  async function complete(feature, req, opts = {}) {
    if (!config[feature]) throw new Error('unknown feature');
    let models = config[feature];
    if (typeof opts.longContext === 'number') models = models.filter((id) => AI.model(id).context >= opts.longContext);
    const chat = opts.chat || AI.chat;
    for (const id of models) {
      try {
        const reply = await chat({ ...req, model: id });
        log.push({ feature, model: id, cost: AI.cost(id, reply.usage) });
        return { text: reply.text, model: id };
      } catch (err) {
        if (err.retryable !== true) throw err;
      }
    }
    throw new Error('no model available');
  }
  return { complete, log };
}

const router = createRouter({ classify: ['fast-s'], chat: ['balanced-m', 'fast-s'], report: ['frontier-xl', 'balanced-m'] });
const req = { messages: [{ role: 'user', content: 'Hello' }] };
console.log(await router.complete('chat', req));
console.log(await router.complete('chat', req, { chat: AI.flaky(['529']) }));
console.log(await router.complete('report', req, { longContext: 500000 }));
console.log(router.log);`,
      tests: `
        const cfg = { classify: ['fast-s'], chat: ['balanced-m', 'fast-s'], report: ['frontier-xl', 'balanced-m'] };
        const req = { messages: [{ role: 'user', content: 'Hello' }] };
        test('uses the first model for the feature', async () => assertEqual((await createRouter(cfg).complete('chat', req)).model, 'balanced-m'));
        test('passes the model in the request', async () => { let seen; const r = createRouter(cfg); await r.complete('classify', req, { chat: async (q) => { seen = q; return AI.chat(q); } }); assertEqual(seen.model, 'fast-s'); });
        test('falls back on a retryable error', async () => assertEqual((await createRouter(cfg).complete('chat', req, { chat: AI.flaky(['529']) })).model, 'fast-s'));
        test('a bad request is thrown, not retried', async () => assertRejects(() => createRouter(cfg).complete('chat', req, { chat: AI.flaky(['400']) })));
        test('longContext filters small windows', async () => { const r = createRouter(cfg); assertEqual((await r.complete('report', req, { longContext: 500000 })).model, 'frontier-xl'); await assertRejects(() => r.complete('chat', req, { longContext: 500000 }), 'no model available'); });
        test('unknown feature throws', async () => assertRejects(() => createRouter(cfg).complete('poem', req), 'unknown feature'));
        test('logs feature, model and cost', async () => { const r = createRouter(cfg); await r.complete('chat', req); assertEqual([r.log[0].feature, r.log[0].model], ['chat', 'balanced-m']); assert(r.log[0].cost > 0, 'cost recorded'); });
      `,
      hint: 'Filter the list, loop with try/catch, and remember to push to the log before returning.'
    }
  });
})();
