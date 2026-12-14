(function () {
  window.LESSONS.push({
    id: 'workflow-patterns',
    title: 'Workflow Patterns',
    summary: 'Five proven ways to combine model calls in code: prompt chaining with gates, routing, parallel sectioning and voting, orchestrator and workers, and evaluator and optimizer loops, with when to choose each and what each costs in time and tokens.',
    sections: [
      {
        heading: 'Patterns before agents',
        html: `
          <p>Most reliable AI features are <b>workflows</b>: code decides the path, and models do the parts that need language. A handful of patterns cover most of them. Each is a few lines of ordinary code around model calls, easy to test and easy to reason about.</p>
          <table class="tbl">
            <tr><th>Pattern</th><th>Shape</th><th>Use when</th></tr>
            <tr><td><b>Chaining</b></td><td>A → check → B → C</td><td>A task splits into fixed steps</td></tr>
            <tr><td><b>Routing</b></td><td>classify → one of several paths</td><td>Inputs fall into distinct kinds</td></tr>
            <tr><td><b>Parallelisation</b></td><td>split → many at once → combine</td><td>Independent parts, or several opinions</td></tr>
            <tr><td><b>Orchestrator–workers</b></td><td>a model plans the parts → workers → combine</td><td>The parts depend on the input</td></tr>
            <tr><td><b>Evaluator–optimizer</b></td><td>draft → grade → revise → …</td><td>Clear quality criteria, and revision helps</td></tr>
          </table>`
      },
      {
        heading: 'Chaining with gates',
        html: `
          <p>Split a task into steps, each a simpler prompt, and put a <b>gate</b> in code between them: a check that the previous output is good enough to continue.</p>
          <p>Example, a reply to a damaged-item complaint: (1) extract the order id and the damage from the email; <i>gate: is there a valid order id?</i> (2) look up the order and the policy; (3) draft the reply; <i>gate: does it mention the order id and a next step?</i> (4) adjust the tone.</p>
          <p>Each step is easier to prompt and to test than one giant prompt, and a failing gate stops the chain early instead of polishing garbage. The cost is latency: steps run one after another.</p>`
      },
      {
        heading: 'Routing',
        html: `
          <p>A first step <b>classifies</b> the input, and code sends it down the right path, each with its own prompt, tools and even model. Refund questions go to a path with the refund policy and order tools; product questions to the catalogue; "where is my order" to a cheap, fast model with one tool.</p>
          <ul>
            <li>The classifier can be a small model, an embedding similarity (Chapter 5), or plain rules for obvious cases.</li>
            <li>Always have a <b>fallback</b> route for "none of these", usually a general assistant or a person.</li>
            <li>Routing is also how you save money: only hard requests reach the expensive model (Lesson 3.6).</li>
          </ul>`
      },
      {
        heading: 'Parallel: sectioning and voting',
        html: `
          <p>When parts are independent, run them <b>at the same time</b>:</p>
          <ul>
            <li><b>Sectioning</b>: different parts of one job. Check a long contract\'s 12 clauses in 12 parallel calls; one call answers the customer while another screens the request for abuse.</li>
            <li><b>Voting</b>: the same job several times, then combine. Ask three times whether a review contains a safety complaint and take the majority, or flag any "yes" for a person.</li>
          </ul>
          <p>Wall-clock time becomes the slowest call instead of the sum; token cost stays the sum. Use a concurrency limit so a 500-part job does not trip rate limits (Lesson 3.4).</p>`,
        examples: [
          {
            code: `const call = (ms, value) => new Promise((r) => setTimeout(() => r(value), ms));
const parts = ['delivery clause', 'returns clause', 'warranty clause', 'liability clause'];

let t0 = Date.now();
for (const p of parts) await call(300, p + ' ok');
console.log('one after another:', Date.now() - t0, 'ms');

t0 = Date.now();
const results = await Promise.all(parts.map((p) => call(300, p + ' ok')));
console.log('in parallel:', Date.now() - t0, 'ms', results);`
          }
        ]
      },
      {
        heading: 'Orchestrator and workers',
        html: `
          <p>Sometimes you cannot know the parts in advance. "Update our delivery policy pages for the new courier" might touch three pages or thirty. An <b>orchestrator</b> model reads the task and writes the sub-tasks; <b>worker</b> calls do each one, often in parallel; a final step <b>combines</b> the results.</p>
          <p>It looks like parallel sectioning, but the plan comes from a model, so it adapts to the input. Give the orchestrator a strict output format (a list of sub-tasks with ids and instructions), cap how many it may create, and validate the plan in code before launching workers. The scene below runs the same job in one lane and in parallel lanes.</p>`
      },
      {
        heading: 'Evaluator and optimizer',
        html: `
          <p>One call drafts; another <b>grades</b> the draft against clear criteria and gives specific feedback; the drafter revises; repeat until it passes or a round limit is hit. It works when:</p>
          <ul>
            <li>the criteria can be written down ("mentions the order id, offers a next step, under 120 words, no promises about dates we cannot keep");</li>
            <li>feedback actually improves the next draft (the way a human editor\'s notes would).</li>
          </ul>
          <p>Keep the <b>best</b> draft seen, not just the last, and cap the rounds: two or three are usually enough. Where a check can be code (word count, required id, a regex for banned phrases), use code instead of a model grader.</p>`,
        tip: 'Patterns compose. A router can send hard cases to an orchestrator, whose workers each run a short chain, with an evaluator at the end. Build each piece on its own and test it first.'
      }
    ],
    mistakes: [
      'One huge prompt doing five jobs, when a chain of simpler steps would be easier to test.',
      'Chains with no gates, so a bad first step flows through to the end.',
      'A router with no fallback route for inputs that fit nowhere.',
      'Parallel calls with no concurrency limit, tripping rate limits.',
      'An orchestrator whose plan is not validated or capped before workers launch.',
      'An evaluator loop that keeps the last draft instead of the best, or never stops.'
    ],
    recap: [
      'Workflows keep the path in code; five patterns cover most of them.',
      'Chaining splits a task into steps with gates; routing sends each input to the right specialised path.',
      'Parallel sectioning and voting cut wall-clock time; tokens still add up.',
      'Orchestrator–workers lets a model plan the parts when they depend on the input; validate and cap the plan.',
      'Evaluator–optimizer drafts, grades and revises against written criteria, keeping the best draft and capping rounds.'
    ],
    exercises: [
      {
        id: 'wp-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick the pattern',
        instructions: '<p>Choose the pattern that fits each job best.</p>',
        buckets: ['Chaining', 'Routing', 'Parallel', 'Orchestrator–workers', 'Evaluator–optimizer'],
        items: [
          { text: 'Extract fields from an invoice, validate them, then write a summary', bucket: 'Chaining', why: 'Fixed steps in order, with a gate after extraction.' },
          { text: 'Send billing, delivery and product questions to different prompts and tools', bucket: 'Routing', why: 'Distinct kinds of input, each with its own path.' },
          { text: 'Check each of 20 product descriptions against the style guide', bucket: 'Parallel', why: 'Independent parts known in advance.' },
          { text: 'Update every help article affected by a policy change, number unknown', bucket: 'Orchestrator–workers', why: 'A model must work out which parts exist first.' },
          { text: 'Write a customer apology that must meet five tone and content rules', bucket: 'Evaluator–optimizer', why: 'Clear criteria, and feedback improves drafts.' },
          { text: 'Ask three times whether a review reports a safety problem and take the majority', bucket: 'Parallel', why: 'Voting is parallelisation for reliability.' }
        ],
        hint: 'Are the steps fixed, chosen by input type, independent, unknown, or iterative?'
      },
      {
        id: 'wp-latency',
        kind: 'estimate',
        title: 'Lanes in parallel',
        instructions: '<p>An orchestrator call takes 2 seconds to plan 5 sub-tasks. Each worker call takes 4 seconds. A final combine call takes 3 seconds. If the workers run in parallel, how many seconds does the whole job take?</p>',
        answer: 9,
        range: [8.5, 9.5],
        unit: 'seconds',
        steps: ['Plan: 2 s', 'Workers in parallel: the slowest is 4 s', 'Combine: 3 s', '2 + 4 + 3 = 9 s (one after another it would be 2 + 20 + 3 = 25 s)'],
        hint: 'Parallel workers cost the time of one.'
      },
      {
        id: 'wp-vote',
        title: 'Majority vote',
        instructions: `<p>Write <code>async vote(ask, n = 3)</code>. Call <code>ask(i)</code> for <code>i = 0 … n−1</code> <b>in parallel</b>; each returns a Promise of a string answer. Return <code>{ answer, count, agreement }</code>:</p>
          <ul>
            <li><code>answer</code>: the most common answer, compared after trimming and lower-casing. On a tie, the one that appears first in call order wins. Return it in its normalised (trimmed, lower-case) form.</li>
            <li><code>count</code>: how many answers matched it.</li>
            <li><code>agreement</code>: <code>count / n</code>, rounded to 2 decimals.</li>
          </ul>`,
        starter: `async function vote(ask, n = 3) {
}

const replies = ['Yes', 'no ', 'yes'];
console.log(await vote(async (i) => replies[i]));`,
        solution: `async function vote(ask, n = 3) {
  const answers = await Promise.all(Array.from({ length: n }, (_, i) => ask(i)));
  const norm = answers.map((a) => String(a).trim().toLowerCase());
  const counts = new Map();
  norm.forEach((a) => counts.set(a, (counts.get(a) || 0) + 1));
  let best = norm[0];
  for (const a of norm) if (counts.get(a) > counts.get(best)) best = a;
  const count = counts.get(best);
  return { answer: best, count, agreement: Math.round(count / n * 100) / 100 };
}

const replies = ['Yes', 'no ', 'yes'];
console.log(await vote(async (i) => replies[i]));`,
        tests: `
          test('majority after normalising', async () => assertEqual(await vote(async (i) => ['Yes', 'no ', ' yes'][i]), { answer: 'yes', count: 2, agreement: 0.67 }));
          test('tie goes to the first seen', async () => assertEqual(await vote(async (i) => ['b', 'a', 'a', 'b'][i], 4), { answer: 'b', count: 2, agreement: 0.5 }));
          test('unanimous', async () => assertEqual(await vote(async () => 'OK', 5), { answer: 'ok', count: 5, agreement: 1 }));
          test('calls run in parallel', async () => { let running = 0, peak = 0; await vote(async () => { running++; peak = Math.max(peak, running); await new Promise((r) => setTimeout(r, 30)); running--; return 'x'; }, 4); assertEqual(peak, 4); });
        `,
        hint: 'Promise.all, then count with a Map, then pick the first answer with the highest count.'
      }
    ],
    quiz: [
      { q: 'What is the gate in a prompt chain?', options: ['A rate limiter', 'A check in code between steps that can stop the chain', 'A firewall', 'A bigger model'], answer: 1, explain: 'It stops bad output flowing on.' },
      { q: 'Which pattern sends refund questions and product questions down different paths?', options: ['Voting', 'Routing', 'Evaluator–optimizer', 'Chaining'], answer: 1, explain: 'Classify, then branch.' },
      { q: 'Five independent 4-second calls run in parallel. Roughly how long do they take?', options: ['20 s', '4 s', '1 s', '9 s'], answer: 1, explain: 'The slowest call sets the time.' },
      { q: 'How does orchestrator–workers differ from parallel sectioning?', options: ['It never runs in parallel', 'A model decides the sub-tasks from the input', 'It uses no model', 'It is always cheaper'], answer: 1, explain: 'The plan adapts to the task.' },
      { q: 'In an evaluator–optimizer loop, which draft should you return if none passes?', options: ['The last one', 'The best-scoring one', 'The first one', 'None; throw an error'], answer: 1, explain: 'Later drafts can get worse.' },
      { q: 'A rule says replies must be under 120 words. Who should check it?', options: ['A model grader', 'Code', 'The customer', 'Nobody'], answer: 1, explain: 'Use code for checks code can do.' }
    ],
    project: {
      id: 'wp-project',
      title: 'Draft, grade, revise',
      instructions: `<p>Write <code>async refine({ generate, evaluate, maxRounds = 3 })</code>:</p>
        <ul>
          <li>Round 1: <code>draft = await generate(null)</code>. Later rounds: <code>draft = await generate(feedback)</code> with the previous round\'s feedback.</li>
          <li>Each round: <code>grade = await evaluate(draft)</code>, which returns <code>{ pass, score, feedback }</code>.</li>
          <li>Stop as soon as a draft passes, or after <code>maxRounds</code> rounds.</li>
          <li>Return <code>{ draft, passed, rounds, scores }</code>: the passing draft, or else the <b>highest-scoring</b> draft (the earliest on a tie); <code>rounds</code> run; and every score in order.</li>
        </ul>`,
      starter: `async function refine({ generate, evaluate, maxRounds = 3 }) {
}

const rules = (d) => { const missing = []; if (!d.includes('OL-1042')) missing.push('mention the order id'); if (!/next step/i.test(d)) missing.push('give a next step'); return { pass: !missing.length, score: 2 - missing.length, feedback: missing.join('; ') }; };
const drafts = ['Sorry about the table.', 'Sorry about the table on OL-1042.', 'Sorry about the table on OL-1042. Next step: we will collect it on Friday.'];
let k = 0;
console.log(await refine({ generate: async () => drafts[k++], evaluate: async (d) => rules(d) }));`,
      solution: `async function refine({ generate, evaluate, maxRounds = 3 }) {
  let feedback = null, best = null, bestScore = -Infinity;
  const scores = [];
  for (let round = 1; round <= maxRounds; round++) {
    const draft = await generate(feedback);
    const grade = await evaluate(draft);
    scores.push(grade.score);
    if (grade.pass) return { draft, passed: true, rounds: round, scores };
    if (grade.score > bestScore) { best = draft; bestScore = grade.score; }
    feedback = grade.feedback;
  }
  return { draft: best, passed: false, rounds: maxRounds, scores };
}

const rules = (d) => { const missing = []; if (!d.includes('OL-1042')) missing.push('mention the order id'); if (!/next step/i.test(d)) missing.push('give a next step'); return { pass: !missing.length, score: 2 - missing.length, feedback: missing.join('; ') }; };
const drafts = ['Sorry about the table.', 'Sorry about the table on OL-1042.', 'Sorry about the table on OL-1042. Next step: we will collect it on Friday.'];
let k = 0;
console.log(await refine({ generate: async () => drafts[k++], evaluate: async (d) => rules(d) }));`,
      tests: `
        const seq = (xs) => { let i = 0; const seen = []; const f = async (fb) => { seen.push(fb); return xs[Math.min(i++, xs.length - 1)]; }; f.seen = seen; return f; };
        const byScore = (scores) => async (d) => ({ pass: scores[d] >= 10, score: scores[d], feedback: 'improve ' + d });
        test('stops when a draft passes', async () => { const g = seq(['a', 'b', 'c']); assertEqual(await refine({ generate: g, evaluate: byScore({ a: 3, b: 10, c: 1 }) }), { draft: 'b', passed: true, rounds: 2, scores: [3, 10] }); });
        test('feedback flows into the next draft', async () => { const g = seq(['a', 'b', 'c']); await refine({ generate: g, evaluate: byScore({ a: 1, b: 2, c: 3 }) }); assertEqual(g.seen, [null, 'improve a', 'improve b']); });
        test('keeps the best draft, not the last', async () => { assertEqual(await refine({ generate: seq(['a', 'b', 'c']), evaluate: byScore({ a: 4, b: 7, c: 5 }) }), { draft: 'b', passed: false, rounds: 3, scores: [4, 7, 5] }); });
        test('tie keeps the earliest', async () => { assertEqual((await refine({ generate: seq(['a', 'b']), evaluate: byScore({ a: 5, b: 5 }), maxRounds: 2 })).draft, 'a'); });
        test('first draft passing needs one round', async () => { assertEqual((await refine({ generate: seq(['ok']), evaluate: byScore({ ok: 12 }) })).rounds, 1); });
      `,
      hint: 'Track the best draft and its score as you go; return early on pass.'
    }
  });
})();
