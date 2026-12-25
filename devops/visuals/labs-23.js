/* Consoles inside the lessons of chapter 23 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('raise-the-tide', {
    text: `<p>The API runs with two copies. For the festival, <b>300 guests at once</b> are expected.</p>
<ol><li><code>k6 run load.js</code> with 50 users: fine. Look at the board.</li><li>Change <code>target</code> until it breaks. How many users can two copies take (<code>limit:</code> in <code>answer.txt</code>, to within 15)? (Both thresholds must still be met.)</li><li>How many copies do 300 users need, with about a third in reserve? Set <code>replicas</code> in the cluster, and prove it with a test of 300 users.</li><li>Write the number into <code>copies:</code>.</li></ol>`,
    files: {
      'load.js': `import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 50 },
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
}
`,
      'answer.txt': `limit:
copies:
`
    },
    open: ["load.js","answer.txt"],
    boards: ["load","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 })], settle: 20, load: { base: 60, cap: function (w) { return 48 * ((w.k8s.get('Deployment', 'default', 'api').status || {}).available || 0); } }}; },
    goals: [
      { t: 'You have seen it break', f: function (w, h) { return (w.log.some(l => /k6 run/.test(l.line) && l.code === 99)); } },
      { t: 'The limit of two copies', f: function (w, h) { return ((n => n >= 88 && n <= 122)(+(/limit:\s*(\d+)/.exec(h.file('answer.txt')) || [])[1])); } },
      { t: '300 users are served, with a reserve', f: function (w, h) { return ((d => d.spec.replicas >= 8 && d.spec.replicas <= 10)(h.obj('Deployment', 'api')) && h.ready('api') && w.k6 && w.k6.vus >= 295 && w.k6.th.every(t => t.ok)); } },
      { t: 'The number is written down', f: function (w, h) { return ((n => n >= 8 && n <= 10 && n === h.obj('Deployment', 'api').spec.replicas)(+(/copies:\s*(\d+)/.exec(h.file('answer.txt')) || [])[1])); } }
    ],
    hint: '300 users with a second\'s pause make nearly 300 requests per second. One copy manages just under 50. And then a third on top.',
    solution: { run: `k6 run load.js
sed -i 's/target: 50/target: 105/g' load.js
k6 run load.js
sed -i 's/target: 105/target: 140/g' load.js
k6 run load.js
sed -i 's/target: 140/target: 300/g' load.js
kubectl scale deployment api --replicas=9
kubectl rollout status deployment api
k6 run load.js
printf 'limit: 105\\ncopies: 9\\n' > answer.txt` }
  });
})();
