window.LESSONS.push({
  id: 'gateway-api',
  title: 'Gateway API',
  summary: 'One entrance for everything, with rules that several teams can write safely.',
  sections: [
    {
      heading: 'The harbour gate',
      html: `
<p>One website, one load balancer: that becomes expensive and confusing. Instead, you put <b>one</b> entrance in front of the cluster. It looks at the name and the path of each request, and passes it on to the right Service.</p>
<p>The <b>Gateway API</b> describes that with three objects, for three groups of people:</p>
<div class="tbl"><table><tr><th>Object</th><th>Who writes it</th><th>What it says</th></tr><tr><td><b>GatewayClass</b></td><td>The provider of the software</td><td>Which program does the work: Envoy Gateway, Cilium, Istio, Traefik, NGINX Gateway Fabric, or that of the cloud</td></tr><tr><td><b>Gateway</b></td><td>The platform team</td><td>Which doors exist: ports, names, certificates</td></tr><tr><td><b>HTTPRoute</b></td><td>Each team for its service</td><td>Which requests go to which Service</td></tr></table></div>
<p>The most precise rule wins, not the first one. <code>/api/menu</code> goes to the API, although the second rule would also fit.</p>
`,
      examples: [
        { caption: 'One gate and one route', noRun: true, lang: 'yaml', code: `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - { name: http, port: 80, protocol: HTTP }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: cafe
spec:
  parentRefs:
    - name: harbour                # at which gate
  hostnames: ["cafe.example"]      # for which name
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: api, port: 80 }
    - backendRefs:                 # everything else
        - { name: web, port: 80 }` }
      ]
    },
    {
      heading: 'Splitting traffic',
      html: `
<p>Several targets with <code>weight</code> share the requests. That is the simplest form of a canary release (lesson 7.4), without any extra tool:</p>
<p>Rules can also look at headers, for example send everybody with <code>x-tester: yes</code> to the new version. And with <b>filters</b> they change paths, add headers or redirect.</p>
`,
      examples: [
        { caption: 'Ten percent try the new version', noRun: true, lang: 'yaml', code: `backendRefs:
  - { name: api-v1, port: 80, weight: 90 }
  - { name: api-v2, port: 80, weight: 10 }` }
      ]
    },
    {
      heading: 'Encryption at the gate',
      html: `
<p>A listener with <code>protocol: HTTPS</code> names a Secret with the certificate. <b>cert-manager</b> gets free certificates from Let's Encrypt and renews them in time, by itself. All services behind the gate benefit from it, without knowing anything about certificates.</p>
`,
      tip: '<code>kubectl describe httproute NAME</code> shows two conditions: <code>Accepted</code> (does the gate want this route?) and <code>ResolvedRefs</code> (does the target exist?). If something does not work, start there.'
    }
  ],
  exercises: [
    {
      id: 'gateway-api-1',
      title: 'Open the gate',
      instructions: `<p>The website <code>web</code> and the API <code>api</code> are running, but nobody gets in. The name <code>cafe.example</code> already points to the gate, as soon as one exists.</p>
<ol><li>In <code>gateway.yaml</code> the Gateway is finished. Add the HTTPRoute <code>cafe</code>: for <code>cafe.example</code>, <code>/api</code> goes to <code>api</code>, everything else to <code>web</code>.</li><li>The API knows only <code>/menu</code>, not <code>/api/menu</code>. Add a filter <code>URLRewrite</code> with <code>ReplacePrefixMatch: /</code> to the first rule.</li><li>Test: <code>curl http://cafe.example/</code> and <code>curl http://cafe.example/api/menu</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - name: http
      port: 80
      protocol: HTTP
`
    },
      open: ["gateway.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 })], settle: 15, dns: { 'cafe.example': 'gateway' }}; },
      goals: [
      { t: 'The website answers at the gate', f: function (w, h) { return (/Fresh coffee/.test(h.http('http://cafe.example/').body)); } },
      { t: 'The menu arrives under /api/menu', f: function (w, h) { return (/Flat white/.test(h.http('http://cafe.example/api/menu').body)); } },
      { t: 'You tried both', f: function (w, h) { return (h.ran(/curl .*cafe\.example\/api\/menu/) && h.ran(/curl .*cafe\.example\/?(\s|$)/)); } }
    ],
      hint: 'The filter: <code>filters: [{ type: URLRewrite, urlRewrite: { path: { type: ReplacePrefixMatch, replacePrefixMatch: / } } }]</code>, beside <code>matches</code>.',
      solution: { files: {
      'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - name: http
      port: 80
      protocol: HTTP
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: cafe
spec:
  parentRefs:
    - name: harbour
  hostnames: ["cafe.example"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      filters:
        - type: URLRewrite
          urlRewrite:
            path:
              type: ReplacePrefixMatch
              replacePrefixMatch: /
      backendRefs:
        - name: api
          port: 80
    - backendRefs:
        - name: web
          port: 80
`
    }, run: `kubectl apply -f gateway.yaml
sleep 8
kubectl get gateway,httproute
curl http://cafe.example/
curl http://cafe.example/api/menu` }
    }
  ],
  quiz: [
    { q: 'Who should be allowed to change what?', options: ['Everybody everything, that is simpler', 'The platform team the Gateway, each team its own HTTPRoutes', 'Each team its own Gateway', 'Only the cloud provider'], answer: 1, explain: 'That is why there are separate objects. A team can break only its own route.' },
    { q: 'Two rules fit: <code>/</code> and <code>/api</code>. Where does <code>/api/menu</code> go?', options: ['To the first one in the file', 'To the more precise one, <code>/api</code>', 'To both', 'Error 409'], answer: 1, explain: 'The order in the file does not matter.' },
    { q: 'Which part would you use to send 5 % of the guests to a new version?', options: ['<code>maxSurge</code>', 'A NodePort', '<code>weight</code> at the <code>backendRefs</code>', 'A second load balancer'], answer: 2, explain: '95 and 5. For automatic decisions there is Argo Rollouts (lesson 19.5).' }
  ],
  project:
  {
    id: 'gateway-api-p',
    title: 'Locks and two versions',
    instructions: `<p>The gate gets a lock, and the new API is tried by a few guests.</p>
<ol><li>Create a certificate for <code>cafe.example</code> with openssl, and from it the Secret <code>cafe-tls</code>: the commands are in <code>make-cert.sh</code>.</li><li>Extend <code>gateway.yaml</code> with a listener <code>https</code>, port 443, protocol HTTPS, certificate <code>cafe-tls</code>.</li><li>The route <code>cafe</code> splits: 90 to <code>api</code>, 10 to <code>api-next</code>.</li><li>Test with <code>curl -k https://cafe.example/version</code>, several times.</li></ol>`,
    kind: 'ops',
    files: {
    'make-cert.sh': `openssl req -x509 -newkey rsa:2048 -nodes -keyout tls.key -out tls.crt -days 90 -subj "/CN=cafe.example" -addext "subjectAltName=DNS:cafe.example"
kubectl create secret tls cafe-tls --cert=tls.crt --key=tls.key
`,
    'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - name: http
      port: 80
      protocol: HTTP
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: cafe
spec:
  parentRefs:
    - name: harbour
  hostnames: ["cafe.example"]
  rules:
    - backendRefs:
        - name: api
          port: 80
`
  },
    open: ["gateway.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.kapi('2.0.0', {}).replace(/"api"/g, '"api-next"'), 'gateway.yaml'], settle: 20, dns: { 'cafe.example': 'gateway' }}; },
    goals: [
    { t: 'The certificate is in the cluster', f: function (w, h) { return (h.obj('Secret', 'cafe-tls').type === 'kubernetes.io/tls'); } },
    { t: 'The gate speaks HTTPS with it', f: function (w, h) { return (h.obj('Gateway', 'harbour').spec.listeners.some(function (l) { return l.port === 443 && l.protocol === 'HTTPS' && l.tls.certificateRefs[0].name === 'cafe-tls'; }) && h.ran(/curl .*https:\/\/cafe\.example/)); } },
    { t: 'About one in ten gets the new version', f: function (w, h) { return ((function (B) { return B.length === 2 && B.some(function (b) { return b.name === 'api' && b.weight === 90; }) && B.some(function (b) { return b.name === 'api-next' && b.weight === 10; }); })(h.obj('HTTPRoute', 'cafe').spec.rules[0].backendRefs)); } }
  ],
    hint: '<code>tls: { mode: Terminate, certificateRefs: [{ name: cafe-tls }] }</code> belongs to the listener. <code>-k</code> tells curl to accept a certificate that you signed yourself.',
    solution: { files: {
    'gateway.yaml': `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: harbour
spec:
  gatewayClassName: harbour
  listeners:
    - name: http
      port: 80
      protocol: HTTP
    - name: https
      port: 443
      protocol: HTTPS
      tls:
        mode: Terminate
        certificateRefs:
          - name: cafe-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: cafe
spec:
  parentRefs:
    - name: harbour
  hostnames: ["cafe.example"]
  rules:
    - backendRefs:
        - name: api
          port: 80
          weight: 90
        - name: api-next
          port: 80
          weight: 10
`
  }, run: `bash make-cert.sh
kubectl apply -f gateway.yaml
sleep 5
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do curl -sk https://cafe.example/version; done
kubectl describe httproute cafe` }
  }
});
