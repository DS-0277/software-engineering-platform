(function () {
  window.LESSONS.push({
    id: 'ai-system-design',
    title: 'AI System Design Questions',
    summary: 'Working through "design an AI system" interview questions: a repeatable framework from requirements to trade-offs, back-of-the-envelope estimates for tokens and cost, and two worked designs: a customer support assistant and a code assistant.',
    sections: [
      {
        heading: 'What the question really asks',
        html: `
          <p>"Design a support bot for an online furniture shop" is open on purpose. The interviewer wants to see how you <b>turn a vague goal into a working, measurable, safe system</b>, and how you reason about trade-offs. There is no single right design; there are well-argued ones.</p>
          <p>Typical prompts: a customer support assistant, a code assistant, a document Q&amp;A system for a law firm, a meeting summariser, a shopping assistant, an internal search over company docs, a voice booking agent. They share the same building blocks from this course.</p>`
      },
      {
        heading: 'A framework you can reuse',
        html: `
          <ol>
            <li><b>Clarify</b> (5 min): users, tasks, scale, latency target, languages, what "good" means, what must never happen. Write the answers down.</li>
            <li><b>Estimate</b> (3 min): requests per day, tokens per request, cost per month, peak load.</li>
            <li><b>Core path</b> (10 min): the simplest design that works end to end: client, gateway, model call, response.</li>
            <li><b>Knowledge and actions</b> (10 min): retrieval for facts, tools for actions, with approval for risky ones.</li>
            <li><b>Quality and safety</b> (7 min): eval sets and metrics, guardrails, injection defences, PII, human handoff.</li>
            <li><b>Operate</b> (5 min): caching, routing, observability, rollouts, cost controls.</li>
            <li><b>Trade-offs and next steps</b> (5 min): what you would change at 10× scale, what you chose not to build and why.</li>
          </ol>
          <p>The 3D board below builds a support assistant along these steps.</p>`
      },
      {
        heading: 'Back-of-the-envelope estimates',
        html: `
          <p>Numbers turn opinions into decisions. A quick estimate for the support bot:</p>
          <ul>
            <li>20,000 conversations a day, 5 turns each = 100,000 model calls a day (about 1.2 a second on average; plan for 5× at peak).</li>
            <li>Each call: 1,500 tokens of system prompt and history, 1,000 tokens of retrieved context, 200 output tokens.</li>
            <li>Input: 100,000 × 2,500 = 250 million tokens a day; output: 20 million.</li>
            <li>At £3 per million input and £15 per million output: £750 + £300 = £1,050 a day, about £31,500 a month.</li>
          </ul>
          <p>Then use the number: "Most of the cost is input. Prompt caching on the stable system prompt and a small model for simple turns could cut it by more than half." State assumptions out loud, round freely, and check the result against common sense.</p>`,
        examples: [
          {
            code: `function estimate({ perDay, inTok, outTok, inPrice, outPrice, peak = 5 }) {
  const inM = perDay * inTok / 1e6, outM = perDay * outTok / 1e6;
  const daily = inM * inPrice + outM * outPrice;
  return { inputMTokPerDay: inM, outputMTokPerDay: outM, perDay: Math.round(daily), perMonth: Math.round(daily * 30), peakPerSec: +(perDay / 86400 * peak).toFixed(1) };
}
console.log(estimate({ perDay: 100000, inTok: 2500, outTok: 200, inPrice: 3, outPrice: 15 }));`
          }
        ]
      },
      {
        heading: 'Worked design: a support assistant',
        html: `
          <ul>
            <li><b>Clarify</b>: web chat and email; order status, returns, delivery changes, product questions; English and Irish; reply in under 3 seconds; never issue refunds over £100 without a person; hand off on request.</li>
            <li><b>Core path</b>: chat client → gateway (auth, rate limits, logging) → orchestrator → model → output checks → client, streamed.</li>
            <li><b>Knowledge</b>: hybrid search over policies, FAQs and product pages, chunked by section, with citations (Chapter 6).</li>
            <li><b>Actions</b>: tools <code>getOrder</code>, <code>changeDelivery</code>, <code>startReturn</code>; customer identity checked by the system, never by the model; refunds over £100 go to an approval queue (Chapter 7).</li>
            <li><b>Quality and safety</b>: golden set of 300 real conversations by intent; task success, faithfulness, handoff rate; input and output guards; tool calls scoped to the signed-in customer (Chapters 9 and 10).</li>
            <li><b>Operate</b>: semantic cache for FAQs, small model for routing and simple turns, traces per conversation, canary releases (Chapter 11).</li>
          </ul>`
      },
      {
        heading: 'Worked design: a code assistant',
        html: `
          <p>"Design an assistant that answers questions about our codebase and suggests changes."</p>
          <ul>
            <li><b>Clarify</b>: 400 engineers; questions ("where is auth handled?") and small changes; code must not leave the company; suggestions are reviewed, never merged automatically.</li>
            <li><b>Knowledge</b>: index the repository by symbol and file (functions, classes, docs), with embeddings plus exact-match search for identifiers; re-index on every merge to main.</li>
            <li><b>Context engineering</b>: retrieve relevant files, follow imports one level, include the open file; summarise long files rather than truncating blindly (Chapter 4).</li>
            <li><b>Actions</b>: read-only tools (search, read file, run tests in a sandbox); changes come back as a diff for a human to review.</li>
            <li><b>Quality</b>: eval set of real questions with known answers; for changes, the share that compile and pass tests; acceptance rate of suggestions.</li>
            <li><b>Constraints</b>: data residency may require a self-hosted or region-locked model (Lesson 11.6); secrets in code must be filtered from prompts and logs.</li>
          </ul>`,
        tip: 'Draw the boxes early and label each arrow with what flows over it ("question + 5 chunks", "tool call: getOrder(id)"). Interviewers follow a labelled diagram far more easily than a long explanation.'
      }
    ],
    mistakes: [
      'Jumping to architecture before clarifying users, scale and constraints.',
      'Designing an agent with ten tools when a fixed workflow would do.',
      'No numbers: no estimate of tokens, cost or load.',
      'Leaving out evals and how quality will be measured.',
      'Letting the model decide identity or permissions.',
      'Not stating trade-offs or what you chose not to build.'
    ],
    recap: [
      'Design questions test turning a vague goal into a measurable, safe system, with trade-offs.',
      'Framework: clarify, estimate, core path, knowledge and actions, quality and safety, operate, trade-offs.',
      'Estimate calls, tokens and cost out loud, then use the numbers to justify choices.',
      'Support assistant: hybrid RAG with citations, scoped tools with approval, evals by intent, caching and routing.',
      'Code assistant: symbol-aware indexing, careful context, read-only tools, diffs for review, data residency.'
    ],
    exercises: [
      {
        id: 'sdq-order',
        kind: 'scenario',
        type: 'order',
        title: 'Run the interview in order',
        instructions: '<p>Put the steps of a design interview in a sensible order.</p>',
        items: ['Clarify users, tasks, scale and constraints', 'Estimate load, tokens and cost', 'Sketch the simplest end-to-end path', 'Add retrieval and tools with approval', 'Add evals, guardrails and handoff', 'Discuss operations, scaling and trade-offs'],
        hint: 'Understand the problem before drawing; trade-offs at the end.'
      },
      {
        id: 'sdq-cost',
        kind: 'estimate',
        title: 'Monthly cost of a Q&A bot',
        instructions: '<p>An internal docs bot handles 8,000 questions a day. Each uses 3,000 input tokens and 300 output tokens. Prices: £3 per million input, £15 per million output. What is the monthly cost (30 days), in pounds?</p>',
        answer: 3240,
        range: [3200, 3280],
        unit: '£',
        steps: ['Input: 8,000 × 3,000 = 24M tokens/day → £72', 'Output: 8,000 × 300 = 2.4M tokens/day → £36', '£108 a day × 30 = £3,240'],
        hint: 'Work out a day first.'
      },
      {
        id: 'sdq-est',
        title: 'Estimate a design',
        instructions: `<p>Write <code>estimateDesign({ usersPerDay, convPerUser, turns, inTok, outTok, inPrice, outPrice, cachedShare = 0, cacheDiscount = 0.9, peakFactor = 5 })</code>.</p>
          <ul>
            <li>Calls per day = usersPerDay × convPerUser × turns.</li>
            <li>Input cost: a <code>cachedShare</code> of input tokens costs <code>(1 − cacheDiscount)</code> of the normal price; the rest is full price.</li>
            <li>Return <code>{ callsPerDay, peakPerSec, dailyCost, monthlyCost }</code>: peakPerSec = callsPerDay ÷ 86,400 × peakFactor rounded to 1 decimal; dailyCost rounded to 2 decimals; monthlyCost = daily × 30 rounded to whole pounds. Prices are per million tokens.</li>
          </ul>`,
        starter: `function estimateDesign(o) {
}
`,
        solution: `function estimateDesign({ usersPerDay, convPerUser, turns, inTok, outTok, inPrice, outPrice, cachedShare = 0, cacheDiscount = 0.9, peakFactor = 5 }) {
  const calls = usersPerDay * convPerUser * turns;
  const inM = calls * inTok / 1e6, outM = calls * outTok / 1e6;
  const inCost = inM * inPrice * ((1 - cachedShare) + cachedShare * (1 - cacheDiscount));
  const daily = inCost + outM * outPrice;
  return { callsPerDay: calls, peakPerSec: +(calls / 86400 * peakFactor).toFixed(1), dailyCost: +daily.toFixed(2), monthlyCost: Math.round(daily * 30) };
}
`,
        tests: `
          const base = { usersPerDay: 20000, convPerUser: 1, turns: 5, inTok: 2500, outTok: 200, inPrice: 3, outPrice: 15 };
          test('support bot', () => assertEqual(estimateDesign(base), { callsPerDay: 100000, peakPerSec: 5.8, dailyCost: 1050, monthlyCost: 31500 }));
          test('with prompt caching', () => assertEqual(estimateDesign({ ...base, cachedShare: 0.6 }).dailyCost, 645));
          test('peak factor', () => assertEqual(estimateDesign({ ...base, peakFactor: 10 }).peakPerSec, 11.6));
        `,
        hint: 'Split input cost into cached and uncached parts.'
      }
    ],
    quiz: [
      { q: 'What should the first minutes of a design interview cover?', options: ['The database schema', 'Clarifying users, tasks, scale and constraints', 'Model fine-tuning', 'The colour scheme'], answer: 1, explain: 'Understand the problem first.' },
      { q: 'Why estimate tokens and cost out loud?', options: ['To show maths skills only', 'Numbers justify design choices like caching and routing', 'It is required', 'To fill time'], answer: 1, explain: 'Opinions become decisions.' },
      { q: 'In a support assistant, who decides which customer\'s orders a tool can read?', options: ['The model', 'The system, from the signed-in identity', 'The customer\'s message', 'The retriever'], answer: 1, explain: 'Never let the model decide permissions.' },
      { q: 'For a code assistant, why add exact-match search beside embeddings?', options: ['Embeddings cannot store code', 'Identifiers like function names need exact matching', 'It is cheaper to train', 'It removes the need for evals'], answer: 1, explain: 'Hybrid search for identifiers.' },
      { q: 'A strong design answer ends with…', options: ['A list of buzzwords', 'Trade-offs, what changes at scale and what was left out', 'The model name', 'Nothing'], answer: 1, explain: 'Show judgement.' },
      { q: 'Most of the support bot\'s cost is input tokens. Which lever is a natural first step?', options: ['Longer outputs', 'Prompt caching and a smaller model for simple turns', 'More retrieved chunks', 'Higher temperature'], answer: 1, explain: 'Attack the biggest line item.' }
    ],
    project: {
      id: 'sdq-project',
      title: 'Review a design for gaps',
      instructions: `<p>Write <code>reviewDesign(req, design)</code>. <code>req</code> describes the problem: <code>{ needsFacts, takesActions, moneyActions, personalData, highVolume }</code> (booleans). <code>design.components</code> is a list of strings naming what the design includes.</p>
        <p>Return a list of missing items, in this order, each only if its condition holds and the component is absent:</p>
        <ol>
          <li><code>'retrieval'</code> if needsFacts;</li>
          <li><code>'citations'</code> if needsFacts;</li>
          <li><code>'tools'</code> if takesActions;</li>
          <li><code>'approval'</code> if moneyActions;</li>
          <li><code>'pii-redaction'</code> if personalData;</li>
          <li><code>'cache'</code> and then <code>'routing'</code> if highVolume;</li>
          <li><code>'evals'</code>, <code>'guardrails'</code>, <code>'tracing'</code> and <code>'handoff'</code> always.</li>
        </ol>
        <p>Component names match case-insensitively.</p>`,
      starter: `function reviewDesign(req, design) {
}
`,
      solution: `function reviewDesign(req, design) {
  const have = new Set(design.components.map((c) => c.toLowerCase()));
  const need = [];
  if (req.needsFacts) need.push('retrieval', 'citations');
  if (req.takesActions) need.push('tools');
  if (req.moneyActions) need.push('approval');
  if (req.personalData) need.push('pii-redaction');
  if (req.highVolume) need.push('cache', 'routing');
  need.push('evals', 'guardrails', 'tracing', 'handoff');
  return need.filter((n) => !have.has(n));
}
`,
      tests: `
        const req = { needsFacts: true, takesActions: true, moneyActions: true, personalData: true, highVolume: false };
        test('typical first draft', () => assertEqual(reviewDesign(req, { components: ['Retrieval', 'tools', 'Evals'] }), ['citations', 'approval', 'pii-redaction', 'guardrails', 'tracing', 'handoff']));
        test('complete design', () => assertEqual(reviewDesign(req, { components: ['retrieval', 'citations', 'tools', 'approval', 'pii-redaction', 'evals', 'guardrails', 'tracing', 'handoff'] }), []));
        test('high volume, no facts', () => assertEqual(reviewDesign({ highVolume: true }, { components: ['evals', 'guardrails', 'tracing', 'handoff', 'cache'] }), ['routing']));
      `,
      hint: 'Build the needed list in order, then filter out what the design has.'
    }
  });
})();
