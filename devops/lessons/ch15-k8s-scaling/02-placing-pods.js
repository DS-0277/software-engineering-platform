window.LESSONS.push({
  id: 'placing-pods',
  title: 'Choosing where pods run',
  summary: 'Attract, repel, spread: three tools, and which one fits when.',
  sections: [
    {
      heading: 'The scheduler asks two questions',
      html: `
<p>For every new pod: <b>Which nodes are possible at all?</b> Those without enough room, or with a rule against it, drop out. <b>Which of the rest is the best?</b> The one with points for free space, for wishes, for spreading.</p>
<p>You can influence both. There are three tools:</p>
`
    },
    {
      heading: '1. Attract: nodeSelector and affinity',
      html: `
<p>"This pod wants to go to nodes with an SSD":</p>
<p><code>affinity</code> can say the same more finely: <code>required…</code> for "must", <code>preferred…</code> for "if possible". There is also <code>podAffinity</code>: "close to the cache", and <code>podAntiAffinity</code>: "not next to one of my kind".</p>
`,
      examples: [
        { caption: 'A label on the node, a wish in the pod', noRun: true, lang: 'yaml', code: `# kubectl label node raft-3 disk=ssd
spec:
  nodeSelector:
    disk: ssd               # must: otherwise it stays Pending` }
      ]
    },
    {
      heading: '2. Repel: taints and tolerations',
      html: `
<p>Some nodes are expensive or special: with a GPU, or reserved for databases. A <b>taint</b> keeps everybody away who does not bring a permission, a <b>toleration</b>:</p>
<div class="tbl"><table><tr><th>Effect</th><th>Meaning</th></tr><tr><td><code>NoSchedule</code></td><td>No new ones without a permission</td></tr><tr><td><code>PreferNoSchedule</code></td><td>Better not</td></tr><tr><td><code>NoExecute</code></td><td>Those already there have to go too</td></tr></table></div>
<p>A toleration is only a <b>permission</b>, not a wish. Whoever wants to be sure that a pod runs on the special node, and only there, needs <b>both</b>: taint with toleration <b>and</b> nodeSelector.</p>
`,
      examples: [
        { caption: 'Only with an invitation', noRun: true, lang: 'yaml', code: `# kubectl taint nodes raft-3 oven=yes:NoSchedule
spec:
  tolerations:
    - key: oven
      value: "yes"
      effect: NoSchedule` }
      ]
    },
    {
      heading: '3. Spread',
      html: `
<p>With <code>topologySpreadConstraints</code> you spread copies evenly, over nodes or over data centres (<b>zones</b>). You know them from lesson 12.1. For almost all cases, that is better than <code>podAntiAffinity</code>.</p>
`,
      tip: 'Every rule makes it harder for the scheduler. With a few "musts" too many, a pod does not fit anywhere. Use "if possible" as long as nothing bad happens otherwise.'
    }
  ],
  exercises: [
    {
      id: 'placing-pods-1',
      title: 'The raft with the oven',
      instructions: `<p><code>raft-3</code> has a GPU, expensive as gold. In the harbour, it is called "the oven". Only the pod that recognises pictures of cakes needs it.</p>
<ol><li>Give <code>raft-3</code> the label <code>oven=yes</code>, and the taint <code>oven=yes:NoSchedule</code>.</li><li>Change <code>cakes.yaml</code> so that <code>cakes</code> <b>may</b> and <b>must</b> run there.</li><li>Restart the website: <code>kubectl rollout restart deployment/web</code>. None of its pods may end up on <code>raft-3</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'cakes.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: cakes
spec:
  replicas: 2
  selector:
    matchLabels:
      app: cakes
  template:
    metadata:
      labels:
        app: cakes
    spec:
      containers:
        - name: cakes
          image: busybox:1.37
          command: ["sleep", "infinity"]
`
    },
      open: ["cakes.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 6 }), 'cakes.yaml'], settle: 12}; },
      goals: [
      { t: 'raft-3 is marked, and keeps others away', f: function (w, h) { return (h.obj('Node', 'raft-3', '').metadata.labels.oven === 'yes' && (h.obj('Node', 'raft-3', '').spec.taints || []).some(function (t) { return t.key === 'oven' && t.effect === 'NoSchedule'; })); } },
      { t: 'cakes runs on raft-3, and only there', f: function (w, h) { return (h.ready('cakes') && h.pods('cakes').every(function (p) { return p.spec.nodeName === 'raft-3'; }) && !!h.obj('Deployment', 'cakes').spec.template.spec.tolerations); } },
      { t: 'The website is no longer there', f: function (w, h) { return (h.ready('web') && h.pods('web').every(function (p) { return p.spec.nodeName !== 'raft-3'; })); } }
    ],
      hint: '<code>kubectl label node raft-3 oven=yes</code>, <code>kubectl taint nodes raft-3 oven=yes:NoSchedule</code>. In the pod: <code>nodeSelector</code> and <code>tolerations</code>.',
      solution: { files: {
      'cakes.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: cakes
spec:
  replicas: 2
  selector:
    matchLabels:
      app: cakes
  template:
    metadata:
      labels:
        app: cakes
    spec:
      nodeSelector:
        oven: "yes"
      tolerations:
        - key: oven
          value: "yes"
          effect: NoSchedule
      containers:
        - name: cakes
          image: busybox:1.37
          command: ["sleep", "infinity"]
`
    }, run: `kubectl label node raft-3 oven=yes
kubectl taint nodes raft-3 oven=yes:NoSchedule
kubectl apply -f cakes.yaml
kubectl rollout status deployment/cakes
kubectl rollout restart deployment/web
sleep 40
kubectl get pods -o wide` }
    }
  ],
  quiz: [
    { q: 'A pod has a toleration for the taint of the GPU node. Does it run there for certain?', options: ['Yes', 'No, it only may. For "must", a nodeSelector or affinity is needed as well', 'Only when the GPU is free', 'Only with a limit'], answer: 1, explain: 'The taint keeps others away, the selector attracts.' },
    { q: 'Which effect also drives away pods that are already running?', options: ['NoSchedule', 'PreferNoSchedule', 'NoExecute', 'NoNetwork'], answer: 2, explain: 'It is also what Kubernetes uses when a node has failed.' },
    { q: 'You want six copies to be spread evenly over three data centres. What do you use?', options: ['nodeSelector', 'A taint in each data centre', 'topologySpreadConstraints with <code>topology.kubernetes.io/zone</code>', 'Three Deployments'], answer: 2, explain: 'If one data centre fails, four of six copies are still there.' }
  ],
  project:
  {
    id: 'placing-pods-p',
    title: 'Three data centres',
    instructions: `<p>The nodes are in three zones: <code>kubectl get nodes -L topology.kubernetes.io/zone</code>. Bring the API into order, so that the failure of a whole data centre does no harm:</p>
<ol><li><b>6</b> copies, spread over the zones, <code>maxSkew: 1</code>, "must".</li><li>In addition, "if possible" not two on the same node (<code>kubernetes.io/hostname</code>, <code>ScheduleAnyway</code>).</li><li>Apply it, and check with <code>kubectl get pods -o wide</code>: two per zone.</li></ol>`,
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
              value: postgres://db/postgres
          ports:
            - containerPort: 3000
`
  },
    open: ["api.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 7 }, manifests: ['api.yaml'], settle: 12}; },
    goals: [
    { t: 'Two rules, one must and one if possible', f: function (w, h) { return ((function (T) { return T.some(function (t) { return t.topologyKey === 'topology.kubernetes.io/zone' && t.maxSkew === 1 && t.whenUnsatisfiable === 'DoNotSchedule'; }) && T.some(function (t) { return t.topologyKey === 'kubernetes.io/hostname' && t.whenUnsatisfiable === 'ScheduleAnyway'; }); })(h.obj('Deployment', 'api').spec.template.spec.topologySpreadConstraints)); } },
    { t: 'Two copies in each zone', f: function (w, h) { return ((function (P) { var z = {}; P.forEach(function (p) { var n = h.obj('Node', p.spec.nodeName, ''), q = n.metadata.labels['topology.kubernetes.io/zone']; z[q] = (z[q] || 0) + 1; }); return P.length === 6 && Object.keys(z).length === 3 && Object.keys(z).every(function (q) { return z[q] === 2; }); })(h.pods('api'))); } },
    { t: 'All are ready', f: function (w, h) { return (h.obj('Deployment', 'api').spec.replicas === 6 && h.ready('api')); } }
  ],
    hint: 'If old pods still influence the counting, one more <code>kubectl rollout restart deployment/api</code> helps.',
    solution: { files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 6
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: api
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: api
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://db/postgres
          ports:
            - containerPort: 3000
`
  }, run: `kubectl get nodes -L topology.kubernetes.io/zone
kubectl apply -f api.yaml
kubectl rollout status deployment/api
kubectl delete pod -l app=api
sleep 15
kubectl get pods -o wide` }
  }
});
