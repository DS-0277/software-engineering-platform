/* Consoles inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('restore-drill', {
    text: `<p>The database of the café has three orders. In <code>snapshot.yaml</code> and <code>restore.yaml</code> everything is prepared, you only have to do it in the right order:</p>
<ol><li>Take a snapshot: <code>kubectl apply -f snapshot.yaml</code>.</li><li>Now the accident: <code>kubectl exec deploy/db -- psql -U postgres -c "DELETE FROM orders"</code>.</li><li>Create a new disk from the snapshot, with a second database beside it: <code>kubectl apply -f restore.yaml</code>.</li><li>Check in <code>db-restored</code> that all three orders are there. The old database stays untouched: perhaps you still need it to find the cause.</li></ol>`,
    files: {
      'snapshot.yaml': `apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: before-accident
spec:
  source:
    persistentVolumeClaimName: db-data
`,
      'restore.yaml': `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: db-data-restored
spec:
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: before-accident
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: db-restored
spec:
  selector:
    matchLabels: { app: db-restored }
  template:
    metadata:
      labels: { app: db-restored }
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env: [{ name: POSTGRES_PASSWORD, value: sesame }]
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql }]
      volumes:
        - name: data
          persistentVolumeClaim: { claimName: db-data-restored }
`,
      'db.yaml': `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: db-data
spec:
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: db
spec:
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env: [{ name: POSTGRES_PASSWORD, value: sesame }]
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql }]
      volumes:
        - name: data
          persistentVolumeClaim: { claimName: db-data }
`
    },
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['snapshots'] }, manifests: ['db.yaml'], settle: 15}; },
    run: `kubectl exec deploy/db -- psql -U postgres -c "CREATE TABLE orders (id serial, item text)"
kubectl exec deploy/db -- psql -U postgres -c "INSERT INTO orders (item) VALUES ('Cinnamon bun'), ('Flat white'), ('Harbour soup')"`,
    goals: [
      { t: 'The snapshot was taken in time', f: function (w, h) { return (!!(h.obj('VolumeSnapshot', 'before-accident')._data.tables.orders || []).length); } },
      { t: 'The accident has happened', f: function (w, h) { return (h.sh('kubectl exec deploy/db -- psql -U postgres -c "SELECT * FROM orders"').out.indexOf('(0 rows)') > 0); } },
      { t: 'The restored database knows all three orders', f: function (w, h) { return (h.sh('kubectl exec deploy/db-restored -- psql -U postgres -c "SELECT * FROM orders"').out.indexOf('(3 rows)') > 0); } }
    ],
    solution: { run: `kubectl apply -f snapshot.yaml
sleep 5
kubectl get volumesnapshot
kubectl exec deploy/db -- psql -U postgres -c "DELETE FROM orders"
kubectl exec deploy/db -- psql -U postgres -c "SELECT * FROM orders"
kubectl apply -f restore.yaml
sleep 15
kubectl exec deploy/db-restored -- psql -U postgres -c "SELECT * FROM orders"` }
  });
})();
