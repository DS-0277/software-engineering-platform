window.LESSONS.push({
  id: 'pods-wont-start',
  title: 'Pods that won\'t start',
  summary: 'Six words in the column STATUS, and what each of them wants to tell you.',
  sections: [
    {
      heading: 'The status is the first clue',
      html: `
<p>You met these words in Chapter 12. Here they are together, sorted by <b>how far</b> the pod got:</p>
<div class="tbl"><table><tr><th>Status</th><th>It got as far as</th><th>Usual cause</th><th>First look</th></tr><tr><td><code>Pending</code></td><td>no node found</td><td>Too little room, taint, wrong label, disk in another zone</td><td>events: <code>FailedScheduling</code></td></tr><tr><td><code>ImagePullBackOff</code></td><td>node found, image missing</td><td>Typo, missing login, tag does not exist</td><td>events: <code>Failed to pull</code></td></tr><tr><td><code>CreateContainerConfigError</code></td><td>image there, settings missing</td><td>Secret or ConfigMap does not exist, or the key</td><td>events</td></tr><tr><td><code>Init:0/1</code></td><td>waits for its helper</td><td>The init container is waiting for something</td><td><code>logs X -c NAME</code></td></tr><tr><td><code>CrashLoopBackOff</code></td><td>starts, and dies again</td><td>Setting, permission, wrong command, probe</td><td><code>logs X --previous</code></td></tr><tr><td><code>OOMKilled</code></td><td>ran, and ate too much</td><td>Limit too small, or a leak</td><td><code>describe</code>: Last State</td></tr></table></div>
<p>And if there is <b>no pod at all</b>? Then somebody refused to create it: quota, Pod Security, a policy. The ReplicaSet knows: <code>kubectl describe rs</code>.</p>
`
    },
    {
      heading: 'Reading exit codes',
      html: `
<div class="tbl"><table><tr><th>Code</th><th>Meaning</th></tr><tr><td>0</td><td>Ended without an error. For a server, that is an error too: it should not end</td></tr><tr><td>1</td><td>The program gave up. Read the log</td></tr><tr><td>126 / 127</td><td>Command cannot be run / not found: <code>command:</code> is wrong</td></tr><tr><td>137</td><td>128 + 9, killed from outside: memory, or a failed liveness probe</td></tr><tr><td>143</td><td>128 + 15, asked politely to stop</td></tr></table></div>
`,
      tip: '"BackOff" is not a cause. It only means: "I have tried it several times, and now I wait longer each time." The cause stands one line above.'
    }
  ],
  exercises: [
    {
      id: 'pods-wont-start-1',
      title: 'Four at once',
      instructions: `<p>After a move to the new cluster, four of the café's programs do not start. Repair all four in <code>apps.yaml</code>. Each has exactly one mistake. For every one, first note its status, then look for the cause, then change.</p>`,
      kind: 'ops',
      files: {
      'apps.yaml': `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      nodeSelector: {disk: sdd}
      containers:
        - {name: web, image: "ghcr.io/harbour/web:2.0.0"}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: api}
spec:
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - {name: DATABASE_URI, value: "postgres://postgres:sesame@db/postgres"}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: menu}
spec:
  selector:
    matchLabels: {app: menu}
  template:
    metadata:
      labels: {app: menu}
    spec:
      containers:
        - name: menu
          image: busybox:1.37
          command: [sleep, infinity]
          env:
            - name: MENU
              valueFrom:
                configMapKeyRef: {name: menu, key: menu.text}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: clock}
spec:
  selector:
    matchLabels: {app: clock}
  template:
    metadata:
      labels: {app: clock}
    spec:
      containers:
        - {name: clock, image: "busybox:1.73", command: [sleep, infinity]}
`
    },
      open: ["apps.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, { apiVersion: 'v1', kind: 'ConfigMap', metadata: { name: 'menu' }, data: { 'menu.txt': 'coffee 3\ntea 2\n' } }, 'apps.yaml'], settle: 45}; },
      goals: [
      { t: 'web is running', f: function (w, h) { return (h.ready('web')); } },
      { t: 'api is running', f: function (w, h) { return (h.ready('api')); } },
      { t: 'menu is running, with its menu', f: function (w, h) { return (h.ready('menu') && !!h.box('menu').env[0].valueFrom); } },
      { t: 'clock is running', f: function (w, h) { return (h.ready('clock')); } }
    ],
      hint: 'No node has the label <code>disk</code>. Take the rule out, or label a node with <code>kubectl label node raft-1 disk=ssd</code>.',
      solution: { run: `kubectl get pods
kubectl get events
kubectl logs deploy/api
sed -i '/nodeSelector/d; s/DATABASE_URI/DATABASE_URL/; s/menu\\.text/menu.txt/; s/1\\.73/1.37/' apps.yaml
kubectl apply -f apps.yaml
sleep 30
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'A pod is <code>Pending</code>, and the events say "Insufficient memory". What does not help?', options: ['Lower the memory request', 'Add a node', 'Look at the log of the program', 'Remove other pods'], answer: 2, explain: 'The program has never run. There is no log.' },
    { q: 'A container ends with exit code 127. What is likely?', options: ['Too little memory', 'The command does not exist in the image', 'The database cannot be reached', 'The node has failed'], answer: 1, explain: 'Often a typo in <code>command:</code>, or a script that is missing in the image.' },
    { q: 'A Deployment wants 3 copies, <code>kubectl get pods</code> shows none at all. Where do you look?', options: ['In the logs', 'In the events of the ReplicaSet', 'In the DNS', 'On the node'], answer: 1, explain: 'Somebody refused to create them: quota, Pod Security, or a policy.' }
  ],
  project:
  {
    id: 'pods-wont-start-p',
    title: 'Your page for the wall',
    instructions: `<p>Write a page that you would like to have in front of you at three in the morning. At most 20 lines, for a colleague who sees your cluster for the first time.</p>`,
    kind: 'decision',
    prompts: [{ label: 'First five minutes', placeholder: 'What to look at, in which order, with commands', rows: 4 }, { label: 'By status', placeholder: 'One line each: status, usual cause, next command', rows: 4 }, { label: 'When to wake somebody up', placeholder: 'Clear conditions', rows: 4 }],
    checklist: ['It contains commands that can be copied', 'It says what must **not** be done'],
    model: `<p><b>First five minutes</b></p>
<ol><li>Is it really broken? Open the café yourself, and look at the traffic picture.</li><li><code>kubectl get nodes</code>. One NotReady? See "Node".</li><li><code>kubectl get pods -A | grep -v Running</code></li><li><code>kubectl get events -A --sort-by=.lastTimestamp | tail -20</code></li><li>What was changed last? <code>kubectl rollout history deploy/api</code>, and the channel #deployments.</li></ol>
<p><b>If the last change is less than an hour old:</b> <code>kubectl rollout undo deploy/NAME</code>. Look for the cause afterwards.</p>
<p><b>By status</b></p>
<ul><li>Pending: <code>describe pod</code>. No room? <code>kubectl get nodes</code>, <code>kubectl top nodes</code>.</li><li>ImagePullBackOff: version correct? Registry reachable?</li><li>CrashLoopBackOff: <code>logs --previous</code>.</li><li>OOMKilled: raise the limit by half, then write a ticket.</li><li>No pods: <code>kubectl describe rs</code>.</li></ul>
<p><b>Never:</b> delete PersistentVolumeClaims, restart the database "to be on the safe side", drain two nodes at the same time.</p>
<p><b>Wake somebody:</b> orders fail for more than 15 minutes, or data is missing. Then call Cleo first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
