(function () {
  window.LESSONS.push({
    id: 'tokens-cost',
    title: 'Counting Tokens and Cost',
    summary: 'How a model bill is calculated, why output and history dominate it, counting tokens before you send, estimating the monthly cost of a feature, the discounts that change the picture (caching and batch), and budgets and alerts so a bug or a busy day never surprises you.',
    sections: [
      {
        heading: 'How the bill is calculated',
        html: `
          <p>Hosted models charge per token, with separate prices for input and output, quoted per <b>million</b> tokens:</p>
          <p class="w-formula">cost = input tokens × input price ÷ 1,000,000 + output tokens × output price ÷ 1,000,000</p>
          <p>Three facts shape almost every bill:</p>
          <ul>
            <li><b>Output costs more</b>, usually 3 to 8 times the input price, because each output token needs its own pass through the model.</li>
            <li><b>Input volume is usually bigger.</b> System prompts, documents and chat history are long; answers are short. So input often makes up most of the bill despite its lower price.</li>
            <li><b>Hidden tokens are billed too.</b> Reasoning models bill their thinking tokens as output, even when you never see them. Tool definitions, images and formatting overhead also count as input.</li>
          </ul>
          <p>The toy kit has <code>AI.cost(modelId, usage)</code>, which applies this formula with the prices in <code>AI.models</code>.</p>`,
        examples: [
          {
            code: `for (const id of ['frontier-xl', 'balanced-m', 'fast-s']) {
  const usage = { input: 3000, output: 400 };
  console.log(id.padEnd(12), '$' + AI.cost(id, usage).toFixed(5), 'per call');
}`
          }
        ]
      },
      {
        heading: 'Count before you send',
        html: `
          <p>Counting tokens <b>before</b> a call lets you check the request fits the context window, choose what to trim, and estimate cost. Options:</p>
          <ul>
            <li>The provider's <b>token-counting endpoint</b> or SDK function, which is exact for that model.</li>
            <li>The model's <b>tokenizer library</b>, run locally (Lesson 2.1).</li>
            <li>A <b>rough rule</b>: about 4 characters or 0.75 words per token for English. Fine for planning, not for fitting a request exactly. Other languages and code usually need more tokens.</li>
          </ul>
          <p>After the call, the <b>usage</b> field is the truth. Log it, and compare it with your estimates now and then.</p>`
      },
      {
        heading: 'Estimating a feature\'s monthly cost',
        html: `
          <p>Before you build, estimate. You need five numbers:</p>
          <ol>
            <li>Requests per month (users × uses per user).</li>
            <li>Average input tokens per request: system prompt + examples + retrieved documents + history + the user's message.</li>
            <li>Average output tokens per request (including thinking tokens for reasoning models).</li>
            <li>The model's prices.</li>
            <li>For chat: the average number of turns, because history grows each turn.</li>
          </ol>
          <p>Then multiply. Do it for two or three candidate models side by side; the difference is often 10 to 50 times. The calculator widget lets you try.</p>`,
        tip: 'Estimate the "busy month", not the average one, and add a margin. Usage of a good AI feature tends to grow faster than planned.'
      },
      {
        heading: 'The discounts that change the picture',
        html: `
          <table class="tbl">
            <tr><th>Discount</th><th>How it works</th><th>Typical saving</th></tr>
            <tr><td><b>Prompt caching</b></td><td>A long prefix that repeats across calls (system prompt, documents) is stored by the provider; later calls read it cheaply. Lesson 4.6 covers it.</td><td>Cached input tokens often cost about 10% of the normal price</td></tr>
            <tr><td><b>Batch API</b></td><td>Submit many requests to run within hours instead of seconds</td><td>Often about 50% off</td></tr>
            <tr><td><b>Smaller model</b></td><td>Use a small model where it passes your evaluation; route only hard cases to a large one (next lesson)</td><td>Often 5 to 20 times cheaper</td></tr>
            <tr><td><b>Shorter output</b></td><td>Ask for concise answers, set sensible max_tokens, use structured output instead of prose</td><td>Output is the expensive side</td></tr>
            <tr><td><b>Trimmed context</b></td><td>Send fewer, better documents; summarise history</td><td>Often the biggest lever of all</td></tr>
          </table>
          <p>Exact discounts vary by provider and change over time; check current pricing pages.</p>`
      },
      {
        heading: 'Budgets, attribution and alerts',
        html: `
          <ul>
            <li><b>Attribute every call</b>: log the feature, the user or tenant, the model and the usage. Without this you cannot answer "which feature costs the most?" or "which customer?".</li>
            <li><b>Per-user limits</b>: cap tokens or requests per user per day, so one heavy user, or a script abusing your free tier, cannot run up the bill.</li>
            <li><b>Provider spend limits and alerts</b>: set a monthly cap and alerts at, say, 50%, 80% and 100% of budget.</li>
            <li><b>Watch cost per successful task</b>, not just cost per call. A cheap model that needs three retries and a human fix may cost more overall.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Estimating cost from output only and forgetting the long input.',
      'Forgetting that chat history is re-sent and billed every turn.',
      'Ignoring thinking tokens, which are billed as output.',
      'No per-user limits, so one user or bot can run up a huge bill.',
      'Not tagging calls by feature, so nobody knows where the money goes.'
    ],
    recap: [
      'Cost = input tokens × input price + output tokens × output price, per million tokens.',
      'Output is pricier per token; input is usually larger in volume. Thinking tokens count as output.',
      'Count tokens before sending to fit the window and estimate cost; log actual usage after.',
      'Estimate monthly cost from requests, tokens per request and prices, and compare models side by side.',
      'Caching, batch, smaller models, shorter output and trimmed context are the main levers; attribute and cap spend.'
    ],
    exercises: [
      {
        id: 'tc-month',
        kind: 'estimate',
        title: 'A support assistant\'s bill',
        instructions: '<p>A support assistant handles <b>100,000</b> conversations a month. Each conversation averages <b>4 calls</b>. Each call sends <b>2,500</b> input tokens and receives <b>200</b> output tokens. The model costs <b>$1</b> per million input and <b>$5</b> per million output tokens. What is the monthly cost in dollars?</p>',
        answer: 1400,
        range: [1350, 1450],
        unit: 'dollars',
        steps: '400,000 calls. Input: 400,000 × 2,500 = 1,000M tokens × $1 = $1,000. Output: 400,000 × 200 = 80M × $5 = $400. Total <b>$1,400</b>.',
        hint: 'Calls first, then input and output separately.'
      },
      {
        id: 'tc-lever',
        kind: 'scenario',
        type: 'choice',
        title: 'Where to cut',
        instructions: '<p>A document Q&A feature sends a 12,000-token system prompt (the same product manual every time) plus a 100-token question, and gets a 150-token answer. The bill is too high. Which change saves the most?</p>',
        options: [
          { text: 'Ask for shorter answers', why: 'Output is only 150 tokens per call; there is little to save.' },
          { text: 'Cache the manual prefix, or better, retrieve only the relevant pages instead of the whole manual', why: 'Yes. Over 98% of the tokens are the repeated manual. Caching cuts its price sharply; retrieval removes most of it.' },
          { text: 'Lower the temperature', why: 'Temperature has no effect on cost.' },
          { text: 'Switch to streaming', why: 'Streaming changes perceived speed, not cost.' }
        ],
        answer: 1,
        hint: 'Where are most of the tokens?'
      },
      {
        id: 'tc-estimate',
        title: 'A cost estimator',
        instructions: `<p>Write <code>monthlyCost(modelId, { requests, inputTokens, outputTokens })</code> that returns the monthly cost in dollars, rounded to 2 decimals, using the prices in <code>AI.model(modelId)</code> (<code>inPrice</code> and <code>outPrice</code> per million tokens). Throw an <code>Error</code> for an unknown model.</p>
          <p>Then write <code>cheapestPassing(models, minQuality, workload)</code> that returns the id of the cheapest model in <code>models</code> (an array of ids) whose <code>quality</code> is at least <code>minQuality</code>, or <code>null</code> if none qualify.</p>`,
        starter: `function monthlyCost(modelId, { requests, inputTokens, outputTokens }) {
}

function cheapestPassing(models, minQuality, workload) {
}

const load = { requests: 200000, inputTokens: 1500, outputTokens: 300 };
for (const m of AI.models) console.log(m.id, monthlyCost(m.id, load));
console.log(cheapestPassing(AI.models.map((m) => m.id), 80, load));`,
        solution: `function monthlyCost(modelId, { requests, inputTokens, outputTokens }) {
  const m = AI.model(modelId);
  if (!m) throw new Error('unknown model: ' + modelId);
  const dollars = (requests * inputTokens * m.inPrice + requests * outputTokens * m.outPrice) / 1e6;
  return Math.round(dollars * 100) / 100;
}

function cheapestPassing(models, minQuality, workload) {
  let best = null, bestCost = Infinity;
  for (const id of models) {
    const m = AI.model(id);
    if (!m || m.quality < minQuality) continue;
    const c = monthlyCost(id, workload);
    if (c < bestCost) { best = id; bestCost = c; }
  }
  return best;
}

const load = { requests: 200000, inputTokens: 1500, outputTokens: 300 };
for (const m of AI.models) console.log(m.id, monthlyCost(m.id, load));
console.log(cheapestPassing(AI.models.map((m) => m.id), 80, load));`,
        tests: `
          const load = { requests: 200000, inputTokens: 1500, outputTokens: 300 };
          const ids = AI.models.map((m) => m.id);
          test('balanced-m costs $600', () => assertEqual(monthlyCost('balanced-m', load), 600));
          test('frontier-xl costs $3,000', () => assertEqual(monthlyCost('frontier-xl', load), 3000));
          test('rounds to cents', () => assertEqual(monthlyCost('open-8b', { requests: 1000, inputTokens: 1000, outputTokens: 100 }), 0.06));
          test('unknown model throws', () => assertThrows(() => monthlyCost('nope', load)));
          test('cheapest with quality 80+ is open-70b', () => assertEqual(cheapestPassing(ids, 80, load), 'open-70b'));
          test('cheapest with quality 90+ is frontier-xl', () => assertEqual(cheapestPassing(ids, 90, load), 'frontier-xl'));
          test('null when nothing qualifies', () => assertEqual(cheapestPassing(ids, 99, load), null));
        `,
        hint: 'Requests × tokens × price ÷ 1e6, for input and output; round with Math.round(x * 100) / 100.'
      }
    ],
    quiz: [
      { q: 'Prices are usually quoted per…', options: ['Million tokens', 'Request', 'Character', 'Hour'], answer: 0, explain: 'Separate input and output prices per million tokens.' },
      { q: 'Why can input dominate the bill even though output is pricier?', options: ['Input volume (prompt, documents, history) is usually far larger', 'Input is billed twice', 'Output is free', 'It cannot'], answer: 0, explain: 'Volume beats unit price.' },
      { q: 'Thinking tokens from a reasoning model are…', options: ['Usually billed as output tokens', 'Free', 'Billed as input', 'Not counted at all'], answer: 0, explain: 'You pay for them even if you do not see them.' },
      { q: '10M input tokens at $2/M plus 1M output at $10/M costs…', options: ['$30', '$12', '$120', '$300'], answer: 0, explain: '$20 + $10.' },
      { q: 'A batch API typically gives…', options: ['A discount in exchange for slower turnaround', 'Faster answers', 'Better quality', 'A bigger context window'], answer: 0, explain: 'Often about half price for jobs that can wait hours.' },
      { q: 'Why tag each call with the feature and user?', options: ['To see what costs the most and set limits', 'The API requires it', 'It lowers prices', 'It improves answers'], answer: 0, explain: 'Attribution makes cost manageable.' }
    ],
    project: {
      id: 'tc-project',
      title: 'A budget guard',
      instructions: `<p>Write <code>createBudget({ dailyLimitUsd, perUserTokens })</code> that returns an object with two methods:</p>
        <ul>
          <li><code>check(userId, modelId, estimatedTokens)</code> returns <code>{ ok: true }</code>, or <code>{ ok: false, reason }</code> with reason <code>'user limit'</code> if the user's tokens today plus <code>estimatedTokens</code> would exceed <code>perUserTokens</code>, or <code>'daily budget'</code> if total spend today has already reached <code>dailyLimitUsd</code>. Check the daily budget first.</li>
          <li><code>record(userId, modelId, usage)</code> adds the call: the user's tokens grow by <code>usage.input + usage.output</code>, and spend grows by <code>AI.cost(modelId, usage)</code>. It returns the total spend so far.</li>
        </ul>`,
      starter: `function createBudget({ dailyLimitUsd, perUserTokens }) {
}

const budget = createBudget({ dailyLimitUsd: 0.01, perUserTokens: 5000 });
console.log(budget.check('ana', 'balanced-m', 3000));
console.log(budget.record('ana', 'balanced-m', { input: 2500, output: 500 }));
console.log(budget.check('ana', 'balanced-m', 3000));`,
      solution: `function createBudget({ dailyLimitUsd, perUserTokens }) {
  const used = {};
  let spend = 0;
  return {
    check(userId, modelId, estimatedTokens) {
      if (spend >= dailyLimitUsd) return { ok: false, reason: 'daily budget' };
      if ((used[userId] || 0) + estimatedTokens > perUserTokens) return { ok: false, reason: 'user limit' };
      return { ok: true };
    },
    record(userId, modelId, usage) {
      used[userId] = (used[userId] || 0) + usage.input + usage.output;
      spend += AI.cost(modelId, usage);
      return spend;
    }
  };
}

const budget = createBudget({ dailyLimitUsd: 0.01, perUserTokens: 5000 });
console.log(budget.check('ana', 'balanced-m', 3000));
console.log(budget.record('ana', 'balanced-m', { input: 2500, output: 500 }));
console.log(budget.check('ana', 'balanced-m', 3000));`,
      tests: `
        test('allows a first call', () => assertEqual(createBudget({ dailyLimitUsd: 1, perUserTokens: 5000 }).check('a', 'balanced-m', 3000), { ok: true }));
        test('records spend with AI.cost', () => { const b = createBudget({ dailyLimitUsd: 1, perUserTokens: 5000 }); assert(Math.abs(b.record('a', 'balanced-m', { input: 2500, output: 500 }) - 0.005) < 1e-9, 'expected $0.005'); });
        test('blocks a user over their token limit', () => { const b = createBudget({ dailyLimitUsd: 1, perUserTokens: 5000 }); b.record('a', 'balanced-m', { input: 2500, output: 500 }); assertEqual(b.check('a', 'balanced-m', 3000), { ok: false, reason: 'user limit' }); });
        test('other users are not affected', () => { const b = createBudget({ dailyLimitUsd: 1, perUserTokens: 5000 }); b.record('a', 'balanced-m', { input: 2500, output: 500 }); assertEqual(b.check('b', 'balanced-m', 3000), { ok: true }); });
        test('blocks everyone once the daily budget is spent', () => { const b = createBudget({ dailyLimitUsd: 0.01, perUserTokens: 1e9 }); b.record('a', 'frontier-xl', { input: 1000, output: 400 }); assertEqual(b.check('z', 'fast-s', 10), { ok: false, reason: 'daily budget' }); });
        test('the daily budget is checked first', () => { const b = createBudget({ dailyLimitUsd: 0.001, perUserTokens: 100 }); b.record('a', 'balanced-m', { input: 1000, output: 100 }); assertEqual(b.check('a', 'balanced-m', 1000).reason, 'daily budget'); });
      `,
      hint: 'Keep a map of tokens per user and one running spend number in the closure.'
    }
  });
})();
