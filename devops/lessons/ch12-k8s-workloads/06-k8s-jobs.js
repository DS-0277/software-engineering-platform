window.LESSONS.push({
  id: 'k8s-jobs',
  title: 'DaemonSets, Jobs and CronJobs',
  summary: 'One on every server, once and done, and every night at three.',
  sections: [
    {
      heading: 'Not everything is a website',
      html: `
<p>Deployments are for programs that should always be running, and it does not matter where. Three other kinds of work need something else:</p>
<ul><li><b>DaemonSet</b>: one copy on <b>every</b> node. For programs that take care of the server: collecting logs, measuring, networking. If a node joins, it gets its copy automatically.</li><li><b>Job</b>: runs <b>to the end</b> and is then finished. For example an import or a database migration.</li><li><b>CronJob</b>: creates a Job according to a <b>timetable</b>.</li></ul>
`
    },
    {
      heading: 'Jobs',
      html: `
<p>For many equal parts, <code>completions: 20</code> and <code>parallelism: 4</code> let four workers run side by side until twenty parts are done.</p>
`,
      examples: [
        { caption: 'A migration that may fail twice', noRun: true, lang: 'yaml', code: `apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
spec:
  backoffLimit: 2                # how many new attempts
  activeDeadlineSeconds: 600     # after ten minutes, give up
  ttlSecondsAfterFinished: 86400 # clean up after a day
  template:
    spec:
      restartPolicy: Never       # Never or OnFailure, but not Always
      containers:
        - name: migrate
          image: ghcr.io/harbour/api:1.5.0
          command: ["node", "migrate.js"]` }
      ]
    },
    {
      heading: 'CronJobs',
      html: `
<p>The timetable has five fields: minute, hour, day, month, weekday. <code>0 3 * * *</code> means every day at 3:00. Four settings matter in practice:</p>
<ul><li><b><code>timeZone: "Europe/Stockholm"</code></b>. Without it, the time of the control plane applies, usually UTC.</li><li><b><code>concurrencyPolicy: Forbid</code></b>: if the last run is still busy, the new one is left out. The default <code>Allow</code> lets both run. <code>Replace</code> ends the old one.</li><li><b><code>startingDeadlineSeconds</code></b>: how late a missed run may still start.</li><li><b><code>successfulJobsHistoryLimit</code></b> and <b><code>failedJobsHistoryLimit</code></b>: how many finished runs you can still look at.</li></ul>
`,
      tip: 'Write every job so that it can run <b>twice</b> without harm. Kubernetes promises "at least once", not "exactly once". A report that is written twice is no problem. An invoice that is sent twice is one.'
    }
  ],
  exercises: [
    {
      id: 'k8s-jobs-1',
      title: 'Which kind fits?',
      instructions: `<p>Choose the workload for each program.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Deployment', 'StatefulSet', 'DaemonSet', 'Job', 'CronJob'],
      items: [
      { text: 'The café\'s website', bucket: 'Deployment', why: 'Always running, the copies are interchangeable.' },
      { text: 'A database with three copies that have their own data', bucket: 'StatefulSet', why: 'Fixed names and disks.' },
      { text: 'A program that collects the logs of every server', bucket: 'DaemonSet', why: 'One per node.' },
      { text: 'Loading 40 000 old orders into the new database', bucket: 'Job', why: 'Once, and then it is done.' },
      { text: 'The daily report at midnight', bucket: 'CronJob', why: 'A timetable.' },
      { text: 'Backing up the database every six hours', bucket: 'CronJob', why: 'Also a timetable.' }
    ]
    },
    {
      id: 'k8s-jobs-2',
      title: 'The nightly report',
      instructions: `<p>In <code>report.yaml</code> there is a CronJob with weaknesses. It runs every minute here, so that you see something. Last week, a slow report was overtaken by the next one, and both wrote into the same file.</p>
<ol><li>Only one at a time: <code>concurrencyPolicy: Forbid</code>.</li><li>The timetable applies to the harbour: <code>timeZone: Europe/Stockholm</code>.</li><li>At most two new attempts, and at most three finished runs are kept (<code>successfulJobsHistoryLimit: 3</code>).</li><li>Apply it, and do not wait for the timetable: start a run at once with <code>kubectl create job --from=cronjob/report report-now</code>, and read its log.</li></ol>`,
      kind: 'ops',
      files: {
      'report.yaml': `apiVersion: batch/v1
kind: CronJob
metadata:
  name: report
spec:
  schedule: "* * * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: report
              image: busybox:1.37
              command: ["sh", "-c", "echo counting the buns; sleep 20; echo 214 buns sold today"]
`
    },
      open: ["report.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 2 }}; },
      goals: [
      { t: 'Only one run at a time, in the right time zone', f: function (w, h) { return (h.obj('CronJob', 'report').spec.concurrencyPolicy === 'Forbid' && h.obj('CronJob', 'report').spec.timeZone === 'Europe/Stockholm'); } },
      { t: 'Attempts and history are limited', f: function (w, h) { return (h.obj('CronJob', 'report').spec.jobTemplate.spec.backoffLimit === 2 && h.obj('CronJob', 'report').spec.successfulJobsHistoryLimit === 3); } },
      { t: 'You read the result of a run', f: function (w, h) { return (h.saw(/214 buns sold today/)); } }
    ],
      hint: '<code>backoffLimit</code> belongs to the Job, so it stands in <code>jobTemplate.spec</code>. The others belong to the CronJob itself. Wait 25 seconds before you read the log.',
      solution: { files: {
      'report.yaml': `apiVersion: batch/v1
kind: CronJob
metadata:
  name: report
spec:
  schedule: "* * * * *"
  timeZone: Europe/Stockholm
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: report
              image: busybox:1.37
              command: ["sh", "-c", "echo counting the buns; sleep 20; echo 214 buns sold today"]
`
    }, run: `kubectl apply -f report.yaml
kubectl create job --from=cronjob/report report-now
sleep 25
kubectl logs job/report-now
kubectl get cronjob,jobs` }
    }
  ],
  quiz: [
    { q: 'A cluster has 12 worker nodes. How many pods does a DaemonSet normally have there?', options: ['3', 'As many as in <code>replicas</code>', '12, one on each node', '1'], answer: 2, explain: 'It has no field <code>replicas</code> at all. The number of nodes decides.' },
    { q: 'A CronJob runs every five minutes, but once it took eight. What does <code>concurrencyPolicy: Forbid</code> do?', options: ['It ends the running job', 'It leaves out the next run while the old one is still busy', 'It lets both run', 'It makes the job faster'], answer: 1, explain: 'With <code>Replace</code>, the old one would be ended.' },
    { q: 'Why should a job be able to run twice without harm?', options: ['Because it always runs twice', 'Because after a failure Kubernetes may start it again, even if a part is already done', 'Because of the time zone', 'That is not necessary'], answer: 1, explain: '"At least once" is the promise. Exactly once has to be ensured by the program itself.' }
  ],
  project:
  {
    id: 'k8s-jobs-p',
    title: 'First migrate, then deploy',
    instructions: `<p>Before the new API starts, the database needs a new table. That should not be done by hand:</p>
<ol><li>Write a Job <code>migrate</code> in <code>migrate.yaml</code>: image <code>postgres:18</code>, <code>restartPolicy: Never</code>, <code>backoffLimit: 3</code>, and the command</li></ol>
<p><code>psql postgres://postgres:sesame@db/postgres -c "CREATE TABLE IF NOT EXISTS vouchers (code text)"</code></p>
<ol><li>Apply it, and wait with <code>kubectl wait --for=condition=complete job/migrate --timeout=60s</code>.</li><li>Only then bring out version <code>2.0.0</code> of the API.</li><li>Write a DaemonSet <code>node-watch</code> (image <code>busybox:1.37</code>, command <code>sleep infinity</code>) into <code>watch.yaml</code>: one on every raft.</li></ol>`,
    kind: 'ops',
    files: {
    'migrate.yaml': `
`,
    'watch.yaml': `
`
  },
    open: ["migrate.yaml","watch.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 })], settle: 15}; },
    goals: [
    { t: 'The Job is finished', f: function (w, h) { return (h.obj('Job', 'migrate').spec.backoffLimit === 3 && h.sh('kubectl get job migrate').out.indexOf('Complete') > 0); } },
    { t: 'The table exists', f: function (w, h) { return (h.sh('kubectl exec deploy/db -- psql -U postgres -c "SELECT * FROM vouchers"').code === 0); } },
    { t: 'You waited for it, and the API came after that', f: function (w, h) { return (h.ran(/kubectl wait .*job\/migrate/) && /2\.0\.0$/.test(h.box('api').image) && h.ready('api')); } },
    { t: 'One node-watch on every raft', f: function (w, h) { return (h.pods('node-watch').length === 2 && h.ready('node-watch', 'default', 'DaemonSet')); } }
  ],
    hint: 'As a list, the command is: <code>["psql", "postgres://postgres:sesame@db/postgres", "-c", "CREATE TABLE …"]</code>. A DaemonSet looks like a Deployment without <code>replicas</code> and without <code>strategy</code>.',
    solution: { files: {
    'migrate.yaml': `apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
spec:
  backoffLimit: 3
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: postgres:18
          command: ["psql", "postgres://postgres:sesame@db/postgres", "-c", "CREATE TABLE IF NOT EXISTS vouchers (code text)"]
`,
    'watch.yaml': `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-watch
spec:
  selector:
    matchLabels:
      app: node-watch
  template:
    metadata:
      labels:
        app: node-watch
    spec:
      containers:
        - name: watch
          image: busybox:1.37
          command: ["sleep", "infinity"]
`
  }, run: `kubectl apply -f migrate.yaml
kubectl wait --for=condition=complete job/migrate --timeout=60s
kubectl logs job/migrate
kubectl set image deployment/api api=ghcr.io/harbour/api:2.0.0
kubectl rollout status deployment/api --timeout=2m
kubectl apply -f watch.yaml
sleep 5
kubectl get ds,pods -o wide` }
  }
});
