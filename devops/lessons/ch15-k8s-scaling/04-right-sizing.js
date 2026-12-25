window.LESSONS.push({
  id: 'right-sizing',
  title: 'Right-sizing pods',
  summary: 'Too large costs money, too small costs guests. Measuring, recommending, and resizing without a restart.',
  sections: [
    {
      heading: 'The most expensive number in the cluster',
      html: `
<p>In most clusters, pods ask for several times what they need. Somebody once wrote "1 CPU, 2 Gi, to be on the safe side", and since then the company has been paying for empty rafts. On the other hand, a memory limit that is too tight kills programs at the worst moment.</p>
<p>The right number comes from measuring over at least a week, including the busiest hour.</p>
`
    },
    {
      heading: 'An adviser: the Vertical Pod Autoscaler',
      html: `
<p>The <b>VPA</b> measures the use over days and recommends requests. Its mode decides how far it may go:</p>
<div class="tbl"><table><tr><th><code>updateMode</code></th><th>What it does</th></tr><tr><td><code>Off</code></td><td>It only recommends. The best start</td></tr><tr><td><code>Initial</code></td><td>It sets the numbers when a pod is created</td></tr><tr><td><code>Recreate</code></td><td>It replaces pods so that they get the new numbers</td></tr><tr><td><code>InPlaceOrRecreate</code></td><td>It changes running pods, and replaces them only if it cannot be avoided</td></tr></table></div>
`,
      examples: [
        { caption: 'Only advice, please', noRun: true, lang: 'yaml', code: `apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api
spec:
  targetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  updatePolicy: { updateMode: "Off" }` }
      ]
    },
    {
      heading: 'Resizing while it is running',
      html: `
<p>For a long time, new numbers meant a new pod. Since version 1.35, <b>in-place resizing</b> is stable: CPU and memory of a running pod can be changed, usually without a restart.</p>
<p>That helps with databases and long calculations that you do not want to restart. But the change applies only to this one pod. If you want it to last, you change the Deployment.</p>
`,
      examples: [
        { caption: 'More CPU for a pod in the middle of its work', noRun: true, lang: 'bash', code: `kubectl patch pod api-7c5d8b-4hhzr --subresource resize -p \\
  '{"spec":{"containers":[{"name":"api","resources":{"requests":{"cpu":"400m"}}}]}}'` }
      ],
      tip: 'HPA and VPA must not both act on <b>CPU</b> for the same Deployment, or they work against each other. HPA for the number, VPA in mode <code>Off</code> as an adviser: that works well.'
    }
  ],
  exercises: [
    {
      id: 'right-sizing-1',
      title: 'Ask the adviser',
      instructions: `<p>The API asks for a whole CPU and 1 GiB per copy. Is that right?</p>
<ol><li>Write a VPA <code>api</code> with the mode <code>Off</code> into <code>vpa.yaml</code>, and apply it.</li><li>Wait two minutes (it needs measurements), and read the recommendation: <code>kubectl describe vpa api</code>.</li><li>Take over the recommended values as requests in <code>api.yaml</code>, and set the memory limit to <code>256Mi</code>. Apply it.</li></ol>`,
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
            requests:
              cpu: "1"
              memory: 1Gi
            limits:
              memory: 1Gi
`,
      'vpa.yaml': `
`
    },
      open: ["vpa.yaml","api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['vpa'] }, manifests: [CAFE.db, 'api.yaml', '{"apiVersion":"v1","kind":"Service","metadata":{"name":"api"},"spec":{"type":"LoadBalancer","selector":{"app":"api"},"ports":[{"port":80,"targetPort":3000}]}}'], settle: 25, ...CAFE.guests(20)}; },
      goals: [
      { t: 'The adviser only advises', f: function (w, h) { return (h.obj('VerticalPodAutoscaler', 'api').spec.updatePolicy.updateMode === 'Off'); } },
      { t: 'You read its recommendation', f: function (w, h) { return (h.saw(/recommendation:/)); } },
      { t: 'The requests are near the recommendation', f: function (w, h) { return ((function (c, r) { var a = parseInt(c.resources.requests.cpu, 10), b = parseInt(r.cpu, 10); return /m$/.test(c.resources.requests.cpu) && a >= b * 0.8 && a <= b * 2 && /^\d+Mi$/.test(c.resources.requests.memory) && parseInt(c.resources.requests.memory, 10) <= 256 && c.resources.limits.memory === '256Mi'; })(h.box('api'), h.obj('VerticalPodAutoscaler', 'api').status.recommendation.containerRecommendations[0].target) && h.ready('api')); } }
    ],
      solution: { files: {
      'vpa.yaml': `apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  updatePolicy:
    updateMode: "Off"
`
    }, run: `kubectl apply -f vpa.yaml
sleep 120
kubectl describe vpa api
sed -i 's/cpu: "1"/cpu: 110m/; s/requests:/requests: # measured/; s/memory: 1Gi/memory: 256Mi/' api.yaml
kubectl apply -f api.yaml
kubectl rollout status deployment/api` }
    }
  ],
  quiz: [
    { q: 'A pod asks for 2 CPUs and uses 0.1. What is the damage?', options: ['None', '1.9 CPUs are reserved and paid for, and nobody else can use them for planning', 'The pod gets slower', 'The node crashes'], answer: 1, explain: 'That is why nodes are often "full" and bored at the same time.' },
    { q: 'With which mode do you start with a VPA?', options: ['Off', 'Recreate', 'Always', 'InPlaceOrRecreate'], answer: 0, explain: 'First look at the recommendations for a while.' },
    { q: 'What is new about in-place resizing?', options: ['Nodes can be made larger', 'CPU and memory of a running pod can be changed, usually without a restart', 'Pods can be moved', 'Images get smaller'], answer: 1, explain: 'For a lasting change, the Deployment still has to be adjusted.' }
  ],
  project:
  {
    id: 'right-sizing-p',
    title: 'In the middle of the calculation',
    instructions: `<p>The pod <code>accounts</code> has been calculating the annual accounts for hours. Nobody wants to start again from the beginning, but it is too slow, and the memory is getting tight.</p>
<ol><li>Look at its numbers: <code>kubectl describe pod accounts</code>.</li><li>Raise its CPU request to <code>800m</code>, and memory request and limit to <code>512Mi</code>, <b>without</b> a restart: <code>kubectl patch pod accounts --subresource resize -p '…'</code>.</li><li>Check that it is still the same pod with 0 restarts.</li></ol>`,
    kind: 'ops',
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['{"apiVersion":"v1","kind":"Pod","metadata":{"name":"accounts"},"spec":{"containers":[{"name":"calc","image":"busybox:1.37","command":["sleep","infinity"],"resources":{"requests":{"cpu":"200m","memory":"128Mi"},"limits":{"memory":"128Mi"}}}]}}'], settle: 30}; },
    goals: [
    { t: 'The new numbers apply', f: function (w, h) { return ((function (r) { return r.requests.cpu === '800m' && r.requests.memory === '512Mi' && r.limits.memory === '512Mi'; })(h.obj('Pod', 'accounts').spec.containers[0].resources)); } },
    { t: 'It is still the same pod, without a restart', f: function (w, h) { return (h.obj('Pod', 'accounts').spec.containers[0].resources.requests.cpu === '800m' && w.k8s.restarts(h.obj('Pod', 'accounts')) === 0 && h.ran(/--subresource resize/)); } }
  ],
    solution: { run: `kubectl describe pod accounts
kubectl patch pod accounts --subresource resize -p '{"spec":{"containers":[{"name":"calc","resources":{"requests":{"cpu":"800m","memory":"512Mi"},"limits":{"memory":"512Mi"}}}]}}'
kubectl get pod accounts
kubectl describe pod accounts` }
  }
});
