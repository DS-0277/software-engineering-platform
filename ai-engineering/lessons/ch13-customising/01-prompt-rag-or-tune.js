(function () {
  window.LESSONS.push({
    id: 'prompt-rag-or-tune',
    title: 'Prompting, RAG or Fine-Tuning?',
    summary: 'Choosing how to customise a model: what prompting, retrieval and fine-tuning each change, which problems each one solves, the usual order to try them in, the full cost of owning a tuned model, and how to decide from evidence rather than instinct.',
    sections: [
      {
        heading: 'Three ways to make a model yours',
        html: `
          <figure class="ai-cover"><img src="images/oak-baselines.jpg" alt="Two oak trays of sage-green and terracotta ceramic counters on a pale table, with bowls of spare counters and a blossom branch."><figcaption>Same trays, different counters: change what goes in before you change the tray.</figcaption></figure>
          <p>A general model rarely fits a product out of the box. The furniture shop wants answers in its own voice, about its own catalogue and policies, in a strict JSON format, quickly and cheaply. There are three levers:</p>
          <table class="tbl">
            <tr><th>Lever</th><th>What it changes</th><th>Good at</th></tr>
            <tr><td><b>Prompting</b> (Chapter 4)</td><td>The instructions and examples in each request</td><td>Task framing, format, tone, rules; changes in minutes</td></tr>
            <tr><td><b>RAG</b> (Chapter 6)</td><td>The facts in the context, fetched per request</td><td>Knowledge that is large, changing, private or must be cited</td></tr>
            <tr><td><b>Fine-tuning</b></td><td>The model\'s weights, from training examples</td><td>Consistent behaviour, style or format; narrow tasks with a smaller, cheaper, faster model</td></tr>
          </table>
          <p>They combine: many strong systems use a fine-tuned model <i>with</i> retrieval <i>and</i> a short prompt.</p>`
      },
      {
        heading: 'Knowledge versus behaviour',
        html: `
          <p>The most useful rule of thumb: <b>RAG is for knowledge; fine-tuning is for behaviour.</b></p>
          <ul>
            <li>Fine-tuning is a poor way to teach facts. The model may absorb some, but cannot cite them, mixes them up, and needs retraining whenever prices or policies change. Retrieval updates the moment a document changes and gives citations.</li>
            <li>Fine-tuning is a good way to teach <b>how</b> to respond: always classify into these 14 ticket categories, always write in this brand voice, always output this schema, handle this kind of messy input the way our experts do.</li>
            <li>When a long prompt with many examples works but is slow or expensive, fine-tuning can <b>bake those examples into the weights</b>, so each request can be short.</li>
          </ul>`
      },
      {
        heading: 'The usual order',
        html: `
          <ol>
            <li><b>Prompt well</b> with a strong model, clear instructions and a few examples. Build an eval set at the same time (Chapter 9): you cannot judge any later step without it.</li>
            <li><b>Add retrieval</b> if failures come from missing or stale knowledge.</li>
            <li><b>Improve the system</b>: structured output, tools, validation, routing to a bigger model for hard cases.</li>
            <li><b>Fine-tune</b> when evals show a stable gap that prompting cannot close, or when a smaller tuned model can match the big model on your task at a fraction of the cost and latency.</li>
            <li><b>Distil</b>: use the big model\'s good outputs to train a small model for high-volume traffic (Lesson 13.2).</li>
          </ol>
          <p>Every step is cheaper to undo than the next. Prompts change in minutes; a tuned model needs data, training runs, evals and its own release process.</p>`
      },
      {
        heading: 'The real cost of a tuned model',
        html: `
          <p>Training itself is often the cheap part. Owning a tuned model adds:</p>
          <ul>
            <li><b>Data work</b>: collecting, cleaning, labelling and reviewing hundreds to thousands of examples, plus privacy review (Lesson 10.3).</li>
            <li><b>Serving</b>: hosted tuned models can cost more per token than the base model, or you host it yourself (Lesson 11.6).</li>
            <li><b>Upkeep</b>: when the provider releases a better base model, your tuned version does not upgrade; you retrain and re-evaluate. Base models are also retired.</li>
            <li><b>Evals and rollouts</b> for every new version (Lessons 11.5 and 13.3).</li>
          </ul>
          <p>The break-even question is simple: does the saving per request (cheaper model, shorter prompt) times the volume beat the fixed and ongoing costs? The widget below lets you try it.</p>`,
        examples: [
          {
            code: `// Monthly cost: a big model with a long few-shot prompt vs a small tuned model.
function monthly(requests, { inTok, outTok, inPrice, outPrice, fixed = 0 }) {
  return Math.round(requests * (inTok * inPrice + outTok * outPrice) / 1e6 + fixed);
}
const big = { inTok: 3000, outTok: 150, inPrice: 3, outPrice: 15 };              // £ per million tokens
const tuned = { inTok: 400, outTok: 150, inPrice: 0.6, outPrice: 2.4, fixed: 900 }; // hosting and upkeep
for (const n of [50000, 200000, 1000000]) console.log(n, 'requests:', monthly(n, big), 'vs', monthly(n, tuned));`
          }
        ]
      },
      {
        heading: 'Deciding from evidence',
        html: `
          <p>Before tuning, write down the failure you want to fix and measure it:</p>
          <ul>
            <li>Read 50 failures and <b>label the cause</b>: missing knowledge, ignored instruction, wrong format, wrong judgement, too slow, too expensive.</li>
            <li>Missing or stale knowledge → retrieval. Ignored instructions → better prompt, examples or a stronger model. Consistent judgement or format errors on a narrow task with plenty of examples → fine-tuning is a candidate. Cost or latency at high volume → distillation.</li>
            <li>Set the target first: "tuned small model must reach at least the big model\'s 91% accuracy on the golden set, at under a third of the cost".</li>
          </ul>`,
        tip: 'If you cannot write 200 good examples of the behaviour you want, you are not ready to fine-tune: you are not yet sure what "good" looks like.'
      }
    ],
    mistakes: [
      'Fine-tuning to teach facts that change, instead of retrieval.',
      'Tuning before building an eval set, so nobody can tell if it helped.',
      'Skipping prompt work and jumping straight to training.',
      'Counting only training cost, not data work, serving, upkeep and retraining.',
      'Forgetting that a tuned model does not upgrade when the base model improves.',
      'Tuning to fix a problem nobody has measured or labelled.'
    ],
    recap: [
      'Prompting changes instructions, RAG changes facts in context, fine-tuning changes weights.',
      'RAG for knowledge; fine-tuning for behaviour, format, style and narrow tasks.',
      'Usual order: prompt with evals, add retrieval, improve the system, fine-tune, distil.',
      'A tuned model brings data work, serving costs, upkeep and retraining; check the break-even.',
      'Label failure causes and set a measurable target before tuning.'
    ],
    exercises: [
      {
        id: 'cus-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which lever?',
        instructions: '<p>Pick the lever that best fixes each problem.</p>',
        buckets: ['Prompting', 'RAG', 'Fine-tuning'],
        items: [
          { text: 'The assistant does not know this week\'s delivery prices', bucket: 'RAG', why: 'Changing knowledge.' },
          { text: 'Answers are too long; we want two sentences', bucket: 'Prompting', why: 'A clear instruction usually fixes it.' },
          { text: 'A 14-category ticket router needs 40 examples in every prompt to be accurate, at 2 million tickets a month', bucket: 'Fine-tuning', why: 'Bake the examples into a small model.' },
          { text: 'Customers ask about clauses in 3,000 supplier contracts', bucket: 'RAG', why: 'Large private knowledge with citations.' },
          { text: 'Replies must follow a very specific brand voice that examples only partly capture', bucket: 'Fine-tuning', why: 'Style is behaviour.' },
          { text: 'The model forgets to ask for the order number', bucket: 'Prompting', why: 'Add the rule and an example first.' }
        ],
        hint: 'Facts → RAG; instructions → prompt; stable behaviour at scale → tuning.'
      },
      {
        id: 'cus-break',
        kind: 'estimate',
        title: 'Break-even volume',
        instructions: '<p>The big model with a long prompt costs £0.0112 per request. A tuned small model costs £0.0006 per request plus £900 a month for hosting and upkeep. Above how many requests a month is the tuned model cheaper (to the nearest thousand)?</p>',
        answer: 85000,
        range: [84000, 86000],
        unit: 'requests',
        steps: ['Saving per request: 0.0112 − 0.0006 = £0.0106', '900 ÷ 0.0106 ≈ 84,906', 'About 85,000 requests a month'],
        hint: 'Divide the fixed cost by the saving per request.'
      },
      {
        id: 'cus-advise',
        title: 'Advise from labelled failures',
        instructions: `<p>Write <code>advise(failures, { volume, examples })</code>. Each failure has a <code>cause</code>: <code>'knowledge'</code>, <code>'instruction'</code>, <code>'format'</code>, <code>'judgement'</code> or <code>'cost'</code>. Return a list of recommendations, in this fixed order, including each one whose condition holds:</p>
          <ol>
            <li><code>'add retrieval'</code> if knowledge failures are at least 20% of all failures;</li>
            <li><code>'improve the prompt'</code> if instruction failures are at least 20%;</li>
            <li><code>'consider fine-tuning'</code> if format plus judgement failures are at least 30% and <code>examples</code> ≥ 200;</li>
            <li><code>'collect examples first'</code> if format plus judgement are at least 30% and <code>examples</code> &lt; 200;</li>
            <li><code>'consider distillation'</code> if any cost failures exist and <code>volume</code> ≥ 100000.</li>
          </ol>
          <p>If nothing applies, return <code>['keep prompting and measuring']</code>. With no failures, return <code>['nothing to fix']</code>.</p>`,
        starter: `function advise(failures, { volume, examples }) {
}

console.log(advise([{ cause: 'knowledge' }, { cause: 'format' }], { volume: 5000, examples: 50 }));`,
        solution: `function advise(failures, { volume, examples }) {
  if (!failures.length) return ['nothing to fix'];
  const share = (...c) => failures.filter((f) => c.includes(f.cause)).length / failures.length;
  const out = [];
  if (share('knowledge') >= 0.2) out.push('add retrieval');
  if (share('instruction') >= 0.2) out.push('improve the prompt');
  if (share('format', 'judgement') >= 0.3) out.push(examples >= 200 ? 'consider fine-tuning' : 'collect examples first');
  if (share('cost') > 0 && volume >= 100000) out.push('consider distillation');
  return out.length ? out : ['keep prompting and measuring'];
}

console.log(advise([{ cause: 'knowledge' }, { cause: 'format' }], { volume: 5000, examples: 50 }));`,
        tests: `
          const f = (c) => c.split(',').map((cause) => ({ cause }));
          test('knowledge and format', () => assertEqual(advise(f('knowledge,format'), { volume: 5000, examples: 50 }), ['add retrieval', 'collect examples first']));
          test('tuning with enough examples', () => assertEqual(advise(f('judgement,judgement,format,instruction,knowledge,knowledge,cost'), { volume: 500000, examples: 800 }), ['add retrieval', 'consider fine-tuning', 'consider distillation']));
          test('low volume, no distillation', () => assertEqual(advise(f('cost,instruction'), { volume: 2000, examples: 0 }), ['improve the prompt']));
          test('nothing applies', () => assertEqual(advise(f('cost'), { volume: 10, examples: 0 }), ['keep prompting and measuring']));
          test('no failures', () => assertEqual(advise([], { volume: 1, examples: 1 }), ['nothing to fix']));
        `,
        hint: 'A share helper that takes several causes keeps this short.'
      }
    ],
    quiz: [
      { q: 'Which lever changes the model\'s weights?', options: ['Prompting', 'RAG', 'Fine-tuning', 'Streaming'], answer: 2, explain: 'Training updates weights.' },
      { q: 'Prices change every week. Which lever fits?', options: ['Fine-tuning weekly', 'Retrieval', 'A longer prompt with all prices', 'A bigger model'], answer: 1, explain: 'Changing knowledge belongs in retrieval.' },
      { q: 'What is fine-tuning especially good at?', options: ['Teaching facts that change', 'Consistent behaviour, format or style on a narrow task', 'Citing sources', 'Removing the need for evals'], answer: 1, explain: 'Behaviour, not knowledge.' },
      { q: 'What should exist before you fine-tune?', options: ['A GPU cluster', 'An eval set and a measured gap', 'A new brand', 'Nothing'], answer: 1, explain: 'Otherwise you cannot tell if it helped.' },
      { q: 'The provider releases a better base model. What happens to your tuned model?', options: ['It upgrades automatically', 'Nothing: you must retrain and re-evaluate', 'It is deleted', 'It becomes cheaper'], answer: 1, explain: 'Upkeep is part of the cost.' },
      { q: 'A big model with a 3,000-token few-shot prompt works but is expensive at high volume. Which lever is a good candidate?', options: ['RAG', 'Fine-tuning or distilling a smaller model', 'A higher temperature', 'Longer outputs'], answer: 1, explain: 'Bake the examples into the weights.' }
    ],
    project: {
      id: 'cus-project',
      title: 'A customisation cost model',
      instructions: `<p>Write <code>compareOptions(volume, options)</code>. Each option is <code>{ name, inTok, outTok, inPrice, outPrice, monthlyFixed = 0, setup = 0, accuracy }</code> (prices in £ per million tokens; <code>setup</code> is a one-off cost spread over 12 months).</p>
        <ul>
          <li>Monthly cost = volume × (inTok × inPrice + outTok × outPrice) ÷ 1,000,000 + monthlyFixed + setup ÷ 12, rounded to whole pounds.</li>
          <li>Find the highest accuracy among all options. An option is <b>eligible</b> if its accuracy is within 0.01 of that best (difference ≤ 0.01 + 1e-9).</li>
          <li>Return <code>{ rows, pick }</code>: <code>rows</code> is <code>[{ name, monthly, eligible }]</code> in input order; <code>pick</code> is the name of the cheapest eligible option (first one on ties).</li>
        </ul>`,
      starter: `function compareOptions(volume, options) {
}
`,
      solution: `function compareOptions(volume, options) {
  const best = Math.max(...options.map((o) => o.accuracy));
  const rows = options.map((o) => ({
    name: o.name,
    monthly: Math.round(volume * (o.inTok * o.inPrice + o.outTok * o.outPrice) / 1e6 + (o.monthlyFixed || 0) + (o.setup || 0) / 12),
    eligible: best - o.accuracy <= 0.01 + 1e-9
  }));
  let pick = null;
  for (const r of rows) if (r.eligible && (pick === null || r.monthly < pick.monthly)) pick = r;
  return { rows, pick: pick.name };
}
`,
      tests: `
        const opts = [
          { name: 'big + few-shot', inTok: 3000, outTok: 150, inPrice: 3, outPrice: 15, accuracy: 0.91 },
          { name: 'big + RAG', inTok: 1800, outTok: 150, inPrice: 3, outPrice: 15, accuracy: 0.9 },
          { name: 'tuned small', inTok: 400, outTok: 150, inPrice: 0.6, outPrice: 2.4, monthlyFixed: 900, setup: 6000, accuracy: 0.905 },
          { name: 'small + prompt', inTok: 3000, outTok: 150, inPrice: 0.25, outPrice: 1.25, accuracy: 0.82 }
        ];
        test('high volume picks the tuned model', () => assertEqual(compareOptions(1000000, opts), { rows: [
          { name: 'big + few-shot', monthly: 11250, eligible: true },
          { name: 'big + RAG', monthly: 7650, eligible: true },
          { name: 'tuned small', monthly: 2000, eligible: true },
          { name: 'small + prompt', monthly: 938, eligible: false }
        ], pick: 'tuned small' }));
        test('low volume picks RAG', () => assertEqual(compareOptions(50000, opts).pick, 'big + RAG'));
        test('cheap but inaccurate never wins', () => assertEqual(compareOptions(10000000, opts).rows[3].eligible, false));
      `,
      hint: 'Compute the best accuracy first, then each row, then the cheapest eligible one.'
    }
  });
})();
