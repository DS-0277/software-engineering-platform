/* Consoles inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('quiet-deploy', {
    text: `<ol><li>Bring out version <code>1.5.0</code>: <code>kubectl set image deployment/api api=ghcr.io/harbour/api:1.5.0</code>. Watch the red marks on the board: these guests got an error.</li><li>Add the three lines that are missing with this command:</li></ol>
<p><code>kubectl patch deployment api -p '{"spec":{"template":{"spec":{"containers":[{"name":"api","lifecycle":{"preStop":{"sleep":{"seconds":5}}}}]}}}}'</code></p>
<ol><li>Wait until it is finished, and bring out <code>2.0.0</code>. This time, no guest should be lost.</li></ol>`,
    boards: ["site","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.4.0', { replicas: 3, type: 'LoadBalancer', box: { readinessProbe: { httpGet: { path: '/readyz', port: 3000 }, periodSeconds: 5 } } })], settle: 20, ...CAFE.guests()}; },
    goals: [
      { t: 'A deployment cost some guests', f: function (w, h) { return (w.visits.list.some(function (r) { return r.ver['1.5.0'] && r.bad; }) || w.visits.list.some(function (r, i) { return i > 0 && r.bad; })); } },
      { t: 'The wait before leaving is set', f: function (w, h) { return (!!h.box('api').lifecycle.preStop); } },
      { t: 'Version 2.0.0 came without a single lost guest', f: function (w, h) { return (/2\.0\.0$/.test(h.box('api').image) && h.ready('api') && (function (L) { var i = L.findIndex(function (r) { return r.ver['2.0.0']; }); return i > 4 && L.length - i > 10 && L.slice(i - 5).every(function (r) { return !r.bad; }); })(w.visits.list)); } }
    ],
    solution: { run: `kubectl set image deployment/api api=ghcr.io/harbour/api:1.5.0
kubectl rollout status deployment/api --timeout=3m
kubectl patch deployment api -p '{"spec":{"template":{"spec":{"containers":[{"name":"api","lifecycle":{"preStop":{"sleep":{"seconds":5}}}}]}}}}'
kubectl rollout status deployment/api --timeout=3m
sleep 10
kubectl set image deployment/api api=ghcr.io/harbour/api:2.0.0
kubectl rollout status deployment/api --timeout=3m
sleep 15` }
  });
})();
