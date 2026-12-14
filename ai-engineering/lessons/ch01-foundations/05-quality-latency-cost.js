(function () {
  var calc = `// time = time to first token + output tokens ÷ speed
function latencyMs(model, outputTokens) {
  return model.ttftMs + (outputTokens / model.speed) * 1000;
}
// cost = tokens × price per million
function costUsd(model, inputTokens, outputTokens) {
  return (inputTokens * model.inPrice + outputTokens * model.outPrice) / 1e6;
}`;

  window.LESSONS.push({
    id: 'quality-latency-cost',
    title: 'Quality, Latency and Cost',
    summary: 'Every AI feature trades quality against speed and money. Where the time goes in a model call (time to first token and output speed), where the money goes (input and output tokens, multiplied by calls), the levers that move each one, and how to set budgets.',
    sections: [
      {
        heading: 'The triangle',
        html: `
          <p>Every AI feature balances three things:</p>
          <ul>
            <li><b>Quality:</b> how often the output is right, useful and safe.</li>
            <li><b>Latency:</b> how long the user waits.</li>
            <li><b>Cost:</b> how much each request costs you.</li>
          </ul>
          <p>Improving one usually hurts another. A bigger model raises quality and raises latency and cost. Sending more documents helps the model answer, and every extra token costs money and time. A reasoning model thinks longer and gets harder questions right, but the user waits. The art is finding the cheapest, fastest setup that clears your quality bar, and knowing which levers to pull when you miss a target.</p>
          <p>Play with the lab below: change the model, the prompt size and the answer length, and watch the three numbers move.</p>`
      },
      {
        heading: 'Where the time goes',
        html: `
          <p>A model call has two phases, and they have very different speeds:</p>
          <ol>
            <li><b>Reading the input (prefill).</b> The model processes all input tokens at once, in parallel. This is fast per token, but a huge prompt still takes a while. Together with network and queueing time, this gives the <b>time to first token (TTFT)</b>: typically a few hundred milliseconds to a couple of seconds.</li>
            <li><b>Writing the output (decoding).</b> The model produces output <b>one token at a time</b>, each depending on the previous ones. Speed is measured in <b>output tokens per second</b>: roughly 30 to 300 depending on the model and provider.</li>
          </ol>
          <p>So, approximately:</p>
          <pre class="code-block">total time ≈ time to first token + output tokens ÷ tokens per second</pre>
          <p>The consequence surprises many people: <b>output length dominates latency</b>. A model at 60 tokens per second takes about 8 seconds to write 500 tokens, no matter how short the question. Asking for a shorter answer is often the single biggest speed-up. Reasoning models add their hidden "thinking" tokens to the output, which is why they feel slow.</p>
          <p><b>Streaming</b> (showing tokens as they arrive) does not make the answer finish sooner, but users see progress after the first token, so the wait feels much shorter. For chat interfaces, TTFT matters more for how fast it <i>feels</i>; total time matters when another program waits for the full result.</p>`
      },
      {
        heading: 'Where the money goes',
        html: `
          <pre class="code-block">cost per call = input tokens × input price + output tokens × output price</pre>
          <p>(Prices are quoted per million tokens, so divide by 1,000,000.) Three things make real bills bigger than people expect:</p>
          <ul>
            <li><b>Input is the bulk of tokens.</b> System prompts, examples, retrieved documents and chat history are re-sent <b>on every call</b>. A 4,000-token prompt on a short question costs far more than the question.</li>
            <li><b>Output is expensive per token.</b> Usually 3 to 8 times the input price.</li>
            <li><b>Calls multiply.</b> One user action can trigger several model calls: a classification, a retrieval rewrite, the answer, a safety check. Agents (Chapter 8) may make 10 or 50 calls per task.</li>
          </ul>
          <p>A useful habit is to compute <b>cost per user action</b> and <b>cost per month</b> early, and to put both on a dashboard once you launch.</p>`,
        examples: [
          {
            code: calc + `

const m = AI.model('balanced-m');
console.log('one answer of 300 tokens:', Math.round(latencyMs(m, 300)), 'ms');
console.log('one answer of 30 tokens: ', Math.round(latencyMs(m, 30)), 'ms');

// a chat turn: 3,000 input tokens (instructions + documents + history), 300 output
const perTurn = costUsd(m, 3000, 300);
console.log('per turn: $' + perTurn.toFixed(4));
console.log('per month (50,000 users × 20 turns): $' + Math.round(perTurn * 50000 * 20));`
          }
        ]
      },
      {
        heading: 'The levers',
        html: `
          <table class="tbl">
            <tr><th>Lever</th><th>Quality</th><th>Latency</th><th>Cost</th><th>Notes</th></tr>
            <tr><td><b>Smaller model</b></td><td>↓ sometimes</td><td>↓↓</td><td>↓↓</td><td>Test it: often no loss on simple tasks</td></tr>
            <tr><td><b>Shorter answers</b> (ask for brevity, cap max tokens)</td><td>= or ↓</td><td>↓↓</td><td>↓</td><td>Output dominates latency</td></tr>
            <tr><td><b>Shorter prompt</b> (fewer, better documents)</td><td>= or ↑</td><td>↓</td><td>↓↓</td><td>Irrelevant context can also hurt quality</td></tr>
            <tr><td><b>Prompt caching</b></td><td>=</td><td>↓</td><td>↓↓</td><td>Providers discount a repeated prompt prefix (Chapter 4)</td></tr>
            <tr><td><b>Routing</b> (easy requests → small model)</td><td>=</td><td>↓</td><td>↓↓</td><td>Needs a way to tell easy from hard</td></tr>
            <tr><td><b>Streaming</b></td><td>=</td><td>feels ↓↓</td><td>=</td><td>Perceived speed only</td></tr>
            <tr><td><b>Caching whole answers</b></td><td>=</td><td>↓↓↓</td><td>↓↓↓</td><td>For repeated questions only</td></tr>
            <tr><td><b>Batch processing</b></td><td>=</td><td>↑↑ (hours)</td><td>↓ (often half price)</td><td>For work nobody waits for</td></tr>
            <tr><td><b>Reasoning / bigger model</b></td><td>↑</td><td>↑↑</td><td>↑↑</td><td>Use only where needed</td></tr>
          </table>
          <p>Notice that several levers cut cost and latency <b>without</b> hurting quality. Always try those first.</p>`,
        tip: 'Measure before you optimise: log input tokens, output tokens, TTFT and total time for every call. Most surprises show up in the first day of logs.'
      },
      {
        heading: 'Budgets',
        html: `
          <p>Mature teams set explicit budgets per feature, the same way they set performance budgets for web pages:</p>
          <ul>
            <li><b>Latency budget:</b> "95% of answers start within 1 second and finish within 6 seconds."</li>
            <li><b>Cost budget:</b> "Under $0.01 per conversation turn on average; alert if a single request costs more than $0.20."</li>
            <li><b>Token budget:</b> "System prompt under 1,500 tokens; at most 4 documents; answers capped at 400 tokens."</li>
          </ul>
          <p>Budgets turn vague worries ("is this getting expensive?") into checks you can automate. They also make trade-offs explicit: if the team wants a reasoning model for better answers, the budget conversation happens before launch, not when the invoice arrives.</p>`
      }
    ],
    mistakes: [
      'Optimising the prompt length while the model writes 800-token answers: output usually dominates latency.',
      'Estimating cost from the user\'s question alone and forgetting the system prompt, documents and history sent on every call.',
      'Counting one model call per user action when the feature actually makes four.',
      'Using a reasoning model everywhere because it scored best, then discovering 20-second waits.',
      'Having no per-request cost limit, so one runaway loop costs hundreds of dollars.'
    ],
    recap: [
      'Quality, latency and cost trade against each other; aim for the cheapest, fastest setup that clears the quality bar.',
      'Total time ≈ time to first token + output tokens ÷ tokens per second. Output length dominates.',
      'Cost = input tokens × input price + output tokens × output price, multiplied by calls per user action.',
      'Shorter outputs, smaller models, caching and routing often cut cost and latency without hurting quality.',
      'Set explicit latency, cost and token budgets, and log the numbers for every call.'
    ],
    exercises: [
      {
        id: 'qlc-latency',
        kind: 'estimate',
        title: 'How long does the user wait?',
        instructions: '<p>A model has a time to first token of <b>500 ms</b> and writes <b>100 tokens per second</b>. How many seconds until a <b>600-token</b> answer is complete?</p>',
        answer: 6.5,
        range: [6.4, 6.6],
        unit: 'seconds',
        steps: '0.5 s to the first token, then 600 ÷ 100 = 6 s of writing. Total <b>6.5 s</b>. Asking for 200 tokens instead would cut it to 2.5 s.',
        hint: 'TTFT + tokens ÷ speed.'
      },
      {
        id: 'qlc-lever',
        kind: 'scenario',
        type: 'choice',
        title: 'Too slow',
        instructions: '<p>A product-description writer takes 11 seconds. Logs show: 400 input tokens, 900 output tokens, TTFT 600 ms, 85 tokens per second. Product managers say the descriptions are "great but too long". Which change helps most?</p>',
        options: [
          { text: 'Trim the prompt from 400 to 200 tokens', why: 'Input is already small; this saves milliseconds.' },
          { text: 'Ask for about 250 words and cap output at 350 tokens', why: 'Yes. Output is ~10 of the 11 seconds; shorter descriptions also fix the product complaint.' },
          { text: 'Switch to a reasoning model', why: 'Slower, and quality was not the problem.' },
          { text: 'Add more examples to the prompt', why: 'More input, no gain.' }
        ],
        answer: 1,
        hint: 'Which phase takes most of the 11 seconds?'
      },
      {
        id: 'qlc-calc',
        title: 'Latency and cost calculator',
        instructions: `<p>Write two functions using a model from <code>AI.models</code> (fields <code>ttftMs</code>, <code>speed</code> in output tokens per second, <code>inPrice</code> and <code>outPrice</code> in dollars per million tokens):</p>
          <ul>
            <li><code>latencyMs(model, outputTokens)</code>: time to first token plus writing time, in milliseconds.</li>
            <li><code>costUsd(model, inputTokens, outputTokens)</code>: the cost of one call in dollars.</li>
          </ul>`,
        starter: `function latencyMs(model, outputTokens) {
}

function costUsd(model, inputTokens, outputTokens) {
}

const m = AI.model('fast-s');
console.log(latencyMs(m, 220), 'ms');
console.log('$' + costUsd(m, 2000, 220));`,
        solution: calc + `

const m = AI.model('fast-s');
console.log(latencyMs(m, 220), 'ms');
console.log('$' + costUsd(m, 2000, 220));`,
        tests: `
          const near = (a, b) => Math.abs(a - b) < 1e-9;
          test('fast-s writes 220 tokens in 1.25 s', () => assertEqual(latencyMs(AI.model('fast-s'), 220), 1250));
          test('frontier-xl, 600 tokens', () => assertEqual(latencyMs(AI.model('frontier-xl'), 600), 10900));
          test('zero output is just the first token', () => assertEqual(latencyMs(AI.model('open-8b'), 0), 150));
          test('cost of fast-s', () => assert(near(costUsd(AI.model('fast-s'), 2000, 220), 0.000432), 'expected $0.000432'));
          test('cost of frontier-xl', () => assert(near(costUsd(AI.model('frontier-xl'), 1000000, 100000), 7.5), 'expected $7.50'));
        `,
        hint: 'Speed is per second, latency is in milliseconds: multiply by 1000. Prices are per million tokens: divide by 1e6.'
      }
    ],
    quiz: [
      { q: 'Which usually dominates the total time of a model call?', options: ['Sending the request', 'Writing the output tokens', 'Reading the system prompt', 'DNS lookup'], answer: 1, explain: 'Output is generated one token at a time.' },
      { q: 'What does streaming improve?', options: ['Total time', 'How fast the answer feels, because text appears after the first token', 'Cost', 'Quality'], answer: 1, explain: 'It shows progress; the answer finishes at the same time.' },
      { q: 'A chatbot re-sends a 5,000-token system prompt on every turn. That cost is…', options: ['Paid once', 'Paid on every call (unless cached)', 'Free', 'Paid only on output'], answer: 1, explain: 'Input is billed per request.' },
      { q: 'Which lever usually cuts cost without hurting quality?', options: ['Caching repeated prompts or answers', 'Using a bigger model', 'Writing longer answers', 'Adding irrelevant documents'], answer: 0, explain: 'Same answer, less work.' },
      { q: 'One user action makes 4 model calls of $0.002 each. 100,000 actions a day cost about…', options: ['$200 a day', '$800 a day', '$8 a day', '$80,000 a day'], answer: 1, explain: '4 × 0.002 × 100,000 = $800.' },
      { q: 'Batch processing is a good fit for…', options: ['Live chat', 'Overnight tagging of a product catalogue', 'Voice assistants', 'Autocomplete'], answer: 1, explain: 'Cheaper, but results arrive hours later.' }
    ],
    project: {
      id: 'qlc-project',
      title: 'A budget-aware model router',
      instructions: `<p>A support assistant handles two kinds of requests. Write <code>planRequest(kind, inputTokens)</code> that returns <code>{ model, maxOutput, latencyMs, costUsd }</code>:</p>
        <ul>
          <li><code>'faq'</code> requests: answers up to <b>150</b> tokens; must finish within <b>1,500 ms</b>.</li>
          <li><code>'complex'</code> requests: answers up to <b>500</b> tokens; need a model with quality <b>at least 85</b>; must finish within <b>10,000 ms</b>.</li>
          <li>Choose, from <code>AI.models</code>, the <b>cheapest</b> model that meets the request's limits (use the full <code>maxOutput</code> for latency and cost). FAQ requests have no quality minimum, but never use a model with quality below 70.</li>
          <li>If no model qualifies, return <code>null</code>.</li>
        </ul>
        <p><code>latencyMs</code> and <code>costUsd</code> are already written for you.</p>`,
      starter: calc + `

function planRequest(kind, inputTokens) {
  // 1. limits for this kind  2. filter models  3. cheapest wins
}

console.log(planRequest('faq', 1200));
console.log(planRequest('complex', 4000));`,
      solution: calc + `

const LIMITS = {
  faq: { maxOutput: 150, maxMs: 1500, minQuality: 70 },
  complex: { maxOutput: 500, maxMs: 10000, minQuality: 85 }
};

function planRequest(kind, inputTokens) {
  const lim = LIMITS[kind];
  if (!lim) return null;
  const plans = AI.models
    .filter((m) => m.quality >= lim.minQuality)
    .map((m) => ({ model: m.id, maxOutput: lim.maxOutput, latencyMs: latencyMs(m, lim.maxOutput), costUsd: costUsd(m, inputTokens, lim.maxOutput) }))
    .filter((p) => p.latencyMs <= lim.maxMs);
  if (!plans.length) return null;
  return plans.reduce((best, p) => (p.costUsd < best.costUsd ? p : best));
}

console.log(planRequest('faq', 1200));
console.log(planRequest('complex', 4000));`,
      tests: `
        test('FAQ goes to the small model', () => { const p = planRequest('faq', 1200); assertEqual(p.model, 'fast-s'); assertEqual(p.maxOutput, 150); });
        test('complex needs quality 85+ and fits in 10 s', () => assertEqual(planRequest('complex', 4000).model, 'balanced-m'));
        test('latency is included', () => assertEqual(Math.round(planRequest('faq', 1200).latencyMs), 932));
        test('cost is included', () => assert(Math.abs(planRequest('complex', 4000).costUsd - 0.0065) < 1e-9, 'expected $0.0065'));
        test('open-8b is never used for FAQ (quality below 70)', () => assert(planRequest('faq', 100).model !== 'open-8b', 'quality floor ignored'));
        test('unknown kind', () => assertEqual(planRequest('poem', 100), null));
      `,
      hint: 'Keep the limits in an object keyed by kind. Compute a plan for every qualifying model, drop the slow ones, keep the cheapest.'
    }
  });
})();
