window.LESSONS.push({
  id: 'k8s-backups',
  title: 'Backups and snapshots',
  summary: 'What has to be saved, three kinds of backups, and the only test that counts.',
  sections: [
    {
      heading: 'What is where?',
      html: `
<p>A cluster contains two kinds of things, and they are saved in different ways:</p>
<div class="tbl"><table><tr><th>What</th><th>Where</th><th>How to save it</th></tr><tr><td><b>The description</b>: Deployments, Services, rules</td><td>etcd</td><td>It is in Git anyway (chapter 19). With your own clusters, also a backup of etcd</td></tr><tr><td><b>The data</b>: orders, photos</td><td>Disks</td><td>Snapshots, and backups <b>outside</b> the cluster</td></tr></table></div>
<p>With EKS, AKS or GKE, the provider looks after etcd. <b>Nobody</b> looks after your disks.</p>
`
    },
    {
      heading: 'Three kinds',
      html: `
<ol><li><b>A snapshot of the disk</b> (<code>VolumeSnapshot</code>): done in seconds, restored quickly. But it usually lies with the same provider, in the same account.</li><li><b>A backup by the program</b>, for example <code>pg_dump</code>, or better a tool such as pgBackRest that can go back to any point in time. It fits other versions and other places.</li><li><b>The whole namespace</b> with a tool such as <b>Velero</b>: objects and disks together. Good for moving to another cluster.</li></ol>
<p>A snapshot during operation is like pulling the plug: the database finds a disk as after a power cut. PostgreSQL can deal with that, other programs cannot.</p>
`,
      examples: [
        { caption: 'Take a snapshot, and make a new disk from it', noRun: true, lang: 'yaml', code: `apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata: { name: before-update }
spec:
  source: { persistentVolumeClaimName: data-db-0 }
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data-restored }
spec:
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: before-update
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 1Gi } }` }
      ]
    },
    {
      heading: 'Two numbers and one rule',
      html: `
<ul><li><b>RPO</b>: how much data may be lost? "At most one hour" means: at least one backup an hour.</li><li><b>RTO</b>: how long may it take until everything runs again?</li><li><b>3-2-1</b>: three copies, on two kinds of storage, one of them somewhere else. And one that nobody can delete, not even an attacker with your password.</li></ul>
`,
      tip: 'A backup that has never been restored is only a hope. Put a date in the calendar: every three months, somebody who has not done it before restores the database, with a stopwatch.'
    }
  ],
  exercises: [
    {
      id: 'k8s-backups-1',
      title: 'Out of the house',
      instructions: `<p>A snapshot in the same house burns with the house. Make a second kind of backup:</p>
<ol><li>Write the content of the database into a file outside the cluster: <code>kubectl exec deploy/db -- pg_dump -U postgres postgres &gt; orders.sql</code>. Look into it.</li><li>Now everything is gone: delete the Deployment <code>db</code>, and create it again empty with <code>kubectl apply -f db.yaml</code>.</li><li>Play the file in again: <code>kubectl exec -i deploy/db -- psql -U postgres &lt; orders.sql</code>. Check the orders.</li></ol>`,
      kind: 'ops',
      files: {
      'db.yaml': `apiVersion: apps/v1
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
`
    },
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['db.yaml'], settle: 12}; },
      run: `kubectl exec deploy/db -- psql -U postgres -c "CREATE TABLE orders (id serial, item text)"
kubectl exec deploy/db -- psql -U postgres -c "INSERT INTO orders (item) VALUES ('Cinnamon bun'), ('Flat white')"`,
      goals: [
      { t: 'The backup file contains the orders', f: function (w, h) { return (/Cinnamon bun/.test(h.file('orders.sql'))); } },
      { t: 'The database was gone', f: function (w, h) { return (h.ran(/kubectl delete (deploy|deployment|-f)/)); } },
      { t: 'The orders are back', f: function (w, h) { return (h.ran(/kubectl delete/) && h.sh('kubectl exec deploy/db -- psql -U postgres -c "SELECT * FROM orders"').out.indexOf('(2 rows)') > 0); } }
    ],
      solution: { run: `kubectl exec deploy/db -- pg_dump -U postgres postgres > orders.sql
cat orders.sql
kubectl delete deployment db
sleep 5
kubectl apply -f db.yaml
sleep 12
kubectl exec -i deploy/db -- psql -U postgres < orders.sql
kubectl exec deploy/db -- psql -U postgres -c "SELECT * FROM orders"` }
    }
  ],
  quiz: [
    { q: 'Your cluster runs with EKS. Who makes backups of your volumes?', options: ['AWS, automatically', 'You', 'etcd', 'Nobody, that is not possible'], answer: 1, explain: 'The provider looks after the control plane, not your data.' },
    { q: '"At most 15 minutes of orders may be lost." Which number is that?', options: ['RPO', 'RTO', 'TTL', 'SLA'], answer: 0, explain: 'Recovery Point Objective: back to which point in time. RTO is the duration of the repair.' },
    { q: 'When is a backup proven?', options: ['When the job shows green', 'When the file is large enough', 'When it has been restored and somebody has looked at the data', 'When it is encrypted'], answer: 2, explain: 'Empty dumps, missing permissions, lost keys: all of that shows up only then.' }
  ],
  project:
  {
    id: 'k8s-backups-p',
    title: 'The plan for the worst day',
    instructions: `<p>Write the backup plan for the café: database with orders, photos of the guests, and the cluster itself (managed, description in Git).</p>`,
    kind: 'decision',
    prompts: [{ label: 'What may be lost, how long may it take?', placeholder: 'RPO and RTO for each of the three', rows: 4 }, { label: 'What is saved, how often, where to, for how long? |', placeholder: '', rows: 4 }, { label: 'How is it restored?', placeholder: 'The first five steps, with commands', rows: 4 }, { label: 'When and by whom is it practised? |', placeholder: '', rows: 4 }],
    checklist: ['At least one copy lies outside the cloud account', 'One copy cannot be deleted for a certain time', 'The practice has a date and a person'],
    model: `<p><b>Goals:</b> orders RPO 15 minutes, RTO 1 hour. Photos RPO 1 day, RTO 1 day. Cluster: nothing is lost (Git), RTO 2 hours.</p>
<p><b>Backups:</b></p>
<ul><li>Orders: a continuous backup with point-in-time recovery into a bucket, 30 days. Every night a <code>pg_dump</code> into a bucket of a <b>second account</b>, 90 days, with object lock, so nobody can delete it earlier.</li><li>Photos: versioned bucket, copied to a second region every day.</li><li>Cluster: all manifests in Git, plus the list of secrets in the vault.</li></ul>
<p><b>Restore the database:</b></p>
<ol><li>Say so in the incident channel, and stop the API: <code>kubectl scale deployment api --replicas=0</code>.</li><li>Set up a <b>new</b> database from the backup, beside the old one.</li><li>Compare the number of orders with the last report.</li><li>Point <code>DATABASE_URL</code> to the new one, start the API.</li><li>Keep the old disk until the cause is known.</li></ol>
<p><b>Practice:</b> first Tuesday of each quarter, always a different person, with a stopwatch. The result goes into the wiki.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
