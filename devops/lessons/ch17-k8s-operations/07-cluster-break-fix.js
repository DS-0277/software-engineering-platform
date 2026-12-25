window.LESSONS.push({
  id: 'cluster-break-fix',
  title: 'Break-fix: on-call night',
  summary: 'Six clusters, a timer, and this time no hints.',
  sections: [
    {
      heading: 'The rules of the night',
      html: `
<p>You are on call. Six calls come in, one after the other. For each one there is a time in which a practised person finds it. The clock is only for you, nothing happens when it runs out.</p>
<p>There are <b>no hints</b> this time. If you are completely stuck, there is still "Show solution". Then do that cluster again tomorrow.</p>
<p>Remember the way: <b>Is it really broken? Which half? Which pods? Which events? What was changed last?</b></p>
`
    },
    {
      heading: '23:55, call 2',
      html: `
<p>The next one is about a release.</p>
`
    },
    {
      heading: '00:30, call 3',
      html: `
<p>Now it is about the whole tower.</p>
`
    },
    {
      heading: '01:45, call 4',
      html: `
<p>The next call comes from the kitchen.</p>
`
    },
    {
      heading: '03:10, call 5',
      html: `
<p>You had just fallen asleep.</p>
`
    },
    {
      heading: '04:55, call 6',
      html: `
<p>The last one. It is slowly getting light over the harbour.</p>
`
    }
  ],
  exercises: [
    {
      id: 'cluster-break-fix-1',
      title: '"The new version does not come"',
      instructions: `<p>"I have rolled out 2.0.0, but the old one is still running, for an hour now. There are no error messages." The rules of the namespace may not be loosened.</p>`,
      kind: 'ops',
      files: {
      'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: cafe
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          ports:
            - containerPort: 8080
`
    },
      open: ["web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', timer: 8, cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2, ns: 'cafe' })], settle: 15}; },
      run: `kubectl create quota cafe-share --hard=requests.memory=512Mi,pods=6 -n cafe
kubectl apply -f web.yaml
sleep 20`,
      goals: [
      { t: 'Version 2.0.0 is running, twice', f: function (w, h) { return (h.ready('web', 'cafe') && h.obj('Deployment', 'web', 'cafe').spec.replicas === 2 && h.box('web', 'cafe').image.endsWith(':2.0.0') && w.k8s.all('Pod', 'cafe').filter(p => p.spec.containers[0].image.endsWith(':2.0.0') && w.k8s.r(p).ready).length === 2); } },
      { t: 'The rule of the namespace is unchanged', f: function (w, h) { return (h.obj('ResourceQuota', 'cafe-share', 'cafe').spec.hard['requests.memory'] === '512Mi'); }, keep: true }
    ],
      solution: { run: `kubectl get deploy,rs,pods -n cafe
kubectl get events -n cafe
kubectl set resources deployment/web -n cafe --requests=memory=64Mi --limits=memory=64Mi
kubectl rollout status deployment/web -n cafe` }
    },
    {
      id: 'cluster-break-fix-2',
      title: '"kubectl is dead"',
      instructions: `<p>"The connection was refused. I only wanted to switch on a new setting." The café itself is still open.</p>`,
      kind: 'ops',
      boards: ["site"],
      world: function () { return {cwd: 'cafe', timer: 8, cluster: { nodes: 3, sick: { control: { files: { '/root/notes.txt': 'switched on the new audit option today, 00:10. Ben\n' } } } }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2, type: 'LoadBalancer' })], settle: 20, ...CAFE.guests(10, '/')}; },
      run: `ssh control "printf '      command:\\n        - kube-apiserver\\n        - --advertise-address=10.0.0.11\\n        - --adit-log-path=/var/log/audit.log\\n' >> /etc/kubernetes/manifests/kube-apiserver.yaml"
sleep 3`,
      goals: [
      { t: 'The API server answers', f: function (w, h) { return (!w.k8s.down && !w.k8s.badFlag); } },
      { t: 'kubectl shows the nodes', f: function (w, h) { return (w.log.some(l => /kubectl get/.test(l.line) && !l.code)); } },
      { t: 'The café stayed open', f: function (w, h) { return (w.visits.bad === 0); }, keep: true }
    ],
      solution: { run: `kubectl get nodes
ssh control "crictl ps -a"
ssh control "crictl logs kube-apiserver"
ssh control "cat /etc/kubernetes/manifests/kube-apiserver.yaml"
ssh control "sed -i 's/--adit-log-path/--audit-log-path/' /etc/kubernetes/manifests/kube-apiserver.yaml"
sleep 10
kubectl get nodes` }
    },
    {
      id: 'cluster-break-fix-3',
      title: '"No orders since the security update"',
      instructions: `<p>"We have made the network safer this evening. Since then, the API is not ready any more." The rule that everything is forbidden by default (<code>default-deny</code>) must stay.</p>`,
      kind: 'ops',
      files: {
      'policies.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: default-deny}
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: api-to-db}
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector:
            matchLabels: {app: db}
      ports:
        - {port: 5432}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: db-from-api}
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - {port: 5432}
`
    },
      open: ["policies.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', timer: 10, cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { port: 3000, replicas: 2, env: { DATABASE_URL: CAFE.dbUrl }, box: { readinessProbe: { httpGet: { path: '/readyz', port: 3000 }, periodSeconds: 5 } } }), 'policies.yaml'], settle: 60}; },
      goals: [
      { t: 'The API is ready again', f: function (w, h) { return (h.ready('api') && !!h.box('api').readinessProbe); } },
      { t: 'Everything not allowed is still forbidden', f: function (w, h) { return (!!h.obj('NetworkPolicy', 'default-deny') && h.obj('NetworkPolicy', 'default-deny').spec.policyTypes.length === 2); }, keep: true }
    ],
      solution: { run: `kubectl get pods
kubectl logs deploy/api
kubectl exec deploy/api -- nslookup db
cat >> policies.yaml <<'X'
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: allow-dns}
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector: {}
      ports:
        - {port: 53, protocol: UDP}
        - {port: 53, protocol: TCP}
X
kubectl apply -f policies.yaml
sleep 40
kubectl get pods` }
    },
    {
      id: 'cluster-break-fix-4',
      title: '"Pods are disappearing"',
      instructions: `<p>"Pods vanish and come back again, and some are waiting forever." All six copies of the website must run, and no node may be ill any more. This time several things have come together.</p>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', timer: 10, cluster: { nodes: 3, cpu: 1000, mem: 1024, sick: { 'raft-1': { big: { '/var/log/cafe/trace.log': 23 } } } }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 6, box: { resources: { requests: { cpu: '200m', memory: '128Mi' } } } })], settle: 10}; },
      run: `kubectl cordon raft-2
sleep 60`,
      goals: [
      { t: 'No node reports a full disk', f: function (w, h) { return (w.k8s.all('Node').every(n => !n.status.disk)); } },
      { t: 'No node is closed', f: function (w, h) { return (w.k8s.all('Node').every(n => !n.spec.unschedulable)); } },
      { t: 'All six copies are running', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 6 && h.ready('web') && w.k8s.all('Node').every(n => !n.status.disk)); } }
    ],
      solution: { run: `kubectl get nodes
kubectl get events
kubectl describe node raft-1
ssh raft-1 "df -h"
ssh raft-1 "du -ah /var/log"
ssh raft-1 "rm /var/log/cafe/trace.log"
kubectl uncordon raft-2
sleep 20
kubectl get pods -o wide` }
    },
    {
      id: 'cluster-break-fix-5',
      title: '"Everything is refused"',
      instructions: `<p>"The baker cannot enter new prices." Nothing can be created or changed, and once that is repaired, the change itself does not work either. In the end, the ConfigMap <code>prices</code> must say <code>croissant=3</code>, entered <b>in the name of the service account <code>baker</code></b>.</p>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', timer: 12, cluster: { nodes: 3 }, manifests: [{ apiVersion: 'v1', kind: 'ServiceAccount', metadata: { name: 'baker' } }, { apiVersion: 'v1', kind: 'ConfigMap', metadata: { name: 'prices' }, data: { croissant: '2' } }, { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'Role', metadata: { name: 'price-keeper' }, rules: [{ apiGroups: [''], resources: ['configmaps'], verbs: ['get', 'list'], resourceNames: ['prices'] }] }, { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'RoleBinding', metadata: { name: 'baker' }, subjects: [{ kind: 'ServiceAccount', name: 'baker', namespace: 'default' }], roleRef: { kind: 'Role', name: 'price-keeper' } }], settle: 3}; },
      run: `ssh control "etcdctl fill-up-for-practice"`,
      goals: [
      { t: 'The cluster can write again', f: function (w, h) { return (!w.k8s.etcd.alarm); } },
      { t: 'The baker may change the prices, and no other ConfigMap', f: function (w, h) { return (OPS.can(w.k8s, 'system:serviceaccount:default:baker', 'patch', 'configmaps', 'default', 'prices') && !OPS.can(w.k8s, 'system:serviceaccount:default:baker', 'patch', 'configmaps', 'default', 'other')); } },
      { t: 'The new price is entered, by the baker', f: function (w, h) { return (h.obj('ConfigMap', 'prices').data.croissant === '3' && h.ran(/--as[= ]system:serviceaccount:default:baker/)); } }
    ],
      solution: { run: `kubectl patch configmap prices --type=merge -p '{"data":{"croissant":"3"}}' --as=system:serviceaccount:default:baker
kubectl annotate configmap prices check=1
ssh control etcdctl endpoint status -w table
ssh control etcdctl compact 81422
ssh control etcdctl defrag
ssh control etcdctl alarm disarm
kubectl patch role price-keeper --type=merge -p '{"rules":[{"apiGroups":[""],"resources":["configmaps"],"verbs":["get","list","patch"],"resourceNames":["prices"]}]}'
kubectl patch configmap prices --type=merge -p '{"data":{"croissant":"3"}}' --as=system:serviceaccount:default:baker
kubectl get configmap prices -o yaml` }
    }
  ],
  quiz: [
    { q: 'Three nodes, one is NotReady. Which command gets you closest to the cause?', options: ['<code>kubectl delete node</code>', '<code>journalctl -u kubelet</code> on the node', '<code>kubectl rollout restart</code>', '<code>kubectl top nodes</code>'], answer: 1, explain: 'The kubelet itself knows why it is not running.' },
    { q: 'A repair has worked, but the original complaint is still there. What does that mean?', options: ['The repair was wrong and must be undone', 'There was a second cause behind the first', 'The cluster has to be rebuilt', 'The person complaining is mistaken'], answer: 1, explain: 'Keep what was right, and walk the way again from the beginning.' },
    { q: '<code>kubectl</code> answers "connection refused", but the café is open. Where do you look first?', options: ['In the logs of the website', 'On the control plane node: <code>crictl ps -a</code> and the log of the API server', 'In the DNS settings', 'In the ReplicaSets'], answer: 1, explain: 'kubectl cannot help here, because it needs the API server itself. On the node, <code>crictl</code> works without it.' }
  ],
  project:
  {
    id: 'cluster-break-fix-p',
    title: 'The handover in the morning',
    instructions: `<p>At seven, the day team arrives. Write the handover for one of the six calls, so that somebody who slept well understands it in two minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was noticed, when, and by whom? |', placeholder: '', rows: 4 }, { label: 'Cause', placeholder: 'In one or two sentences', rows: 4 }, { label: 'What did you do?', placeholder: 'With commands', rows: 4 }, { label: 'What is still open?', placeholder: 'So that it does not come back', rows: 4 }],
    checklist: ['No names of guilty people, only what happened', 'At least one point that prevents it from happening again'],
    model: `<p><b>Call 3, 00:30 to 00:37. <code>kubectl</code> did not answer.</b> The café stayed open the whole time.</p>
<p><b>Cause:</b> when switching on the audit log, the option was misspelt (<code>--adit-log-path</code>). The API server does not know it, and ended immediately after every start.</p>
<p><b>Done:</b> <code>crictl logs</code> on <code>control</code> showed "unknown flag". Option corrected in <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code>. After ten seconds, everything answered again.</p>
<p><b>Still open:</b></p>
<ol><li>Changes to the control plane should first go to the test cluster. (Ben, this week)</li><li>There was no alarm. We only noticed because somebody was working. Set up an alert "API server does not answer". (Cleo, Friday)</li></ol>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
