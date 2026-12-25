window.LESSONS.push({
  id: 'network-break-fix',
  title: 'Break-fix: five connections that fail',
  summary: 'From the gate to the pod, station by station.',
  sections: [
    {
      heading: 'From the inside to the outside',
      html: `
<p>When a website cannot be reached, do not start at the front but at the back. Test one station after another:</p>
<ol><li><b>Is the pod healthy?</b> <code>kubectl get pods</code>: 1/1?</li><li><b>Does the pod answer by itself?</b> <code>kubectl port-forward pod/NAME 8080:3000</code>, then <code>curl localhost:8080</code></li><li><b>Does the Service know it?</b> <code>kubectl get endpointslices</code>: is there an address?</li><li><b>Does the name work?</b> <code>nslookup api</code> from another pod</li><li><b>Does the gate know the way?</b> <code>kubectl describe httproute</code></li></ol>
<p>The first station that fails is where the fault is.</p>
`
    },
    {
      heading: 'The tickets',
      html: `
<p>Change as little as possible, and test from where the person in the ticket is standing.</p>
`
    }
  ],
  exercises: [
    {
      id: 'network-break-fix-1',
      title: 'Ticket 1: "The new API does not answer"',
      instructions: `<p>"<code>wget http://api/menu</code> from the website waits and waits, or is refused at once." The pods are healthy.</p>`,
      kind: 'ops',
      files: {
      'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 8080
`
    },
      open: ["service.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0'), 'service.yaml'], settle: 15}; },
      goals: [
      { t: 'The website gets the menu', f: function (w, h) { return (h.sh('kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu').out.indexOf('Flat white') > 0); } },
      { t: 'The Service still listens on port 80', f: function (w, h) { return (h.obj('Service', 'api').spec.ports[0].port === 80); }, keep: true }
    ],
      hint: 'The list of endpoints is not empty. But look at the port after the colon, and compare it with that of the container.',
      solution: { run: `kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu
kubectl get endpointslices
kubectl describe pod -l app=api
sed -i 's/targetPort: 8080/targetPort: 3000/' service.yaml
kubectl apply -f service.yaml
sleep 2
kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu` }
    },
    {
      id: 'network-break-fix-2',
      title: 'Ticket 2: "Since the clean-up, no database"',
      instructions: `<p>"We moved the database to a namespace of its own, <code>data</code>. The API in <code>default</code> starts, but the menu gives error 500." The password is still <code>sesame</code>.</p>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['data'] }, manifests: [CAFE.k('db', 'postgres:18', { ns: 'data', port: 5432, svc: 5432, env: { POSTGRES_PASSWORD: 'sesame' } }), CAFE.kapi('1.5.0', { replicas: 2 })], settle: 15}; },
      goals: [
      { t: 'The menu arrives', f: function (w, h) { return (h.sh('kubectl exec deploy/api -- wget -T 3 -qO- http://api/menu').out.indexOf('Flat white') > 0); } },
      { t: 'The database stays where it is', f: function (w, h) { return (!!h.obj('Deployment', 'db', 'data')); }, keep: true }
    ],
      hint: '<code>kubectl logs deploy/api</code> names the address it is looking for. Which name leads to another namespace? <code>kubectl set env deployment/api DATABASE_URL=…</code>',
      solution: { run: `kubectl logs deploy/api
kubectl get svc -A
kubectl set env deployment/api DATABASE_URL=postgres://postgres:sesame@db.data/postgres
kubectl rollout status deployment/api
kubectl exec deploy/api -- wget -T 3 -qO- http://api/menu` }
    },
    {
      id: 'network-break-fix-3',
      title: 'Ticket 3: "404 at the front door"',
      instructions: `<p>"Pods healthy, Service fine, and still <code>curl http://cafe.example/</code> says 404." The empty answer comes from the gate itself.</p>`,
      kind: 'ops',
      files: {
      'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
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
  hostnames: ["www.cafe.example"]
  rules:
    - backendRefs:
        - name: web
          port: 8080
`
    },
      open: ["gateway.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 }), 'gateway.yaml'], settle: 20, dns: { 'cafe.example': 'gateway' }}; },
      goals: [
      { t: 'The website answers under cafe.example', f: function (w, h) { return (h.http('http://cafe.example/').status === 200); } },
      { t: 'All references of the route are right', f: function (w, h) { return (h.sh('kubectl describe httproute cafe').out.indexOf('ResolvedRefs:  True') > 0); } }
    ],
      hint: 'There are two faults. <code>kubectl describe httproute cafe</code> shows one of them. For which name was the route written? And which port does the <b>Service</b> have?',
      solution: { run: `curl -i http://cafe.example/
kubectl describe httproute cafe
kubectl get svc
sed -i 's/www.cafe.example/cafe.example/; s/port: 8080/port: 80/' gateway.yaml
kubectl apply -f gateway.yaml
sleep 2
curl http://cafe.example/` }
    },
    {
      id: 'network-break-fix-4',
      title: 'Ticket 4: "The security people were here"',
      instructions: `<p>"Since yesterday, the API cannot find the database. <code>bad address</code>, it says. We changed nothing, only the colleague with the network policies was here." The walls should stay, only the forgotten door is missing.</p>`,
      kind: 'ops',
      files: {
      'walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: db
      ports:
        - port: 5432
`
    },
      open: ["walls.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), 'walls.yaml'], settle: 15}; },
      goals: [
      { t: 'The API shows the menu again', f: function (w, h) { return (h.sh('kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu').out.indexOf('Flat white') > 0); } },
      { t: 'The API still may not go anywhere it likes', f: function (w, h) { return (h.sh('kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu').out.indexOf('Flat white') > 0 && w.k8s.all('NetworkPolicy').some(function (n) { return (n.spec.policyTypes || []).indexOf('Egress') >= 0; }) && !w.k8s.mayTalk(h.pods('api')[0], null, 443, 'TCP', '198.51.100.7')); } }
    ],
      hint: 'The database is reachable, but not the one that knows its address. Port 53, UDP, namespace <code>kube-system</code>.',
      solution: { files: {
      'walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
      ports:
        - port: 53
          protocol: UDP
    - to:
        - podSelector:
            matchLabels:
              app: db
      ports:
        - port: 5432
`
    }, run: `kubectl logs deploy/api
kubectl get networkpolicy
kubectl apply -f walls.yaml
sleep 2
kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu` }
    },
    {
      id: 'network-break-fix-5',
      title: 'Ticket 5: "503, but only since the update"',
      instructions: `<p>"The gate says <code>no healthy upstream</code>. The Service is right, nobody has touched it. We only brought out a new version of the website, with a readiness probe, as recommended."</p>`,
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
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet: { path: /, port: 80 }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
`,
      'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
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
    - backendRefs:
        - name: web
          port: 80
`
    },
      open: ["web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['web.yaml', 'gateway.yaml'], settle: 30, dns: { 'cafe.example': 'gateway' }}; },
      goals: [
      { t: 'The website answers', f: function (w, h) { return (h.http('http://cafe.example/').status === 200); } },
      { t: 'With a readiness probe that fits', f: function (w, h) { return (h.ready('web') && h.box('web').readinessProbe.httpGet.port === 8080); } }
    ],
      hint: 'An empty list of endpoints with a correct selector: then the pods are not ready. <code>kubectl get pods</code>, <code>kubectl describe pod</code>.',
      solution: { run: `curl -i http://cafe.example/
kubectl get endpointslices
kubectl get pods
kubectl describe pod -l app=web
sed -i 's/path: \\/, port: 80 /path: \\/, port: 8080 /' web.yaml
kubectl apply -f web.yaml
sleep 40
curl http://cafe.example/` }
    }
  ],
  quiz: [
    { q: '<code>wget: bad address \'api\'</code> or <code>can\'t connect: Connection refused</code>. What is the difference?', options: ['None', 'With "bad address" the name was not found. With "refused" the address was found, but nobody listens there', '"Refused" means a wrong password', '"Bad address" means the pod is too slow'], answer: 1, explain: 'Name first, then connection. The message tells you how far you got.' },
    { q: 'The gate answers with an empty 404. Where do you look?', options: ['In the log of the database', 'At the HTTPRoute: does any rule fit this name and path?', 'At the image', 'At the nodes'], answer: 1, explain: 'If the request had reached the program, the 404 would usually look different.' },
    { q: 'The gate answers 503 "no healthy upstream". What is the most likely reason?', options: ['The certificate has expired', 'The DNS is wrong', 'The Service has no ready pods in its list', 'The browser is too old'], answer: 2, explain: 'So: selector, labels, readiness.' }
  ],
  project:
  {
    id: 'network-break-fix-p',
    title: 'The checklist at the gate',
    instructions: `<p>Write a checklist for "The website cannot be reached" that leads to the fault in at most ten minutes, for a colleague who knows <code>kubectl</code> but not your setup.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which question comes first, and which command answers it? |', placeholder: '', rows: 4 }, { label: 'Which stations do you check, in which order?', placeholder: 'Command, good answer, bad answer', rows: 4 }, { label: 'Three error messages and what they point to |', placeholder: '', rows: 4 }],
    checklist: ['The first question separates "everybody" from "only me"', 'Every station has a command and a good answer', 'The list ends with a way to go back to the last version'],
    model: `<p><b>First:</b> is it everybody, or only me? <code>curl -i https://cafe.example/</code> from a second network. Did something change in the last hour? <code>kubectl rollout history deployment/web</code>, the channel for deployments.</p>
<p><b>Stations:</b></p>
<ol><li><code>kubectl get pods -l app=web</code>: good is 2/2 lines with 1/1 Running. Bad: read <code>describe</code>.</li><li><code>kubectl get endpointslices -l kubernetes.io/service-name=web</code>: good is two addresses. Empty: compare selector and labels.</li><li><code>kubectl run test --rm -it --image=busybox:1.37 -- wget -qO- http://web</code>: good is the page.</li><li><code>kubectl describe httproute cafe</code>: good is Accepted True, ResolvedRefs True.</li><li><code>kubectl get gateway</code>: good is Programmed True and an address, the same one as in the DNS (<code>dig cafe.example</code>).</li></ol>
<p><b>Messages:</b> 404 from the gate: no rule fits. 503: no healthy pods. "bad address": name, namespace or a network policy without DNS.</p>
<p><b>If ten minutes are over</b> and there was an update today: <code>kubectl rollout undo deployment/web</code>, then search calmly.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
