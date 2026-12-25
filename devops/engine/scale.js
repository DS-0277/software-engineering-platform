/*
 * scale.js: the parts of the pretend cluster that react to work: overload, a queue of orders, KEDA,
 * the Vertical Pod Autoscaler, volume snapshots, and the delay before changed ConfigMaps arrive in the files of a pod.
 *
 *   new OPS.World({ cluster: { addons: ['keda', 'vpa', 'snapshots'] }, queue: { app: 'worker', len: 0, inflow: 3, per: 1 } })
 *   queue: every second `inflow` orders arrive, and every ready pod of the Deployment `app` finishes `per` of them
 */
(function () {
  'use strict';
  var OPS = window.OPS, clone = OPS.clone, P = OPS.Cluster.prototype;
  OPS.onNew(function (w, o) { if (o.queue) w.queue = Object.assign({ app: 'worker', len: 0, inflow: 0, per: 1, done: 0, peak: 0 }, o.queue); });

  /* how far a pod is over its CPU limit; visitors feel it, see visit() in kubenet.js */
  P.overload = function (p) {
    var r = this.r(p), c = (r.cs || []).filter(function (x) { return x.proc && !x.init; })[0]; if (!c || !r.load) return 0;
    var l = OPS.cpuM(((c.spec.resources || {}).limits || {}).cpu); return l ? (r.load + c.proc.cpu) / l : 0;
  };

  function snapshots(k) {
    k.all('VolumeSnapshot').forEach(function (s) {
      if (s._data) return; var c = k.get('PersistentVolumeClaim', s.metadata.namespace, (s.spec.source || {}).persistentVolumeClaimName), pv = c && c.spec.volumeName && k.get('PersistentVolume', '', c.spec.volumeName);
      s.status = { readyToUse: false }; if (!pv) { if (!s._told) { s._told = 1; k.event(s, 'Warning', 'SnapshotFinalizerError', 'the source claim "' + ((s.spec.source || {}).persistentVolumeClaimName) + '" is not found or not bound', 'snapshot-controller'); } return; }
      s._data = clone(pv._data); keepCols(pv._data, s._data); s._files = clone(pv._files); s.status = { readyToUse: true, restoreSize: pv.spec.capacity.storage }; k.event(s, 'Normal', 'SnapshotReady', 'Snapshot ' + s.metadata.name + ' is ready to use.', 'snapshot-controller');
    });
  }
  // a table is a list with its columns written on it, which JSON would lose
  function keepCols(a, b) { Object.keys((a || {}).tables || {}).forEach(function (t) { Object.keys(a.tables[t]).forEach(function (x) { if (!/^\d+$/.test(x)) b.tables[t][x] = clone(a.tables[t][x]); }); }); }
  OPS.keepCols = keepCols;

  function orders(w, k) {
    var q = w.queue; q.len += typeof q.inflow === 'function' ? q.inflow(w.now) : q.inflow; q.peak = Math.max(q.peak, q.len);
    var d = k.get('Deployment', q.ns || 'default', q.app), n = d ? k.podsOf(d).filter(function (p) { return k.r(p).ready; }).length : 0, done = Math.min(q.len, n * q.per); q.len -= done; q.done += done; q.hist = (q.hist || []).slice(-79); q.hist.push(q.len);
  }
  function keda(k) {
    var w = k.w; k.all('ScaledObject').forEach(function (s) {
      var sp = s.spec, S = s.status = s.status || {}, ref = sp.scaleTargetRef, d = k.get(ref.kind || 'Deployment', s.metadata.namespace, ref.name), min = sp.minReplicaCount === undefined ? 0 : sp.minReplicaCount, max = sp.maxReplicaCount || 100;
      if (!d) { S.ready = false; return; } S.ready = true; if ((w.now - s._t) % 5) return;
      var t = (sp.triggers || [])[0] || { metadata: {} }, M = t.metadata || {}, per = +(M.value || M.queueLength || M.targetQueryValue || M.lagThreshold || M.listLength || 5), len = w.queue ? w.queue.len : 0, cur = d.spec.replicas === undefined ? 1 : d.spec.replicas, want;
      if (t.type === 'cron') { S.active = false; want = min; } else { want = len > 0 ? Math.max(1, min, Math.ceil(len / per)) : min; S.active = len > 0; }
      want = Math.min(max, want); if (len > 0) S.last = w.now; if (want < cur && w.now - (S.last === undefined ? s._t : S.last) < (sp.cooldownPeriod === undefined ? 300 : sp.cooldownPeriod) && want === 0) want = Math.min(cur, 1);
      if (want < cur && want > 0) { S.low = S.low === undefined ? w.now : S.low; if (w.now - S.low < 60) return; } else S.low = undefined;
      if (want > cur) want = Math.min(want, Math.max(cur * 2, cur + 4)); if (want !== cur) { d.spec.replicas = want; k.event(s, 'Normal', want === 0 ? 'KEDAScaleTargetDeactivated' : cur === 0 ? 'KEDAScaleTargetActivated' : 'KEDAScaled', 'Scaled apps/v1.Deployment ' + s.metadata.namespace + '/' + ref.name + ' from ' + cur + ' to ' + want, 'keda-operator'); }
    });
  }
  function vpa(k) {
    var w = k.w; k.all('VerticalPodAutoscaler').forEach(function (v) {
      var r = v.spec.targetRef, d = k.get(r.kind, v.metadata.namespace, r.name); if (!d) return; var ps = k.podsOf(d).filter(function (p) { return k.r(p).ready; }); if (!ps.length || (w.now - v._t) % 10) return;
      ps.forEach(function (p) { var u = k.podUse(p); v._cpu = Math.max((v._cpu || 0) * 0.99, u.cpu); v._mem = Math.max(v._mem || 0, u.mem); }); if (w.now - v._t < 60) return;
      var rec = { cpu: Math.max(25, Math.ceil(v._cpu * 1.15 / 5) * 5) + 'm', memory: Math.max(100, Math.ceil(v._mem * 1.15)) + 'Mi' }, name = d.spec.template.spec.containers[0].name; v.status = { recommendation: { containerRecommendations: [{ containerName: name, target: rec }] } };
      if (((v.spec.updatePolicy || {}).updateMode || 'Recreate') !== 'InPlaceOrRecreate') return;
      ps.forEach(function (p) { var c = p.spec.containers[0], q = c.resources = c.resources || {}, a = OPS.cpuM((q.requests || {}).cpu) || 0, b = OPS.cpuM(rec.cpu), m = OPS.memMi((q.requests || {}).memory) || 0; if (Math.abs(a - b) / b < 0.1 && Math.abs(m - OPS.memMi(rec.memory)) < 15) return; var f = a ? b / a : 1; q.requests = clone(rec); if (q.limits && q.limits.cpu) q.limits.cpu = Math.round(OPS.cpuM(q.limits.cpu) * f) + 'm'; if (q.limits && q.limits.memory) q.limits.memory = Math.max(OPS.memMi(rec.memory), Math.round(OPS.memMi(q.limits.memory) * (m ? OPS.memMi(rec.memory) / m : 1))) + 'Mi'; k.event(p, 'Normal', 'InPlaceResizedByVPA', 'Pod was resized in place by VPA Updater.', 'vpa-updater'); });
    });
  }
  function grow(k) {
    k.all('PersistentVolumeClaim').forEach(function (c) {
      if (!c.status || c.status.phase !== 'Bound') return; var want = c.spec.resources.requests.storage, pv = k.get('PersistentVolume', '', c.spec.volumeName); if (!pv || OPS.memMi(want) <= OPS.memMi(c.status.capacity)) { c._grow = 0; return; }
      if (!c._grow) { c._grow = k.w.now + 5; k.event(c, 'Normal', 'Resizing', 'External resizer is resizing volume ' + c.spec.volumeName, 'external-resizer'); } else if (k.w.now >= c._grow) { c._grow = 0; c.status.capacity = want; pv.spec.capacity.storage = want; k.event(c, 'Normal', 'FileSystemResizeSuccessful', 'MountVolume.NodeExpandVolume succeeded for volume "' + c.spec.volumeName + '"', 'kubelet'); }
    });
  }
  OPS.onTick(function (w) { var k = w.k8s; if (w.queue && k) orders(w, k); if (!k || k.down) return; grow(k); if (k.kinds.VolumeSnapshot) snapshots(k); if (k.kinds.ScaledObject) keda(k); if (k.kinds.VerticalPodAutoscaler) vpa(k); });
  OPS.command('orders', function (a, io, w) {
    var q = w.queue; if (!q) { io.err('orders: there is no queue of orders here\n'); return 1; }
    io.out('waiting   ' + Math.round(q.len) + '\nfinished  ' + Math.round(q.done) + '\nlongest   ' + Math.round(q.peak) + '\n');
  });
})();
