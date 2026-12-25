/* Consoles inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('lunch-rush', {
    text: `<p>The API runs with two copies. After one minute, lunchtime begins. Look at the board "The café".</p>
<ol><li>Do nothing at first: <code>sleep 100</code>. The guests are waiting, and some are leaving.</li><li>Create the thermostat: <code>kubectl autoscale deployment api --cpu=60% --min=2 --max=10</code>.</li><li><code>sleep 60</code>, then <code>kubectl get hpa</code> and <code>kubectl get pods</code>. How many are there now?</li></ol>`,
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2, type: 'LoadBalancer', box: { resources: { requests: { cpu: '100m', memory: '128Mi' }, limits: { cpu: '200m', memory: '128Mi' } }, readinessProbe: { httpGet: { path: '/readyz', port: 3000 } }, lifecycle: { preStop: { sleep: { seconds: 5 } } } } })], settle: 20, dns: { 'cafe.example': '203.0.113.10' }, visitors: { url: 'http://cafe.example/menu', rps: function (t) { return t < 80 ? 20 : 100; } }}; },
    goals: [
      { t: 'You saw the rush without help', f: function (w, h) { return (w.visits.list.some(function (r) { return r.rps === 100 && r.bad > 0; })); } },
      { t: 'The thermostat is on', f: function (w, h) { return (!!h.obj('HorizontalPodAutoscaler', 'api') && h.obj('HorizontalPodAutoscaler', 'api').spec.maxReplicas >= 8); } },
      { t: 'All guests are served again', f: function (w, h) { return (!!h.obj('HorizontalPodAutoscaler', 'api') && h.obj('Deployment', 'api').spec.replicas >= 6 && w.visits.list.slice(-10).every(function (r) { return r.rps === 100 && !r.bad && r.ms < 40; })); } }
    ],
    solution: { run: `sleep 100
kubectl top pods
kubectl autoscale deployment api --cpu=60% --min=2 --max=10
sleep 90
kubectl get hpa
kubectl get pods` }
  });

  OPSUI.lab('empty-a-node', {
    text: `<p>All three copies of the website are on <code>raft-1</code>, because the others were being repaired. Guests are coming in.</p>
<ol><li>Look: <code>kubectl get pods -o wide</code>. Then <code>kubectl drain raft-1 --ignore-daemonsets</code>, without preparation. On the board you see an interruption.</li><li>Now do it better. Write <code>pdb.yaml</code> with <code>maxUnavailable: 1</code> for <code>app: web</code>, and apply it.</li><li>Open <code>raft-1</code> again with <code>uncordon</code>, and empty the raft on which most copies are now. No guest may be lost.</li></ol>`,
    files: {
      'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          readinessProbe:
            httpGet: { path: /, port: 8080 }
            initialDelaySeconds: 8
            periodSeconds: 2
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
`,
      'pdb.yaml': `
`
    },
    open: ["pdb.yaml"],
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: ['web.yaml'], settle: 12, ...CAFE.guests(10, '/')}; },
    run: `kubectl cordon raft-2
kubectl cordon raft-3
kubectl delete pod -l app=web
sleep 25
kubectl uncordon raft-2
kubectl uncordon raft-3
sleep 5`,
    goals: [
      { t: 'You emptied a raft, and guests were lost', f: function (w, h) { return (h.ran(/kubectl drain raft-/) && w.visits.list.filter(function (r) { return r.bad > 5; }).length > 3); } },
      { t: 'The budget is set', f: function (w, h) { return (h.obj('PodDisruptionBudget', 'web').spec.maxUnavailable === 1); } },
      { t: 'A second raft was emptied, this time politely', f: function (w, h) { return (!!h.obj('PodDisruptionBudget', 'web') && w.log.filter(function (l) { return /kubectl drain raft-/.test(l.line) && !l.code; }).length >= 2 && h.ready('web') && w.visits.list.slice(-15).every(function (r) { return r.bad < 4; })); } }
    ],
    hint: 'In <code>pdb.yaml</code>: <code>apiVersion: policy/v1</code>, <code>kind: PodDisruptionBudget</code>, <code>selector.matchLabels.app: web</code>.',
    solution: { files: {
      'pdb.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  maxUnavailable: 1
  selector:
    matchLabels:
      app: web
`
    }, run: `kubectl get pods -o wide
kubectl drain raft-1 --ignore-daemonsets
sleep 20
kubectl apply -f pdb.yaml
kubectl uncordon raft-1
kubectl get pods -o wide
kubectl drain raft-2 --ignore-daemonsets
sleep 25
kubectl get pods -o wide` }
  });
})();
