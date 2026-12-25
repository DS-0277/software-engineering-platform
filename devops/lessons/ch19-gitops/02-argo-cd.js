window.LESSONS.push({
  id: 'argo-cd',
  title: 'Argo CD',
  summary: 'A controller with a window: it shows what stands in Git, what is running, and where the two differ.',
  sections: [
    {
      heading: 'One object per application',
      html: `
<p><b>Argo CD</b> runs in the cluster and brings its own kind of object, the <b>Application</b>. It connects a <b>place in Git</b> with a <b>place in the cluster</b>:</p>
`,
      examples: [
        { caption: '"What stands there should run here"', noRun: true, lang: 'yaml', code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: web
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/harbour/cafe
    path: k8s/web                 # plain files, Kustomize or a Helm chart
    targetRevision: main
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true                 # delete what is no longer in Git
      selfHeal: true              # undo changes by hand` }
      ]
    },
    {
      heading: 'Two traffic lights',
      html: `
<p>Argo CD answers two different questions, and beginners often mix them up:</p>
<div class="tbl"><table><tr><th>Light</th><th>Question</th><th>Values</th></tr><tr><td><b>Sync</b></td><td>Is the same thing in the cluster as in Git?</td><td><code>Synced</code>, <code>OutOfSync</code></td></tr><tr><td><b>Health</b></td><td>Does it work?</td><td><code>Healthy</code>, <code>Progressing</code>, <code>Degraded</code>, <code>Missing</code></td></tr></table></div>
<p><code>Synced</code> and <code>Degraded</code> at the same time is quite possible: exactly what stands in Git is running, only that is broken.</p>
`
    },
    {
      heading: 'The order: waves',
      html: `
<p>Sometimes one thing must come before another: first the change to the database, then the API. An annotation divides the objects into <b>waves</b>. Argo CD waits until one wave is healthy before it begins the next:</p>
<p>For jobs before or after a sync, there are also hooks: <code>argocd.argoproj.io/hook: PreSync</code>.</p>
`,
      examples: [
        { caption: 'First the Job, then the rest', noRun: true, lang: 'yaml', code: `metadata:
  annotations:
    argocd.argoproj.io/sync-wave: "-1"      # smaller number first, default is 0` }
      ]
    },
    {
      heading: 'Many applications',
      html: `
<p>Nobody writes sixty Applications by hand. There are two helpers:</p>
<ul><li><b>App of Apps</b>: One Application points to a folder that contains … Applications.</li><li><b>ApplicationSet</b>: A template and a list ("for every folder under <code>apps/</code>", "for every cluster"), and the Applications come into being by themselves.</li></ul>
`,
      tip: 'Leave <code>prune</code> switched off at first, and look at what <code>OutOfSync</code> shows. A typo in the path would otherwise delete everything that is "no longer in Git".'
    }
  ],
  exercises: [
    {
      id: 'argo-cd-1',
      title: 'An application of its own',
      instructions: `<p>The API also belongs under the care of Argo CD. In the repository, there is already a folder <code>k8s/api</code> with three files: Deployment, Service and a Job <code>migrate</code> that has to run <b>first</b>.</p>
<ol><li>Write <code>api-app.yaml</code>: Application <code>api</code> in the namespace <code>argocd</code>, path <code>k8s/api</code>, branch <code>main</code>, target namespace <code>default</code>, automatic with <code>prune</code> and <code>selfHeal</code>.</li><li>The Job must run before the Deployment. Add the wave <code>-1</code> to <code>k8s/api/migrate.yaml</code>. Commit and push.</li><li>Only then: <code>kubectl apply -f api-app.yaml</code>, and watch.</li></ol>`,
      kind: 'ops',
      files: {
      'api-app.yaml': `
`
    },
      open: ["api-app.yaml","k8s/api/migrate.yaml"],
      boards: ["argo","cluster"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'k8s/api/api.yaml': CAFE.kapi('1.5.0', { replicas: 2 }), 'k8s/api/migrate.yaml': 'apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: migrate\nspec:\n  template:\n    spec:\n      restartPolicy: Never\n      containers:\n        - name: migrate\n          image: busybox:1.37\n          command: [sh, -c, "sleep 5; echo tables are ready"]\n' }), hub: {}, cluster: { nodes: 3, addons: ['argocd'] }, manifests: [CAFE.db], settle: 15}; },
      goals: [
      { t: 'The wave stands in Git', f: function (w, h) { return (/sync-wave: ["']?-1/.test(w.hub.repo.commits[w.hub.repo.refs.main].tree['k8s/api/migrate.yaml'])); } },
      { t: 'The application is synchronised and healthy', f: function (w, h) { return (h.app('api').sync === 'Synced' && h.app('api').health === 'Healthy'); } },
      { t: 'The Job ran before the API came', f: function (w, h) { return (h.obj('Job', 'migrate')._t < h.obj('Deployment', 'api')._t); } },
      { t: 'It heals and tidies up by itself', f: function (w, h) { return (h.obj('Application', 'api', 'argocd').spec.syncPolicy.automated.selfHeal === true && h.obj('Application', 'api', 'argocd').spec.syncPolicy.automated.prune === true); } }
    ],
      solution: { files: {
      'api-app.yaml': `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: api
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/harbour/cafe
    path: k8s/api
    targetRevision: main
  destination:
    server: https://kubernetes.default.svc
    namespace: default
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
`,
      'k8s/api/migrate.yaml': `apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  annotations:
    argocd.argoproj.io/sync-wave: "-1"
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.37
          command: [sh, -c, "sleep 5; echo tables are ready"]
`
    }, run: `git add k8s/api/migrate.yaml
git commit -m "Run the migration before the API"
git push
kubectl apply -f api-app.yaml
sleep 30
argocd app get api` }
    }
  ],
  quiz: [
    { q: 'An application is <code>Synced</code> and <code>Degraded</code>. What does that mean?', options: ['Git and the cluster differ', 'Exactly what is in Git is running, but it does not work', 'Argo CD is broken', 'The repository cannot be reached'], answer: 1, explain: 'The repair therefore belongs in Git.' },
    { q: 'What does <code>prune: true</code> do?', options: ['It deletes old images', 'It deletes objects in the cluster that are no longer in Git', 'It shortens the Git history', 'It removes empty namespaces'], answer: 1, explain: 'Useful, but dangerous with a wrong path.' },
    { q: 'Somebody deletes a Service by hand, <code>selfHeal</code> is on. What happens?', options: ['Nothing until the next commit', 'An error message', 'Argo CD creates it again', 'The application is deleted'], answer: 2, explain: 'That is the fourth rule: always compare.' }
  ],
  project:
  {
    id: 'argo-cd-p',
    title: 'One template for all',
    instructions: `<p>In the repository, there are three folders under <code>apps/</code>: <code>web</code>, <code>menu</code> and <code>till</code>. Instead of three Applications, write <b>one</b> ApplicationSet <code>cafe</code> in <code>set.yaml</code>:</p>
<ol><li>A <b>git generator</b> that finds the directories <code>apps/*</code>.</li><li>A template: the name is the folder name (<code>{{.path.basename}}</code>), the path <code>{{.path.path}}</code>, target namespace <code>default</code>, automatic with <code>prune</code>.</li><li>Apply it: three applications come into being.</li><li>Add a fourth folder in Git, <code>apps/clock</code>, by copying <code>apps/till</code> and replacing the name. Push. It should run without any further command.</li></ol>`,
    kind: 'ops',
    files: {
    'set.yaml': `apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: cafe
  namespace: argocd
spec:
  goTemplate: true
  generators:
`
  },
    open: ["set.yaml"],
    boards: ["argo","cluster"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'apps/web/app.yaml': CAFE.k('web', 'ghcr.io/harbour/web:2.0.0'), 'apps/menu/app.yaml': CAFE.k('menu', 'ghcr.io/harbour/web:2.0.0', { port: 8080 }), 'apps/till/app.yaml': 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: till\nspec:\n  selector:\n    matchLabels:\n      app: till\n  template:\n    metadata:\n      labels:\n        app: till\n    spec:\n      containers:\n        - name: till\n          image: ghcr.io/harbour/web:2.0.0\n' }), hub: {}, cluster: { nodes: 3, addons: ['argocd'] }, settle: 5}; },
    goals: [
    { t: 'Three applications from one template', f: function (w, h) { return (['web', 'menu', 'till'].every(n => h.app(n).sync === 'Synced') && !!h.obj('ApplicationSet', 'cafe', 'argocd')); } },
    { t: 'The fourth came through Git alone', f: function (w, h) { return (h.app('clock').health === 'Healthy' && !!w.hub.repo.commits[w.hub.repo.refs.main].tree['apps/clock/app.yaml'] && h.ready('clock')); } }
  ],
    solution: { files: {
    'set.yaml': `apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: cafe
  namespace: argocd
spec:
  goTemplate: true
  generators:
    - git:
        repoURL: https://github.com/harbour/cafe
        revision: main
        directories:
          - path: apps/*
  template:
    metadata:
      name: '{{.path.basename}}'
    spec:
      project: default
      source:
        repoURL: https://github.com/harbour/cafe
        targetRevision: main
        path: '{{.path.path}}'
      destination:
        server: https://kubernetes.default.svc
        namespace: default
      syncPolicy:
        automated:
          prune: true
`
  }, run: `kubectl apply -f set.yaml
sleep 15
argocd app list
mkdir -p apps/clock
sed 's/till/clock/g' apps/till/app.yaml > apps/clock/app.yaml
git add apps/clock
git commit -m "Add the clock"
git push
sleep 20
argocd app list` }
  }
});
