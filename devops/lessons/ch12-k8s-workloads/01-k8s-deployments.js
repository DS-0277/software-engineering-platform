window.LESSONS.push({
  id: 'k8s-deployments',
  title: 'Deployments and ReplicaSets',
  summary: 'Several copies, repairs without you, and a history you can go back to.',
  sections: [
    {
      heading: 'Three floors',
      html: `
<p>You write a Deployment. It does not create the pods itself, but one floor further down:</p>
<ol><li>The <b>Deployment</b> knows the versions, and how to get from one to the next.</li><li>For each version, it creates a <b>ReplicaSet</b>. That one knows only a number: "three copies of exactly this kind".</li><li>The ReplicaSet creates the <b>pods</b>.</li></ol>
<p>You see it in the names: <code>web-7d4b9c-x2k8p</code> is pod <code>x2k8p</code> of the ReplicaSet <code>web-7d4b9c</code>, and that belongs to the Deployment <code>web</code>.</p>
`
    },
    {
      heading: 'What happens when a server fails',
      html: `
<p>A crashed container is restarted by the kubelet within seconds. A deleted pod is replaced at once. A <b>server that disappears</b> takes longer, because Kubernetes first has to be sure:</p>
<ul><li>after about 40 seconds without a sign of life, the node counts as <code>NotReady</code></li><li>about five minutes later, its pods are created on other nodes</li></ul>
<p>That is why you never run a single copy of something important. With three copies on three servers, two keep working during these minutes.</p>
`
    },
    {
      heading: 'Spread the copies',
      html: `
<p>The scheduler tries to spread copies, but it does not promise it. You can ask for it:</p>
<p>With <code>topology.kubernetes.io/zone</code> instead, the copies are spread over data centres.</p>
`,
      examples: [
        { caption: 'Not all eggs in one basket', noRun: true, lang: 'yaml', code: `spec:
  template:
    spec:
      topologySpreadConstraints:
        - maxSkew: 1                              # at most one copy more than elsewhere
          topologyKey: kubernetes.io/hostname     # counted per server
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: web }` }
      ]
    },
    {
      heading: 'Every change of the template is a version',
      html: `
<p>If you change something in <code>spec.template</code>, for example the image, a setting or a label, a new ReplicaSet comes into being. The old one stays with 0 copies, as a way back. If you change only <code>replicas</code>, there is no new version.</p>
`,
      tip: 'The field <code>revisionHistoryLimit</code> says how many old ReplicaSets are kept. The default of 10 is fine.'
    }
  ],
  exercises: [
    {
      id: 'k8s-deployments-1',
      title: 'Who made whom?',
      instructions: `<p>The website is running with three copies. Find the family, and test it:</p>
<ol><li>Look at Deployment, ReplicaSet and pods in one go: <code>kubectl get deploy,rs,pods</code>.</li><li>Write the name of the ReplicaSet into <code>family.txt</code>.</li><li>Give the website the version <code>2.0.0</code> with <code>kubectl set image deployment/web web=ghcr.io/harbour/web:2.0.0</code>. Look at the ReplicaSets again: there are two now.</li><li>Scale to 4 copies. No third ReplicaSet appears.</li></ol>`,
      kind: 'ops',
      files: {
      'family.txt': `ReplicaSet of version 1.5.0: 
`
    },
      open: ["family.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 3 })], settle: 10}; },
      goals: [
      { t: 'The first ReplicaSet is in the file', f: function (w, h) { return (/web-[a-z0-9]+/.test(h.file('family.txt')) && w.k8s.all('ReplicaSet').some(function (r) { return /web:1\.5\.0/.test(r.spec.template.spec.containers[0].image) && h.file('family.txt').indexOf(r.metadata.name) >= 0; })); } },
      { t: 'Version 2.0.0 is running', f: function (w, h) { return (/2\.0\.0$/.test(h.box('web').image) && h.ready('web')); } },
      { t: 'Four copies, and still only two ReplicaSets', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 4 && h.ready('web') && w.k8s.all('ReplicaSet').filter(function (r) { return /^web-/.test(r.metadata.name); }).length === 2); } }
    ],
      hint: '<code>echo "ReplicaSet of version 1.5.0: NAME" &gt; family.txt</code>, or type it in the editor. The new name appears only after the change, so be sure to note the old one.',
      solution: { run: `kubectl get deploy,rs,pods
kubectl get rs -l app=web -o name > family.txt
kubectl set image deployment/web web=ghcr.io/harbour/web:2.0.0
sleep 15
kubectl get rs
kubectl scale deployment web --replicas=4
sleep 5
kubectl get deploy,rs` }
    }
  ],
  quiz: [
    { q: 'Who creates the pods of a Deployment?', options: ['The Deployment itself', 'The scheduler', 'A ReplicaSet that belongs to the Deployment', 'kubectl'], answer: 2, explain: 'Deployment, ReplicaSet, pods. The scheduler only finds a place for them.' },
    { q: 'You change <code>replicas</code> from 3 to 6. Is there a new ReplicaSet?', options: ['Yes, for every change', 'No, only a change of <code>spec.template</code> creates one', 'Yes, with three pods', 'Only when more than five copies are wanted'], answer: 1, explain: 'The kind of pod is the same, there are just more of them.' },
    { q: 'A server suddenly loses its power. When are its pods running somewhere else?', options: ['Immediately', 'After about five to six minutes, unless something else is set', 'After one day', 'Never'], answer: 1, explain: 'First the node becomes NotReady after about 40 seconds, then Kubernetes waits five minutes more. That is why several copies are needed.' }
  ],
  project:
  {
    id: 'k8s-deployments-p',
    title: 'Survive the loss of a raft',
    instructions: `<p>The website has two copies, and both stand on the same server. <code>web.yaml</code> contains the reason. Change it:</p>
<ol><li><b>3</b> copies.</li><li>Replace the fixed <code>nodeName</code> with a <code>topologySpreadConstraints</code> entry: <code>maxSkew: 1</code>, per <code>kubernetes.io/hostname</code>, <code>whenUnsatisfiable: DoNotSchedule</code>.</li><li>Test it: <code>kubectl get pods -o wide</code> must show three different servers. Then take one out of service with <code>kubectl drain raft-1 --ignore-daemonsets</code>, while the website keeps answering.</li></ol>`,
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
      nodeName: raft-1
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          ports:
            - containerPort: 8080
`,
    'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
`
  },
    open: ["web.yaml"],
    boards: ["cluster","site"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 5 }, manifests: ['web.yaml', 'service.yaml'], settle: 12, ...CAFE.guests(10, '/')}; },
    goals: [
    { t: 'Three copies, no fixed server any more', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 3 && !h.obj('Deployment', 'web').spec.template.spec.nodeName && h.ready('web')); } },
    { t: 'The spread is asked for', f: function (w, h) { return ((h.obj('Deployment', 'web').spec.template.spec.topologySpreadConstraints || []).some(function (t) { return t.maxSkew === 1 && t.topologyKey === 'kubernetes.io/hostname'; })); } },
    { t: 'The copies stand on three different servers', f: function (w, h) { return (h.pods('web').length === 3 && h.pods('web').map(function (p) { return p.spec.nodeName; }).filter(function (n, i, a) { return a.indexOf(n) === i; }).length === 3); } },
    { t: 'One server is out of service, and the website is complete', f: function (w, h) { return (h.ran(/kubectl drain raft-/) && h.ready('web') && h.pods('web').length === 3); } }
  ],
    hint: '<code>topologySpreadConstraints</code> stands in <code>spec.template.spec</code>, beside <code>containers</code>. It needs a <code>labelSelector</code> with the label of the pods.',
    solution: { files: {
    'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: web
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          ports:
            - containerPort: 8080
`
  }, run: `kubectl get pods -o wide
kubectl apply -f web.yaml
sleep 20
kubectl get pods -o wide
kubectl drain raft-1 --ignore-daemonsets
sleep 10
kubectl get pods -o wide` }
  }
});
