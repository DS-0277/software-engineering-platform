window.LESSONS.push({
  id: 'k8s-rollouts',
  title: 'Rolling updates and rollbacks',
  summary: 'Two numbers decide how fast and how careful, and one command leads back.',
  sections: [
    {
      heading: 'Pod by pod',
      html: `
<p>When the template changes, the Deployment does not replace everything at once. It lets the new ReplicaSet grow and the old one shrink, step by step. Two numbers set the pace:</p>
<ul><li><b><code>maxSurge</code></b>: how many pods may exist <b>above</b> the wanted number for a while</li><li><b><code>maxUnavailable</code></b>: how many may be <b>missing</b> meanwhile</li></ul>
<p>The default is 25 % each. For services with few copies, this is a good setting:</p>
`,
      examples: [
        { caption: 'First a new one, only then an old one goes', noRun: true, lang: 'yaml', code: `spec:
  replicas: 3
  minReadySeconds: 10          # a new pod must hold out this long
  progressDeadlineSeconds: 300 # after that, the rollout counts as failed
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0` }
      ]
    },
    {
      heading: 'The other strategy',
      html: `
<p><code>type: Recreate</code> first ends all old pods and then starts new ones. That means a break. It is right when old and new must never run at the same time, for example because both want to write on the same disk.</p>
`
    },
    {
      heading: 'During the update, both versions live',
      html: `
<p>For a while, some guests get the old version and some the new one. Both must be able to deal with the same database and with each other's data. That is the reason for the changes in small steps from lesson 7.5.</p>
`
    },
    {
      heading: 'Watch, stop, go back',
      html: `
<p>A rollout that gets stuck does <b>not</b> go back by itself. It stops: the new pods do not become ready, so no more old ones are removed, and the guests are still served. That is exactly what you want. But somebody has to notice it, and therefore the pipeline ends with <code>kubectl rollout status --timeout=5m</code>.</p>
`,
      examples: [
        { caption: 'Five commands for every rollout', noRun: true, lang: 'bash', code: `kubectl rollout status deployment/api       # waits until it is finished, or fails
kubectl rollout history deployment/api      # the versions so far
kubectl rollout undo deployment/api         # back to the one before
kubectl rollout undo deployment/api --to-revision=3
kubectl rollout restart deployment/api      # the same version, new pods` }
      ],
      tip: 'After an <code>undo</code>, the cluster and the file in Git no longer agree. Change the file as well, or the next deployment brings the error back. With GitOps (chapter 19), you turn back the commit instead.'
    }
  ],
  exercises: [
    {
      id: 'k8s-rollouts-1',
      title: 'A release that gets stuck',
      instructions: `<p>Version <code>1.8.0</code> of the API has a serious bug: it crashes at the start. Bring it out anyway, and see that the guests notice nothing:</p>
<ol><li><code>kubectl set image deployment/api api=ghcr.io/harbour/api:1.8.0</code></li><li>Follow it with <code>kubectl rollout status deployment/api --timeout=30s</code>. It gives up.</li><li>Look at the pods and at the log of the new one. Then go back with <code>rollout undo</code>.</li><li>Bring out <code>1.5.0</code>, which is all right.</li></ol>`,
      kind: 'ops',
      boards: ["cluster","site"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.4.0', { replicas: 3, type: 'LoadBalancer', spec: { strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } } }, box: { readinessProbe: { httpGet: { path: '/readyz', port: 3000 }, periodSeconds: 5 }, lifecycle: { preStop: { sleep: { seconds: 5 } } } } })], settle: 20, ...CAFE.guests()}; },
      goals: [
      { t: 'You brought out 1.8.0 and saw the rollout fail', f: function (w, h) { return (h.ran(/rollout status/) || h.tried(/rollout status .*timeout/)); } },
      { t: 'You read the reason in the log', f: function (w, h) { return (h.saw(/reading 'price'/)); } },
      { t: 'You went back', f: function (w, h) { return (h.ran(/kubectl rollout undo deploy\w*[\/ ]api/)); } },
      { t: 'Version 1.5.0 is running with three copies', f: function (w, h) { return (/1\.5\.0$/.test(h.box('api').image) && h.ready('api')); } },
      { t: 'No guest was lost', f: function (w, h) { return (w.visits.list.slice(-100).filter(function (r) { return r.bad; }).length === 0); }, keep: true }
    ],
      solution: { run: `kubectl set image deployment/api api=ghcr.io/harbour/api:1.8.0
kubectl rollout status deployment/api --timeout=30s
kubectl get pods
kubectl logs -l app=api --tail=3
kubectl rollout undo deployment/api
kubectl rollout status deployment/api --timeout=60s
kubectl set image deployment/api api=ghcr.io/harbour/api:1.5.0
kubectl rollout status deployment/api --timeout=120s
kubectl rollout history deployment/api` }
    }
  ],
  quiz: [
    { q: '<code>maxSurge: 1, maxUnavailable: 0</code> with three copies: what happens first?', options: ['An old pod is removed', 'A fourth, new pod is started', 'All three are replaced at once', 'Nothing, that combination is forbidden'], answer: 1, explain: 'Only when the new one is ready does an old one go. There are never fewer than three.' },
    { q: 'The new version crashes at the start. What does the Deployment do by itself?', options: ['It goes back to the old version', 'It stops, and keeps the old pods running', 'It deletes all pods', 'It tries an older image'], answer: 1, explain: 'It does not go back by itself. A person, a pipeline or a tool such as Argo Rollouts has to do that.' },
    { q: 'When is <code>Recreate</code> right?', options: ['When it has to be especially fast', 'For every website', 'When the old and the new version must never run at the same time', 'When there are many copies'], answer: 2, explain: 'The price is a short break.' }
  ],
  project:
  {
    id: 'k8s-rollouts-p',
    title: 'A careful rollout',
    instructions: `<p>Prepare <code>api.yaml</code> so that a new version always comes out calmly:</p>
<ol><li>4 copies, <code>maxSurge: 1</code>, <code>maxUnavailable: 0</code>, <code>minReadySeconds: 5</code>, <code>progressDeadlineSeconds: 60</code>.</li><li>Apply it. Then change the version to <b>2.0.0</b> in the file, and apply again.</li><li>Wait with <code>kubectl rollout status</code> until it is finished.</li><li>Something is wrong with the prices: go back to <b>1.5.0</b>, but <b>through the file</b>, so that file and cluster agree.</li></ol>`,
    kind: 'ops',
    files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`,
    'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: LoadBalancer
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
`
  },
    open: ["api.yaml"],
    boards: ["cluster","site"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'service.yaml', 'api.yaml'], settle: 20, ...CAFE.guests()}; },
    goals: [
    { t: 'The strategy is careful', f: function (w, h) { return ((function (d) { var u = (d.strategy || {}).rollingUpdate || {}; return u.maxSurge === 1 && u.maxUnavailable === 0 && d.minReadySeconds === 5 && d.progressDeadlineSeconds === 60 && d.replicas === 4; })(h.obj('Deployment', 'api').spec)); } },
    { t: 'Version 2.0.0 was out, with rollout status', f: function (w, h) { return (h.ran(/rollout status/) && w.k8s.all('ReplicaSet').some(function (r) { return /api:2\.0\.0/.test(r.spec.template.spec.containers[0].image); })); } },
    { t: '1.5.0 is running again, and it says so in the file', f: function (w, h) { return (w.k8s.all('ReplicaSet').some(function (r) { return /api:2\.0\.0/.test(r.spec.template.spec.containers[0].image); }) && /1\.5\.0$/.test(h.box('api').image) && h.ready('api') && /1\.5\.0$/.test(h.yml('api.yaml')[0].spec.template.spec.containers[0].image) && h.sh('kubectl diff -f api.yaml').code === 0); } }
  ],
    solution: { files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  minReadySeconds: 5
  progressDeadlineSeconds: 60
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`
  }, run: `kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=3m
sed -i 's/api:1.5.0/api:2.0.0/' api.yaml
kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=3m
sed -i 's/api:2.0.0/api:1.5.0/' api.yaml
kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=3m` }
  }
});
