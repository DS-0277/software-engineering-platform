window.LESSONS.push({
  id: 'k8s-attack-paths',
  title: 'Attack paths',
  summary: 'One stolen token, step by step. At every step there is a door that could have been shut.',
  sections: [
    {
      heading: 'Attackers do not think in lists',
      html: `
<p>Defenders often work through lists: "137 warnings, 12 critical." Attackers think in <b>paths</b>: From here, where can I get to? And from there? Three harmless weaknesses in a row are worse than one critical one at a dead end.</p>
`
    },
    {
      heading: 'A typical path',
      html: `
<div class="tbl"><table><tr><th>Step</th><th>What the attacker does</th><th>The door that was open</th></tr><tr><td>1</td><td>Runs commands in the website through a hole in an old library</td><td>Image not scanned, not updated (Ch. 9)</td></tr><tr><td>2</td><td>Finds the token of the service account in the pod</td><td><code>automountServiceAccountToken</code> not switched off</td></tr><tr><td>3</td><td>Reads all Secrets with it</td><td>Too many rights for the service account</td></tr><tr><td>4</td><td>Finds the database password and connects from the website</td><td>No network policy (Ch. 13)</td></tr><tr><td>5</td><td>Starts a pod with <code>hostPath: /</code> and owns the node</td><td>No Pod Security, too many rights again</td></tr></table></div>
<p>One shut door is enough to end the path. That is why several <b>simple</b> measures, one behind the other, are better than one perfect wall. That is called <b>defence in depth</b>.</p>
`
    },
    {
      heading: 'Notice that somebody is inside',
      html: `
<p>Shut doors are one half. The other is noticing:</p>
<ul><li>The <b>audit log</b> of the API server: who asked for what, and when. A website asking for Secrets is an alarm.</li><li><b>Runtime monitoring</b> with tools like Falco or Tetragon: "A shell was started in the web container" practically never happens for a good reason.</li><li><b>Scanners</b> for the settings of the cluster: <code>trivy k8s</code>, <code>kubescape</code>, <code>kube-bench</code>. They compare with well-known lists, such as the CIS benchmark.</li></ul>
`
    },
    {
      heading: 'What to do in an emergency',
      html: `
<p>Do not delete the pod at once: with it, the traces disappear. Take it out of the traffic, isolate it, save the traces, exchange passwords and tokens, close the hole, and only then clean up. Chapter 23 practises incidents.</p>
`,
      examples: [
        { caption: 'Isolate without losing the traces', noRun: true, lang: 'bash', code: `kubectl label pod web-x app=quarantine --overwrite    # out of the Service, the ReplicaSet creates a new one
kubectl get pod web-x -o yaml > evidence.yaml
kubectl logs web-x > evidence.log` }
      ]
    }
  ],
  exercises: [
    {
      id: 'k8s-attack-paths-1',
      title: 'Try it as the attacker',
      instructions: `<p>This is a practice cluster that belongs to you, so you may break in. You have got into the pod of the website. See how far it goes:</p>
<ol><li>Is there a token? <code>kubectl exec deploy/web -- ls /var/run/secrets/kubernetes.io/serviceaccount</code></li><li>Use it to ask the API for the Secrets, with the script <code>steal.sh</code>: <code>kubectl exec deploy/web -- sh -c "$(cat steal.sh)"</code></li><li>The answer contains a password in base64. Decode it into the file <code>loot.txt</code>: <code>echo … | base64 -d &gt; loot.txt</code>.</li><li>Now change sides. Look for who gave the service account <code>default</code> these rights, and take them away. Run the script again: it must fail.</li></ol>`,
      kind: 'ops',
      files: {
      'steal.sh': `D=/var/run/secrets/kubernetes.io/serviceaccount
curl -sk https://kubernetes.default.svc/api/v1/namespaces/default/secrets/safe -H "Authorization: Bearer $(cat $D/token)"
`
    },
      open: ["steal.sh"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0'), { apiVersion: 'v1', kind: 'Secret', metadata: { name: 'safe' }, type: 'Opaque', data: { password: OPS.b64('cinnamon-42') } }, { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'RoleBinding', metadata: { name: 'make-it-work' }, subjects: [{ kind: 'ServiceAccount', name: 'default', namespace: 'default' }], roleRef: { kind: 'ClusterRole', name: 'edit' } }], settle: 15}; },
      goals: [
      { t: 'You read the Secret through the website', f: function (w, h) { return (w.log.some(l => /exec/.test(l.line) && /Y2lubmFtb24tNDI/.test(l.out))); } },
      { t: 'The loot is decoded', f: function (w, h) { return ((h.file('loot.txt') || '').trim() === 'cinnamon-42'); } },
      { t: 'The rights are gone', f: function (w, h) { return (!OPS.can(w.k8s, 'system:serviceaccount:default:default', 'get', 'secrets', 'default')); } },
      { t: 'The same attack now fails', f: function (w, h) { return (w.log.some(l => /exec/.test(l.line) && /"code": 403/.test(l.out))); } },
      { t: 'The website still runs', f: function (w, h) { return (h.ready('web')); }, keep: true }
    ],
      hint: '<code>kubectl get rolebindings -o wide</code> shows who gets what.',
      solution: { run: `kubectl exec deploy/web -- ls /var/run/secrets/kubernetes.io/serviceaccount
kubectl exec deploy/web -- sh -c "$(cat steal.sh)"
echo Y2lubmFtb24tNDI= | base64 -d > loot.txt
kubectl get rolebindings -o wide
kubectl delete rolebinding make-it-work
kubectl exec deploy/web -- sh -c "$(cat steal.sh)"` }
    }
  ],
  quiz: [
    { q: 'Which measure would have stopped step 3 of the path, reading all Secrets?', options: ['A larger node', 'A service account without rights, or no token in the pod', 'More replicas', 'A new certificate'], answer: 1, explain: 'Both together are even better.' },
    { q: 'You discover a shell run by a stranger in a pod. What first?', options: ['Delete the pod immediately', 'Isolate it and save the traces', 'Restart the cluster', 'Wait and see'], answer: 1, explain: 'Otherwise you will never know how they got in, and they will come back the same way.' },
    { q: 'A scanner reports 137 findings. Where do you begin?', options: ['At the top of the list', 'With the easiest', 'With those that lie on a path from the outside to something valuable', 'With none, scanners exaggerate'], answer: 2, explain: 'Whether it is reachable counts more than the number on the label.' }
  ],
  project:
  {
    id: 'k8s-attack-paths-p',
    title: 'Shut the doors',
    instructions: `<p>Here is the whole path again, in a cluster of your own. Shut <b>four</b> doors, in <code>web.yaml</code>, with commands or with files of your own, and keep the café running:</p>
<ol><li>The website gets no token any more.</li><li>The service account <code>default</code> has no rights any more.</li><li>The namespace <code>cafe</code> enforces at least <code>baseline</code>.</li><li>Only the API may talk to the database: a NetworkPolicy <code>db-guard</code> for the pods <code>app=db</code>, port 5432.</li></ol>`,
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
`
  },
    open: ["web.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: ['web.yaml', CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { ns: 'cafe', port: 3000, env: { DATABASE_URL: 'postgres://postgres:sesame@db/postgres' } }), CAFE.k('db', 'postgres:18', { ns: 'cafe', port: 5432, env: { POSTGRES_PASSWORD: 'sesame' } }), { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'ClusterRoleBinding', metadata: { name: 'default-admin' }, subjects: [{ kind: 'ServiceAccount', name: 'default', namespace: 'cafe' }], roleRef: { kind: 'ClusterRole', name: 'cluster-admin' } }], settle: 30}; },
    goals: [
    { t: 'No token in the website', f: function (w, h) { return (h.spec('web', 'cafe').automountServiceAccountToken === false && h.ready('web', 'cafe')); } },
    { t: 'default has no rights', f: function (w, h) { return (!OPS.can(w.k8s, 'system:serviceaccount:cafe:default', 'get', 'secrets', 'cafe') && !OPS.can(w.k8s, 'system:serviceaccount:cafe:default', 'create', 'pods', 'cafe')); } },
    { t: 'Powerful pods stay outside', f: function (w, h) { return (/baseline|restricted/.test(h.obj('Namespace', 'cafe', '').metadata.labels['pod-security.kubernetes.io/enforce'])); } },
    { t: 'The website no longer reaches the database, the API does', f: function (w, h) { return (!w.k8s.mayTalk(h.pods('web', 'cafe')[0], h.pods('db', 'cafe')[0], 5432) && w.k8s.mayTalk(h.pods('api', 'cafe')[0], h.pods('db', 'cafe')[0], 5432)); } },
    { t: 'The API works', f: function (w, h) { return (h.ready('api', 'cafe')); }, keep: true }
  ],
    solution: { files: {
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
      automountServiceAccountToken: false
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-guard
  namespace: cafe
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - port: 5432
`
  }, run: `kubectl apply -f web.yaml
kubectl get clusterrolebindings -o wide
kubectl delete clusterrolebinding default-admin
kubectl label ns cafe pod-security.kubernetes.io/enforce=baseline
kubectl rollout status deployment/web -n cafe` }
  }
});
