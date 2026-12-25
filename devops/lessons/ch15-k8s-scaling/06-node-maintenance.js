window.LESSONS.push({
  id: 'node-maintenance',
  title: 'Staying up during maintenance',
  summary: 'Disruption budgets, priorities and draining: how to empty a server without anybody noticing.',
  sections: [
    {
      heading: 'Two kinds of disturbance',
      html: `
<p>A server that burns down is an <b>involuntary</b> disturbance. Against it, copies on several servers help. An update, a new kernel, a smaller cluster in the evening are <b>voluntary</b> ones. You decide when they happen, and can do them politely.</p>
`
    },
    {
      heading: 'Emptying a node',
      html: `
<p><code>drain</code> contains <code>cordon</code>, and asks the pods to leave one after the other. They are created anew elsewhere. DaemonSets stay, they belong to the node.</p>
`,
      examples: [
        { caption: 'Three steps', noRun: true, lang: 'bash', code: `kubectl cordon raft-1        # no new pods here
kubectl drain raft-1 --ignore-daemonsets --delete-emptydir-data
# ... maintenance ...
kubectl uncordon raft-1      # open again` }
      ]
    },
    {
      heading: 'The disruption budget',
      html: `
<p>What if all three copies of the API happen to be on this node? Then all three would leave at once. The <b>PodDisruptionBudget</b> (PDB) prevents it:</p>
<p><code>drain</code> asks the budget before every single pod, and waits if necessary until a replacement is ready.</p>
<p>It only applies to voluntary disturbances. And it can block: with <code>minAvailable: 3</code> and 3 copies, <b>nobody</b> may ever leave, and every update of the cluster gets stuck. Therefore <code>maxUnavailable: 1</code> is usually the better choice. It also fits when the number of copies changes.</p>
`,
      examples: [
        { caption: 'At least two always stay', noRun: true, lang: 'yaml', code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  minAvailable: 2            # or: maxUnavailable: 1
  selector:
    matchLabels: { app: api }` }
      ]
    },
    {
      heading: 'Who is more important?',
      html: `
<p>When it gets tight, a <b>PriorityClass</b> decides. A pod with a higher priority may push out ones with a lower priority:</p>
<p>In the pod, <code>priorityClassName: checkout</code>. Without a class, the priority is 0. Use few levels, three are enough: important, normal, can wait.</p>
`,
      examples: [
        { caption: 'The till before the statistics', noRun: true, lang: 'yaml', code: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: checkout
value: 100000
description: Without the till, the cafe stands still.` }
      ],
      tip: 'Give every Deployment with more than one copy a PDB, best as part of the template that all teams use. And set up an alarm for budgets that allow 0 for longer than an hour.'
    }
  ],
  exercises: [
    {
      id: 'node-maintenance-1',
      title: 'The budget that blocks everything',
      instructions: `<p>The update of the cluster has been stuck since last night: <code>raft-1</code> cannot be emptied.</p>
<ol><li>Try it: <code>kubectl drain raft-1 --ignore-daemonsets --timeout=20s</code>. What stops it?</li><li>Look at the budget: <code>kubectl get pdb</code>. Repair <code>pdb.yaml</code> so that one copy may be missing at any time, no matter how many there are.</li><li>Empty <code>raft-1</code> completely.</li></ol>`,
      kind: 'ops',
      files: {
      'pdb.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  minAvailable: 3
  selector:
    matchLabels:
      app: api
`
    },
      open: ["pdb.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { replicas: 3, env: { DATABASE_URL: 'postgres://db/postgres' } }), 'pdb.yaml'], settle: 12}; },
      goals: [
      { t: 'You saw what blocks it', f: function (w, h) { return (h.saw(/violate the pod's disruption budget/)); } },
      { t: 'The budget always allows exactly one', f: function (w, h) { return (h.obj('PodDisruptionBudget', 'api').spec.maxUnavailable === 1 && h.obj('PodDisruptionBudget', 'api').spec.minAvailable === undefined); } },
      { t: 'raft-1 is empty and closed', f: function (w, h) { return (h.obj('Node', 'raft-1', '').spec.unschedulable === true && !h.pods('api').some(function (p) { return p.spec.nodeName === 'raft-1'; }) && h.ready('api')); } }
    ],
      solution: { files: {
      'pdb.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  maxUnavailable: 1
  selector:
    matchLabels:
      app: api
`
    }, run: `kubectl drain raft-1 --ignore-daemonsets --timeout=20s
kubectl get pdb
kubectl apply -f pdb.yaml
kubectl drain raft-1 --ignore-daemonsets
sleep 10
kubectl get pods -o wide` }
    }
  ],
  quiz: [
    { q: 'Against what does a PodDisruptionBudget <b>not</b> help?', options: ['An update of the cluster', 'Emptying a node', 'A server that suddenly loses its power', 'Scaling down the cluster in the evening'], answer: 2, explain: 'It only applies to voluntary disturbances. Against the others, copies on several servers help.' },
    { q: '<code>minAvailable: 2</code> with 2 copies. What is the consequence?', options: ['Everything is especially safe', 'No copy may ever leave, and maintenance gets stuck', 'Kubernetes creates a third one', 'The budget is ignored'], answer: 1, explain: '<code>maxUnavailable: 1</code> avoids this trap.' },
    { q: 'What does <code>kubectl cordon</code> do?', options: ['It moves all pods away', 'It closes the node to new pods. Those already there stay', 'It switches the node off', 'It deletes the node'], answer: 1, explain: '<code>drain</code> does both: close and empty.' }
  ],
  project:
  {
    id: 'node-maintenance-p',
    title: 'When it gets tight',
    instructions: `<p>The cluster is full of <code>statistics</code>, which can wait. The till <code>checkout</code> finds no place.</p>
<ol><li>Create two PriorityClasses in <code>priorities.yaml</code>: <code>important</code> (value 100000) and <code>can-wait</code> (value 100).</li><li>In <code>apps.yaml</code>, give <code>checkout</code> the class <code>important</code> and <code>statistics</code> the class <code>can-wait</code>, and apply it.</li><li>In the end, both copies of <code>checkout</code> must be running. Some of the statistics are waiting now. That takes one to two minutes, because the old pods get their 30 seconds to say goodbye.</li></ol>`,
    kind: 'ops',
    files: {
    'apps.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: statistics
spec:
  replicas: 8
  selector:
    matchLabels:
      app: statistics
  template:
    metadata:
      labels:
        app: statistics
    spec:
      containers:
        - name: statistics
          image: busybox:1.37
          command: ["sleep", "infinity"]
          resources:
            requests:
              cpu: 500m
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout
spec:
  replicas: 2
  selector:
    matchLabels:
      app: checkout
  template:
    metadata:
      labels:
        app: checkout
    spec:
      containers:
        - name: checkout
          image: ghcr.io/harbour/web:2.0.0
          resources:
            requests:
              cpu: 500m
`,
    'priorities.yaml': `
`
  },
    open: ["apps.yaml","priorities.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['apps.yaml'], settle: 15}; },
    goals: [
    { t: 'Two classes', f: function (w, h) { return (h.obj('PriorityClass', 'important', '').value === 100000 && h.obj('PriorityClass', 'can-wait', '').value === 100); } },
    { t: 'The till is running with both copies', f: function (w, h) { return (h.obj('Deployment', 'checkout').spec.template.spec.priorityClassName === 'important' && h.ready('checkout')); } },
    { t: 'The statistics are waiting', f: function (w, h) { return (h.obj('Deployment', 'statistics').spec.template.spec.priorityClassName === 'can-wait' && h.pods('statistics').some(function (p) { return !p.spec.nodeName; })); } }
  ],
    solution: { files: {
    'priorities.yaml': `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: important
value: 100000
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: can-wait
value: 100
`,
    'apps.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: statistics
spec:
  replicas: 8
  selector:
    matchLabels:
      app: statistics
  template:
    metadata:
      labels:
        app: statistics
    spec:
      priorityClassName: can-wait
      containers:
        - name: statistics
          image: busybox:1.37
          command: ["sleep", "infinity"]
          resources:
            requests:
              cpu: 500m
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout
spec:
  replicas: 2
  selector:
    matchLabels:
      app: checkout
  template:
    metadata:
      labels:
        app: checkout
    spec:
      priorityClassName: important
      containers:
        - name: checkout
          image: ghcr.io/harbour/web:2.0.0
          resources:
            requests:
              cpu: 500m
`
  }, run: `kubectl get pods
kubectl apply -f priorities.yaml
kubectl apply -f apps.yaml
sleep 130
kubectl get pods` }
  }
});
