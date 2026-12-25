window.LESSONS.push({
  id: 'requests-limits',
  title: 'Requests and limits',
  summary: 'Two numbers per resource that decide about placing, throttling and who has to go first.',
  sections: [
    {
      heading: 'What a pod asks for, and what it may take',
      html: `
<p>For CPU and memory, each container can name two numbers:</p>
<ul><li><b><code>requests</code></b>: "This much I need." The scheduler looks for a node that still has this much <b>free to give away</b>, and reserves it.</li><li><b><code>limits</code></b>: "More than this I must not take."</li></ul>
<p>The scheduler counts with the <b>requests</b>, not with what is really used. A node can be "full" although it is bored. And another one can be hopelessly overloaded because nobody told the scheduler what the pods need.</p>
`,
      examples: [
        { caption: 'A quarter of a CPU, 256 MiB of memory', noRun: true, lang: 'yaml', code: `resources:
  requests:
    cpu: 250m          # 250 thousandths of a CPU
    memory: 256Mi
  limits:
    memory: 256Mi      # more, and the container is killed` }
      ]
    },
    {
      heading: 'Too much CPU and too much memory are different things',
      html: `
<div class="tbl"><table><tr><th></th><th>CPU</th><th>Memory</th></tr><tr><td>Over the limit</td><td><b>Throttled</b>: it gets slower</td><td><b>Killed</b>: OOMKilled, exit code 137</td></tr><tr><td>Too little on the node</td><td>Everybody gets a share, in proportion to their requests</td><td>Pods are <b>evicted</b> from the node</td></tr></table></div>
<p>So for memory, set request and limit to the <b>same</b> value: no surprises. For CPU, many teams set only a request and <b>no limit</b>. Then a pod may use idle CPU for a moment, and in a rush everybody still gets their share.</p>
`
    },
    {
      heading: 'Who has to go first?',
      html: `
<p>When a node runs out of memory, Kubernetes throws pods out. From the two numbers, it derives a class:</p>
<ol><li><b>BestEffort</b>: no numbers at all. They go <b>first</b>.</li><li><b>Burstable</b>: requests, but smaller than the limits. They go when they use more than they asked for.</li><li><b>Guaranteed</b>: requests equal to limits, for CPU <b>and</b> memory. They go <b>last</b>.</li></ol>
`,
      tip: '<code>kubectl top pods</code> shows what is really used. As a start, take the usual use for the CPU request, and the highest observed memory use plus about 20 % for the memory.'
    },
    {
      heading: 'Rules for a whole namespace',
      html: `
<p>Two objects help, so that nobody forgets the numbers or takes everything:</p>
<ul><li><b>LimitRange</b>: default values for containers that name none</li><li><b>ResourceQuota</b>: an upper limit for the whole namespace. As soon as one exists for CPU, every pod <b>must</b> name a request</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'requests-limits-1',
      title: 'Weigh the crates',
      instructions: `<p>The API runs without any numbers. Give it sensible ones:</p>
<ol><li>Look at what it uses: <code>kubectl top pods</code>. Which class does it have? <code>kubectl describe pod -l app=api</code>, the line <code>QoS Class</code>.</li><li>Add to <code>api.yaml</code>: CPU request <code>100m</code>, memory request and limit both <code>128Mi</code>, no CPU limit.</li><li>Apply it. Then look at <code>kubectl describe node raft-1</code>: now something is reserved there.</li></ol>`,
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
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, 'api.yaml', '{"apiVersion":"v1","kind":"Service","metadata":{"name":"api"},"spec":{"type":"LoadBalancer","selector":{"app":"api"},"ports":[{"port":80,"targetPort":3000}]}}'], settle: 20, ...CAFE.guests(20)}; },
      goals: [
      { t: 'You measured before you decided', f: function (w, h) { return (h.ran(/kubectl top po/) && h.saw(/BestEffort/)); } },
      { t: 'The numbers are set', f: function (w, h) { return (h.box('api').resources.requests.cpu === '100m' && h.box('api').resources.requests.memory === '128Mi' && h.box('api').resources.limits.memory === '128Mi' && h.ready('api')); } },
      { t: 'No CPU limit', f: function (w, h) { return (!!h.box('api').resources.requests && !(h.box('api').resources.limits || {}).cpu); } }
    ],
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
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 128Mi
`
    }, run: `kubectl top pods
kubectl describe pod -l app=api
kubectl apply -f api.yaml
kubectl rollout status deployment/api
kubectl describe node raft-1` }
    }
  ],
  quiz: [
    { q: 'A node has 4 CPUs. The pods on it ask for 3.8 together, but use only 0.5. A new pod asks for 0.5. Does it fit?', options: ['Yes, there is plenty of room', 'No, the scheduler counts with the requests', 'Only at night', 'Yes, if it has no limit'], answer: 1, explain: 'Too large requests waste money. That is why they should be measured.' },
    { q: 'A container exceeds its memory limit. What happens?', options: ['It gets slower', 'It is killed, and restarted', 'It gets more', 'The node is restarted'], answer: 1, explain: 'Memory cannot be throttled. CPU can.' },
    { q: 'Which pods are thrown out first when a node runs out of memory?', options: ['Those without requests and limits', 'The largest ones', 'The oldest ones', 'Those with the most replicas'], answer: 0, explain: 'BestEffort first, Guaranteed last.' }
  ],
  project:
  {
    id: 'requests-limits-p',
    title: 'Rules for the apprentices',
    instructions: `<p>The namespace <code>apprentices</code> is meant for practising. Nobody there should be able to take the whole cluster by accident. Write <code>rules.yaml</code>:</p>
<ol><li>A <b>LimitRange</b> <code>defaults</code> for containers: <code>defaultRequest</code> 50m CPU and 64Mi memory, <code>default</code> (the limit) 128Mi memory.</li><li>A <b>ResourceQuota</b> <code>share</code>: at most <code>requests.cpu: 500m</code> and <code>pods: "5"</code>.</li><li>Apply both, and test: create a Deployment there with 20 copies: <code>kubectl create deployment toy --image=busybox:1.37 --replicas=20 -n apprentices -- sleep infinity</code>. How many come into being, and what do the events say?</li></ol>`,
    kind: 'ops',
    files: {
    'rules.yaml': `
`
  },
    open: ["rules.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['apprentices'] }}; },
    goals: [
    { t: 'Containers get default values', f: function (w, h) { return ((function (l) { return l.defaultRequest.cpu === '50m' && l.defaultRequest.memory === '64Mi' && l.default.memory === '128Mi'; })(h.obj('LimitRange', 'defaults', 'apprentices').spec.limits[0])); } },
    { t: 'The share is limited', f: function (w, h) { return (h.obj('ResourceQuota', 'share', 'apprentices').spec.hard['requests.cpu'] === '500m' && String(h.obj('ResourceQuota', 'share', 'apprentices').spec.hard.pods) === '5'); } },
    { t: 'Of twenty, only five came', f: function (w, h) { return (h.pods('toy', 'apprentices').length === 5 && h.obj('Deployment', 'toy', 'apprentices').spec.replicas === 20); } },
    { t: 'You read why', f: function (w, h) { return (h.saw(/exceeded quota/)); } }
  ],
    hint: '<code>kubectl get events -n apprentices</code>. Do not forget <code>namespace: apprentices</code> in both objects.',
    solution: { files: {
    'rules.yaml': `apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: apprentices
spec:
  limits:
    - type: Container
      defaultRequest:
        cpu: 50m
        memory: 64Mi
      default:
        memory: 128Mi
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: share
  namespace: apprentices
spec:
  hard:
    requests.cpu: 500m
    pods: "5"
`
  }, run: `kubectl apply -f rules.yaml
kubectl create deployment toy --image=busybox:1.37 --replicas=20 -n apprentices -- sleep infinity
sleep 8
kubectl get deploy,pods -n apprentices
kubectl get events -n apprentices` }
  }
});
