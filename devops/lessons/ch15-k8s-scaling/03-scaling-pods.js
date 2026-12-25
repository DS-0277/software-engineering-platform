window.LESSONS.push({
  id: 'scaling-pods',
  title: 'Scaling pods',
  summary: 'More copies at noon, fewer at night: with CPU, with better metrics, and with events.',
  sections: [
    {
      heading: 'A thermostat for copies',
      html: `
<p>The <b>HorizontalPodAutoscaler</b> (HPA) works like a thermostat. Every 15 seconds it measures, compares with the target and changes the number of copies:</p>
<p><code>wanted copies = current copies x (measured value / target value)</code></p>
<p>Three copies at 90 % CPU, target 60 %: 3 x 90/60 = 4.5, so five.</p>
<p>60 % <b>of the request</b>. Without a CPU request, the HPA cannot calculate anything and shows <code>&lt;unknown&gt;</code>.</p>
`,
      examples: [
        { caption: 'Between 2 and 10 copies, at about 60 % CPU', noRun: true, lang: 'yaml', code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }` }
      ]
    },
    {
      heading: 'Up quickly, down slowly',
      html: `
<p>The HPA scales up at once, but down only after it has been quieter for <b>five minutes</b> (<code>stabilizationWindowSeconds: 300</code>). That is intended: otherwise the number would flutter with every little break.</p>
<p>It is always a little late, too: measuring, deciding, starting, warming up. That is one to two minutes. So keep some reserve (a target of 60 %, not 95 %), and if you know the lunch rush, start a little earlier with a timetable.</p>
`
    },
    {
      heading: 'Is CPU the right measure?',
      html: `
<p>Only if the program is slow <b>because</b> it calculates. An API that waits for the database has little CPU load and is still overloaded. Better measures are often:</p>
<ul><li><b>requests per second and pod</b></li><li><b>the length of the queue</b></li></ul>
<p>For these, there is <b>KEDA</b>. It knows over 70 sources (Kafka, RabbitMQ, SQS, PostgreSQL, a timetable …), and it can do something the HPA alone usually cannot: scale down to <b>zero</b> copies when there is nothing to do.</p>
`,
      examples: [
        { caption: 'One worker for every 20 orders waiting', noRun: true, lang: 'yaml', code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: worker
spec:
  scaleTargetRef: { name: worker }
  minReplicaCount: 0
  maxReplicaCount: 10
  triggers:
    - type: rabbitmq
      metadata: { queueName: orders, mode: QueueLength, value: "20" }` }
      ],
      tip: 'Do not write <code>replicas</code> into the file of a Deployment that has an HPA. Otherwise every <code>kubectl apply</code> sets the number back.'
    }
  ],
  exercises: [
    {
      id: 'scaling-pods-1',
      title: 'Unknown',
      instructions: `<p>The thermostat is set up, and yet nothing happens. <code>kubectl get hpa</code> shows <code>&lt;unknown&gt;/50%</code>.</p>
<ol><li>Find out why: <code>kubectl describe hpa api</code>.</li><li>Repair <code>api.yaml</code>: CPU request <code>100m</code>. Take the line <code>replicas</code> out as well.</li><li>Wait two minutes. The number of copies must rise.</li></ol>`,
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
          resources:
            limits:
              memory: 128Mi
`
    },
      open: ["api.yaml"],
      boards: ["cluster","site"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.db, 'api.yaml', '{"apiVersion":"v1","kind":"Service","metadata":{"name":"api"},"spec":{"type":"LoadBalancer","selector":{"app":"api"},"ports":[{"port":80,"targetPort":3000}]}}', '{"apiVersion":"autoscaling/v2","kind":"HorizontalPodAutoscaler","metadata":{"name":"api"},"spec":{"scaleTargetRef":{"apiVersion":"apps/v1","kind":"Deployment","name":"api"},"minReplicas":2,"maxReplicas":10,"metrics":[{"type":"Resource","resource":{"name":"cpu","target":{"type":"Utilization","averageUtilization":50}}}]}}'], settle: 40, ...CAFE.guests(60)}; },
      goals: [
      { t: 'You read the reason', f: function (w, h) { return (h.saw(/missing request for cpu/)); } },
      { t: 'The request is there, and replicas has left the file', f: function (w, h) { return (h.box('api').resources.requests.cpu === '100m' && h.yml('api.yaml')[0].spec.replicas === undefined); } },
      { t: 'The thermostat is working', f: function (w, h) { return (!!h.box('api').resources.requests && h.obj('Deployment', 'api').spec.replicas > 3); } }
    ],
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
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
          resources:
            requests:
              cpu: 100m
            limits:
              memory: 128Mi
`
    }, run: `kubectl get hpa
kubectl describe hpa api
kubectl apply -f api.yaml
sleep 120
kubectl get hpa,pods` }
    }
  ],
  quiz: [
    { q: 'Four copies at 90 % CPU, target 60 %. How many does the HPA want?', options: ['4', '5', '6', '10'], answer: 2, explain: '4 x 90/60 = 6.' },
    { q: '<code>kubectl get hpa</code> shows <code>&lt;unknown&gt;/60%</code>. What is the most frequent reason?', options: ['Too many copies', 'The container has no CPU request', 'The website is too fast', 'The HPA is too old'], answer: 1, explain: '60 % of what? Without a request there is no answer.' },
    { q: 'A worker takes orders from a queue. It should not run at all when there is nothing to do. What fits?', options: ['HPA with CPU', 'KEDA with the length of the queue', 'A DaemonSet', 'A larger node'], answer: 1, explain: 'With <code>minReplicaCount: 0</code>, it scales down to nothing.' }
  ],
  project:
  {
    id: 'scaling-pods-p',
    title: 'From zero to the rush and back',
    instructions: `<p>The worker packs the online orders. In the morning there are none, then they come in all at once. The command <code>orders</code> shows how many are waiting.</p>
<ol><li>Write <code>scaler.yaml</code>: a ScaledObject <code>worker</code> for the Deployment <code>worker</code>, from <b>0</b> to <b>8</b> copies, trigger <code>rabbitmq</code>, queue <code>orders</code>, <code>value: "10"</code>, <code>cooldownPeriod: 60</code>.</li><li>Apply it, and wait two minutes. In the quiet phase the worker disappears.</li><li>Then the orders come in. Watch with <code>orders</code> and <code>kubectl get pods</code>, until everything has been worked off.</li></ol>`,
    kind: 'ops',
    files: {
    'scaler.yaml': `
`
  },
    open: ["scaler.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4, addons: ['keda'] }, manifests: [CAFE.db, CAFE.k('worker', 'ghcr.io/harbour/worker:1.5.0', { env: { DATABASE_URL: CAFE.dbUrl } })], settle: 15, queue: { app: 'worker', per: 1, inflow: function (t) { return t > 200 && t < 320 ? 4 : 0; } }}; },
    goals: [
    { t: 'The rule is right', f: function (w, h) { return ((function (s) { return s.scaleTargetRef.name === 'worker' && s.minReplicaCount === 0 && s.maxReplicaCount === 8 && s.triggers[0].type === 'rabbitmq' && String(s.triggers[0].metadata.value) === '10'; })(h.obj('ScaledObject', 'worker').spec)); } },
    { t: 'It went down to zero', f: function (w, h) { return (h.sh('kubectl get events').out.indexOf(' to 0') > 0); } },
    { t: 'The rush has been worked off', f: function (w, h) { return (w.queue.done > 300 && w.queue.len < 5); } }
  ],
    hint: '<code>sleep 60</code> several times, and <code>orders</code> in between.',
    solution: { files: {
    'scaler.yaml': `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: worker
spec:
  scaleTargetRef:
    name: worker
  minReplicaCount: 0
  maxReplicaCount: 8
  cooldownPeriod: 60
  triggers:
    - type: rabbitmq
      metadata:
        queueName: orders
        mode: QueueLength
        value: "10"
`
  }, run: `kubectl apply -f scaler.yaml
sleep 100
kubectl get scaledobject,pods
sleep 110
orders
kubectl get pods
sleep 60
orders
kubectl get pods
sleep 120
orders
kubectl get events` }
  }
});
