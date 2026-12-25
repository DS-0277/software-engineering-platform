window.LESSONS.push({
  id: 'capstone-kubernetes',
  title: 'Move Harbour Café to Kubernetes',
  summary: 'A Compose file from the only server becomes a cluster that survives a failure.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p>The café runs with <code>docker compose</code> on a single server. On Saturday it was full. You move everything: website, API, worker, database.</p>
<p><b>It is finished when:</b></p>
<ol><li>all four parts are running, website and API with at least two copies each;</li><li>guests get in through a Gateway: <code>/</code> to the website, <code>/api</code> to the API;</li><li>the database keeps its data when its pod is deleted;</li><li>the password is in a Secret, and nowhere else;</li><li>probes and limits are set; no pod may be reached by just anybody;</li><li>a node can be emptied without guests noticing.</li></ol>
`
    },
    {
      heading: 'From Compose to Kubernetes',
      html: `
<div class="tbl"><table><tr><th>In <code>compose.yaml</code></th><th>In the cluster</th></tr><tr><td>a service without data</td><td>Deployment + Service</td></tr><tr><td>a service with a volume</td><td>StatefulSet + <code>volumeClaimTemplates</code> + Service</td></tr><tr><td><code>environment</code> with a password</td><td>Secret</td></tr><tr><td><code>ports: "80:8080"</code></td><td>Gateway + HTTPRoute</td></tr><tr><td><code>depends_on</code></td><td>nothing: probes and patience</td></tr><tr><td><code>healthcheck</code></td><td><code>readinessProbe</code>, <code>livenessProbe</code></td></tr><tr><td>networks</td><td>NetworkPolicy</td></tr></table></div>
<div class="home-box"><b>With real Kubernetes</b><p>On your own computer, <b>kind</b> or <b>k3d</b> starts a cluster in Docker, within a minute: $ kind create cluster --name cafe $ kubectl get nodes</p></div>
`,
      tip: 'From the inside to the outside: first the database, then the API, then the website, then the gate, and the locks last. Check after each step. Those who build the walls first are looking for errors in the dark.'
    }
  ],
  exercises: [
    {
      id: 'capstone-kubernetes-1',
      title: 'Milestone 1: database and API',
      instructions: `<p>Write <code>k8s/db.yaml</code> and <code>k8s/api.yaml</code>.</p>
<ol><li>Secret <code>db</code> with <code>password</code> and <code>url</code> (<code>postgres://postgres:PASSWORD@db/postgres</code>). No password in any other object.</li><li>StatefulSet <code>db</code> (<code>postgres:18</code>, one copy) with 1Gi for <code>/var/lib/postgresql</code>, and a Service <code>db</code> for port 5432.</li><li>Deployment <code>api</code> (<code>ghcr.io/harbour/api:1.5.0</code>, two copies, <code>DATABASE_URL</code> from the Secret), readiness <code>/readyz</code> on port 3000, <code>requests</code> and a memory limit. Service <code>api</code>: port 80 to 3000.</li><li>Prove that the data survives: create a table, delete the pod <code>db-0</code>, look again.</li></ol>`,
      kind: 'ops',
      files: {
      'compose.yaml': `services:
  web:
    image: ghcr.io/harbour/web:2.0.0
    ports: ["80:8080"]
  api:
    image: ghcr.io/harbour/api:1.5.0
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
    depends_on: [db]
  worker:
    image: ghcr.io/harbour/worker:1.5.0
    environment:
      DATABASE_URL: postgres://postgres:sesame@db/postgres
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: sesame
    volumes: ["orders:/var/lib/postgresql"]
volumes:
  orders:
`,
      'k8s/db.yaml': `
`,
      'k8s/api.yaml': `
`
    },
      open: ["k8s/db.yaml","k8s/api.yaml","compose.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }}; },
      goals: [
      { t: 'The database runs as a StatefulSet with its own disk', f: function (w, h) { return (h.obj('StatefulSet', 'db').spec.volumeClaimTemplates.length === 1 && h.ready('db', 'default', 'StatefulSet') && h.box('db').volumeMounts.some(m => /\/var\/lib\/postgresql/.test(m.mountPath))); } },
      { t: 'The API is ready, with probe and limits', f: function (w, h) { return (h.ready('api') && h.obj('Deployment', 'api').spec.replicas >= 2 && h.box('api').readinessProbe.httpGet.path === '/readyz' && !!h.box('api').resources.limits.memory); } },
      { t: 'The password is only in the Secret', f: function (w, h) { return (!!h.obj('Secret', 'db') && !/sesame|password:\s*\w/i.test(h.file('k8s/api.yaml')) && h.box('api').env.every(e => e.valueFrom) && h.box('db').env.every(e => e.valueFrom)); } },
      { t: 'The data has survived the pod', f: function (w, h) { return (h.ran(/delete pod db-0/) && w.log.some((l, i) => /select/i.test(l.line) && !l.code && /\(\d+ rows?\)/.test(l.out) && w.log.slice(0, i).some(x => /delete pod db-0/.test(x.line)))); } }
    ],
      solution: { files: {
      'k8s/db.yaml': `apiVersion: v1
kind: Secret
metadata:
  name: db
stringData:
  password: sesame
  url: postgres://postgres:sesame@db/postgres
---
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: db
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: db, key: password }
          ports:
            - containerPort: 5432
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { memory: 512Mi }
          volumeMounts:
            - { name: data, mountPath: /var/lib/postgresql }
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests: { storage: 1Gi }
`,
      'k8s/api.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - { port: 80, targetPort: 3000 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: { app: api }
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: { name: db, key: url }
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 3
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
`
    }, run: `kubectl apply -f k8s/
sleep 40
kubectl get pods
kubectl exec db-0 -- psql -U postgres -c "CREATE TABLE orders (id serial, item text)"
kubectl exec db-0 -- psql -U postgres -c "INSERT INTO orders (item) VALUES ('Cinnamon bun')"
kubectl delete pod db-0
sleep 20
kubectl exec db-0 -- psql -U postgres -c "SELECT * FROM orders"` }
    }
  ],
  quiz: [
    { q: 'Why does the database get a StatefulSet and not a Deployment?', options: ['It starts faster', 'It needs a disk of its own that belongs to it for good, and a fixed name', 'Deployments cannot run databases', 'Because of the port'], answer: 1, explain: 'With a Deployment, two copies could write to the same disk at the same time during an update.' },
    { q: 'In which order do you build?', options: ['First the walls (NetworkPolicy), then everything else', 'From the inside to the outside, checking after each step, walls last', 'Everything at once with one <code>apply</code>', 'First the website'], answer: 1, explain: 'Then you always know which change broke it.' },
    { q: 'What replaces <code>depends_on</code> in Kubernetes?', options: ['An annotation', 'Nothing: the API waits and tries again, and the readiness probe keeps guests away until then', '<code>initialDelaySeconds: 300</code>', 'The order in the file'], answer: 1, explain: 'In a cluster, everything can disappear and come back at any time. So programs must be able to wait.' }
  ],
  project:
  {
    id: 'capstone-kubernetes-p',
    title: 'The whole café moves',
    instructions: `<p>Database and API from milestone 1 are running. Now the rest, in <code>k8s/</code>:</p>
<ol><li><code>web.yaml</code>: Deployment <code>web</code> (<code>ghcr.io/harbour/web:2.0.0</code>, port 8080, two copies, probe on <code>/</code>, limits, not as root) and Service, port 80.</li><li><code>worker.yaml</code>: Deployment <code>worker</code> (<code>ghcr.io/harbour/worker:1.5.0</code>), one copy, <code>DATABASE_URL</code> from the Secret <code>db</code>.</li><li><code>gateway.yaml</code>: Gateway and HTTPRoute for <code>cafe.example</code>. <code>/api</code> goes to <code>api</code>, with the prefix cut off; everything else goes to <code>web</code>.</li><li><code>budget.yaml</code>: a PodDisruptionBudget each for <code>web</code> and <code>api</code>, <code>maxUnavailable: 1</code>.</li><li><code>walls.yaml</code>: <code>default-deny</code> for incoming connections. Allowed: into <code>web</code> (8080) and <code>api</code> (3000) from anywhere; into <code>db</code> (5432) only from <code>api</code> and <code>worker</code>.</li><li>Test: empty a node (<code>kubectl drain … --ignore-daemonsets --delete-emptydir-data</code>), one on which <code>web</code> or <code>api</code> is running, but not the database. Guests must not notice.</li></ol>`,
    kind: 'ops',
    files: {
    'k8s/db.yaml': `apiVersion: v1
kind: Secret
metadata:
  name: db
stringData:
  password: sesame
  url: postgres://postgres:sesame@db/postgres
---
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: db
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: db, key: password }
          volumeMounts:
            - { name: data, mountPath: /var/lib/postgresql }
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests: { storage: 1Gi }
`,
    'k8s/api.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - { port: 80, targetPort: 3000 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: { app: api }
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: { name: db, key: url }
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 3
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
`,
    'k8s/web.yaml': `
`,
    'k8s/worker.yaml': `
`,
    'k8s/gateway.yaml': `
`,
    'k8s/budget.yaml': `
`,
    'k8s/walls.yaml': `
`
  },
    open: ["k8s/web.yaml","k8s/worker.yaml","k8s/gateway.yaml","k8s/budget.yaml","k8s/walls.yaml"],
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 5 }, manifests: ['k8s/db.yaml', 'k8s/api.yaml'], settle: 40, dns: { 'cafe.example': 'gateway' }, visitors: { url: 'http://cafe.example/', rps: 20 }}; },
    goals: [
    { t: 'All four parts are running', f: function (w, h) { return (h.ready('web') && h.ready('api') && h.ready('worker') && h.ready('db', 'default', 'StatefulSet') && h.obj('Deployment', 'web').spec.replicas >= 2); } },
    { t: 'Website and API answer at the gate', f: function (w, h) { return (/Fresh coffee/.test(h.http('http://cafe.example/').body) && /Flat white/.test(h.http('http://cafe.example/api/menu').body)); } },
    { t: 'The website has a probe, limits and no root', f: function (w, h) { return ((c => c.readinessProbe && c.resources.limits.memory && ((c.securityContext || {}).runAsNonRoot || (h.spec('web').securityContext || {}).runAsNonRoot))(h.box('web'))); } },
    { t: 'Budgets for both', f: function (w, h) { return (h.obj('PodDisruptionBudget', 'web').spec.maxUnavailable === 1 && h.obj('PodDisruptionBudget', 'api').spec.maxUnavailable === 1); } },
    { t: 'Only the API and the worker reach the database', f: function (w, h) { return ((function () { const P = n => h.pods(n)[0].metadata.name; const t = n => h.sh('kubectl exec ' + P(n) + ' -- nc -zv -w 2 db 5432').code; return t('api') === 0 && t('web') !== 0; })()); } },
    { t: 'A node was emptied, and nobody noticed', f: function (w, h) { return (h.ran(/kubectl drain/) && w.visits.list.slice(-20).every(r => !r.bad) && !!h.obj('PodDisruptionBudget', 'web')); } }
  ],
    solution: { files: {
    'k8s/web.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - { port: 80, targetPort: 8080 }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: { app: web }
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          readinessProbe:
            httpGet: { path: /, port: 8080 }
            periodSeconds: 3
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          lifecycle:
            preStop: { sleep: { seconds: 5 } }
`,
    'k8s/worker.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      containers:
        - name: worker
          image: ghcr.io/harbour/worker:1.5.0
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: { name: db, key: url }
          resources:
            requests: { cpu: 50m, memory: 96Mi }
            limits: { memory: 192Mi }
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
        - { name: web, port: 80 }
`,
    'k8s/budget.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: web }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: api }
`,
    'k8s/walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: into-web
spec:
  podSelector:
    matchLabels: { app: web }
  policyTypes: [Ingress]
  ingress:
    - ports:
        - port: 8080
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: into-api
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Ingress]
  ingress:
    - ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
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
            matchLabels: { app: api }
        - podSelector:
            matchLabels: { app: worker }
      ports:
        - port: 5432
`
  }, run: `kubectl apply -f k8s/web.yaml -f k8s/worker.yaml -f k8s/gateway.yaml
sleep 30
kubectl get pods -o wide
curl -s http://cafe.example/api/menu
kubectl apply -f k8s/budget.yaml -f k8s/walls.yaml
sleep 5
D=$(kubectl get pod db-0 -o jsonpath='{.spec.nodeName}')
N=$(kubectl get pods -l 'app in (web,api)' -o wide | grep -o 'raft-[0-9]' | grep -v $D | head -1)
kubectl drain $N --ignore-daemonsets --delete-emptydir-data
sleep 40
kubectl get pods -o wide` }
  }
});
