window.LESSONS.push({
  id: 'k8s-statefulsets',
  title: 'StatefulSets',
  summary: 'Names that stay, an order at the start, and a disk of its own for every copy.',
  sections: [
    {
      heading: 'When the copies are not all the same',
      html: `
<p>The pods of a Deployment are interchangeable, like cups from one set. With a database, it is different. The first one is the leader, the others copy from it, and each has <b>its own data</b>. Copy 1 must not come back with the disk of copy 2.</p>
<p>A <b>StatefulSet</b> gives each pod a fixed berth:</p>
<ul><li><b>A name that stays:</b> <code>db-0</code>, <code>db-1</code>, <code>db-2</code>. If <code>db-1</code> fails, a new <code>db-1</code> comes.</li><li><b>An address that stays:</b> <code>db-1.db</code> always leads there. That needs a Service without its own address, called <b>headless</b> (<code>clusterIP: None</code>).</li><li><b>A disk that stays:</b> each number has its own PersistentVolumeClaim, <code>data-db-1</code>. The new <code>db-1</code> finds exactly its old data.</li><li><b>An order:</b> <code>db-0</code> must be ready before <code>db-1</code> starts. Updates go backwards, from the last to the first.</li></ul>
`,
      examples: [
        { caption: 'The skeleton of a StatefulSet', noRun: true, lang: 'yaml', code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db                # the headless Service
  replicas: 3
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: postgres
          image: postgres:18
          volumeMounts:
            - { name: data, mountPath: /var/lib/postgresql }
  volumeClaimTemplates:          # one disk per number
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests: { storage: 10Gi }` }
      ]
    },
    {
      heading: 'What it does not do for you',
      html: `
<p>A StatefulSet gives names, order and disks. It knows <b>nothing about databases</b>. Three PostgreSQL pods are at first three separate, empty databases that know nothing of each other. The copying, choosing a new leader and making backups are done by an <b>operator</b>, for example CloudNativePG (lessons 14.5 and 17.6).</p>
`,
      tip: 'If you scale down a StatefulSet, the disks stay. That is meant as protection. But they also keep costing money until you delete the claims yourself.'
    }
  ],
  exercises: [
    {
      id: 'k8s-statefulsets-1',
      title: 'A database with a memory',
      instructions: `<p>Turn the database of the café into a StatefulSet. In <code>db.yaml</code>, the Service and the skeleton are ready, three things are missing:</p>
<ol><li><code>serviceName: db</code></li><li>The mount: <code>data</code> at <code>/var/lib/postgresql</code></li><li>A <code>volumeClaimTemplates</code> entry <code>data</code> with 1Gi and <code>ReadWriteOnce</code></li></ol>
<p>Then prove that it remembers: create a table <code>orders</code> with one row, delete the pod <code>db-0</code>, and read the row again.</p>`,
      kind: 'ops',
      files: {
      'db.yaml': `apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  replicas: 1
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              value: sesame
          ports:
            - containerPort: 5432
`
    },
      open: ["db.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'The StatefulSet is running with its own disk', f: function (w, h) { return (h.obj('StatefulSet', 'db').spec.serviceName === 'db' && h.obj('PersistentVolumeClaim', 'data-db-0').status.phase === 'Bound' && h.ready('db', 'default', 'StatefulSet')); } },
      { t: 'You deleted the pod', f: function (w, h) { return (h.ran(/kubectl delete (pods?|po)[\/ ]db-0/)); } },
      { t: 'The new pod still knows the order', f: function (w, h) { return (h.ran(/kubectl delete (pods?|po)[\/ ]db-0/) && h.sh('kubectl exec db-0 -- psql -U postgres -c "SELECT * FROM orders"').code === 0 && !/0 rows/.test(h.sh('kubectl exec db-0 -- psql -U postgres -c "SELECT * FROM orders"').out)); } }
    ],
      hint: '<code>kubectl exec db-0 -- psql -U postgres -c "CREATE TABLE orders (item text)"</code>, and then an <code>INSERT INTO orders VALUES (\'Cinnamon bun\')</code>.',
      solution: { files: {
      'db.yaml': `apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              value: sesame
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 1Gi
`
    }, run: `kubectl apply -f db.yaml
sleep 12
kubectl exec db-0 -- psql -U postgres -c "CREATE TABLE orders (item text)"
kubectl exec db-0 -- psql -U postgres -c "INSERT INTO orders VALUES ('Cinnamon bun')"
kubectl delete pod db-0
sleep 10
kubectl exec db-0 -- psql -U postgres -c "SELECT * FROM orders"
kubectl get pvc` }
    }
  ],
  quiz: [
    { q: '<code>db-1</code> of a StatefulSet fails. What comes back?', options: ['A pod with a random name and an empty disk', 'A pod with the name <code>db-1</code>, with the disk of the old <code>db-1</code>', '<code>db-3</code>', 'Nothing'], answer: 1, explain: 'Name, address and disk stay with the number.' },
    { q: 'Is a StatefulSet with three PostgreSQL pods a database that is safe against failure?', options: ['Yes, that is what it is for', 'No, at first they are three separate databases. Copying and changing the leader needs an operator', 'Only with five pods', 'Only on the control plane'], answer: 1, explain: 'Kubernetes knows nothing about the inside of a database.' },
    { q: 'What is special about a headless Service?', options: ['It has no name', 'It works without pods', 'It has no address of its own. Its name leads directly to the individual pods, for example <code>db-1.db</code>', 'It is only for websites'], answer: 2, explain: '<code>clusterIP: None</code> makes it headless.' }
  ],
  project:
  {
    id: 'k8s-statefulsets-p',
    title: 'From one to three and back',
    instructions: `<p>Work with a finished StatefulSet <code>db</code> and observe the order and the disks:</p>
<ol><li>Scale to 3: <code>kubectl scale statefulset db --replicas=3</code>. Look at the pods several times. Who comes when?</li><li>Ask from <code>db-0</code> for the address of the second one: <code>kubectl exec db-0 -- nslookup db-1.db</code>.</li><li>Scale back to 1. Look at the claims: <code>kubectl get pvc</code>.</li><li>The disks of <code>db-1</code> and <code>db-2</code> are no longer needed: delete exactly these two claims. That of <code>db-0</code> must stay!</li></ol>`,
    kind: 'ops',
    files: {
    'db.yaml': `apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              value: sesame
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 1Gi
`
  },
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: ['db.yaml'], settle: 15}; },
    goals: [
    { t: 'Three were running, and db-1 could be reached by its name', f: function (w, h) { return (h.saw(/db-1\.db\.default/)); } },
    { t: 'It is one again', f: function (w, h) { return (h.ran(/scale (statefulset|sts)[\/ ]db .*replicas=3/) && h.obj('StatefulSet', 'db').spec.replicas === 1 && h.pods('db').length === 1); } },
    { t: 'Only the disk of db-0 is left', f: function (w, h) { return (h.ran(/delete pvc|delete persistentvolumeclaim/) && w.k8s.all('PersistentVolumeClaim').map(function (p) { return p.metadata.name; }).join() === 'data-db-0'); } }
  ],
    solution: { run: `kubectl scale statefulset db --replicas=3
sleep 5
kubectl get pods
sleep 15
kubectl get pods,pvc
kubectl exec db-0 -- nslookup db-1.db
kubectl scale statefulset db --replicas=1
sleep 15
kubectl get pods,pvc
kubectl delete pvc data-db-1 data-db-2
kubectl get pvc` }
  }
});
