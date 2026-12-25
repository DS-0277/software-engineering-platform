window.LESSONS.push({
  id: 'network-policies',
  title: 'Network policies',
  summary: 'Without them, every pod may talk to every other. How to draw the walls without locking yourself out.',
  sections: [
    {
      heading: 'An open house',
      html: `
<p>By default, every pod can reach every other pod in the whole cluster. If somebody breaks into the website, the database stands open before them, and so does the payroll of the team next door.</p>
<p>A <b>NetworkPolicy</b> draws walls. It says for a group of pods who may come <b>in</b> (ingress) and where they may go <b>out</b> to (egress).</p>
`
    },
    {
      heading: 'Two rules that you must know',
      html: `
<ol><li><b>As long as no policy applies to a pod, everything is allowed.</b> As soon as one selects it, only what is explicitly allowed is allowed, for the direction named.</li><li><b>Policies only add up.</b> There is no "forbidden", and no order. If any one policy allows it, it is allowed.</li></ol>
<p>So you first select <b>all</b> pods and allow <b>nothing</b>. After that, you open the doors that are needed:</p>
`,
      examples: [
        { caption: 'First everything shut, then one door', noRun: true, lang: 'yaml', code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny }
spec:
  podSelector: {}                      # all pods of this namespace
  policyTypes: [Ingress, Egress]       # and no rule: nothing is allowed
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api-to-db }
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
      ports: [{ port: 5432 }]` }
      ]
    },
    {
      heading: 'The door everybody forgets',
      html: `
<p>If you also close the way <b>out</b>, pods can no longer ask the DNS server. Then nothing works, and the error message says "bad address", not "blocked". Every egress wall needs this door:</p>
`,
      examples: [
        { caption: 'DNS for everybody', noRun: true, lang: 'yaml', code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]` }
      ]
    },
    {
      heading: 'A dash makes the difference',
      html: `
<p>In <code>from</code>, one dash means <b>and</b>, two dashes mean <b>or</b>:</p>
`,
      examples: [
        { caption: 'Look very closely', noRun: true, lang: 'yaml', code: `from:
  - namespaceSelector: { matchLabels: { team: shop } }
    podSelector: { matchLabels: { app: api } }     # api pods IN the shop namespaces
---
from:
  - namespaceSelector: { matchLabels: { team: shop } }
  - podSelector: { matchLabels: { app: api } }     # everything from shop, OR api from here` }
      ],
      tip: 'Policies only work if the network plugin supports them. Test every wall once from the wrong side: if the call still gets through, it is only a drawing.'
    }
  ],
  exercises: [
    {
      id: 'network-policies-1',
      title: 'First everything shut',
      instructions: `<p>In the namespace <code>default</code> there are <code>web</code>, <code>api</code> and <code>db</code>. The website needs the API, the API needs the database, nobody needs anything else.</p>
<ol><li>Convince yourself that it is open: <code>kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432</code> gives an answer that is not a timeout.</li><li>In <code>walls.yaml</code> there is a <code>default-deny</code> for <b>incoming</b> connections. Add two policies: <code>web-to-api</code> (port 3000) and <code>api-to-db</code> (port 5432).</li><li>Apply it. The menu must still arrive at the website, but the website must no longer reach the database.</li></ol>`,
      kind: 'ops',
      files: {
      'walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: [Ingress]
`
    },
      open: ["walls.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 1 })], settle: 15}; },
      goals: [
      { t: 'Everything is shut by default', f: function (w, h) { return (h.obj('NetworkPolicy', 'default-deny').spec.policyTypes.indexOf('Ingress') >= 0 && !(h.obj('NetworkPolicy', 'default-deny').spec.ingress || []).length); } },
      { t: 'The website still gets the menu', f: function (w, h) { return (!!h.obj('NetworkPolicy', 'default-deny') && h.sh('kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu').out.indexOf('Flat white') > 0); } },
      { t: 'The website no longer reaches the database', f: function (w, h) { return (/timed out/.test(h.sh('kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432').out)); } }
    ],
      hint: 'The port in a policy is the port of the <b>pod</b> (3000), not that of the Service (80).',
      solution: { files: {
      'walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-db
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 5432
`
    }, run: `kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432
kubectl apply -f walls.yaml
sleep 2
kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu
kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432
kubectl get networkpolicy` }
    }
  ],
  quiz: [
    { q: 'There is no NetworkPolicy in a namespace. Who may talk to its pods?', options: ['Nobody', 'Only pods of the same namespace', 'Every pod in the whole cluster', 'Only the control plane'], answer: 2, explain: 'Open by default. That surprises many.' },
    { q: 'After an egress wall, the API reports "bad address \'db\'". What is missing?', options: ['The database', 'The permission to ask the DNS server on port 53', 'A new label', 'A LoadBalancer'], answer: 1, explain: 'Without DNS, no name works any more, so it does not even come to a connection.' },
    { q: 'One policy allows traffic from A, another one selects the same pods and allows only B. What applies?', options: ['Only the newer one', 'Only what both allow', 'A and B are both allowed', 'Nothing'], answer: 2, explain: 'Policies add up. There is no "forbidden".' }
  ],
  project:
  {
    id: 'network-policies-p',
    title: 'The complete wall',
    instructions: `<p>Now also the way out. In <code>walls.yaml</code>, close <b>both</b> directions for all pods, and open only:</p>
<ol><li>DNS for everybody (namespace <code>kube-system</code>, port 53, UDP)</li><li><code>web</code> may go out to <code>api</code> at 3000, and <code>api</code> accepts it</li><li><code>api</code> may go out to <code>db</code> at 5432, and <code>db</code> accepts it</li></ol>
<p>Proof: <code>web</code> gets the menu from <code>api</code>. <code>web</code> does not reach <code>db</code>. <code>db</code> reaches neither <code>web</code> nor the internet.</p>`,
    kind: 'ops',
    files: {
    'walls.yaml': `
`
  },
    open: ["walls.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 1 })], settle: 15}; },
    goals: [
    { t: 'All pods are shut in both directions by default', f: function (w, h) { return (w.k8s.all('NetworkPolicy').some(function (n) { return !Object.keys(n.spec.podSelector || {}).length && (n.spec.policyTypes || []).length === 2 && !(n.spec.ingress || []).length && !(n.spec.egress || []).length; })); } },
    { t: 'web gets the menu', f: function (w, h) { return (w.k8s.all('NetworkPolicy').length > 0 && h.sh('kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu').out.indexOf('Flat white') > 0); } },
    { t: 'web does not reach the database', f: function (w, h) { return (/timed out/.test(h.sh('kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432').out)); } },
    { t: 'The database does not reach the website, not even with DNS', f: function (w, h) { return (/timed out/.test(h.sh('kubectl exec deploy/db -- wget -T 3 -qO- http://web').out)); } }
  ],
    hint: 'Two policies for each connection: one egress policy for the sender, one ingress policy for the receiver. You may also put both directions of the API into one policy.',
    solution: { files: {
    'walls.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
      ports:
        - { port: 53, protocol: UDP }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: web }
spec:
  podSelector: { matchLabels: { app: web } }
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector: { matchLabels: { app: api } }
      ports:
        - { port: 3000 }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api }
spec:
  podSelector: { matchLabels: { app: api } }
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: web } }
      ports:
        - { port: 3000 }
  egress:
    - to:
        - podSelector: { matchLabels: { app: db } }
      ports:
        - { port: 5432 }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: db }
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
      ports:
        - { port: 5432 }
`
  }, run: `kubectl apply -f walls.yaml
sleep 2
kubectl exec deploy/web -- wget -T 3 -qO- http://api/menu
kubectl exec deploy/web -- wget -T 3 -qO- http://db:5432
kubectl exec deploy/db -- wget -T 3 -qO- http://web` }
  }
});
