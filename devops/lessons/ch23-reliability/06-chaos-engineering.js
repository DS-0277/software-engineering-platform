window.LESSONS.push({
  id: 'chaos-engineering',
  title: 'Chaos engineering',
  summary: 'Break something on purpose, on a Tuesday morning, with everybody present, before it breaks on a Sunday night by itself.',
  sections: [
    {
      heading: 'An experiment, not vandalism',
      html: `
<p>"We have three copies, nothing can happen." Really? <b>Chaos engineering</b> tests that. Like every experiment, it has a plan:</p>
<ol><li><b>Normal state</b>: which number shows that guests are fine? (Orders per minute, errors.)</li><li><b>Hypothesis</b>: "If one raft fails, less than 1 % of the requests fail."</li><li><b>Small blast radius</b>: one pod, one node, 5 % of the guests. First in staging, later carefully in production.</li><li><b>Emergency stop</b>: at which value do we stop at once? Who does it?</li><li><b>Compare</b>: was the hypothesis right? If not, you have found a problem on a Tuesday morning at ten. Congratulations!</li></ol>
`
    },
    {
      heading: 'What do you break?',
      html: `
<p>From small to large:</p>
<ul><li>Delete a pod. (Kubernetes should shrug.)</li><li>Switch off a node.</li><li>Make a dependency slow, not dead. <b>Slow is worse than dead</b>: everyone waits, and all connections fill up.</li><li>Take away the DNS, let a certificate expire, fill a disk.</li><li>A whole zone, or a region.</li></ul>
<p>Tools: Chaos Mesh and LitmusChaos for Kubernetes, AWS Fault Injection Service in the cloud. To begin with, <code>kubectl delete pod</code> is enough.</p>
`
    },
    {
      heading: 'Game day',
      html: `
<p>Once a quarter, the team meets for two hours. One person has prepared a fault, the others do not know which. They find and repair it, with the real runbooks. You learn at least as much about people as about technology: who has access? Is the phone number right? Is the runbook understandable?</p>
`,
      tip: 'Start only if you are sure that it will work. If you already know that it will break, you need no experiment, but a repair.'
    }
  ],
  exercises: [
    {
      id: 'chaos-engineering-1',
      title: 'One raft fails',
      instructions: `<p>The claim: "We have three copies of the API. One raft may fail." Test it.</p>
<ol><li>Write your experiment into <code>experiment.md</code>: lines beginning with <code>hypothesis:</code>, <code>stop:</code> (when do we stop?), and later <code>result:</code>.</li><li>Look: <code>kubectl get pods -o wide</code>. Then pull the plug on <code>raft-1</code>: <code>ssh raft-1 'poweroff'</code>.</li><li>Look at the board: how are the guests doing? Kubernetes replaces the pods of a lost node after five minutes (<code>sleep 330</code>). Does that help here?</li><li>Repair the weakness: in <code>api.yaml</code>, spread the copies over the rafts (<code>topologySpreadConstraints</code>, <code>whenUnsatisfiable: DoNotSchedule</code>). Apply.</li><li>Repeat the experiment on another raft with a copy, but not on <code>raft-4</code>: the only database lives there. (That is the next weakness you have found. Write it into the result.)</li></ol>`,
      kind: 'ops',
      files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      nodeSelector: { kubernetes.io/hostname: raft-1 }   # "it has the fast disk"
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 3
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: LoadBalancer
  selector: { app: api }
  ports:
    - { port: 80, targetPort: 3000 }
`,
      'db.yaml': `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      nodeSelector: { kubernetes.io/hostname: raft-4 }
      containers:
        - name: db
          image: postgres:18
          env: [{ name: POSTGRES_PASSWORD, value: sesame }]
---
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  selector: { app: db }
  ports: [{ port: 5432 }]
`,
      'experiment.md': `hypothesis:
stop:
result:
`
    },
      open: ["experiment.md","api.yaml"],
      boards: ["site","cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 5 }, manifests: ['db.yaml', 'api.yaml'], settle: 25, ...CAFE.guests(20)}; },
      goals: [
      { t: 'Hypothesis and emergency stop are written down', f: function (w, h) { return (/hypothesis:\s*\S.{14,}/.test(h.file('experiment.md')) && /stop:\s*\S.{5,}/.test(h.file('experiment.md'))); } },
      { t: 'First experiment: the guests noticed it', f: function (w, h) { return (h.tried(/poweroff/) && w.visits.list.some(r => r.ok === 0 && r.t > 40)); } },
      { t: 'The copies stand on different rafts', f: function (w, h) { return ((L => L.length === 3 && new Set(L).size === 3)(h.pods('api').filter(p => !w.k8s.r(p).term && w.k8s.r(p).ready).map(p => p.spec.nodeName))); } },
      { t: 'Second experiment: nobody noticed', f: function (w, h) { return (w.log.filter(l => /poweroff/.test(l.line)).length >= 2 && w.k8s.all('Node').filter(n => !n.status.ready).length >= 2 && w.visits.list.slice(-12).every(r => r.bad <= 1)); } },
      { t: 'The result is written down', f: function (w, h) { return (/result:\s*\S.{14,}/.test(h.file('experiment.md'))); } }
    ],
      hint: '<code>topologyKey: kubernetes.io/hostname</code>, <code>maxSkew: 1</code>, and the same <code>labelSelector</code>. The <code>nodeSelector</code> has to go.',
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: { app: api }
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 3
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: LoadBalancer
  selector: { app: api }
  ports:
    - { port: 80, targetPort: 3000 }
`
    }, run: `printf 'hypothesis: if one raft fails, fewer than 1 percent of the requests fail\\nstop: when guests are without service for ten minutes\\nresult:\\n' > experiment.md
kubectl get pods -o wide
ssh raft-1 'poweroff'
sleep 330
kubectl get pods -o wide
kubectl apply -f api.yaml
sleep 60
kubectl get pods -o wide
ssh raft-3 'poweroff'
sleep 30
sed -i 's/^result:.*/result: first wrong, all copies stood on one raft; after spreading, nobody noticed. Next: the single database/' experiment.md` }
    }
  ],
  quiz: [
    { q: 'What comes before the experiment?', options: ['Breaking something and looking what happens', 'A hypothesis, a small blast radius and an emergency stop', 'A new version', 'Permission from the guests'], answer: 1, explain: 'Without a hypothesis, it is just breaking things.' },
    { q: 'Why is a slow dependency often worse than a dead one?', options: ['It costs more', 'Everyone waits for it, and connections and memory fill up', 'It cannot be monitored', 'It is never worse'], answer: 1, explain: 'That is why each call needs a time limit.' },
    { q: 'What is a game day?', options: ['A day off', 'The team practises with a prepared fault and the real runbooks', 'A load test', 'A release without tests'], answer: 1, explain: 'It tests people, access rights and runbooks at the same time.' }
  ],
  project:
  {
    id: 'chaos-engineering-p',
    title: 'Plan an experiment',
    instructions: `<p>Plan a chaos experiment for the café: the payment provider answers only after 20 seconds.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Normal state and hypothesis |', placeholder: '', rows: 4 }, { label: 'How do you create the fault, and for whom?', placeholder: 'Blast radius', rows: 4 }, { label: 'When do you stop? |', placeholder: '', rows: 4 }, { label: 'What do you do if the hypothesis is wrong? |', placeholder: '', rows: 4 }],
    checklist: ['There is a number at which you stop', 'It does not begin with all guests'],
    model: `<p><b>Normal state:</b> 12 orders a minute, 95 % of them in under 0.8 s.</p>
<p><b>Hypothesis:</b> If payment is slow, guests see "We will confirm your payment by message" after 3 seconds at the latest. The menu stays fast.</p>
<p><b>Fault:</b> In staging, a proxy in front of the payment provider that delays by 20 s. If that goes well: in production for 5 % of the guests, on Tuesday from 10:00 to 10:15.</p>
<p><b>Stop:</b> when the menu needs more than 1 s, or orders fall below 8 a minute. Cleo switches the proxy off with one command, which we have tried beforehand.</p>
<p><b>If wrong:</b> probably the time limit is missing and all connections are waiting. Then: a limit of 3 s, the payment into the queue, and repeat the experiment.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
