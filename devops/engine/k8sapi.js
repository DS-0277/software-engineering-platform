/* The API of the cluster as a program inside a pod sees it: the token of its
   service account, and curl to https://kubernetes.default.svc. */
(function () {
  'use strict';
  var OPS = window.OPS, DIR = '/var/run/secrets/kubernetes.io/serviceaccount/';
  function unb(s) { try { return OPS.unb64 ? OPS.unb64(s) : atob(s); } catch (e) { return ''; } }
  OPS.saToken = function (ns, name) { return 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.' + OPS.b64('{"sub":"system:serviceaccount:' + ns + ':' + name + '","exp":3600}').replace(/=/g, '') + '.signature'; };
  OPS.saFiles = function (k, p) {
    var ns = p.metadata.namespace, n = p.spec.serviceAccountName || 'default', sa = k.get('ServiceAccount', ns, n), on = p.spec.automountServiceAccountToken;
    if (on === false || (on === undefined && sa && sa.automountServiceAccountToken === false)) return {};
    var o = {}; o[DIR + 'token'] = OPS.saToken(ns, n); o[DIR + 'namespace'] = ns; o[DIR + 'ca.crt'] = '-----BEGIN CERTIFICATE-----\nMIIDBTCCAe2gAwIBAgIIHarbourCA\n-----END CERTIFICATE-----\n'; return o;
  };
  function who(h) { var m = /^Bearer\s+[\w-]+\.([\w-]+)\.signature\s*$/.exec(h || ''), t; if (!m) return h ? null : 'system:anonymous'; try { t = JSON.parse(unb(m[1])); return t.sub; } catch (e) { return null; } }
  function answer(code, reason, msg) { return { status: code, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'Status', apiVersion: 'v1', status: 'Failure', message: msg, reason: reason, code: code }, null, 2) }; }
  OPS.kubeApi = function (k, q) {
    var u = who((q.headers || {}).authorization); if (!u) return answer(401, 'Unauthorized', 'Unauthorized');
    var m = /^\/(?:api\/v1|apis\/([^/]+)\/[^/]+)(?:\/namespaces\/([^/]+))?(?:\/([^/?]+))?(?:\/([^/?]+))?/.exec(q.path); if (!m) return u === 'system:anonymous' ? answer(403, 'Forbidden', 'forbidden: User "system:anonymous" cannot get path "' + q.path + '"') : { status: 200, headers: {}, body: '{"paths": ["/api/v1", "/apis"]}' };
    var ns = m[2] || '', res = m[3], name = m[4], kind; if (ns && !res) { res = 'namespaces'; name = ns; ns = ''; }
    Object.keys(k.kinds).forEach(function (x) { if (k.kinds[x][0] === res) kind = x; }); if (!kind) return answer(404, 'NotFound', 'the server could not find the requested resource');
    var verb = q.method === 'DELETE' ? 'delete' : q.method === 'POST' ? 'create' : q.method === 'PATCH' || q.method === 'PUT' ? 'update' : name ? 'get' : 'list', d = k.kinds[kind];
    if (!OPS.can(k, u, verb, res, ns, name)) return answer(403, 'Forbidden', res + (name ? ' "' + name + '"' : '') + ' is forbidden: User "' + u + '" cannot ' + verb + ' resource "' + res + '" in API group "' + (m[1] || '') + '"' + (ns ? ' in the namespace "' + ns + '"' : ' at the cluster scope'));
    var clean = function (o) { var c = {}; Object.keys(o).forEach(function (x) { if (x[0] !== '_') c[x] = o[x]; }); return JSON.parse(JSON.stringify(c)); };
    if (name) { var o = k.get(kind, d[3] ? ns : '', name); if (!o) return answer(404, 'NotFound', res + ' "' + name + '" not found'); if (verb === 'delete') { k.del(kind, d[3] ? ns : '', name, {}); return { status: 200, headers: {}, body: '{"kind": "Status", "status": "Success"}' }; } return { status: 200, headers: {}, body: JSON.stringify(clean(o), null, 2) }; }
    if (verb !== 'list') return answer(400, 'BadRequest', 'This console answers GET and DELETE here');
    return { status: 200, headers: {}, body: JSON.stringify({ kind: kind + 'List', apiVersion: d[2], items: k.all(kind, ns || undefined).filter(function (o) { return !ns || o.metadata.namespace === ns; }).map(clean) }, null, 2) };
  };
  var http = OPS.World.prototype.http;
  OPS.World.prototype.http = function (q) {
    if (this.k8s && q.from && typeof q.from === 'object' && /^(kubernetes(\.default(\.svc(\.cluster\.local)?)?)?|10\.96\.0\.1)$/.test(q.host)) {
      if (!q.tls) return { status: 400, headers: {}, body: 'Client sent an HTTP request to an HTTPS server.' };
      return OPS.kubeApi(this.k8s, q);
    }
    return http.apply(this, arguments);
  };
})();
