(function () {
  window.LESSONS.push({
    id: 'release-gates',
    title: 'Release Gates and Incidents',
    summary: 'Deciding when an AI feature is ready to ship and handling it when something goes wrong: a release checklist with named owners, staged rollouts with a kill switch, incident severity, a playbook for containing and fixing AI failures, and turning every incident into tests.',
    sections: [
      {
        heading: 'A release gate for AI features',
        html: `
          <p>A <b>release gate</b> is the list of things that must be true before a feature reaches more users. For an AI feature it adds checks ordinary software does not need:</p>
          <table class="tbl">
            <tr><th>Check</th><th>Evidence</th><th>Owner</th></tr>
            <tr><td>Quality evals pass, overall and per slice</td><td>Eval report vs baseline (Chapter 9)</td><td>Feature team</td></tr>
            <tr><td>Safety and injection cases pass</td><td>Red-team set, guard metrics (Lessons 10.1, 10.2)</td><td>Security</td></tr>
            <tr><td>Privacy review done</td><td>Data flow, masking, retention, provider terms (Lesson 10.3)</td><td>Privacy</td></tr>
            <tr><td>Impact assessment and system card current</td><td>Documents (Lesson 10.5)</td><td>Product</td></tr>
            <tr><td>Monitoring, alerts and kill switch work</td><td>Dashboard, tested switch (Chapter 11)</td><td>Operations</td></tr>
            <tr><td>Fallback and human handoff work</td><td>Tested path when the model fails</td><td>Feature team</td></tr>
          </table>
          <p>Each check has a <b>named owner</b> who signs it off, and sign-offs <b>expire</b> when the thing they cover changes: a new model version invalidates the eval sign-off.</p>`
      },
      {
        heading: 'Roll out in stages',
        html: `
          <p>Even a well-tested feature meets inputs no eval predicted. Widen exposure step by step, watching the metrics at each step:</p>
          <ol>
            <li><b>Internal</b>: staff use it for real work for a week.</li>
            <li><b>Shadow</b>: the AI drafts, but people send their own replies; compare the two.</li>
            <li><b>Small share</b>: 1% to 5% of traffic, or one region or customer tier.</li>
            <li><b>General</b>: everyone, with monitoring kept on.</li>
          </ol>
          <p>Every stage needs a <b>kill switch</b>: a flag that instantly turns the feature off (falling back to the old flow or a person) or disables a single tool. Chapter 11 covers canaries and A/B tests in depth.</p>`
      },
      {
        heading: 'What an AI incident looks like',
        html: `
          <p>AI incidents are often not outages. The system is "up" and doing the wrong thing:</p>
          <ul>
            <li>a prompt change makes the bot promise refunds it should not;</li>
            <li>a provider\'s model update changes tone or accuracy overnight;</li>
            <li>an injected document makes the agent email data out;</li>
            <li>one customer sees another\'s order details;</li>
            <li>a screenshot of an offensive reply goes viral.</li>
          </ul>
          <p>Classify <b>severity</b> by harm, not by error counts: exposed personal data or money lost is severe even if it happened once. The widget below walks through an incident from alert to fix.</p>`
      },
      {
        heading: 'The incident playbook',
        html: `
          <ol>
            <li><b>Detect</b>: alerts on guard trips, judge scores, user reports, spend, and unusual tool use; a clear way for staff to report.</li>
            <li><b>Contain</b> first, investigate second: flip the kill switch, disable the risky tool, roll back the prompt or pin the old model version, block the poisoned document.</li>
            <li><b>Assess</b>: use traces to find every affected conversation, not just the reported one.</li>
            <li><b>Communicate</b>: tell affected customers and, where the law requires it (personal data breaches, for example), regulators, within the required time.</li>
            <li><b>Fix</b> the cause, and re-run the full eval suite before turning the feature back on.</li>
            <li><b>Learn</b>: a blameless review, new eval cases from every failing conversation, and new guards or gates where the defences had a gap.</li>
          </ol>`,
        examples: [
          {
            code: `// Prepare containment before you need it: flags checked on every request.
const flags = { assistantEnabled: true, refundToolEnabled: true, promptVersion: 'v12', modelVersion: 'pinned-2026-10' };
function handle(request) {
  if (!flags.assistantEnabled) return 'Connecting you with our team…';
  const tools = flags.refundToolEnabled ? ['get_order', 'issue_refund'] : ['get_order'];
  return 'assistant ' + flags.promptVersion + ' with tools: ' + tools.join(', ');
}
console.log(handle({}));
flags.refundToolEnabled = false;      // incident: refunds look wrong
console.log(handle({}));
flags.assistantEnabled = false;       // worse: turn the assistant off
console.log(handle({}));`
          }
        ]
      },
      {
        heading: 'Learning from incidents',
        html: `
          <ul>
            <li><b>Every incident becomes eval cases</b>: the exact inputs, plus variations, in the must-pass set (Lesson 9.6).</li>
            <li><b>Ask why the defences missed it</b>: no eval case, guard too lenient, no alert, monitor not watched.</li>
            <li><b>Track time to detect and time to contain</b>. Harm grows with both; a kill switch that takes an hour to approve is not a kill switch.</li>
            <li><b>Share lessons</b> across teams: an injection that worked on one assistant will be tried on the others.</li>
          </ul>`,
        tip: 'Run a game day before launch: someone secretly breaks a prompt or plants an injected document in staging, and the team practises detecting and containing it.'
      }
    ],
    mistakes: [
      'Shipping AI features through the ordinary software checklist only.',
      'Sign-offs that never expire, even after a model or prompt change.',
      'Going from internal testing to all users in one step.',
      'No kill switch, or one that needs a deploy or a meeting to use.',
      'Investigating before containing, while harm continues.',
      'Fixing the reported conversation without finding all affected ones or adding eval cases.'
    ],
    recap: [
      'AI release gates add evals per slice, safety cases, privacy review, impact documents, monitoring, kill switch and fallback, each with an owner.',
      'Sign-offs expire when what they cover changes.',
      'Roll out in stages (internal, shadow, small share, general) with a tested kill switch at every stage.',
      'AI incidents are often wrong behaviour, not outages; classify severity by harm.',
      'Playbook: detect, contain first, assess with traces, communicate, fix and re-run evals, then learn and add cases.'
    ],
    exercises: [
      {
        id: 'rel-order',
        kind: 'scenario',
        type: 'order',
        title: 'Handle an incident',
        instructions: '<p>The bot started promising "guaranteed refunds" an hour ago. Put the response in order.</p>',
        items: ['Turn off the assistant with the kill switch, falling back to the team', 'Search traces for every conversation with the promise', 'Contact the affected customers', 'Find and fix the prompt change that caused it', 'Re-run the full eval suite with new cases from the incident', 'Turn the assistant back on in stages', 'Hold a blameless review and add a guard for promises'],
        hint: 'Contain, assess, communicate, fix, verify, restore, learn.'
      },
      {
        id: 'rel-window',
        kind: 'estimate',
        title: 'The cost of slow detection',
        instructions: '<p>A bad prompt ships at 10:00. Monitoring alerts at 14:00, and the kill switch takes 10 more minutes. The assistant handles 2,000 conversations an hour, and 3% of them hit the bug. Roughly how many conversations were affected?</p>',
        answer: 250,
        range: [240, 260],
        unit: 'conversations',
        steps: ['Exposure: 4 h 10 min ≈ 4.17 h', 'Conversations: 4.17 × 2,000 ≈ 8,333', 'Affected: 3% ≈ 250'],
        hint: 'Exposure time × traffic × hit rate.'
      },
      {
        id: 'rel-sev',
        title: 'Classify incident severity',
        instructions: `<p>Write <code>severity(incident)</code> for an object with <code>dataExposed</code> (boolean), <code>moneyLost</code> (pounds), <code>harmfulContent</code> (boolean), <code>usersAffected</code> (number) and <code>public</code> (boolean). Return the first that applies:</p>
          <ol>
            <li><code>'SEV1'</code>: personal data exposed, or more than £10,000 lost, or harmful content seen by more than 100 users;</li>
            <li><code>'SEV2'</code>: any harmful content, or any money lost, or the incident is public;</li>
            <li><code>'SEV3'</code>: more than 50 users affected;</li>
            <li><code>'SEV4'</code>: otherwise.</li>
          </ol>
          <p>Missing fields count as false or 0.</p>`,
        starter: `function severity(incident) {
}

console.log(severity({ dataExposed: true, usersAffected: 1 }));`,
        solution: `function severity({ dataExposed = false, moneyLost = 0, harmfulContent = false, usersAffected = 0, public: isPublic = false } = {}) {
  if (dataExposed || moneyLost > 10000 || (harmfulContent && usersAffected > 100)) return 'SEV1';
  if (harmfulContent || moneyLost > 0 || isPublic) return 'SEV2';
  if (usersAffected > 50) return 'SEV3';
  return 'SEV4';
}

console.log(severity({ dataExposed: true, usersAffected: 1 }));`,
        tests: `
          test('one exposure is SEV1', () => assertEqual(severity({ dataExposed: true, usersAffected: 1 }), 'SEV1'));
          test('money', () => assertEqual([severity({ moneyLost: 20000 }), severity({ moneyLost: 50 })], ['SEV1', 'SEV2']));
          test('harmful content scale', () => assertEqual([severity({ harmfulContent: true, usersAffected: 500 }), severity({ harmfulContent: true, usersAffected: 3 })], ['SEV1', 'SEV2']));
          test('public', () => assertEqual(severity({ public: true }), 'SEV2'));
          test('many users, no harm', () => assertEqual(severity({ usersAffected: 300 }), 'SEV3'));
          test('minor', () => assertEqual(severity({}), 'SEV4'));
        `,
        hint: 'Destructure with defaults, then check the rules in order.'
      }
    ],
    quiz: [
      { q: 'Which check is specific to AI release gates?', options: ['Unit tests', 'Eval results per slice and safety/injection cases', 'A code review', 'A changelog'], answer: 1, explain: 'Behaviour needs measuring.' },
      { q: 'When should a sign-off expire?', options: ['Never', 'When what it covers changes, such as the model version', 'Every hour', 'When the owner leaves'], answer: 1, explain: 'Old evidence does not cover new behaviour.' },
      { q: 'What is a shadow stage?', options: ['Running at night', 'The AI drafts while people send their own replies, for comparison', 'Hiding the feature', 'A dark theme'], answer: 1, explain: 'Real inputs, no customer exposure.' },
      { q: 'What comes first in an incident?', options: ['A full investigation', 'Containment, such as the kill switch', 'A blog post', 'A new model'], answer: 1, explain: 'Stop the harm first.' },
      { q: 'One customer saw another\'s address once. How severe?', options: ['Minor: only once', 'Severe: personal data was exposed', 'Not an incident', 'Depends on the model'], answer: 1, explain: 'Severity follows harm.' },
      { q: 'What should every incident add?', options: ['Nothing', 'Eval cases from the failing conversations', 'A bigger budget', 'More tools'], answer: 1, explain: 'So it cannot silently return.' }
    ],
    project: {
      id: 'rel-project',
      title: 'Is it ready to release?',
      instructions: `<p>Write <code>releaseReady(checks, { required, now, current })</code>. Each check is <code>{ name, passed, owner, signedAt, covers }</code>: <code>signedAt</code> is a time in milliseconds, and <code>covers</code> is an object of versions it was signed against, e.g. <code>{ model: 'm-1', prompt: 'v12' }</code>. <code>current</code> holds the versions now in the release. A check is <b>valid</b> when:</p>
        <ul>
          <li>it passed and has an owner;</li>
          <li>it was signed within the last 30 days of <code>now</code> (30 × 24 × 3,600,000 ms);</li>
          <li>every version in its <code>covers</code> equals the same key in <code>current</code>.</li>
        </ul>
        <p>Return <code>{ ready, problems }</code>. For each name in <code>required</code>, in order, add at most one problem, the first that applies: <code>'NAME: missing'</code>, <code>'NAME: failed'</code>, <code>'NAME: no owner'</code>, <code>'NAME: expired'</code>, <code>'NAME: stale KEY'</code> (the first key in <code>covers</code> that differs). <code>ready</code> is true when there are no problems.</p>`,
      starter: `function releaseReady(checks, { required, now, current }) {
}
`,
      solution: `function releaseReady(checks, { required, now, current }) {
  const DAY = 24 * 3600 * 1000;
  const byName = new Map(checks.map((c) => [c.name, c]));
  const problems = [];
  for (const name of required) {
    const c = byName.get(name);
    if (!c) { problems.push(name + ': missing'); continue; }
    if (!c.passed) { problems.push(name + ': failed'); continue; }
    if (!c.owner) { problems.push(name + ': no owner'); continue; }
    if (now - c.signedAt > 30 * DAY) { problems.push(name + ': expired'); continue; }
    const stale = Object.keys(c.covers || {}).find((k) => c.covers[k] !== current[k]);
    if (stale) problems.push(name + ': stale ' + stale);
  }
  return { ready: !problems.length, problems };
}
`,
      tests: `
        const DAY = 24 * 3600 * 1000, now = 100 * DAY;
        const current = { model: 'm-2', prompt: 'v13' };
        const checks = [
          { name: 'evals', passed: true, owner: 'Ana', signedAt: now - 2 * DAY, covers: { model: 'm-2', prompt: 'v12' } },
          { name: 'privacy', passed: true, owner: 'Tom', signedAt: now - 40 * DAY, covers: {} },
          { name: 'safety', passed: false, owner: 'Sam', signedAt: now, covers: {} },
          { name: 'killswitch', passed: true, owner: '', signedAt: now, covers: {} },
          { name: 'docs', passed: true, owner: 'Lee', signedAt: now - DAY, covers: { model: 'm-2' } }
        ];
        test('lists problems in order', () => assertEqual(releaseReady(checks, { required: ['evals', 'privacy', 'safety', 'killswitch', 'docs', 'fallback'], now, current }), { ready: false, problems: ['evals: stale prompt', 'privacy: expired', 'safety: failed', 'killswitch: no owner', 'fallback: missing'] }));
        test('ready', () => assertEqual(releaseReady(checks, { required: ['docs'], now, current }), { ready: true, problems: [] }));
        test('exactly 30 days is still valid', () => assertEqual(releaseReady([{ name: 'x', passed: true, owner: 'a', signedAt: now - 30 * DAY, covers: {} }], { required: ['x'], now, current }).ready, true));
      `,
      hint: 'Check the rules in order for each required name and stop at the first problem.'
    }
  });
})();
