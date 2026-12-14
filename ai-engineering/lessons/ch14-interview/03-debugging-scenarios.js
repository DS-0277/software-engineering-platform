(function () {
  window.LESSONS.push({
    id: 'debugging-scenarios',
    title: 'Debugging Scenarios',
    summary: 'Answering "this AI feature is broken, what do you do?" questions: a calm, stage-by-stage debugging method, the evidence to ask for, six classic scenarios with their usual causes, and how to close the loop so the bug never comes back.',
    sections: [
      {
        heading: 'Why interviewers ask debugging questions',
        html: `
          <p>"Users say the bot gives wrong delivery dates since Tuesday. What do you do?" Debugging questions show how you work under uncertainty: whether you <b>gather evidence before guessing</b>, know where AI systems usually break, and fix things in a way that stays fixed.</p>
          <p>There is rarely one right answer. A good answer is a <b>method</b> applied out loud, with the likely causes named and checked in a sensible order.</p>`
      },
      {
        heading: 'A method for any AI bug',
        html: `
          <ol>
            <li><b>Scope</b>: what changed, since when, for whom? All users or one slice? Every request or some?</li>
            <li><b>Reproduce</b>: get failing examples, ideally real traces (Lesson 11.4).</li>
            <li><b>Localise the stage</b>: walk the pipeline: input → retrieval → prompt assembly → model → tools → output parsing → guards → client. Look at each stage\'s input and output in the trace to find where good turns bad.</li>
            <li><b>Hypothesis and test</b>: one cause at a time; compare a good and a bad trace.</li>
            <li><b>Fix and verify</b>: on the failing cases and on the eval set, so you do not break something else.</li>
            <li><b>Close the loop</b>: add the failures to the golden set, add an alert or a check, write a short incident note (Lesson 10.6).</li>
          </ol>
          <p>Say the first question out loud: "<i>What changed?</i>" Deploys, prompt versions, model versions, index rebuilds, data imports and provider incidents cause most sudden breaks.</p>`
      },
      {
        heading: 'Six classic scenarios',
        html: `
          <table class="tbl">
            <tr><th>Symptom</th><th>Likely causes to check first</th></tr>
            <tr><td>Answers quote old prices or policies</td><td>Index not rebuilt after a content change; stale cache entries; old chunks not deleted</td></tr>
            <tr><td>JSON parse errors started after a release</td><td>Model or prompt version changed; output limit truncating replies; schema changed but prompt did not</td></tr>
            <tr><td>Agent loops or calls the same tool repeatedly</td><td>Tool errors returned in a form the model cannot read; missing stop condition or step budget; tool result not added to history</td></tr>
            <tr><td>Latency doubled</td><td>Longer prompts or more retrieved chunks; a slow tool; provider degradation; cache hit rate fell</td></tr>
            <tr><td>Cost spiked</td><td>Retries looping; a prompt change disabling caching; traffic from one tenant or a bot; longer outputs</td></tr>
            <tr><td>Answers cite sources that do not say that</td><td>Wrong chunks retrieved; chunks cut mid-sentence; citation ids not checked in code; prompt allows answering without sources</td></tr>
          </table>
          <p>Try the investigations below: pick a case, look at the evidence, and choose the root cause.</p>`
      },
      {
        heading: 'Talking through a scenario',
        html: `
          <p><b>"The bot gives wrong delivery dates since Tuesday."</b></p>
          <p class="nt">"First, what changed on Tuesday? I would check deploys, prompt and model versions, and data imports. Then I would pull ten failing conversations from traces and compare one with a correct one from last week. If the retrieved chunk shows the old delivery table, the problem is the index: maybe the new table was uploaded but the ingestion job failed, so I would check its logs and the document\'s last-indexed time. If the chunk is right but the answer is wrong, I would look at the prompt and the model version. After fixing, I would re-run the delivery slice of the eval set, add these ten cases to it, and add an alert when ingestion fails."</p>
          <p>Notice the shape: scope, evidence, localise, hypotheses in order of likelihood, fix, verify, prevent.</p>`,
        examples: [
          {
            code: `// Compare a good and a bad trace stage by stage to find where they diverge.
const good = { retrieval: ['delivery-2026-12'], prompt: 'v14', model: 'm-2026-10', output: 'valid' };
const bad  = { retrieval: ['delivery-2026-06'], prompt: 'v14', model: 'm-2026-10', output: 'valid' };
const stages = ['retrieval', 'prompt', 'model', 'output'];
const first = stages.find((s) => JSON.stringify(good[s]) !== JSON.stringify(bad[s]));
console.log('First difference at:', first, '→', bad[first]);`
          }
        ]
      },
      {
        heading: 'Closing the loop',
        html: `
          <ul>
            <li><b>Regression case</b>: every real failure becomes an eval case, so the next change cannot silently bring it back.</li>
            <li><b>Detection</b>: ask "how would we have caught this in minutes, not days?" An alert on ingestion failures, a dashboard for JSON parse rate, a cost anomaly alert.</li>
            <li><b>Blameless note</b>: what happened, impact, cause, fix, and follow-ups with owners.</li>
          </ul>`,
        tip: 'In an interview, ending with "and here is how we would catch it next time" is often what turns a good debugging answer into a great one.'
      }
    ],
    mistakes: [
      'Guessing a fix before asking what changed.',
      'Debugging from user complaints instead of real traces.',
      'Changing several things at once, so nobody knows which helped.',
      'Verifying only on the failing cases, not the whole eval set.',
      'Not adding the failure to the eval set.',
      'No alert, so the same bug is found by users again.'
    ],
    recap: [
      'Debugging questions test method: evidence before guesses.',
      'Scope, reproduce, localise the stage, test one hypothesis, fix and verify, close the loop.',
      'Ask "what changed?" first: deploys, prompts, models, indexes, data, providers.',
      'Know the classic symptoms: stale answers, parse errors, loops, latency, cost, bad citations.',
      'Every failure becomes an eval case and, where possible, an alert.'
    ],
    exercises: [
      {
        id: 'dbg-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where to look first',
        instructions: '<p>For each symptom, pick the pipeline stage to check first.</p>',
        buckets: ['Retrieval or index', 'Model or prompt version', 'Tools or loop control', 'Traffic or caching'],
        items: [
          { text: 'Answers quote last season\'s prices', bucket: 'Retrieval or index', why: 'Stale content in the index.' },
          { text: 'JSON parse errors started right after a release', bucket: 'Model or prompt version', why: 'Something in the model call changed.' },
          { text: 'The agent calls getOrder eight times in one turn', bucket: 'Tools or loop control', why: 'Tool errors or a missing stop condition.' },
          { text: 'Cost doubled overnight with the same number of users', bucket: 'Traffic or caching', why: 'Cache disabled, retries or one noisy tenant.' },
          { text: 'Citations point to chunks that do not say that', bucket: 'Retrieval or index', why: 'Wrong or broken chunks retrieved.' },
          { text: 'Replies became noticeably more formal on Tuesday', bucket: 'Model or prompt version', why: 'A prompt or model change.' }
        ],
        hint: 'Which stage produces the thing that went wrong?'
      },
      {
        id: 'dbg-order',
        kind: 'scenario',
        type: 'order',
        title: 'Debug in order',
        instructions: '<p>Order the steps of the debugging method.</p>',
        items: ['Scope: what changed, since when, for whom', 'Reproduce with real failing traces', 'Localise the stage where good turns bad', 'Test one hypothesis at a time', 'Fix and verify on the eval set', 'Add regression cases and an alert'],
        hint: 'Evidence first, prevention last.'
      },
      {
        id: 'dbg-diverge',
        title: 'Find where traces diverge',
        instructions: `<p>Write <code>firstDivergence(goodTraces, badTraces, stages)</code>. Each trace is an object with a value per stage. For each stage in order, collect the set of values (compared as JSON strings) seen in good traces and in bad traces. The first stage where <b>no</b> bad value appears among the good values is the suspect.</p>
          <p>Return <code>{ stage, badValues }</code> where <code>badValues</code> are the distinct bad values at that stage (JSON-parsed back, in first-seen order), or <code>null</code> if every stage overlaps.</p>`,
        starter: `function firstDivergence(goodTraces, badTraces, stages) {
}
`,
        solution: `function firstDivergence(goodTraces, badTraces, stages) {
  for (const s of stages) {
    const goodVals = new Set(goodTraces.map((t) => JSON.stringify(t[s])));
    const badVals = [...new Set(badTraces.map((t) => JSON.stringify(t[s])))];
    if (!badVals.some((v) => goodVals.has(v))) return { stage: s, badValues: badVals.map((v) => JSON.parse(v)) };
  }
  return null;
}
`,
        tests: `
          const stages = ['prompt', 'retrieval', 'model', 'parser'];
          const good = [{ prompt: 'v14', retrieval: 'idx-12-01', model: 'm10', parser: 'ok' }, { prompt: 'v14', retrieval: 'idx-12-01', model: 'm10', parser: 'ok' }];
          const bad = [{ prompt: 'v14', retrieval: 'idx-06-01', model: 'm10', parser: 'ok' }, { prompt: 'v14', retrieval: 'idx-06-01', model: 'm10', parser: 'ok' }];
          test('stale index found', () => assertEqual(firstDivergence(good, bad, stages), { stage: 'retrieval', badValues: ['idx-06-01'] }));
          test('model change', () => assertEqual(firstDivergence(good, [{ prompt: 'v14', retrieval: 'idx-12-01', model: 'm11', parser: 'error' }], stages), { stage: 'model', badValues: ['m11'] }));
          test('objects compared by value', () => assertEqual(firstDivergence([{ cfg: { t: 0.2 } }], [{ cfg: { t: 0.9 } }, { cfg: { t: 0.9 } }], ['cfg']), { stage: 'cfg', badValues: [{ t: 0.9 }] }));
          test('no divergence', () => assertEqual(firstDivergence(good, good, stages), null));
        `,
        hint: 'Use JSON strings in sets so objects compare by value.'
      }
    ],
    quiz: [
      { q: 'What is the first question to ask about a sudden AI bug?', options: ['Which model is best?', 'What changed, since when, for whom?', 'Can we fine-tune?', 'Who wrote the code?'], answer: 1, explain: 'Most sudden breaks follow a change.' },
      { q: 'Answers quote old policies after a policy update. Most likely cause?', options: ['The model forgot', 'The index or cache was not updated', 'Temperature too high', 'Too many users'], answer: 1, explain: 'Stale knowledge lives in the index or cache.' },
      { q: 'An agent calls the same tool repeatedly. What do you check?', options: ['The font', 'Tool error format, stop conditions and step budgets', 'The embedding model', 'Pricing'], answer: 1, explain: 'Loop control and readable errors.' },
      { q: 'Why compare a good and a bad trace?', options: ['To find the first stage where they differ', 'To double the logs', 'For billing', 'It is required by law'], answer: 0, explain: 'Localise the stage.' },
      { q: 'You fixed the failing cases. What else must you run?', options: ['Nothing', 'The full eval set, to check nothing else broke', 'A load test only', 'A new fine-tune'], answer: 1, explain: 'Fixes can cause regressions.' },
      { q: 'What makes a debugging answer great rather than good?', options: ['A longer story', 'Ending with how you would catch it sooner next time', 'Naming a vendor', 'Blaming the model'], answer: 1, explain: 'Prevention and detection.' }
    ],
    project: {
      id: 'dbg-project',
      title: 'Triage an alert',
      instructions: `<p>Write <code>triage(before, after, changes)</code>. <code>before</code> and <code>after</code> are metric snapshots <code>{ parseErrorRate, p95Ms, costPerReq, cacheHitRate, staleAnswerRate, toolCallsPerTurn }</code>. <code>changes</code> lists recent events like <code>{ type: 'prompt' | 'model' | 'index' | 'deploy' | 'provider', at }</code> (sorted by time).</p>
        <p>Find symptoms, in this order: <code>'parse errors'</code> if parseErrorRate at least doubled and is above 0.01; <code>'latency'</code> if p95 rose by more than 30%; <code>'cost'</code> if cost per request rose by more than 30%; <code>'cache'</code> if cache hit rate fell by more than 0.1 (absolute); <code>'stale answers'</code> if staleAnswerRate rose by more than 0.02 (absolute); <code>'tool loops'</code> if tool calls per turn rose by more than 50%.</p>
        <p>For each symptom, the suspects are change types that commonly cause it: parse errors → model, prompt; latency → provider, deploy, prompt; cost → prompt, deploy; cache → prompt, deploy; stale answers → index; tool loops → deploy, model, prompt. Return <code>[{ symptom, suspect }]</code>, where suspect is the type of the <b>most recent</b> change whose type is in that list, or <code>'unknown'</code>.</p>`,
      starter: `function triage(before, after, changes) {
}
`,
      solution: `function triage(before, after, changes) {
  const out = [];
  const add = (symptom, types) => {
    const hit = [...changes].reverse().find((c) => types.includes(c.type));
    out.push({ symptom, suspect: hit ? hit.type : 'unknown' });
  };
  if (after.parseErrorRate >= 2 * before.parseErrorRate && after.parseErrorRate > 0.01) add('parse errors', ['model', 'prompt']);
  if (after.p95Ms > before.p95Ms * 1.3) add('latency', ['provider', 'deploy', 'prompt']);
  if (after.costPerReq > before.costPerReq * 1.3) add('cost', ['prompt', 'deploy']);
  if (before.cacheHitRate - after.cacheHitRate > 0.1 + 1e-9) add('cache', ['prompt', 'deploy']);
  if (after.staleAnswerRate - before.staleAnswerRate > 0.02 + 1e-9) add('stale answers', ['index']);
  if (after.toolCallsPerTurn > before.toolCallsPerTurn * 1.5) add('tool loops', ['deploy', 'model', 'prompt']);
  return out;
}
`,
      tests: `
        const before = { parseErrorRate: 0.004, p95Ms: 2100, costPerReq: 0.011, cacheHitRate: 0.42, staleAnswerRate: 0.01, toolCallsPerTurn: 1.2 };
        test('prompt change broke caching', () => assertEqual(triage(before, { ...before, costPerReq: 0.019, cacheHitRate: 0.05, p95Ms: 2900 }, [{ type: 'index', at: 1 }, { type: 'prompt', at: 2 }]), [{ symptom: 'latency', suspect: 'prompt' }, { symptom: 'cost', suspect: 'prompt' }, { symptom: 'cache', suspect: 'prompt' }]));
        test('stale index', () => assertEqual(triage(before, { ...before, staleAnswerRate: 0.09 }, [{ type: 'deploy', at: 1 }]), [{ symptom: 'stale answers', suspect: 'unknown' }]));
        test('model upgrade', () => assertEqual(triage(before, { ...before, parseErrorRate: 0.03, toolCallsPerTurn: 2.5 }, [{ type: 'model', at: 5 }, { type: 'provider', at: 6 }]), [{ symptom: 'parse errors', suspect: 'model' }, { symptom: 'tool loops', suspect: 'model' }]));
        test('all quiet', () => assertEqual(triage(before, before, []), []));
      `,
      hint: 'A helper that finds the most recent change of the listed types keeps each rule to one line.'
    }
  });
})();
