window.LESSONS.push({
  id: 'capstone-gitops',
  title: 'GitOps with automatic canaries',
  summary: 'A merge is enough. The rest is decided by numbers, even if you are asleep.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p>Releases at the café are still nerve-racking. You build a system in which a release is a small pull request, and a bad version is withdrawn before most of the guests notice it.</p>
<p><b>It is finished when:</b></p>
<ol><li>Argo CD synchronises the folder <code>deploy/</code> with the cluster, by itself, and repairs changes made by hand;</li><li>the API is a <b>Rollout</b> with a canary in steps;</li><li>an analysis stops a version with too many errors;</li><li>a bad version has been stopped <b>by itself</b>, and a good one has reached everybody;</li><li>you have not changed the cluster by <code>kubectl apply</code> for a release, only Git.</li></ol>
`
    },
    {
      heading: 'The parts and how they fit together',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Task</th></tr><tr><td><b>Git</b></td><td>the truth: which version is wanted?</td></tr><tr><td><b>Argo CD</b></td><td>makes the cluster equal to Git</td></tr><tr><td><b>Argo Rollouts</b></td><td>shifts guests over step by step</td></tr><tr><td><b>Prometheus</b></td><td>supplies the numbers</td></tr><tr><td><b>AnalysisTemplate</b></td><td>decides: go on, or back?</td></tr></table></div>
<p>One thing surprises many people: if the analysis stops the version, <b>Git still says</b> "1.6.0". The Rollout then shows <code>Degraded</code>. The clean end is therefore a <code>git revert</code>, so that Git tells the truth again.</p>
<div class="home-box"><b>On your own cluster</b><p>Both projects can be installed in a kind cluster with one command each: $ kubectl create namespace argo-rollouts $ kubectl apply -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/latest/download/install.yaml</p></div>
`,
      tip: 'Try out the failure first. A system that has never stopped a bad version is a guess, not a safety net.'
    }
  ],
  exercises: [
    {
      id: 'capstone-gitops-1',
      title: 'Milestone 1: from Deployment to Rollout, by Git',
      instructions: `<p>In the repository, there is <code>deploy/api.yaml</code> with a normal Deployment. Argo CD is installed.</p>
<ol><li>Turn it into a Rollout: <code>apiVersion: argoproj.io/v1alpha1</code>, five copies, <code>strategy.canary</code> with the steps 20 %, a pause of 30 s, 60 %, a pause of 20 s.</li><li>Write <code>app.yaml</code>: the Application <code>cafe</code> (path <code>deploy</code>, branch <code>main</code>, namespace <code>default</code>, automatic with <code>prune</code> and <code>selfHeal</code>).</li><li>Push the change, then apply <b>only</b> <code>app.yaml</code> by hand.</li></ol>`,
      kind: 'ops',
      files: {
      'app.yaml': `
`
    },
      open: ["deploy/api.yaml","app.yaml"],
      boards: ["argo","rollout","cluster"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'deploy/api.yaml': CAFE.kapi('1.5.0', { replicas: 5, type: 'LoadBalancer', box: { readinessProbe: { httpGet: { path: '/readyz', port: 3000 }, periodSeconds: 2 } } }) }), hub: {}, cluster: { nodes: 4, addons: ['argocd', 'rollouts'] }, manifests: [CAFE.db], settle: 15, ...CAFE.guests(60)}; },
      goals: [
      { t: 'In Git, there is a Rollout with a canary', f: function (w, h) { return ((t => /kind: Rollout/.test(t) && /setWeight/.test(t))(w.hub.repo.commits[w.hub.repo.refs.main].tree['deploy/api.yaml'])); } },
      { t: 'Argo CD keeps cluster and Git equal', f: function (w, h) { return (h.app('cafe').sync === 'Synced' && h.app('cafe').health === 'Healthy' && h.obj('Application', 'cafe', 'argocd').spec.syncPolicy.automated.selfHeal === true); } },
      { t: 'The API is running, brought by Argo CD and not by hand', f: function (w, h) { return (h.obj('Rollout', 'api').status.phase === 'Healthy' && !w.log.some(l => /kubectl apply .*deploy/.test(l.line))); } }
    ],
      solution: { files: {
      'app.yaml': `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: cafe
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/harbour/cafe
    path: deploy
    targetRevision: main
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
`,
      'deploy/api.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: LoadBalancer
  selector: { app: api }
  ports:
    - { port: 80, targetPort: 3000 }
---
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
spec:
  replicas: 5
  selector:
    matchLabels: { app: api }
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: { duration: 30s }
        - setWeight: 60
        - pause: { duration: 20s }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 2
`
    }, run: `git add deploy
git commit -m "The API becomes a Rollout"
git push
kubectl apply -f app.yaml
sleep 40
argocd app get cafe` }
    }
  ],
  quiz: [
    { q: 'The analysis has stopped version 1.6.0. What does Git say now?', options: ['1.5.0, Argo CD has changed it', 'Still 1.6.0, until somebody reverts it', 'Nothing any more', 'Both'], answer: 1, explain: 'That is why a stopped release still needs a <code>git revert</code>.' },
    { q: 'Who shifts the guests over in steps?', options: ['Argo CD', 'Prometheus', 'Argo Rollouts', 'Git'], answer: 2, explain: 'Argo CD only makes sure that the desired Rollout is in the cluster.' },
    { q: 'Why is the bad version tried out on purpose once?', options: ['To annoy the guests', 'Only so do you know that the brake works', 'Because Argo CD requires it', 'For the documentation'], answer: 1, explain: 'In a test environment, of course, or with a very small share.' }
  ],
  project:
  {
    id: 'capstone-gitops-p',
    title: 'The net holds',
    instructions: `<p>The state after milestone 1 is running. Now add the judge, and put it to the test:</p>
<ol><li><code>deploy/analysis.yaml</code>: AnalysisTemplate <code>few-errors</code> with the argument <code>version</code>: at least 3 measurements at intervals of 10 s, error rate of <b>this</b> version under 5 %, <code>failureLimit: 1</code>. (Address: <code>http://prometheus.monitoring:9090</code>)</li><li>In the Rollout: after the first pause, a step <code>analysis</code> with it. The value of <code>version</code> must be the version that is being released.</li><li>Release <code>1.6.0</code>, <b>through Git only</b>. Watch how it is stopped.</li><li>Clean up with <code>git revert</code>.</li><li>Release <code>2.0.0</code>. It must reach everybody.</li></ol>`,
    kind: 'ops',
    files: {
    'deploy/analysis.yaml': `
`
  },
    open: ["deploy/analysis.yaml","deploy/api.yaml"],
    boards: ["rollout","argo","cluster"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'deploy/api.yaml': 'apiVersion: v1\nkind: Service\nmetadata:\n  name: api\nspec:\n  type: LoadBalancer\n  selector: { app: api }\n  ports:\n    - { port: 80, targetPort: 3000 }\n---\napiVersion: argoproj.io/v1alpha1\nkind: Rollout\nmetadata:\n  name: api\nspec:\n  replicas: 5\n  selector:\n    matchLabels: { app: api }\n  strategy:\n    canary:\n      steps:\n        - setWeight: 20\n        - pause: { duration: 30s }\n        - setWeight: 60\n        - pause: { duration: 20s }\n  template:\n    metadata:\n      labels: { app: api }\n    spec:\n      containers:\n        - name: api\n          image: ghcr.io/harbour/api:1.5.0\n          env:\n            - name: DATABASE_URL\n              value: postgres://postgres:sesame@db/postgres\n          readinessProbe:\n            httpGet: { path: /readyz, port: 3000 }\n            periodSeconds: 2\n' }), hub: {}, cluster: { nodes: 4, addons: ['argocd', 'rollouts'] }, manifests: [CAFE.db, { apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'cafe', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'deploy', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }], settle: 60, ...CAFE.guests(60)}; },
    goals: [
    { t: 'The judge is in Git, and the Rollout asks it', f: function (w, h) { return ((T => /kind: AnalysisTemplate/.test(T['deploy/analysis.yaml']) && /analysis:/.test(T['deploy/api.yaml']))(w.hub.repo.commits[w.hub.repo.refs.main].tree)); } },
    { t: '1.6.0 was stopped by the numbers', f: function (w, h) { return ((h.obj('Rollout', 'api').status.log || []).some(l => /aborted: Metric/.test(l.s))); } },
    { t: 'Git was tidied up with a revert', f: function (w, h) { return (Object.values(w.hub.repo.commits).some(c => /^Revert/.test(c.msg))); } },
    { t: '2.0.0 has reached everybody', f: function (w, h) { return (h.obj('Rollout', 'api').status.phase === 'Healthy' && /:2\.0\.0$/.test(h.obj('Rollout', 'api').spec.template.spec.containers[0].image) && w.k8s.all('Pod').filter(p => p.metadata.labels.app === 'api').every(p => /:2\.0\.0$/.test(p.spec.containers[0].image))); } },
    { t: 'All of it through Git, never by hand', f: function (w, h) { return (w.hub.repo.refs.main && h.ran(/git push/) && !w.log.some(l => /kubectl (apply|set|edit|patch)/.test(l.line))); } }
  ],
    solution: { files: {
    'deploy/analysis.yaml': `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: few-errors
spec:
  args:
    - name: version
  metrics:
    - name: error-rate
      interval: 10s
      count: 3
      failureLimit: 1
      successCondition: result[0] < 0.05
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{version="{{args.version}}",code=~"5.."}[1m]) or vector(0))
            /
            sum(rate(http_requests_total{version="{{args.version}}"}[1m]))
`
  }, run: `sed -i 's/        - setWeight: 60/        - analysis:\\n            templates: [{ templateName: few-errors }]\\n            args: [{ name: version, value: "1.5.0" }]\\n        - setWeight: 60/' deploy/api.yaml
git add deploy
git commit -m "Numbers decide about a release"
git push
sleep 30
sed -i 's/1\\.5\\.0/1.6.0/' deploy/api.yaml
git commit -am "Release 1.6.0"
git push
sleep 120
kubectl argo rollouts get rollout api
git revert --no-edit HEAD
git push
sleep 40
sed -i 's/1\\.5\\.0/2.0.0/' deploy/api.yaml
git commit -am "Release 2.0.0"
git push
sleep 240
kubectl argo rollouts get rollout api` }
  }
});
