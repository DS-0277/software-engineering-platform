/*
 * kubenet.js: the network of the pretend cluster: endpoints, service names, network policies, Gateway API,
 * Ingress, load balancers, port-forward, and visitors that keep asking for pages:
 *
 *   new OPS.World({ cluster: true, dns: { 'cafe.example': 'gateway' }, visitors: { url: 'http://cafe.example/menu', rps: 20 } })
 *   w.visits → { ok, bad, list: [{ t, ok, bad, ver: { '1.4.0': 3 } }] }
 */
(function () {
  'use strict';
  var OPS = window.OPS, P = OPS.Cluster.prototype;

  P.net = function () {
    var me = this, w = this.w; this.eps = this.eps || {};
    this.all('Service').forEach(function (s) {
      var k = s.metadata.namespace + '/' + s.metadata.name, old = me.eps[k] || [], now = [];
      if (s.spec.selector) me.all('Pod', s.metadata.namespace).forEach(function (p) { if (OPS.has(s.spec.selector, p.metadata.labels) && (me.r(p).ready || s.spec.publishNotReadyAddresses) && me.r(p).term === undefined && me.nodeUp(p)) now.push({ pod: p, ip: me.r(p).ip, r: me.r(p) }); });
      // a pod that leaves is still in the lists of the nodes for two seconds
      old.forEach(function (e) { if (now.some(function (n) { return n.pod === e.pod; })) return; if (e.left === undefined) e.left = w.now; if (w.now - e.left < 2 && e.r.term !== undefined) now.push(e); });
      me.eps[k] = now;
      if (s.spec.type === 'LoadBalancer' && !s.status) { s._lb = s._lb || w.now; if (w.now - s._lb > 5) { s.status = { ip: me.lbIp() }; me.event(s, 'Normal', 'EnsuredLoadBalancer', 'Ensured load balancer', 'service-controller'); } }
    });
    this.all('Gateway').forEach(function (g) { var cl = me.get('GatewayClass', '', g.spec.gatewayClassName); if (!cl) { g.status = { programmed: 'Unknown' }; return; } if (!g.status || g.status.programmed !== true) { g._lb = g._lb === undefined ? w.now : g._lb; if (w.now - g._lb > 4) { g.status = { programmed: true, ip: me.lbIp() }; me.event(g, 'Normal', 'Programmed', 'Address assigned to the Gateway', 'harbour.example/gateway'); } else g.status = { programmed: 'Unknown' }; } });
    this.all('HTTPRoute').forEach(function (r) { r.status = me.routeStatus(r); });
    this.all('Ingress').forEach(function (i) { if (i.status) return; var c = i.spec.ingressClassName; if (c && me.get('IngressClass', '', c)) i.status = { ip: me.ingIp = me.ingIp || me.lbIp() }; });
    // visitors
    if (w.visitors && !w.visitors.off) visit(w, w.visitors);
  };
  P.lbIp = function () { this.lbs = (this.lbs || 9) + 1; return '203.0.113.' + this.lbs; };
  OPS.onNew(function (w, o) { w.dnsNames = Object.assign({}, o.dns); if (o.visitors) w.visitors = Object.assign({}, o.visitors); w.visits = { ok: 0, bad: 0, list: [] }; w.forwards = []; });
  function visit(w, v) {
    var rps = typeof v.rps === 'function' ? v.rps(w.now) : v.rps;      // a number, or a day with a rush hour: function (t)
    var m = /^(https?):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/.exec(v.url), row = { t: w.now, ok: 0, bad: 0, ver: {}, ms: 0 }, n = Math.min(12, rps || 5), k8 = w.k8s, load = {};
    for (var i = 0; i < n; i++) {
      var q = { host: m[2], port: +(m[3] || (m[1] === 'https' ? 443 : 80)), path: m[4] || '/', method: 'GET', headers: Object.assign({ host: m[2] }, v.headers), from: 'visitor', tls: m[1] === 'https', trace: {} }, r = w.http(q);
      // a pod far above its CPU limit gets slow, and then drops some requests
      if (q.trace.pod) { var ov = k8.overload(k8.get('Pod', q.trace.pod.split('/')[0], q.trace.pod.split('/')[1])); if (ov > 1 && r) { r.ms = Math.round((r.ms || 10) * ov * ov); if (ov > 1.6 && i / n < 1 - 1.6 / ov) r = { error: 'Operation timed out', timeout: true }; } }
      if (r && !r.error && r.status < 500 && r.status !== 404) row.ok++; else { row.bad++; row.why = r.error || 'HTTP ' + r.status; } row.ms += (r && r.ms) || 0;
      if (q.trace.pod) { var pd = q.trace.pod; load[pd] = (load[pd] || 0) + (rps || 5) / n; var img = q.trace.img || ''; row.ver[img] = (row.ver[img] || 0) + 1; if (w.hits) { var pq = pd.split('/'), hk = JSON.stringify({ job: q.trace.app || '', namespace: pq[0], pod: pq[1], version: img, code: String((r && r.status) || 504) }); w.hits[hk] = (w.hits[hk] || 0) + (rps || 5) / n; } }
    }
    row.ms /= n; row.rps = rps; w.visits.ok += row.ok; w.visits.bad += row.bad; w.visits.list.push(row); if (w.visits.list.length > 240) w.visits.list.shift();
    if (k8) k8.all('Pod').forEach(function (p) { var r = k8.r(p), k = p.metadata.namespace + '/' + p.metadata.name; r.load = Math.round((r.load || 0) * 0.6 + (load[k] || 0) * (v.cost || 8) * 0.4); if (r.load < 2) r.load = 0; });
  }

  /* names inside the cluster */
  P.findSvc = function (host, ns) {
    var h = host.replace(/\.$/, '').replace(/\.svc(\.cluster\.local)?$/, ''), p = h.split('.'); if (p.length > 3 || (p.length === 3 && !/\.svc/.test(host) && false)) return null;
    if (p.length === 1) return { svc: this.get('Service', ns, p[0]) }; if (p.length === 2) { var s = this.get('Service', p[1], p[0]); if (s) return { svc: s }; var hs = this.get('Service', ns, p[1]); return hs && hs.spec.clusterIP === 'None' ? { svc: hs, pod: p[0] } : { svc: null }; }
    var s3 = this.get('Service', p[2], p[1]); return { svc: s3, pod: p[0] };
  };
  P.lookup = function (p, host) {
    if (!this.dnsOk(p)) return null; var ns = p.metadata.namespace, f = this.findSvc(host, ns), me = this; if (!f || !f.svc) { var x = this.w.dnsNames[host]; return x ? { name: host, ip: x === 'gateway' ? this.gwIp() : x } : null; } var s = f.svc, full = s.metadata.name + '.' + s.metadata.namespace + '.svc.cluster.local';
    if (s.spec.type === 'ExternalName') return { name: s.spec.externalName, ip: '198.51.100.7' };
    if (s.spec.clusterIP === 'None') { var L = (this.eps[s.metadata.namespace + '/' + s.metadata.name] || []).filter(function (e) { return !f.pod || e.pod.metadata.name === f.pod; }); return L.length ? { name: (f.pod ? f.pod + '.' : '') + full, ip: L.map(function (e) { return e.ip; }) } : null; }
    return { name: full, ip: s.spec.clusterIP };
  };
  P.dnsOk = function (p) { var me = this, d = this.all('Pod', 'kube-system').filter(function (x) { return (x.metadata.labels || {})['k8s-app'] === 'kube-dns'; })[0]; if (this.dnsDown) return false; return !d || this.mayTalk(p, d, 53, 'UDP'); };

  /* network policies */
  function peerOk(me, peer, pod, polNs, ip) {
    if (peer.ipBlock) { if (pod && !ip) return false; var c = peer.ipBlock.cidr; return c === '0.0.0.0/0' || (ip || '').indexOf(c.split('/')[0].split('.').slice(0, Math.floor(+c.split('/')[1] / 8)).join('.')) === 0; }
    if (!pod) return false; var ns = me.get('Namespace', '', pod.metadata.namespace) || { metadata: {} };
    if (peer.namespaceSelector) { if (!sel(peer.namespaceSelector, ns.metadata.labels)) return false; } else if (pod.metadata.namespace !== polNs) return false;
    return !peer.podSelector || sel(peer.podSelector, pod.metadata.labels);
  }
  function sel(s, l) { return !Object.keys(s || {}).length || OPS.matches(s, l); }
  P.portNo = function (pod, v) { if (/^\d+$/.test(v)) return +v; var hit = 0; pod.spec.containers.concat(pod.spec.initContainers || []).forEach(function (c) { (c.ports || []).forEach(function (x) { if (x.name === v) hit = x.containerPort; }); }); return hit; };
  P.mayTalk = function (from, to, port, proto, ip) {
    var me = this; proto = proto || 'TCP';
    function dir(pod, kind, peerPod, peerIp) {
      if (!pod) return true; var pol = me.all('NetworkPolicy', pod.metadata.namespace).filter(function (n) { var t = n.spec.policyTypes || ['Ingress'].concat(n.spec.egress ? ['Egress'] : []); return t.indexOf(kind) >= 0 && sel(n.spec.podSelector, pod.metadata.labels); }); if (!pol.length) return true;
      return pol.some(function (n) { return (n.spec[kind.toLowerCase()] || []).some(function (rule) { var peers = rule[kind === 'Ingress' ? 'from' : 'to'], ports = rule.ports; return (!peers || !peers.length || peers.some(function (x) { return peerOk(me, x, peerPod, n.metadata.namespace, peerIp); })) && (!ports || !ports.length || ports.some(function (x) { return (x.protocol || 'TCP') === proto && (x.port === undefined || me.portNo(to || pod, x.port) === port); })); }); });
    }
    return dir(from, 'Egress', to, ip) && (!to || dir(to, 'Ingress', from, from ? null : '203.0.113.1'));
  };

  // a program in a pod opens a connection: { proc } or { why: 'dns' | 'timeout' | 'refused' }
  P.connect = function (p, host, port, q) {
    var me = this, r = this.r(p); if (/^(localhost|127\.0\.0\.1)$/.test(host)) { var c = (r.cs || []).filter(function (x) { return x.proc && x.proc.listens(port, true); })[0]; return c ? { proc: c.proc } : { why: 'refused' }; }
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) { var t = this.all('Pod').filter(function (x) { return me.r(x).ip === host; })[0]; if (t) return this.toPod(p, t, port); var sv = this.all('Service').filter(function (x) { return x.spec.clusterIP === host; })[0]; return sv ? this.toSvc(p, sv, port) : { why: this.mayTalk(p, null, port, 'TCP', host) ? 'refused' : 'timeout' }; }
    if (!this.dnsOk(p)) return { why: 'dns' }; var f = this.findSvc(host, p.metadata.namespace); if (!f || !f.svc) return { why: 'dns' }; if (f.svc.spec.type === 'ExternalName') return this.mayTalk(p, null, port, 'TCP', '198.51.100.7') ? { proc: external(f.svc.spec.externalName) } : { why: 'timeout' }; if (f.pod) { var e = (this.eps[f.svc.metadata.namespace + '/' + f.svc.metadata.name] || []).filter(function (x) { return x.pod.metadata.name === f.pod; })[0]; return e ? this.toPod(p, e.pod, port) : { why: 'dns' }; } return this.toSvc(p, f.svc, port);
  };
  function external(n) { return { up: true, pass: undefined, tables: {}, http: function () { return { status: 200, body: 'hello from ' + n, headers: {} }; } }; }
  P.toPod = function (from, to, port) { if (!this.mayTalk(from, to, port) || !this.nodeUp(to)) return { why: 'timeout' }; var c = (this.r(to).cs || []).filter(function (x) { return x.proc && x.state === 'running' && x.proc.listens(port); })[0]; return c ? { proc: c.proc, pod: to, c: c } : { why: 'refused' }; };
  P.toSvc = function (from, s, port) {
    var k = s.metadata.namespace + '/' + s.metadata.name, E = (this.eps || {})[k] || [], sp = (s.spec.ports || []).filter(function (x) { return x.port === port; })[0]; if (s.spec.clusterIP === 'None') { if (!E.length) return { why: 'dns' }; return this.toPod(from, E[(this.w.seq++) % E.length].pod, port); }
    if (!sp) return { why: 'timeout' }; if (!E.length) return { why: 'refused', empty: true }; s._rr = (s._rr || 0) + 1; var e = E[s._rr % E.length]; return this.toPod(from, e.pod, this.portNo(e.pod, sp.targetPort === undefined ? sp.port : sp.targetPort));
  };
  function answer(t, q) { if (t.proc) { var r = t.proc.http(q) || { error: 'Empty reply from server', code: 52 }; if (q.trace && t.pod) { q.trace.pod = t.pod.metadata.namespace + '/' + t.pod.metadata.name; q.trace.img = t.c.spec.image.split(':').pop(); q.trace.app = (t.pod.metadata.labels || {}).app || ''; } return r; } return t.why === 'dns' ? { error: 'Could not resolve host: ' + q.host, code: 6 } : t.why === 'timeout' ? { error: 'Connection timed out after 5000 milliseconds', code: 28, wait: 5 } : { error: 'Failed to connect to ' + q.host + ' port ' + q.port + ' after 1 ms: Could not connect to server', code: 7 }; }

  /* Gateway API and Ingress */
  P.gwIp = function () { var g = this.all('Gateway').filter(function (x) { return x.status && x.status.ip; })[0]; return g ? g.status.ip : this.ingIp || (this.all('Service').filter(function (s) { return s.status && s.status.ip; })[0] || { status: {} }).status.ip; };
  function hostOk(pat, h) { return !pat || pat === h || (pat.slice(0, 2) === '*.' && h.slice(-(pat.length - 1)) === pat.slice(1) && h.length > pat.length - 1); }
  function cross(a, b) { return !a || !b || a === b || hostOk(a, b) || hostOk(b, a); }
  P.attached = function (r) {
    var me = this, out = [], why = ''; (r.spec.parentRefs || []).forEach(function (pr) {
      var g = me.get('Gateway', pr.namespace || r.metadata.namespace, pr.name); if (!g) { why = why || 'NoMatchingParent'; return; } var hit = false;
      (g.spec.listeners || []).forEach(function (l) { if (pr.sectionName && pr.sectionName !== l.name) return; var a = ((l.allowedRoutes || {}).namespaces) || {}; if ((a.from || 'Same') === 'Same' && g.metadata.namespace !== r.metadata.namespace) { why = 'NotAllowedByListeners'; return; } if (a.from === 'Selector' && !OPS.matches(a.selector, me.get('Namespace', '', r.metadata.namespace).metadata.labels)) { why = 'NotAllowedByListeners'; return; } if (l.hostname && (r.spec.hostnames || []).length && !r.spec.hostnames.some(function (h) { return cross(l.hostname, h); })) { why = 'NoMatchingListenerHostname'; return; } hit = true; out.push({ g: g, l: l }); }); if (!hit && !why) why = 'NoMatchingParent';
    }); return { list: out, why: out.length ? '' : why };
  };
  P.backend = function (r, b) { var ns = b.namespace || r.metadata.namespace, me = this; if (ns !== r.metadata.namespace && !this.all('ReferenceGrant', ns).some(function (g) { return g.spec.from.some(function (f) { return f.kind === 'HTTPRoute' && f.namespace === r.metadata.namespace; }) && g.spec.to.some(function (t) { return t.kind === 'Service' && (!t.name || t.name === b.name); }); })) return { why: 'RefNotPermitted' }; var s = this.get('Service', ns, b.name); if (!s) return { why: 'BackendNotFound' }; if (!(s.spec.ports || []).some(function (p) { return p.port === b.port; })) return { why: 'BackendNotFound' }; return { svc: s }; };
  P.routeStatus = function (r) { var a = this.attached(r), me = this, bad = ''; (r.spec.rules || []).forEach(function (u) { (u.backendRefs || []).forEach(function (b) { var x = me.backend(r, b); if (x.why) bad = x.why; }); }); return { accepted: !a.why, why: a.why, resolved: !bad, bad: bad }; };
  P.gateway = function (g, q) {
    var me = this, l = (g.spec.listeners || []).filter(function (x) { return x.port === q.port && hostOk(x.hostname, q.headers.host || q.host); }).sort(function (a, b) { return (b.hostname || '').length - (a.hostname || '').length; })[0], host = (q.headers.host || q.host).replace(/:\d+$/, ''), best = null;
    if (!l) return { error: q.tls ? 'TLS connect error: unexpected eof while reading' : 'Failed to connect to ' + q.host + ' port ' + q.port + ': Could not connect to server', code: q.tls ? 35 : 7 };
    if (l.protocol === 'HTTPS') { var cr = ((l.tls || {}).certificateRefs || [])[0], sec = cr && this.get('Secret', cr.namespace || g.metadata.namespace, cr.name); if (!sec) return { error: 'TLS connect error: the listener has no certificate', code: 35 }; var cn = OPS.unb64((sec.data || {})['tls.crt'] || '').match(/DNS:([^\s,]+)/); if (cn && !hostOk(cn[1], host) && !q.insecure) return { error: 'SSL: no alternative certificate subject name matches target host name \'' + host + '\'', code: 60 }; }
    this.all('HTTPRoute').forEach(function (r) {
      if (!me.attached(r).list.some(function (x) { return x.g === g && x.l === l; })) return; if ((r.spec.hostnames || []).length && !r.spec.hostnames.some(function (h) { return hostOk(h, host); })) return;
      (r.spec.rules || [{}]).forEach(function (u) { (u.matches || [{ path: { type: 'PathPrefix', value: '/' } }]).forEach(function (m) { var p = m.path || { type: 'PathPrefix', value: '/' }, v = p.value || '/', path = q.path.replace(/\?.*$/, ''), ok = p.type === 'Exact' ? path === v : p.type === 'RegularExpression' ? new RegExp('^' + v + '$').test(path) : v === '/' || path === v.replace(/\/$/, '') || path.indexOf(v.replace(/\/?$/, '/')) === 0; if (!ok) return; if (m.method && m.method !== q.method) return; if ((m.headers || []).some(function (h) { return q.headers[h.name.toLowerCase()] !== h.value; })) return; var sc = (p.type === 'Exact' ? 1e6 : 0) + v.length * 100 + (m.headers || []).length + (m.method ? 10 : 0) + ((r.spec.hostnames || []).length ? 1e7 : 0); if (!best || sc > best.sc) best = { sc: sc, r: r, u: u, m: p }; }); });
    });
    if (!best) return { status: 404, body: '', headers: { server: 'harbour-gateway' } }; var u = best.u, q2 = Object.assign({}, q, { headers: Object.assign({}, q.headers) }), resH = {};
    for (var i = 0; i < (u.filters || []).length; i++) { var f = u.filters[i]; if (f.type === 'RequestRedirect') { var rr = f.requestRedirect; return { status: rr.statusCode || 302, headers: { location: (rr.scheme || (q.tls ? 'https' : 'http')) + '://' + (rr.hostname || host) + (rr.port ? ':' + rr.port : '') + q.path }, body: '' }; } if (f.type === 'URLRewrite' && f.urlRewrite.path) { var pp = f.urlRewrite.path; q2.path = pp.type === 'ReplaceFullPath' ? pp.replaceFullPath : (pp.replacePrefixMatch.replace(/\/$/, '') + '/' + q.path.slice((best.m.value || '/').length).replace(/^\//, '')); } if (f.type === 'RequestHeaderModifier') (f.requestHeaderModifier.set || []).concat(f.requestHeaderModifier.add || []).forEach(function (h) { q2.headers[h.name.toLowerCase()] = h.value; }); if (f.type === 'ResponseHeaderModifier') (f.responseHeaderModifier.set || []).concat(f.responseHeaderModifier.add || []).forEach(function (h) { resH[h.name] = h.value; }); }
    var B = u.backendRefs || [], tot = B.reduce(function (a, b) { return a + (b.weight === undefined ? 1 : b.weight); }, 0); if (!tot) return { status: 500, body: '', headers: {} }; g._n = (g._n || 0) + 1; var pick = ((g._n * 37) % 100) / 100 * tot, b = B.filter(function (x) { pick -= x.weight === undefined ? 1 : x.weight; return pick < 0; })[0] || B[B.length - 1], be = this.backend(best.r, b); if (be.why) return { status: 500, body: '', headers: {} };
    var t = this.toSvc(null, be.svc, b.port); if (!t.proc) return { status: t.empty ? 503 : t.why === 'timeout' ? 504 : 503, body: t.empty ? 'no healthy upstream' : 'upstream connect error', headers: {} }; var res = answer(t, q2); if (q.trace) q.trace = Object.assign(q.trace, q2.trace); if (res.error) return { status: res.timeout ? 504 : 502, body: 'upstream error', headers: {} }; res.headers = Object.assign({}, res.headers, resH); return res;
  };
  P.ingress = function (q) {
    var me = this, host = (q.headers.host || q.host).replace(/:\d+$/, ''), best = null; this.all('Ingress').forEach(function (g) { if (!g.status) return; (g.spec.rules || []).forEach(function (r) { if (r.host && !hostOk(r.host, host)) return; ((r.http || {}).paths || []).forEach(function (p) { var v = p.path || '/', rx = /\$\d/.test((g.metadata.annotations || {})['nginx.ingress.kubernetes.io/rewrite-target'] || '') || (g.metadata.annotations || {})['nginx.ingress.kubernetes.io/use-regex'] === 'true', hit = rx && new RegExp('^' + v).exec(q.path), ok = rx ? !!hit : p.pathType === 'Exact' ? q.path === v : v === '/' || q.path === v || q.path.indexOf(v.replace(/\/?$/, '/')) === 0; if (ok && (!best || v.length > best.v.length)) best = { v: v, b: p.backend, g: g, hit: hit }; }); }); }); if (!best) return { status: 404, body: 'default backend - 404', headers: {} };
    var an = best.g.metadata.annotations || {}, rw = an['nginx.ingress.kubernetes.io/rewrite-target'], s = this.get('Service', best.g.metadata.namespace, best.b.service.name), pt = best.b.service.port; if (!s) return { status: 503, body: '503 Service Temporarily Unavailable', headers: {} }; var pn = pt.number || ((s.spec.ports || []).filter(function (x) { return x.name === pt.name; })[0] || {}).port, t = this.toSvc(null, s, pn); if (!t.proc) return { status: 503, body: '503 Service Temporarily Unavailable', headers: {} }; var q2 = Object.assign({}, q); if (an['nginx.ingress.kubernetes.io/ssl-redirect'] === 'true' && !q.tls) return { status: 308, headers: { location: 'https://' + host + q.path }, body: '' }; if (rw) q2.path = rw.replace(/\$(\d)/g, function (m, n) { return (best.hit && best.hit[+n]) || ''; }); var r = answer(t, q2); return r.error ? { status: 502, body: '502 Bad Gateway', headers: {} } : r;
  };

  OPS.route(function (w, q) {
    var k = w.k8s; if (!k) return null; if (q.from && q.from.kube) { q.fromPod = q.from.pod; if (w.dnsNames[q.host]) { q.headers.host = q.host; return outside(w, k, q); } return answer(k.connect(q.from.pod, q.host, q.port), q); }
    if (q.from === 'laptop' && /^(localhost|127\.0\.0\.1)$/.test(q.host)) { var f = w.forwards.filter(function (x) { return x.local === q.port; })[0]; if (!f) return null; var pod = f.pod && k.get('Pod', f.ns, f.pod); if (!pod || !k.r(pod).cs) return { error: 'Empty reply from server', code: 52 }; var c = k.r(pod).cs.filter(function (x) { return x.proc && x.state === 'running' && x.proc.listens(f.to, true); })[0]; return c ? answer({ proc: c.proc, pod: pod, c: c }, q) : { error: 'Empty reply from server', code: 52 }; }
    return outside(w, k, q);
  });
  function outside(w, k, q) {
    var ip = w.dnsNames[q.host] === 'gateway' ? k.gwIp() : w.dnsNames[q.host] || q.host; if (!ip) return { error: 'Failed to connect to ' + q.host + ' port ' + q.port + ' after 30 ms: Could not connect to server', code: 7 }; if (!/^\d/.test(ip)) return null;
    var g = k.all('Gateway').filter(function (x) { return x.status && x.status.ip === ip; })[0]; if (g) return k.gateway(g, q); if (ip === k.ingIp) return q.port === 80 || q.port === 443 ? k.ingress(q) : null;
    var s = k.all('Service').filter(function (x) { return x.status && x.status.ip === ip; })[0]; if (s) return answer(k.toSvc(null, s, q.port), q);
    var n = k.all('Node').filter(function (x) { return x.status.ip === ip; })[0]; if (n) { var hit = null; k.all('Service').forEach(function (x) { (x.spec.ports || []).forEach(function (p) { if (p.nodePort === q.port) hit = [x, p.port]; }); }); return hit ? answer(k.toSvc(null, hit[0], hit[1]), q) : null; }
    return null;
  }
})();
