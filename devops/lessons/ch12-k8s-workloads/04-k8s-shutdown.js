window.LESSONS.push({
  id: 'k8s-shutdown',
  title: 'Graceful shutdown',
  summary: 'Why requests get lost during a deployment although everything looks right, and the three lines that prevent it.',
  sections: [
    {
      heading: 'The last two seconds',
      html: `
<p>When a pod has to go, two things happen <b>at the same time</b>:</p>
<ul><li>The kubelet sends <code>SIGTERM</code> to the program. It finishes and ends (lesson 9.6).</li><li>The pod is taken off the lists of the Services, on <b>every</b> node. That takes a moment, often a second or two.</li></ul>
<p>In between lies the trap: the program has already gone, but some nodes still send guests to it. They get "connection refused".</p>
`
    },
    {
      heading: 'The solution: wait a little before leaving',
      html: `
<p>The order is now:</p>
<ol><li>The pod is to go. It is taken off the lists.</li><li><code>preStop</code> waits five seconds. The program still answers normally.</li><li>Now nobody comes any more. <code>SIGTERM</code> arrives, the program finishes open requests and ends.</li><li>If it is still running after <code>terminationGracePeriodSeconds</code> in total, <code>SIGKILL</code> follows.</li></ol>
<p>So the time must be enough for <b>both</b>: the waiting and the longest request.</p>
`,
      examples: [
        { caption: 'Three lines that save many requests', noRun: true, lang: 'yaml', code: `spec:
  terminationGracePeriodSeconds: 45    # total time to say goodbye
  containers:
    - name: api
      lifecycle:
        preStop:
          sleep: { seconds: 5 }        # keep working while the lists are updated` }
      ],
      tip: 'Some programs, such as nginx in some images, handle SIGTERM by cutting off open connections. Read in the manual which signal means "finish politely". For nginx it is SIGQUIT, and good images set it already.'
    },
    {
      heading: 'Long work',
      html: `
<p>A worker that calculates for ten minutes does not fit into 30 seconds. Either the grace period is raised, or, better, the work is divided into small steps that can be repeated. A queue then simply gives the unfinished step to another worker.</p>
`
    }
  ],
  exercises: [
    {
      id: 'k8s-shutdown-1',
      title: 'A pod says goodbye',
      instructions: `<p>Put the steps in order, with a preStop wait set.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The pod is marked as terminating', 'preStop waits while the Services remove the pod from their lists', 'SIGTERM reaches the program', 'The program answers its open requests', 'The process ends with code 0'],
      explain: 'Only if the grace period runs out before that would SIGKILL come.'
    },
    {
      id: 'k8s-shutdown-2',
      title: 'Cut off in the middle of an order',
      instructions: `<p>The worker needs up to 20 seconds to finish an order. In the cluster it is cut off: after an update, <code>kubectl get events</code> or the exit code 137 show it. In <code>worker.yaml</code>, the grace period is far too short.</p>
<ol><li>Repair it: allow <b>30</b> seconds in total, and add a <code>preStop</code> of 5 seconds.</li><li>Apply it, and then test a restart: <code>kubectl rollout restart deployment/api</code>. The old pods must be allowed to finish.</li></ol>`,
      kind: 'ops',
      files: {
      'worker.yaml': `apiVersion: apps/v1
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
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
            - name: DRAIN_SECONDS       # how long the open work takes
              value: "20"
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
`
    },
      open: ["worker.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'worker.yaml'], settle: 20}; },
      goals: [
      { t: 'The time is enough for both', f: function (w, h) { return ((function (s) { var p = s.containers[0].lifecycle.preStop; return s.terminationGracePeriodSeconds >= 30 && (p.sleep ? p.sleep.seconds >= 3 : !!p.exec); })(h.obj('Deployment', 'api').spec.template.spec)); } },
      { t: 'It is running, after a restart', f: function (w, h) { return (h.ran(/rollout restart/) && h.ready('api') && !!h.box('api').lifecycle); } }
    ],
      hint: '<code>terminationGracePeriodSeconds</code> belongs to the pod, <code>lifecycle</code> to the container.',
      solution: { files: {
      'worker.yaml': `apiVersion: apps/v1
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
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
            - name: DRAIN_SECONDS       # how long the open work takes
              value: "20"
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`
    }, run: `kubectl apply -f worker.yaml
kubectl rollout status deployment/api --timeout=3m
kubectl rollout restart deployment/api
kubectl rollout status deployment/api --timeout=3m
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'Why do requests get lost although the program handles SIGTERM correctly?', options: ['Because Kubernetes sends SIGKILL at once', 'Because it has already ended, while some nodes still send it requests for a moment', 'Because the image is too large', 'Because there is no database'], answer: 1, explain: 'Ending and being taken off the lists happen at the same time. The <code>preStop</code> wait closes the gap.' },
    { q: '<code>terminationGracePeriodSeconds: 30</code>, <code>preStop</code> waits 10 seconds. How long does the program have after SIGTERM?', options: ['30 seconds', '40 seconds', '20 seconds', 'As long as it wants'], answer: 2, explain: 'The time of <code>preStop</code> counts as well.' },
    { q: 'A program is still working when the grace period ends. What happens?', options: ['The time is extended', 'SIGKILL, it is cut off immediately', 'The pod is moved', 'The update is cancelled'], answer: 1, explain: 'The exit code is then 137.' }
  ],
  project:
  {
    id: 'k8s-shutdown-p',
    title: 'Not a single guest',
    instructions: `<p>The API gets a new version four times a day. At the moment, each one costs about ten lost guests. Prepare <code>api.yaml</code> so that a version change goes unnoticed, and prove it:</p>
<ol><li>Everything that is needed: a readiness probe, <code>preStop</code>, a sufficient grace period, <code>maxUnavailable: 0</code>.</li><li>Apply it. From now on, count.</li><li>Bring out <code>2.0.0</code> and wait until it is finished. On the board "The café", not a single guest may be lost during this change.</li></ol>`,
    kind: 'ops',
    files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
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
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'service.yaml', 'api.yaml'], settle: 20, ...CAFE.guests()}; },
    goals: [
    { t: 'Probe, preStop and strategy are set', f: function (w, h) { return (!!h.box('api').readinessProbe && !!h.box('api').lifecycle.preStop && Number(String(h.obj('Deployment', 'api').spec.strategy.rollingUpdate.maxUnavailable).replace('%', '')) === 0); } },
    { t: 'Version 2.0.0 is running', f: function (w, h) { return (/2\.0\.0$/.test(h.box('api').image) && h.ready('api')); } },
    { t: 'During the change, nobody was lost', f: function (w, h) { return ((function (L) { var i = L.findIndex(function (r) { return r.ver['2.0.0']; }); return i > 4 && L.length - i > 8 && L.slice(i - 5).every(function (r) { return !r.bad; }) && L.some(function (r) { return r.ver['1.5.0'] && r.ver['2.0.0']; }); })(w.visits.list)); } }
  ],
    hint: 'First apply the settings with the old version. The old pods are still without <code>preStop</code>, so this one change may still cost some guests. After that, <code>kubectl set image</code> or change the file.',
    solution: { files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  strategy:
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
      terminationGracePeriodSeconds: 45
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
            periodSeconds: 5
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`
  }, run: `kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=3m
sleep 10
kubectl set image deployment/api api=ghcr.io/harbour/api:2.0.0
kubectl rollout status deployment/api --timeout=3m
sleep 15` }
  }
});
