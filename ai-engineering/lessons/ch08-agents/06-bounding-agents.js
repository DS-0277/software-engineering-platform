(function () {
  window.LESSONS.push({
    id: 'bounding-agents',
    title: 'Bounding Agents',
    summary: 'Keeping autonomous systems safe and affordable: budgets for steps, tokens, money and time; least-privilege permissions; sandboxes; loop and drift detection; human checkpoints; and a kill switch, all enforced in code outside the model.',
    sections: [
      {
        heading: 'Bounds live outside the model',
        html: `
          <p>An agent decides its own next step, so its worst run is limited only by what you allow. "Please do not spend too much" in the prompt is a hope; a counter in the loop is a <b>bound</b>. Every bound in this lesson is enforced by code the model cannot change or talk its way past.</p>
          <p>Think of three questions for every agent:</p>
          <ul>
            <li><b>How much</b> may it spend? (steps, tokens, money, time)</li>
            <li><b>What</b> may it touch? (tools, data, systems, network)</li>
            <li><b>When</b> must a person decide? (risky actions, uncertainty, loops)</li>
          </ul>`
      },
      {
        heading: 'Budgets',
        html: `
          <p>Check every budget <b>before</b> each model or tool call, and stop with a clear status when one runs out:</p>
          <table class="tbl">
            <tr><th>Budget</th><th>Typical bound</th><th>Catches</th></tr>
            <tr><td>Steps</td><td>15 model calls</td><td>Loops, wandering</td></tr>
            <tr><td>Tokens / money</td><td>£0.50 per task, £200 per day per tenant</td><td>Huge contexts, runaway subagents</td></tr>
            <tr><td>Time</td><td>3 minutes wall clock</td><td>Slow tools, stuck waits</td></tr>
            <tr><td>Side effects</td><td>2 refunds per task, £100 total without approval</td><td>Repeated or escalating actions</td></tr>
          </table>
          <p>When a budget runs out, the agent should end <b>gracefully</b>: save its state, tell the user what it did and did not finish, and hand over to a person if needed. A sudden silence is a bad experience; a clear "I could not finish, here is where I got to" is fine.</p>`
      },
      {
        heading: 'Least privilege and sandboxes',
        html: `
          <p>Give an agent the <b>smallest</b> set of tools and permissions that does the job, and scope them to the user it acts for (Lesson 7.4).</p>
          <ul>
            <li><b>Allow-lists</b> over block-lists: name the tools, domains and folders it may use; everything else is denied.</li>
            <li><b>Separate credentials</b> per agent and per tenant, with only the scopes needed. A research agent has no write tokens at all.</li>
            <li><b>Sandboxes</b> for agents that run code or browse: a container with no secrets, a read-only filesystem except a work folder, and network access only to approved hosts.</li>
            <li><b>Read and write split</b>: often the best design is an agent that only reads and <b>proposes</b> changes, and ordinary code (or a person) that applies them.</li>
          </ul>`
      },
      {
        heading: 'Spotting loops and drift',
        html: `
          <p>Budgets stop a bad run eventually. Monitors stop it <b>early</b>:</p>
          <ul>
            <li><b>Repetition</b>: the same tool with the same arguments three times, or the same error twice in a row.</li>
            <li><b>No progress</b>: several steps with no new facts, no ticked plan items, or results it has already seen.</li>
            <li><b>Drift</b>: tool calls that do not fit the goal (a refund agent suddenly searching for staff email addresses), often a sign of prompt injection.</li>
            <li><b>Escalation</b>: rising amounts or widening scope ("refund one order" becoming "refund all orders").</li>
          </ul>
          <p>On a trip, pause the run, record why, and either ask the model to re-plan with a warning or hand the task to a person. The scene below shows a guard catching a loop.</p>`
      },
      {
        heading: 'Human checkpoints and the kill switch',
        html: `
          <p>Decide in advance where a person steps in: before irreversible actions, above money or data thresholds, when the agent says it is unsure, and when a monitor trips. Make approval easy: show the exact action, why the agent wants it, and what it already did.</p>
          <p>And keep a <b>kill switch</b>: one flag, checked every step, that stops a specific run, every run of an agent, or all agents for a tenant. Test that it works. Alongside it, keep the audit trail of Lesson 7.4 for every agent action, so after an incident you can see exactly what happened and undo what can be undone.</p>`,
        tip: 'Write the bounds down as a short "agent card": its goal, tools, budgets, approval rules and owner. If you cannot fill it in, the agent is not ready to ship.'
      }
    ],
    mistakes: [
      'Bounds written in the prompt instead of enforced in code.',
      'Checking a budget after the expensive call instead of before it.',
      'Stopping silently when a budget runs out instead of reporting progress.',
      'Giving an agent broad credentials "to be safe" instead of the narrowest ones.',
      'Running agent-written code outside a sandbox.',
      'No kill switch, or one that has never been tested.'
    ],
    recap: [
      'Every bound is enforced in code the model cannot change.',
      'Budget steps, tokens and money, time and side effects; check before each call and end gracefully.',
      'Least privilege: allow-lists, narrow per-tenant credentials, sandboxes, and agents that propose rather than apply.',
      'Monitors catch repetition, lack of progress, drift and escalation early.',
      'Plan human checkpoints, keep a tested kill switch and an audit trail.'
    ],
    exercises: [
      {
        id: 'bd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which bound catches it?',
        instructions: '<p>Choose the bound that would catch each problem first.</p>',
        buckets: ['Budget', 'Permission or sandbox', 'Monitor', 'Human checkpoint'],
        items: [
          { text: 'An agent calls search_help with "returns" for the fifth time in a row', bucket: 'Monitor', why: 'Repetition detection trips before the step budget.' },
          { text: 'A research agent tries to call issue_refund', bucket: 'Permission or sandbox', why: 'It should not have the tool at all.' },
          { text: 'A run has used £0.50 of tokens on one task', bucket: 'Budget', why: 'A per-task money budget.' },
          { text: 'An agent wants to cancel a £640 order', bucket: 'Human checkpoint', why: 'Irreversible and above the threshold.' },
          { text: 'Agent-written code tries to read ~/.aws/credentials', bucket: 'Permission or sandbox', why: 'A sandbox has no secrets to read.' },
          { text: 'A refund agent starts searching for staff email addresses', bucket: 'Monitor', why: 'Drift away from the goal, often injection.' }
        ],
        hint: 'Spending, access, behaviour, or a decision a person should make?'
      },
      {
        id: 'bd-worst',
        kind: 'estimate',
        title: 'The worst case',
        instructions: '<p>An agent may make at most 20 model calls per task. Each call is capped at 30,000 input tokens and 2,000 output tokens. Input costs £2.40 and output £12 per million tokens. What is the most one task can cost, in pounds?</p>',
        answer: 1.92,
        range: [1.85, 2],
        unit: 'pounds',
        steps: ['Input: 20 × 30,000 = 600,000 tokens × £2.40/M = £1.44', 'Output: 20 × 2,000 = 40,000 tokens × £12/M = £0.48', 'Total £1.92'],
        hint: 'Bounds let you compute the worst case before it happens.'
      },
      {
        id: 'bd-guard',
        title: 'A loop guard',
        instructions: `<p>Write <code>createGuard({ maxRepeats = 3, maxErrorsInARow = 2 })</code>. It returns an object with <code>check(call, result)</code>, called after every tool call, where <code>call</code> is <code>{ name, input }</code> and <code>result</code> is <code>{ isError }</code>. <code>check</code> returns <code>null</code> when all is well, or a reason string:</p>
          <ul>
            <li><code>'repeat: NAME'</code> when the same name with the same input (compare with <code>JSON.stringify</code>) has now been seen <code>maxRepeats</code> times in total in this run;</li>
            <li><code>'errors: N in a row'</code> when the last <code>maxErrorsInARow</code> results were all errors, with N = that number.</li>
          </ul>
          <p>Check repeats first. A successful result resets the error streak.</p>`,
        starter: `function createGuard({ maxRepeats = 3, maxErrorsInARow = 2 } = {}) {
}

const g = createGuard();
const c = { name: 'search_help', input: { query: 'returns' } };
console.log(g.check(c, { isError: false }), g.check(c, { isError: false }), g.check(c, { isError: false }));`,
        solution: `function createGuard({ maxRepeats = 3, maxErrorsInARow = 2 } = {}) {
  const seen = new Map();
  let streak = 0;
  return {
    check(call, result) {
      const key = call.name + ' ' + JSON.stringify(call.input);
      const n = (seen.get(key) || 0) + 1;
      seen.set(key, n);
      streak = result.isError ? streak + 1 : 0;
      if (n >= maxRepeats) return 'repeat: ' + call.name;
      if (streak >= maxErrorsInARow) return 'errors: ' + streak + ' in a row';
      return null;
    }
  };
}

const g = createGuard();
const c = { name: 'search_help', input: { query: 'returns' } };
console.log(g.check(c, { isError: false }), g.check(c, { isError: false }), g.check(c, { isError: false }));`,
        tests: `
          const ok = { isError: false }, bad = { isError: true };
          test('third identical call trips', () => { const g = createGuard(); const c = { name: 'a', input: { x: 1 } }; assertEqual([g.check(c, ok), g.check(c, ok), g.check(c, ok)], [null, null, 'repeat: a']); });
          test('different inputs are different calls', () => { const g = createGuard(); assertEqual([g.check({ name: 'a', input: { x: 1 } }, ok), g.check({ name: 'a', input: { x: 2 } }, ok), g.check({ name: 'a', input: { x: 3 } }, ok)], [null, null, null]); });
          test('errors in a row', () => { const g = createGuard(); assertEqual([g.check({ name: 'a', input: 1 }, bad), g.check({ name: 'b', input: 1 }, bad)], [null, 'errors: 2 in a row']); });
          test('a success resets the streak', () => { const g = createGuard({ maxErrorsInARow: 2 }); g.check({ name: 'a', input: 1 }, bad); g.check({ name: 'b', input: 1 }, ok); assertEqual(g.check({ name: 'c', input: 1 }, bad), null); });
          test('options', () => { const g = createGuard({ maxRepeats: 2 }); const c = { name: 'z', input: {} }; g.check(c, ok); assertEqual(g.check(c, ok), 'repeat: z'); });
          test('repeat is reported before errors', () => { const g = createGuard({ maxRepeats: 2 }); const c = { name: 'q', input: {} }; g.check(c, bad); assertEqual(g.check(c, bad), 'repeat: q'); });
        `,
        hint: 'A Map of call keys to counts, and a number for the error streak.'
      }
    ],
    quiz: [
      { q: 'Where must an agent\'s budgets be enforced?', options: ['In the system prompt', 'In code checked before each call', 'In the model\'s memory', 'In the user interface only'], answer: 1, explain: 'Prompts are hopes; code is a bound.' },
      { q: 'What should happen when a budget runs out?', options: ['Silent stop', 'Save state and tell the user what was and was not done', 'Raise the budget automatically', 'Retry from the start'], answer: 1, explain: 'End gracefully.' },
      { q: 'Which is least privilege for a research agent?', options: ['Admin credentials', 'Read-only tools and no write tokens', 'All company tools', 'The developer\'s own token'], answer: 1, explain: 'Only what the job needs.' },
      { q: 'A refund agent starts listing staff email addresses. What is this?', options: ['Normal planning', 'Drift, possibly from prompt injection', 'A budget problem', 'A sandbox'], answer: 1, explain: 'Calls that do not fit the goal.' },
      { q: 'What is the kill switch?', options: ['Deleting the model', 'A flag checked every step that stops runs immediately', 'A rate limit', 'A longer timeout'], answer: 1, explain: 'And it must be tested.' },
      { q: 'Why can you compute an agent\'s worst-case cost?', options: ['Models are cheap', 'Step and token caps bound it', 'Costs are fixed', 'You cannot'], answer: 1, explain: 'Bounds make the worst case known.' }
    ],
    project: {
      id: 'bd-project',
      title: 'A bounded agent run',
      instructions: `<p>Write <code>async boundedRun({ chat, tools, run, goal, limits = {}, allow, killed = () =&gt; false })</code>. It runs the agent loop (finish tool or plain text ends it, as in Lesson 8.2) with these bounds, checked in this order <b>before every model call</b>:</p>
        <ol>
          <li><code>killed()</code> returns true → stop with <code>'killed'</code>;</li>
          <li>model calls made ≥ <code>limits.steps</code> (default 10) → <code>'max-steps'</code>;</li>
          <li>total tokens (<code>usage.input + usage.output</code>) ≥ <code>limits.tokens</code> (default Infinity) → <code>'budget'</code>.</li>
        </ol>
        <p>For each tool call: if <code>allow</code> is given and <code>allow.includes(name)</code> is false, do not run it; send back <code>{ content: 'Not allowed: NAME', isError: true }</code> and add the name to <code>denied</code>. Otherwise run it.</p>
        <p>Return <code>{ status, answer, steps, tokens, denied }</code> (<code>answer</code> is <code>null</code> unless done).</p>`,
      starter: `async function boundedRun({ chat, tools, run, goal, limits = {}, allow, killed = () => false }) {
}

const shop = AI.shop();
console.log(await boundedRun({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'Where is order OL-1043?', allow: ['get_order', 'search_help'] }));`,
      solution: `async function boundedRun({ chat, tools, run, goal, limits = {}, allow, killed = () => false }) {
  const maxSteps = limits.steps ?? 10, maxTokens = limits.tokens ?? Infinity;
  const messages = [{ role: 'user', content: goal }];
  const denied = [];
  let steps = 0, tokens = 0;
  const end = (status, answer = null) => ({ status, answer, steps, tokens, denied });
  while (true) {
    if (killed()) return end('killed');
    if (steps >= maxSteps) return end('max-steps');
    if (tokens >= maxTokens) return end('budget');
    const reply = await chat({ tools, messages });
    steps++;
    tokens += reply.usage ? reply.usage.input + reply.usage.output : 0;
    const calls = reply.toolCalls || [];
    const finish = calls.find((c) => c.name === 'finish');
    if (finish) return end('done', finish.input.answer);
    if (!calls.length) return end('done', reply.text);
    messages.push({ role: 'assistant', content: reply.text, toolCalls: calls });
    for (const call of calls) {
      let out;
      if (allow && !allow.includes(call.name)) { out = { content: 'Not allowed: ' + call.name, isError: true }; denied.push(call.name); }
      else out = run(call.name, call.input);
      messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
    }
  }
}

const shop = AI.shop();
console.log(await boundedRun({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'Where is order OL-1043?', allow: ['get_order', 'search_help'] }));`,
      tests: `
        const fixed = (plan) => { let i = 0; return async () => { const s = plan[Math.min(i++, plan.length - 1)]; return { text: s.text || '', toolCalls: (s.toolCalls || []).map((c, k) => ({ id: 'c' + i + k, ...c })), stopReason: s.toolCalls ? 'tool_use' : 'end', usage: { input: 900, output: 100 } }; }; };
        const loop = [{ toolCalls: [{ name: 'search_help', input: { query: 'x' } }] }];
        test('denies tools outside the allow-list', async () => { const shop = AI.shop(); const r = await boundedRun({ chat: fixed([{ toolCalls: [{ name: 'issue_refund', input: { order_id: 'OL-1043', amount: 85, reason: 'late' } }] }, { text: 'I cannot refund that.' }]), tools: shop.tools, run: shop.run, goal: 'g', allow: ['get_order'] }); assertEqual(r, { status: 'done', answer: 'I cannot refund that.', steps: 2, tokens: 2000, denied: ['issue_refund'] }); assertEqual(shop.refunds.length, 0); });
        test('step limit', async () => { const shop = AI.shop(); assertEqual((await boundedRun({ chat: fixed(loop), tools: shop.tools, run: shop.run, goal: 'g', limits: { steps: 3 } })).status, 'max-steps'); });
        test('token budget', async () => { const shop = AI.shop(); const r = await boundedRun({ chat: fixed(loop), tools: shop.tools, run: shop.run, goal: 'g', limits: { tokens: 2500 } }); assertEqual([r.status, r.steps, r.tokens], ['budget', 3, 3000]); });
        test('kill switch is checked first', async () => { const shop = AI.shop(); let n = 0; const r = await boundedRun({ chat: fixed(loop), tools: shop.tools, run: shop.run, goal: 'g', killed: () => ++n > 2, limits: { steps: 2 } }); assertEqual([r.status, r.steps], ['killed', 2]); });
        test('finish tool', async () => { const shop = AI.shop(); assertEqual((await boundedRun({ chat: fixed([{ toolCalls: [{ name: 'finish', input: { answer: 'ok' } }] }]), tools: shop.tools, run: shop.run, goal: 'g' })).answer, 'ok'); });
        test('works with the toy model', async () => { const shop = AI.shop(); const r = await boundedRun({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'Where is order OL-1043?', allow: ['get_order'] }); assertEqual([r.status, r.steps, r.denied], ['done', 2, []]); });
      `,
      hint: 'Write a small end(status) helper and check the three bounds at the top of the loop.'
    }
  });
})();
