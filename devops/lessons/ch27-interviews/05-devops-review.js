window.LESSONS.push({
  id: 'devops-review',
  title: 'Review and final exam',
  summary: 'The whole course on one page, a look for gaps, one last release, and 100 questions.',
  sections: [
    {
      heading: 'The whole course in ten sentences',
      html: `
<ol><li>DevOps means: small changes, quickly with the guests, and quickly undone (Chapters 1, 5).</li><li>Everything rests on Linux, networks and a bit of Bash (2 to 4).</li><li><b>CI</b> tests every change, <b>CD</b> brings it to the guests (6, 7).</li><li>An image packs a program with everything it needs, and is built once (8 to 10).</li><li>Kubernetes compares wish and reality, again and again (11, 12).</li><li>Around it: gates, settings, disks, resources, rights (13 to 16).</li><li>When something is broken: from the outside to the inside, one guess at a time (17).</li><li>Helm packs, GitOps synchronises, a canary asks the numbers (18, 19).</li><li>Servers and clouds are code too, with a plan before each change (20, 21).</li><li>Measure what guests feel, learn from every outage, and trust no crate without a seal (22 to 25).</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>There are <b>100 questions</b> from Chapters 1 to 25. After it, you see for <b>each chapter</b> how many you had right, with a link to those worth another look.</p>
<ul><li>Take your time: about an hour.</li><li>Read the explanation after each question, also when you were right.</li><li>80 out of 100 is a very good result. Under 60: look at the red chapters, and try again in a week.</li></ul>
<p>You will find the exam in the list on the left, at the very bottom.</p>
`,
      tip: 'Do not take the exam directly after learning. After a night\'s sleep, it shows what has really stayed.'
    }
  ],
  exercises: [
    {
      id: 'devops-review-1',
      title: 'What stays with you?',
      instructions: `<p>Four short answers. In half a year, you will be glad that you wrote them down.</p>`,
      kind: 'decision',
      prompts: [{ label: 'What was the most surprising thing? |', placeholder: '', rows: 4 }, { label: 'What will you use first?', placeholder: 'This week', rows: 4 }, { label: 'What do you still not understand?', placeholder: 'And which lesson might help', rows: 4 }, { label: 'Your next project', placeholder: 'A program, a pipeline, an environment, a date', rows: 4 }],
      checklist: ['The project fits into four evenings', 'It will be public, with a README'],
      model: `<p><b>Surprising:</b> That Kubernetes gives no commands, but only compares again and again. Since then, I understand the error messages.</p>
<p><b>First:</b> A canary for our website. At the moment, every release goes to everybody at once.</p>
<p><b>Not understood:</b> Why two network policies add up instead of excluding each other. Lesson 13.6, once more.</p>
<p><b>Project:</b> My recipe collection as a container, with a pipeline, in a kind cluster, with an alarm if it is not reachable. Until 31 January.</p>`,
      hint: 'Go back to the lesson and use its words.'
    }
  ],
  quiz: [
    { q: 'What connects Docker, Kubernetes, OpenTofu and GitOps?', options: ['They are all made by the same company', 'You describe the wish, and a program compares it with reality', 'They only work in the cloud', 'They need a graphical interface'], answer: 1, explain: 'If you have understood this once, you learn the next tool in a week.' },
    { q: 'What do you do with a chapter that is red after the exam?', options: ['Ignore it', 'Repeat its practice, and try again a few days later', 'Read the summary ten times', 'Start the course from the beginning'], answer: 1, explain: 'Doing it yourself brings more than reading.' },
    { q: 'Which skill remains when all tools have been replaced?', options: ['Commands learned by heart', 'Searching methodically, releasing in small steps, measuring, and learning from mistakes', 'YAML', 'The names of the certificates'], answer: 1, explain: 'Tools change every few years. The way of thinking has lasted for decades.' }
  ],
  project:
  {
    id: 'devops-review-p',
    title: 'The last release',
    instructions: `<p>Once more the whole way, with everything you know. The website of the café gets version <code>2.0.0</code>.</p>
<ol><li>In <code>deploy/web.yaml</code>: version <code>2.0.0</code>, 3 copies, a readiness probe on <code>/</code> (port 8080), a memory limit.</li><li><code>deploy/budget.yaml</code>: a PodDisruptionBudget, at least 2 copies stay.</li><li>Bring both in through a <b>pull request</b> with a green check, and merge it. Argo CD does the rest.</li><li>The guests must not notice anything: not a single error.</li><li>Then somebody changes the cluster by hand: <code>kubectl scale deployment web --replicas=1</code>. Watch what happens. Finally, write into <code>lessons.txt</code> what you have learned from this course, in at least one sentence. Congratulations!</li></ol>`,
    kind: 'ops',
    files: {
    'deploy/budget.yaml': `
`,
    'lessons.txt': `
`
  },
    open: ["deploy/web.yaml","deploy/budget.yaml","lessons.txt"],
    boards: ["site","argo","hub","cluster"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ '.github/workflows/ci.yml': 'name: ci\non:\n  pull_request:\n  push:\n    branches: [main]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n          cache: npm\n      - run: npm ci\n      - run: npm test\n', 'deploy/web.yaml': CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2, type: 'LoadBalancer', box: { lifecycle: { preStop: { sleep: { seconds: 5 } } } } }) }), hub: {}, cluster: { nodes: 4, addons: ['argocd'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2, type: 'LoadBalancer', box: { lifecycle: { preStop: { sleep: { seconds: 5 } } } } }), { apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'cafe', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'deploy', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }], settle: 50, dns: { 'cafe.example': '203.0.113.10' }, visitors: { url: 'http://cafe.example/', rps: 20 }}; },
    goals: [
    { t: 'The change came in through a pull request with a green check', f: function (w, h) { return (w.hub.prs.some(p => p.state === 'merged') && w.hub.runs.some(r => r.event === 'pull_request' && r.conclusion === 'success')); } },
    { t: 'Version 2.0.0 is running three times, with probe and limit', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 3 && /:2\.0\.0$/.test(h.box('web').image) && !!h.box('web').readinessProbe && !!h.box('web').resources.limits.memory && h.ready('web')); } },
    { t: 'The budget keeps two copies', f: function (w, h) { return (h.obj('PodDisruptionBudget', 'web').spec.minAvailable === 2); } },
    { t: 'No guest has noticed anything', f: function (w, h) { return (/:2\.0\.0$/.test(h.box('web').image) && w.visits.list.filter(r => r.bad).length === 0 && w.visits.list.length > 20); } },
    { t: 'The change by hand was undone', f: function (w, h) { return (h.ran(/kubectl scale deploy\S* web --replicas=1/) && h.app('cafe').healed >= 1 && h.obj('Deployment', 'web').spec.replicas === 3); } },
    { t: 'You have learned something', f: function (w, h) { return (h.file('lessons.txt').trim().length > 20); } }
  ],
    solution: { files: {
    'deploy/budget.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: web }
`,
    'deploy/web.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: LoadBalancer
  selector: { app: web }
  ports:
    - { port: 80, targetPort: 8080 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet: { path: /, port: 8080 }
            periodSeconds: 3
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          lifecycle:
            preStop: { sleep: { seconds: 5 } }
`,
    'lessons.txt': `Small steps, one look after each, and always a way back.
`
  }, run: `git switch -c web-2
git add deploy
git commit -m "Website 2.0.0, three copies"
git push -u origin web-2
gh pr create --title "Website 2.0.0" --body "Three copies, a probe and a budget"
gh pr checks
gh pr merge 1 --squash
sleep 60
argocd app get cafe
kubectl scale deployment web --replicas=1
sleep 20
kubectl get deployments
curl -s http://cafe.example/` }
  }
});
