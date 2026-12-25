/* Consoles inside the lessons of chapter 16 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('can-they-delete-it', {
    text: `<p>In the namespace <code>cafe</code>, somebody has given out rights in a hurry. Find out what holds:</p>
<ol><li>May Mia delete pods? <code>kubectl auth can-i delete pods --as=mia -n cafe</code></li><li>May the pipeline read Secrets? Its name is <code>system:serviceaccount:cafe:ci</code>.</li><li>Look at who has got <code>cluster-admin</code>: <code>kubectl get clusterrolebindings -o wide</code>. Remove the binding that does not belong there.</li><li>Prove that it worked: ask again.</li></ol>`,
    boards: ["cluster"],
    world: function () { return {cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2, ns: 'cafe' }), { apiVersion: 'v1', kind: 'ServiceAccount', metadata: { name: 'ci', namespace: 'cafe' } }, { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'RoleBinding', metadata: { name: 'mia-looks', namespace: 'cafe' }, subjects: [{ kind: 'User', name: 'mia' }], roleRef: { kind: 'ClusterRole', name: 'view' } }, { apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'ClusterRoleBinding', metadata: { name: 'quick-fix' }, subjects: [{ kind: 'ServiceAccount', name: 'ci', namespace: 'cafe' }], roleRef: { kind: 'ClusterRole', name: 'cluster-admin' } }], settle: 15}; },
    goals: [
      { t: 'You asked about Mia', f: function (w, h) { return (h.tried(/can-i.*mia/)); } },
      { t: 'You asked about the pipeline and got a yes', f: function (w, h) { return (w.log.some(l => /can-i.*:ci/.test(l.line) && /^yes/m.test(l.out))); } },
      { t: 'Nobody is an administrator by accident', f: function (w, h) { return (!h.obj('ClusterRoleBinding', 'quick-fix', '')); } },
      { t: 'And the proof', f: function (w, h) { return (w.log.some(l => /can-i.*:ci/.test(l.line) && /^no/m.test(l.out))); } },
      { t: 'The café runs', f: function (w, h) { return (h.ready('web', 'cafe')); }, keep: true }
    ],
    solution: { run: `kubectl auth can-i delete pods --as=mia -n cafe
kubectl auth can-i get secrets --as=system:serviceaccount:cafe:ci -n cafe
kubectl get clusterrolebindings -o wide
kubectl delete clusterrolebinding quick-fix
kubectl auth can-i get secrets --as=system:serviceaccount:cafe:ci -n cafe` }
  });

  OPSUI.lab('pass-the-inspection', {
    text: `<p>The Deployment <code>web</code> was accepted, but there are no pods. Read the reason with <code>kubectl get events -n cafe</code>. Then work through the list in <code>web.yaml</code> until the inspection is passed.</p>`,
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
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [{ apiVersion: 'v1', kind: 'Namespace', metadata: { name: 'cafe', labels: { 'pod-security.kubernetes.io/enforce': 'restricted' } } }, 'web.yaml'], settle: 10}; },
    goals: [
      { t: 'You read the inspector\'s list', f: function (w, h) { return (h.saw(/violates PodSecurity/)); } },
      { t: 'Two copies are running', f: function (w, h) { return (h.ready('web', 'cafe') && h.pods('web', 'cafe').length >= 2); } },
      { t: 'Without lowering the rules', f: function (w, h) { return (h.obj('Namespace', 'cafe', '').metadata.labels['pod-security.kubernetes.io/enforce'] === 'restricted' && h.ready('web', 'cafe')); } }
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
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          securityContext:
            allowPrivilegeEscalation: false
            capabilities:
              drop: [ALL]
`
    }, run: `kubectl get events -n cafe
kubectl apply -f web.yaml
kubectl rollout status deployment/web -n cafe` }
  });
})();
