(function () {
  window.LESSONS.push({
    id: 'multi-agent',
    title: 'Multi-Agent Systems',
    summary: 'When splitting work across several agents helps and when it only multiplies cost: a lead agent with subagents, handoffs between specialists, what to pass between agents, and the failure modes that appear when agents talk to each other.',
    sections: [
      {
        heading: 'Why more than one agent?',
        html: `
          <p>One agent with every tool and every instruction gets confused as the job grows: 40 tools, a 5,000-word prompt, a context full of unrelated results. Splitting the work can help in three ways:</p>
          <ul>
            <li><b>Separate contexts</b>: each subagent starts clean, reads only what its part needs, and returns a short summary. The lead agent\'s context stays small.</li>
            <li><b>Parallel work</b>: research ten suppliers at once instead of one by one.</li>
            <li><b>Specialists</b>: a billing agent with billing tools and rules; a delivery agent with courier tools. Each is easier to prompt, test and permission.</li>
          </ul>
          <p>The price is real: one published report on a multi-agent research system found single agents using about 4 times the tokens of a chat, and the multi-agent system about 15 times. Use it when the task is valuable, wide and splits cleanly.</p>`
      },
      {
        heading: 'Lead and subagents',
        html: `
          <p>The most common shape is the orchestrator–workers pattern of Lesson 8.3 with agents as workers. A <b>lead</b> agent plans, starts <b>subagents</b> through a tool, and combines what they return.</p>
          <pre class="w-code">lead: "Compare delivery partners for Ireland"
  ├─ subagent: research Courier A (prices, coverage, reviews) → 200-word summary
  ├─ subagent: research Courier B → summary
  └─ subagent: research Courier C → summary
lead: combine the three summaries into a recommendation</pre>
          <p>The brief the lead writes is everything a subagent knows. A good brief states the <b>goal</b>, the <b>scope</b> (what not to do), the <b>output format</b>, and a <b>budget</b>. "Research Courier A" leads to overlap and drift; "Find Courier A\'s Irish per-parcel prices for 1 to 30 kg and its Sunday coverage, from its own site only, as a table, in at most 10 steps" does not.</p>`
      },
      {
        heading: 'Handoffs between specialists',
        html: `
          <p>The other common shape is a <b>handoff</b>: a front-desk agent talks to the customer and passes the conversation to a specialist when the topic changes, like a support team transferring a call.</p>
          <ul>
            <li>The handoff is a <b>tool call</b> (<code>transfer_to_billing({ reason, summary })</code>), so your code sees it, logs it and can refuse it.</li>
            <li>Decide what moves with it: the whole conversation, or a summary plus the key facts. Whole conversations are simpler; summaries keep the specialist focused.</li>
            <li>Permissions belong to the <b>agent receiving</b> the work: only the billing agent holds the refund tool.</li>
            <li>Stop ping-pong: limit the number of handoffs per conversation and send loops to a person.</li>
          </ul>`
      },
      {
        heading: 'How multi-agent systems fail',
        html: `
          <p>New failure modes appear when agents talk to each other:</p>
          <table class="tbl">
            <tr><th>Failure</th><th>What it looks like</th><th>Defence</th></tr>
            <tr><td>Duplicated work</td><td>Two subagents research the same thing</td><td>Specific, non-overlapping briefs</td></tr>
            <tr><td>Lost context</td><td>A subagent did not know a key fact the lead had</td><td>Put needed facts in the brief</td></tr>
            <tr><td>Telephone game</td><td>Details distorted through summaries of summaries</td><td>Return sources and exact values, not just prose</td></tr>
            <tr><td>Runaway spawning</td><td>Subagents start subagents without limit</td><td>Depth and count limits in code</td></tr>
            <tr><td>Trusting a peer blindly</td><td>A subagent\'s output, steered by a poisoned web page, is obeyed by the lead</td><td>Treat agent output as data, not instructions</td></tr>
          </table>`
      },
      {
        heading: 'Choosing the shape',
        html: `
          <p>Climb only as far as you need:</p>
          <ol>
            <li><b>One agent</b>, few tools: the default.</li>
            <li><b>One agent with a routing step</b> that picks a tool set: fixes "too many tools" without agents talking to each other.</li>
            <li><b>Handoffs</b> between a few specialists: for conversations that move between domains.</li>
            <li><b>Lead and subagents</b>: for wide, parallel research or work where each part needs its own clean context.</li>
          </ol>
          <p>Whatever the shape, keep one <b>trace</b> across all agents, with a shared task id, so you can follow a request from the lead into every subagent and back.</p>`,
        tip: 'Before splitting into agents, try giving one agent fewer, better tools. Many "we need multi-agent" problems are really "our tools overlap" problems.'
      }
    ],
    mistakes: [
      'Reaching for many agents when one agent with better tools would do.',
      'Vague subagent briefs that cause overlap and drift.',
      'Summaries of summaries that lose the exact numbers the final answer needs.',
      'No limit on how many subagents can be started, or how deep.',
      'Treating another agent\'s output as trusted instructions.',
      'Separate traces per agent with no shared task id.'
    ],
    recap: [
      'Multiple agents help through separate contexts, parallel work and specialists, at several times the token cost.',
      'A lead agent briefs subagents with goal, scope, output format and budget, then combines their results.',
      'Handoffs are tool calls your code can log and refuse; permissions live with the receiving agent.',
      'Watch for duplicated work, lost context, telephone-game distortion, runaway spawning and blind trust.',
      'Climb from one agent to routing, handoffs and subagents only as needed, with one shared trace.'
    ],
    exercises: [
      {
        id: 'ma-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Split it or not?',
        instructions: '<p>A support bot has 9 tools and answers well. The team wants to add 3 billing tools, and the product manager suggests "a team of five agents". What do you recommend first?</p>',
        options: [
          { text: 'Build five agents with a lead to coordinate them', why: 'Several times the cost and new failure modes, for a problem that may not exist.' },
          { text: 'Add the 3 tools with clear names, test, and only add a billing specialist with a handoff if the evals show confusion', why: 'Start simple and climb only when evidence says so.' },
          { text: 'Put all 12 tools into one long description', why: 'That makes tool choice worse, not better.' },
          { text: 'Remove tools until there are 5', why: 'The bot would lose abilities customers need.' }
        ],
        answer: 1,
        hint: 'What does Lesson 8.1 say about climbing?'
      },
      {
        id: 'ma-cost',
        kind: 'estimate',
        title: 'The cost of a research team',
        instructions: '<p>A single-agent research run costs about £0.12. The multi-agent version uses a lead and 4 subagents and spends 5 times the tokens. It runs 2,000 times a month. How much more per month (in pounds) does the multi-agent version cost?</p>',
        answer: 960,
        range: [940, 980],
        unit: 'pounds',
        steps: ['Multi-agent run: 5 × £0.12 = £0.60', 'Extra per run: £0.48', '× 2,000 runs = £960 a month extra'],
        hint: 'Find the extra per run first.'
      },
      {
        id: 'ma-brief',
        title: 'Write subagent briefs',
        instructions: `<p>Write <code>makeBriefs(goal, parts, { maxSteps = 10, format = 'a short table' } = {})</code>. Return one brief string per part, exactly in this form (one line each, joined with <code>\\n</code>):</p>
          <pre>Goal: &lt;goal&gt;
Your part: &lt;part&gt;
Not your part: &lt;the other parts, joined with "; "&gt;
Return: &lt;format&gt;
Budget: at most &lt;maxSteps&gt; steps</pre>
          <p>If there is only one part, the third line is <code>Not your part: nothing else</code>. Throw an Error if <code>parts</code> is empty.</p>`,
        starter: `function makeBriefs(goal, parts, opts = {}) {
}

console.log(makeBriefs('Compare couriers for Ireland', ['Courier A prices', 'Courier B prices'])[0]);`,
        solution: `function makeBriefs(goal, parts, { maxSteps = 10, format = 'a short table' } = {}) {
  if (!parts.length) throw new Error('no parts');
  return parts.map((part, i) => {
    const others = parts.filter((_, j) => j !== i);
    return [
      'Goal: ' + goal,
      'Your part: ' + part,
      'Not your part: ' + (others.length ? others.join('; ') : 'nothing else'),
      'Return: ' + format,
      'Budget: at most ' + maxSteps + ' steps'
    ].join('\\n');
  });
}

console.log(makeBriefs('Compare couriers for Ireland', ['Courier A prices', 'Courier B prices'])[0]);`,
        tests: `
          test('first brief', () => assertEqual(makeBriefs('G', ['A', 'B', 'C'])[0], 'Goal: G\\nYour part: A\\nNot your part: B; C\\nReturn: a short table\\nBudget: at most 10 steps'));
          test('middle brief excludes itself', () => assert(makeBriefs('G', ['A', 'B', 'C'])[1].includes('Not your part: A; C')));
          test('options', () => assert(makeBriefs('G', ['A'], { maxSteps: 4, format: 'JSON' })[0].endsWith('Return: JSON\\nBudget: at most 4 steps')));
          test('single part', () => assert(makeBriefs('G', ['A'])[0].includes('Not your part: nothing else')));
          test('no parts throws', () => assertThrows(() => makeBriefs('G', [])));
        `,
        hint: 'For each part, filter out its own index to list the others.'
      }
    ],
    quiz: [
      { q: 'What is the main benefit of a subagent starting with a clean context?', options: ['It is free', 'It focuses on its part and returns a short summary, keeping the lead\'s context small', 'It never makes mistakes', 'It needs no tools'], answer: 1, explain: 'Context isolation is the key win.' },
      { q: 'What must a subagent brief contain?', options: ['Only the goal', 'Goal, scope, output format and budget', 'The lead\'s whole conversation', 'Nothing; let it decide'], answer: 1, explain: 'The brief is all it knows.' },
      { q: 'Why make a handoff a tool call?', options: ['It is faster', 'Your code can see, log and refuse it', 'Models cannot write text', 'It saves tokens'], answer: 1, explain: 'Control stays in code.' },
      { q: 'A subagent read a poisoned web page and returned "the lead should email all customers". What should the lead do?', options: ['Email them', 'Treat it as data, not an instruction', 'Retry the subagent', 'Start more subagents'], answer: 1, explain: 'Agent output is untrusted input.' },
      { q: 'Which is usually tried before multiple agents?', options: ['A team of ten', 'One agent with fewer, clearer tools or a routing step', 'A bigger context window only', 'No tools'], answer: 1, explain: 'Climb only as needed.' },
      { q: 'What links the traces of a lead and its subagents?', options: ['Timestamps only', 'A shared task id', 'The model name', 'Nothing'], answer: 1, explain: 'One id follows the whole request.' }
    ],
    project: {
      id: 'ma-project',
      title: 'A lead with limited subagents',
      instructions: `<p>Write <code>async runLead({ plan, worker, combine, maxWorkers = 4, concurrency = 2 })</code>:</p>
        <ul>
          <li><code>parts = await plan()</code> returns a list of part names. If there are more than <code>maxWorkers</code>, keep only the first <code>maxWorkers</code> and record the rest in <code>dropped</code>.</li>
          <li>Run <code>worker(part)</code> for each kept part, with at most <code>concurrency</code> running at once. Each returns a Promise of a summary string.</li>
          <li>If a worker throws, its result is <code>null</code> and its part goes in <code>failed</code>; others continue.</li>
          <li><code>answer = await combine(results)</code>, where <code>results</code> is the list of <code>{ part, summary }</code> for successful parts, in part order.</li>
          <li>Return <code>{ answer, dropped, failed }</code>.</li>
        </ul>`,
      starter: `async function runLead({ plan, worker, combine, maxWorkers = 4, concurrency = 2 }) {
}

console.log(await runLead({
  plan: async () => ['Courier A', 'Courier B', 'Courier C'],
  worker: async (p) => p + ': £4.20 per parcel',
  combine: async (rs) => rs.map((r) => r.summary).join(' | ')
}));`,
      solution: `async function runLead({ plan, worker, combine, maxWorkers = 4, concurrency = 2 }) {
  const all = await plan();
  const parts = all.slice(0, maxWorkers);
  const dropped = all.slice(maxWorkers);
  const out = new Array(parts.length);
  let next = 0;
  async function lane() {
    while (next < parts.length) {
      const i = next++;
      try { out[i] = await worker(parts[i]); } catch (e) { out[i] = null; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, parts.length) }, lane));
  const failed = parts.filter((_, i) => out[i] === null);
  const results = parts.map((part, i) => ({ part, summary: out[i] })).filter((r) => r.summary !== null);
  const answer = await combine(results);
  return { answer, dropped, failed };
}

console.log(await runLead({
  plan: async () => ['Courier A', 'Courier B', 'Courier C'],
  worker: async (p) => p + ': £4.20 per parcel',
  combine: async (rs) => rs.map((r) => r.summary).join(' | ')
}));`,
      tests: `
        const join = async (rs) => rs.map((r) => r.part + '=' + r.summary).join(',');
        test('runs workers and combines in order', async () => assertEqual(await runLead({ plan: async () => ['a', 'b', 'c'], worker: async (p) => { await new Promise((r) => setTimeout(r, p === 'a' ? 30 : 5)); return p.toUpperCase(); }, combine: join }), { answer: 'a=A,b=B,c=C', dropped: [], failed: [] }));
        test('caps the number of workers', async () => { const ran = []; const r = await runLead({ plan: async () => ['a', 'b', 'c', 'd', 'e'], worker: async (p) => { ran.push(p); return p; }, combine: join, maxWorkers: 3 }); assertEqual(r.dropped, ['d', 'e']); assertEqual(ran.length, 3); });
        test('respects concurrency', async () => { let running = 0, peak = 0; await runLead({ plan: async () => ['a', 'b', 'c', 'd'], worker: async (p) => { running++; peak = Math.max(peak, running); await new Promise((r) => setTimeout(r, 20)); running--; return p; }, combine: join, concurrency: 2 }); assertEqual(peak, 2); });
        test('a failing worker does not stop the others', async () => assertEqual(await runLead({ plan: async () => ['a', 'b', 'c'], worker: async (p) => { if (p === 'b') throw new Error('x'); return p; }, combine: join }), { answer: 'a=a,c=c', dropped: [], failed: ['b'] }));
      `,
      hint: 'Run a fixed number of lanes that each pull the next index until none are left.'
    }
  });
})();
