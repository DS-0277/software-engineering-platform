(function () {
  window.LESSONS.push({
    id: 'cost-optimisation',
    title: 'Cost Optimisation',
    summary: 'Keeping an AI product affordable as it grows: knowing where the money goes per feature and per customer, then cutting it with routing, caching, shorter prompts and outputs, batch processing and budgets, while checking with evals that quality holds.',
    sections: [
      {
        heading: 'Know where the money goes',
        html: `
          <p>Lesson 3.5 showed how one call is priced: input tokens plus output tokens, each at their own rate, with output usually several times dearer. In production the question becomes: <b>which features, customers and steps</b> spend the money?</p>
          <p>Tag every model call (in the gateway, Lesson 11.1) with the feature, tenant, model, prompt version and step. Then you can answer:</p>
          <ul>
            <li>Cost per <b>conversation</b> or per <b>task completed</b>, not just per call: an agent that takes 12 calls to resolve a ticket costs 12 calls.</li>
            <li>Cost per <b>customer</b>: is any plan or tenant unprofitable?</li>
            <li>The <b>biggest line items</b>: usually one or two features dominate, and inside them one step (often a long system prompt, or retrieved context sent on every turn).</li>
          </ul>
          <p>Optimise the biggest line first. Saving 50% on a feature that is 3% of the bill is not worth a week.</p>`
      },
      {
        heading: 'The main levers',
        html: `
          <table class="tbl">
            <tr><th>Lever</th><th>How</th><th>Typical effect</th></tr>
            <tr><td><b>Model routing</b></td><td>A small model for easy or routine requests, the large one only when needed (Lesson 3.6)</td><td>Often the largest saving</td></tr>
            <tr><td><b>Caching</b></td><td>Exact and semantic caches; provider prompt caching for stable prefixes (Lesson 11.1)</td><td>Large where requests or prefixes repeat</td></tr>
            <tr><td><b>Shorter inputs</b></td><td>Fewer, better retrieved chunks; trimmed history and compaction (Lesson 8.4); shorter tool results</td><td>Steady, compounding</td></tr>
            <tr><td><b>Shorter outputs</b></td><td>Concise answers, structured output, max-token caps</td><td>Output tokens are the dear ones</td></tr>
            <tr><td><b>Batch processing</b></td><td>Provider batch APIs for work that can wait hours</td><td>A big discount on bulk jobs</td></tr>
            <tr><td><b>Fewer calls</b></td><td>Workflows instead of open agent loops; skip the model when rules suffice</td><td>Large for agents</td></tr>
          </table>
          <p>The widget below lets you combine levers on a real-looking bill.</p>`
      },
      {
        heading: 'Routing without losing quality',
        html: `
          <p>Routing works when a cheap check can tell easy requests from hard ones:</p>
          <ul>
            <li><b>Rules</b>: intent "order status" → small model with the order tool; "complaint" → large model.</li>
            <li><b>A classifier</b> (small model or trained) that predicts difficulty.</li>
            <li><b>Cascade</b>: try the small model; if its answer fails a check (low confidence, invalid format, a judge rejects it), escalate to the large one. You pay twice for escalated requests, so it only pays off when most requests stay small.</li>
          </ul>
          <p>Every routing change is a quality change. Run the eval suite (Chapter 9) per route and per slice: savings that quietly break Irish-language requests are not savings.</p>`,
        examples: [
          {
            code: `// A cascade pays off only if few requests escalate.
function cascadeCost({ small, large, escalateRate }) {
  return small + escalateRate * large;
}
const price = { small: 0.0004, large: 0.006 };
for (const r of [0.1, 0.3, 0.6, 0.95]) {
  const c = cascadeCost({ ...price, escalateRate: r });
  console.log('escalate', r * 100 + '%', '£' + c.toFixed(5), c < price.large ? 'cheaper' : 'dearer', 'than always large');
}`
          }
        ]
      },
      {
        heading: 'Budgets and guardrails on spend',
        html: `
          <p>Costs can jump overnight: a loop bug, a prompt that doubled in length, a customer scripting thousands of requests, a popular new feature. Protect against surprises:</p>
          <ul>
            <li><b>Per-request caps</b>: max input and output tokens; max steps for agents (Lesson 8.6).</li>
            <li><b>Per-tenant quotas</b> matched to their plan, enforced in the gateway.</li>
            <li><b>Daily budgets</b> per feature, with an alert at 80% and a graceful fallback (smaller model, queue, or "try again later") at 100%.</li>
            <li><b>Anomaly alerts</b>: spend per hour far above the same hour last week.</li>
            <li><b>Cost in CI</b>: the eval run reports tokens per case, so a prompt change that doubles cost is seen before release (Lesson 9.6).</li>
          </ul>`
      },
      {
        heading: 'Cost is a product decision',
        html: `
          <p>The right spend depends on value. A £0.04 answer that saves a support agent 6 minutes is cheap; a £0.004 answer nobody reads is expensive. Track <b>cost per successful outcome</b> (ticket resolved, order placed, report accepted), and compare with the value of that outcome.</p>
          <p>Prices per token have been falling fast, and new models arrive often, so revisit model choices every few months: the model that was too expensive last year may now be the cheap option.</p>`,
        tip: 'Before any cost work, run the eval suite and save the numbers. After each change, re-run and compare quality and cost side by side.'
      }
    ],
    mistakes: [
      'Looking only at the total bill, with no breakdown by feature, tenant or step.',
      'Optimising a small line item while one feature dominates.',
      'Routing to cheaper models without per-slice evals.',
      'A cascade where most requests escalate, paying twice.',
      'No per-tenant quotas or daily budgets, so one bug or customer can run up the bill.',
      'Measuring cost per call instead of cost per successful outcome.'
    ],
    recap: [
      'Tag every call with feature, tenant, model, prompt version and step; measure cost per conversation and outcome.',
      'Main levers: routing, caching, shorter inputs and outputs, batch APIs and fewer calls.',
      'Route with rules, classifiers or cascades, and check quality per route and slice with evals.',
      'Guard spend with per-request caps, tenant quotas, daily budgets, anomaly alerts and cost in CI.',
      'Judge cost against the value of the outcome, and revisit model choices as prices fall.'
    ],
    exercises: [
      {
        id: 'cst-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Which lever first?',
        instructions: '<p>The support assistant costs £9,000 a month. Breakdown: 70% is a 6,000-token system prompt plus policies sent on every turn; 20% is output; 10% is retrieval and embeddings. What do you try first?</p>',
        options: [
          { text: 'Shorten answers by 20%', why: 'Saves about 4% of the bill: output is only 20% of it.' },
          { text: 'Use provider prompt caching for the stable system prompt and policies, and trim what is sent each turn', why: 'Right. It attacks the 70% line item directly.' },
          { text: 'Switch embeddings to a cheaper model', why: 'At most 10% of the bill.' },
          { text: 'Buy GPUs and self-host', why: 'A big project that ignores the obvious waste.' }
        ],
        answer: 1,
        hint: 'Start with the biggest line.'
      },
      {
        id: 'cst-route',
        kind: 'estimate',
        title: 'Savings from routing',
        instructions: '<p>Every request currently goes to a large model at £0.006. You route 70% of requests to a small model at £0.0005; the rest stay on the large model. By what percentage does the average cost per request fall?</p>',
        answer: 64.2,
        range: [63.5, 65],
        unit: '%',
        steps: ['New average: 0.7 × 0.0005 + 0.3 × 0.006 = 0.00035 + 0.0018 = £0.00215', 'Fall: (0.006 − 0.00215) ÷ 0.006 ≈ 64.2%'],
        hint: 'Weighted average, then compare.'
      },
      {
        id: 'cst-break',
        title: 'Cost breakdown',
        instructions: `<p>Write <code>breakdown(calls, prices, by)</code>. Each call is <code>{ feature, tenant, model, inTok, outTok }</code>; <code>prices[model]</code> is <code>{ in, out }</code> in pounds per million tokens. Group by the field named <code>by</code> and return a list of <code>{ key, cost, calls, share }</code>, sorted by cost descending (ties by key ascending). <code>cost</code> is rounded to 4 decimals and <code>share</code> (of the total cost) to 3 decimals.</p>`,
        starter: `function breakdown(calls, prices, by) {
}

const prices = { large: { in: 3, out: 15 }, small: { in: 0.25, out: 1.25 } };
console.log(breakdown([{ feature: 'chat', tenant: 'a', model: 'large', inTok: 1000, outTok: 200 }, { feature: 'tags', tenant: 'a', model: 'small', inTok: 500, outTok: 20 }], prices, 'feature'));`,
        solution: `function breakdown(calls, prices, by) {
  const groups = new Map();
  let total = 0;
  for (const c of calls) {
    const p = prices[c.model];
    const cost = (c.inTok * p.in + c.outTok * p.out) / 1e6;
    total += cost;
    const g = groups.get(c[by]) || { key: c[by], cost: 0, calls: 0 };
    g.cost += cost; g.calls++;
    groups.set(c[by], g);
  }
  return [...groups.values()]
    .map((g) => ({ key: g.key, cost: Math.round(g.cost * 1e4) / 1e4, calls: g.calls, share: total ? Math.round(g.cost / total * 1000) / 1000 : 0 }))
    .sort((a, b) => b.cost - a.cost || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

const prices = { large: { in: 3, out: 15 }, small: { in: 0.25, out: 1.25 } };
console.log(breakdown([{ feature: 'chat', tenant: 'a', model: 'large', inTok: 1000, outTok: 200 }, { feature: 'tags', tenant: 'a', model: 'small', inTok: 500, outTok: 20 }], prices, 'feature'));`,
        tests: `
          const prices = { large: { in: 3, out: 15 }, small: { in: 0.25, out: 1.25 } };
          const calls = [
            { feature: 'chat', tenant: 'a', model: 'large', inTok: 100000, outTok: 20000 },
            { feature: 'chat', tenant: 'b', model: 'large', inTok: 100000, outTok: 20000 },
            { feature: 'tags', tenant: 'a', model: 'small', inTok: 400000, outTok: 0 },
            { feature: 'summary', tenant: 'b', model: 'small', inTok: 400000, outTok: 0 }
          ];
          test('by feature', () => assertEqual(breakdown(calls, prices, 'feature'), [{ key: 'chat', cost: 1.2, calls: 2, share: 0.857 }, { key: 'summary', cost: 0.1, calls: 1, share: 0.071 }, { key: 'tags', cost: 0.1, calls: 1, share: 0.071 }]));
          test('by tenant', () => assertEqual(breakdown(calls, prices, 'tenant').map((g) => g.key + ':' + g.cost), ['a:0.7', 'b:0.7']));
          test('empty', () => assertEqual(breakdown([], prices, 'feature'), []));
        `,
        hint: 'Price per million tokens: divide by 1,000,000.'
      }
    ],
    quiz: [
      { q: 'What should every model call be tagged with for cost work?', options: ['Nothing', 'Feature, tenant, model, prompt version and step', 'Only the date', 'The developer\'s name'], answer: 1, explain: 'So you can find the big line items.' },
      { q: 'Which is usually the largest single saving?', options: ['Shorter variable names', 'Routing easy requests to a smaller model', 'Fewer log lines', 'Smaller images in the UI'], answer: 1, explain: 'Price differences between models are large.' },
      { q: 'When does a cascade (small first, escalate if needed) save money?', options: ['Always', 'When most requests do not need to escalate', 'Never', 'When all requests escalate'], answer: 1, explain: 'Escalated requests are paid twice.' },
      { q: 'Which work suits a provider batch API?', options: ['Live chat', 'Overnight tagging of 50,000 reviews', 'Voice calls', 'Autocomplete'], answer: 1, explain: 'Work that can wait hours, at a discount.' },
      { q: 'A prompt change doubles tokens per request. Where should you see it first?', options: ['On the monthly invoice', 'In the eval run in CI, which reports tokens per case', 'In customer complaints', 'Nowhere'], answer: 1, explain: 'Cost is a release check too.' },
      { q: 'What is the best cost metric for a product decision?', options: ['Cost per call', 'Cost per successful outcome, compared with its value', 'Tokens per day', 'Number of models'], answer: 1, explain: 'Spend is judged by value.' }
    ],
    project: {
      id: 'cst-project',
      title: 'A daily budget with graceful fallback',
      instructions: `<p>Write <code>makeBudget({ dailyLimit, warnAt = 0.8, today = () =&gt; new Date().toISOString().slice(0, 10) })</code> returning <code>{ plan(estimate), record(cost), status() }</code>.</p>
        <ul>
          <li><code>plan(estimate)</code> decides how to serve a request expected to cost <code>estimate</code> pounds: <code>'normal'</code> if spent + estimate ≤ warnAt × limit; <code>'economy'</code> (use the smaller model) if it stays within the limit; otherwise <code>'refuse'</code>.</li>
          <li><code>record(cost)</code> adds actual spend for today.</li>
          <li><code>status()</code> returns <code>{ day, spent, remaining }</code>, rounded to 4 decimals (remaining never below 0).</li>
          <li>When <code>today()</code> returns a new day, spending resets to 0.</li>
        </ul>`,
      starter: `function makeBudget({ dailyLimit, warnAt = 0.8, today = () => new Date().toISOString().slice(0, 10) }) {
}
`,
      solution: `function makeBudget({ dailyLimit, warnAt = 0.8, today = () => new Date().toISOString().slice(0, 10) }) {
  let day = today(), spent = 0;
  function roll() { const d = today(); if (d !== day) { day = d; spent = 0; } }
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  return {
    plan(estimate) {
      roll();
      const after = spent + estimate;
      if (after <= warnAt * dailyLimit + 1e-12) return 'normal';
      if (after <= dailyLimit + 1e-12) return 'economy';
      return 'refuse';
    },
    record(cost) { roll(); spent += cost; },
    status() { roll(); return { day, spent: r4(spent), remaining: r4(Math.max(0, dailyLimit - spent)) }; }
  };
}
`,
      tests: `
        let d = '2026-12-14';
        const b = makeBudget({ dailyLimit: 10, today: () => d });
        test('normal while under 80%', () => assertEqual(b.plan(5), 'normal'));
        test('economy near the limit', () => { b.record(7.5); assertEqual(b.plan(1), 'economy'); });
        test('refuse over the limit', () => assertEqual(b.plan(3), 'refuse'));
        test('exactly at 80% is normal', () => { const c = makeBudget({ dailyLimit: 10, today: () => d }); c.record(7); assertEqual(c.plan(1), 'normal'); });
        test('status', () => assertEqual(b.status(), { day: '2026-12-14', spent: 7.5, remaining: 2.5 }));
        test('new day resets', () => { d = '2026-12-15'; assertEqual([b.plan(5), b.status().spent], ['normal', 0]); });
        test('remaining never negative', () => { b.record(12); assertEqual(b.status().remaining, 0); });
      `,
      hint: 'Check the day at the start of every method.'
    }
  });
})();
