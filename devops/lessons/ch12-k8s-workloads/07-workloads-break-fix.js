window.LESSONS.push({
  id: 'workloads-break-fix',
  title: 'Break-fix: five workloads that won\'t start',
  summary: 'Five tickets from the first week with the cluster.',
  sections: [
    {
      heading: 'Two commands find most of it',
      html: `
<p>Before you change anything:</p>
<ol><li><code>kubectl get pods</code>: the column <b>STATUS</b> says in which station it is stuck.</li><li><code>kubectl describe pod NAME</code>: read the <b>events</b> at the very end.</li></ol>
<p>If the container was already running and ended: <code>kubectl logs NAME --previous</code>.</p>
`
    },
    {
      heading: 'The tickets',
      html: `
<p>Each console contains one broken Deployment. Repair the file and apply it, or repair it directly. What counts is that it runs.</p>
`
    }
  ],
  exercises: [
    {
      id: 'workloads-break-fix-1',
      title: 'Ticket 1: "Zero out of two"',
      instructions: `<p>"The website was brought out an hour ago, and <code>READY</code> still says 0/2."</p>`,
      kind: 'ops',
      files: {
      'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.O.0
          ports:
            - containerPort: 8080
`
    },
      open: ["web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['web.yaml'], settle: 30}; },
      goals: [
      { t: 'Both copies are ready', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 2 && h.ready('web') && /web:2\.0\.0$/.test(h.box('web').image)); } }
    ],
      hint: '<code>kubectl describe pod -l app=web</code>. Look at the version very closely, character by character.',
      solution: { run: `kubectl get pods
kubectl describe pod -l app=web
sed -i 's/2\\.O\\.0/2.0.0/' web.yaml
kubectl apply -f web.yaml
sleep 15
kubectl get pods` }
    },
    {
      id: 'workloads-break-fix-2',
      title: 'Ticket 2: "It crashes again and again"',
      instructions: `<p>"The API starts, dies, starts, dies. On my computer it works." The database <code>db</code> with the password <code>sesame</code> is running in the cluster.</p>`,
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
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'api.yaml'], settle: 40}; },
      goals: [
      { t: 'Both copies are ready, with the database', f: function (w, h) { return (h.ready('api') && !!h.box('api').readinessProbe && (h.box('api').env || []).some(function (e) { return e.name === 'DATABASE_URL'; })); } }
    ],
      hint: '<code>kubectl logs deploy/api --previous</code> says which setting is missing. The address is <code>postgres://postgres:sesame@db/postgres</code>.',
      solution: { files: {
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
`
    }, run: `kubectl get pods
kubectl logs deploy/api
kubectl apply -f api.yaml
sleep 40
kubectl get pods` }
    },
    {
      id: 'workloads-break-fix-3',
      title: 'Ticket 3: "Pending since this morning"',
      instructions: `<p>"The new version should be especially fast, so we gave it a lot. Now it does not start at all." Give it a sensible request: 250m CPU and 128Mi memory.</p>`,
      kind: 'ops',
      files: {
      'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          resources:
            requests:
              cpu: "250"
              memory: 128Mi
          ports:
            - containerPort: 8080
`
    },
      open: ["web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['web.yaml'], settle: 30}; },
      goals: [
      { t: 'Both copies are ready', f: function (w, h) { return (h.ready('web') && h.obj('Deployment', 'web').spec.replicas === 2); } },
      { t: 'It asks for a quarter of a CPU', f: function (w, h) { return (/^(250m|0?\.25)$/.test(String(h.box('web').resources.requests.cpu))); } }
    ],
      hint: '<code>kubectl describe pod</code> says: Insufficient cpu. One letter makes 250 processors into a quarter of one.',
      solution: { run: `kubectl get pods
kubectl describe pod -l app=web
sed -i 's/cpu: "250"/cpu: 250m/' web.yaml
kubectl apply -f web.yaml
sleep 15
kubectl get pods` }
    },
    {
      id: 'workloads-break-fix-4',
      title: 'Ticket 4: "Restarted 14 times today"',
      instructions: `<p>"The API with the slow start is never finished with starting. Shortly before the end, it is always killed." It really needs 40 seconds, and nobody can change that today. A hung program should still be restarted later on.</p>`,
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
          image: ghcr.io/harbour/api:1.7.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 10
            failureThreshold: 3
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'api.yaml'], settle: 90}; },
      goals: [
      { t: 'The start gets enough time', f: function (w, h) { return ((function (c) { var s = c.startupProbe, l = c.livenessProbe; return s ? (s.periodSeconds || 10) * (s.failureThreshold || 3) + (s.initialDelaySeconds || 0) >= 45 : l.initialDelaySeconds >= 40; })(h.box('api'))); } },
      { t: 'The liveness probe is still there', f: function (w, h) { return (!!(h.box('api').livenessProbe && (h.box('api').startupProbe || h.box('api').livenessProbe.initialDelaySeconds))); } },
      { t: 'Both copies have been running for a while without a restart', f: function (w, h) { return (h.ready('api') && h.pods('api').length === 2 && h.pods('api').every(function (p) { return w.k8s.restarts(p) === 0; }) && !!(h.box('api').startupProbe || h.box('api').livenessProbe.initialDelaySeconds)); } }
    ],
      hint: 'A startup probe holds the liveness probe back until the program has started.',
      solution: { files: {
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
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 10
            failureThreshold: 3
`
    }, run: `kubectl get pods
kubectl describe pod -l app=api
kubectl apply -f api.yaml
kubectl rollout status deployment/api --timeout=4m
kubectl get pods` }
    },
    {
      id: 'workloads-break-fix-5',
      title: 'Ticket 5: "CreateContainerConfigError, whatever that is"',
      instructions: `<p>"We moved the password into a Secret, just as the security course said." Bring the API up. The password is <code>sesame</code>, and it must not stand in <code>api.yaml</code>.</p>`,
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
              valueFrom:
                secretKeyRef:
                  name: api-secrets
                  key: database-url
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'api.yaml'], settle: 30}; },
      goals: [
      { t: 'The Secret exists with the right key', f: function (w, h) { return (!!h.obj('Secret', 'api-secrets').data['database-url']); } },
      { t: 'Both copies are ready', f: function (w, h) { return (h.ready('api') && !!h.box('api').readinessProbe); } },
      { t: 'The password does not stand in the file', f: function (w, h) { return (h.file('api.yaml').indexOf('sesame') < 0); }, keep: true }
    ],
      hint: '<code>kubectl create secret generic api-secrets --from-literal=database-url=…</code>. The name of the key must match exactly.',
      solution: { run: `kubectl get pods
kubectl describe pod -l app=api
kubectl create secret generic api-secrets --from-literal=database-url=postgres://postgres:sesame@db/postgres
sleep 20
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'A pod shows <code>Pending</code>, and the events say "Insufficient cpu". What is wrong?', options: ['The program crashes', 'No node has as much free CPU as the pod asks for', 'The image is missing', 'The database is slow'], answer: 1, explain: 'Either the request is too high, or the cluster is too small.' },
    { q: '<code>CrashLoopBackOff</code> means:', options: ['The image cannot be fetched', 'The container starts, ends, and Kubernetes waits longer and longer before the next attempt', 'The node is broken', 'The Service is missing'], answer: 1, explain: 'The reason is in <code>kubectl logs --previous</code>.' },
    { q: 'Which status points to a missing Secret or ConfigMap?', options: ['<code>ImagePullBackOff</code>', '<code>Pending</code>', '<code>CreateContainerConfigError</code>', '<code>Completed</code>'], answer: 2, explain: 'The image is there and the node is found, but the settings cannot be put together.' }
  ],
  project:
  {
    id: 'workloads-break-fix-p',
    title: 'The first-aid card',
    instructions: `<p>Write a card for the wall that a colleague without Kubernetes experience can use at night: for each of the following five statuses, one line with the most frequent cause, one with the command that shows it, and one with the first step.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Pending |', placeholder: '', rows: 4 }, { label: 'ImagePullBackOff |', placeholder: '', rows: 4 }, { label: 'CrashLoopBackOff |', placeholder: '', rows: 4 }, { label: 'CreateContainerConfigError |', placeholder: '', rows: 4 }, { label: 'Running, but 0/1 ready |', placeholder: '', rows: 4 }],
    checklist: ['Each status has a command that shows the cause', 'The first step does no damage, even if the cause is a different one', 'It says when to wake somebody up'],
    model: `<p><b>Pending:</b> No server has room, or a rule excludes all of them. <code>kubectl describe pod NAME</code>, the events at the end. First step: compare the request with <code>kubectl describe nodes</code>.</p>
<p><b>ImagePullBackOff:</b> Wrong name or tag, or no permission. <code>kubectl describe pod NAME</code>. First step: compare the tag with the registry, and if needed go back with <code>kubectl rollout undo</code>.</p>
<p><b>CrashLoopBackOff:</b> The program ends with an error. <code>kubectl logs NAME --previous</code>. First step: if it began with an update, <code>kubectl rollout undo</code>.</p>
<p><b>CreateContainerConfigError:</b> A Secret or ConfigMap is missing, or a key in it. <code>kubectl describe pod NAME</code>. First step: <code>kubectl get secrets,configmaps</code>.</p>
<p><b>Running, but 0/1:</b> The readiness probe fails, often because the database cannot be reached. <code>kubectl describe pod NAME</code>. First step: check the database.</p>
<p><b>Wake somebody up</b> when guests get errors for more than ten minutes, or when data could be lost.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
