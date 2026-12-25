/* Consoles inside the lessons of chapter 11 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('cluster-console', {
    text: `<p>The café's cluster is running. Do three things:</p>
<ol><li>Create a skeleton for a Deployment <code>web</code> with <code>--dry-run=client -o yaml</code>, image <code>ghcr.io/harbour/web:2.0.0</code>, and save it as <code>web.yaml</code>.</li><li>Change it to 2 copies, and apply it.</li><li>Find out with <code>kubectl explain</code> what the field <code>minReadySeconds</code> of a Deployment is, and set it to <code>5</code> in the file. Apply again.</li></ol>`,
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
      { t: 'The Deployment runs with two copies', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 2 && h.ready('web')); } },
      { t: 'You asked the manual', f: function (w, h) { return (h.ran(/kubectl explain deploy\w*\.spec/)); } },
      { t: 'The field is set, in the file and in the cluster', f: function (w, h) { return (h.yml('web.yaml')[0].spec.minReadySeconds === 5 && h.obj('Deployment', 'web').spec.minReadySeconds === 5); } }
    ],
    solution: { run: `kubectl create deployment web --image=ghcr.io/harbour/web:2.0.0 --replicas=2 --dry-run=client -o yaml > web.yaml
kubectl apply -f web.yaml
kubectl explain deployment.spec.minReadySeconds
sed -i 's/^  replicas: 2/  replicas: 2\\n  minReadySeconds: 5/' web.yaml
kubectl apply -f web.yaml
sleep 20
kubectl get deploy,pods` }
  });
})();
