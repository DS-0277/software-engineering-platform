/*
 * nodes.js: the computers under the pretend cluster, through ssh: kubelet, disks, kubeadm, certificates and etcd.
 *   cluster: { version: 'v1.37.4', sick: { 'raft-1': { kubelet: 'stopped' | 'badconfig', big: { '/var/log/cafe/debug.log': 31 } } }, certDays: -2, etcdFull: true }
 *   ssh raft-1 'systemctl status kubelet'     k.nodesx['raft-1'] → { files, big, kubelet, pkg, run }
 * Also here: custom resources (a CustomResourceDefinition creates a new kind) and `controller run FILE`,
 * which runs a script every five seconds, as a small stand-in for an operator.
 */
(function () {
  'use strict';
  var OPS = window.OPS, fail = OPS.fail, oldSsh = OPS.commands.ssh, C = OPS.Cluster.prototype, DISK = 40;
  var CONF = 'apiVersion: kubelet.config.k8s.io/v1beta1\nkind: KubeletConfiguration\ncgroupDriver: systemd\nclusterDNS:\n- 10.96.0.10\nclusterDomain: cluster.local\nevictionHard:\n  nodefs.available: 10%\nrotateCertificates: true\nstaticPodPath: /etc/kubernetes/manifests\n';
  function minor(v) { return +String(v).replace(/^v/, '').split('.')[1]; }
  function bare(v) { return String(v).replace(/^v/, ''); }
  function used(N) { var s = 9 + (N.images || 0); Object.keys(N.big).forEach(function (f) { s += N.big[f]; }); return Math.min(DISK, s); }

  OPS.onNew(function (w, o) {
    var k = w.k8s; if (!k) return; var c = typeof o.cluster === 'object' ? o.cluster : {}, V = bare(k.ver); k.nodesx = {}; k.certDays = c.certDays === undefined ? 214 : c.certDays; k.loadedCert = k.certDays; k.etcd = { size: c.etcdFull ? 2147 : 96, rev: 81422, compacted: 0, alarm: !!c.etcdFull };
    k.x = function (n) {
      if (!k.nodesx[n]) {
        var s = (c.sick || {})[n] || {}, cp = n === 'control', N = k.nodesx[n] = { name: n, files: Object.assign({ '/var/lib/kubelet/config.yaml': CONF, '/etc/os-release': 'PRETTY_NAME="Ubuntu 26.04 LTS"\n' }, s.files), big: Object.assign({}, s.big), images: s.images === undefined ? 6 : s.images, kubelet: s.kubelet === 'stopped' ? 'inactive' : 'active', pkg: { kubeadm: V, kubelet: V, kubectl: V }, run: V, hist: [] };
        if (cp) ['etcd', 'kube-apiserver', 'kube-controller-manager', 'kube-scheduler'].forEach(function (p) { N.files['/etc/kubernetes/manifests/' + p + '.yaml'] = 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: ' + p + '\n  namespace: kube-system\nspec:\n  containers:\n    - name: ' + p + '\n      image: registry.k8s.io/' + p + ':v' + V + '\n'; });
        if (s.kubelet === 'badconfig') N.files['/var/lib/kubelet/config.yaml'] = CONF.replace('cgroupDriver:', 'cgroupDrive:'); if (s.kubelet) { N.kubelet = s.kubelet === 'stopped' ? 'inactive' : 'failed'; N.t = -400; }
        Object.keys(N.big).forEach(function (f) { N.files[f] = '(a very large file, ' + N.big[f] + ' GB)\n'; });
      } return k.nodesx[n];
    };
    Object.keys(k.store.Node).forEach(k.x);
  });

  function kubeletErr(k, N) {
    var m = /^(\s*)(\w+):/gm, x, t = N.files['/var/lib/kubelet/config.yaml'] || '', OK = /^(apiVersion|kind|cgroupDriver|clusterDNS|clusterDomain|evictionHard|rotateCertificates|staticPodPath|maxPods|imageGCHighThresholdPercent|imageGCLowThresholdPercent|containerLogMaxSize|containerLogMaxFiles)$/;
    if (!t) return 'failed to load kubelet config file, path: /var/lib/kubelet/config.yaml, error: no such file or directory'; while ((x = m.exec(t))) if (!x[1] && !OK.test(x[2])) return 'failed to load kubelet config file, path: /var/lib/kubelet/config.yaml, error: strict decoding error: unknown field "' + x[2] + '"';
    if (minor(N.pkg.kubelet) > minor(k.ver)) return 'kubelet version v' + N.pkg.kubelet + ' is newer than the API server ' + k.ver + ': version skew is not supported'; return '';
  }
  function startKubelet(k, N) { var e = kubeletErr(k, N); N.err = e; N.kubelet = e ? 'failed' : 'active'; N.t = k.w.now; if (!e) N.run = N.pkg.kubelet; return e; }

  // every second: the state of the computers becomes the state of the nodes
  var step = C.step;
  C.step = function () {
    var k = this, w = this.w; if (!k.x) return step.call(k);
    k.all('Node').forEach(function (n) {
      var N = k.x(n.metadata.name), up = N.kubelet === 'active', full = used(N) / DISK; n.status.version = 'v' + N.run;
      if (!up && n.status.ready && w.now - (N.t || 0) > 40) { k.nodeDown(n.metadata.name, false); n._byk = 1; } if (up && !n.status.ready && n._byk) { k.nodeDown(n.metadata.name, true); delete n._byk; k.event(n, 'Normal', 'NodeReady', 'Node ' + n.metadata.name + ' status is now: NodeReady', 'kubelet'); }
      var was = n.status.disk; n.status.disk = up && full > 0.9; var T = n.spec.taints = n.spec.taints || [];
      if (n.status.disk && !was) { T.push({ key: 'node.kubernetes.io/disk-pressure', effect: 'NoSchedule' }); k.event(n, 'Warning', 'NodeHasDiskPressure', 'Node ' + n.metadata.name + ' status is now: NodeHasDiskPressure', 'kubelet'); n._ev = w.now; }
      if (!n.status.disk && was) { n.spec.taints = T.filter(function (t) { return t.key !== 'node.kubernetes.io/disk-pressure'; }); k.event(n, 'Normal', 'NodeHasNoDiskPressure', 'Node ' + n.metadata.name + ' status is now: NodeHasNoDiskPressure', 'kubelet'); }
      if (n.status.disk && w.now - n._ev >= 15) { n._ev = w.now; var p = k.all('Pod').filter(function (x) { return x.spec.nodeName === n.metadata.name && !x.static && k.alive(x) && (x.metadata.ownerReferences || []).length; })[0]; if (p) { k.event(p, 'Warning', 'Evicted', 'The node was low on resource: ephemeral-storage. Threshold quantity: 4Gi, available: ' + Math.round((DISK - used(N)) * 1024) + 'Mi.', 'kubelet'); k.remove(p); } }
    });
    var cp = k.nodesx.control;
    if (cp) {
      var man = cp.files['/etc/kubernetes/manifests/kube-apiserver.yaml'];
      if (!man && cp.kubelet === 'active') { k._gone = (k._gone || 0) + 1; if (k._gone > 3) k.down = true; } else if (k._gone) { if (cp.kubelet === 'active') { k._gone = 0; k.loadedCert = k.certDays; k.down = false; } }
      if (man && !k._gone && !w.settleFor) { var bad = /--(?!advertise|allow|authorization|client|enable|etcd|kubelet|proxy|requestheader|secure|service|tls|audit)[\w-]+/.exec(man); k.down = k.loadedCert <= 0 ? 'Unable to connect to the server: tls: failed to verify certificate: x509: certificate has expired or is not yet valid: current time ' + w.iso().slice(0, 19) + 'Z is after ' + (new Date(OPS.START + k.loadedCert * 864e5).toISOString().slice(0, 19)) + 'Z' : bad ? true : false; k.badFlag = bad && bad[0]; }
    }
    if (!k.down) return step.call(k); k.all('Pod').forEach(function (p) { k.kubelet(p); }); if (k.net) k.net();
  };

  // etcd without room: reading works, writing does not
  var admit = C.admit; C.admit = function (o, op) { if (this.etcd && this.etcd.alarm) throw { k8s: '', msg: 'Error from server: etcdserver: mvcc: database space exceeded' }; return admit.call(this, o, op); };

  /* ------------------------------------------------------------- new kinds */
  var created = C.created, check = C.check, has = Object.keys(OPS.KINDS);
  C.created = function (o) {
    if (o.kind === 'CustomResourceDefinition') { var n = o.spec.names, v = o.spec.versions[0]; this.kinds[n.kind] = [n.plural, (n.shortNames || []).join(','), o.spec.group + '/' + v.name, o.spec.scope === 'Cluster' ? 0 : 1]; (this.crds = this.crds || {})[n.kind] = v; o.status = { established: true };
      var cols = v.additionalPrinterColumns || []; OPS.PRINT[n.kind] = [['NAME'].concat(cols.map(function (c) { return c.name.toUpperCase(); }), ['AGE']), function (k, x) { return [x.metadata.name].concat(cols.map(function (c) { var y = c.jsonPath.replace(/^\./, '').split('.').reduce(function (z, q) { return z == null ? z : z[q]; }, x); return y === undefined || y === null ? '' : y; }), [OPS.k8age(k, x)]); }]; }
    return created.apply(this, arguments);
  };
  function shape(s, v, at, bad) {
    if (!s || v === undefined) return; var t = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v; if (t === 'number' && s.type === 'integer') { if (v % 1) bad.push(at + ': Invalid value: "number": ' + at + ' in body must be of type integer: "number"'); t = 'integer'; }
    if (s.type && t !== s.type) { bad.push(at + ': Invalid value: "' + t + '": ' + at + ' in body must be of type ' + s.type + ': "' + t + '"'); return; }
    if (s.minimum !== undefined && v < s.minimum) bad.push(at + ': Invalid value: ' + v + ': ' + at + ' in body should be greater than or equal to ' + s.minimum); if (s.maximum !== undefined && v > s.maximum) bad.push(at + ': Invalid value: ' + v + ': ' + at + ' in body should be less than or equal to ' + s.maximum);
    if (s.enum && s.enum.indexOf(v) < 0) bad.push(at + ': Unsupported value: "' + v + '": supported values: ' + s.enum.map(function (x) { return '"' + x + '"'; }).join(', '));
    (s.required || []).forEach(function (r) { if (v[r] === undefined) bad.push(at + '.' + r + ': Required value'); }); Object.keys(s.properties || {}).forEach(function (p) { shape(s.properties[p], v[p], at ? at + '.' + p : p, bad); }); if (s.items && t === 'array') v.forEach(function (x, i) { shape(s.items, x, at + '[' + i + ']', bad); });
  }
  C.check = function (o, src) {
    if (o && o.kind === 'CustomResourceDefinition') { var m = o.metadata || {}, s = o.spec || {}, n = s.names || {}, b = []; if (o.apiVersion !== 'apiextensions.k8s.io/v1') return check.call(this, o, src); if (!s.group) b.push('spec.group: Required value'); if (!n.plural) b.push('spec.names.plural: Required value'); if (!n.kind) b.push('spec.names.kind: Required value'); if (!/^(Namespaced|Cluster)$/.test(s.scope)) b.push('spec.scope: Unsupported value: "' + (s.scope || '') + '": supported values: "Cluster", "Namespaced"'); if (!(s.versions || []).length) b.push('spec.versions: Required value'); else { var v = s.versions[0]; if (!v.served || !v.storage) b.push('spec.versions[0]: served and storage must be true for the only version'); if (!((v.schema || {}).openAPIV3Schema || {}).type) b.push('spec.versions[0].schema.openAPIV3Schema: Required value: schemas are required'); } if (!b.length && m.name !== n.plural + '.' + s.group) b.push('metadata.name: Invalid value: "' + m.name + '": must be spec.names.plural+"."+spec.group'); if (has.indexOf(n.kind) >= 0) b.push('spec.names.kind: this console keeps the built-in name ' + n.kind + ' for itself'); if (b.length) throw { k8s: 'Invalid', msg: 'The CustomResourceDefinition "' + m.name + '" is invalid: ' + b.join('\n') }; return; }
    if (o && this.crds && this.crds[o.kind] && this.kinds[o.kind][2] === o.apiVersion) { var bad = []; if (!o.metadata || !o.metadata.name) throw { k8s: '', msg: 'error: resource name may not be empty' }; shape((this.crds[o.kind].schema || {}).openAPIV3Schema, o, '', bad); if (bad.length) throw { k8s: 'Invalid', msg: 'The ' + o.kind + ' "' + o.metadata.name + '" is invalid: ' + bad.map(function (x) { return x.replace(/^\./, ''); }).join('\n') }; return; }
    return check.apply(this, arguments);
  };
  var del = C.del; C.del = function (kind, ns, name, opt) { var o = this.get(kind, ns, name), me = this; if (o && kind === 'CustomResourceDefinition') { var K = o.spec.names.kind; this.all(K).forEach(function (x) { me.remove(x); }); delete this.kinds[K]; delete (this.crds || {})[K]; } return del.apply(this, arguments); };

  OPS.command('controller', function (a, io, w) {
    var c = w.ctl; if (a[0] === 'run') { if (w.read(a[1] || '') === null) fail('controller: no such file: ' + (a[1] || '')); w.ctl = { file: w.path(a[1]), log: [], next: w.now + 1, runs: 0 }; w.tick(6); return void io.out('controller started: runs ' + a[1] + ' every 5 seconds\n' + tail(w.ctl, 6)); }
    if (a[0] === 'stop') { w.ctl = null; return void io.out('controller stopped\n'); } if (a[0] === 'logs') { if (!c) fail('controller: nothing is running'); return void io.out(tail(c, 20) || '(no output)\n'); } fail('usage: controller run FILE | logs | stop\n(A stand-in for an operator: it runs your script every 5 seconds.)');
  });
  function tail(c, n) { return c.log.slice(-n).map(function (l) { return l + '\n'; }).join(''); }
  OPS.onTick(function (w) {
    var c = w.ctl; if (!c || w.now < c.next || c.busy) return; c.next = w.now + 5; c.busy = true; c.runs++; var keep = [w.env, w.cwd, w.last, w.tick, w.log, w.nounset]; w.env = Object.assign({}, w.env); w.log = []; w.tick = function () { };
    try { var r = w.exec(w.read(c.file) || '', w.env, null, {}); r.out.split('\n').forEach(function (l) { if (l.trim() && !/ (unchanged)$/.test(l)) c.log.push(w.iso().slice(11, 19) + '  ' + l); }); } catch (e) { c.log.push(w.iso().slice(11, 19) + '  error: ' + (e.ops || e.message)); }
    w.env = keep[0]; w.cwd = keep[1]; w.last = keep[2]; delete w.tick; if (w.tick !== keep[3]) w.tick = keep[3]; w.log = keep[4]; w.nounset = keep[5]; c.busy = false;
  });

  /* ------------------------------------------------------------- ssh onto a node */
  function table(R) { var W = []; R.forEach(function (r) { r.forEach(function (c, i) { W[i] = Math.max(W[i] || 0, String(c).length); }); }); return R.map(function (r) { return r.map(function (c, i) { return i < r.length - 1 ? (c + ' '.repeat(W[i])).slice(0, W[i]) : c; }).join('   ').replace(/\s+$/, ''); }).join('\n') + '\n'; }
  function gb(n) { return n >= 1 ? (Math.round(n * 10) / 10) + 'G' : Math.round(n * 1024) + 'M'; }
  var N_ = {
    hostname: function (a, io) { io.out(this.N.name + '\n'); }, uptime: function (a, io) { io.out(' ' + this.w.iso().slice(11, 19) + ' up 41 days,  3:07,  1 user,  load average: 0.31, 0.28, 0.22\n'); }, whoami: function (a, io) { io.out('learner\n'); },
    // pulls the plug: the node is gone at once, its pods answer nobody, and are replaced after five minutes
    poweroff: function (a, io) { var N = this.N, k = this.k; if (N.name === 'control') fail('This would end the exercise for everybody. Choose a raft.'); N.kubelet = 'inactive'; N.off = true; k.nodeDown(N.name, false); io.err('Connection to ' + N.name + ' closed by remote host.\n'); },
    systemctl: function (a, io) {
      var N = this.N, k = this.k, c = a[0], u = (a[1] || '').replace('.service', ''); if (c === 'daemon-reload') return; if (u !== 'kubelet' && u !== 'containerd') fail('Unit ' + u + '.service could not be found.', 4);
      if (u === 'containerd') { if (c === 'status') io.out('● containerd.service - containerd container runtime\n     Active: active (running)\n'); return; }
      if (c === 'status') { io.out('● kubelet.service - kubelet: The Kubernetes Node Agent\n     Loaded: loaded (/usr/lib/systemd/system/kubelet.service; ' + (N.kubelet === 'inactive' ? 'disabled' : 'enabled') + ')\n     Active: ' + { active: 'active (running)', inactive: 'inactive (dead)', failed: 'activating (auto-restart) (Result: exit-code)' }[N.kubelet] + '\n'); return N.kubelet === 'active' ? 0 : 3; }
      if (c === 'is-active') { io.out(N.kubelet + '\n'); return N.kubelet === 'active' ? 0 : 3; } if (c === 'enable' || c === 'disable') { if (a.indexOf('--now') < 0) return; c = c === 'enable' ? 'start' : 'stop'; } if (c === 'stop') { N.kubelet = 'inactive'; N.t = this.w.now; return; } if (c === 'start' || c === 'restart') { startKubelet(k, N); return; } fail('Unknown command verb ' + c + '.');
    },
    journalctl: function (a, io) {
      var N = this.N, e = kubeletErr(this.k, N), t = 'Dec 28 09:00:0', L = [], n = a.indexOf('-n') >= 0 ? +a[a.indexOf('-n') + 1] : 10; L.push(t + '1 ' + N.name + ' systemd[1]: Started kubelet.service - kubelet: The Kubernetes Node Agent.');
      if (N.kubelet === 'inactive') L.push(t + '2 ' + N.name + ' systemd[1]: Stopping kubelet.service - kubelet: The Kubernetes Node Agent...', t + '2 ' + N.name + ' systemd[1]: kubelet.service: Deactivated successfully.'); else if (N.kubelet === 'failed') { for (var i = 0; i < 2; i++) L.push(t + (3 + i * 2) + ' ' + N.name + ' kubelet[' + (4120 + i) + ']: E1228 "command failed" err="' + (N.err || e || 'exit status 1') + '"', t + (4 + i * 2) + ' ' + N.name + ' systemd[1]: kubelet.service: Main process exited, code=exited, status=1/FAILURE'); } else { L.push(t + '3 ' + N.name + ' kubelet[4120]: I1228 "Kubelet version" kubeletVersion="v' + N.run + '"'); if (used(N) / DISK > 0.9) L.push(t + '5 ' + N.name + ' kubelet[4120]: W1228 "Eviction manager: attempting to reclaim" resourceName="ephemeral-storage"'); if (N.name === 'control' && this.k.badFlag) L.push(t + '6 ' + N.name + ' kubelet[4120]: E1228 "Error syncing pod" err="CrashLoopBackOff: restarting failed container=kube-apiserver"'); }
      io.out(L.slice(-n).join('\n') + '\n');
    },
    df: function (a, io) { var u = used(this.N); io.out(table([['Filesystem', 'Size', 'Used', 'Avail', 'Use%', 'Mounted on'], ['/dev/vda1', DISK + 'G', gb(u), gb(DISK - u), Math.round(u / DISK * 100) + '%', '/']])); },
    du: function (a, io) { var N = this.N, P = a.filter(function (x) { return x[0] !== '-'; }), R = []; if (!P.length) P = ['/var']; P.forEach(function (p) { p = p.replace(/\/\*?$/, '') || '/'; var star = /\*$/.test(a.join(' ')), S = {}; Object.keys(N.big).concat(['/var/lib/containerd/images']).forEach(function (f) { if (f.indexOf(p + '/') !== 0 && f !== p) return; var g = f === '/var/lib/containerd/images' ? N.images : N.big[f], rest = f.slice(p.length + 1).split('/'), d = star ? p + '/' + rest[0] : p; S[d] = (S[d] || 0) + g; if (a.join(' ').indexOf('-a') >= 0) S[f] = g; }); Object.keys(S).forEach(function (d) { R.push([S[d], d]); }); if (!Object.keys(S).length) R.push([0.01, p]); }); io.out(R.sort(function (x, y) { return y[0] - x[0]; }).map(function (r) { return gb(r[0]) + '\t' + r[1] + '\n'; }).join('')); },
    crictl: function (a, io) {
      var N = this.N, k = this.k; if (a[0] === 'rmi' && /--prune/.test(a.join(' '))) { io.out('Deleted: ' + Math.max(0, N.images - 2) + ' unused images\n'); N.images = Math.min(N.images, 2); return; } if (a[0] === 'images') return void io.out('IMAGE                              SIZE\n(' + N.images + ' GB of images in total)\n');
      if (a[0] === 'ps') { var R = [['CONTAINER', 'STATE', 'NAME', 'POD']]; if (N.name === 'control') ['etcd', 'kube-apiserver', 'kube-controller-manager', 'kube-scheduler'].forEach(function (n) { var off = n === 'kube-apiserver' && (k._gone > 3 || k.badFlag); if (off && a.indexOf('-a') < 0) return; R.push([OPS.hex(n, 13), off ? 'Exited' : 'Running', n, n + '-control']); }); k.all('Pod').forEach(function (p) { if (p.spec.nodeName !== N.name || p.static) return; (k.r(p).cs || []).forEach(function (c) { R.push([OPS.hex(p.metadata.name + c.name, 13), c.state === 'running' ? 'Running' : 'Exited', c.name, p.metadata.name]); }); }); return void io.out(table(R)); }
      if (a[0] === 'logs') { if (k.badFlag) return void io.out('Error: unknown flag: ' + k.badFlag + '\n'); return void io.out('(nothing unusual)\n'); } fail('crictl: this console knows ps, ps -a, images, logs and rmi --prune');
    },
    apt: function (a, io) {
      var N = this.N, c = a[0]; if (c === 'update') return void io.out('Reading package lists... Done\n'); if (c === 'clean') return; if (c !== 'install') fail('E: Invalid operation ' + c); a.slice(1).forEach(function (p) { if (p[0] === '-') return; var m = /^(kubeadm|kubelet|kubectl)=v?(\d+\.\d+\.\d+)(-[\d.]+|-\*)?$/.exec(p.replace(/['"]/g, '')); if (!m) fail(/^(kubeadm|kubelet|kubectl)$/.test(p) ? 'E: ' + p + ': name the version too, for example ' + p + '=1.38.1-1.1' : "E: Version for '" + p + "' was not found"); if (/^(1\.3[6789]\.\d+)$/.test(m[2]) === false) fail("E: Version '" + m[2] + "' for '" + m[1] + "' was not found"); N.pkg[m[1]] = m[2]; io.out('Setting up ' + m[1] + ' (' + m[2] + '-1.1) ...\n'); });
    },
    'apt-mark': function (a, io) { io.out(a.slice(1).map(function (p) { return p + (a[0] === 'hold' ? ' set on hold.\n' : ' was no longer on hold.\n'); }).join('')); }, kubelet: function (a, io) { io.out('Kubernetes v' + this.N.pkg.kubelet + '\n'); },
    kubeadm: function (a, io) {
      var N = this.N, k = this.k, c = a.filter(function (x) { return x[0] !== '-'; }).join(' '), cp = N.name === 'control', v = N.pkg.kubeadm; if (/^version/.test(c)) return void io.out('v' + v + '\n');
      if (c === 'certs check-expiration') { if (!cp) fail('error: this node has no certificates of the control plane'); return void io.out(table([['CERTIFICATE', 'EXPIRES', 'RESIDUAL TIME'], ].concat(['admin.conf', 'apiserver', 'apiserver-etcd-client', 'controller-manager.conf', 'etcd-server', 'scheduler.conf'].map(function (n) { return [n, new Date(OPS.START + k.certDays * 864e5).toISOString().slice(0, 10), k.certDays <= 0 ? '<invalid>' : k.certDays + 'd']; })))); }
      if (/^certs renew/.test(c)) { if (!cp) fail('error: this node has no certificates of the control plane'); k.certDays = 365; return void io.out('certificate the apiserver uses to connect to etcd renewed\ncertificate for serving the Kubernetes API renewed\n...\nDone renewing certificates. You must restart the kube-apiserver, kube-controller-manager, kube-scheduler and etcd, so that they can use the new certificates.\n'); }
      if (c === 'upgrade plan') { if (k.down) fail('error: the cluster cannot be reached'); var t = 'v' + v; if (minor(v) <= minor(k.ver)) return void io.out('[upgrade/versions] Cluster version: ' + k.ver + '\n[upgrade/versions] kubeadm version: v' + v + '\n[upgrade/versions] You are using the latest version of this minor release. For the next one, install a newer kubeadm first.\n'); return void io.out('[upgrade/versions] Cluster version: ' + k.ver + '\n[upgrade/versions] kubeadm version: v' + v + '\n\nComponents that must be upgraded manually after you have upgraded the control plane:\n' + table([['COMPONENT', 'NODE', 'CURRENT', 'TARGET']].concat(k.all('Node').map(function (n) { return ['kubelet', n.metadata.name, n.status.version, t]; }))) + '\nYou can now apply the upgrade by executing the following command:\n\n\tkubeadm upgrade apply ' + t + '\n'); }
      if (/^upgrade apply/.test(c)) { var to = bare(c.split(' ')[2] || ''); if (!cp) fail('error: run this on the control plane, and "kubeadm upgrade node" on the others'); if (!to) fail('error: missing version, for example v' + v); if (minor(to) - minor(k.ver) > 1) fail('[upgrade/version] FATAL: the --version argument is invalid due to these fatal errors:\n\n\t- Specified version to upgrade to "v' + to + '" is too high; kubeadm can upgrade only 1 minor version at a time'); if (to !== v) fail('[upgrade/version] FATAL: Specified version to upgrade to "v' + to + '" does not match the kubeadm version "v' + v + '". Upgrade the kubeadm tool first'); if (minor(to) < minor(k.ver)) fail('[upgrade/version] FATAL: downgrades are not supported'); k.w.tick(25); k.ver = 'v' + to; k.all('Pod', 'kube-system').forEach(function (p) { p.spec.containers.forEach(function (x) { if (/registry\.k8s\.io\/kube-/.test(x.image)) x.image = x.image.replace(/:v.*/, ':v' + to); }); }); return void io.out('[upgrade/staticpods] Upgrading your Static Pod-hosted control plane to version "v' + to + '"\n[upgrade] SUCCESS! A control plane node of your cluster was upgraded to "v' + to + '".\n\n[upgrade] Now please proceed with upgrading the rest of the nodes by following the right order.\n'); }
      if (c === 'upgrade node') { if (minor(v) !== minor(k.ver)) fail('error: kubeadm v' + v + ' does not fit the control plane ' + k.ver + '. Install the matching kubeadm first'); N.cfg = v; return void io.out('[upgrade/kubelet-config] Writing kubelet configuration to file "/var/lib/kubelet/config.yaml"\n[upgrade] The configuration for this node was successfully updated!\n[upgrade] Now you should go ahead and upgrade the kubelet package using your package manager.\n'); }
      if (/^token create/.test(c)) return void io.out('kubeadm join 10.0.0.11:6443 --token abcdef.0123456789abcdef --discovery-token-ca-cert-hash sha256:' + OPS.hex('ca', 64) + '\n'); fail('kubeadm: this console knows version, upgrade plan, upgrade apply, upgrade node, certs check-expiration, certs renew all and token create');
    },
    etcdctl: function (a, io) {
      var N = this.N, k = this.k, E = k.etcd, p = a.filter(function (x) { return !/^-/.test(x) && x !== 'table' && x !== 'json'; }), c = p.join(' '); if (N.name !== 'control') fail('{"level":"warn","msg":"retrying of unary invoker failed","error":"connection refused"}');
      if (c === 'endpoint status') return void io.out(table([['ENDPOINT', 'VERSION', 'DB SIZE', 'IN USE', 'IS LEADER', 'REVISION', 'ERRORS'], ['https://127.0.0.1:2379', '3.7.0', gb(E.size / 1024), gb((E.compacted ? 96 : E.size) / 1024), 'true', E.rev, E.alarm ? 'alarm:NOSPACE' : '']])); if (c === 'endpoint health') return void io.out('https://127.0.0.1:2379 is healthy: successfully committed proposal\n');
      if (c === 'alarm list') return void io.out(E.alarm ? 'memberID:8630161756594109333 alarm:NOSPACE\n' : ''); if (/^(compact|compaction) /.test(c)) { var r = +p[1]; if (!(r > 0)) fail('Error: invalid revision'); if (r > E.rev) fail('Error: etcdserver: mvcc: required revision is a future revision'); if (r >= E.rev - 2000) E.compacted = r; return void io.out('compacted revision ' + r + '\n'); }
      if (c === 'fill-up-for-practice') { E.alarm = true; E.size = 2147; return; }
      if (c === 'defrag') { this.w.tick(4); if (E.compacted) E.size = 96; return void io.out('Finished defragmenting etcd member[https://127.0.0.1:2379]\n'); } if (c === 'alarm disarm') { if (E.size > 2000) { io.out('memberID:8630161756594109333 alarm:NOSPACE\n'); this.w.later = 1; return; } E.alarm = false; return void io.out('memberID:8630161756594109333 alarm:NOSPACE\n'); }
      if (/^snapshot save /.test(c)) { this.box.files[p[2]] = N.files[p[2]] = 'etcd snapshot, revision ' + E.rev + '\n'; E.saved = this.w.now; return void io.out('Snapshot saved at ' + p[2] + '\n'); } if (/^member list/.test(c)) return void io.out('7f3a9c21, started, control, https://10.0.0.11:2380, https://10.0.0.11:2379, false\n'); fail('etcdctl: this console knows endpoint status, endpoint health, alarm list, alarm disarm, compact REVISION, defrag, member list and snapshot save FILE');
    }
  };
  N_['apt-get'] = N_.apt;
  function onNode(w, k, N, line) {
    var box = Object.create(w), cx = { N: N, k: k, w: w, box: box }; box.files = N.files; box.cwd = '/root'; box.home = '/root'; box.env = { HOME: '/root', PATH: '/usr/bin', HOSTNAME: N.name }; box.history = []; box.srv = null; box.log = [];
    box.isDir = function (p) { p = this.path(p); return /^\/(tmp|etc|var|root|home|opt|backup)?$/.test(p) || OPS.World.prototype.isDir.call(this, p); };
    var rm = box.remove; box.remove = function (p) { var f = this.path(p); Object.keys(N.big).forEach(function (b) { if (b === f || b.indexOf(f + '/') === 0) delete N.big[b]; }); return OPS.World.prototype.remove.call(this, p); }; var wr = OPS.World.prototype.write; box.write = function (p, t) { delete N.big[this.path(p)]; return wr.call(this, p, t); };
    box.command = function (args, io) { if (args[0] === 'sudo') args = args.slice(1); var n = (args[0] || '').split('/').pop(); if (N_[n]) { try { return N_[n].call(cx, args.slice(1), io) || 0; } catch (e) { if (e && e.ops !== undefined) { io.err(e.ops + (/\n$/.test(e.ops) ? '' : '\n')); return e.code || 1; } throw e; } } if (n === 'truncate') { args.slice(1).forEach(function (f) { if (f[0] === '/') box.write(f, ''); }); return 0; } if (/^(docker|kubectl|helm|tofu|git|argocd|ssh|controller)$/.test(n)) { io.err('bash: ' + n + ': command not found\n'); return 127; } return OPS.World.prototype.command.call(box, args, io); };
    return OPS.World.prototype.exec.call(box, line, box.env, null, {});
  }
  OPS.command('ssh', function (a, io, w) {
    var i = 0; while (a[i] && a[i][0] === '-') i += /^-[iplJo]$/.test(a[i]) ? 2 : 1; var h = (a[i] || '').replace(/^.*@/, ''), k = w.k8s, n = k && k.x && k.all('Node').filter(function (x) { return x.metadata.name === h || x.status.ip === h; })[0]; if (!n) return oldSsh.apply(this, arguments);
    var cmd = a.slice(i + 1).join(' '); if (!cmd) return void io.out('Welcome to Ubuntu 26.04 LTS on ' + h + '\n(You are in. This console cannot keep a second prompt open, so give commands like this: ssh ' + h + ' "systemctl status kubelet")\n');
    var r = onNode(w, k, k.x(n.metadata.name), cmd); io.out(r.out); return r.code;
  });
})();
