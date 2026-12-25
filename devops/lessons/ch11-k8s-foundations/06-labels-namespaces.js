window.LESSONS.push({
  id: 'labels-namespaces',
  title: 'Labels, selectors and namespaces',
  summary: 'How objects find each other without lists, and how to divide a cluster.',
  sections: [
    {
      heading: 'Stickers instead of lists',
      html: `
<p>How does a Service know which pods it should serve? Not by a list, because pods come and go. It uses <b>labels</b>: small stickers in the form <code>key: value</code>, which you put on objects.</p>
<p>A <b>selector</b> is the question: "All with <code>app: web</code> and <code>tier: front</code>, please." Whoever fits belongs to it, at this moment. A new pod with the right labels is in from its first second, without anybody being told.</p>
`
    },
    {
      heading: 'Selectors are everywhere',
      html: `
<div class="tbl"><table><tr><th>Who</th><th>Finds what</th></tr><tr><td>A Service</td><td>The pods that receive its traffic</td></tr><tr><td>A Deployment</td><td>The pods it counts as its own</td></tr><tr><td>A NetworkPolicy</td><td>The pods it protects</td></tr><tr><td>You</td><td><code>kubectl get pods -l app=web,env!=test</code></td></tr></table></div>
<p>That is the strength and the trap: if a label contains a typing error, there is <b>no error message</b>. The Service simply finds nobody.</p>
`
    },
    {
      heading: 'Which labels?',
      html: `
<p>Kubernetes recommends common names, so that tools can use them:</p>
<p><b>Annotations</b> look the same, but nobody can search for them. They are for longer notes: a link to the documentation, settings for tools.</p>
`,
      examples: [
        { caption: 'Recommended labels', noRun: true, lang: 'yaml', code: `metadata:
  labels:
    app.kubernetes.io/name: api
    app.kubernetes.io/instance: api-staging
    app.kubernetes.io/version: "1.5.0"
    app.kubernetes.io/part-of: harbour-cafe
    app.kubernetes.io/managed-by: helm` }
      ]
    },
    {
      heading: 'Namespaces: rooms in the same house',
      html: `
<p>A <b>namespace</b> divides the cluster into rooms. The same name can exist in each of them: <code>api</code> in <code>staging</code>, and <code>api</code> in <code>production</code>. Permissions, quotas and network rules can be set per namespace.</p>
<p>A namespace is <b>not a wall</b> by itself. Pods in different namespaces can reach each other, unless a network policy forbids it. Some objects, such as nodes and volumes, belong to no namespace at all.</p>
`,
      tip: 'Do not use <code>default</code> for real things. A namespace of your own costs nothing, and <code>kubectl delete namespace test</code> clears up a whole experiment at once. Which is also why you should look twice before that command.'
    }
  ],
  exercises: [
    {
      id: 'labels-namespaces-1',
      title: 'A Service that finds nobody',
      instructions: `<p>The pods of the café are running, the Service <code>web</code> exists, but nobody answers: <code>kubectl get endpoints web</code> shows <code>&lt;none&gt;</code>. Find the reason and repair it, without touching the pods.</p>
<p>Then find all pods of the café that are <b>not</b> in the front: <code>kubectl get pods -l 'app,tier!=front'</code>.</p>`,
      kind: 'ops',
      files: {
      'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
    tier: frontend
  ports:
    - port: 80
      targetPort: 8080
`,
      'pods.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: { app: web, tier: front }
  template:
    metadata:
      labels: { app: web, tier: front }
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker, tier: back }
  template:
    metadata:
      labels: { app: worker, tier: back }
    spec:
      containers:
        - name: worker
          image: ghcr.io/harbour/worker:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
`
    },
      open: ["service.yaml","pods.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      run: `kubectl apply -f pods.yaml -f service.yaml
sleep 8`,
      goals: [
      { t: 'The Service finds both pods', f: function (w, h) { return ((h.sh('kubectl get endpoints web').out.match(/:8080/g) || []).length === 2); } },
      { t: 'You searched by label', f: function (w, h) { return (h.ran(/kubectl get (pods|po) .*(-l|--selector)/)); } },
      { t: 'The pods were not changed', f: function (w, h) { return (h.obj('Deployment', 'web').spec.template.metadata.labels.tier === 'front'); }, keep: true }
    ],
      hint: '<code>kubectl get pods --show-labels</code> and <code>kubectl describe service web</code> side by side.',
      solution: { files: {
      'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
    tier: front
  ports:
    - port: 80
      targetPort: 8080
`
    }, run: `kubectl get endpoints web
kubectl get pods --show-labels
kubectl describe service web
kubectl apply -f service.yaml
sleep 2
kubectl get endpoints web
kubectl get pods -l 'app,tier!=front'` }
    }
  ],
  quiz: [
    { q: 'A Service has a selector that fits no pod. What does Kubernetes report?', options: ['An error when applying', 'A warning by email', 'Nothing. The Service exists, but has no endpoints', 'It deletes the Service'], answer: 2, explain: 'That is why <code>kubectl get endpoints</code> is among the first commands when a Service does not answer.' },
    { q: 'What is the difference between labels and annotations?', options: ['None', 'Labels can be searched for with selectors, annotations are only notes', 'Annotations are for pods only', 'Labels are secret'], answer: 1, explain: 'Use labels for what somebody wants to select by.' },
    { q: 'Can a pod in the namespace <code>test</code> reach a pod in <code>production</code>?', options: ['Never', 'Yes, unless a network policy forbids it', 'Only as an administrator', 'Only over the internet'], answer: 1, explain: 'A namespace orders things. It is not a wall by itself.' }
  ],
  project:
  {
    id: 'labels-namespaces-p',
    title: 'Two rooms for the café',
    instructions: `<p>Set up staging and production in the same cluster:</p>
<ol><li>The namespaces <code>staging</code> and <code>production</code>, each with the label <code>env</code> and its own name as the value.</li><li>In both, the Deployment from <code>web.yaml</code>: in <code>staging</code> with 1 copy, in <code>production</code> with 3.</li><li>In <code>staging</code>, a <b>ResourceQuota</b> called <code>limit</code> allows at most 5 pods (<code>pods: "5"</code>).</li><li>Try to scale the Deployment in staging to 8, and look at what happens. Then set it back to 1.</li></ol>`,
    kind: 'ops',
    files: {
    'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 1
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
`,
    'quota.yaml': `apiVersion: v1
kind: ResourceQuota
metadata:
  name: limit
  namespace: staging
spec:
  hard: {}
`
  },
    open: ["quota.yaml","web.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'Both rooms exist, with their label', f: function (w, h) { return (['staging', 'production'].every(function (n) { var o = h.obj('Namespace', n); return o && (o.metadata.labels || {}).env === n; })); } },
    { t: 'One copy in staging, three in production', f: function (w, h) { return (h.obj('Deployment', 'web', 'staging').spec.replicas === 1 && h.obj('Deployment', 'web', 'production').spec.replicas === 3 && h.ready('web', 'production')); } },
    { t: 'The quota allows five pods', f: function (w, h) { return (String(h.obj('ResourceQuota', 'limit', 'staging').spec.hard.pods) === '5'); } },
    { t: 'You saw the limit work', f: function (w, h) { return (h.saw(/exceeded quota|5\/8/)); } }
  ],
    hint: '<code>kubectl create namespace staging</code>, <code>kubectl label namespace staging env=staging</code>, <code>kubectl apply -f web.yaml -n staging</code>. After scaling: <code>kubectl get deploy,events -n staging</code>.',
    solution: { files: {
    'quota.yaml': `apiVersion: v1
kind: ResourceQuota
metadata:
  name: limit
  namespace: staging
spec:
  hard:
    pods: "5"
`
  }, run: `kubectl create namespace staging
kubectl create namespace production
kubectl label namespace staging env=staging
kubectl label namespace production env=production
kubectl apply -f web.yaml -n staging
kubectl apply -f web.yaml -n production
kubectl scale deployment web -n production --replicas=3
kubectl apply -f quota.yaml
kubectl scale deployment web -n staging --replicas=8
sleep 8
kubectl get deploy -n staging
kubectl get events -n staging
kubectl scale deployment web -n staging --replicas=1
sleep 5
kubectl get deploy -A` }
  }
});
