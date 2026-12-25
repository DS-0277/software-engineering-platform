/*
 * kube.js: a pretend Kubernetes cluster: the API with its real type checks (optools), the controllers,
 * the scheduler and the kubelet, one step per second. kubenet.js adds services, DNS, network policies and
 * gateways; kubectl.js the command line.
 *
 *   new OPS.World({ cluster: { nodes: 3, cpu: 2000, mem: 4096, autoscale: 5 }, manifests: ['files to apply first'], settle: 30 })
 *   w.k8s.get('Pod', 'default', 'api')   w.k8s.all('Pod', ns)   w.k8s.apply(object, opts)   w.k8s.del(kind, ns, name)
 *
 * What it leaves out: etcd, real certificates, real CPU time. Programs use a believable amount of CPU and memory.
 */
(function () {
  'use strict';
  var OPS = window.OPS;
  // kind: [plural, short names, group/version, namespaced]
  var K = OPS.KINDS = {
    Pod: ['pods', 'po', 'v1', 1], Service: ['services', 'svc', 'v1', 1], ConfigMap: ['configmaps', 'cm', 'v1', 1], Secret: ['secrets', '', 'v1', 1], Namespace: ['namespaces', 'ns', 'v1', 0], Node: ['nodes', 'no', 'v1', 0], Event: ['events', 'ev', 'v1', 1],
    PersistentVolumeClaim: ['persistentvolumeclaims', 'pvc', 'v1', 1], PersistentVolume: ['persistentvolumes', 'pv', 'v1', 0], ServiceAccount: ['serviceaccounts', 'sa', 'v1', 1], Endpoints: ['endpoints', 'ep', 'v1', 1], ResourceQuota: ['resourcequotas', 'quota', 'v1', 1], LimitRange: ['limitranges', 'limits', 'v1', 1],
    Deployment: ['deployments', 'deploy', 'apps/v1', 1], ReplicaSet: ['replicasets', 'rs', 'apps/v1', 1], StatefulSet: ['statefulsets', 'sts', 'apps/v1', 1], DaemonSet: ['daemonsets', 'ds', 'apps/v1', 1],
    Job: ['jobs', '', 'batch/v1', 1], CronJob: ['cronjobs', 'cj', 'batch/v1', 1], HorizontalPodAutoscaler: ['horizontalpodautoscalers', 'hpa', 'autoscaling/v2', 1], PodDisruptionBudget: ['poddisruptionbudgets', 'pdb', 'policy/v1', 1], PriorityClass: ['priorityclasses', 'pc', 'scheduling.k8s.io/v1', 0],
    Ingress: ['ingresses', 'ing', 'networking.k8s.io/v1', 1], IngressClass: ['ingressclasses', '', 'networking.k8s.io/v1', 0], NetworkPolicy: ['networkpolicies', 'netpol', 'networking.k8s.io/v1', 1], EndpointSlice: ['endpointslices', '', 'discovery.k8s.io/v1', 1],
    Gateway: ['gateways', 'gtw', 'gateway.networking.k8s.io/v1', 1], GatewayClass: ['gatewayclasses', 'gc', 'gateway.networking.k8s.io/v1', 0], HTTPRoute: ['httproutes', '', 'gateway.networking.k8s.io/v1', 1], ReferenceGrant: ['referencegrants', 'refgrant', 'gateway.networking.k8s.io/v1', 1],
    StorageClass: ['storageclasses', 'sc', 'storage.k8s.io/v1', 0], Role: ['roles', '', 'rbac.authorization.k8s.io/v1', 1], RoleBinding: ['rolebindings', '', 'rbac.authorization.k8s.io/v1', 1], ClusterRole: ['clusterroles', '', 'rbac.authorization.k8s.io/v1', 0], ClusterRoleBinding: ['clusterrolebindings', '', 'rbac.authorization.k8s.io/v1', 0],
    ValidatingAdmissionPolicy: ['validatingadmissionpolicies', '', 'admissionregistration.k8s.io/v1', 0], ValidatingAdmissionPolicyBinding: ['validatingadmissionpolicybindings', '', 'admissionregistration.k8s.io/v1', 0], CustomResourceDefinition: ['customresourcedefinitions', 'crd,crds', 'apiextensions.k8s.io/v1', 0]
  };
  // add-ons a world can have: { addons: ['argo-rollouts', 'keda'] }
  OPS.ADDONS = {
    'snapshots': { VolumeSnapshot: ['volumesnapshots', 'vs', 'snapshot.storage.k8s.io/v1', 1] }, 'keda': { ScaledObject: ['scaledobjects', 'so', 'keda.sh/v1alpha1', 1] }, 'vpa': { VerticalPodAutoscaler: ['verticalpodautoscalers', 'vpa', 'autoscaling.k8s.io/v1', 1] },
    'argocd': { Application: ['applications', 'app,apps', 'argoproj.io/v1alpha1', 1], ApplicationSet: ['applicationsets', 'appset', 'argoproj.io/v1alpha1', 1], AppProject: ['appprojects', 'appproj', 'argoproj.io/v1alpha1', 1] },
    'rollouts': { Rollout: ['rollouts', 'ro', 'argoproj.io/v1alpha1', 1], AnalysisTemplate: ['analysistemplates', 'at', 'argoproj.io/v1alpha1', 1], AnalysisRun: ['analysisruns', 'ar', 'argoproj.io/v1alpha1', 1] },
    'flux': { GitRepository: ['gitrepositories', 'gitrepo', 'source.toolkit.fluxcd.io/v1', 1], Kustomization: ['kustomizations', 'ks', 'kustomize.toolkit.fluxcd.io/v1', 1], HelmRelease: ['helmreleases', 'hr', 'helm.toolkit.fluxcd.io/v2', 1] },
    'external-secrets': { ExternalSecret: ['externalsecrets', 'es', 'external-secrets.io/v1', 1], ClusterSecretStore: ['clustersecretstores', 'css', 'external-secrets.io/v1', 0], SecretStore: ['secretstores', 'ss', 'external-secrets.io/v1', 1] }, 'sealed-secrets': { SealedSecret: ['sealedsecrets', '', 'bitnami.com/v1alpha1', 1] },
    'cert-manager': { Certificate: ['certificates', 'cert', 'cert-manager.io/v1', 1], ClusterIssuer: ['clusterissuers', '', 'cert-manager.io/v1', 0] }, 'prometheus': { ServiceMonitor: ['servicemonitors', 'smon', 'monitoring.coreos.com/v1', 1], PrometheusRule: ['prometheusrules', 'promrule', 'monitoring.coreos.com/v1', 1] }
  };
  var clone = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
  OPS.clone = clone;
  function E(reason, msg, code) { return { k8s: reason, msg: msg, code: code || 1 }; }
  OPS.cpuM = function (s) { if (s === undefined || s === null) return 0; s = String(s); return /m$/.test(s) ? parseFloat(s) : parseFloat(s) * 1000; };
  OPS.memMi = function (s) { if (s === undefined || s === null) return 0; var m = /^([\d.]+)(Ki|Mi|Gi|Ti|k|M|G|T|m)?$/.exec(String(s)); return m ? +m[1] * ({ Ki: 1 / 1024, Mi: 1, Gi: 1024, Ti: 1048576, k: 1000 / 1048576, M: 1e6 / 1048576, G: 1e9 / 1048576, T: 1e12 / 1048576, m: 1 / 1048576000 }[m[2]] || 1 / 1048576) : 0; };

  function Cluster(w, o) {
    o = o === true ? {} : o; this.w = w; this.o = o; this.store = {}; this.rt = {}; this.events = []; this.kinds = Object.assign({}, K); this.user = 'admin'; this.ns = o.namespace || 'default'; this.rv = 1000; this.addons = {}; this.usedIps = 0; this.ver = o.version || 'v1.38.1';
    var me = this; (o.addons || []).forEach(function (a) { me.addon(a); });
    ['default', 'kube-system', 'kube-public', 'kube-node-lease'].forEach(function (n) { me.put({ apiVersion: 'v1', kind: 'Namespace', metadata: { name: n, labels: { 'kubernetes.io/metadata.name': n } }, _t: -86400 * 12 }); });
    var AN = { argocd: 'argocd', rollouts: 'argo-rollouts', flux: 'flux-system', keda: 'keda', 'external-secrets': 'external-secrets', 'cert-manager': 'cert-manager', prometheus: 'monitoring', kyverno: 'kyverno' }; (o.addons || []).map(function (a) { return AN[a]; }).filter(Boolean).concat(o.namespaces || []).forEach(function (n) { me.put({ apiVersion: 'v1', kind: 'Namespace', metadata: { name: n, labels: { 'kubernetes.io/metadata.name': n } }, _t: -86400 * 12 }); });
    var n = o.nodes || 3; for (var i = 0; i < n; i++) this.addNode(i ? 'raft-' + i : n === 1 ? 'raft-1' : 'control', !i && n > 1);
    this.put({ apiVersion: 'storage.k8s.io/v1', kind: 'StorageClass', metadata: { name: 'standard', annotations: { 'storageclass.kubernetes.io/is-default-class': 'true' } }, provisioner: 'csi.harbour.example', reclaimPolicy: 'Delete', volumeBindingMode: 'WaitForFirstConsumer', allowVolumeExpansion: true, _t: -86400 * 12 });
    this.put({ apiVersion: 'gateway.networking.k8s.io/v1', kind: 'GatewayClass', metadata: { name: 'harbour' }, spec: { controllerName: 'harbour.example/gateway' }, _t: -86400 * 12 });
    ['view', 'edit', 'admin', 'cluster-admin'].forEach(function (r) { me.put({ apiVersion: 'rbac.authorization.k8s.io/v1', kind: 'ClusterRole', metadata: { name: r }, rules: r === 'cluster-admin' ? [{ apiGroups: ['*'], resources: ['*'], verbs: ['*'] }] : r === 'view' ? [{ apiGroups: ['', 'apps', 'batch', 'networking.k8s.io', 'autoscaling'], resources: ['pods', 'pods/log', 'services', 'configmaps', 'endpoints', 'deployments', 'replicasets', 'statefulsets', 'daemonsets', 'jobs', 'cronjobs', 'ingresses', 'events', 'horizontalpodautoscalers', 'persistentvolumeclaims'], verbs: ['get', 'list', 'watch'] }] : [{ apiGroups: ['', 'apps', 'batch', 'networking.k8s.io', 'autoscaling'].concat(r === 'admin' ? ['rbac.authorization.k8s.io'] : []), resources: ['*'], verbs: ['get', 'list', 'watch', 'create', 'update', 'patch', 'delete'] }], _t: -86400 * 12 }); });
    this.system();
  }
  var P = Cluster.prototype;
  OPS.Cluster = Cluster;
  P.addon = function (a) { var me = this; this.addons[a] = true; Object.keys(OPS.ADDONS[a] || {}).forEach(function (k) { me.kinds[k] = OPS.ADDONS[a][k]; }); };
  P.addNode = function (name, control) {
    var o = this.o, i = Object.keys(this.store.Node || {}).length, zone = 'north-' + 'abc'[i % 3];
    this.put({ apiVersion: 'v1', kind: 'Node', metadata: { name: name, labels: Object.assign({ 'kubernetes.io/hostname': name, 'kubernetes.io/arch': 'arm64', 'kubernetes.io/os': 'linux', 'topology.kubernetes.io/zone': zone }, control ? { 'node-role.kubernetes.io/control-plane': '' } : {}, (o.labels || {})[name]) }, spec: { taints: (control ? [{ key: 'node-role.kubernetes.io/control-plane', effect: 'NoSchedule' }] : []).concat((o.taints || {})[name] || []) }, status: { allocatable: { cpu: (o.cpu || 2000) + 'm', memory: (o.mem || 4096) + 'Mi' }, ready: true, version: this.ver, ip: '10.0.0.' + (11 + i) }, _t: this.w.now ? this.w.now : -86400 * 12 });
  };
  // the pods of the control plane, as kubectl get pods -n kube-system shows them
  P.system = function () {
    var me = this, cp = this.store.Node[Object.keys(this.store.Node)[0]].metadata.name, S = ['etcd-' + cp, 'kube-apiserver-' + cp, 'kube-controller-manager-' + cp, 'kube-scheduler-' + cp, 'coredns-' + OPS.word('cd', 9) + '-' + OPS.word('c1', 5), 'coredns-' + OPS.word('cd', 9) + '-' + OPS.word('c2', 5)];
    Object.keys(this.store.Node).forEach(function (n) { S.push('kube-proxy-' + OPS.word('kp' + n, 5)); });
    S.forEach(function (n) { var dns = /^coredns/.test(n), p = { apiVersion: 'v1', kind: 'Pod', metadata: { name: n, namespace: 'kube-system', labels: dns ? { 'k8s-app': 'kube-dns' } : { component: n.replace(/-[^-]*$/, ''), tier: 'control-plane' } }, spec: { nodeName: cp, containers: [{ name: n.split('-').slice(0, dns ? 1 : -1).join('-') || n, image: 'registry.k8s.io/' + (dns ? 'coredns/coredns:v1.14.0' : n.replace(/-[^-]*$/, '') + ':' + me.ver) }] }, static: true, _t: -86400 * 12 }; me.put(p); me.rt['kube-system/' + n] = { sys: true, ready: true, ip: '10.0.0.11', cs: [{ name: p.spec.containers[0].name, state: 'running', since: -86400 * 12, restarts: 0, ready: true }] }; });
    this.put({ apiVersion: 'v1', kind: 'Service', metadata: { name: 'kubernetes', namespace: 'default' }, spec: { clusterIP: '10.96.0.1', type: 'ClusterIP', ports: [{ name: 'https', port: 443, targetPort: 6443 }] }, _t: -86400 * 12 });
    this.put({ apiVersion: 'v1', kind: 'Service', metadata: { name: 'kube-dns', namespace: 'kube-system' }, spec: { clusterIP: '10.96.0.10', type: 'ClusterIP', selector: { 'k8s-app': 'kube-dns' }, ports: [{ name: 'dns', port: 53, protocol: 'UDP' }] }, _t: -86400 * 12 });
  };

  /* ------------------------------------------------------------- the store */
  P.key = function (kind, ns, name) { return this.kinds[kind] && !this.kinds[kind][3] ? name : (ns || 'default') + '/' + name; };
  P.put = function (o) {
    var S = this.store[o.kind] = this.store[o.kind] || {}, m = o.metadata; if (this.kinds[o.kind] && this.kinds[o.kind][3] && !m.namespace) m.namespace = 'default';
    if (o._t === undefined) o._t = this.w.now; m.uid = m.uid || OPS.hex('u' + (++this.rv), 8) + '-' + OPS.hex('v' + this.rv, 4) + '-4' + OPS.hex('w' + this.rv, 3) + '-9' + OPS.hex('x' + this.rv, 3) + '-' + OPS.hex('y' + this.rv, 12); m.resourceVersion = String(++this.rv);
    S[this.key(o.kind, m.namespace, m.name)] = o; this.dirty = true; return o;
  };
  P.get = function (kind, ns, name) { var S = this.store[kind]; return S && S[this.key(kind, ns, name)] || null; };
  P.all = function (kind, ns) { var S = this.store[kind] || {}, me = this; return Object.keys(S).map(function (k) { return S[k]; }).filter(function (o) { return !ns || !me.kinds[kind] || !me.kinds[kind][3] || o.metadata.namespace === ns; }); };
  P.event = function (o, type, reason, msg, from) {
    var id = o.kind + '/' + (o.metadata.namespace || '') + '/' + o.metadata.name, e = this.events.filter(function (x) { return x.id === id && x.reason === reason && x.msg === msg; })[0];
    if (e) { e.n++; e.last = this.w.now; } else this.events.push({ id: id, kind: o.kind, name: o.metadata.name, ns: o.metadata.namespace || 'default', type: type, reason: reason, msg: msg, from: from, n: 1, first: this.w.now, last: this.w.now });
    if (this.events.length > 500) this.events.splice(0, 100);
  };
  OPS.matches = function (sel, labels) {
    if (!sel) return false; labels = labels || {};
    if (!sel.matchLabels && !sel.matchExpressions) { if (sel.matchLabels === undefined && sel.matchExpressions === undefined && Object.keys(sel).length === 0) return true; }
    var ml = sel.matchLabels || {}; for (var k in ml) if (labels[k] !== String(ml[k])) return false;
    return (sel.matchExpressions || []).every(function (e) { var v = labels[e.key]; return e.operator === 'In' ? (e.values || []).indexOf(v) >= 0 : e.operator === 'NotIn' ? (e.values || []).indexOf(v) < 0 : e.operator === 'Exists' ? v !== undefined : e.operator === 'DoesNotExist' ? v === undefined : e.operator === 'Gt' ? +v > +e.values[0] : +v < +e.values[0]; });
  };
  function has(sel, labels) { var n = 0; for (var k in sel || {}) { n++; if ((labels || {})[k] !== String(sel[k])) return false; } return n > 0; }
  OPS.has = has;

  // checks one object the way the API server does; returns the object, or throws { k8s, msg }
  P.check = function (o, src) {
    var kd = this.kinds[o.kind], m = o.metadata || {};
    if (!o.kind) throw E('', 'error: error validating "' + src + '": error validating data: kind not set; if you choose to ignore these errors, turn validation off with --validate=false');
    if (!o.apiVersion) throw E('', 'error: error validating "' + src + '": error validating data: apiVersion not set; if you choose to ignore these errors, turn validation off with --validate=false');
    if (!kd || (kd[2] !== o.apiVersion && !(o.kind === 'HorizontalPodAutoscaler' && o.apiVersion === 'autoscaling/v1'))) throw E('', 'error: resource mapping not found for name: "' + (m.name || '') + '" namespace: "' + (m.namespace || '') + '" from "' + src + '": no matches for kind "' + o.kind + '" in version "' + o.apiVersion + '"\nensure CRDs are installed first');
    if (!m.name && !m.generateName) throw E('', 'error: error when retrieving current configuration of:\nResource: "' + kd[2] + '", Kind=' + o.kind + '\nresource name may not be empty');
    var R = o.kind + (kd[2].indexOf('/') > 0 ? '.' + kd[2].split('/')[0] : '');
    if (m.name && !/^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$/.test(m.name) && !/^(Role|ClusterRole)/.test(o.kind)) throw E('Invalid', 'The ' + o.kind + ' "' + m.name + '" is invalid: metadata.name: Invalid value: "' + m.name + '": a lowercase RFC 1123 subdomain must consist of lower case alphanumeric characters, \'-\' or \'.\', and must start and end with an alphanumeric character');
    if (/^(SealedSecret|ApplicationSet)$/.test(o.kind)) return; var bad = [], s = o.spec || {}, tpl = o.kind === 'Pod' ? o : o.kind === 'CronJob' ? ((s.jobTemplate || {}).spec || {}).template : s.template;
    if (/^(Deployment|ReplicaSet|StatefulSet|DaemonSet|Rollout)$/.test(o.kind)) {
      if (!s.selector) bad.push('spec.selector: Required value'); if (!s.template && o.kind !== 'Rollout') bad.push('spec.template: Required value');
      else if (s.selector && s.template && !OPS.matches(s.selector, (s.template.metadata || {}).labels)) bad.push('spec.template.metadata.labels: Invalid value: ' + JSON.stringify((s.template.metadata || {}).labels || null) + ': `selector` does not match template `labels`');
      if (s.replicas < 0) bad.push('spec.replicas: Invalid value: ' + s.replicas + ': must be greater than or equal to 0');
      var ru = (s.strategy || {}).rollingUpdate; if (o.kind === 'Deployment' && ru && /^0%?$/.test(String(ru.maxSurge)) && /^0%?$/.test(String(ru.maxUnavailable))) bad.push('spec.strategy.rollingUpdate.maxUnavailable: Invalid value: 0: may not be 0 when `maxSurge` is 0');
    }
    if (tpl) {
      var ps = tpl.spec || {}, at = o.kind === 'Pod' ? 'spec' : o.kind === 'CronJob' ? 'spec.jobTemplate.spec.template.spec' : 'spec.template.spec', vols = (ps.volumes || []).map(function (v) { return v.name; }).concat(((s.volumeClaimTemplates) || []).map(function (v) { return v.metadata.name; })), names = {};
      if (!(ps.containers || []).length) bad.push(at + '.containers: Required value');
      [['initContainers', ps.initContainers], ['containers', ps.containers]].forEach(function (g) { (g[1] || []).forEach(function (c, i) {
        var p = at + '.' + g[0] + '[' + i + ']'; if (!c.name) bad.push(p + '.name: Required value'); else if (names[c.name]) bad.push(p + '.name: Duplicate value: "' + c.name + '"'); names[c.name] = 1; if (!c.image) bad.push(p + '.image: Required value');
        (c.volumeMounts || []).forEach(function (v, j) { if (vols.indexOf(v.name) < 0) bad.push(p + '.volumeMounts[' + j + '].name: Not found: "' + v.name + '"'); });
        var r = c.resources || {}; ['cpu', 'memory'].forEach(function (k) { var q = (r.requests || {})[k], l = (r.limits || {})[k], f = k === 'cpu' ? OPS.cpuM : OPS.memMi; if (q !== undefined && l !== undefined && f(q) > f(l)) bad.push(p + '.resources.requests: Invalid value: "' + q + '": must be less than or equal to ' + k + ' limit of ' + l); });
        ['livenessProbe', 'readinessProbe', 'startupProbe'].forEach(function (k) { var b = c[k]; if (b && !b.httpGet && !b.tcpSocket && !b.exec && !b.grpc) bad.push(p + '.' + k + ': Required value: must specify a handler type'); });
      }); });
      if ((o.kind === 'Job' || o.kind === 'CronJob') && (!ps.restartPolicy || ps.restartPolicy === 'Always')) bad.push(at + '.restartPolicy: Required value: valid values: "OnFailure", "Never"');
      if (/^(Deployment|StatefulSet|DaemonSet|ReplicaSet)$/.test(o.kind) && ps.restartPolicy && ps.restartPolicy !== 'Always') bad.push(at + '.restartPolicy: Unsupported value: "' + ps.restartPolicy + '": supported values: "Always"');
    }
    if (o.kind === 'Service') (s.ports || []).forEach(function (p, i) { if (!p.port) bad.push('spec.ports[' + i + '].port: Required value'); if (s.ports.length > 1 && !p.name) bad.push('spec.ports[' + i + '].name: Required value'); if (p.nodePort && (p.nodePort < 30000 || p.nodePort > 32767)) bad.push('spec.ports[' + i + '].nodePort: Invalid value: ' + p.nodePort + ': provided port is not in the valid range. The range of valid ports is 30000-32767'); });
    if (o.kind === 'PodDisruptionBudget' && s.minAvailable !== undefined && s.maxUnavailable !== undefined) bad.push('spec: Invalid value: minAvailable and maxUnavailable cannot be both set');
    if (o.kind === 'CronJob' && !/^(\S+\s+){4}\S+$|^@/.test(s.schedule || '')) bad.push('spec.schedule: Invalid value: "' + s.schedule + '": expected exactly 5 fields');
    if (o.kind === 'PersistentVolumeClaim' && !(s.accessModes || []).length) bad.push('spec.accessModes: Required value: at least 1 access mode is required');
    if (bad.length) throw E('Invalid', 'The ' + o.kind + ' "' + m.name + '" is invalid: ' + (bad.length > 1 ? '\n* ' + bad.join('\n* ') : bad[0]));
    return R;
  };
  P.admit = function (o, op) {
    var me = this, m = o.metadata, kd = this.kinds[o.kind], full = kd[0] + (kd[2].indexOf('/') > 0 ? '.' + kd[2].split('/')[0] : '');
    if (kd[3] && !this.get('Namespace', '', m.namespace || 'default')) throw E('NotFound', 'Error from server (NotFound): error when creating: namespaces "' + m.namespace + '" not found');
    var tpl = o.kind === 'Pod' ? o.spec : o.spec && o.spec.template && o.spec.template.spec, wl = tpl && kd[3] && ((this.get('Namespace', '', m.namespace).metadata.labels || {})['pod-security.kubernetes.io/warn']); if (wl && wl !== 'privileged' && !(m.ownerReferences || []).length && OPS.psa(tpl, wl).length) this.warn = 'Warning: would violate PodSecurity "' + wl + ':latest": ' + OPS.psa(tpl, wl).join(', ');
    if (o.kind === 'Pod' && op === 'CREATE') {
      var ns = this.get('Namespace', '', m.namespace), lv = (ns.metadata.labels || {})['pod-security.kubernetes.io/enforce']; if (lv && lv !== 'privileged') { var v = OPS.psa(o.spec, lv); if (v.length) throw E('Forbidden', 'pods "' + m.name + '" is forbidden: violates PodSecurity "' + lv + ':latest": ' + v.join(', ')); }
      this.all('LimitRange', m.namespace).forEach(function (l) { (l.spec.limits || []).forEach(function (x) { if (x.type === 'Container') o.spec.containers.forEach(function (c) { c.resources = c.resources || {}; ['requests', 'limits'].forEach(function (k) { var d = x[k === 'requests' ? 'defaultRequest' : 'default'] || (k === 'requests' ? x.default : null); if (d) c.resources[k] = Object.assign({}, d, c.resources[k]); }); }); }); });
      this.all('ResourceQuota', m.namespace).forEach(function (q) { var h = q.spec.hard || {}, use = me.quotaUse(m.namespace), my = podReq(o.spec), over = []; Object.keys(h).forEach(function (k) { var kk = k.replace(/^requests\./, ''), isL = /^limits\./.test(k), add = k === 'pods' ? 1 : isL ? podReq(o.spec, 'limits')[k.slice(7)] : my[kk], cap = k === 'pods' ? +h[k] : /cpu/.test(k) ? OPS.cpuM(h[k]) : OPS.memMi(h[k]); if (k !== 'pods' && !add && /cpu|memory/.test(k)) throw E('Forbidden', 'pods "' + m.name + '" is forbidden: failed quota: ' + q.metadata.name + ': must specify ' + k + ' for: ' + o.spec.containers.map(function (c) { return c.name; }).join(',')); if (use[k] !== undefined && use[k] + add > cap) over.push(k); }); if (over.length) throw E('Forbidden', 'pods "' + m.name + '" is forbidden: exceeded quota: ' + q.metadata.name + ', requested: ' + over.map(function (k) { return k + '=' + (k === 'pods' ? 1 : /cpu/.test(k) ? (my.cpu + 'm') : my.memory + 'Mi'); }).join(',') + ', used: ' + over.map(function (k) { return k + '=' + (k === 'pods' ? use[k] : /cpu/.test(k) ? use[k] + 'm' : use[k] + 'Mi'); }).join(',') + ', limited: ' + over.map(function (k) { return k + '=' + h[k]; }).join(',')); });
    }
    this.all('ValidatingAdmissionPolicyBinding').forEach(function (b) {
      var p = me.get('ValidatingAdmissionPolicy', '', b.spec.policyName); if (!p) return;
      var hit = ((p.spec.matchConstraints || {}).resourceRules || []).some(function (r) { return r.resources.some(function (x) { return x === '*' || x === kd[0]; }) && r.operations.some(function (x) { return x === '*' || x === op; }); });
      var ns2 = ((b.spec.matchResources || {}).namespaceSelector); if (ns2 && m.namespace && !OPS.matches(ns2, (me.get('Namespace', '', m.namespace) || { metadata: {} }).metadata.labels)) return; if (!hit) return;
      (p.spec.validations || []).forEach(function (v) {
        var r = OPSTOOLS.call('cel.eval', { Expr: v.expression, Vars: { object: o, oldObject: null, request: { operation: op, namespace: m.namespace || '' }, params: null, namespaceObject: m.namespace ? clone(me.get('Namespace', '', m.namespace)) : null } });
        if (r.error ? (p.spec.failurePolicy || 'Fail') === 'Fail' : r.value !== true) { var msg = r.error ? 'expression \'' + v.expression + '\' resulted in error: ' + r.error : v.message || 'failed expression: ' + v.expression; if ((b.spec.validationActions || ['Deny']).indexOf('Deny') >= 0) throw E('Forbidden', 'The ' + full + ' "' + m.name + '" is invalid: : ValidatingAdmissionPolicy \'' + p.metadata.name + '\' with binding \'' + b.metadata.name + '\' denied request: ' + msg); me.warn = 'Warning: Validation failed for ValidatingAdmissionPolicy \'' + p.metadata.name + '\' with binding \'' + b.metadata.name + '\': ' + msg; }
      });
    });
  };
  function podReq(s, k) { var r = { cpu: 0, memory: 0 }; (s.containers || []).concat((s.initContainers || []).filter(function (c) { return c.restartPolicy === 'Always'; })).forEach(function (c) { var x = (c.resources || {}), q = k ? x[k] || {} : Object.assign({}, x.limits, x.requests); r.cpu += OPS.cpuM(q.cpu); r.memory += OPS.memMi(q.memory); }); return r; }
  OPS.podReq = podReq;
  P.quotaUse = function (ns) { var u = { pods: 0, 'requests.cpu': 0, 'requests.memory': 0, 'limits.cpu': 0, 'limits.memory': 0 }; this.all('Pod', ns).forEach(function (p) { u.pods++; var r = podReq(p.spec), l = podReq(p.spec, 'limits'); u['requests.cpu'] += r.cpu; u['requests.memory'] += r.memory; u['limits.cpu'] += l.cpu; u['limits.memory'] += l.memory; }); u.cpu = u['requests.cpu']; u.memory = u['requests.memory']; return u; };
  // Pod Security Standards
  OPS.psa = function (s, level) {
    var bad = [], ps = s.securityContext || {}, C = (s.initContainers || []).concat(s.containers || []), nm = function (f) { var l = C.filter(f).map(function (c) { return '"' + c.name + '"'; }); return l.length ? (l.length > 1 ? 'containers ' : 'container ') + l.join(', ') : ''; }, x, sc = function (c) { return c.securityContext || {}; };
    if ((x = nm(function (c) { return sc(c).privileged; }))) bad.push('privileged (' + x + ' must not set securityContext.privileged=true)');
    if (s.hostNetwork || s.hostPID || s.hostIPC) bad.push('host namespaces (' + ['hostNetwork', 'hostPID', 'hostIPC'].filter(function (k) { return s[k]; }).join('=true, ') + '=true)');
    if ((s.volumes || []).some(function (v) { return v.hostPath; })) bad.push('hostPath volumes (volume "' + s.volumes.filter(function (v) { return v.hostPath; })[0].name + '")');
    var CAP = ['AUDIT_WRITE', 'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'MKNOD', 'NET_BIND_SERVICE', 'SETFCAP', 'SETGID', 'SETPCAP', 'SETUID', 'SYS_CHROOT'], add = function (c) { return ((sc(c).capabilities || {}).add || []).filter(function (n) { return level === 'restricted' ? n !== 'NET_BIND_SERVICE' : CAP.indexOf(n) < 0; }); };
    if ((x = nm(function (c) { return add(c).length; }))) bad.push('non-default capabilities (' + x + ' must not include ' + C.map(add).join(',').split(',').filter(Boolean).map(function (n) { return '"' + n + '"'; }).join(', ') + ' in securityContext.capabilities.add)');
    if (level === 'restricted') {
      if ((x = nm(function (c) { return sc(c).allowPrivilegeEscalation !== false; }))) bad.push('allowPrivilegeEscalation != false (' + x + ' must set securityContext.allowPrivilegeEscalation=false)');
      if ((x = nm(function (c) { return ((sc(c).capabilities || {}).drop || []).indexOf('ALL') < 0; }))) bad.push('unrestricted capabilities (' + x + ' must set securityContext.capabilities.drop=["ALL"])');
      if ((x = nm(function (c) { return !(sc(c).runAsNonRoot === true || (sc(c).runAsNonRoot === undefined && ps.runAsNonRoot === true)); }))) bad.push('runAsNonRoot != true (pod or ' + x + ' must set securityContext.runAsNonRoot=true)');
      if ((x = nm(function (c) { return !(/^(RuntimeDefault|Localhost)$/.test((sc(c).seccompProfile || ps.seccompProfile || {}).type)); }))) bad.push('seccompProfile (pod or ' + x + ' must set securityContext.seccompProfile.type to "RuntimeDefault" or "Localhost")');
    }
    return bad;
  };
  // apply: 'created', 'configured' or 'unchanged'
  P.apply = function (o, opt) {
    opt = opt || {}; o = clone(o); var kd = this.kinds[o.kind]; if (kd && kd[3] && !(o.metadata || {}).namespace) { o.metadata = o.metadata || {}; o.metadata.namespace = opt.ns || this.ns; } if (o.kind === 'Secret' && o.stringData) { o.data = o.data || {}; Object.keys(o.stringData).forEach(function (k) { o.data[k] = OPS.b64(String(o.stringData[k])); }); delete o.stringData; } if (o.kind === 'Secret' && !o.type) o.type = 'Opaque';
    this.check(o, opt.src || 'STDIN'); this.warn = ''; var m = o.metadata, old = this.get(o.kind, m.namespace, m.name);
    if (!old && m.generateName && !m.name) m.name = m.generateName + OPS.word('g' + this.w.id(), 5);
    if (!old) { this.admit(o, 'CREATE'); if (opt.dry) return 'created'; o._applied = clone(o); this.put(o); this.created(o); return 'created'; }
    if (opt.create) throw E('AlreadyExists', 'Error from server (AlreadyExists): ' + (opt.src ? 'error when creating "' + opt.src + '": ' : '') + kd[0] + (kd[2].indexOf('/') > 0 ? '.' + kd[2].split('/')[0] : '') + ' "' + m.name + '" already exists');
    var last = old._applied || {}, next = {}; ['apiVersion', 'kind'].forEach(function (k) { next[k] = o[k]; });
    Object.keys(Object.assign({}, old, o)).forEach(function (k) { if (/^(_|metadata$|status$|apiVersion$|kind$)/.test(k)) return; next[k] = keep(old[k], last[k], o[k]); if (next[k] === undefined) delete next[k]; });
    next.metadata = Object.assign({}, old.metadata, { labels: keep(old.metadata.labels, (last.metadata || {}).labels, m.labels), annotations: keep(old.metadata.annotations, (last.metadata || {}).annotations, m.annotations) }); if (!next.metadata.labels) delete next.metadata.labels; if (!next.metadata.annotations) delete next.metadata.annotations;
    if (/^(Deployment|StatefulSet|DaemonSet)$/.test(o.kind) && JSON.stringify(next.spec.selector) !== JSON.stringify(old.spec.selector)) throw E('Invalid', 'The ' + o.kind + ' "' + m.name + '" is invalid: spec.selector: Invalid value: ' + JSON.stringify(next.spec.selector) + ': field is immutable');
    if (o.kind === 'StatefulSet' && JSON.stringify(next.spec.volumeClaimTemplates) !== JSON.stringify(old.spec.volumeClaimTemplates)) throw E('Forbidden', 'The StatefulSet "' + m.name + '" is invalid: spec: Forbidden: updates to statefulset spec for fields other than \'replicas\', \'ordinals\', \'template\', \'updateStrategy\', \'persistentVolumeClaimRetentionPolicy\' and \'minReadySeconds\' are forbidden');
    if (o.kind === 'Job' && JSON.stringify(next.spec.template) !== JSON.stringify(old.spec.template)) throw E('Invalid', 'The Job "' + m.name + '" is invalid: spec.template: Invalid value: field is immutable');
    if (o.kind === 'Pod') { var me2 = this, a = clone(next.spec), b = clone(old.spec); [a, b].forEach(function (s) { delete s.nodeName; (s.containers || []).forEach(function (c) { delete c.image; if (me2.resizing) delete c.resources; }); }); delete b.serviceAccountName; delete a.serviceAccountName; if (JSON.stringify(sortKeys(a)) !== JSON.stringify(sortKeys(b))) throw E('Forbidden', 'The Pod "' + m.name + '" is invalid: spec: Forbidden: pod updates may not change fields other than `spec.containers[*].image`,`spec.initContainers[*].image`,`spec.activeDeadlineSeconds`,`spec.tolerations` (only additions to existing tolerations),`spec.terminationGracePeriodSeconds`'); next.spec.nodeName = old.spec.nodeName; }
    if (o.kind === 'PersistentVolumeClaim' && OPS.memMi((((next.spec || {}).resources || {}).requests || {}).storage) < OPS.memMi((((old.spec || {}).resources || {}).requests || {}).storage)) throw E('Forbidden', 'The PersistentVolumeClaim "' + m.name + '" is invalid: spec.resources.requests.storage: Forbidden: field can not be less than status.capacity');
    if (o.kind === 'PersistentVolumeClaim' && OPS.memMi(next.spec.resources.requests.storage) > OPS.memMi(old.spec.resources.requests.storage) && (this.get('StorageClass', '', old.spec.storageClassName || 'standard') || {}).allowVolumeExpansion === false) throw E('Forbidden', 'persistentvolumeclaims "' + m.name + '" is forbidden: only dynamically provisioned pvc can be resized and the storageclass that provisions the pvc must support resize');
    if ((o.kind === 'ConfigMap' || o.kind === 'Secret') && old.immutable && JSON.stringify(next.data) !== JSON.stringify(old.data)) throw E('Forbidden', 'The ' + o.kind + ' "' + m.name + '" is invalid: data: Forbidden: field is immutable when `immutable` is set');
    var same = JSON.stringify(sortKeys(strip(next))) === JSON.stringify(sortKeys(strip(old))); if (same) return 'unchanged'; this.admit(next, 'UPDATE'); if (opt.dry) return 'configured';
    next._t = old._t; next.status = old.status; next._applied = clone(o); Object.keys(old).forEach(function (k) { if (k[0] === '_' && next[k] === undefined) next[k] = old[k]; }); if (/^(ConfigMap|Secret)$/.test(o.kind) && JSON.stringify(old.data) !== JSON.stringify(next.data)) { if (old._changed === undefined || this.w.now - old._changed >= 60) next._was = clone(old.data); next._changed = this.w.now; } this.put(next); return 'configured';
  };
  function strip(o) { var c = {}; Object.keys(o).forEach(function (k) { if (k[0] !== '_' && k !== 'status') c[k] = o[k]; }); c.metadata = { labels: o.metadata.labels, annotations: o.metadata.annotations, name: o.metadata.name }; return c; }
  function sortKeys(o) { if (Array.isArray(o)) return o.map(sortKeys); if (o && typeof o === 'object') { var r = {}; Object.keys(o).sort().forEach(function (k) { if (o[k] !== undefined) r[k] = sortKeys(o[k]); }); return r; } return o; }
  OPS.sortKeys = sortKeys;
  // three-way merge: fields that somebody else set stay, fields that left the file go
  function keep(live, last, want) {
    if (want === undefined) return last === undefined ? live : undefined;
    if (!live || typeof want !== 'object' || Array.isArray(want) || typeof live !== 'object' || Array.isArray(live) || want === null) return want;
    var o = {}; Object.keys(live).concat(Object.keys(want)).forEach(function (k) { var v = keep(live[k], (last || {})[k], want[k]); if (v !== undefined) o[k] = v; }); return o;
  }
  P.created = function (o) {
    if (o.kind === 'Service') { var s = o.spec; s.type = s.type || 'ClusterIP'; if (s.clusterIP === undefined) s.clusterIP = '10.96.' + (OPS.hash(o.metadata.uid) % 200 + 10) + '.' + (OPS.hash(o.metadata.uid + 1) % 250 + 2); (s.ports || []).forEach(function (p) { if (/NodePort|LoadBalancer/.test(s.type) && !p.nodePort) p.nodePort = 30000 + OPS.hash(o.metadata.uid + p.port) % 2700; }); }
    if (o.kind === 'Namespace') { o.metadata.labels = Object.assign({ 'kubernetes.io/metadata.name': o.metadata.name }, o.metadata.labels); }
  };
  P.del = function (kind, ns, name, opt) {
    var o = this.get(kind, ns, name), me = this; opt = opt || {}; if (!o) return false; this.dirty = true;
    if (kind === 'Pod') { this.killPod(o, opt.force ? 0 : opt.grace); return true; }
    if (kind === 'PersistentVolumeClaim') { var used = this.all('Pod', ns).some(function (p) { return (p.spec.volumes || []).some(function (v) { return v.persistentVolumeClaim && v.persistentVolumeClaim.claimName === name; }); }); if (used) { o._del = true; return true; } this.dropPvc(o); return true; }
    if (kind === 'Node') { this.all('Pod').forEach(function (p) { if (p.spec.nodeName === name) me.remove(p); }); }
    this.remove(o);
    if (kind === 'Namespace') Object.keys(this.kinds).forEach(function (k) { if (me.kinds[k][3]) me.all(k, name).forEach(function (x) { if (x.kind === 'Pod') me.killPod(x); else me.remove(x); }); });
    if (opt.orphan) return true;
    ['ReplicaSet', 'Pod', 'Job', 'AnalysisRun'].forEach(function (k) { me.all(k).forEach(function (x) { if ((x.metadata.ownerReferences || []).some(function (r) { return r.uid === o.metadata.uid; })) me.del(k, x.metadata.namespace, x.metadata.name); }); });
    return true;
  };
  P.dropPvc = function (o) { var pv = this.get('PersistentVolume', '', (o.spec || {}).volumeName); this.remove(o); if (pv) { if ((pv.spec.persistentVolumeReclaimPolicy || 'Delete') === 'Delete') this.remove(pv); else pv.status = { phase: 'Released' }; } };
  P.remove = function (o) { var S = this.store[o.kind], k = this.key(o.kind, o.metadata.namespace, o.metadata.name); if (S && S[k] === o) delete S[k]; if (o.kind === 'Pod') delete this.rt[o.metadata.namespace + '/' + o.metadata.name]; this.dirty = true; };
  function own(o) { return [{ apiVersion: o.apiVersion, kind: o.kind, name: o.metadata.name, uid: o.metadata.uid, controller: true }]; }
  function ownedBy(x, o) { return (x.metadata.ownerReferences || []).some(function (r) { return r.uid === o.metadata.uid; }); }
  P.children = function (kind, o) { return this.all(kind, o.metadata.namespace).filter(function (x) { return ownedBy(x, o); }); };
  P.r = function (p) { return this.rt[p.metadata.namespace + '/' + p.metadata.name] || {}; };

  /* ------------------------------------------------------------- pods from a template */
  P.podFrom = function (o, tpl, name, extra) {
    var p = { apiVersion: 'v1', kind: 'Pod', metadata: { name: name, namespace: o.metadata.namespace, labels: Object.assign({}, (tpl.metadata || {}).labels, extra), annotations: clone((tpl.metadata || {}).annotations), ownerReferences: own(o) }, spec: clone(tpl.spec) };
    if (!p.metadata.annotations) delete p.metadata.annotations;
    try { this.admit(p, 'CREATE'); } catch (e) { if (!e.k8s) throw e; this.event(o, 'Warning', 'FailedCreate', 'Error creating: ' + e.msg, 'controller'); o._denied = e.msg; return null; }
    delete o._denied; this.put(p); this.event(o, 'Normal', 'SuccessfulCreate', 'Created pod: ' + name, o.kind.toLowerCase() + '-controller'); return p;
  };
  P.alive = function (p) { return !this.r(p).term && !/Succeeded|Failed/.test(this.phase(p)); };
  P.phase = function (p) { var r = this.r(p); if (r.sys) return 'Running'; if (r.evicted) return 'Failed'; if (!p.spec.nodeName || !r.cs) return 'Pending'; var main = r.cs.filter(function (c) { return !c.init; }); if (main.every(function (c) { return c.state === 'terminated' && !c.again; })) return main.some(function (c) { return c.code; }) ? 'Failed' : 'Succeeded'; return main.some(function (c) { return c.started !== undefined; }) ? 'Running' : 'Pending'; };

  /* ------------------------------------------------------------- controllers */
  function pct(v, n, up) { if (v === undefined) v = '25%'; return /%$/.test(v) ? Math[up ? 'ceil' : 'floor'](parseFloat(v) / 100 * n) : +v; }
  P.tplHash = function (t) { return OPS.word(JSON.stringify(sortKeys(t)), 9); };
  P.deployment = function (d) {
    var me = this, s = d.spec, want = s.replicas === undefined ? 1 : s.replicas, sets = this.children('ReplicaSet', d), h = this.tplHash(s.template), cur = sets.filter(function (r) { return r._hash === h; })[0], w = this.w;
    if (s.paused && cur === undefined && sets.length) { this.dStatus(d, sets, sets[sets.length - 1]); return; }
    if (!cur) { var rev = Math.max.apply(null, [0].concat(sets.map(function (r) { return +r.metadata.annotations['deployment.kubernetes.io/revision']; }))) + 1; cur = this.put({ apiVersion: 'apps/v1', kind: 'ReplicaSet', metadata: { name: d.metadata.name + '-' + h, namespace: d.metadata.namespace, labels: Object.assign({}, (s.template.metadata || {}).labels, { 'pod-template-hash': h }), annotations: Object.assign({ 'deployment.kubernetes.io/revision': String(rev) }, (d.metadata.annotations || {})['kubernetes.io/change-cause'] ? { 'kubernetes.io/change-cause': d.metadata.annotations['kubernetes.io/change-cause'] } : {}), ownerReferences: own(d) }, spec: { replicas: 0, selector: s.selector, template: clone(s.template) }, _hash: h }); d.metadata.annotations = Object.assign({}, d.metadata.annotations, { 'deployment.kubernetes.io/revision': String(rev) }); sets.push(cur); d._since = w.now; d._best = -1; }
    else if (cur !== sets.slice().sort(function (a, b) { return revOf(b) - revOf(a); })[0]) { var top = Math.max.apply(null, sets.map(revOf)) + 1; cur.metadata.annotations['deployment.kubernetes.io/revision'] = String(top); d.metadata.annotations['deployment.kubernetes.io/revision'] = String(top); d._since = w.now; d._best = -1; }
    if (s.paused) { this.dStatus(d, sets, cur); return; }
    var st = s.strategy || {}, olds = sets.filter(function (r) { return r !== cur; }), oldPods = 0, avail = 0, total = 0, minR = s.minReadySeconds || 0;
    sets.forEach(function (r) { me.children('Pod', r).forEach(function (p) { if (!me.alive(p)) return; total++; if (r !== cur) oldPods++; if (me.r(p).ready && w.now - me.r(p).readyAt >= minR) avail++; }); });
    function scale(r, n, why) { if (r.spec.replicas === n) return; me.event(d, 'Normal', 'ScalingReplicaSet', 'Scaled ' + (n > r.spec.replicas ? 'up' : 'down') + ' replica set ' + r.metadata.name + ' from ' + r.spec.replicas + ' to ' + n, 'deployment-controller'); r.spec.replicas = n; }
    if (st.type === 'Recreate') { olds.forEach(function (r) { scale(r, 0); }); if (!olds.some(function (r) { return me.children('Pod', r).length; })) scale(cur, want); }
    else if (!olds.some(function (r) { return r.spec.replicas > 0; })) scale(cur, want);
    else {
      var ru = st.rollingUpdate || {}, surge = pct(ru.maxSurge, want, true), un = pct(ru.maxUnavailable, want, false); if (!surge && !un) un = 1;
      var sum = sets.reduce(function (a, r) { return a + r.spec.replicas; }, 0), room = want + surge - sum; if (cur.spec.replicas < want && room > 0) scale(cur, Math.min(want, cur.spec.replicas + room));
      if (cur.spec.replicas > want) scale(cur, want);
      // old pods that never became ready go first, then as many ready ones as the budget allows
      var clean = sets.reduce(function (x, r) { return x + r.spec.replicas; }, 0) - (want - un) - (cur.spec.replicas - me.children('Pod', cur).filter(function (p) { return me.alive(p) && me.r(p).ready; }).length);
      olds.forEach(function (r) { var sick = me.children('Pod', r).filter(function (p) { return me.alive(p) && !me.r(p).ready; }).length + Math.max(0, r.spec.replicas - me.children('Pod', r).filter(function (p) { return me.alive(p); }).length), off = Math.min(sick, clean, r.spec.replicas); if (off > 0) { clean -= off; scale(r, r.spec.replicas - off); } });
      var spare = avail - (want - un); olds.forEach(function (r) { while (spare > 0 && r.spec.replicas > 0 && r.spec.replicas > me.children('Pod', r).filter(function (p) { return me.alive(p); }).length - spare) { scale(r, r.spec.replicas - 1); spare--; } });
    }
    this.dStatus(d, sets, cur);
    olds.sort(function (a, b) { return revOf(b) - revOf(a); }).slice(s.revisionHistoryLimit === undefined ? 10 : s.revisionHistoryLimit).forEach(function (r) { if (!r.spec.replicas) me.remove(r); });
  };
  function revOf(r) { return +r.metadata.annotations['deployment.kubernetes.io/revision']; }
  P.dStatus = function (d, sets, cur) {
    var me = this, w = this.w, want = d.spec.replicas === undefined ? 1 : d.spec.replicas, S = { replicas: 0, ready: 0, updated: 0, available: 0 };
    sets.forEach(function (r) { me.children('Pod', r).forEach(function (p) { if (!me.alive(p)) return; S.replicas++; if (r === cur) S.updated++; if (me.r(p).ready) { S.ready++; if (w.now - me.r(p).readyAt >= (d.spec.minReadySeconds || 0)) S.available++; } }); });
    var newOk = this.children('Pod', cur).filter(function (p) { return me.r(p).ready; }).length; if (newOk > (d._best === undefined ? -1 : d._best)) { d._best = newOk; d._since = w.now; }
    S.done = S.updated === want && S.replicas === want && S.available === want; if (S.done) d._since = w.now; S.stuck = !S.done && !d.spec.paused && w.now - (d._since || 0) > (d.spec.progressDeadlineSeconds || 600); d.status = S; S.rs = cur && cur.metadata.name;
  };
  P.replicaSet = function (r) {
    var me = this, L = this.children('Pod', r), live = L.filter(function (p) { return me.alive(p); }), n = r.spec.replicas === undefined ? 1 : r.spec.replicas;
    L.forEach(function (p) { if (me.phase(p) === 'Failed' && me.r(p).evicted === undefined && !me.r(p).term) me.remove(p); });
    for (var i = live.length; i < n; i++) if (!this.podFrom(r, r.spec.template, r.metadata.name + '-' + OPS.word('p' + this.w.id(), 5), r._hash ? { 'pod-template-hash': r._hash } : {})) break;
    if (live.length > n) live.sort(function (a, b) { return (me.r(a).ready ? 1 : 0) - (me.r(b).ready ? 1 : 0) || b._t - a._t; }).slice(0, live.length - n).forEach(function (p) { me.event(r, 'Normal', 'SuccessfulDelete', 'Deleted pod: ' + p.metadata.name, 'replicaset-controller'); me.killPod(p); });
    r.status = { replicas: live.length, ready: live.filter(function (p) { return me.r(p).ready; }).length };
  };
  P.statefulSet = function (s) {
    var me = this, n = s.spec.replicas === undefined ? 1 : s.spec.replicas, h = this.tplHash(s.spec.template), par = s.spec.podManagementPolicy === 'Parallel', L = this.children('Pod', s), by = {}, ok = true; L.forEach(function (p) { by[+p.metadata.name.replace(/^.*-/, '')] = p; });
    s.status = { replicas: L.length, ready: L.filter(function (p) { return me.r(p).ready; }).length };
    for (var i = 0; i < n && ok; i++) {
      var p = by[i]; if (!p) { var nm = s.metadata.name + '-' + i, t = clone(s.spec.template); (s.spec.volumeClaimTemplates || []).forEach(function (v) { var cn = v.metadata.name + '-' + nm; if (!me.get('PersistentVolumeClaim', s.metadata.namespace, cn)) me.put({ apiVersion: 'v1', kind: 'PersistentVolumeClaim', metadata: { name: cn, namespace: s.metadata.namespace, labels: clone((s.spec.template.metadata || {}).labels) }, spec: clone(v.spec) }); t.spec.volumes = (t.spec.volumes || []).concat({ name: v.metadata.name, persistentVolumeClaim: { claimName: cn } }); }); t.spec.hostname = nm; t.spec.subdomain = s.spec.serviceName; p = this.podFrom(s, t, nm, { 'statefulset.kubernetes.io/pod-name': nm, 'apps.kubernetes.io/pod-index': String(i) }); if (p) p._rev = h; ok = par; }
      else if (!this.r(p).ready) ok = par;
    }
    Object.keys(by).map(Number).sort(function (a, b) { return b - a; }).some(function (k) { if (k >= n) { if (!me.r(by[k]).term) me.killPod(by[k]); return !par; } return false; });
    var part = ((s.spec.updateStrategy || {}).rollingUpdate || {}).partition || 0; if (ok && (s.spec.updateStrategy || {}).type !== 'OnDelete') for (i = n - 1; i >= part; i--) if (by[i] && by[i]._rev !== h) { if (!me.r(by[i]).term) me.killPod(by[i]); break; }
    s.status.updated = L.filter(function (p) { return p._rev === h; }).length;
  };
  P.daemonSet = function (d) {
    var me = this, L = this.children('Pod', d), h = this.tplHash(d.spec.template), nodes = this.all('Node').filter(function (n) { var t = me.fits({ spec: Object.assign({}, d.spec.template.spec, { tolerations: (d.spec.template.spec.tolerations || []).concat({ key: 'node.kubernetes.io/unschedulable', operator: 'Exists' }) }), metadata: { labels: {}, namespace: d.metadata.namespace } }, n, true); return !t; });
    nodes.forEach(function (n) { if (!L.some(function (p) { return p.spec.nodeName === n.metadata.name; })) { var p = me.podFrom(d, d.spec.template, d.metadata.name + '-' + OPS.word('d' + me.w.id(), 5)); if (p) { p.spec.nodeName = n.metadata.name; p._rev = h; me.event(p, 'Normal', 'Scheduled', 'Successfully assigned ' + p.metadata.namespace + '/' + p.metadata.name + ' to ' + n.metadata.name, 'default-scheduler'); } } });
    L.forEach(function (p) { if (!nodes.some(function (n) { return n.metadata.name === p.spec.nodeName; }) && !me.r(p).term) me.killPod(p); });
    var old = L.filter(function (p) { return p._rev !== h; })[0], sick = L.some(function (p) { return !me.r(p).ready; }); if (old && !sick && !me.r(old).term) me.killPod(old);
    d.status = { desired: nodes.length, current: L.length, ready: L.filter(function (p) { return me.r(p).ready; }).length, updated: L.filter(function (p) { return p._rev === h; }).length };
  };
  P.job = function (j) {
    var me = this, s = j.spec, L = this.children('Pod', j), need = s.completions || 1, par = s.parallelism === undefined ? 1 : s.parallelism, ok = L.filter(function (p) { return me.phase(p) === 'Succeeded'; }).length, fail = L.filter(function (p) { return me.phase(p) === 'Failed'; }).length, act = L.filter(function (p) { return me.alive(p); }), lim = s.backoffLimit === undefined ? 6 : s.backoffLimit;
    j.status = j.status || {}; if (j.status.done || j.status.failed) { if (s.ttlSecondsAfterFinished !== undefined && this.w.now - j.status.end > s.ttlSecondsAfterFinished) this.del('Job', j.metadata.namespace, j.metadata.name); return; } j.status.start = j.status.start === undefined ? this.w.now : j.status.start;
    var again = act.reduce(function (a, p) { return a + (me.r(p).cs || []).reduce(function (x, c) { return x + c.restarts; }, 0); }, 0); j.status.succeeded = ok; j.status.active = act.length; j.status.fails = fail;
    if (ok >= need) { j.status.done = true; j.status.end = this.w.now; this.event(j, 'Normal', 'Completed', 'Job completed', 'job-controller'); return; }
    if (fail > lim || again > lim || (s.activeDeadlineSeconds && this.w.now - j.status.start > s.activeDeadlineSeconds)) { j.status.failed = true; j.status.end = this.w.now; this.event(j, 'Warning', fail > lim || again > lim ? 'BackoffLimitExceeded' : 'DeadlineExceeded', fail > lim || again > lim ? 'Job has reached the specified backoff limit' : 'Job was active longer than specified deadline', 'job-controller'); act.forEach(function (p) { me.killPod(p); }); return; }
    if (s.suspend) return; if (fail && this.w.now < (j._next || 0)) return; if (fail !== j._f) { j._f = fail; if (fail) { j._next = this.w.now + Math.min(360, 10 * Math.pow(2, fail - 1)); return; } }
    for (var i = act.length; i < Math.min(par, need - ok); i++) this.podFrom(j, s.template, j.metadata.name + '-' + OPS.word('j' + this.w.id(), 5), { 'job-name': j.metadata.name, 'batch.kubernetes.io/job-name': j.metadata.name });
  };
  OPS.cronHit = function (expr, d) { var alias = { '@hourly': '0 * * * *', '@daily': '0 0 * * *', '@weekly': '0 0 * * 0', '@monthly': '0 0 1 * *' }; expr = alias[expr] || expr; var f = expr.trim().split(/\s+/), v = [d.getUTCMinutes(), d.getUTCHours(), d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCDay()], lo = [0, 0, 1, 1, 0]; return f.every(function (x, i) { return x.split(',').some(function (p) { var m = /^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/.exec(p); if (!m) return false; var a = m[1] === '*' ? lo[i] : +m[1], b = m[1] === '*' ? 99 : m[2] ? +m[2] : m[3] ? 99 : a, st = +(m[3] || 1); return v[i] >= a && v[i] <= b && (v[i] - a) % st === 0; }); }); };
  P.cronJob = function (c) {
    var w = this.w, d = w.date(), me = this, L = this.children('Job', c); c.status = c.status || {}; c.status.active = L.filter(function (j) { return !(j.status || {}).done && !(j.status || {}).failed; }).length;
    if (d.getUTCSeconds() || c.spec.suspend || !OPS.cronHit(c.spec.schedule, d)) return; if (c.status.active && c.spec.concurrencyPolicy === 'Forbid') { this.event(c, 'Normal', 'JobAlreadyActive', 'Not starting job because prior execution is running and concurrency policy is Forbid', 'cronjob-controller'); return; }
    if (c.spec.concurrencyPolicy === 'Replace') L.forEach(function (j) { if (!(j.status || {}).done) me.del('Job', j.metadata.namespace, j.metadata.name); }); c.status.last = w.now; this.jobFrom(c, c.metadata.name + '-' + Math.floor(d / 60000));
    var done = this.children('Job', c).filter(function (j) { return (j.status || {}).done; }).sort(function (a, b) { return b._t - a._t; }); done.slice(c.spec.successfulJobsHistoryLimit === undefined ? 3 : c.spec.successfulJobsHistoryLimit).forEach(function (j) { me.del('Job', j.metadata.namespace, j.metadata.name); });
  };
  P.jobFrom = function (c, name) { var j = this.put({ apiVersion: 'batch/v1', kind: 'Job', metadata: { name: name, namespace: c.metadata.namespace, labels: clone((c.spec.jobTemplate.metadata || {}).labels), ownerReferences: own(c) }, spec: clone(c.spec.jobTemplate.spec) }); this.event(c, 'Normal', 'SuccessfulCreate', 'Created job ' + name, 'cronjob-controller'); return j; };

  /* ------------------------------------------------------------- scheduler */
  P.used = function (n) { var me = this, u = { cpu: 0, memory: 0, pods: 0 }; this.all('Pod').forEach(function (p) { if (p.spec.nodeName !== n.metadata.name || me.r(p).sys || /Succeeded|Failed/.test(me.phase(p))) return; var r = podReq(p.spec); u.cpu += r.cpu; u.memory += r.memory; u.pods++; }); return u; };
  function tolerates(p, t) { return (p.spec.tolerations || []).some(function (x) { return (!x.effect || x.effect === t.effect) && (x.operator === 'Exists' ? !x.key || x.key === t.key : x.key === t.key && (x.value || '') === (t.value || '')); }); }
  OPS.tolerates = tolerates;
  P.fits = function (p, n, skipRes) {
    var s = p.spec, L = n.metadata.labels, me = this, i; if (n.spec.unschedulable && !tolerates(p, { key: 'node.kubernetes.io/unschedulable', effect: 'NoSchedule' })) return 'node(s) were unschedulable';
    if (!n.status.ready) return 'node(s) had untolerated taint(s)';
    var t = (n.spec.taints || []).filter(function (x) { return x.effect !== 'PreferNoSchedule' && !tolerates(p, x); })[0]; if (t) return 'node(s) had untolerated taint(s)';
    if (s.nodeSelector && !has(s.nodeSelector, L)) return "node(s) didn't match Pod's node affinity/selector"; if (s.nodeName && s.nodeName !== n.metadata.name) return 'other';
    var na = ((s.affinity || {}).nodeAffinity || {}).requiredDuringSchedulingIgnoredDuringExecution; if (na && !na.nodeSelectorTerms.some(function (x) { return OPS.matches({ matchExpressions: x.matchExpressions || [], matchLabels: {} }, L); })) return "node(s) didn't match Pod's node affinity/selector";
    function peers(term) { return me.all('Pod', p.metadata.namespace).filter(function (x) { return x !== p && x.spec.nodeName && me.alive(x) && OPS.matches(term.labelSelector, x.metadata.labels) && ((me.get('Node', '', x.spec.nodeName) || { metadata: { labels: {} } }).metadata.labels[term.topologyKey] === L[term.topologyKey]); }).length; }
    if ((((s.affinity || {}).podAntiAffinity || {}).requiredDuringSchedulingIgnoredDuringExecution || []).some(peers)) return "node(s) didn't match pod anti-affinity rules";
    if ((((s.affinity || {}).podAffinity || {}).requiredDuringSchedulingIgnoredDuringExecution || []).some(function (x) { return !peers(x) && !OPS.matches(x.labelSelector, p.metadata.labels); })) return "node(s) didn't match pod affinity rules";
    for (i = 0; i < (s.volumes || []).length; i++) { var c = s.volumes[i].persistentVolumeClaim; if (c) { var pvc = this.get('PersistentVolumeClaim', p.metadata.namespace, c.claimName); if (!pvc) return 'pvc:' + c.claimName; var pv = this.get('PersistentVolume', '', (pvc.spec || {}).volumeName); if (pv && pv._zone && pv._zone !== L['topology.kubernetes.io/zone']) return 'node(s) had volume node affinity conflict'; } }
    var sp = (s.topologySpreadConstraints || []).filter(function (x) { return x.whenUnsatisfiable !== 'ScheduleAnyway'; }); for (i = 0; i < sp.length; i++) { var cnt = {}, x = sp[i]; this.all('Node').forEach(function (m) { if (m.metadata.labels[x.topologyKey] && m.status.ready && !m.spec.unschedulable && !(m.spec.taints || []).some(function (z) { return !tolerates(p, z); })) cnt[m.metadata.labels[x.topologyKey]] = 0; }); this.all('Pod', p.metadata.namespace).forEach(function (q) { if (q !== p && q.spec.nodeName && me.alive(q) && OPS.matches(x.labelSelector, q.metadata.labels)) { var z = (me.get('Node', '', q.spec.nodeName) || { metadata: { labels: {} } }).metadata.labels[x.topologyKey]; if (cnt[z] !== undefined) cnt[z]++; } }); var min = Math.min.apply(null, Object.keys(cnt).map(function (k) { return cnt[k]; })); if ((cnt[L[x.topologyKey]] || 0) + 1 - min > (x.maxSkew || 1)) return "node(s) didn't match pod topology spread constraints"; }
    if (skipRes) return ''; var u = this.used(n), r = podReq(s); if (u.cpu + r.cpu > OPS.cpuM(n.status.allocatable.cpu)) return 'Insufficient cpu'; if (u.memory + r.memory > OPS.memMi(n.status.allocatable.memory)) return 'Insufficient memory'; return '';
  };
  P.prio = function (p) { var c = p.spec.priorityClassName && this.get('PriorityClass', '', p.spec.priorityClassName); return c ? c.value : 0; };
  P.schedule = function () {
    var me = this; if (this.o.noScheduler) return;
    this.all('Pod').filter(function (p) { return !p.spec.nodeName && !me.r(p).sys && !me.r(p).term; }).sort(function (a, b) { return me.prio(b) - me.prio(a) || a._t - b._t; }).forEach(function (p) {
      var why = {}, ok = [], pvc = null, all = me.all('Node'); if (p.spec.schedulerName && p.spec.schedulerName !== 'default-scheduler') return;
      all.forEach(function (n) { var r = me.fits(p, n); if (!r) ok.push(n); else if (/^pvc:/.test(r)) pvc = r.slice(4); else why[r] = (why[r] || 0) + 1; });
      if (pvc) { me.event(p, 'Warning', 'FailedScheduling', '0/' + all.length + ' nodes are available: persistentvolumeclaim "' + pvc + '" not found. not found', 'default-scheduler'); return; }
      if (!ok.length) {
        // a more important pod may push less important ones out
        var pr = me.prio(p), waits = p._nom !== undefined && me.w.now - p._nom < 40, vict = pr > 0 && !waits && all.map(function (n) { if (!/Insufficient/.test(me.fits(p, n))) return null; var low = me.all('Pod').filter(function (q) { return q.spec.nodeName === n.metadata.name && me.alive(q) && !me.r(q).sys && me.prio(q) < pr; }).sort(function (a, b) { return me.prio(a) - me.prio(b) || podReq(b.spec).cpu - podReq(a.spec).cpu; }), need = podReq(p.spec), u = me.used(n), out = []; while (low.length && (u.cpu + need.cpu > OPS.cpuM(n.status.allocatable.cpu) || u.memory + need.memory > OPS.memMi(n.status.allocatable.memory))) { var q = low.shift(), rq = podReq(q.spec); u.cpu -= rq.cpu; u.memory -= rq.memory; out.push(q); } return u.cpu + need.cpu <= OPS.cpuM(n.status.allocatable.cpu) && u.memory + need.memory <= OPS.memMi(n.status.allocatable.memory) ? { n: n, out: out } : null; }).filter(Boolean).sort(function (a, b) { return a.out.length - b.out.length; })[0];
        if (vict) { p._nom = me.w.now; vict.out.forEach(function (q) { me.event(q, 'Normal', 'Preempted', 'Preempted by pod ' + p.metadata.uid + ' on node ' + vict.n.metadata.name, 'default-scheduler'); me.killPod(q); }); return; }
        me.event(p, 'Warning', 'FailedScheduling', '0/' + all.length + ' nodes are available: ' + Object.keys(why).sort().map(function (k) { return why[k] + ' ' + k; }).join(', ') + '. ' + (/Insufficient/.test(Object.keys(why).join()) ? 'preemption: 0/' + all.length + ' nodes are available: ' + all.length + ' No preemption victims found for incoming pod.' : 'preemption: 0/' + all.length + ' nodes are available: ' + all.length + ' Preemption is not helpful for scheduling.'), 'default-scheduler'); p._stuck = p._stuck === undefined ? me.w.now : p._stuck; return;
      }
      function score(n) { var u = me.used(n), pref = 0; ((((p.spec.affinity || {}).podAntiAffinity) || {}).preferredDuringSchedulingIgnoredDuringExecution || []).forEach(function (x) { var t = x.podAffinityTerm; pref += (x.weight || 1) * me.all('Pod', p.metadata.namespace).filter(function (q) { return q !== p && q.spec.nodeName && me.alive(q) && OPS.matches(t.labelSelector, q.metadata.labels) && (me.get('Node', '', q.spec.nodeName) || { metadata: { labels: {} } }).metadata.labels[t.topologyKey] === n.metadata.labels[t.topologyKey]; }).length * 100; }); (((p.spec.affinity || {}).nodeAffinity || {}).preferredDuringSchedulingIgnoredDuringExecution || []).forEach(function (x) { if (OPS.matches({ matchExpressions: x.preference.matchExpressions, matchLabels: {} }, n.metadata.labels)) pref -= (x.weight || 1) * 100; }); return pref + u.pods * 10 + u.cpu / OPS.cpuM(n.status.allocatable.cpu) * 50; }
      ok.sort(function (a, b) { return score(a) - score(b) || (a.metadata.name < b.metadata.name ? -1 : 1); }); p.spec.nodeName = ok[0].metadata.name; delete p._stuck; me.event(p, 'Normal', 'Scheduled', 'Successfully assigned ' + p.metadata.namespace + '/' + p.metadata.name + ' to ' + p.spec.nodeName, 'default-scheduler');
      (p.spec.volumes || []).forEach(function (v) { if (v.persistentVolumeClaim) me.bind(me.get('PersistentVolumeClaim', p.metadata.namespace, v.persistentVolumeClaim.claimName), ok[0]); });
    });
  };
  P.bind = function (c, node) {
    if (!c || (c.status || {}).phase === 'Bound') return; var me = this, s = c.spec, scn = s.storageClassName, sc = scn === undefined ? this.all('StorageClass').filter(function (x) { return ((x.metadata.annotations || {})['storageclass.kubernetes.io/is-default-class']) === 'true'; })[0] : this.get('StorageClass', '', scn), size = ((s.resources || {}).requests || {}).storage || '1Gi';
    var pre = this.all('PersistentVolume').filter(function (v) { return (v.status || { phase: 'Available' }).phase === 'Available' && (v.spec.storageClassName || '') === (scn || '') && OPS.memMi(v.spec.capacity.storage) >= OPS.memMi(size) && (s.accessModes || []).every(function (m) { return v.spec.accessModes.indexOf(m) >= 0; }); })[0];
    if (!pre && (!sc || sc.provisioner === 'kubernetes.io/no-provisioner')) { this.event(c, 'Warning', 'ProvisioningFailed', scn && !sc ? 'storageclass.storage.k8s.io "' + scn + '" not found' : 'no persistent volumes available for this claim and no storage class is set', 'persistentvolume-controller'); return; }
    if (!pre && (s.accessModes || []).indexOf('ReadWriteMany') >= 0 && !(sc.parameters || {}).shared) { this.event(c, 'Warning', 'ProvisioningFailed', 'failed to provision volume with StorageClass "' + sc.metadata.name + '": access mode ReadWriteMany is not supported by this driver', 'csi.harbour.example'); return; }
    var pv = pre || this.put({ apiVersion: 'v1', kind: 'PersistentVolume', metadata: { name: 'pvc-' + c.metadata.uid }, spec: { capacity: { storage: size }, accessModes: s.accessModes, storageClassName: sc.metadata.name, persistentVolumeReclaimPolicy: sc.reclaimPolicy || 'Delete' }, _zone: node ? node.metadata.labels['topology.kubernetes.io/zone'] : null, _data: { tables: {} }, _files: {} });
    pv._data = pv._data || { tables: {} }; pv._files = pv._files || {}; if (s.dataSource && this.get('VolumeSnapshot', c.metadata.namespace, s.dataSource.name)) { var sn = this.get('VolumeSnapshot', c.metadata.namespace, s.dataSource.name); pv._data = clone(sn._data) || { tables: {} }; OPS.keepCols(sn._data, pv._data); pv._files = clone(sn._files) || {}; }
    pv.spec.claimRef = { namespace: c.metadata.namespace, name: c.metadata.name }; pv.status = { phase: 'Bound' }; c.spec.volumeName = pv.metadata.name; c.status = { phase: 'Bound', capacity: pv.spec.capacity.storage }; me.event(c, 'Normal', 'ProvisioningSucceeded', 'Successfully provisioned volume ' + pv.metadata.name, 'csi.harbour.example');
  };

  /* ------------------------------------------------------------- kubelet: one pod, one second */
  P.killPod = function (p, grace) {
    var r = this.r(p), me = this; if (r.term) return; if (!r.cs) { this.remove(p); return; } if (r.sys) { return; } r.term = this.w.now; r.grace = grace !== undefined ? grace : p.spec.terminationGracePeriodSeconds === undefined ? 30 : p.spec.terminationGracePeriodSeconds; r.ready = false;
    r.cs.forEach(function (c) { if (c.state !== 'running') return; me.event(p, 'Normal', 'Killing', 'Stopping container ' + c.name, 'kubelet'); var pre = ((c.spec.lifecycle || {}).preStop || {}), sl = pre.sleep ? pre.sleep.seconds : pre.exec ? +((/sleep (\d+)/.exec(pre.exec.command.join(' ')) || [0, 0])[1]) : 0; c.termAt = me.w.now + sl; });
    if (!grace && grace === 0) this.remove(p); this.dirty = true;
  };
  function cfg(me, p, c) {
    // environment and files of one container; returns { env, files, err }
    var env = {}, ns = p.metadata.namespace, err = null, sub = function (v) { return String(v).replace(/\$\((\w+)\)/g, function (m, k) { return env[k] === undefined ? m : env[k]; }); };
    (c.envFrom || []).forEach(function (f) { var R = f.configMapRef || f.secretRef, k = f.configMapRef ? 'ConfigMap' : 'Secret', o = me.get(k, ns, R.name); if (!o) { if (!R.optional) err = err || k.toLowerCase() + ' "' + R.name + '" not found'; return; } Object.keys(o.data || {}).forEach(function (x) { env[(f.prefix || '') + x] = k === 'Secret' ? OPS.unb64(o.data[x]) : o.data[x]; }); });
    (c.env || []).forEach(function (e) { if (e.valueFrom) { var v = e.valueFrom, R = v.configMapKeyRef || v.secretKeyRef; if (R) { var k = v.configMapKeyRef ? 'ConfigMap' : 'Secret', o = me.get(k, ns, R.name); if (!o) { if (!R.optional) err = err || k.toLowerCase() + ' "' + R.name + '" not found'; return; } if ((o.data || {})[R.key] === undefined) { if (!R.optional) err = err || "couldn't find key " + R.key + ' in ' + k + ' ' + ns + '/' + R.name; return; } env[e.name] = k === 'Secret' ? OPS.unb64(o.data[R.key]) : String(o.data[R.key]); } else if (v.fieldRef) env[e.name] = { 'metadata.name': p.metadata.name, 'metadata.namespace': ns, 'spec.nodeName': p.spec.nodeName, 'status.podIP': me.r(p).ip }[v.fieldRef.fieldPath] || ''; else env[e.name] = ''; } else env[e.name] = sub(e.value === undefined ? '' : e.value); });
    return { env: env, err: err };
  }
  P.podFiles = function (p, c) {
    // what the volumes put in place, read live so that updated ConfigMaps show up
    var me = this, ns = p.metadata.namespace, r = this.r(p), all = {}, gone = [];
    (c.volumeMounts || []).forEach(function (m) {
      var v = (p.spec.volumes || []).filter(function (x) { return x.name === m.name; })[0] || {}, F = {}, S = v.configMap || v.secret, t = m.mountPath.replace(/\/$/, '');
      if (S) { var k = v.configMap ? 'ConfigMap' : 'Secret', o = me.get(k, ns, S.name || S.secretName); if (o) { var D = (o._changed !== undefined && me.w.now - o._changed < 60 && p._t <= o._changed ? o._was : o.data) || {}, it = S.items || Object.keys(D).map(function (x) { return { key: x, path: x }; }); it.forEach(function (x) { if (D[x.key] !== undefined) F['/' + x.path] = k === 'Secret' ? OPS.unb64(D[x.key]) : String(D[x.key]); }); } }
      else if (v.persistentVolumeClaim) { var c2 = me.get('PersistentVolumeClaim', ns, v.persistentVolumeClaim.claimName), pv = c2 && me.get('PersistentVolume', '', c2.spec.volumeName); F = pv ? pv._files : {}; } else if (v.projected) F = { '/token': 'eyJhbGciOiJSUzI1NiJ9.short-lived' }; else F = (r.empty || {})[m.name] || {};
      if (m.subPath) { if (F['/' + m.subPath] !== undefined) all[t] = F['/' + m.subPath]; else Object.keys(F).forEach(function (f) { if (f.indexOf('/' + m.subPath + '/') === 0) all[t + f.slice(m.subPath.length + 1)] = F[f]; }); } else { gone.push(t); Object.keys(F).forEach(function (f) { all[t + f] = F[f]; }); }
    });
    return { files: all, gone: gone };
  };
  P.startC = function (p, r, c) {
    var me = this, w = this.w, s = c.spec, im = c.image, q = cfg(this, p, s), ns = p.metadata.namespace, sc = Object.assign({}, p.spec.securityContext, s.securityContext), user = sc.runAsUser !== undefined ? String(sc.runAsUser) : im.user;
    if (q.err) { c.state = 'waiting'; c.reason = 'CreateContainerConfigError'; c.msg = q.err; this.event(p, 'Warning', 'Failed', 'Error: ' + q.err, 'kubelet'); c.retry = w.now + 5; return; }
    if (sc.runAsNonRoot && (!user || user === 'root' || user === '0')) { c.state = 'waiting'; c.reason = 'CreateContainerConfigError'; c.msg = 'container has runAsNonRoot and image will run as root'; this.event(p, 'Warning', 'Failed', 'Error: ' + c.msg, 'kubelet'); c.retry = w.now + 5; return; }
    if (sc.runAsNonRoot && /^[a-z]/i.test(user) && sc.runAsUser === undefined) { c.state = 'waiting'; c.reason = 'CreateContainerConfigError'; c.msg = 'container has runAsNonRoot and image has non-numeric user (' + user + '), cannot verify user is non-root'; this.event(p, 'Warning', 'Failed', 'Error: ' + c.msg, 'kubelet'); c.retry = w.now + 5; return; }
    var argv = (s.command || im.entry || []).concat(s.args || (s.command ? [] : im.cmd || [])).map(function (a) { return String(a).replace(/\$\((\w+)\)/g, function (m, k) { return q.env[k] === undefined ? m : q.env[k]; }); }), vol = this.podFiles(p, s), pvm = (s.volumeMounts || []).filter(function (m) { return (p.spec.volumes || []).some(function (v) { return v.name === m.name && v.persistentVolumeClaim; }); })[0], data = r.data = r.data || { tables: {} }, claim = null;
    if (pvm) { var vv = p.spec.volumes.filter(function (v) { return v.name === pvm.name; })[0], c2 = this.get('PersistentVolumeClaim', ns, vv.persistentVolumeClaim.claimName), pv = c2 && this.get('PersistentVolume', '', c2.spec.volumeName); if (pv) data = claim = pv._data; }
    var lim = (s.resources || {}).limits || {};
    c.sp = { argv: argv, env: Object.assign({}, im.env, { KUBERNETES_SERVICE_HOST: '10.96.0.1' }, q.env), dir: s.workingDir || im.dir || '/', user: user, image: im, name: p.metadata.name, mem: OPS.memMi(lim.memory), readonly: sc.readOnlyRootFilesystem, tmp: (s.volumeMounts || []).map(function (m) { return m.mountPath; }), data: data, kube: this, pod: p, dns: '10.96.0.10', lowPorts: ((sc.capabilities || {}).drop || []).indexOf('ALL') >= 0 && ((sc.capabilities || {}).add || []).indexOf('NET_BIND_SERVICE') < 0 ? false : true,
      resolv: 'search ' + p.metadata.namespace + '.svc.cluster.local svc.cluster.local cluster.local\nnameserver 10.96.0.10\noptions ndots:5\n',
      connect: function (h, port) { return me.connect(p, h, port); }, lookup: function (h) { return me.lookup(p, h); }, fs: function () { var v = me.podFiles(p, s), all = Object.assign({}, im.files, c.own); Object.keys(all).forEach(function (f) { if (v.gone.some(function (g) { return f.indexOf(g + '/') === 0; })) delete all[f]; }); return Object.assign(all, OPS.saFiles ? OPS.saFiles(me, p) : {}, v.files); }, read: function (f) { var v = this.fs()[f]; return v === undefined ? null : v; },
      canWrite: function (f) { var m = (s.volumeMounts || []).filter(function (x) { return f.indexOf(x.mountPath) === 0; })[0]; if (m) { var v = p.spec.volumes.filter(function (x) { return x.name === m.name; })[0]; return m.readOnly || v.configMap || v.secret ? 'Read-only file system' : ''; } return sc.readOnlyRootFilesystem ? 'Read-only file system' : user && !/^(root|0)$/.test(user) && !/^\/(tmp|home)/.test(f) ? 'Permission denied' : ''; },
      onWrite: function (f, t) { var m = (s.volumeMounts || []).filter(function (x) { return f.indexOf(x.mountPath) === 0; })[0]; if (m) { var v = p.spec.volumes.filter(function (x) { return x.name === m.name; })[0], rel = f.slice(m.mountPath.replace(/\/$/, '').length); if (v.persistentVolumeClaim) { var c3 = me.get('PersistentVolumeClaim', ns, v.persistentVolumeClaim.claimName), pv3 = me.get('PersistentVolume', '', c3.spec.volumeName); pv3._files[rel] = t; } else { r.empty = r.empty || {}; (r.empty[m.name] = r.empty[m.name] || {})[rel] = t; } } else { c.own = c.own || {}; c.own[f] = t; } } };
    if (im.badUser) { c.state = 'waiting'; c.reason = 'CreateContainerError'; c.msg = 'unable to find user ' + im.badUser; return; }
    var pr = OPS.start(w, c.sp); if (c.proc) c.prevLogs = c.proc.logs; c.proc = pr; c.started = w.now; c.since = w.now; c.state = 'running'; c.reason = ''; c.pb = {}; c.ready = !s.readinessProbe && !s.startupProbe; c.up = !s.startupProbe;
    if (im.arch && im.arch.indexOf('linux/arm64') < 0) { pr.up = false; pr.code = 255; pr.logs = [{ t: w.now, s: 'exec ' + argv[0] + ': exec format error' }]; }
    if (pr.noexec) { this.event(p, 'Warning', 'Failed', 'Error: failed to create containerd task: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: error during container init: ' + pr.noexec, 'kubelet'); c.runErr = true; } else { this.event(p, 'Normal', 'Created', 'Container created', 'kubelet'); this.event(p, 'Normal', 'Started', 'Container started', 'kubelet'); }
  };
  P.probe = function (p, c, b) {
    var pr = c.proc, r = this.r(p), q; function port(v) { if (/^\d+$/.test(v)) return +v; var x = (c.spec.ports || []).filter(function (z) { return z.name === v; })[0]; return x ? x.containerPort : 0; }
    if (b.httpGet) { var pt = port(b.httpGet.port), url = 'http://' + r.ip + ':' + pt + (b.httpGet.path || '/'); if (!pr.listens(pt)) return 'Get "' + url + '": dial tcp ' + r.ip + ':' + pt + ': connect: connection refused'; q = pr.http({ host: r.ip, port: pt, path: b.httpGet.path || '/', method: 'GET', headers: {} }); if (!q || q.error || (q.ms || 0) > (b.timeoutSeconds || 1) * 1000) return 'Get "' + url + '": context deadline exceeded (Client.Timeout exceeded while awaiting headers)'; return q.status >= 200 && q.status < 400 ? '' : 'HTTP probe failed with statuscode: ' + q.status; }
    if (b.tcpSocket) { pt = port(b.tcpSocket.port); return pr.listens(pt) ? '' : 'dial tcp ' + r.ip + ':' + pt + ': connect: connection refused'; }
    if (b.exec) { var x = OPS.inside(this.w, c.sp, b.exec.command[1] === '-c' ? b.exec.command[2] : b.exec.command.join(' '), pr); return x.code ? x.out.trim() || 'command failed' : ''; } return '';
  };
  P.kubelet = function (p) {
    var me = this, w = this.w, k = p.metadata.namespace + '/' + p.metadata.name, r = this.rt[k]; if (r && r.sys) return; if (!p.spec.nodeName) return;
    var node = this.get('Node', '', p.spec.nodeName); if (!node) { this.remove(p); return; }
    if (!node.status.ready) { if (r) { r.ready = false; if (w.now - (node._down || w.now) > 300 && !r.term && ownable(p)) { me.remove(p); me.event(node, 'Normal', 'TaintManagerEviction', 'Deleting pod ' + k, 'taint-eviction-controller'); } } return; }
    if (!r) { r = this.rt[k] = { cs: (p.spec.initContainers || []).map(function (c) { return { name: c.name, spec: c, init: true, side: c.restartPolicy === 'Always', state: 'waiting', reason: 'PodInitializing', restarts: 0 }; }).concat(p.spec.containers.map(function (c) { return { name: c.name, spec: c, state: 'waiting', reason: 'ContainerCreating', restarts: 0 }; })), born: w.now }; if ((p.spec.initContainers || []).length) r.initing = true; }
    if (!r.ip) { r.ip = '10.244.' + (this.all('Node').indexOf(node)) + '.' + (5 + (++this.usedIps)); if (w.now === r.born) return; }
    if (r.term !== undefined) {
      var left = 0; r.cs.forEach(function (c) { if (c.state !== 'running') return; if (w.now >= c.termAt && !c.sig) { c.sig = true; c.proc.signal(c.image.stop || 'SIGTERM'); } c.proc.tick(); if (c.proc.up && w.now - r.term >= r.grace) { c.proc.signal('SIGKILL'); r.killed = true; } if (!c.proc.up) c.state = 'terminated'; else left++; });
      if (!left && w.now > r.term) { this.remove(p); (p.spec.volumes || []).forEach(function (v) { var c = v.persistentVolumeClaim && me.get('PersistentVolumeClaim', p.metadata.namespace, v.persistentVolumeClaim.claimName); if (c && c._del) me.dropPvc(c); }); } return;
    }
    // volumes first
    var miss = null; (p.spec.volumes || []).forEach(function (v) { var S = v.configMap || v.secret; if (S && !S.optional) { var kd = v.configMap ? 'ConfigMap' : 'Secret', nm = S.name || S.secretName, o = me.get(kd, p.metadata.namespace, nm); if (!o) miss = [v.name, kd.toLowerCase() + ' "' + nm + '" not found']; else (S.items || []).forEach(function (x) { if ((o.data || {})[x.key] === undefined) miss = [v.name, 'references non-existent config key: ' + x.key]; }); } if (v.persistentVolumeClaim) { var c = me.get('PersistentVolumeClaim', p.metadata.namespace, v.persistentVolumeClaim.claimName); if (!c || (c.status || {}).phase !== 'Bound') { miss = [v.name, 'claim is not bound yet']; if (c) me.bind(c, node); } else if (me.all('Pod', p.metadata.namespace).some(function (q) { return q !== p && q.spec.nodeName && q.spec.nodeName !== p.spec.nodeName && !/Succeeded|Failed/.test(me.phase(q)) && (q.spec.volumes || []).some(function (z) { return z.persistentVolumeClaim && z.persistentVolumeClaim.claimName === v.persistentVolumeClaim.claimName; }); }) && (c.spec.accessModes || []).indexOf('ReadWriteMany') < 0) { me.event(p, 'Warning', 'FailedAttachVolume', 'Multi-Attach error for volume "' + c.spec.volumeName + '" Volume is already used by pod(s) on another node', 'attachdetach-controller'); miss = [v.name, null]; } } });
    if (miss && !r.mounted) { if (miss[1]) this.event(p, 'Warning', 'FailedMount', 'MountVolume.SetUp failed for volume "' + miss[0] + '" : ' + miss[1], 'kubelet'); return; } r.mounted = true;
    var blocked = false; r.cs.forEach(function (c) {
      if (c.init && blocked) return; if (!c.init && r.initing) { if (r.cs.some(function (i) { return i.init && !(i.side ? i.state === 'running' && i.up : i.state === 'terminated' && !i.code); })) return; r.initing = false; r.cs.forEach(function (x) { if (!x.init) x.reason = 'ContainerCreating'; }); }
      me.stepC(p, r, c); if (c.init && !(c.side ? c.state === 'running' && c.up : c.state === 'terminated' && !c.code)) blocked = true;
    });
    var main = r.cs.filter(function (c) { return !c.init || c.side; }), rd = main.every(function (c) { return c.ready && c.state === 'running'; }); if (rd && !r.ready) r.readyAt = w.now; r.ready = rd;
  };
  function ownable(p) { return (p.metadata.ownerReferences || []).some(function (r) { return r.kind !== 'DaemonSet'; }); }
  P.stepC = function (p, r, c) {
    var me = this, w = this.w, s = c.spec, pol = c.side ? 'Always' : c.init ? (p.spec.restartPolicy === 'Never' ? 'Never' : 'OnFailure') : p.spec.restartPolicy || 'Always';
    if (c.state === 'waiting' || (c.state === 'terminated' && c.again && w.now >= c.again)) {
      if (c.retry && w.now < c.retry) return;
      if (!c.image) {
        var im = OPS.remoteImage(w, s.image), f = OPS.ref(s.image), loc = s.imagePullPolicy === 'Never'; if (loc) { im = null; }
        if (im && im.private) { var sec = (p.spec.imagePullSecrets || []).concat((me.get('ServiceAccount', p.metadata.namespace, p.spec.serviceAccountName || 'default') || {}).imagePullSecrets || []); if (!sec.some(function (x) { return me.get('Secret', p.metadata.namespace, x.name); })) im = 0; }
        if (!im) { c.fails = (c.fails || 0) + 1; c.state = 'waiting'; var m = im === 0 ? 'failed to authorize: failed to fetch anonymous token: unexpected status from GET request: 401 Unauthorized' : 'rpc error: code = NotFound desc = failed to pull and unpack image "' + f.full + '": failed to resolve reference "' + f.full + '": ' + f.full + ': not found'; me.event(p, 'Warning', 'Failed', 'Failed to pull image "' + s.image + '": ' + m, 'kubelet'); c.reason = c.fails % 2 ? 'ErrImagePull' : 'ImagePullBackOff'; c.msg = c.fails % 2 ? m : 'Back-off pulling image "' + s.image + '"'; if (c.fails % 2) { me.event(p, 'Warning', 'Failed', 'Error: ErrImagePull', 'kubelet'); c.retry = w.now + 3; } else { me.event(p, 'Normal', 'BackOff', 'Back-off pulling image "' + s.image + '"', 'kubelet'); c.retry = w.now + Math.min(300, 5 * Math.pow(2, c.fails)); } return; }
        var node = me.get('Node', '', p.spec.nodeName); node._imgs = node._imgs || {}; if (!node._imgs[im.digest] || s.imagePullPolicy === 'Always') { if (!c.pullAt) { c.pullAt = w.now + (node._imgs[im.digest] ? 0 : Math.max(1, Math.round(im.size / 120))); me.event(p, 'Normal', 'Pulling', 'Pulling image "' + s.image + '"', 'kubelet'); } if (w.now < c.pullAt) return; node._imgs[im.digest] = 1; me.event(p, 'Normal', 'Pulled', 'Successfully pulled image "' + s.image + '" in ' + Math.max(1, Math.round(im.size / 120)) + 's. Image size: ' + Math.round(im.size * 1e6) + ' bytes.', 'kubelet'); } else me.event(p, 'Normal', 'Pulled', 'Container image "' + s.image + '" already present on machine', 'kubelet'); c.image = im;
      }
      if (c.again) { c.restarts++; c.again = 0; } me.startC(p, r, c); if (c.state !== 'running') return;
    }
    if (c.state !== 'running') return; c.proc.tick();
    if (!c.proc.up) { me.ended(p, r, c, pol); return; }
    // load makes programs use more CPU, see traffic in kubenet.js
    var B = c.pb; function run(kind, b, ok, no) { var st = B[kind] = B[kind] || { at: w.now + (b.initialDelaySeconds || 0), f: 0, s: 0 }; if (w.now < st.at) return; st.at = w.now + (b.periodSeconds || 10); var e = me.probe(p, c, b); if (e) { st.f++; st.s = 0; if (st.f >= (b.failureThreshold || 3)) no(e); else me.event(p, 'Warning', 'Unhealthy', kind + ' probe failed: ' + e, 'kubelet'); } else { st.s++; st.f = 0; if (st.s >= (b.successThreshold || 1)) ok(); } }
    function kill(kind) { return function (e) { me.event(p, 'Warning', 'Unhealthy', kind + ' probe failed: ' + e, 'kubelet'); me.event(p, 'Normal', 'Killing', 'Container ' + c.name + ' failed ' + kind.toLowerCase() + ' probe, will be restarted', 'kubelet'); c.proc.signal('SIGKILL'); c.proc.why = 'Error'; c.probeKill = true; me.ended(p, r, c, pol); }; }
    if (!c.up) { run('Startup', s.startupProbe, function () { c.up = true; if (!s.readinessProbe) c.ready = true; }, kill('Startup')); return; }
    if (s.readinessProbe) run('Readiness', s.readinessProbe, function () { c.ready = true; }, function (e) { c.ready = false; me.event(p, 'Warning', 'Unhealthy', 'Readiness probe failed: ' + e, 'kubelet'); });
    if (s.livenessProbe && c.state === 'running') run('Liveness', s.livenessProbe, function () { }, kill('Liveness'));
  };
  P.ended = function (p, r, c, pol) {
    var w = this.w, pr = c.proc; c.code = pr.noexec ? 128 : pr.code; c.why = pr.why === 'OOMKilled' ? 'OOMKilled' : c.code ? pr.noexec ? 'StartError' : 'Error' : 'Completed'; c.last = { code: c.code, why: c.why, from: c.started, to: w.now }; c.state = 'terminated'; c.ready = false; c.endedAt = w.now;
    if (pol === 'Always' || (pol === 'OnFailure' && c.code)) { var ran = w.now - c.started; if (ran > 600) c.crash = 0; c.crash = (c.crash || 0) + 1; var d = c.crash < 2 ? 1 : Math.min(300, 10 * Math.pow(2, c.crash - 2)); c.again = w.now + d; if (d > 1) this.event(p, 'Warning', 'BackOff', 'Back-off restarting failed container ' + c.name + ' in pod ' + p.metadata.name + '_' + p.metadata.namespace, 'kubelet'); } else c.again = 0;
  };
  // the STATUS column of kubectl get pods
  P.statusOf = function (p) {
    var r = this.r(p), w = this.w; if (r.sys) return 'Running'; if (r.evicted) return 'Evicted'; if (r.term !== undefined) return 'Terminating'; if (!p.spec.nodeName) return 'Pending'; if (!r.cs) return (p.spec.initContainers || []).length ? 'Init:0/' + p.spec.initContainers.length : 'ContainerCreating';
    var I = r.cs.filter(function (c) { return c.init; }), done = 0; for (var i = 0; i < I.length; i++) { var c = I[i]; if (c.side ? c.up && c.state === 'running' : c.state === 'terminated' && !c.code) { done++; continue; } if (c.state === 'terminated') return 'Init:' + (c.again > w.now + 1 ? 'CrashLoopBackOff' : c.why); if (c.state === 'waiting' && !/PodInitializing|ContainerCreating/.test(c.reason)) return 'Init:' + c.reason; if (r.initing) return 'Init:' + done + '/' + I.length; }
    if (r.initing) return 'PodInitializing';
    var M = r.cs.filter(function (c) { return !c.init; }), res = null; M.slice().reverse().forEach(function (c) { if (c.state === 'waiting') res = c.reason; else if (c.state === 'terminated') res = c.again > w.now + 1 && w.now - c.endedAt >= 1 ? 'CrashLoopBackOff' : c.why; }); if (res === 'Completed' && M.some(function (c) { return c.state === 'running'; })) res = null;
    return res || (this.nodeUp(p) ? 'Running' : 'Running');
  };
  P.nodeUp = function (p) { var n = this.get('Node', '', p.spec.nodeName); return n && n.status.ready; };
  P.restarts = function (p) { return (this.r(p).cs || []).reduce(function (a, c) { return a + (c.init && !c.side ? 0 : c.restarts); }, 0); };

  /* ------------------------------------------------------------- autoscaling and nodes */
  P.podUse = function (p) { var r = this.r(p), u = { cpu: 0, mem: 0 }; (r.cs || []).forEach(function (c) { if (c.state === 'running' && c.proc) { var l = OPS.cpuM(((c.spec.resources || {}).limits || {}).cpu), x = c.proc.cpu + (r.load || 0); u.cpu += l ? Math.min(l, x) : x; u.mem += c.proc.mem; } }); if (r.sys) { u.cpu = 12; u.mem = 48; } u.cpu = Math.round(u.cpu); u.mem = Math.round(u.mem); return u; };
  P.scaleTarget = function (ref, ns) { return this.get(ref.kind, ns, ref.name); };
  P.podsOf = function (o) { var me = this; if (o.kind === 'Deployment') return [].concat.apply([], this.children('ReplicaSet', o).map(function (r) { return me.children('Pod', r); })); return this.children('Pod', o); };
  P.hpa = function (h) {
    var w = this.w, me = this; if ((w.now - h._t) % 15) return; var s = h.spec, t = this.scaleTarget(s.scaleTargetRef, h.metadata.namespace), st = h.status = h.status || { hist: [] }; if (!t) { this.event(h, 'Warning', 'FailedGetScale', s.scaleTargetRef.kind.toLowerCase() + 's.apps "' + s.scaleTargetRef.name + '" not found', 'horizontal-pod-autoscaler'); return; }
    var P2 = this.podsOf(t).filter(function (p) { return me.r(p).ready; }), cur = t.spec.replicas === undefined ? 1 : t.spec.replicas, want = 0; st.cur = cur; st.metrics = []; if (!P2.length) return;
    (s.metrics || [{ type: 'Resource', resource: { name: 'cpu', target: { type: 'Utilization', averageUtilization: 80 } } }]).forEach(function (m) {
      if (m.type === 'Resource') { var nm = m.resource.name, req = P2.reduce(function (a, p) { return a + podReq(p.spec)[nm]; }, 0), use = P2.reduce(function (a, p) { return a + me.podUse(p)[nm === 'cpu' ? 'cpu' : 'mem']; }, 0); if (!req) { st.metrics.push('<unknown>/' + m.resource.target.averageUtilization + '%'); me.event(h, 'Warning', 'FailedGetResourceMetric', 'failed to get ' + nm + ' utilization: missing request for ' + nm + ' in container ' + P2[0].spec.containers[0].name + ' of Pod ' + P2[0].metadata.name, 'horizontal-pod-autoscaler'); return; } var u = Math.round(use / req * 100), tg = m.resource.target.averageUtilization, ratio = u / tg; st.metrics.push(nm + ': ' + u + '%/' + tg + '%'); st.now = u; want = Math.max(want, Math.abs(ratio - 1) <= 0.1 ? cur : Math.ceil(P2.length * ratio)); }
      else if (m.external || m.pods || m.object) { var q = me.queue || 0, a = m.external || m.pods || m.object, tv = parseFloat(a.target.averageValue || a.target.value); st.metrics.push(q + '/' + tv); want = Math.max(want, Math.ceil(q / tv)); }
    });
    if (!want) return; var min = s.minReplicas === undefined ? 1 : s.minReplicas; want = Math.max(min, Math.min(s.maxReplicas, want)); st.capped = want === s.maxReplicas; st.hist.push([w.now, want]); var win = (((s.behavior || {}).scaleDown || {}).stabilizationWindowSeconds); win = win === undefined ? 300 : win; st.hist = st.hist.filter(function (x) { return w.now - x[0] <= win; });
    if (want < cur) want = Math.min(cur, Math.max.apply(null, st.hist.map(function (x) { return x[1]; }))); if (want > cur) want = Math.min(want, Math.max(cur * 2, cur + 4));
    if (want !== cur) { t.spec.replicas = want; this.event(h, 'Normal', 'SuccessfulRescale', 'New size: ' + want + '; reason: ' + (want > cur ? 'cpu resource utilization (percentage of request) above target' : 'All metrics below target'), 'horizontal-pod-autoscaler'); }
  };
  P.autoscaleNodes = function () {
    var o = this.o, me = this, w = this.w; if (!o.autoscale) return; var stuck = this.all('Pod').filter(function (p) { return p._stuck !== undefined && !p.spec.nodeName; }), n = this.all('Node').length;
    if (this._boot) { if (w.now >= this._boot) { this._boot = 0; this.addNode('raft-' + n); this.event(this.all('Node').slice(-1)[0], 'Normal', 'RegisteredNode', 'Node raft-' + n + ' joined the cluster', 'node-controller'); } return; }
    if (stuck.length && n < o.autoscale) { var p = stuck[0], fit = this.all('Node').some(function (x) { return !(x.spec.taints || []).length && podReq(p.spec).cpu <= OPS.cpuM(x.status.allocatable.cpu) && podReq(p.spec).memory <= OPS.memMi(x.status.allocatable.memory); }); if (fit) { this._boot = w.now + 40; this.event(p, 'Normal', 'TriggeredScaleUp', 'pod triggered scale-up: [{workers ' + (n - 1) + '->' + n + ' (max: ' + (o.autoscale - 1) + ')}]', 'cluster-autoscaler'); } }
    this.all('Node').forEach(function (x) { if ((x.spec.taints || []).length || me.all('Node').length <= (o.nodes || 3)) return; var L = me.all('Pod').filter(function (q) { return q.spec.nodeName === x.metadata.name && !me.r(q).sys; }); if (!L.length) { x._idle = x._idle || w.now; if (w.now - x._idle > 120) me.remove(x); } else x._idle = 0; });
  };
  // eviction asks the disruption budgets first; returns '' or the reason why not
  P.evict = function (p) {
    var me = this, b = this.all('PodDisruptionBudget', p.metadata.namespace).filter(function (x) { return OPS.matches(x.spec.selector, p.metadata.labels); })[0];
    if (b && this.r(p).ready) { var a = this.pdb(b); if (a.allowed < 1) return 'Cannot evict pod as it would violate the pod\'s disruption budget.'; }
    this.killPod(p); return '';
  };
  P.pdb = function (b) { var me = this, L = this.all('Pod', b.metadata.namespace).filter(function (x) { return OPS.matches(b.spec.selector, x.metadata.labels) && !/Succeeded|Failed/.test(me.phase(x)); }), exp = 0, seen = {}; L.forEach(function (p) { (p.metadata.ownerReferences || []).forEach(function (r) { if (!seen[r.uid]) { seen[r.uid] = 1; var o = me.get(r.kind, p.metadata.namespace, r.name); exp += o ? (o.spec.replicas === undefined ? 1 : o.spec.replicas) : 1; } }); }); exp = Math.max(exp, 0) || L.length; var ok = L.filter(function (p) { return me.r(p).ready && me.r(p).term === undefined; }).length, min = b.spec.minAvailable !== undefined ? pct(b.spec.minAvailable, exp, true) : exp - pct(b.spec.maxUnavailable, exp, true); return { ok: ok, min: min, allowed: Math.max(0, ok - min) }; };
  // nodes that fall ill: k8s.nodeDown('raft-1')
  P.nodeDown = function (n, up) { n = this.get('Node', '', n); n.status.ready = !!up; n._down = up ? 0 : this.w.now; if (!up) { n.status.why = 'Kubelet stopped posting node status.'; this.event(n, 'Normal', 'NodeNotReady', 'Node ' + n.metadata.name + ' status is now: NodeNotReady', 'node-controller'); } };

  P.step = function () {
    var me = this; function each(k, fn) { me.all(k).forEach(function (o) { fn.call(me, o); }); }
    if (!this.o.noController) { each('CronJob', this.cronJob); each('Deployment', this.deployment); (this.hooks || []).forEach(function (f) { f(me); }); each('ReplicaSet', this.replicaSet); each('StatefulSet', this.statefulSet); each('DaemonSet', this.daemonSet); each('Job', this.job); each('HorizontalPodAutoscaler', this.hpa); each('PersistentVolumeClaim', function (c) { if (!c.status) { c.status = { phase: 'Pending' }; var sc = this.get('StorageClass', '', c.spec.storageClassName || 'standard'); if (c.spec.storageClassName && !sc || sc && sc.volumeBindingMode !== 'WaitForFirstConsumer') this.bind(c); else this.event(c, 'Normal', 'WaitForFirstConsumer', 'waiting for first consumer to be created before binding', 'persistentvolume-controller'); } }); }
    this.schedule(); each('Pod', this.kubelet); this.autoscaleNodes(); if (this.net) this.net();
  };
  OPS.onTick(function (w) { if (w.k8s) w.k8s.step(); });
  OPS.onNew(function (w, o) {
    if (!o.cluster) return; w.k8s = new Cluster(w, o.cluster);
    (o.manifests || []).forEach(function (t) { (typeof t === 'object' ? [JSON.stringify(t)] : w.read(t) !== null ? [w.read(t)] : [t]).forEach(function (x) { OPS.yamlAll(x).forEach(function (d) { w.k8s.apply(d, { src: 'setup' }); }); }); }); w.settleFor = o.settle || 0;
  });
})();
