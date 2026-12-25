window.LESSONS.push({
  id: 'k8s-dns',
  title: 'DNS inside the cluster',
  summary: 'Short names, long names, and why the same name leads to different places.',
  sections: [
    {
      heading: 'Every Service has a name',
      html: `
<p>A small DNS server, <b>CoreDNS</b>, runs in the cluster. It knows every Service under a full name:</p>
<p>You rarely write it out. Every pod has a list of endings to be tried, in <code>/etc/resolv.conf</code>:</p>
<p>So:</p>
<ul><li><b><code>api</code></b> means the Service <code>api</code> in <b>my own</b> namespace</li><li><b><code>api.cafe</code></b> means the Service <code>api</code> in the namespace <code>cafe</code>, from anywhere</li><li><b><code>db-0.db</code></b> means the pod <code>db-0</code> of the headless Service <code>db</code> (lesson 12.5)</li></ul>
`,
      examples: [
        { caption: 'Name, namespace, "svc", the name of the cluster', noRun: true, lang: 'text', code: `api.cafe.svc.cluster.local` },
        { caption: 'A pod in the namespace cafe', noRun: true, lang: 'text', code: `search cafe.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.96.0.10
options ndots:5` }
      ]
    },
    {
      heading: 'The same name in every environment',
      html: `
<p>This is a great advantage: the program always asks for <code>http://api</code>. In the namespace <code>staging</code> it reaches the API of staging, in <code>production</code> that of production. The setting stays the same everywhere.</p>
<p>It is also a trap: whoever forgets the namespace and asks from the wrong place gets "bad address", or worse, a correct answer from the wrong environment.</p>
`
    },
    {
      heading: 'What ndots:5 costs',
      html: `
<p>If a name has fewer than five dots, the endings are tried <b>first</b>. A question for <code>payments.example.com</code> becomes four questions: three with endings that fail, then the right one. Programs that ask a lot outside notice that. A dot at the end helps, <code>payments.example.com.</code>, because then the name counts as complete.</p>
`
    },
    {
      heading: 'Names for things outside',
      html: `
<p>A Service of the type <b>ExternalName</b> is an alias: <code>db</code> in the cluster leads to <code>db.provider.example</code> outside. The program does not notice when the database moves out.</p>
`,
      tip: 'When nothing at all can be found, test the DNS server itself: <code>kubectl get pods -n kube-system -l k8s-app=kube-dns</code>, and then <code>nslookup kubernetes.default</code> from a pod.'
    }
  ],
  exercises: [
    {
      id: 'k8s-dns-1',
      title: 'Three names, three places',
      instructions: `<p>There are two environments, <code>production</code> and <code>staging</code>, each with an API. A pod <code>visitor</code> is in <code>default</code>.</p>
<ol><li>Ask from <code>visitor</code> for <code>http://api/version</code>. That does not work, and you now know why.</li><li>Ask for the API of both environments, and write the versions into <code>answers.txt</code>.</li><li>Start a pod <code>tester</code> in <code>staging</code>: <code>kubectl run tester -n staging --image=busybox:1.37 -- sleep infinity</code>. From there, ask with the short name.</li></ol>`,
      kind: 'ops',
      files: {
      'answers.txt': `production: 
staging: 
`
    },
      open: ["answers.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['production', 'staging'] }, manifests: [CAFE.kapi('1.5.0', { ns: 'production' }), CAFE.kapi('2.0.0', { ns: 'staging' }), '{"apiVersion":"v1","kind":"Pod","metadata":{"name":"visitor"},"spec":{"containers":[{"name":"box","image":"busybox:1.37","command":["sleep","infinity"]}]}}'], settle: 15}; },
      goals: [
      { t: 'The short name failed in the wrong namespace', f: function (w, h) { return (h.saw(/bad address/)); } },
      { t: 'Both versions are right', f: function (w, h) { return (/production: *1\.5\.0/.test(h.file('answers.txt')) && /staging: *2\.0\.0/.test(h.file('answers.txt'))); } },
      { t: 'From staging, the short name was enough', f: function (w, h) { return (h.ran(/exec .*-n staging .*http:\/\/api\/|exec .*tester .*http:\/\/api\//)); } }
    ],
      hint: '<code>kubectl exec visitor -- wget -qO- http://api.production/version</code>.',
      solution: { files: {
      'answers.txt': `production: 1.5.0
staging: 2.0.0
`
    }, run: `kubectl exec visitor -- wget -qO- http://api/version
kubectl exec visitor -- cat /etc/resolv.conf
kubectl exec visitor -- wget -qO- http://api.production/version
kubectl exec visitor -- wget -qO- http://api.staging/version
kubectl run tester -n staging --image=busybox:1.37 -- sleep infinity
sleep 5
kubectl exec -n staging tester -- wget -qO- http://api/version` }
    }
  ],
  quiz: [
    { q: 'A pod in the namespace <code>shop</code> asks for <code>http://api</code>. What does it reach?', options: ['Every API in the cluster, in turn', 'The Service <code>api</code> in the namespace <code>shop</code>', 'The Service <code>api</code> in <code>default</code>', 'The internet'], answer: 1, explain: 'The first ending tried is that of its own namespace.' },
    { q: 'What does the name <code>db.data</code> mean?', options: ['The file <code>data</code> of the database', 'A pod called <code>data</code>', 'The Service <code>db</code> in the namespace <code>data</code>', 'A website'], answer: 2, explain: 'Name first, then namespace.' },
    { q: 'What is a Service of the type ExternalName good for?', options: ['It makes a pod public', 'It gives something outside the cluster a name inside', 'It renames a pod', 'It replaces the DNS server'], answer: 1, explain: 'If the outside changes, you change one line, and no program.' }
  ],
  project:
  {
    id: 'k8s-dns-p',
    title: 'The database moves out',
    instructions: `<p>The café's database moves from the cluster to a managed service, <code>db.provider.example</code>. The API must not be changed at all, its <code>DATABASE_URL</code> still says <code>db</code>.</p>
<ol><li>Delete the Deployment <code>db</code> and the old Service <code>db</code>.</li><li>Write <code>db.yaml</code>: a Service <code>db</code> of the type <code>ExternalName</code> with <code>externalName: db.provider.example</code>.</li><li>The API must show the menu again: <code>kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'db.yaml': `
`
  },
    open: ["db.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 })], settle: 15}; },
    goals: [
    { t: 'The old database is gone', f: function (w, h) { return (!h.obj('Deployment', 'db') && h.obj('Service', 'db').spec.type === 'ExternalName'); } },
    { t: 'The name db leads outside', f: function (w, h) { return (h.obj('Service', 'db').spec.externalName === 'db.provider.example'); } },
    { t: 'The API shows the menu, without having been changed', f: function (w, h) { return (!h.obj('Deployment', 'db') && h.sh('kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu').out.indexOf('Flat white') > 0 && h.obj('Deployment', 'api').metadata.generation !== 99); } }
  ],
    solution: { files: {
    'db.yaml': `apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  type: ExternalName
  externalName: db.provider.example
`
  }, run: `kubectl delete deployment db
kubectl delete service db
kubectl apply -f db.yaml
kubectl exec deploy/api -- nslookup db
kubectl exec deploy/api -- wget -qO- http://localhost:3000/menu` }
  }
});
