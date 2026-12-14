(function () {
  window.LESSONS.push({
    id: 'reasoning-models',
    title: 'Reasoning Models and Thinking',
    summary: 'Chain-of-thought prompting and why "thinking first" helps, reasoning models that think by themselves, thinking budgets and effort levels, how prompting changes for them, what thinking costs in tokens and latency, and when a reasoning model is worth it.',
    sections: [
      {
        heading: 'Thinking out loud helps',
        html: `
          <p>A model produces each token with a fixed amount of computation. A hard problem answered in one word gets one token\'s worth of thought. If the model first <b>writes out its reasoning</b>, each written step becomes context for the next, so the model effectively gets more computation and can check intermediate results. This is <b>chain-of-thought</b> (CoT).</p>
          <p>With non-reasoning models you trigger it in the prompt:</p>
          <ul>
            <li>"Think step by step before answering."</li>
            <li>Better: give the steps. "First list the order dates. Then work out which are more than 30 days old. Then answer."</li>
            <li>Separate thinking from the answer with tags: "Reason inside &lt;thinking&gt; tags, then give only the result inside &lt;answer&gt; tags." Your code shows only the answer.</li>
          </ul>
          <p>CoT helps most on maths, logic, multi-step questions, and decisions with several rules. It does little for simple lookups or style tasks, and costs extra output tokens.</p>`
      },
      {
        heading: 'Reasoning models',
        html: `
          <p><b>Reasoning models</b> (also called "thinking" models) were trained, largely with reinforcement learning on problems with checkable answers, to produce a long internal chain of thought <b>before</b> the visible answer. They explore approaches, check their work and backtrack, without being asked.</p>
          <p>Practical differences:</p>
          <ul>
            <li><b>Thinking tokens.</b> The reasoning is generated as tokens, billed as output, and may be thousands of tokens long. Some APIs return it (or a summary of it); some hide it.</li>
            <li><b>Controls.</b> Instead of (or as well as) temperature, you set a <b>thinking budget</b> (maximum thinking tokens) or an <b>effort</b> level (low, medium, high). Some models decide adaptively how much to think.</li>
            <li><b>Latency.</b> Time to the first visible token can be many seconds. Stream the progress, or run such tasks in the background.</li>
            <li><b>Many hybrid models</b> can switch thinking on and off per request, so one model serves both quick and hard tasks.</li>
          </ul>
          <p>The race widget below compares a fast model and a reasoning model on easy and hard questions: watch the thinking tokens, time and accuracy.</p>`
      },
      {
        heading: 'Prompting reasoning models',
        html: `
          <p>Some habits from older models work less well here:</p>
          <ul>
            <li><b>Give the goal, not the method.</b> Reasoning models usually plan better than a step list you write. State the problem, the constraints and what a good answer looks like; let them work out the steps.</li>
            <li><b>Skip "think step by step".</b> They already do; repeating it adds little.</li>
            <li><b>Be clear about success.</b> "The answer must satisfy all five rules below, and say which rule decided it." Precise criteria help them check their own work.</li>
            <li><b>Do not over-constrain thinking.</b> Few-shot examples of the <b>final answer format</b> help; examples dictating the reasoning can hurt.</li>
            <li><b>Read the thinking when debugging</b> (if available). It often shows exactly which instruction was misunderstood.</li>
          </ul>`,
        tip: 'Thinking text is not a faithful log of how the model decided. Use it for debugging hints, not as an audit trail or a user-facing explanation.'
      },
      {
        heading: 'Cost, latency and when to use them',
        html: `
          <table class="tbl">
            <tr><th>Use a reasoning model (or turn thinking on)</th><th>Use a fast model (thinking off)</th></tr>
            <tr><td>Multi-step maths, data analysis, planning</td><td>Classification, extraction, routing</td></tr>
            <tr><td>Hard code generation and debugging</td><td>Simple rewrites, summaries, translations</td></tr>
            <tr><td>Decisions with many interacting rules</td><td>Lookups in provided documents</td></tr>
            <tr><td>Agents planning many tool calls (Chapter 7)</td><td>Chat where a quick reply matters most</td></tr>
            <tr><td>Rare, high-value tasks where quality beats cost</td><td>High-volume, low-margin tasks</td></tr>
          </table>
          <p>The cost difference can be large. A question with a 200-token answer might use 3,000 thinking tokens, so its output cost is 16 times higher. Measure: run your evaluation set with thinking off, low and high, and pick the cheapest setting that meets the bar. Often a router (Lesson 3.6) sends only the hard requests to thinking.</p>`
      },
      {
        heading: 'Other ways to spend compute for quality',
        html: `
          <ul>
            <li><b>Self-consistency.</b> Ask the same question several times at a moderate temperature and take the most common answer. Simple, and effective for questions with one right answer.</li>
            <li><b>Generate then verify.</b> One call produces an answer; a second call (or code) checks it against the rules. Retry if the check fails.</li>
            <li><b>Decompose.</b> Split a large task into a chain of smaller prompts, each easy (Chapter 7 calls these workflows).</li>
          </ul>
          <p>All of them trade more tokens and time for better answers. Use them where your evaluation shows the gain is worth it.</p>`
      }
    ],
    mistakes: [
      'Using a reasoning model for simple, high-volume tasks.',
      'Forgetting that thinking tokens are billed as output.',
      'Giving a reasoning model a rigid step-by-step method instead of the goal and success criteria.',
      'Showing raw thinking to users as an explanation.',
      'Not setting a thinking budget or effort level, then being surprised by latency.'
    ],
    recap: [
      'Writing out reasoning gives the model more computation per answer: chain-of-thought.',
      'Reasoning models think by themselves before answering; you control budget or effort, and pay for thinking tokens as output.',
      'Prompt them with the goal, constraints and success criteria rather than a fixed method.',
      'Use them for multi-step, high-value tasks; use fast models for simple, high-volume ones, and measure both.',
      'Self-consistency, generate-then-verify and decomposition are other ways to trade compute for quality.'
    ],
    exercises: [
      {
        id: 'rm-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Thinking on or off?',
        instructions: '<p>For each task, would you turn thinking on (or use a reasoning model)?</p>',
        buckets: ['Thinking on', 'Thinking off'],
        items: [
          { text: 'Find the bug in a 300-line function that fails one test', bucket: 'Thinking on', why: 'Multi-step code reasoning.' },
          { text: 'Detect the language of a support message', bucket: 'Thinking off', why: 'Trivial, high volume.' },
          { text: 'Check whether a proposed rota breaks any of 12 staffing rules', bucket: 'Thinking on', why: 'Many interacting rules.' },
          { text: 'Turn a bullet list into a friendly paragraph', bucket: 'Thinking off', why: 'A style task.' },
          { text: 'Plan the steps of a data migration across three databases', bucket: 'Thinking on', why: 'Planning with dependencies.' },
          { text: 'Pull the invoice number out of an email', bucket: 'Thinking off', why: 'Simple extraction.' }
        ],
        hint: 'Does it need several dependent steps or rules?'
      },
      {
        id: 'rm-cost',
        kind: 'estimate',
        title: 'The price of thinking',
        instructions: '<p>A model charges <b>$10 per million output tokens</b>. An answer is <b>250</b> tokens. With thinking on, the model also uses <b>4,750</b> thinking tokens. The feature runs <b>100,000</b> times a month. How many extra dollars a month does thinking cost?</p>',
        answer: 4750,
        range: [4700, 4800],
        unit: 'dollars',
        steps: 'Extra tokens: 100,000 × 4,750 = 475M. At $10 per million: <b>$4,750</b> a month extra, on top of $250 for the visible answers. Thinking costs 19 times the answer.',
        hint: 'Only the thinking tokens are extra.'
      },
      {
        id: 'rm-vote',
        title: 'Self-consistency',
        instructions: `<p>Write <code>async function vote(ask, n)</code> that calls <code>ask()</code> <code>n</code> times (it resolves to a string answer), normalises each answer with <code>trim().toLowerCase()</code>, and returns <code>{ answer, votes, agreement }</code>: the most common normalised answer (ties go to the one that reached the top count first), how many votes it got, and <code>votes / n</code>.</p>`,
        starter: `async function vote(ask, n) {
}

const answers = ['42', ' 42 ', '41', '42', '40'];
const ask = async () => answers.shift();
console.log(await vote(ask, 5));`,
        solution: `async function vote(ask, n) {
  const counts = new Map();
  let best = null, bestCount = 0;
  for (let i = 0; i < n; i++) {
    const a = (await ask()).trim().toLowerCase();
    const c = (counts.get(a) || 0) + 1;
    counts.set(a, c);
    if (c > bestCount) { best = a; bestCount = c; }
  }
  return { answer: best, votes: bestCount, agreement: bestCount / n };
}

const answers = ['42', ' 42 ', '41', '42', '40'];
const ask = async () => answers.shift();
console.log(await vote(ask, 5));`,
        tests: `
          const seq = (list) => async () => list.shift();
          test('takes the majority', async () => assertEqual(await vote(seq(['42', ' 42 ', '41', '42', '40']), 5), { answer: '42', votes: 3, agreement: 0.6 }));
          test('normalises case and spaces', async () => assertEqual((await vote(seq(['Paris', 'paris ', 'Lyon']), 3)).answer, 'paris'));
          test('ties go to the first to reach the top', async () => assertEqual((await vote(seq(['a', 'b', 'b', 'a']), 4)).answer, 'b'));
          test('calls ask n times', async () => { let calls = 0; await vote(async () => { calls++; return 'x'; }, 7); assertEqual(calls, 7); });
        `,
        hint: 'A Map of counts, and update the leader only when a count becomes strictly larger.'
      }
    ],
    quiz: [
      { q: 'Why does chain-of-thought help on hard problems?', options: ['Written steps give the model more computation and context before answering', 'It makes the model bigger', 'It lowers cost', 'It disables sampling'], answer: 0, explain: 'Each step becomes input for the next.' },
      { q: 'Thinking tokens are usually billed as…', options: ['Output tokens', 'Free', 'Input tokens', 'A flat fee'], answer: 0, explain: 'Even when hidden.' },
      { q: 'How should you prompt a reasoning model?', options: ['Give the goal, constraints and success criteria; let it plan', 'Dictate every reasoning step', 'Say "think step by step" five times', 'Use only one word'], answer: 0, explain: 'They plan well; clear criteria help them check.' },
      { q: 'Which task suits a fast, non-thinking model?', options: ['Extracting an invoice number', 'Planning a migration', 'Debugging a race condition', 'Proving a theorem'], answer: 0, explain: 'Simple extraction.' },
      { q: 'Self-consistency means…', options: ['Sampling several answers and taking the most common', 'Using one fixed seed', 'Asking the user twice', 'Using temperature 0'], answer: 0, explain: 'Majority vote across samples.' },
      { q: 'Can you treat the visible thinking as a faithful record of how the model decided?', options: ['No: use it as a debugging hint, not an audit trail', 'Yes, always', 'Only at temperature 0', 'Only for small models'], answer: 0, explain: 'It is not guaranteed to be faithful.' }
    ],
    project: {
      id: 'rm-project',
      title: 'Decide when to think',
      instructions: `<p>Build a router that turns thinking on only when it is likely to help. Write <code>planRequest(task)</code> where <code>task</code> is <code>{ text, kind, valueUsd }</code>:</p>
        <ul>
          <li><code>kind</code> is one of <code>'classify'</code>, <code>'extract'</code>, <code>'rewrite'</code>, <code>'analyse'</code>, <code>'code'</code>, <code>'plan'</code>.</li>
          <li>Thinking is <b>off</b> for classify, extract and rewrite.</li>
          <li>For analyse, code and plan: <code>'high'</code> effort if <code>valueUsd >= 50</code>, otherwise <code>'low'</code>.</li>
          <li>Also turn thinking on at <code>'low'</code> for any kind if the text contains 3 or more of these words (case-insensitive, whole words): <code>if</code>, <code>unless</code>, <code>then</code>, <code>except</code>, <code>calculate</code>, <code>compare</code>, <code>why</code>. Never lower an effort already set.</li>
        </ul>
        <p>Return <code>{ model, effort }</code>: model <code>'fast-s'</code> with effort <code>'off'</code>, or <code>'balanced-m'</code> with <code>'low'</code> or <code>'high'</code>. Throw for an unknown kind.</p>`,
      starter: `function planRequest(task) {
}

console.log(planRequest({ text: 'Is this about billing?', kind: 'classify', valueUsd: 0.01 }));
console.log(planRequest({ text: 'Review this contract clause', kind: 'analyse', valueUsd: 200 }));
console.log(planRequest({ text: 'Calculate the refund if the item was opened, unless it was faulty, then compare with policy', kind: 'extract', valueUsd: 1 }));`,
      solution: `const THINK_KINDS = ['analyse', 'code', 'plan'];
const FAST_KINDS = ['classify', 'extract', 'rewrite'];
const CUE_WORDS = ['if', 'unless', 'then', 'except', 'calculate', 'compare', 'why'];

function planRequest(task) {
  if (!THINK_KINDS.includes(task.kind) && !FAST_KINDS.includes(task.kind)) throw new Error('unknown kind: ' + task.kind);
  let effort = 'off';
  if (THINK_KINDS.includes(task.kind)) effort = task.valueUsd >= 50 ? 'high' : 'low';
  const words = task.text.toLowerCase().split(/[^a-z]+/);
  const cues = words.filter((w) => CUE_WORDS.includes(w)).length;
  if (cues >= 3 && effort === 'off') effort = 'low';
  return effort === 'off' ? { model: 'fast-s', effort } : { model: 'balanced-m', effort };
}

console.log(planRequest({ text: 'Is this about billing?', kind: 'classify', valueUsd: 0.01 }));
console.log(planRequest({ text: 'Review this contract clause', kind: 'analyse', valueUsd: 200 }));
console.log(planRequest({ text: 'Calculate the refund if the item was opened, unless it was faulty, then compare with policy', kind: 'extract', valueUsd: 1 }));`,
      tests: `
        test('classification is fast', () => assertEqual(planRequest({ text: 'Is this about billing?', kind: 'classify', valueUsd: 0.01 }), { model: 'fast-s', effort: 'off' }));
        test('valuable analysis thinks hard', () => assertEqual(planRequest({ text: 'Review this clause', kind: 'analyse', valueUsd: 200 }), { model: 'balanced-m', effort: 'high' }));
        test('cheap code thinks a little', () => assertEqual(planRequest({ text: 'Fix the bug', kind: 'code', valueUsd: 5 }), { model: 'balanced-m', effort: 'low' }));
        test('reasoning cue words turn thinking on', () => assertEqual(planRequest({ text: 'Calculate the refund if opened, unless faulty', kind: 'extract', valueUsd: 1 }), { model: 'balanced-m', effort: 'low' }));
        test('cue words do not lower high effort', () => assertEqual(planRequest({ text: 'Why, if, then?', kind: 'plan', valueUsd: 100 }).effort, 'high'));
        test('whole words only', () => assertEqual(planRequest({ text: 'Gifted thence whys', kind: 'rewrite', valueUsd: 1 }).effort, 'off'));
        test('unknown kind throws', () => assertThrows(() => planRequest({ text: 'x', kind: 'poem', valueUsd: 1 })));
      `,
      hint: 'Decide the effort from the kind first, then count cue words and only raise "off" to "low".'
    }
  });
})();
