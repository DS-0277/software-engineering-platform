(function () {
  window.LESSONS.push({
    id: 'rollouts',
    title: 'Rollouts, A/B Tests and Rollback',
    summary: 'Changing a live AI system safely: versioning prompts and models as configuration, canary rollouts with automatic rollback, A/B tests that measure real outcomes, pinning model versions, and handling provider model updates.',
    sections: [
      {
        heading: 'Everything that changes behaviour is a release',
        html: `
          <p>In ordinary software, behaviour changes when code is deployed. In an AI system it also changes when someone edits a prompt, swaps the model, changes a retrieval setting, re-indexes documents, adds a tool, or when the <b>provider updates the model</b> behind a name.</p>
          <p>Treat all of these as releases:</p>
          <ul>
            <li><b>Version</b> prompts, model choices, retrieval settings and tool definitions as configuration, with ids such as <code>support-prompt@v13</code>, stored in a repository with review.</li>
            <li>Record the versions in every trace (Lesson 11.4), so you know what produced each answer.</li>
            <li>Run evals before each release (Lesson 9.6) and roll out gradually, as for code.</li>
          </ul>`
      },
      {
        heading: 'Canary rollouts',
        html: `
          <p>A <b>canary</b> sends a small share of real traffic to the new version while the rest stays on the old one, and compares them live:</p>
          <ol>
            <li>Start at 1% to 5%. Assign by user or conversation (a stable hash), not per request, so nobody flips between versions mid-conversation.</li>
            <li>Watch the canary against the control: error rate, latency p95, cost per request, guard trips, thumbs down, handoffs, judge scores on sampled traffic.</li>
            <li>If any metric crosses its limit, <b>roll back automatically</b>: the flag goes to 0% and everyone is on the old version within seconds.</li>
            <li>If healthy for long enough, step up: 5% → 25% → 50% → 100%.</li>
          </ol>
          <p>The scene below runs a canary through a gateway; one version passes and one is rolled back.</p>`,
        examples: [
          {
            code: `// Stable assignment: the same user always gets the same version.
function bucket(id) {
  let h = 2166136261;
  for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 100;
}
const assign = (user, canaryPct) => (bucket(user) < canaryPct ? 'v13 (canary)' : 'v12');
for (const u of ['ana', 'tom', 'siobhan', 'lee', 'pat']) console.log(u, bucket(u), assign(u, 25));`
          }
        ]
      },
      {
        heading: 'A/B tests: is it actually better?',
        html: `
          <p>A canary asks "is it safe?"; an <b>A/B test</b> asks "is it better?". Split traffic evenly (or by a fixed ratio) and compare an outcome that matters:</p>
          <ul>
            <li>Pick <b>one primary metric</b> in advance: ticket resolved without a person, order completed, answer accepted. Thumbs up is useful but biased (few people click).</li>
            <li>Add <b>guardrail metrics</b> that must not get worse: cost, latency, complaints, handoffs.</li>
            <li>Work out the <b>sample size</b> before starting (as in Lesson 9.2): small differences need many conversations.</li>
            <li>Do not stop early when the result looks good; decide the duration in advance, and cover full weeks (weekend traffic differs).</li>
          </ul>
          <p>Offline evals and online tests answer different questions. Evals catch regressions cheaply before release; A/B tests measure real effect on real users. Use both.</p>`
      },
      {
        heading: 'Pinning and provider updates',
        html: `
          <p>Providers improve models over time. A model name like "large-latest" can point to a new version tomorrow, with different tone, length, refusals or tool use. To stay in control:</p>
          <ul>
            <li><b>Pin</b> a dated or numbered model version in production, so changes happen when you choose.</li>
            <li><b>Watch deprecation notices</b>: pinned versions are retired on a schedule, often with months of notice. Put the dates in your calendar.</li>
            <li><b>Treat a model upgrade like a prompt change</b>: run the full eval suite, fix prompts that relied on old behaviour, then canary it.</li>
            <li>Keep the <b>gateway able to switch</b> models and providers by configuration (Lesson 11.1), so a forced migration is a config change, not a rewrite.</li>
          </ul>`
      },
      {
        heading: 'Rollback must be instant',
        html: `
          <ul>
            <li>Keep the previous prompt, model and index versions <b>deployable</b>: a rollback that needs a rebuild is too slow.</li>
            <li>Rollback is a <b>flag change</b>, not a deployment (Lesson 10.6).</li>
            <li>Be careful with <b>data changes</b>: a re-index or a migration of memory format may not be reversible; keep the old index until the new one is proven.</li>
            <li>Practise it: run a rollback on purpose before you need one.</li>
          </ul>`,
        tip: 'Write the rollback criteria into the release config itself, for example "roll back if guard trips > 2× control or p95 latency > 1.5× control", so the decision is automatic and agreed in advance.'
      }
    ],
    mistakes: [
      'Editing prompts in production with no version, review or eval run.',
      'Assigning canary versions per request, so users flip between versions mid-conversation.',
      'Watching only errors during a canary, not quality, cost and guard metrics.',
      'Stopping an A/B test the moment it looks good.',
      'Using a "latest" model alias in production.',
      'Deleting the old index before the new one is proven.'
    ],
    recap: [
      'Prompts, models, retrieval settings, tools and provider updates all change behaviour: version and release them.',
      'Canaries send a small, stable share of users to the new version and roll back automatically on agreed limits.',
      'A/B tests measure real outcomes with one primary metric, guardrail metrics, a planned sample size and a fixed duration.',
      'Pin model versions, track deprecations, and treat upgrades like prompt changes: eval, then canary.',
      'Rollback must be a fast flag change, with old versions and data kept deployable.'
    ],
    exercises: [
      {
        id: 'roll-order',
        kind: 'scenario',
        type: 'order',
        title: 'Ship a new prompt',
        instructions: '<p>Put the release of prompt v13 in order.</p>',
        items: ['Commit v13 to the repository and get it reviewed', 'Run the full eval suite against v12', 'Send 5% of users to v13 as a canary', 'Compare canary and control metrics for a day', 'Step up to 25%, then 50%', 'Move everyone to v13 and keep v12 deployable'],
        hint: 'Review, evaluate, start small, watch, widen.'
      },
      {
        id: 'roll-sample',
        kind: 'estimate',
        title: 'How long to run the test?',
        instructions: '<p>An A/B test needs 8,000 conversations in each arm. The assistant handles 4,000 conversations a day, split 50/50 between the arms. How many days must it run?</p>',
        answer: 4,
        range: [3.9, 4.1],
        unit: 'days',
        steps: ['Each arm gets 2,000 a day', '8,000 ÷ 2,000 = 4 days', 'In practice, round up to a full week to cover weekend traffic'],
        hint: 'Per arm, per day.'
      },
      {
        id: 'roll-assign',
        title: 'Stable canary assignment',
        instructions: `<p>Write <code>assign(userId, rollout)</code>, where <code>rollout</code> is <code>{ salt, stages: [{ version, percent }] }</code> and percents add up to 100. Hash <code>salt + ':' + userId</code> with FNV-1a (start <code>2166136261</code>; for each character code: XOR, then <code>Math.imul(h, 16777619)</code>; finally <code>h &gt;&gt;&gt; 0</code>) and take <code>% 100</code> to get a bucket 0–99. Walk the stages in order, giving each its percent of buckets; return the version for the user\'s bucket.</p>
          <p>Because the salt is part of the hash, a new experiment reshuffles users, while the same experiment always puts a user in the same group.</p>`,
        starter: `function assign(userId, rollout) {
}

console.log(assign('ana', { salt: 'exp1', stages: [{ version: 'v13', percent: 10 }, { version: 'v12', percent: 90 }] }));`,
        solution: `function assign(userId, rollout) {
  let h = 2166136261;
  for (const ch of rollout.salt + ':' + userId) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const b = (h >>> 0) % 100;
  let edge = 0;
  for (const s of rollout.stages) { edge += s.percent; if (b < edge) return s.version; }
  return rollout.stages[rollout.stages.length - 1].version;
}

console.log(assign('ana', { salt: 'exp1', stages: [{ version: 'v13', percent: 10 }, { version: 'v12', percent: 90 }] }));`,
        tests: `
          const users = Array.from({ length: 2000 }, (_, i) => 'user' + i);
          const R10 = { salt: 'exp1', stages: [{ version: 'v13', percent: 10 }, { version: 'v12', percent: 90 }] };
          test('stable', () => assertEqual(users.slice(0, 50).map((u) => assign(u, R10)), users.slice(0, 50).map((u) => assign(u, R10))));
          test('about 10% in canary', () => { const n = users.filter((u) => assign(u, R10) === 'v13').length; assert(n > 140 && n < 260, 'got ' + n); });
          test('0% and 100%', () => assertEqual([assign('ana', { salt: 's', stages: [{ version: 'new', percent: 0 }, { version: 'old', percent: 100 }] }), assign('ana', { salt: 's', stages: [{ version: 'new', percent: 100 }] })], ['old', 'new']));
          test('widening keeps canary users in', () => { const R25 = { salt: 'exp1', stages: [{ version: 'v13', percent: 25 }, { version: 'v12', percent: 75 }] }; assert(users.filter((u) => assign(u, R10) === 'v13').every((u) => assign(u, R25) === 'v13'), 'a canary user left'); });
          test('known bucket', () => assertEqual(assign('x', { salt: 'a', stages: [{ version: 'A', percent: 50 }, { version: 'B', percent: 50 }] }), (() => { let h = 2166136261; for (const c of 'a:x') { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 100 < 50 ? 'A' : 'B'; })()));
        `,
        hint: 'Bucket first, then add up percents until you pass it.'
      }
    ],
    quiz: [
      { q: 'Which of these is a release that needs evals and a rollout?', options: ['Only code deploys', 'A prompt edit, a model swap or a re-index', 'Changing a log message', 'Nothing in AI systems'], answer: 1, explain: 'They all change behaviour.' },
      { q: 'Why assign canary users by a stable hash instead of per request?', options: ['It is faster', 'So nobody flips between versions within a conversation', 'Providers require it', 'It costs less'], answer: 1, explain: 'Consistent experience and clean comparison.' },
      { q: 'What is the difference between a canary and an A/B test?', options: ['None', 'A canary checks safety on a small share; an A/B test measures whether it is better', 'A/B tests are offline', 'Canaries use more traffic'], answer: 1, explain: 'Safe first, then better.' },
      { q: 'Why not use a "latest" model alias in production?', options: ['It is slower', 'It can change behaviour without your release process', 'It costs more', 'It is not allowed'], answer: 1, explain: 'Pin versions; upgrade on purpose.' },
      { q: 'An A/B test looks great after one day. What now?', options: ['Stop and ship', 'Keep running to the planned size and duration', 'Double the traffic', 'Restart it'], answer: 1, explain: 'Early peeks overstate effects.' },
      { q: 'What makes rollback instant?', options: ['A rebuild', 'A flag change, with the previous versions still deployable', 'A meeting', 'Deleting the new version'], answer: 1, explain: 'No deploy on the critical path.' }
    ],
    project: {
      id: 'roll-project',
      title: 'An automatic canary judge',
      instructions: `<p>Write <code>judgeCanary(control, canary, rules, { minSamples = 200 } = {})</code>. <code>control</code> and <code>canary</code> are <code>{ n, metrics: { name: value } }</code>. Each rule is <code>{ metric, maxRatio }</code> (higher is worse) or <code>{ metric, minRatio }</code> (lower is worse), comparing canary ÷ control.</p>
        <p>Return <code>{ decision, reasons }</code>:</p>
        <ul>
          <li>if either side has fewer than <code>minSamples</code>: <code>'wait'</code>, reasons <code>['not enough data']</code>;</li>
          <li>for each rule in order, a breach adds a reason <code>'METRIC RATIO× (limit LIMIT×)'</code>, ratio to 2 decimals (e.g. <code>'guard_trips 3.00× (limit 2×)'</code>). If control is 0, the ratio is 1 when the canary is also 0, otherwise Infinity (shown as <code>'inf'</code>);</li>
          <li>any breach → <code>'rollback'</code>; otherwise <code>'promote'</code> with empty reasons.</li>
        </ul>`,
      starter: `function judgeCanary(control, canary, rules, { minSamples = 200 } = {}) {
}
`,
      solution: `function judgeCanary(control, canary, rules, { minSamples = 200 } = {}) {
  if (control.n < minSamples || canary.n < minSamples) return { decision: 'wait', reasons: ['not enough data'] };
  const reasons = [];
  for (const r of rules) {
    const a = control.metrics[r.metric], b = canary.metrics[r.metric];
    const ratio = a === 0 ? (b === 0 ? 1 : Infinity) : b / a;
    const shown = ratio === Infinity ? 'inf' : ratio.toFixed(2);
    if (r.maxRatio != null && ratio > r.maxRatio) reasons.push(r.metric + ' ' + shown + '× (limit ' + r.maxRatio + '×)');
    if (r.minRatio != null && ratio < r.minRatio) reasons.push(r.metric + ' ' + shown + '× (limit ' + r.minRatio + '×)');
  }
  return { decision: reasons.length ? 'rollback' : 'promote', reasons };
}
`,
      tests: `
        const rules = [{ metric: 'p95_ms', maxRatio: 1.5 }, { metric: 'guard_trips', maxRatio: 2 }, { metric: 'resolved', minRatio: 0.95 }];
        const control = { n: 5000, metrics: { p95_ms: 4000, guard_trips: 0.01, resolved: 0.7 } };
        test('healthy canary', () => assertEqual(judgeCanary(control, { n: 400, metrics: { p95_ms: 4200, guard_trips: 0.012, resolved: 0.71 } }, rules), { decision: 'promote', reasons: [] }));
        test('bad canary', () => assertEqual(judgeCanary(control, { n: 400, metrics: { p95_ms: 4100, guard_trips: 0.03, resolved: 0.6 } }, rules), { decision: 'rollback', reasons: ['guard_trips 3.00× (limit 2×)', 'resolved 0.86× (limit 0.95×)'] }));
        test('wait for data', () => assertEqual(judgeCanary(control, { n: 50, metrics: {} }, rules).decision, 'wait'));
        test('zero control', () => assertEqual(judgeCanary({ n: 300, metrics: { errors: 0 } }, { n: 300, metrics: { errors: 0.01 } }, [{ metric: 'errors', maxRatio: 2 }]).reasons, ['errors inf× (limit 2×)']));
      `,
      hint: 'Compute the ratio carefully when control is zero.'
    }
  });
})();
