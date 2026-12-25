window.LESSONS.push({
  id: 'load-testing',
  title: 'Load tests and capacity',
  summary: 'Find out in peace how much it can take, before the summer festival does.',
  sections: [
    {
      heading: 'Four kinds of test',
      html: `
<div class="tbl"><table><tr><th>Test</th><th>Question</th><th>Shape</th></tr><tr><td><b>Load</b></td><td>Does it cope with a normal busy day?</td><td>ramp up, hold</td></tr><tr><td><b>Stress</b></td><td>Where does it break, and how?</td><td>ever more</td></tr><tr><td><b>Spike</b></td><td>What if everybody comes at once?</td><td>up at once, down again</td></tr><tr><td><b>Soak</b></td><td>Does it leak over many hours?</td><td>normal, but long</td></tr></table></div>
<p>You watch two things: the <b>answer time</b> (it bends first) and the <b>errors</b> (they come after that). Shortly before the limit, the answer time rises steeply: queues form.</p>
`
    },
    {
      heading: 'k6',
      html: `
<p>In <b>k6</b>, a test is a small JavaScript file. <b>Virtual users</b> repeat a visit, with pauses, like real people:</p>
<p>If a <b>threshold</b> is not met, k6 ends with an error. So the pipeline can stop a release that has become slower.</p>
`,
      examples: [
        { caption: 'load.js', noRun: true, lang: 'js', code: `import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },   // up to 50 users
    { duration: '3m', target: 50 },   // stay there
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const res = http.get('http://api:3000/menu');
  check(res, { 'is 200': (r) => r.status === 200 });
  sleep(1);
}` }
      ]
    },
    {
      heading: 'Headroom',
      html: `
<p>Why a reserve?</p>
<ul><li>One node fails: with three rafts, a third is suddenly gone.</li><li>During an update, copies are missing for a short time.</li><li>Scaling up takes minutes (lesson 15.5).</li></ul>
<p>So plan so that the busiest hour uses about 60 to 70 % of what is possible. And test the whole way, not only the API: the database usually breaks first, and it does not get faster through more copies of the API.</p>
`,
      tip: 'Never run a load test against a system you do not own. And never against production without telling the others beforehand.'
    }
  ],
  exercises: [
    {
      id: 'load-testing-1',
      title: 'A test that guards the pipeline',
      instructions: `<p>Somebody has added a query, and the API has become twice as slow. Nobody noticed. Build a guard.</p>
<ol><li>Write <code>guard.js</code>: 20 users for <code>30s</code>, thresholds: <code>p(95)&lt;300</code> and fewer than 1 % errors.</li><li>Run it. It must fail with this version (that is right!).</li><li>Write <code>check.sh</code>: it runs the guard, and says <code>safe to release</code> or <code>stop: too slow</code>, and ends with 0 or 1 to match.</li></ol>`,
      kind: 'ops',
      files: {
      'guard.js': `
`,
      'check.sh': `#!/usr/bin/env bash

`
    },
      open: ["guard.js","check.sh"],
      boards: ["load"],
      world: function () { return {cwd: 'cafe', load: { base: 240, cap: 200 }}; },
      goals: [
      { t: 'The guard has both thresholds', f: function (w, h) { return (w.k6 && w.k6.th.length === 2 && w.k6.vus === 20 && /p\(95\)\s*<\s*300/.test(h.file('guard.js'))); } },
      { t: 'It fails for the slow version', f: function (w, h) { return (h.ran(/k6/) || w.log.some(l => /k6 run guard|check\.sh/.test(l.line) && l.code > 0)); } },
      { t: 'The script says so, and ends with 1', f: function (w, h) { return ((r => r.code === 1 && /stop: too slow/.test(r.out) && !/safe to release/.test(r.out))(h.sh('bash check.sh'))); } }
    ],
      solution: { files: {
      'guard.js': `import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
};

export default function () {
  http.get('http://api:3000/menu');
  sleep(1);
}
`,
      'check.sh': `#!/usr/bin/env bash

if k6 run guard.js; then
  echo "safe to release"
else
  echo "stop: too slow"
  exit 1
fi
`
    }, run: `k6 run guard.js
bash check.sh` }
    }
  ],
  quiz: [
    { q: 'What bends first when the load approaches the limit?', options: ['The error rate', 'The answer time', 'The number of users', 'The price'], answer: 1, explain: 'Queues form long before something fails. So watch the 95th percentile.' },
    { q: 'What is a soak test for?', options: ['For sudden rushes', 'For problems that only appear after hours, such as a memory leak', 'For the largest possible load', 'For the password check'], answer: 1, explain: 'A test of ten minutes does not notice a leak that needs a night.' },
    { q: 'Why not plan so that the busiest hour uses 95 %?', options: ['Because it is too cheap', 'Because then nothing is left when a node fails or an update is running', 'Because Kubernetes forbids it', 'Because k6 cannot measure it'], answer: 1, explain: 'Reserve is not waste, it is the insurance.' }
  ],
  project:
  {
    id: 'load-testing-p',
    title: 'Ready for the festival?',
    instructions: `<p>In three weeks, the harbour festival takes place: ten times as many guests, for one evening. Write the plan.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How do you estimate the number?', placeholder: 'From which data?', rows: 4 }, { label: 'Which tests, when, where? |', placeholder: '', rows: 4 }, { label: 'What do you do if it is not enough?', placeholder: 'Two possibilities', rows: 4 }, { label: 'What do you switch off if everything goes wrong?', placeholder: 'In which order?', rows: 4 }],
    checklist: ['The database appears', 'There is an order for switching off'],
    model: `<p><b>Estimate:</b> Last year's busiest hour: 40 orders per minute, this year 30 % more guests. We take 60, and double that for the test: 120.</p>
<p><b>Tests:</b> Three weeks before, a stress test in staging with production's data volume, to find the weakest point. One week before, a load test in production at 6 in the morning, announced. Afterwards nobody changes anything.</p>
<p><b>Not enough:</b> 1. Keep the menu for one minute in the CDN, this removes 80 % of the requests from the API. 2. Scale the database up one size the day before. More copies of the API alone do not help it.</p>
<p><b>Switching off, in this order:</b> recommendations, photos, reviews, then the queue number. Ordering and paying last of all.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
