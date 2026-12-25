window.LESSONS.push({
  id: 'automatic-canaries',
  title: 'Automatic canaries',
  summary: 'A new version gets a few guests first. The metrics decide whether it gets all of them, even while you sleep.',
  sections: [
    {
      heading: 'Why the normal rollout is not enough',
      html: `
<p>The rolling update of a Deployment asks only one question: "Does the readiness probe answer?" A version that shows wrong prices in every third request is happily rolled out to everybody.</p>
<p><b>Progressive delivery</b> asks more: a small part of the guests gets the new version. Then somebody looks at the <b>metrics</b>. Only if they are good does the share grow. You know the idea from lesson 7.4. Now a controller does it by itself.</p>
`
    },
    {
      heading: 'Argo Rollouts',
      html: `
<p>A <b>Rollout</b> is a Deployment with a better plan. You replace <code>kind</code>, and write down the steps:</p>
<p>Without a special network, the weight is achieved by the <b>number of pods</b>: one of five is 20 %. With a Gateway, it is exact, even with a few pods.</p>
`,
      examples: [
        { caption: 'First 20 %, then look, then 60 %, then all', noRun: true, lang: 'yaml', code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
spec:
  replicas: 5
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: {duration: 30s}
        - analysis:
            templates: [{templateName: few-errors}]
        - setWeight: 60
        - pause: {duration: 30s}
  # selector and template exactly as in a Deployment` }
      ]
    },
    {
      heading: 'The judge',
      html: `
<p>What "good" means stands in an <b>AnalysisTemplate</b>. It asks Prometheus (Chapter 22) several times and compares:</p>
<p>Three details that matter:</p>
<ol><li>Measure <b>only the new version</b>. Among 80 % good old requests, its errors would hardly be noticed.</li><li><code>or vector(0)</code>: no errors at all means an empty answer. Without this addition, the best version would fail.</li><li>It needs <b>enough guests</b>. With three requests per minute, a percentage says nothing.</li></ol>
`,
      examples: [
        { caption: 'At most 5 % errors, asked three times', noRun: true, lang: 'yaml', code: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: few-errors
spec:
  metrics:
    - name: error-rate
      interval: 10s
      count: 3
      failureLimit: 1                         # one bad answer is allowed
      successCondition: result[0] < 0.05
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{version="{{args.version}}",code=~"5.."}[1m]) or vector(0))
            /
            sum(rate(http_requests_total{version="{{args.version}}"}[1m]))` }
      ],
      tip: 'A canary is only as good as its question. "Few errors" does not notice that nobody can click on "Order" any more. Add one figure from the business: orders per minute.'
    }
  ],
  exercises: [
    {
      id: 'automatic-canaries-1',
      title: 'The bad version stops by itself',
      instructions: `<p>The API runs as a Rollout with version 1.5.0. The analysis <code>few-errors</code> has been prepared, but the steps do not use it yet.</p>
<ol><li>Complete <code>rollout.yaml</code>: after the first <code>pause</code>, there should be a step <code>analysis</code> with <code>few-errors</code> and the argument <code>version</code> with the value <code>1.6.0</code>. Change the image to <code>1.6.0</code> and apply it.</li><li>Watch: <code>kubectl argo rollouts get rollout api</code>. Version 1.6.0 makes errors in about one third of the requests. What happens?</li><li>Then version <code>2.0.0</code> (argument and image). It should reach all guests.</li></ol>
<p>\`\`\`</p>
<ul><li>analysis:</li></ul>
<p>    templates: [{templateName: few-errors}]     args: [{name: version, value: "1.6.0"}] \`\`\`</p>`,
      kind: 'ops',
      files: {
      'rollout.yaml': `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
spec:
  replicas: 5
  selector:
    matchLabels: {app: api}
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: {duration: 30s}
        - setWeight: 60
        - pause: {duration: 20s}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - {name: DATABASE_URL, value: "postgres://postgres:sesame@db/postgres"}
          readinessProbe:
            httpGet: {path: /readyz, port: 3000}
            periodSeconds: 2
`,
      'few-errors.yaml': `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: few-errors
spec:
  args:
    - name: version
  metrics:
    - name: error-rate
      interval: 10s
      count: 3
      failureLimit: 1
      successCondition: result[0] < 0.05
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{version="{{args.version}}",code=~"5.."}[1m]) or vector(0))
            /
            sum(rate(http_requests_total{version="{{args.version}}"}[1m]))
`,
      'service.yaml': `apiVersion: v1
kind: Service
metadata: {name: api}
spec:
  type: LoadBalancer
  selector: {app: api}
  ports:
    - {port: 80, targetPort: 3000}
`
    },
      open: ["rollout.yaml","few-errors.yaml"],
      boards: ["rollout","cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['rollouts'] }, manifests: [CAFE.db, 'service.yaml', 'few-errors.yaml', 'rollout.yaml'], settle: 40, ...CAFE.guests(60)}; },
      goals: [
      { t: 'The plan contains the judge', f: function (w, h) { return (h.obj('Rollout', 'api').spec.strategy.canary.steps.some(s => s.analysis)); } },
      { t: '1.6.0 was stopped by the metrics', f: function (w, h) { return ((h.obj('Rollout', 'api').status.log || []).some(l => /aborted: Metric/.test(l.s))); } },
      { t: '2.0.0 has reached all guests', f: function (w, h) { return (h.obj('Rollout', 'api').status.phase === 'Healthy' && h.obj('Rollout', 'api').spec.template.spec.containers[0].image.endsWith(':2.0.0') && w.k8s.all('Pod').filter(p => p.metadata.labels.app === 'api').every(p => p.spec.containers[0].image.endsWith(':2.0.0'))); } }
    ],
      solution: { run: `sed -i 's/        - setWeight: 60/        - analysis:\\n            templates: [{templateName: few-errors}]\\n            args: [{name: version, value: "1.6.0"}]\\n        - setWeight: 60/; s/api:1.5.0/api:1.6.0/' rollout.yaml
kubectl apply -f rollout.yaml
sleep 100
kubectl argo rollouts get rollout api
sed -i 's/1\\.6\\.0/2.0.0/' rollout.yaml
kubectl apply -f rollout.yaml
sleep 200
kubectl argo rollouts get rollout api` }
    }
  ],
  quiz: [
    { q: 'Why should the query ask only about the new version?', options: ['It is faster', 'Otherwise its errors disappear among the many good answers of the old one', 'Prometheus requires it', 'To save memory'], answer: 1, explain: 'With 20 % of the guests and 30 % errors, the total would show only 6 %.' },
    { q: 'A canary gets 5 % of four requests per minute. What do you think of the analysis?', options: ['Very reliable', 'Worthless, there are far too few requests', 'It only needs more replicas', 'It must run in Git'], answer: 1, explain: 'Either a larger share, a longer time, or artificial guests.' },
    { q: 'What does the normal rolling update of a Deployment check?', options: ['The error rate', 'The number of orders', 'Only whether the readiness probe answers', 'The memory'], answer: 2, explain: 'That is a good beginning, but it does not notice wrong content.' }
  ],
  project:
  {
    id: 'automatic-canaries-p',
    title: 'Blue and green, with a person in between',
    instructions: `<p>Not every change can be shared out in percent. For the redesign of the website, you want to see the new version <b>completely</b>, before a single guest gets it. The Rollout <code>web</code> should therefore use <code>blueGreen</code>:</p>
<ol><li>Write <code>web.yaml</code>: Rollout <code>web</code>, 2 copies, image <code>web:1.5.0</code>, strategy <code>blueGreen</code> with <code>activeService: web</code>, <code>previewService: web-preview</code> and <code>autoPromotionEnabled: false</code>. The two Services stand in <code>services.yaml</code>.</li><li>Apply it. Then change to <code>2.0.0</code>.</li><li>Look at the preview: <code>kubectl run look --rm -it --image=busybox:1.37 -- wget -qO- http://web-preview</code>. The guests still see the old one.</li><li>Release it: <code>kubectl argo rollouts promote web</code></li></ol>`,
    kind: 'ops',
    files: {
    'services.yaml': `apiVersion: v1
kind: Service
metadata: {name: web}
spec:
  selector: {app: web}
  ports:
    - {port: 80, targetPort: 8080}
---
apiVersion: v1
kind: Service
metadata: {name: web-preview}
spec:
  selector: {app: web}
  ports:
    - {port: 80, targetPort: 8080}
`,
    'web.yaml': `
`
  },
    open: ["web.yaml"],
    boards: ["rollout","cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['rollouts'] }, manifests: ['services.yaml'], settle: 5}; },
    goals: [
    { t: 'Blue and green, with a stop for a person', f: function (w, h) { return (h.obj('Rollout', 'web').spec.strategy.blueGreen.autoPromotionEnabled === false); } },
    { t: 'You looked at the preview', f: function (w, h) { return (w.log.some(l => /web-preview/.test(l.line) && /wget|curl/.test(l.line) && !l.code)); } },
    { t: '2.0.0 was released by hand', f: function (w, h) { return (h.ran(/rollouts promote web/) && h.obj('Rollout', 'web').status.phase === 'Healthy' && h.obj('Rollout', 'web').spec.template.spec.containers[0].image.endsWith(':2.0.0')); } }
  ],
    solution: { files: {
    'web.yaml': `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  strategy:
    blueGreen:
      activeService: web
      previewService: web-preview
      autoPromotionEnabled: false
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:1.5.0
`
  }, run: `kubectl apply -f web.yaml
sleep 15
sed -i 's/1\\.5\\.0/2.0.0/' web.yaml
kubectl apply -f web.yaml
sleep 20
kubectl argo rollouts get rollout web
kubectl run look --rm -it --image=busybox:1.37 -- wget -qO- http://web-preview
kubectl argo rollouts promote web
sleep 15
kubectl argo rollouts get rollout web` }
  }
});
