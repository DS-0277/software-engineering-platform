(function () {
  window.LESSONS.push({
    id: 'choosing-a-model',
    title: 'The Model Landscape and Choosing a Model',
    summary: 'Hosted APIs and open-weight models, small and frontier models, reasoning and multimodal models. What to compare (quality on your task, price, speed, context window, features, data handling), why public benchmarks are only a starting point, and a simple, repeatable way to choose.',
    sections: [
      {
        heading: 'Many models, many trade-offs',
        html: `
          <p>There is no single "best" model. There are dozens of capable models from several labs, released in families of different sizes, updated every few months. Picking one is an engineering decision like picking a database: you compare options against <b>your</b> requirements, not against a leaderboard.</p>
          <p>The landscape is easier to navigate if you sort models along a few axes:</p>
          <ul>
            <li><b>Hosted API or open weights.</b> Hosted (closed) models run on the provider's servers; you send requests over the internet and pay per token. Open-weight models publish their weights, so you can run them on your own hardware or rent them from many hosting companies.</li>
            <li><b>Size tier.</b> Families usually come in small (fast, cheap), mid-size (balanced) and large "frontier" versions (most capable, slowest, most expensive). Small models today are often as good as the frontier models of two years ago.</li>
            <li><b>Reasoning or not.</b> Reasoning models spend extra tokens "thinking" before they answer. They are much better at maths, code and multi-step problems, and slower and more expensive per answer.</li>
            <li><b>Modalities.</b> Text only, or also images, audio, video. Some models specialise: embedding models turn text into vectors (Chapter 5), speech models transcribe or speak (Chapter 12).</li>
          </ul>`
      },
      {
        heading: 'What to compare',
        html: `
          <table class="tbl">
            <tr><th>Factor</th><th>What to look at</th><th>Why it matters</th></tr>
            <tr><td><b>Quality on your task</b></td><td>Pass rate on your own test set</td><td>The only quality number that really predicts your product</td></tr>
            <tr><td><b>Price</b></td><td>Dollars per million input and output tokens</td><td>Output tokens usually cost 3 to 8 times more than input</td></tr>
            <tr><td><b>Speed</b></td><td>Time to first token; output tokens per second</td><td>Decides how responsive the product feels</td></tr>
            <tr><td><b>Context window</b></td><td>Maximum tokens per request (input plus output)</td><td>Decides how much text you can send at once</td></tr>
            <tr><td><b>Features</b></td><td>Tool calling, structured (JSON) output, images, prompt caching, batch discounts</td><td>Missing features mean extra engineering</td></tr>
            <tr><td><b>Data handling</b></td><td>Where requests are processed, retention, whether data is used for training, certifications</td><td>Can be a hard legal requirement</td></tr>
            <tr><td><b>Limits and reliability</b></td><td>Rate limits, uptime history, deprecation policy</td><td>A model that is retired in six months means a migration</td></tr>
          </table>
          <p>Prices give a sense of scale. As of late 2026, small hosted models cost from a few cents to about a dollar per million tokens, mid-size models a few dollars, and frontier models roughly $2 to $30 per million input tokens and several times more for output. Prices fall fast, often by half or more each year for the same capability, so always check the provider's current pricing page.</p>
          <p>The explorer below uses a catalogue of five pretend models (the toy kit's <code>AI.models</code>) with realistic numbers. Set your requirements and see which survive.</p>`
      },
      {
        heading: 'Benchmarks are a starting point',
        html: `
          <p>Labs publish scores on public <b>benchmarks</b>: collections of exam questions, coding problems or puzzles. Leaderboards rank models by them, or by people voting on which of two answers they prefer. These are useful for a first shortlist, but they have limits:</p>
          <ul>
            <li><b>They are not your task.</b> A model that tops a maths olympiad benchmark may be worse at politely summarising your support tickets than a cheaper one.</li>
            <li><b>Contamination.</b> Benchmark questions leak onto the internet and into training data, so scores can measure memory rather than skill.</li>
            <li><b>Saturation.</b> When every top model scores 95%+, the benchmark no longer separates them.</li>
            <li><b>Style bias.</b> Preference votes reward long, confident, nicely formatted answers, not necessarily correct ones.</li>
          </ul>
          <p>The fix is simple and is the single most valuable habit in AI engineering: build a <b>small evaluation set from your own data</b> (even 30 to 50 real examples with known good answers) and run every candidate model on it. You will build these properly in the Evaluation chapter.</p>`,
        tip: 'Keep your test set. When a new model is released next month, you can compare it in an hour instead of guessing.'
      },
      {
        heading: 'Hosted or open weights?',
        html: `
          <table class="tbl">
            <tr><th></th><th>Hosted API</th><th>Open weights (self-hosted or rented)</th></tr>
            <tr><td><b>Start-up effort</b></td><td>An API key</td><td>Hardware or a hosting provider, a serving stack</td></tr>
            <tr><td><b>Top capability</b></td><td>Usually the strongest models</td><td>Close behind, often within months</td></tr>
            <tr><td><b>Cost at small scale</b></td><td>Cheap: pay per token</td><td>Expensive: GPUs cost money even when idle</td></tr>
            <tr><td><b>Cost at huge, steady scale</b></td><td>Can get large</td><td>Can be cheaper per token</td></tr>
            <tr><td><b>Data control</b></td><td>Data leaves your systems (under contract)</td><td>Can stay entirely inside your network</td></tr>
            <tr><td><b>Customisation</b></td><td>Limited fine-tuning options</td><td>Full control: fine-tune, quantise, modify</td></tr>
            <tr><td><b>Stability</b></td><td>Provider may update or retire models</td><td>A version you host never changes unless you change it</td></tr>
          </table>
          <p>Most teams start hosted, because it is fastest. They add open-weight models for specific reasons: strict data rules, very high steady volume, offline or on-device use, or deep customisation.</p>`
      },
      {
        heading: 'A repeatable way to choose',
        html: `
          <ol>
            <li><b>Write the hard requirements</b>: data rules, modalities, context size, latency limit, budget per request.</li>
            <li><b>Shortlist</b> 2 to 4 models that meet them, using public information and benchmarks.</li>
            <li><b>Run your evaluation set</b> on each, with the same prompt.</li>
            <li><b>Pick the cheapest, fastest model that clears your quality bar</b>, not the highest-scoring one. Quality above the bar is often wasted money.</li>
            <li><b>Keep switching cheap</b>: call models through one small adapter in your code, so changing model is a config change (Chapter 3).</li>
            <li><b>Re-run the evaluation</b> whenever a new model appears or prices change.</li>
          </ol>
          <p>Here is step 4 in code, using the toy catalogue:</p>`,
        examples: [
          {
            code: `// requirements for a support-email router
const needs = { minQuality: 70, maxTtftMs: 600, minContext: 32000 };

// per request: about 800 input tokens and 20 output tokens
const cost = (m) => (800 * m.inPrice + 20 * m.outPrice) / 1e6;

const ok = AI.models.filter((m) => m.quality >= needs.minQuality && m.ttftMs <= needs.maxTtftMs && m.context >= needs.minContext);
ok.sort((a, b) => cost(a) - cost(b));

for (const m of ok) console.log(m.id.padEnd(12), 'quality', m.quality, ' $' + cost(m).toFixed(6), 'per email');
console.log('Pick:', ok[0].id);`
          }
        ]
      }
    ],
    mistakes: [
      'Choosing the top model on a leaderboard without testing it on your own task.',
      'Paying for frontier quality on a task a small model does just as well.',
      'Forgetting that output tokens cost several times more than input tokens.',
      'Hard-coding one provider\'s API all over the codebase, so switching becomes a project.',
      'Ignoring data-handling rules until legal review blocks the launch.'
    ],
    recap: [
      'Sort models by hosted vs open weights, size tier, reasoning, and modalities.',
      'Compare quality on your task, price per million tokens, speed, context window, features, data handling and limits.',
      'Benchmarks shortlist; your own small evaluation set decides.',
      'Pick the cheapest, fastest model that clears your quality bar.',
      'Keep switching cheap with one adapter, and re-evaluate when new models arrive.'
    ],
    exercises: [
      {
        id: 'cm-estimate',
        kind: 'estimate',
        title: 'A month of summaries',
        instructions: '<p>A note-taking app summarises 200,000 notes a month. Each request sends <b>1,500 input tokens</b> and gets <b>150 output tokens</b> back. The model costs <b>$1 per million input tokens</b> and <b>$5 per million output tokens</b>. What is the monthly model bill, in dollars?</p>',
        answer: 450,
        range: [440, 460],
        unit: 'dollars',
        steps: 'Input: 200,000 × 1,500 = 300M tokens × $1/M = $300. Output: 200,000 × 150 = 30M tokens × $5/M = $150. Total <b>$450</b>. Notice output is a third of the bill with a tenth of the tokens.',
        hint: 'Work out input and output separately: tokens per month ÷ 1,000,000 × price.'
      },
      {
        id: 'cm-bench',
        kind: 'scenario',
        type: 'choice',
        title: 'The leaderboard says…',
        instructions: '<p>Model A tops a public leaderboard. Model B is ranked 9th and costs a fifth as much. On your own 50-example test set, A passes 47 and B passes 46. Your bar is 44. What do you do?</p>',
        options: [
          { text: 'Choose A: it is the best model', why: 'You would pay five times more for one extra pass, above a bar you already clear.' },
          { text: 'Choose B: it clears the bar at a fifth of the price, and keep the test set to re-check later', why: 'Yes. Quality above the bar is wasted money; your own data beats the leaderboard.' },
          { text: 'Test 10 more models before deciding', why: 'You have enough evidence for this decision.' },
          { text: 'Choose neither and fine-tune your own', why: 'Both already pass your bar.' }
        ],
        answer: 1,
        hint: 'What does your own test set say about the bar?'
      },
      {
        id: 'cm-pick',
        title: 'Pick the cheapest model that qualifies',
        instructions: `<p>Write <code>pickModel(models, needs, tokens)</code>:</p>
          <ul>
            <li><code>needs</code> is <code>{ minQuality, maxTtftMs, vision }</code>; when <code>vision</code> is true the model must have <code>vision: true</code>.</li>
            <li><code>tokens</code> is <code>{ input, output }</code> for one request.</li>
            <li>Return the <code>id</code> of the qualifying model with the lowest cost per request (prices are per million tokens), or <code>null</code> if none qualifies.</li>
          </ul>
          <p>Test it on the toy catalogue <code>AI.models</code>.</p>`,
        starter: `function pickModel(models, needs, tokens) {
  // filter by the needs, then find the cheapest per request
}

console.log(pickModel(AI.models, { minQuality: 70, maxTtftMs: 600, vision: false }, { input: 800, output: 20 }));
console.log(pickModel(AI.models, { minQuality: 90, maxTtftMs: 2000, vision: true }, { input: 2000, output: 500 }));`,
        solution: `function pickModel(models, needs, tokens) {
  const cost = (m) => (tokens.input * m.inPrice + tokens.output * m.outPrice) / 1e6;
  const ok = models.filter((m) => m.quality >= needs.minQuality && m.ttftMs <= needs.maxTtftMs && (!needs.vision || m.vision));
  if (!ok.length) return null;
  return ok.reduce((best, m) => (cost(m) < cost(best) ? m : best)).id;
}

console.log(pickModel(AI.models, { minQuality: 70, maxTtftMs: 600, vision: false }, { input: 800, output: 20 }));
console.log(pickModel(AI.models, { minQuality: 90, maxTtftMs: 2000, vision: true }, { input: 2000, output: 500 }));`,
        tests: `
          test('a cheap router', () => assertEqual(pickModel(AI.models, { minQuality: 70, maxTtftMs: 600, vision: false }, { input: 800, output: 20 }), 'fast-s'));
          test('needs the frontier model', () => assertEqual(pickModel(AI.models, { minQuality: 90, maxTtftMs: 2000, vision: true }, { input: 2000, output: 500 }), 'frontier-xl'));
          test('vision rules out the open models', () => assertEqual(pickModel(AI.models, { minQuality: 60, maxTtftMs: 2000, vision: true }, { input: 100, output: 100 }), 'fast-s'));
          test('nothing qualifies', () => assertEqual(pickModel(AI.models, { minQuality: 99, maxTtftMs: 100, vision: false }, { input: 1, output: 1 }), null));
          test('quality 80 without vision', () => assertEqual(pickModel(AI.models, { minQuality: 80, maxTtftMs: 2000, vision: false }, { input: 1000, output: 1000 }), 'open-70b'));
        `,
        hint: 'filter first, then reduce to the cheapest. Remember to divide by 1,000,000.'
      }
    ],
    quiz: [
      { q: 'What does "open weights" mean?', options: ['The model is free to use through an API', 'The trained parameters are published, so anyone can run the model', 'The model has no safety training', 'The model is small'], answer: 1, explain: 'You can host it yourself or rent it from many providers.' },
      { q: 'Which number best predicts how a model will do in your product?', options: ['Its leaderboard rank', 'Its pass rate on your own test set', 'Its parameter count', 'Its release date'], answer: 1, explain: 'Your data, your task.' },
      { q: 'Output tokens usually cost…', options: ['The same as input', 'Less than input', 'Several times more than input', 'Nothing'], answer: 2, explain: 'Generating is more expensive than reading.' },
      { q: 'What is benchmark contamination?', options: ['Benchmark questions ended up in training data, so scores measure memory', 'A bug in the benchmark code', 'Too many models on a leaderboard', 'A slow benchmark'], answer: 0, explain: 'Leaked questions inflate scores.' },
      { q: 'When are reasoning models worth their extra cost?', options: ['Always', 'For multi-step problems such as maths, code and planning', 'For greeting messages', 'Never'], answer: 1, explain: 'They spend tokens thinking before answering.' },
      { q: 'Why call models through a single adapter in your code?', options: ['It makes switching models a configuration change', 'It is required by providers', 'It makes models smarter', 'It removes the need for tests'], answer: 0, explain: 'New models arrive constantly; switching should be cheap.' }
    ],
    project: {
      id: 'cm-project',
      kind: 'steps',
      title: 'Choose a model for a clinic\'s note assistant',
      instructions: '<p>A chain of clinics wants a feature that turns a doctor\'s dictated notes (about 3,000 input tokens) into a structured summary (about 400 output tokens). 20,000 notes a month. Patient data must not leave the clinic\'s own cloud account, and summaries must be at least as good as the current manual process.</p>',
      steps: [
        {
          id: 'cm-proj-hard',
          kind: 'scenario',
          type: 'choice',
          title: 'The hard requirement',
          instructions: '<p>Which requirement narrows the choice most?</p>',
          options: [
            { text: 'Speed', why: 'Notes are not real-time; a few seconds is fine.' },
            { text: 'Data must stay in the clinic\'s own cloud account', why: 'Yes. It rules out any model you cannot run (or have a provider run) inside that account.' },
            { text: 'Monthly volume', why: '20,000 notes is modest.' },
            { text: 'Context window', why: '3,400 tokens fits every model.' }
          ],
          answer: 1,
          hint: 'Which one is a yes/no rule rather than a trade-off?'
        },
        {
          id: 'cm-proj-cost',
          kind: 'estimate',
          title: 'Monthly cost of the open 70B model',
          instructions: '<p>The open-weight 70B model, hosted in their account by a provider, costs <b>$0.60 per million input</b> and <b>$0.80 per million output</b> tokens. What is the monthly bill in dollars?</p>',
          answer: 42.4,
          range: [41, 44],
          unit: 'dollars',
          steps: 'Input: 20,000 × 3,000 = 60M × $0.60 = $36. Output: 20,000 × 400 = 8M × $0.80 = $6.40. Total <b>$42.40</b> a month. Cost is not the problem here; quality and data rules are.',
          hint: 'Input and output separately, per million.'
        },
        {
          id: 'cm-proj-plan',
          kind: 'decision',
          title: 'Your selection plan',
          instructions: '<p>Describe how you would choose and validate the model.</p>',
          prompts: [{ label: 'Shortlist and why', rows: 3 }, { label: 'How you test quality', rows: 3 }, { label: 'How you keep the choice revisable', rows: 2 }],
          checklist: [
            'Shortlist only models that can run inside the clinic\'s account (open weights, or a hosted model offered in that cloud).',
            'Build a test set of real (de-identified) dictations with summaries approved by doctors.',
            'Compare against the manual process with a doctor-written rubric, not a public benchmark.',
            'Pick the cheapest model that clears the bar; keep a human review step.',
            'Use an adapter and re-run the test set when new models appear.'
          ],
          model: `<ul>
            <li><b>Shortlist:</b> two open-weight models (70B and a smaller one) and one hosted model that the cloud provider runs inside the clinic's account. Nothing that sends data elsewhere.</li>
            <li><b>Testing:</b> 60 de-identified dictations with summaries that doctors approved. Doctors score blind summaries from each model with a 5-point rubric (complete, correct, no invented findings). The bar: no worse than the manual summaries, and zero invented findings.</li>
            <li><b>Revisable:</b> all calls go through one adapter; the test set and rubric are kept and re-run quarterly or when a candidate model is released. Doctors still review every summary before it enters the record.</li>
          </ul>`,
          hint: 'Hard rules first, then your own test set.'
        }
      ]
    }
  });
})();
