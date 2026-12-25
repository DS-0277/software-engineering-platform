window.LESSONS.push({
  id: 'k8s-troubleshooting',
  title: 'A method for troubleshooting',
  summary: 'From the outside to the inside, always in the same order. Then you do not need luck.',
  sections: [
    {
      heading: 'Do not guess, narrow down',
      html: `
<p>Under pressure, everybody starts to try things: restart, delete, change something. Sometimes that helps. But then you do not know what it was, and it comes back.</p>
<p>Better: always walk the <b>same way</b>, and at every station ask one question that can be answered with yes or no. After each answer, half of the possible causes are gone.</p>
`
    },
    {
      heading: 'The five tools',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Command</th></tr><tr><td>What is there, and in what state?</td><td><code>kubectl get pods -o wide</code></td></tr><tr><td>What did the cluster do with it?</td><td><code>kubectl describe pod X</code>, the events at the end</td></tr><tr><td>What does the program say?</td><td><code>kubectl logs X</code>, after a crash with <code>--previous</code></td></tr><tr><td>What happened lately, everywhere?</td><td><code>kubectl get events -A --sort-by=.lastTimestamp</code></td></tr><tr><td>What does it look like from inside?</td><td><code>kubectl exec</code> or <code>kubectl debug</code></td></tr></table></div>
<p>And always the question that solves half of all cases: <b>What was changed last?</b> <code>kubectl rollout history</code> and the Git log know.</p>
`
    },
    {
      heading: 'A look inside, even without a shell',
      html: `
<p>Good images often contain no shell and no tools (lesson 9.3). <code>kubectl exec</code> then has nothing to run. For this there are <b>ephemeral containers</b>: <code>kubectl debug</code> puts a second container with tools <b>into the running pod</b>. It shares the network with the first one:</p>
<p>With <code>kubectl debug node/raft-1 -it --image=busybox:1.37</code>, you get a pod on a node, with its disk under <code>/host</code>.</p>
`,
      examples: [
        { caption: 'A tool box beside the program', noRun: true, lang: 'bash', code: `kubectl debug -it web-x2k8p --image=busybox:1.37 --target=web -- sh
# inside: localhost is the network of the pod
wget -qO- localhost:8080/healthz` }
      ],
      tip: 'First <b>write down</b> what you see, then change <b>one</b> thing, then look again. Whoever changes three things at the same time learns nothing.'
    }
  ],
  exercises: [
    {
      id: 'k8s-troubleshooting-1',
      title: 'The website cannot find the API',
      instructions: `<p>"All pods are green, but no orders are coming in." Walk the way from the outside to the inside:</p>
<ol><li><code>kubectl get pods,services,endpointslices</code>: Who is ready? What stands behind the service <code>api</code>?</li><li>Look from inside the website pod: <code>kubectl debug deploy/web --image=busybox:1.37 -- wget -qO- http://api/healthz</code>. What is the error message: name unknown, refused, or no answer?</li><li>"Refused" means: somebody is there, but nobody is listening on this <b>port</b>. Compare the port of the service with that of the container.</li><li>Repair the service in <code>api-service.yaml</code> and look again.</li></ol>`,
      kind: 'ops',
      files: {
      'api-service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 8080
`
    },
      open: ["api-service.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { svc: false, port: 3000, replicas: 2, env: { DATABASE_URL: CAFE.dbUrl } }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 }), 'api-service.yaml'], settle: 30}; },
      goals: [
      { t: 'You looked from the inside', f: function (w, h) { return (w.log.some(l => /kubectl debug/.test(l.line) && /refused/i.test(l.out))); } },
      { t: 'The service points to the right port', f: function (w, h) { return (h.obj('Service', 'api').spec.ports[0].targetPort === 3000); } },
      { t: 'The website reaches the API', f: function (w, h) { return (w.log.some(l => /kubectl (debug|exec)/.test(l.line) && !l.code && /ok/i.test(l.out))); } }
    ],
      solution: { run: `kubectl get pods,services,endpointslices
kubectl debug deploy/web --image=busybox:1.37 -- wget -qO- http://api/healthz
sed -i 's/targetPort: 8080/targetPort: 3000/' api-service.yaml
kubectl apply -f api-service.yaml
sleep 5
kubectl debug deploy/web --image=busybox:1.37 -- wget -qO- http://api/healthz` }
    }
  ],
  quiz: [
    { q: 'A pod has crashed and was restarted. Where do you see why?', options: ['<code>kubectl logs X</code>', '<code>kubectl logs X --previous</code>', '<code>kubectl get svc</code>', '<code>kubectl top pod X</code>'], answer: 1, explain: 'Without <code>--previous</code> you see the log of the new, still healthy container.' },
    { q: '<code>wget http://api/</code> in a pod says "Connection refused". What can you rule out?', options: ['A wrong port', 'A program that has not started', 'A DNS problem', 'A program that listens only on localhost'], answer: 2, explain: 'The name was found, and somebody answered: there is nobody on this port.' },
    { q: 'A pod uses an image without a shell. How do you look inside?', options: ['Not at all', 'Build a new image with a shell', '<code>kubectl debug</code> with a tool image, <code>--target</code> the container', 'Restart the node'], answer: 2, explain: 'The ephemeral container disappears with the pod, and the image stays lean.' }
  ],
  project:
  {
    id: 'k8s-troubleshooting-p',
    title: 'Green, and still broken',
    instructions: `<p>"The website shows an empty menu since this morning." All pods are Running. This time, there are <b>two</b> causes, one behind the other. Use the method, and write the two causes into <code>causes.txt</code>, one line each, with the word <b>DNS</b>, <b>selector</b>, <b>port</b>, <b>policy</b> or <b>password</b> in it.</p>
<p>The way: guest, <code>web</code>, service <code>api</code>, pods <code>api</code>, service <code>db</code>, pod <code>db</code>.</p>`,
    kind: 'ops',
    files: {
    'causes.txt': `
`
  },
    open: ["causes.txt"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.k('db', 'postgres:18', { port: 5432, env: { POSTGRES_PASSWORD: 'sesame' } }), CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { svc: false, port: 3000, replicas: 2, env: { DATABASE_URL: 'postgres://postgres:sesame@db/postgres' }, box: { readinessProbe: { httpGet: { path: '/healthz', port: 3000 } } } }), { apiVersion: 'v1', kind: 'Service', metadata: { name: 'api' }, spec: { selector: { app: 'api', tier: 'backend' }, ports: [{ port: 80, targetPort: 3000 }] } }, CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 }), { apiVersion: 'networking.k8s.io/v1', kind: 'NetworkPolicy', metadata: { name: 'db-guard' }, spec: { podSelector: { matchLabels: { app: 'db' } }, policyTypes: ['Ingress'], ingress: [{ from: [{ podSelector: { matchLabels: { app: 'backend' } } }], ports: [{ port: 5432 }] }] } }], settle: 40}; },
    goals: [
    { t: 'The service finds its pods', f: function (w, h) { return (w.k8s.all('EndpointSlice').length >= 0 && h.pods('api').every(p => OPS.matches({ matchLabels: h.obj('Service', 'api').spec.selector }, p.metadata.labels))); } },
    { t: 'The API may talk to the database', f: function (w, h) { return (w.k8s.mayTalk(h.pods('api')[0], h.pods('db')[0], 5432)); } },
    { t: 'Others still may not', f: function (w, h) { return (w.k8s.mayTalk(h.pods('api')[0], h.pods('db')[0], 5432) && !w.k8s.mayTalk(h.pods('web')[0], h.pods('db')[0], 5432)); } },
    { t: 'Both causes are written down', f: function (w, h) { return (/selector/i.test(h.file('causes.txt')) && /policy/i.test(h.file('causes.txt'))); } }
  ],
    hint: '<code>kubectl get endpointslices</code> shows an empty line. After that, <code>kubectl exec deploy/api -- wget -qO- localhost:3000/readyz</code>, and <code>kubectl get netpol db-guard -o yaml</code>.',
    solution: { run: `kubectl get pods,services,endpointslices
kubectl get service api -o yaml
kubectl patch service api --type=json -p '[{"op":"remove","path":"/spec/selector/tier"}]'
kubectl get netpol db-guard -o yaml
kubectl patch netpol db-guard --type=merge -p '{"spec":{"ingress":[{"from":[{"podSelector":{"matchLabels":{"app":"api"}}}],"ports":[{"port":5432}]}]}}'
printf 'The selector of the service api asked for tier=backend, which no pod has.\\nThe network policy db-guard let in app=backend instead of app=api.\\n' > causes.txt` }
  }
});
