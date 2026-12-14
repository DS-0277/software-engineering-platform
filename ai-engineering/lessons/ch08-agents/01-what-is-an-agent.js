(function () {
  window.LESSONS.push({
    id: 'what-is-an-agent',
    title: 'What an Agent Is, and When Not to Build One',
    summary: 'The difference between a single model call, a workflow and an agent, the spectrum of autonomy between them, the kinds of task where an agent earns its cost, how small error rates compound over many steps, and why the simplest design that works usually wins.',
    sections: [
      {
        heading: 'Calls, workflows and agents',
        html: `
          <figure class="ai-cover"><img src="images/oak-workflows.jpg" alt="A winding oak track on a board passing through green and blue ceramic arches, with a terracotta ball at the start and a small magnifier and stack of cards in the middle."><figcaption>An agent is a loop: it chooses its own path through the arches, checking its work as it goes.</figcaption></figure>
          <p>"Agent" is used for almost anything with a model in it. This course uses three precise terms:</p>
          <table class="tbl">
            <tr><th></th><th>Who decides the steps?</th><th>Example</th></tr>
            <tr><td><b>A single call</b></td><td>Nobody: one prompt, one answer</td><td>Summarise this ticket</td></tr>
            <tr><td><b>A workflow</b></td><td><b>Your code</b> fixes the path; models fill in steps</td><td>Classify the ticket, then search help, then draft a reply, then check it</td></tr>
            <tr><td><b>An agent</b></td><td><b>The model</b> decides which tools to use and when it is done, in a loop</td><td>"Sort out this customer\'s delivery problem", with tools for orders, couriers and email</td></tr>
          </table>
          <p>The tool loop of Lesson 7.3 is already a small agent: the model chose <code>find_customer</code>, then <code>get_order</code>, then stopped. What makes something an agent is not the number of steps but <b>who controls the path</b>.</p>`
      },
      {
        heading: 'A spectrum of autonomy',
        html: `
          <p>Autonomy is a dial, not a switch. Each notch gives the model more freedom and gives you less predictability:</p>
          <ol>
            <li><b>Answer only</b>: the model writes text; code does everything else.</li>
            <li><b>Choose a branch</b>: the model routes to one of several fixed paths.</li>
            <li><b>Choose tools, read-only</b>: the model looks things up in a loop; nothing changes.</li>
            <li><b>Choose tools that write, with approval</b>: actions wait for a person (Lesson 7.4).</li>
            <li><b>Act freely within limits</b>: budgets, permissions and monitoring instead of approvals (Lesson 8.6).</li>
          </ol>
          <p>Turn the dial only as far as the task needs. Most production systems that work well sit at notches 2 to 4.</p>`
      },
      {
        heading: 'When an agent earns its cost',
        html: `
          <p>Agents are slower, more expensive and less predictable than workflows. They pay off when:</p>
          <ul>
            <li>the <b>steps cannot be known in advance</b>: debugging, research, a customer problem with many possible causes;</li>
            <li>the task has <b>real feedback</b> each step can use: test results, search results, tool errors;</li>
            <li>the work is <b>valuable enough</b> to justify many model calls;</li>
            <li>mistakes are <b>cheap or checkable</b>: a draft for review, code behind tests, read-only lookups.</li>
          </ul>
          <p>They are the wrong tool when the steps are known (write a workflow), when one mistake is expensive and hard to spot, or when a person needs an answer in under a second.</p>`
      },
      {
        heading: 'Errors compound',
        html: `
          <p>If each step succeeds 95% of the time, a 20-step run succeeds about 0.95<sup>20</sup> ≈ 36% of the time. Long autonomous runs magnify small error rates. That is why reliable agents do three things:</p>
          <ul>
            <li><b>Shorten the path</b>: better tools (Lesson 7.2) mean fewer steps.</li>
            <li><b>Check as they go</b>: run the tests, re-read the order, verify before moving on. A step that can notice and fix its own mistake has a much higher effective success rate.</li>
            <li><b>Stop and ask</b> when unsure, instead of pressing on.</li>
          </ul>
          <p>Play with the numbers below. Notice how much a small rise in per-step reliability, or a self-check, changes a long run.</p>`,
        examples: [
          {
            code: `for (const p of [0.9, 0.95, 0.99]) {
  const row = [5, 10, 20, 50].map((n) => n + ' steps: ' + Math.round(p ** n * 100) + '%');
  console.log('per-step', p, '→', row.join(' · '));
}`
          }
        ]
      },
      {
        heading: 'Start simple, then climb',
        html: `
          <p>A practical ladder for any new AI feature:</p>
          <ol>
            <li>One good prompt with the right context (Chapters 4 and 6).</li>
            <li>Add a tool or two, one round (Lesson 7.1).</li>
            <li>A fixed workflow of a few steps with checks between them (Lesson 8.3).</li>
            <li>An agent loop, only for the part of the task that genuinely needs it, with budgets and permissions (Lessons 8.2 and 8.6).</li>
          </ol>
          <p>Measure at each rung (Chapter 9). Climb only when the evals show the simpler design cannot reach the quality you need. Many "agents" in production are really a workflow with one small agent step inside.</p>`,
        tip: 'Before building an agent, write down the steps a skilled person would take. If you can write them as a list, you probably want a workflow.'
      }
    ],
    mistakes: [
      'Calling every LLM feature an agent, and building a loop where a single call would do.',
      'Building an agent for a process whose steps are already known.',
      'Ignoring how errors compound over long runs.',
      'Giving an agent write access before it has proved itself read-only.',
      'Skipping measurement, so nobody knows whether the agent beats a simple workflow.'
    ],
    recap: [
      'A workflow has a path fixed by code; an agent lets the model choose tools and decide when it is done.',
      'Autonomy is a dial: answer, route, read-only tools, writes with approval, free action within limits.',
      'Agents pay off for open-ended, valuable tasks with feedback each step and mistakes that are cheap or checkable.',
      'Per-step errors compound: 95% per step over 20 steps is about 36%; checks and shorter paths fix this.',
      'Start with the simplest design and climb the ladder only when evals demand it.'
    ],
    exercises: [
      {
        id: 'ag-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Call, workflow or agent?',
        instructions: '<p>Choose the simplest design that will do each job well.</p>',
        buckets: ['Single call', 'Workflow', 'Agent'],
        items: [
          { text: 'Translate a product description into French', bucket: 'Single call', why: 'One input, one output, no tools.' },
          { text: 'Every new ticket: classify it, fetch the order, draft a reply, check the draft', bucket: 'Workflow', why: 'The steps are known; code can run them in order.' },
          { text: 'Find out why the nightly data import fails and propose a fix', bucket: 'Agent', why: 'The path depends on what each investigation step reveals.' },
          { text: 'Extract the invoice number and total from an email', bucket: 'Single call', why: 'Structured output from one call.' },
          { text: 'Research five competitors\' delivery policies and compare them', bucket: 'Agent', why: 'Open-ended searching and reading; the sources are not known in advance.' },
          { text: 'Route an email to sales, support or billing, then use that team\'s template', bucket: 'Workflow', why: 'A routing step followed by fixed branches.' }
        ],
        hint: 'Can you write the steps down before you start? Then it is not an agent.'
      },
      {
        id: 'ag-compound',
        kind: 'estimate',
        title: 'How often does a long run succeed?',
        instructions: '<p>An agent\'s steps each succeed independently 95% of the time. A task takes 20 steps, and any failed step ruins the run. Roughly what percentage of runs succeed?</p>',
        answer: 36,
        range: [34, 38],
        unit: '%',
        steps: ['Success needs all 20 steps to succeed', '0.95^20 ≈ 0.358', 'About 36%'],
        hint: 'Multiply 0.95 by itself 20 times.'
      },
      {
        id: 'ag-reliability',
        title: 'Reliability over many steps',
        instructions: `<p>Write two functions:</p>
          <ul>
            <li><code>reliability(p, steps)</code>: the chance all <code>steps</code> succeed, rounded to 3 decimals.</li>
            <li><code>maxSteps(p, target)</code>: the largest whole number of steps <code>n</code> (0 or more) for which <code>p ** n &gt;= target</code>. If <code>p</code> is 1, return <code>Infinity</code>.</li>
          </ul>`,
        starter: `function reliability(p, steps) {
}

function maxSteps(p, target) {
}

console.log(reliability(0.95, 20), maxSteps(0.95, 0.8));`,
        solution: `function reliability(p, steps) {
  return Math.round(p ** steps * 1000) / 1000;
}

function maxSteps(p, target) {
  if (p >= 1) return Infinity;
  let n = 0;
  while (p ** (n + 1) >= target) n++;
  return n;
}

console.log(reliability(0.95, 20), maxSteps(0.95, 0.8));`,
        tests: `
          test('20 steps at 95%', () => assertEqual(reliability(0.95, 20), 0.358));
          test('zero steps always succeed', () => assertEqual(reliability(0.5, 0), 1));
          test('99% over 50 steps', () => assertEqual(reliability(0.99, 50), 0.605));
          test('max steps for 80% at 95%', () => assertEqual(maxSteps(0.95, 0.8), 4));
          test('max steps for 80% at 99%', () => assertEqual(maxSteps(0.99, 0.8), 22));
          test('perfect steps never limit', () => assertEqual(maxSteps(1, 0.9), Infinity));
          test('impossible target gives 0', () => assertEqual(maxSteps(0.5, 0.9), 0));
        `,
        hint: 'For maxSteps, count up while one more step still meets the target.'
      }
    ],
    quiz: [
      { q: 'What makes a system an agent rather than a workflow?', options: ['It uses more than three model calls', 'The model decides which tools to use and when it is done', 'It uses a large model', 'It has a memory'], answer: 1, explain: 'Control of the path is the difference.' },
      { q: 'Which task suits a workflow best?', options: ['Debugging an unknown failure', 'Open-ended research', 'Classify, fetch the order, draft, check, for every ticket', 'Exploring a new codebase'], answer: 2, explain: 'Known steps belong in code.' },
      { q: 'Each step succeeds 90% of the time. About how often does a 10-step run succeed?', options: ['90%', '65%', '35%', '10%'], answer: 2, explain: '0.9^10 ≈ 0.35.' },
      { q: 'Which change most improves a long agent run\'s success rate?', options: ['A longer system prompt', 'Better tools so fewer steps are needed, plus checks after steps', 'Higher temperature', 'Running it at night'], answer: 1, explain: 'Fewer steps and self-checks counter compounding.' },
      { q: 'When is an agent the wrong choice?', options: ['The task is open-ended', 'Each step gets useful feedback', 'One mistake is expensive and hard to notice', 'The task is valuable'], answer: 2, explain: 'Unchecked expensive mistakes need a tighter design.' },
      { q: 'What is the recommended order for building an AI feature?', options: ['Agent first, then simplify', 'Prompt, then a tool, then a workflow, then an agent only where needed', 'Fine-tune first', 'Multi-agent first'], answer: 1, explain: 'Climb only when evals demand it.' }
    ],
    project: {
      id: 'ag-project',
      title: 'Is an agent worth it?',
      instructions: `<p>Write <code>assess({ pStep, steps, costPerStep, valueIfDone, costIfWrong, minSuccess = 0.5 })</code> for a proposed agent, returning <code>{ success, expected, choice }</code>:</p>
        <ul>
          <li><code>success</code> = <code>pStep ** steps</code>, rounded to 3 decimals.</li>
          <li><code>expected</code> = <code>success × valueIfDone − (1 − success) × costIfWrong − steps × costPerStep</code>, using the rounded <code>success</code>, then rounded to 2 decimals. This is the expected value of one run.</li>
          <li><code>choice</code> is <code>'agent'</code> if <code>expected &gt; 0</code> and <code>success &gt;= minSuccess</code>; <code>'agent with checks'</code> if <code>expected &gt; 0</code> but <code>success</code> is below <code>minSuccess</code>; otherwise <code>'workflow'</code>.</li>
        </ul>`,
      starter: `function assess({ pStep, steps, costPerStep, valueIfDone, costIfWrong, minSuccess = 0.5 }) {
}

console.log(assess({ pStep: 0.97, steps: 12, costPerStep: 0.03, valueIfDone: 8, costIfWrong: 2 }));`,
      solution: `function assess({ pStep, steps, costPerStep, valueIfDone, costIfWrong, minSuccess = 0.5 }) {
  const success = Math.round(pStep ** steps * 1000) / 1000;
  const expected = Math.round((success * valueIfDone - (1 - success) * costIfWrong - steps * costPerStep) * 100) / 100;
  let choice = 'workflow';
  if (expected > 0) choice = success >= minSuccess ? 'agent' : 'agent with checks';
  return { success, expected, choice };
}

console.log(assess({ pStep: 0.97, steps: 12, costPerStep: 0.03, valueIfDone: 8, costIfWrong: 2 }));`,
      tests: `
        test('a good case for an agent', () => assertEqual(assess({ pStep: 0.97, steps: 12, costPerStep: 0.03, valueIfDone: 8, costIfWrong: 2 }), { success: 0.694, expected: 4.58, choice: 'agent' }));
        test('valuable but unreliable', () => assertEqual(assess({ pStep: 0.9, steps: 15, costPerStep: 0.05, valueIfDone: 40, costIfWrong: 1 }), { success: 0.206, expected: 6.7, choice: 'agent with checks' }));
        test('expensive mistakes', () => assertEqual(assess({ pStep: 0.95, steps: 10, costPerStep: 0.02, valueIfDone: 5, costIfWrong: 20 }), { success: 0.599, expected: -5.22, choice: 'workflow' }));
        test('custom minimum', () => assertEqual(assess({ pStep: 0.97, steps: 12, costPerStep: 0.03, valueIfDone: 8, costIfWrong: 2, minSuccess: 0.8 }).choice, 'agent with checks'));
      `,
      hint: 'Round success first, then use it for the expected value.'
    }
  });
})();
