window.LESSONS.push({
  id: 'k8s-pods',
  title: 'Pods',
  summary: 'Why Kubernetes does not manage containers but pods, and what sidecars and init containers are for.',
  sections: [
    {
      heading: 'A raft with one or more cabins',
      html: `
<p>A <b>pod</b> is the smallest thing Kubernetes can run: one or more containers that always live together on the same node. They share</p>
<ul><li>the <b>network</b>: one address, and they reach each other over <code>localhost</code></li><li>the <b>volumes</b> you give them</li><li>the <b>fate</b>: they are started together, moved together and removed together</li></ul>
<p>Most pods contain exactly one container. That is the normal case.</p>
`
    },
    {
      heading: 'When a second container makes sense',
      html: `
<ul><li>An <b>init container</b> runs <b>before</b> the others, to the end. For example: wait for the database, or fetch a file. Several of them run one after the other.</li><li>A <b>sidecar</b> runs <b>beside</b> the main container and helps it: it collects logs, renews certificates or takes care of the encryption. In Kubernetes, that is an init container with <code>restartPolicy: Always</code>. It starts before the main program and ends after it.</li></ul>
`,
      examples: [
        { caption: 'Wait first, then the program with a helper beside it', noRun: true, lang: 'yaml', code: `spec:
  initContainers:
    - name: wait-for-db
      image: busybox:1.37
      command: ["sh", "-c", "until nslookup db; do sleep 1; done"]
    - name: log-helper
      image: busybox:1.37
      restartPolicy: Always          # this makes it a sidecar
      command: ["sh", "-c", "tail -F /logs/orders.log"]
      volumeMounts:
        - { name: logs, mountPath: /logs }
  containers:
    - name: api
      image: ghcr.io/harbour/api:1.5.0
      volumeMounts:
        - { name: logs, mountPath: /logs }
  volumes:
    - name: logs
      emptyDir: {}` }
      ]
    },
    {
      heading: 'What does not belong together',
      html: `
<p>API and database in one pod? Then you could never have three copies of the API without also having three databases, and each update of the API would restart the database. Ask: <b>must they stand on the same machine to work at all?</b> If not, they are two pods.</p>
`
    },
    {
      heading: 'Pods are mortal',
      html: `
<p>A pod is never repaired or moved. If its node fails, it is gone, and a <b>new</b> one with a new name and a new address is created elsewhere. Therefore you almost never create pods directly. You create a Deployment, and it creates pods.</p>
`,
      tip: '<code>kubectl run</code> creates a bare pod. That is right for quick experiments with <code>--rm</code>, and wrong for everything that should still be there tomorrow.'
    }
  ],
  exercises: [
    {
      id: 'k8s-pods-1',
      title: 'A helper on board',
      instructions: `<p>The pod <code>orders</code> writes its orders into a file, and nobody sees them: <code>kubectl logs orders</code> is empty. Extend <code>orders.yaml</code>:</p>
<ol><li>A shared volume <code>logs</code> of the kind <code>emptyDir</code>, mounted at <code>/logs</code> in both containers.</li><li>A sidecar <code>log-helper</code> with the image <code>busybox:1.37</code>, an init container with <code>restartPolicy: Always</code>. Its command prints the file: <code>while true; do tail -n 1 /logs/orders.log; sleep 5; done</code>.</li><li>Remove the old pod, and apply the file. <code>kubectl logs orders -c log-helper</code> must show orders.</li></ol>`,
      kind: 'ops',
      files: {
      'orders.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: orders
spec:
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "while true; do echo one more cinnamon bun >> /logs/orders.log; sleep 5; done"]
`
    },
      open: ["orders.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 2 }}; },
      run: `kubectl apply -f orders.yaml
sleep 5`,
      goals: [
      { t: 'The pod has a sidecar', f: function (w, h) { return ((h.obj('Pod', 'orders').spec.initContainers || []).some(function (c) { return c.name === 'log-helper' && c.restartPolicy === 'Always'; })); } },
      { t: 'Both containers share the volume', f: function (w, h) { return ((h.obj('Pod', 'orders').spec.volumes || []).some(function (v) { return v.name === 'logs' && v.emptyDir; }) && (h.obj('Pod', 'orders').spec.containers[0].volumeMounts || []).some(function (m) { return m.name === 'logs' && m.mountPath === '/logs'; })); } },
      { t: 'The helper shows the orders', f: function (w, h) { return (/cinnamon bun/.test(h.sh('kubectl logs orders -c log-helper').out)); } }
    ],
      hint: 'The containers of an existing pod cannot be changed. So first <code>kubectl delete pod orders</code>, then <code>kubectl apply -f orders.yaml</code>.',
      solution: { files: {
      'orders.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: orders
spec:
  initContainers:
    - name: log-helper
      image: busybox:1.37
      restartPolicy: Always
      command: ["sh", "-c", "while true; do tail -n 1 /logs/orders.log; sleep 5; done"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "while true; do echo one more cinnamon bun >> /logs/orders.log; sleep 5; done"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  volumes:
    - name: logs
      emptyDir: {}
`
    }, run: `kubectl delete pod orders
kubectl apply -f orders.yaml
sleep 20
kubectl get pod orders
kubectl logs orders -c log-helper` }
    }
  ],
  quiz: [
    { q: 'How do two containers in the same pod reach each other?', options: ['Through a Service', 'Over <code>localhost</code>, because they share the network', 'Not at all', 'Through the API server'], answer: 1, explain: 'That also means that they cannot both listen on the same port.' },
    { q: 'What is an init container good for?', options: ['It runs forever and collects logs', 'It does something to the end before the main container starts', 'It replaces the main container', 'It builds the image'], answer: 1, explain: 'For example waiting for the database.' },
    { q: 'Why should the API and the database not be in one pod?', options: ['Two containers per pod are forbidden', 'It would be slower', 'They could not be scaled and updated separately', 'Databases need no containers'], answer: 2, explain: 'They can work on different machines, so they are two pods.' }
  ],
  project:
  {
    id: 'k8s-pods-p',
    title: 'First wait, then open',
    instructions: `<p>The API starts faster than the database and then writes errors into its log. Write <code>api-pod.yaml</code> with a pod <code>api</code>:</p>
<ol><li>An init container <code>wait-for-db</code> (<code>busybox:1.37</code>) waits until the name <code>db</code> is known: <code>until nslookup db; do sleep 1; done</code>.</li><li>The main container <code>api</code> is <code>ghcr.io/harbour/api:1.5.0</code> with <code>DATABASE_URL=postgres://postgres:sesame@db/postgres</code>.</li><li>Apply it and look: the pod waits with <code>Init:0/1</code>. Only then create the Service for the database: <code>kubectl apply -f db.yaml</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'api-pod.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: api
`,
    'db.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: db
  labels:
    app: db
spec:
  containers:
    - name: db
      image: postgres:18
      env:
        - name: POSTGRES_PASSWORD
          value: sesame
---
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  selector:
    app: db
  ports:
    - port: 5432
`
  },
    open: ["api-pod.yaml","db.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 2 }}; },
    goals: [
    { t: 'You saw the pod waiting', f: function (w, h) { return (h.saw(/Init:0\/1/)); } },
    { t: 'The init container has finished its work', f: function (w, h) { return ((h.obj('Pod', 'api').spec.initContainers || []).some(function (c) { return c.name === 'wait-for-db'; }) && /1\/1\s+Running/.test(h.sh('kubectl get pod api').out)); } },
    { t: 'The API reaches the database', f: function (w, h) { return (/Flat white/.test(h.sh('kubectl exec api -- wget -qO- http://localhost:3000/menu').out)); } }
  ],
    hint: '<code>initContainers</code> stands on the same level as <code>containers</code>. Watch with <code>kubectl get pods</code> before and after <code>kubectl apply -f db.yaml</code>.',
    solution: { files: {
    'api-pod.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: api
  labels:
    app: api
spec:
  initContainers:
    - name: wait-for-db
      image: busybox:1.37
      command: ["sh", "-c", "until nslookup db; do sleep 1; done"]
  containers:
    - name: api
      image: ghcr.io/harbour/api:1.5.0
      env:
        - name: DATABASE_URL
          value: postgres://postgres:sesame@db/postgres
`
  }, run: `kubectl apply -f api-pod.yaml
sleep 5
kubectl get pods
kubectl apply -f db.yaml
sleep 15
kubectl get pods
kubectl exec api -- wget -qO- http://localhost:3000/menu` }
  }
});
