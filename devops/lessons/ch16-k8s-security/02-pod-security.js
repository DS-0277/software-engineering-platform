window.LESSONS.push({
  id: 'pod-security',
  title: 'Safer pods',
  summary: 'A pod needs far fewer powers than it gets by default. Take them away before somebody else uses them.',
  sections: [
    {
      heading: 'What if somebody gets in?',
      html: `
<p>Assume an attacker has found a hole in the website and can run commands in the container. How bad is it? That depends on what the container may do. In lesson 9.6 you hardened containers for Docker. In Kubernetes, the same goes into the <b><code>securityContext</code></b>:</p>
`,
      examples: [
        { caption: 'Five lines that almost every program can live with', noRun: true, lang: 'yaml', code: `spec:
  securityContext:
    runAsNonRoot: true                # refuse to start as root
    seccompProfile:
      type: RuntimeDefault            # block rare system calls
  containers:
    - name: web
      securityContext:
        allowPrivilegeEscalation: false   # no way up
        readOnlyRootFilesystem: true      # nothing can be planted
        capabilities:
          drop: [ALL]                     # none of root's special powers` }
      ]
    },
    {
      heading: 'Four settings that open the door',
      html: `
<div class="tbl"><table><tr><th>Setting</th><th>What it means</th></tr><tr><td><code>privileged: true</code></td><td>The container is as powerful as root on the node</td></tr><tr><td><code>hostPath</code></td><td>A folder of the <b>node</b> in the pod. With <code>/</code>, everything</td></tr><tr><td><code>hostPID</code>, <code>hostNetwork</code></td><td>See the processes, or the network, of the node</td></tr><tr><td><code>capabilities: add: [SYS_ADMIN]</code></td><td>Almost the same as privileged</td></tr></table></div>
<p>Some system tools need them, for example network plug-ins. A café website never does.</p>
`
    },
    {
      heading: 'Three levels, one label',
      html: `
<p>Nobody wants to check every pod by hand. The cluster does it itself, with the <b>Pod Security Standards</b>:</p>
<ul><li><b><code>privileged</code></b>: Everything is allowed. For system namespaces.</li><li><b><code>baseline</code></b>: The four doors above are shut. Most ordinary pods pass.</li><li><b><code>restricted</code></b>: The full list from above is <b>required</b>.</li></ul>
<p>You choose with labels on the namespace. There are three ways of reacting: <code>enforce</code> refuses, <code>warn</code> shows a warning, <code>audit</code> writes it into the log.</p>
`,
      examples: [
        { caption: 'First warn, then enforce', noRun: true, lang: 'bash', code: `kubectl label namespace cafe pod-security.kubernetes.io/warn=restricted
kubectl label namespace cafe pod-security.kubernetes.io/enforce=baseline` }
      ],
      tip: 'Watch out: <code>enforce</code> checks <b>pods</b>, not Deployments. <code>kubectl apply</code> of a Deployment succeeds, and then no pods come. The reason is in the events of the ReplicaSet.'
    },
    {
      heading: 'User namespaces: root that is none',
      html: `
<p>Since Kubernetes 1.36, a further protection is finished: with <b><code>hostUsers: false</code></b>, the pod gets its own numbering of users. "root" in the container is then an unimportant user on the node. Whoever breaks out has nothing there. The program notices nothing of it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'pod-security-1',
      title: 'Harden the API',
      instructions: `<p>The API should be able to run in a <code>restricted</code> namespace too. But it has two peculiarities:</p>
<ul><li>Its image names its user by <b>name</b> (<code>node</code>), not by number.</li><li>With <code>readOnlyRootFilesystem: true</code> it still needs a place for temporary files: <code>/tmp</code> as an <code>emptyDir</code>.</li></ul>
<ol><li>Extend <code>api.yaml</code> with everything <code>restricted</code> requires, plus <code>readOnlyRootFilesystem</code> and <code>automountServiceAccountToken: false</code>.</li><li>Apply it. If the pods do not start, <code>kubectl describe pod</code> tells you why.</li></ol>`,
      kind: 'ops',
      files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: cafe
spec:
  replicas: 1
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.3.0
          env:
            - {name: DATABASE_URL, value: "postgres://postgres:sesame@db.default/postgres"}
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, { apiVersion: 'v1', kind: 'Namespace', metadata: { name: 'cafe', labels: { 'pod-security.kubernetes.io/enforce': 'restricted' } } }], settle: 15}; },
      goals: [
      { t: 'The API is running in the strict namespace', f: function (w, h) { return (h.ready('api', 'cafe')); } },
      { t: 'As user 1000', f: function (w, h) { return ((h.spec('api', 'cafe').securityContext || {}).runAsUser === 1000 || (h.box('api', 'cafe').securityContext || {}).runAsUser === 1000); } },
      { t: 'Nothing can be planted, but /tmp is writable', f: function (w, h) { return (h.box('api', 'cafe').securityContext.readOnlyRootFilesystem === true && h.box('api', 'cafe').volumeMounts.some(m => m.mountPath === '/tmp')); } },
      { t: 'No token in the pod', f: function (w, h) { return (h.spec('api', 'cafe').automountServiceAccountToken === false); } }
    ],
      hint: 'Without a number, the kubelet cannot know whether <code>node</code> is perhaps root. <code>runAsUser: 1000</code> tells it.',
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: cafe
spec:
  replicas: 1
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.3.0
          env:
            - {name: DATABASE_URL, value: "postgres://postgres:sesame@db.default/postgres"}
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: [ALL]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}
`
    }, run: `kubectl apply -f api.yaml
kubectl rollout status deployment/api -n cafe
kubectl exec deploy/api -n cafe -- id` }
    }
  ],
  quiz: [
    { q: 'A namespace is set to <code>enforce=restricted</code>. <code>kubectl apply</code> of a Deployment succeeds, but no pods appear. Why?', options: ['The Deployment is broken', 'The check applies to pods, and the ReplicaSet may not create any', 'The cluster is full', 'You have to wait a day'], answer: 1, explain: '<code>kubectl get events</code> shows the list of violations.' },
    { q: 'What does <code>privileged: true</code> mean?', options: ['The pod gets more CPU', 'The pod is started first', 'The container is practically root on the node', 'The pod may read Secrets'], answer: 2, explain: 'There is hardly a reason for it, except for system tools.' },
    { q: 'How do you make a namespace with old applications stricter without an outage?', options: ['Set enforce=restricted at once', 'First use warn and audit, repair what they report, then enforce', 'Delete everything and start again', 'Never change it'], answer: 1, explain: 'Existing pods would keep running, but would not come back after a restart.' }
  ],
  project:
  {
    id: 'pod-security-p',
    title: 'Inspect the old store room',
    instructions: `<p>In the namespace <code>storeroom</code>, three Deployments have been running for years: <code>shelf</code>, <code>scale</code> and <code>lamp</code>. Before the rules get stricter, you want to know who would fail.</p>
<ol><li>Set <code>warn=baseline</code> and look: a <b>dry run</b> shows warnings for running pods: <code>kubectl label --dry-run=server --overwrite ns storeroom pod-security.kubernetes.io/enforce=baseline</code>.</li><li>Two of the three have doors open that they do not need. Remove these settings (<code>kubectl edit</code> does not work here: change <code>storeroom.yaml</code>).</li><li>Then switch on <code>enforce=baseline</code>, restart all three, and make sure that they are running.</li></ol>`,
    kind: 'ops',
    files: {
    'storeroom.yaml': `apiVersion: apps/v1
kind: Deployment
metadata: {name: shelf, namespace: storeroom}
spec:
  selector:
    matchLabels: {app: shelf}
  template:
    metadata:
      labels: {app: shelf}
    spec:
      containers:
        - name: shelf
          image: busybox:1.37
          command: [sleep, infinity]
          securityContext:
            privileged: true
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: scale, namespace: storeroom}
spec:
  selector:
    matchLabels: {app: scale}
  template:
    metadata:
      labels: {app: scale}
    spec:
      containers:
        - name: scale
          image: busybox:1.37
          command: [sleep, infinity]
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: lamp, namespace: storeroom}
spec:
  selector:
    matchLabels: {app: lamp}
  template:
    metadata:
      labels: {app: lamp}
    spec:
      hostNetwork: true
      containers:
        - name: lamp
          image: busybox:1.37
          command: [sleep, infinity]
`
  },
    open: ["storeroom.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['storeroom'] }, manifests: ['storeroom.yaml'], settle: 15}; },
    goals: [
    { t: 'No more privileged container', f: function (w, h) { return (!(h.box('shelf', 'storeroom').securityContext || {}).privileged); } },
    { t: 'No pod in the network of the node', f: function (w, h) { return (!h.spec('lamp', 'storeroom').hostNetwork); } },
    { t: 'The rule is on', f: function (w, h) { return (h.obj('Namespace', 'storeroom', '').metadata.labels['pod-security.kubernetes.io/enforce'] === 'baseline'); } },
    { t: 'And all three run under it', f: function (w, h) { return (['shelf', 'scale', 'lamp'].every(n => h.ready(n, 'storeroom')) && !h.spec('lamp', 'storeroom').hostNetwork && !!h.obj('Namespace', 'storeroom', '').metadata.labels['pod-security.kubernetes.io/enforce'] && h.ran(/rollout restart/)); } }
  ],
    solution: { run: `kubectl label --dry-run=server --overwrite ns storeroom pod-security.kubernetes.io/enforce=baseline
sed -i '/privileged: true/d; /hostNetwork: true/d; /securityContext:$/d' storeroom.yaml
kubectl apply -f storeroom.yaml
kubectl label --overwrite ns storeroom pod-security.kubernetes.io/enforce=baseline
kubectl rollout restart deployment -n storeroom
sleep 50
kubectl get pods -n storeroom` }
  }
});
