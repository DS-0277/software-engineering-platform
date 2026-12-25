window.LESSONS.push({
  id: 'k8s-services',
  title: 'Services',
  summary: 'One fixed address in front of changing pods, and four kinds of it.',
  sections: [
    {
      heading: 'One desk, many workers',
      html: `
<p>Pods come and go. A <b>Service</b> is the desk in front of them: it has a name and an address that stay. Whoever asks there is passed on to one of the pods that are ready at the moment.</p>
<p>Kubernetes keeps a list of the matching, <b>ready</b> pods, in objects called <b>EndpointSlices</b>. <code>kubectl get endpointslices</code> shows it. An empty list is the most frequent reason why a Service does not work.</p>
`,
      examples: [
        { caption: 'A Service finds its pods by labels', noRun: true, lang: 'yaml', code: `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api            # all pods with this label...
  ports:
    - port: 80          # ...are reached at port 80 of the Service
      targetPort: 3000  # and there, at port 3000 of the pod` }
      ]
    },
    {
      heading: 'There is no program behind it',
      html: `
<p>A Service is not a server that everything passes through. The address exists on no network card at all. On each node, kube-proxy (or the network plugin) writes rules into the kernel: "whoever wants to go to 10.96.70.40:80 is sent to one of these three pods". Therefore a Service is fast and cannot crash, and <code>ping</code> often gets no answer.</p>
`
    },
    {
      heading: 'Four kinds',
      html: `
<div class="tbl"><table><tr><th>Type</th><th>Reachable from</th><th>For</th></tr><tr><td><b>ClusterIP</b> (default)</td><td>Inside the cluster</td><td>Everything internal</td></tr><tr><td><b>NodePort</b></td><td>Every node, at a port from 30000 to 32767</td><td>Tests, or a load balancer of your own in front of it</td></tr><tr><td><b>LoadBalancer</b></td><td>The internet, with an address of its own from the cloud</td><td>A door to the outside</td></tr><tr><td><b>Headless</b> (<code>clusterIP: None</code>)</td><td>Inside, by name, directly to the pods</td><td>Databases (lesson 12.5)</td></tr></table></div>
<p>Each <code>LoadBalancer</code> creates a real load balancer that costs money, often about 15 to 20 euros a month. With twenty websites, you do not want twenty of them. The Gateway in lesson 13.4 solves that.</p>
`,
      tip: 'If a pod should stay with the same guest, there is <code>sessionAffinity: ClientIP</code>. It is better if the program does not need that and keeps sessions in a shared store.'
    }
  ],
  exercises: [
    {
      id: 'k8s-services-1',
      title: 'The empty list',
      instructions: `<p>The Service <code>api</code> exists, the pods are running, and still nobody gets an answer.</p>
<ol><li>Ask from inside: <code>kubectl exec visitor -- wget -T 3 -qO- http://api/menu</code>.</li><li>Look at the list: <code>kubectl get endpointslices</code> and <code>kubectl describe service api</code>.</li><li>Compare the selector with the labels: <code>kubectl get pods --show-labels</code>. Repair <code>service.yaml</code> and apply it.</li></ol>`,
      kind: 'ops',
      files: {
      'service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: API
  ports:
    - port: 80
      targetPort: 3000
`
    },
      open: ["service.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), 'service.yaml', '{"apiVersion":"v1","kind":"Pod","metadata":{"name":"visitor"},"spec":{"containers":[{"name":"box","image":"busybox:1.37","command":["sleep","infinity"]}]}}'], settle: 20}; },
      goals: [
      { t: 'You looked at the list of endpoints', f: function (w, h) { return (h.ran(/get (endpointslices?|endpoints|ep)|describe (svc|service)/)); } },
      { t: 'The Service finds both pods', f: function (w, h) { return (h.obj('Service', 'api').spec.selector.app === 'api' && h.sh('kubectl describe svc api').out.split(':3000').length === 3); } },
      { t: 'The menu arrives', f: function (w, h) { return (h.saw(/Cinnamon bun/) && h.obj('Service', 'api').spec.selector.app === 'api'); } }
    ],
      solution: { run: `kubectl exec visitor -- wget -T 3 -qO- http://api/menu
kubectl get endpointslices
kubectl get pods --show-labels
sed -i 's/app: API/app: api/' service.yaml
kubectl apply -f service.yaml
sleep 3
kubectl describe service api
kubectl exec visitor -- wget -T 3 -qO- http://api/menu` }
    }
  ],
  quiz: [
    { q: 'How does a Service know which pods belong to it?', options: ['By their names', 'By their labels, and only those that are ready', 'By their IP addresses in the manifest', 'By the image'], answer: 1, explain: 'That is why a wrong label or a failing readiness probe leads to an empty list.' },
    { q: '<code>port: 80, targetPort: 3000</code>. On which port does the program in the pod listen?', options: ['80', '3000', 'Both', '30080'], answer: 1, explain: '<code>port</code> is the port of the Service, <code>targetPort</code> that of the pod.' },
    { q: 'Twenty websites, each with its own Service of the type LoadBalancer. What bothers you about that?', options: ['It is forbidden', 'They get the same address', 'Twenty real load balancers have to be paid for, and certificates looked after in twenty places', 'Pods can no longer be scaled'], answer: 2, explain: 'One entrance with rules for many websites is better: a Gateway.' }
  ],
  project:
  {
    id: 'k8s-services-p',
    title: 'Three doors',
    instructions: `<p>The café needs three Services. Write them into <code>services.yaml</code>:</p>
<ol><li><code>web</code>: from the outside, type <code>LoadBalancer</code>, port 80, to port 8080 of the pods <code>app: web</code>.</li><li><code>api</code>: only inside, port 80, to port 3000 of the pods <code>app: api</code>.</li><li><code>db</code>: headless, port 5432, for the pods <code>app: db</code>.</li></ol>
<p>Then ask from outside for the website (the address is in <code>kubectl get svc</code>), and from inside for the menu.</p>`,
    kind: 'ops',
    files: {
    'services.yaml': `
`
  },
    open: ["services.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 2 }), CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2 })], settle: 15}; },
    run: `kubectl delete svc web api db`,
    goals: [
    { t: 'web can be reached from the outside', f: function (w, h) { return (h.obj('Service', 'web').spec.type === 'LoadBalancer' && h.saw(/Fresh coffee by the water/)); } },
    { t: 'api is only inside, and leads to port 3000', f: function (w, h) { return ((h.obj('Service', 'api').spec.type || 'ClusterIP') === 'ClusterIP' && String(h.obj('Service', 'api').spec.ports[0].targetPort) === '3000'); } },
    { t: 'db is headless', f: function (w, h) { return (h.obj('Service', 'db').spec.clusterIP === 'None'); } },
    { t: 'The menu arrives inside, with the database', f: function (w, h) { return (h.ran(/kubectl (exec|run)/) && h.saw(/Cinnamon bun/)); } }
  ],
    hint: 'The LoadBalancer needs a few seconds until it shows an address. For the menu: <code>kubectl exec deploy/web -- wget -qO- http://api/menu</code>.',
    solution: { files: {
    'services.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
    - port: 5432
`
  }, run: `kubectl apply -f services.yaml
sleep 10
kubectl get svc
curl http://$(kubectl get svc web -o jsonpath='{.status.loadBalancer.ingress[0].ip}')/
kubectl exec deploy/web -- wget -qO- http://api/menu` }
  }
});
