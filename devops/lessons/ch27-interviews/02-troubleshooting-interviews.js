window.LESSONS.push({
  id: 'troubleshooting-interviews',
  title: 'Troubleshooting interviews',
  summary: 'A broken system, somebody watching, and you say aloud what you are thinking.',
  sections: [
    {
      heading: 'How it works',
      html: `
<p>You get a terminal or only a conversation: "The website is slow. What do you do?" What counts is not whether you find it in five minutes. What counts:</p>
<div class="tbl"><table><tr><th>What is rated</th><th>What it looks like</th></tr><tr><td><b>Order</b></td><td>from the outside to the inside, instead of here and there</td></tr><tr><td><b>Hypotheses</b></td><td>"I suspect X. If that is true, I should see Y."</td></tr><tr><td><b>Care</b></td><td>look before changing; one change at a time</td></tr><tr><td><b>Guests first</b></td><td>roll back before the cause is clear</td></tr><tr><td><b>Speaking</b></td><td>the other person always knows what you are doing and why</td></tr></table></div>
`
    },
    {
      heading: 'The sentence that always helps',
      html: `
<p>> "I suspect … because … . I will check it with … . If I am wrong, I would see … ."</p>
<p>It costs five seconds and shows everything that is being looked for. Practise it with every fault in this course: there are more than 45.</p>
`,
      tip: 'If you get stuck, sum up aloud: "What I know: … . What I have ruled out: … . Not checked yet: … ." In half of the cases, you find the next step while speaking. And the interviewer can help you.'
    }
  ],
  exercises: [
    {
      id: 'troubleshooting-interviews-1',
      title: 'A round against the clock',
      instructions: `<p>"This is our test cluster. <code>curl http://cafe.example/</code> should show the website and <code>/api/menu</code> the menu. Neither works. You have ten minutes."</p>
<p>There are <b>two</b> faults, and they have nothing to do with each other. Write your guess into <code>notes.txt</code> before each repair: at least two lines that begin with <code>I suspect</code>.</p>`,
      kind: 'ops',
      files: {
      'notes.txt': `
`,
      'k8s/gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - name: http
      port: 80
      protocol: HTTP
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: cafe
spec:
  parentRefs:
    - name: harbour
  hostnames: ["cafe.example"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      filters:
        - type: URLRewrite
          urlRewrite:
            path:
              type: ReplacePrefixMatch
              replacePrefixMatch: /
      backendRefs:
        - { name: api, port: 80 }
    - backendRefs:
        - { name: website, port: 80 }
`,
      'k8s/walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: into-db
spec:
  podSelector:
    matchLabels: { app: db }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: backend }
      ports:
        - port: 5432
`
    },
      open: ["notes.txt","k8s/gateway.yaml","k8s/walls.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 }), 'k8s/gateway.yaml', 'k8s/walls.yaml'], settle: 25, dns: { 'cafe.example': 'gateway' }}; },
      goals: [
      { t: 'Two guesses are written down', f: function (w, h) { return (h.file('notes.txt').split('\n').filter(l => /^I suspect .{10,}/.test(l)).length >= 2); } },
      { t: 'The website is there again', f: function (w, h) { return (/Fresh coffee/.test(h.http('http://cafe.example/').body)); } },
      { t: 'The menu arrives', f: function (w, h) { return (/Flat white/.test(h.http('http://cafe.example/api/menu').body)); } },
      { t: 'The wall around the database is still standing', f: function (w, h) { return ((function () { const P = h.pods('web')[0].metadata.name; return h.sh('kubectl exec ' + P + ' -- nc -zv -w 2 db 5432').code !== 0; })() && /Flat white/.test(h.http('http://cafe.example/api/menu').body)); } }
    ],
      hint: 'The gate says what it cannot find: <code>kubectl describe httproute cafe</code>. And who may talk to the database? Compare the labels.',
      solution: { run: `curl -si http://cafe.example/
kubectl describe httproute cafe
echo "I suspect the route points to a Service that does not exist. kubectl get svc would then not show website." >> notes.txt
kubectl get services
sed -i 's/name: website/name: web/' k8s/gateway.yaml
kubectl apply -f k8s/gateway.yaml
curl -si http://cafe.example/api/menu
kubectl get pods
kubectl logs deployment/api --tail=5
echo "I suspect the network policy lets in the wrong label. The pods are called app=api, not app=backend." >> notes.txt
kubectl get pods --show-labels
sed -i 's/app: backend/app: api/' k8s/walls.yaml
kubectl apply -f k8s/walls.yaml
sleep 20
curl -s http://cafe.example/api/menu` }
    }
  ],
  quiz: [
    { q: '"I suspect the database, because only pages with prices are slow." What is missing?', options: ['Nothing', 'How you will check it, and what you would see if you were wrong', 'An apology', 'The version number'], answer: 1, explain: 'Only a guess that can fail is worth anything.' },
    { q: 'You have found the cause, but the repair takes an hour. Guests are suffering. What do you say?', options: ['"I start at once."', '"First I roll back, so that the guests are served. Then I repair in peace."', '"We need more servers."', '"It is not my code."'], answer: 1, explain: 'The interviewer is often waiting for exactly this sentence.' },
    { q: 'You change three things, and it works again. What is the problem?', options: ['None', 'You do not know which one it was, and perhaps two of them do harm', 'It took too long', 'Three is an odd number'], answer: 1, explain: 'One change, one look.' }
  ],
  project:
  {
    id: 'troubleshooting-interviews-p',
    title: 'The practical test',
    instructions: `<p>"We have a small service here, and a colleague who has left. Please get it going." This is a typical two-hour task, only smaller.</p>
<ol><li>The pipeline is red. Repair it so that <b>the test still tests something</b>.</li><li>The image cannot be built. It should run as <code>node</code>, not as root.</li><li><code>docker run</code> with the finished image must answer: <code>curl http://localhost:3000/healthz</code>. (It needs <code>-e DATABASE_URL=postgres://db/cafe</code>; the database itself does not have to be there.)</li><li>Write <code>HANDOVER.md</code>, for the person who comes after you: <code>## What was broken</code> (at least three points with <code>-</code>), <code>## What I would do next</code> (at least two points).</li></ol>`,
    kind: 'ops',
    files: {
    'HANDOVER.md': `## What was broken

## What I would do next

`
  },
    open: [".github/workflows/ci.yml","Dockerfile","HANDOVER.md"],
    boards: ["hub","docker"],
    world: function () { return {cwd: 'cafe', hub: {}, git: CAFE.repo({ ...CAFE.api(), '.github/workflows/ci.yml': 'name: ci\non: [push, pull_request]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n      - uses: actions/checkout@v6\n      - run: npm test\n', 'Dockerfile': 'FROM node:24-slim\nWORKDIR /app\nCOPY package.json .\nRUN npm ci --omit=dev\nCOPY source ./\nUSER node\nCMD ["node", "server.js"]\n' })}; },
    goals: [
    { t: 'The pipeline is green again on main, and it runs the tests', f: function (w, h) { return ((r => r.conclusion === 'success' && /npm test/.test(JSON.stringify(r.jobs.map(j => j.steps.map(s => s.log)))))(h.run(/ci/)) && /npm ci/.test(h.file('.github/workflows/ci.yml'))); } },
    { t: 'The service is running from the new image, not as root', f: function (w, h) { return (w.docker.containers.some(c => c.state === 'running' && c.image.user === 'node')); } },
    { t: 'It answers', f: function (w, h) { return (h.http('http://localhost:3000/healthz').status === 200); } },
    { t: 'The handover helps the next person', f: function (w, h) { return ((function () { const p = h.file('HANDOVER.md').split(/^## /m), n = s => (s || '').split('\n').filter(l => /^\s*[-*] .{8,}/.test(l)).length; return n(p[1]) >= 3 && n(p[2]) >= 2; })()); } }
  ],
    solution: { run: `gh run list
gh run view --log-failed
printf 'name: ci\\non: [push, pull_request]\\npermissions:\\n  contents: read\\njobs:\\n  test:\\n    runs-on: ubuntu-latest\\n    steps:\\n      - uses: actions/checkout@v6\\n      - uses: actions/setup-node@v6\\n        with:\\n          node-version: 24\\n          cache: npm\\n      - run: npm ci\\n      - run: npm test\\n' > .github/workflows/ci.yml
sed -i 's/COPY package.json ./COPY package*.json .\\//; s/COPY source .*/COPY *.js .\\//' Dockerfile
docker build -t cafe:test .
docker run -d --name cafe -p 3000:3000 -e DATABASE_URL=postgres://db/cafe cafe:test
curl -s http://localhost:3000/healthz
printf '## What was broken\\n- The workflow used the code before it was checked out\\n- The dependencies were never installed in the pipeline\\n- The Dockerfile copied a folder that does not exist, and no lock file\\n\\n## What I would do next\\n- Build and scan the image in the pipeline too\\n- Protect main, so that nobody can push past a red test\\n' > HANDOVER.md
git add -A
git commit -m "Get the service going again"
git push
gh run list` }
  }
});
