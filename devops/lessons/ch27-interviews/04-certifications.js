window.LESSONS.push({
  id: 'certifications',
  title: 'Certifications and next steps',
  summary: 'What the exams test, which chapters help, and what counts more than a certificate.',
  sections: [
    {
      heading: 'Is it worth it?',
      html: `
<p>An honest answer: <b>sometimes</b>. A certificate opens the first door if you have no professional experience yet, and some employers and authorities demand it. It does not replace a project of your own. In an interview, nobody asks how many points you had.</p>
<p>What makes the Kubernetes exams special: they are <b>practical</b>. For two hours, you solve tasks at a real command line. That is exactly what you have been practising here for 27 chapters.</p>
`
    },
    {
      heading: 'Working fast in the exam',
      html: `
<ul><li><code>alias k=kubectl</code> is already set up. The official documentation may be open.</li><li><b>Never type YAML by hand</b> if a command can write it: <code>k create deployment web --image=nginx --dry-run=client -o yaml &gt; web.yaml</code></li><li>Each task names a cluster and a namespace. Half of all lost points come from doing the right thing in the wrong place.</li><li><code>k explain pod.spec.containers.livenessProbe</code> is often quicker than searching.</li><li>A task that takes longer than eight minutes: mark it, go on, come back later.</li><li>At the end of each task, <b>look</b> whether it works.</li></ul>
`
    },
    {
      heading: 'Where to now?',
      html: `
<div class="tbl"><table><tr><th>If you liked …</th><th>then go deeper with …</th></tr><tr><td>Chapters 11 to 17</td><td>CKA, afterwards CKS; run a small cluster at home</td></tr><tr><td>Chapters 6, 7, 19</td><td>platform engineering, Backstage, CNPA</td></tr><tr><td>Chapters 20, 21, 25</td><td>cloud exams of your provider, FinOps</td></tr><tr><td>Chapters 22, 23</td><td>site reliability engineering; the Prometheus and OpenTelemetry exams</td></tr><tr><td>Chapters 16, 24</td><td>CKS, and practising attacks legally in your own cluster</td></tr></table></div>
<p>Networks and databases were kept short in this course on purpose. Both are worth a course of their own.</p>
<div class="home-box"><b>Practise for real</b><p>With kind you get a cluster for practising in one minute, and can break it as often as you like. $ kind create cluster --name exam $ kubectl create deployment web --image=nginx --replicas=3</p></div>
`,
      tip: 'The best next step is not a certificate but a <b>small, public repository</b>: a program, a pipeline, a cluster from code, a dashboard, and a README that explains your decisions. That is a conversation of 30 minutes about something that you know best.'
    }
  ],
  exercises: [
    {
      id: 'certifications-1',
      title: 'Mock exam: CKA style',
      instructions: `<p>Seven tasks, all in the namespace <code>exam</code> unless something else is stated. As in the real exam: commands are quicker than files.</p>
<ol><li>Deployment <code>web</code>, image <code>nginx:1.31</code>, 3 copies, <code>requests</code> 50m CPU. Accessible as Service <code>web</code>, port 80.</li><li>A pod <code>peek</code> (<code>busybox:1.37</code>, <code>sleep 3600</code>) that runs <b>only</b> on the node with the label <code>disk=ssd</code>. The label does not exist yet: give it to <code>raft-2</code>.</li><li>Nobody may put anything new on <code>raft-3</code>: empty it for maintenance.</li><li>A 1Gi claim <code>notes</code> (<code>ReadWriteOnce</code>), mounted by a pod <code>writer</code> (<code>busybox:1.37</code>, <code>sleep 3600</code>) under <code>/notes</code>.</li><li>The ServiceAccount <code>robot</code> may only read pods in <code>exam</code> (get, list, watch).</li><li>Deployment <code>broken</code> in the namespace <code>exam</code> does not start. Repair it.</li><li>Write the names of all nodes that are ready and accept new pods into <code>nodes.txt</code>, one per line.</li></ol>`,
      kind: 'ops',
      files: {
      'broken.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: greeting
  namespace: exam
data:
  text: hello
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken
  namespace: exam
spec:
  replicas: 2
  selector:
    matchLabels: { app: broken }
  template:
    metadata:
      labels: { app: broken }
    spec:
      containers:
        - name: app
          image: busybox:1.37
          command: [sh, -c, "echo $TEXT; sleep 86400"]
          env:
            - name: TEXT
              valueFrom:
                configMapKeyRef: { name: greetings, key: text }
`
    },
      boards: ["cluster"],
      world: function () { return {cwd: 'exam', cluster: { nodes: 4, namespaces: ['exam'] }, manifests: ['broken.yaml'], settle: 20}; },
      goals: [
      { t: '1: The website with its Service', f: function (w, h) { return (h.ready('web', 'exam') && h.obj('Deployment', 'web', 'exam').spec.replicas === 3 && h.box('web', 'exam').resources.requests.cpu === '50m' && h.obj('Service', 'web', 'exam').spec.ports[0].port === 80); } },
      { t: '2: The pod on the node with the fast disk', f: function (w, h) { return (h.obj('Node', 'raft-2', '').metadata.labels.disk === 'ssd' && h.obj('Pod', 'peek', 'exam').spec.nodeName === 'raft-2' && !!(h.obj('Pod', 'peek', 'exam').spec.nodeSelector || {}).disk); } },
      { t: '3: raft-3 is empty and closed', f: function (w, h) { return (h.obj('Node', 'raft-3', '').spec.unschedulable === true && !w.k8s.all('Pod', 'exam').some(p => p.spec.nodeName === 'raft-3')); } },
      { t: '4: A pod with its own disk', f: function (w, h) { return (h.obj('PersistentVolumeClaim', 'notes', 'exam').status.phase === 'Bound' && h.obj('Pod', 'writer', 'exam').spec.containers[0].volumeMounts.some(m => m.mountPath === '/notes')); } },
      { t: '5: The robot may only read', f: function (w, h) { return (OPS.can(w.k8s, 'system:serviceaccount:exam:robot', 'watch', 'pods', 'exam') && OPS.can(w.k8s, 'system:serviceaccount:exam:robot', 'list', 'pods', 'exam') && !OPS.can(w.k8s, 'system:serviceaccount:exam:robot', 'delete', 'pods', 'exam') && !OPS.can(w.k8s, 'system:serviceaccount:exam:robot', 'list', 'pods', 'default')); } },
      { t: '6: The broken one is running', f: function (w, h) { return (h.ready('broken', 'exam')); } },
      { t: '7: The list of nodes', f: function (w, h) { return ((function () { const want = w.k8s.all('Node').filter(n => n.status.ready && !n.spec.unschedulable && !(n.spec.taints || []).some(t => t.effect === 'NoSchedule')).map(n => n.metadata.name).sort(); return h.file('nodes.txt').trim().split(/\s+/).sort().join() === want.join(); })()); } }
    ],
      solution: { run: `kubectl config set-context --current --namespace=exam
kubectl create deployment web --image=nginx:1.31 --replicas=3
kubectl set resources deployment web --requests=cpu=50m
kubectl expose deployment web --port=80
kubectl label node raft-2 disk=ssd
kubectl run peek --image=busybox:1.37 --dry-run=client -o yaml --command -- sleep 3600 > peek.yaml
sed -i 's/^spec:/spec:\\n  nodeSelector:\\n    disk: ssd/' peek.yaml
kubectl apply -f peek.yaml
printf 'apiVersion: v1\\nkind: PersistentVolumeClaim\\nmetadata:\\n  name: notes\\nspec:\\n  accessModes: [ReadWriteOnce]\\n  resources:\\n    requests:\\n      storage: 1Gi\\n---\\napiVersion: v1\\nkind: Pod\\nmetadata:\\n  name: writer\\nspec:\\n  containers:\\n    - name: writer\\n      image: busybox:1.37\\n      command: [sleep, "3600"]\\n      volumeMounts:\\n        - name: notes\\n          mountPath: /notes\\n  volumes:\\n    - name: notes\\n      persistentVolumeClaim:\\n        claimName: notes\\n' > writer.yaml
kubectl apply -f writer.yaml
kubectl create serviceaccount robot
kubectl create role reader --verb=get,list,watch --resource=pods
kubectl create rolebinding robot --role=reader --serviceaccount=exam:robot
kubectl describe pods -l app=broken
sed -i 's/name: greetings/name: greeting/' broken.yaml
kubectl apply -f broken.yaml
sleep 30
kubectl drain raft-3 --ignore-daemonsets --delete-emptydir-data --force
sleep 20
kubectl get nodes
kubectl get nodes | grep -w Ready | grep -v SchedulingDisabled | grep -v control-plane | cut -d' ' -f1 > nodes.txt
kubectl get pods -o wide` }
    }
  ],
  quiz: [
    { q: 'What is special about the CKA and CKAD?', options: ['They are multiple choice', 'You solve practical tasks at a command line', 'They take place in a cinema', 'They are free of charge'], answer: 1, explain: 'So reading alone does not help. Practising does.' },
    { q: 'Which part of the CKA has the greatest weight?', options: ['Storage', 'Troubleshooting', 'Installation', 'History'], answer: 1, explain: '30 percent, as of December 2026.' },
    { q: 'A task takes ten minutes already. What do you do?', options: ['Carry on until it is done', 'Mark it, go on, and come back at the end', 'Give up', 'Restart the cluster'], answer: 1, explain: 'Two easy tasks bring more points than a difficult one.' }
  ],
  project:
  {
    id: 'certifications-p',
    title: 'Mock exam: CKAD style',
    instructions: `<p>Six tasks from the point of view of a developer. Namespace <code>shop</code>.</p>
<ol><li>Pod <code>twins</code> with two containers: <code>writer</code> (<code>busybox:1.37</code>) writes <code>date</code> to <code>/logs/out.txt</code> every 5 seconds, <code>reader</code> (<code>busybox:1.37</code>) shows it with <code>tail -F</code>. Both share an <code>emptyDir</code>.</li><li>A ConfigMap <code>menu</code> with <code>soup=7.50</code>, and a Secret <code>till</code> with <code>pin=4711</code>. Deployment <code>counter</code> (<code>nginx:1.31</code>): the ConfigMap as a variable <code>SOUP</code>, the Secret as a file under <code>/etc/till</code>.</li><li><code>counter</code> gets a readiness probe on <code>/</code>, port 80, and runs with a limit of 128Mi.</li><li>A CronJob <code>clean</code>, every day at 03:15, <code>busybox:1.37</code>, <code>echo clean</code>. No two at the same time.</li><li>Bring <code>counter</code> to <code>nginx:1.31-alpine</code>, and then undo it.</li><li>Only pods with the label <code>role=guest</code> may reach <code>counter</code> on port 80 (NetworkPolicy <code>counter</code>).</li></ol>`,
    kind: 'ops',
    boards: ["cluster"],
    world: function () { return {cwd: 'exam', cluster: { nodes: 3, namespaces: ['shop'] }, settle: 5}; },
    goals: [
    { t: '1: Two containers, one folder', f: function (w, h) { return (h.obj('Pod', 'twins', 'shop').spec.containers.length === 2 && /2\/2/.test(h.sh('kubectl get pod twins -n shop').out) && /\d\d:\d\d:\d\d/.test(h.sh('kubectl logs twins -c reader -n shop').out)); } },
    { t: '2: Settings as a variable and as a file', f: function (w, h) { return (h.sh('kubectl exec -n shop deploy/counter -- printenv SOUP').out.trim() === '7.50' && h.sh('kubectl exec -n shop deploy/counter -- cat /etc/till/pin').out.trim() === '4711'); } },
    { t: '3: Probe and limit', f: function (w, h) { return (h.box('counter', 'shop').readinessProbe.httpGet.path === '/' && h.box('counter', 'shop').resources.limits.memory === '128Mi' && h.ready('counter', 'shop')); } },
    { t: '4: Every night at a quarter past three', f: function (w, h) { return ((c => c.schedule === '15 3 * * *' && c.concurrencyPolicy === 'Forbid')(h.obj('CronJob', 'clean', 'shop').spec)); } },
    { t: '5: Updated and undone', f: function (w, h) { return (h.box('counter', 'shop').image === 'nginx:1.31' && +h.obj('Deployment', 'counter', 'shop').metadata.annotations['deployment.kubernetes.io/revision'] >= 3); } },
    { t: '6: Only guests get in', f: function (w, h) { return ((n => n.podSelector.matchLabels && JSON.stringify(n.ingress).includes('"role":"guest"') && n.ingress[0].ports[0].port === 80)(h.obj('NetworkPolicy', 'counter', 'shop').spec)); } }
  ],
    solution: { run: `kubectl config set-context --current --namespace=shop
printf 'apiVersion: v1\\nkind: Pod\\nmetadata:\\n  name: twins\\nspec:\\n  volumes:\\n    - name: logs\\n      emptyDir: {}\\n  containers:\\n    - name: writer\\n      image: busybox:1.37\\n      command: [sh, -c, "while true; do date >> /logs/out.txt; sleep 5; done"]\\n      volumeMounts:\\n        - { name: logs, mountPath: /logs }\\n    - name: reader\\n      image: busybox:1.37\\n      command: [sh, -c, "tail -F /logs/out.txt"]\\n      volumeMounts:\\n        - { name: logs, mountPath: /logs }\\n' > twins.yaml
kubectl apply -f twins.yaml
kubectl create configmap menu --from-literal=soup=7.50
kubectl create secret generic till --from-literal=pin=4711
printf 'apiVersion: apps/v1\\nkind: Deployment\\nmetadata:\\n  name: counter\\nspec:\\n  replicas: 1\\n  selector:\\n    matchLabels: { app: counter }\\n  template:\\n    metadata:\\n      labels: { app: counter }\\n    spec:\\n      containers:\\n        - name: nginx\\n          image: nginx:1.31\\n          env:\\n            - name: SOUP\\n              valueFrom:\\n                configMapKeyRef: { name: menu, key: soup }\\n          readinessProbe:\\n            httpGet: { path: /, port: 80 }\\n          resources:\\n            limits: { memory: 128Mi }\\n          volumeMounts:\\n            - { name: till, mountPath: /etc/till }\\n      volumes:\\n        - name: till\\n          secret: { secretName: till }\\n' > counter.yaml
kubectl apply -f counter.yaml
printf 'apiVersion: batch/v1\\nkind: CronJob\\nmetadata:\\n  name: clean\\nspec:\\n  schedule: "15 3 * * *"\\n  concurrencyPolicy: Forbid\\n  jobTemplate:\\n    spec:\\n      template:\\n        spec:\\n          restartPolicy: OnFailure\\n          containers:\\n            - name: clean\\n              image: busybox:1.37\\n              command: [sh, -c, "echo clean"]\\n' > clean.yaml
kubectl apply -f clean.yaml
kubectl set image deployment/counter nginx=nginx:1.31-alpine
kubectl rollout status deployment/counter
kubectl rollout undo deployment/counter
kubectl rollout status deployment/counter
printf 'apiVersion: networking.k8s.io/v1\\nkind: NetworkPolicy\\nmetadata:\\n  name: counter\\nspec:\\n  podSelector:\\n    matchLabels: { app: counter }\\n  policyTypes: [Ingress]\\n  ingress:\\n    - from:\\n        - podSelector:\\n            matchLabels: { role: guest }\\n      ports:\\n        - port: 80\\n' > wall.yaml
kubectl apply -f wall.yaml
sleep 20
kubectl get all` }
  }
});
