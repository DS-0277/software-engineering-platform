window.LESSONS.push({
  id: 'ingress-migration',
  title: 'Ingress, and moving off ingress-nginx',
  summary: 'How to read the old rules, what the retirement means, and a move without a break.',
  sections: [
    {
      heading: 'The older brother',
      html: `
<p>Before the Gateway API there was <b>Ingress</b>, and you will meet it in most clusters for years to come. It can do two things: choose by name and by path.</p>
<p>Everything beyond that was solved with <b>annotations</b>: notes that only one particular program understands. That is why a change of the program was always a lot of work.</p>
`,
      examples: [
        { caption: 'An Ingress', noRun: true, lang: 'yaml', code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cafe
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /$2      # only ingress-nginx understands this
spec:
  ingressClassName: nginx
  tls:
    - { hosts: [cafe.example], secretName: cafe-tls }
  rules:
    - host: cafe.example
      http:
        paths:
          - path: /api(/|$)(.*)
            pathType: ImplementationSpecific
            backend: { service: { name: api, port: { number: 80 } } }` }
      ]
    },
    {
      heading: 'The end of ingress-nginx',
      html: `
<p><b>ingress-nginx</b>, the most widely used program for it, was retired in <b>March 2026</b>. There are no more repairs, not even for security holes. It stood directly at the internet, so running it any longer is a real risk.</p>
<p>Do not confuse two things: the Ingress <b>API</b> stays, it is simply not developed any further. Only this one <b>program</b> has ended. There are other programs that understand Ingress, for example Traefik, HAProxy, or the NGINX Ingress Controller made by the company F5.</p>
`
    },
    {
      heading: 'Which way?',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>Effort</th><th>Good when</th></tr><tr><td><b>Gateway API</b></td><td>Rules are translated</td><td>You want to stay for the coming years. The recommended way</td></tr><tr><td><b>Another Ingress program</b></td><td>Annotations are replaced</td><td>You have to get away quickly, and have hundreds of simple rules</td></tr></table></div>
`
    },
    {
      heading: 'Moving without a break',
      html: `
<ol><li><b>Take stock.</b> <code>kubectl get ingress -A</code>, and list all annotations in use.</li><li><b>Translate.</b> The tool <code>ingress2gateway</code> writes a first draft. Read it, it does not know everything.</li><li><b>Run both side by side.</b> The Gateway gets its own address. Nobody uses it yet.</li><li><b>Test by hand,</b> with the right name but at the new address: <code>curl --resolve cafe.example:80:NEW-ADDRESS http://cafe.example/</code>.</li><li><b>Change the DNS,</b> with a short TTL set the day before (lesson 4.2).</li><li><b>Watch,</b> and only after a few days remove the old one.</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'ingress-migration-1',
      title: 'The move',
      instructions: `<p>The café still uses ingress-nginx. <code>ingress.yaml</code> is live at <code>203.0.113.10</code>.</p>
<ol><li>Look at the old rules: <code>kubectl get ingress</code> and <code>ingress.yaml</code>.</li><li>Write <code>gateway.yaml</code> with a Gateway <code>harbour</code> (class <code>harbour</code>, port 80) and an HTTPRoute <code>cafe</code> that does exactly the same: <code>/api/…</code> goes to <code>api</code> without the <code>/api</code>, everything else to <code>web</code>.</li><li>Apply it. The old one stays! Find the new address with <code>kubectl get gateway</code>.</li><li>Test the new one by hand with <code>curl --resolve cafe.example:80:ADDRESS http://cafe.example/api/menu</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'ingress.yaml': `apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: nginx
spec:
  controller: k8s.io/ingress-nginx
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cafe
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /$2
spec:
  ingressClassName: nginx
  rules:
    - host: cafe.example
      http:
        paths:
          - path: /api(/|$)(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: api
                port:
                  number: 80
          - path: /()(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: web
                port:
                  number: 80
`,
      'gateway.yaml': `
`
    },
      open: ["ingress.yaml","gateway.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 }), 'ingress.yaml'], settle: 20, dns: { 'cafe.example': '203.0.113.10' }}; },
      goals: [
      { t: 'The new gate delivers the menu', f: function (w, h) { return (/Flat white/.test(h.http('http://' + h.obj('Gateway', 'harbour').status.ip + '/api/menu', { host: 'cafe.example' }).body)); } },
      { t: 'The new gate delivers the website', f: function (w, h) { return (/Fresh coffee/.test(h.http('http://' + h.obj('Gateway', 'harbour').status.ip + '/', { host: 'cafe.example' }).body)); } },
      { t: 'You tested it with --resolve before anybody uses it', f: function (w, h) { return (h.ran(/curl .*--resolve cafe\.example:80:/)); } },
      { t: 'The old way is still open', f: function (w, h) { return (!!h.obj('Gateway', 'harbour') && !!h.obj('Ingress', 'cafe') && /Flat white/.test(h.http('http://cafe.example/api/menu').body)); } }
    ],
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
    }, run: `kubectl get ingress
kubectl apply -f gateway.yaml
sleep 8
kubectl get gateway,httproute
curl --resolve cafe.example:80:$(kubectl get gateway harbour -o jsonpath='{.status.addresses[0].value}') http://cafe.example/api/menu
curl --resolve cafe.example:80:$(kubectl get gateway harbour -o jsonpath='{.status.addresses[0].value}') http://cafe.example/` }
    }
  ],
  quiz: [
    { q: 'What exactly ended in March 2026?', options: ['The Ingress API', 'The program ingress-nginx, including its security updates', 'The nginx web server', 'Kubernetes Services'], answer: 1, explain: 'The API stays. The web server nginx and F5\'s own controller also live on.' },
    { q: 'Why were annotations a problem?', options: ['They are too long', 'They are understood by only one program, so rules could not simply be moved', 'They slow the cluster down', 'They are visible to everybody'], answer: 1, explain: 'In the Gateway API, most of it has become a proper, checked field.' },
    { q: 'In which order do you move?', options: ['Delete the old one, build the new one, change the DNS', 'Build the new one beside it, test it with <code>--resolve</code>, change the DNS, delete the old one later', 'Change the DNS, then build the new one', 'Everything on Friday evening'], answer: 1, explain: 'At any time you can go back by changing the DNS.' }
  ],
  project:
  {
    id: 'ingress-migration-p',
    title: 'A plan for forty rules',
    instructions: `<p>Your company has 40 Ingress objects from 9 teams, all on ingress-nginx, in three clusters. Write the plan for the move.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Taking stock: what do you need to know before you start?', placeholder: 'Which command, which list', rows: 4 }, { label: 'Order: which cluster and which rules first? |', placeholder: '', rows: 4 }, { label: 'How do you notice that something is missing, and how do you go back? |', placeholder: '', rows: 4 }, { label: 'How do you bring nine teams with you? |', placeholder: '', rows: 4 }],
    checklist: ['A test environment comes before production', 'For every step there is a way back', 'There is a date when the old program is removed', 'Rare annotations are looked for before the move, not after it'],
    model: `<p><b>Taking stock:</b> <code>kubectl get ingress -A -o yaml</code> in all clusters, and from it a table: name, team, annotations. We count how often each annotation appears. Four of them make up 90 %. Two rare ones (<code>configuration-snippet</code>, <code>auth-url</code>) are examined one by one.</p>
<p><b>Order:</b> the test cluster first. In production, start with internal tools, then two small public services, then the rest in groups of ten. The checkout of the shop comes last.</p>
<p><b>Notice and go back:</b> both entrances run side by side. A script sends the same 200 requests to both and compares status and body. After changing the DNS, we watch the error rate for one hour. To go back, we change the DNS again, the TTL is 60 seconds.</p>
<p><b>The teams:</b> the platform team provides the Gateway and a translated draft for every team as a pull request. Each team checks and merges its own. One hour of questions per week, a table that shows who is done.</p>
<p><b>End:</b> eight weeks after the start, the old program is removed. Until then, a firewall in front of it filters known attacks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
