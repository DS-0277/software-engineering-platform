window.LESSONS.push({
  id: 'k8s-probes',
  title: 'Health probes',
  summary: 'Is it still starting, may it have guests, must it be restarted? Three questions, and how wrong answers cause outages.',
  sections: [
    {
      heading: 'Three different questions',
      html: `
<p>Kubernetes sees whether a process is running. Whether it <b>works</b>, it has to ask. There are three questions:</p>
<div class="tbl"><table><tr><th>Probe</th><th>Question</th><th>If the answer is no</th></tr><tr><td><b>startupProbe</b></td><td>Have you finished starting?</td><td>Keep waiting. The other two are silent until then</td></tr><tr><td><b>readinessProbe</b></td><td>Can you serve guests right now?</td><td>It gets no new requests, but keeps running</td></tr><tr><td><b>livenessProbe</b></td><td>Are you stuck beyond help?</td><td>The container is killed and restarted</td></tr></table></div>
<p>Besides <code>httpGet</code> there are <code>tcpSocket</code> (is the port open?), <code>grpc</code> and <code>exec</code> (a command in the container).</p>
`,
      examples: [
        { caption: 'All three for the API', noRun: true, lang: 'yaml', code: `startupProbe:                    # up to 30 x 2 = 60 seconds for the start
  httpGet: { path: /healthz, port: 3000 }
  periodSeconds: 2
  failureThreshold: 30
readinessProbe:                  # with the database: can I really serve?
  httpGet: { path: /readyz, port: 3000 }
  periodSeconds: 5
  failureThreshold: 2
livenessProbe:                   # only myself: am I still alive?
  httpGet: { path: /healthz, port: 3000 }
  periodSeconds: 10
  failureThreshold: 3
  timeoutSeconds: 2` }
      ]
    },
    {
      heading: 'The probe that caused the outage',
      html: `
<p>This happens every day somewhere in the world: the liveness probe asks the database as well. The database is slow for thirty seconds. All API pods answer "not healthy", and <b>all of them are restarted at the same time</b>. When the database is back, twenty programs start at once, warm up their caches and flatten it again.</p>
<p>So the rule is:</p>
<ul><li><b>readiness</b> may ask about things the pod needs for its work</li><li><b>liveness</b> asks only about the process itself, never about something else</li><li>if you are not sure whether you need a liveness probe, leave it out. A program that crashes when something is really wrong is restarted anyway</li></ul>
`
    },
    {
      heading: 'Without a readiness probe',
      html: `
<p>Then a pod counts as ready the moment its process has started. A program that needs 40 seconds to warm up gets guests from the first second, and they get errors. During a rolling update it gets worse: the Deployment thinks "ready" and removes the next old pod.</p>
`,
      tip: '<code>kubectl describe pod</code> shows under Events every failed probe with the answer it received. <code>kubectl get pods</code> shows <code>0/1</code> in the column READY.'
    }
  ],
  exercises: [
    {
      id: 'k8s-probes-1',
      title: 'Which probe fits?',
      instructions: `<p>Assign each situation to the probe that takes care of it.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['startup', 'readiness', 'liveness', 'none'],
      items: [
      { text: 'The program loads a large file for up to two minutes at the start', bucket: 'startup', why: 'It protects the start, so the others can stay strict.' },
      { text: 'The database cannot be reached', bucket: 'readiness', why: 'No new guests, but no restart either. It would not help.' },
      { text: 'The queue of open requests is full', bucket: 'readiness', why: 'A short break from new guests helps.' },
      { text: 'The process is running but no longer answers any request', bucket: 'liveness', why: 'It has hung itself up. Only a restart helps.' },
      { text: 'The program ends itself with an error code', bucket: 'none', why: 'The kubelet restarts it without any probe.' }
    ]
    },
    {
      id: 'k8s-probes-2',
      title: 'A slow starter',
      instructions: `<p>Version <code>1.7.0</code> of the API needs 40 seconds to warm up. Without probes, the guests see errors. Look at the board "The café" while you try it out:</p>
<ol><li>Apply <code>api.yaml</code> as it is, and wait 60 seconds. You will see lost guests.</li><li>Add a <code>readinessProbe</code> (path <code>/readyz</code>, port 3000) and a <code>startupProbe</code> (path <code>/healthz</code>, port 3000, <code>periodSeconds: 5</code>) that allows at least 60 seconds.</li><li>Go back to <code>1.5.0</code> and then to <code>1.7.0</code> again, with the new probes. This time, nobody notices anything.</li></ol>`,
      kind: 'ops',
      files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:
    app: api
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
          image: ghcr.io/harbour/api:1.7.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`
    },
      open: ["api.yaml"],
      boards: ["site","cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 3, type: 'LoadBalancer', box: { lifecycle: { preStop: { sleep: { seconds: 5 } } } } })], settle: 20, ...CAFE.guests()}; },
      goals: [
      { t: 'Both probes are set', f: function (w, h) { return (h.box('api').readinessProbe.httpGet.path === '/readyz' && !!h.box('api').startupProbe.httpGet); } },
      { t: 'The start may take 60 seconds', f: function (w, h) { return ((h.box('api').startupProbe.periodSeconds || 10) * (h.box('api').startupProbe.failureThreshold || 3) >= 60); } },
      { t: '1.7.0 is running, and during the change nobody was lost', f: function (w, h) { return (/1\.7\.0$/.test(h.box('api').image) && h.ready('api') && !!h.box('api').readinessProbe && w.visits.list.slice(-60).every(function (r) { return !r.bad; }) && w.visits.list.slice(-160).some(function (r) { return r.ver['1.5.0'] && !r.bad; })); } }
    ],
      hint: '<code>kubectl set image deployment/api api=ghcr.io/harbour/api:1.5.0</code> is quick. A change with three slow pods takes about three minutes: <code>kubectl rollout status deployment/api</code>.',
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:
    app: api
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
          image: ghcr.io/harbour/api:1.7.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          startupProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 5
            failureThreshold: 15
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
`
    }, run: `kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=5m
kubectl set image deployment/api api=ghcr.io/harbour/api:1.5.0
kubectl rollout status deployment/api --timeout=5m
kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=5m
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'The readiness probe of a pod fails. What happens?', options: ['It is restarted', 'It gets no new requests from the Service until it is ready again', 'It is deleted', 'It is moved to another server'], answer: 1, explain: 'Restarting is the task of the liveness probe.' },
    { q: 'Why should a liveness probe not ask about the database?', options: ['Because that is too slow', 'Because a problem of the database would then restart all pods at the same time, which helps nobody', 'Because probes have no network', 'Because databases have no health'], answer: 1, explain: 'A restart helps only against faults in the process itself.' },
    { q: 'What is a startup probe good for?', options: ['It makes the start faster', 'It checks the image', 'It gives a slow start enough time, while the liveness probe can stay strict afterwards', 'It replaces the readiness probe'], answer: 2, explain: 'Until it succeeds, the two others are not asked.' }
  ],
  project:
  {
    id: 'k8s-probes-p',
    title: 'The program that falls asleep',
    instructions: `<p>Version <code>2.2.0</code> of the API has a nasty bug: after a minute, it stops answering, but the process keeps running. <code>kubectl get pods</code> shows "Running". Until the developers have repaired it, Kubernetes shall help:</p>
<ol><li>Look at it: wait a good minute, then ask from inside, or watch the board.</li><li>Add a <b>readiness probe</b> (<code>/readyz</code>, every 5 seconds, <code>failureThreshold: 1</code>) and a <b>liveness probe</b> (<code>/healthz</code>, every 5 seconds, <code>failureThreshold: 2</code>) to <code>api.yaml</code>.</li><li>Apply it, and let two minutes pass. The pods are restarted, and the board becomes calmer.</li><li>Then write into <code>note.txt</code>, in one sentence, why this is not a real repair.</li></ol>`,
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
          image: ghcr.io/harbour/api:2.2.0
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
`,
    'note.txt': `
`
  },
    open: ["api.yaml","note.txt"],
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'service.yaml', 'api.yaml'], settle: 20, ...CAFE.guests()}; },
    goals: [
    { t: 'Both probes are set as described', f: function (w, h) { return ((function (c) { return c.readinessProbe.httpGet.path === '/readyz' && c.livenessProbe.httpGet.path === '/healthz' && c.livenessProbe.failureThreshold === 2 && c.readinessProbe.failureThreshold === 1; })(h.box('api'))); } },
    { t: 'Kubernetes has restarted a frozen container', f: function (w, h) { return (!!h.box('api').livenessProbe && h.sh('kubectl get events -A').out.indexOf('failed liveness probe') > 0); } },
    { t: 'Your note says why it is not a repair', f: function (w, h) { return (h.file('note.txt').trim().length > 40); } }
  ],
    say: 'Three pods that all fall asleep after one minute do so at about the same time. More copies would not help, restarting does, but only a little.',
    solution: { files: {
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
          image: ghcr.io/harbour/api:2.2.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
            failureThreshold: 1
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 5
            failureThreshold: 2
`,
    'note.txt': `The bug is still there: every pod freezes after a minute, loses some requests, and the restarts hide the cause instead of removing it.
`
  }, run: `sleep 60
kubectl get pods
kubectl apply -f api.yaml
sleep 120
kubectl get pods
kubectl get events` }
  }
});
