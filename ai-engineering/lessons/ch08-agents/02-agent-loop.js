(function () {
  window.LESSONS.push({
    id: 'agent-loop',
    title: 'The Agent Loop',
    summary: 'The loop at the heart of every agent: a goal, tools and rules in the prompt; act, observe, repeat; an explicit way to say "done"; planning and checking along the way; and why every agent needs budgets because its context, cost and risk grow with each step.',
    sections: [
      {
        heading: 'Goal, tools, loop',
        html: `
          <p>An agent is the tool loop of Lesson 7.3 given a bigger job. Three things turn the loop into an agent:</p>
          <ul>
            <li>a <b>goal</b> instead of a single question: "find out why Ana\'s order is late and tell her what happens next";</li>
            <li><b>tools</b> to look and act: orders, courier tracking, the help centre, email;</li>
            <li><b>rules</b> about how to work: check before acting, ask when unsure, stop when done, never refund over £100.</li>
          </ul>
          <p>Each turn of the loop has the same shape: the model looks at everything so far, <b>decides</b> the next action, your code <b>acts</b>, and the result is <b>observed</b> by being appended to the context. Then it goes round again.</p>
          <pre class="w-code">context = [rules, goal]
until done or out of budget:
  decision = model(context, tools)        # think
  result   = run(decision)                # act
  context  = context + decision + result  # observe</pre>`
      },
      {
        heading: 'Saying "done"',
        html: `
          <p>A chat assistant is done when it writes an answer. An agent needs a clearer signal, because it may write notes to itself along the way. Two common designs:</p>
          <table class="tbl">
            <tr><th>Design</th><th>How it ends</th><th>Good for</th></tr>
            <tr><td><b>Final text</b></td><td>The model replies without tool calls</td><td>Short tasks, chat-style agents</td></tr>
            <tr><td><b>A finish tool</b></td><td>The model calls <code>finish({ answer, status })</code></td><td>Long tasks; a structured result your code can check; "I could not do it" as a real outcome</td></tr>
          </table>
          <p>Say in the rules what "done" means: "Finish when the customer has a delivery date or you have opened a courier claim." Vague goals produce agents that stop too early or never stop.</p>`,
        examples: [
          {
            code: `// A scripted model lets us test the loop exactly: two lookups, then finish.
const model = AI.scripted([
  { toolCalls: [{ name: 'find_customer', input: { email: 'ana@example.com' } }] },
  { toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] },
  { toolCalls: [{ name: 'finish', input: { answer: 'OL-1043 arrives on 16 December.' } }] }
]);
const shop = AI.shop();
const messages = [{ role: 'user', content: 'Goal: tell Ana (ana@example.com) when her latest order arrives.' }];
for (let step = 1; step <= 6; step++) {
  const reply = await model({ messages });
  const finish = reply.toolCalls.find((c) => c.name === 'finish');
  if (finish) { console.log('done in', step, 'steps:', finish.input.answer); break; }
  messages.push({ role: 'assistant', content: reply.text, toolCalls: reply.toolCalls });
  for (const c of reply.toolCalls) {
    const out = shop.run(c.name, c.input);
    console.log('step', step, c.name, '→', JSON.parse(out.content).summary);
    messages.push({ role: 'tool', toolCallId: c.id, content: out.content, isError: out.isError });
  }
}`
          }
        ]
      },
      {
        heading: 'Plan, act, check',
        html: `
          <p>Good agents do not just react. Three habits, each prompted in the rules or built as tools, make them far more reliable:</p>
          <ul>
            <li><b>Plan first.</b> "Before acting, list the steps you expect." A short plan keeps a long task on track, and a person can review it before anything happens.</li>
            <li><b>Think between steps.</b> After each result, the model notes what it learned and what to do next (the pattern often called <b>ReAct</b>: reason, act, observe). Reasoning models do this internally (Lesson 4.4).</li>
            <li><b>Check before finishing.</b> Re-read the order, run the tests, compare the answer with the goal. A to-do list tool the agent ticks off makes progress visible to it and to you.</li>
          </ul>
          <p>When a result surprises the agent (the courier says "delivered" but the customer says it is not), it should <b>re-plan</b>, not press on with the old plan.</p>`
      },
      {
        heading: 'Every step costs more than the last',
        html: `
          <p>Each step re-sends the whole conversation so far, plus the new call and result. If a task starts at 2,000 tokens and each step adds 500, step 10 sends 6,500 tokens, and the ten steps together send 42,500. Context grows <b>linearly</b>, so total cost grows <b>quadratically</b> with the number of steps. Long runs also slow down and lose focus as the context fills.</p>
          <p>That is why an agent needs <b>budgets</b>: a step limit, a token or money limit, and a time limit, checked before every model call. Watch the meter in the scene below drain as the agent goes round, and see what happens when a confused agent hits the limit.</p>`
      },
      {
        heading: 'Watching an agent work',
        html: `
          <p>You cannot improve what you cannot see. For every run, keep a <b>trace</b>: the goal, each step\'s reasoning, tool calls with arguments, results, errors, tokens and time, and how it ended. Then:</p>
          <ul>
            <li><b>Show progress</b> to the user ("Checking your order… asking the courier…") from the trace, so a 30-second run does not feel stuck.</li>
            <li><b>Read failed runs</b>. Most agent bugs are visible in the trace within a minute: a misleading tool description, a confusing error, a missing stop rule.</li>
            <li><b>Evaluate trajectories</b>, not just final answers (Chapter 9): did it take sensible steps, avoid forbidden tools, and finish within budget?</li>
          </ul>`,
        tip: 'Start every agent with read-only tools and a low step limit. Raise the limit only when traces show runs being cut off while still making progress.'
      }
    ],
    mistakes: [
      'A vague goal with no definition of done, so the agent stops early or never stops.',
      'No step, token or time budget, so one confused run costs a fortune.',
      'Treating context as free, when each step re-sends everything before it.',
      'Letting the agent press on with its first plan after a surprising result.',
      'No trace, so nobody can explain what the agent did.',
      'Giving a new agent write tools before it has proved itself with read-only ones.'
    ],
    recap: [
      'An agent loops: the model decides, your code acts, the result is appended, and it repeats.',
      'Define done explicitly, with final text or a finish tool that returns a structured result.',
      'Plan first, think between steps, check before finishing, and re-plan on surprises.',
      'Context grows every step, so total tokens grow quadratically; budgets are essential.',
      'Keep a full trace of every run for progress updates, debugging and evaluation.'
    ],
    exercises: [
      {
        id: 'al-order',
        kind: 'scenario',
        type: 'order',
        title: 'One turn of the agent loop',
        instructions: '<p>Order what happens in one turn of an agent loop, starting from an existing conversation.</p>',
        items: ['Check the budget before calling the model', 'Send the rules, goal and everything so far to the model', 'The model decides on the next tool call', 'Your code checks the call against its permissions', 'Your code runs the tool', 'Append the call and its result to the context', 'Record the step in the trace'],
        hint: 'Budget first, trace last.'
      },
      {
        id: 'al-tokens',
        kind: 'estimate',
        title: 'Tokens over a run',
        instructions: '<p>An agent\'s first call sends 2,000 tokens. Each step then adds 500 tokens (the call and its result) to what every later call sends. Over 10 model calls, how many input tokens are sent in total?</p>',
        answer: 42500,
        range: [41000, 44000],
        unit: 'tokens',
        steps: ['Call k sends 2,000 + 500 × (k − 1)', 'Ten calls: 10 × 2,000 = 20,000', 'Plus 500 × (0 + 1 + … + 9) = 500 × 45 = 22,500', 'Total 42,500'],
        hint: 'Add up an arithmetic series.'
      },
      {
        id: 'al-agent',
        title: 'An agent with a finish tool',
        instructions: `<p>Write <code>async runAgent({ chat, tools, run, goal, maxSteps = 8 })</code>. Start the conversation with <code>{ role: 'user', content: goal }</code> and call <code>chat({ tools, messages })</code> in a loop:</p>
          <ul>
            <li>If the reply contains a call named <code>finish</code>, stop at once and return <code>{ status: 'done', answer: call.input.answer, steps }</code>. Do not run any other calls from that reply.</li>
            <li>If the reply has no tool calls, return <code>{ status: 'done', answer: reply.text, steps }</code>.</li>
            <li>Otherwise run each call with <code>run(name, input)</code>, append the assistant message and the results, and continue.</li>
            <li>After <code>maxSteps</code> model calls without finishing, return <code>{ status: 'max-steps', answer: null, steps: maxSteps }</code>.</li>
          </ul>
          <p><code>steps</code> is the number of model calls made.</p>`,
        starter: `async function runAgent({ chat, tools, run, goal, maxSteps = 8 }) {
}

const shop = AI.shop();
const model = AI.scripted([
  { toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] },
  { toolCalls: [{ name: 'finish', input: { answer: 'Arrives 16 December.' } }] }
]);
console.log(await runAgent({ chat: model, tools: shop.tools, run: shop.run, goal: 'When does OL-1043 arrive?' }));`,
        solution: `async function runAgent({ chat, tools, run, goal, maxSteps = 8 }) {
  const messages = [{ role: 'user', content: goal }];
  for (let steps = 1; steps <= maxSteps; steps++) {
    const reply = await chat({ tools, messages });
    const calls = reply.toolCalls || [];
    const finish = calls.find((c) => c.name === 'finish');
    if (finish) return { status: 'done', answer: finish.input.answer, steps };
    if (!calls.length) return { status: 'done', answer: reply.text, steps };
    messages.push({ role: 'assistant', content: reply.text, toolCalls: calls });
    for (const call of calls) {
      const out = run(call.name, call.input);
      messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
    }
  }
  return { status: 'max-steps', answer: null, steps: maxSteps };
}

const shop = AI.shop();
const model = AI.scripted([
  { toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] },
  { toolCalls: [{ name: 'finish', input: { answer: 'Arrives 16 December.' } }] }
]);
console.log(await runAgent({ chat: model, tools: shop.tools, run: shop.run, goal: 'When does OL-1043 arrive?' }));`,
        tests: `
          test('finishes with the finish tool', async () => { const shop = AI.shop(); const m = AI.scripted([{ toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] }, { toolCalls: [{ name: 'finish', input: { answer: 'Arrives 16 December.' } }] }]); assertEqual(await runAgent({ chat: m, tools: shop.tools, run: shop.run, goal: 'g' }), { status: 'done', answer: 'Arrives 16 December.', steps: 2 }); assertEqual(shop.calls.length, 1); });
          test('finish wins over other calls in the same reply', async () => { const shop = AI.shop(); const m = AI.scripted([{ toolCalls: [{ name: 'issue_refund', input: { order_id: 'OL-1043', amount: 10, reason: 'late' } }, { name: 'finish', input: { answer: 'ok' } }] }]); const r = await runAgent({ chat: m, tools: shop.tools, run: shop.run, goal: 'g' }); assertEqual(r.steps, 1); assertEqual(shop.refunds.length, 0); });
          test('plain text also ends the run', async () => { const shop = AI.shop(); assertEqual(await runAgent({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'Where is order OL-1043?' }), { status: 'done', answer: 'Order OL-1043 (Linen sofa cover, 85) is on its way, expected 2026-12-16.', steps: 2 }); });
          test('runs out of steps', async () => { const shop = AI.shop(); const m = AI.scripted([{ toolCalls: [{ name: 'search_help', input: { query: 'returns' } }] }]); assertEqual(await runAgent({ chat: m, tools: shop.tools, run: shop.run, goal: 'g', maxSteps: 3 }), { status: 'max-steps', answer: null, steps: 3 }); assertEqual(m.calls(), 3); });
        `,
        hint: 'Look for finish before running anything in the reply.'
      }
    ],
    quiz: [
      { q: 'What turns a tool loop into an agent?', options: ['A bigger model', 'A goal, tools and rules, with the model choosing steps until it is done', 'Streaming', 'A vector database'], answer: 1, explain: 'The model directs a multi-step task.' },
      { q: 'Why give an agent a finish tool?', options: ['It is required by APIs', 'A clear, structured end signal your code can check, including "could not do it"', 'It is cheaper', 'To stream faster'], answer: 1, explain: 'Explicit done beats guessing from text.' },
      { q: 'The courier says "delivered" but the customer says it is not. What should a good agent do?', options: ['Finish with "it was delivered"', 'Re-plan: check the address and proof of delivery, maybe open a claim', 'Refund immediately', 'Stop silently'], answer: 1, explain: 'Surprises call for a new plan.' },
      { q: 'Each step adds 500 tokens to the context. How does the total input cost grow with the number of steps?', options: ['Constant', 'Linearly', 'Roughly quadratically', 'It shrinks'], answer: 2, explain: 'Every call re-sends a growing context.' },
      { q: 'When should the budget be checked?', options: ['Once a day', 'Before every model call', 'Only after the run', 'Never'], answer: 1, explain: 'Stop before spending, not after.' },
      { q: 'What should an agent trace record?', options: ['Only the final answer', 'Goal, each step\'s calls, arguments, results, errors, tokens, time and how it ended', 'Only errors', 'Nothing, for privacy'], answer: 1, explain: 'Traces explain behaviour and feed evals.' }
    ],
    project: {
      id: 'al-project',
      title: 'A budgeted agent',
      instructions: `<p>Write <code>async runBudgeted({ chat, tools, run, goal, maxSteps = 8, maxTokens = Infinity, onStep })</code>. It works like <code>runAgent</code> above (finish tool, plain text, max steps), and also:</p>
        <ul>
          <li>keeps <code>tokens</code>, the running total of <code>usage.input + usage.output</code> over all model calls;</li>
          <li>before each model call, if <code>tokens &gt;= maxTokens</code>, stops with <code>status: 'budget'</code> and <code>answer: null</code>;</li>
          <li>after each step that ran tools, calls <code>onStep({ step, tokens, calls })</code> if given, where <code>calls</code> is the list of tool names in that step;</li>
          <li>returns <code>{ status, answer, steps, tokens }</code>, with <code>steps</code> = model calls made.</li>
        </ul>`,
      starter: `async function runBudgeted({ chat, tools, run, goal, maxSteps = 8, maxTokens = Infinity, onStep }) {
}

const shop = AI.shop();
console.log(await runBudgeted({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'My email is ana@example.com. Where is my latest order?', onStep: (s) => console.log(s) }));`,
      solution: `async function runBudgeted({ chat, tools, run, goal, maxSteps = 8, maxTokens = Infinity, onStep }) {
  const messages = [{ role: 'user', content: goal }];
  let tokens = 0, steps = 0;
  while (steps < maxSteps) {
    if (tokens >= maxTokens) return { status: 'budget', answer: null, steps, tokens };
    const reply = await chat({ tools, messages });
    steps++;
    tokens += (reply.usage ? reply.usage.input + reply.usage.output : 0);
    const calls = reply.toolCalls || [];
    const finish = calls.find((c) => c.name === 'finish');
    if (finish) return { status: 'done', answer: finish.input.answer, steps, tokens };
    if (!calls.length) return { status: 'done', answer: reply.text, steps, tokens };
    messages.push({ role: 'assistant', content: reply.text, toolCalls: calls });
    for (const call of calls) {
      const out = run(call.name, call.input);
      messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
    }
    if (onStep) onStep({ step: steps, tokens, calls: calls.map((c) => c.name) });
  }
  return { status: 'max-steps', answer: null, steps, tokens };
}

const shop = AI.shop();
console.log(await runBudgeted({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'My email is ana@example.com. Where is my latest order?', onStep: (s) => console.log(s) }));`,
      tests: `
        const fixed = (plan) => { let i = 0; return async () => { const s = plan[Math.min(i++, plan.length - 1)]; return { text: s.text || '', toolCalls: (s.toolCalls || []).map((c, k) => ({ id: 'c' + i + k, ...c })), stopReason: s.toolCalls ? 'tool_use' : 'end', usage: { input: 1000, output: 100 } }; }; };
        const loop = [{ toolCalls: [{ name: 'search_help', input: { query: 'x' } }] }];
        test('stops on the token budget before calling again', async () => { const shop = AI.shop(); const r = await runBudgeted({ chat: fixed(loop), tools: shop.tools, run: shop.run, goal: 'g', maxTokens: 3000 }); assertEqual(r, { status: 'budget', answer: null, steps: 3, tokens: 3300 }); });
        test('step limit still applies', async () => { const shop = AI.shop(); assertEqual(await runBudgeted({ chat: fixed(loop), tools: shop.tools, run: shop.run, goal: 'g', maxSteps: 2 }), { status: 'max-steps', answer: null, steps: 2, tokens: 2200 }); });
        test('finish tool and token count', async () => { const shop = AI.shop(); assertEqual(await runBudgeted({ chat: fixed([{ toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }] }, { toolCalls: [{ name: 'finish', input: { answer: 'soon' } }] }]), tools: shop.tools, run: shop.run, goal: 'g' }), { status: 'done', answer: 'soon', steps: 2, tokens: 2200 }); });
        test('onStep reports each tool step', async () => { const shop = AI.shop(); const seen = []; await runBudgeted({ chat: fixed([{ toolCalls: [{ name: 'get_order', input: { order_id: 'OL-1043' } }, { name: 'search_help', input: { query: 'late' } }] }, { text: 'done' }]), tools: shop.tools, run: shop.run, goal: 'g', onStep: (s) => seen.push(s) }); assertEqual(seen, [{ step: 1, tokens: 1100, calls: ['get_order', 'search_help'] }]); });
        test('works with the toy model', async () => { const shop = AI.shop(); const r = await runBudgeted({ chat: AI.chat, tools: shop.tools, run: shop.run, goal: 'My email is ana@example.com. Where is my latest order?' }); assertEqual(r.status, 'done'); assertEqual(r.steps, 3); assert(r.tokens > 0, 'no tokens counted'); });
      `,
      hint: 'Check the budget at the top of the loop, add usage after each call.'
    }
  });
})();
