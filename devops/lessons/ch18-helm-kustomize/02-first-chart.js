window.LESSONS.push({
  id: 'first-chart',
  title: 'Your first chart',
  summary: 'Four files, a few gaps, and a history that you can turn back.',
  sections: [
    {
      heading: 'What is in a chart?',
      html: `
<p>The gaps are written in double curly brackets. Helm fills them in <b>before</b> anything goes to the cluster:</p>
<div class="tbl"><table><tr><th>In the gap</th><th>Where it comes from</th></tr><tr><td><code>.Values.x</code></td><td><code>values.yaml</code>, overwritten by <code>-f file</code> and <code>--set x=…</code></td></tr><tr><td><code>.Release.Name</code>, <code>.Release.Namespace</code></td><td>The name you give at the installation</td></tr><tr><td><code>.Chart.Name</code>, <code>.Chart.AppVersion</code></td><td><code>Chart.yaml</code></td></tr></table></div>
`,
      examples: [
        { caption: 'The folder of a chart', noRun: true, lang: 'text', code: `cafe/
  Chart.yaml            name, version of the chart, version of the program
  values.yaml           the default values
  templates/            the manifests, with gaps
    deployment.yaml
    service.yaml
    _helpers.tpl        pieces of text used several times
    NOTES.txt           is shown after installing` },
        { caption: 'templates/deployment.yaml, a part of it', noRun: true, lang: 'yaml', code: `spec:
  replicas: {{ .Values.replicas }}
  template:
    spec:
      containers:
        - name: web
          image: "ghcr.io/harbour/web:{{ .Values.tag | default .Chart.AppVersion }}"` }
      ]
    },
    {
      heading: 'Releases',
      html: `
<p>An installed chart is called a <b>release</b>. Every change gets a number, and Helm remembers all of them in the cluster (as Secrets). That is why you can go back:</p>
<p>In pipelines one writes <code>helm upgrade --install</code>: install if it is not there yet, otherwise change it. With <code>--wait</code>, Helm waits until everything is ready, and with <code>--rollback-on-failure</code> it goes back by itself when that does not happen.</p>
`,
      examples: [
        { caption: 'The life of a release', noRun: true, lang: 'bash', code: `helm install cafe ./cafe -n prod              # number 1
helm upgrade cafe ./cafe --set replicas=4     # number 2
helm history cafe
helm rollback cafe 1                          # number 3, with the content of 1
helm uninstall cafe` }
      ],
      tip: 'Always look first at what comes out: <code>helm template .</code> shows the finished manifests, <code>helm lint .</code> looks for mistakes, <code>--dry-run=server</code> also asks the cluster.'
    }
  ],
  exercises: [
    {
      id: 'first-chart-1',
      title: 'Install, change, turn back',
      instructions: `<p>The chart <code>web/</code> is ready. Take it through a whole life:</p>
<ol><li>Look at it: <code>helm lint web</code>, <code>helm template cafe web</code></li><li>Install it as the release <code>cafe</code>, with the values from <code>prod.yaml</code>.</li><li>Upgrade to the image version <code>2.0.0</code> with <code>--set tag=2.0.0</code>. Do not forget <code>-f prod.yaml</code>, otherwise there is only one copy again.</li><li>Now version <code>2.0.9</code>, which does not exist. Look at what happens, and go back with <code>helm rollback</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'web/Chart.yaml': `apiVersion: v2
name: web
description: The website of Harbour Café
version: 0.1.0
appVersion: "1.5.0"
`,
      'web/values.yaml': `replicas: 1
tag: ""
service:
  type: ClusterIP
`,
      'web/templates/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}-web
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-web
    spec:
      containers:
        - name: web
          image: "ghcr.io/harbour/web:{{ .Values.tag | default .Chart.AppVersion }}"
          readinessProbe:
            httpGet: {path: /, port: 8080}
`,
      'web/templates/service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}-web
spec:
  type: {{ .Values.service.type }}
  selector:
    app: {{ .Release.Name }}-web
  ports:
    - port: 80
      targetPort: 8080
`,
      'prod.yaml': `replicas: 3
`
    },
      open: ["web/templates/deployment.yaml","prod.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'You looked at the result before installing', f: function (w, h) { return (h.ran(/helm template/)); } },
      { t: 'The release has at least four numbers', f: function (w, h) { return (/(^|\n)4 /.test(h.sh('helm history cafe').out)); } },
      { t: 'The wrong version was turned back', f: function (w, h) { return (h.ran(/helm rollback cafe/) && h.box('cafe-web').image === 'ghcr.io/harbour/web:2.0.0'); } },
      { t: 'Three copies are running', f: function (w, h) { return (h.obj('Deployment', 'cafe-web').spec.replicas === 3 && h.ready('cafe-web')); } }
    ],
      hint: '<code>helm history cafe</code> shows the numbers. The good one is number 2.',
      solution: { run: `helm lint web
helm template cafe web
helm install cafe web -f prod.yaml
helm upgrade cafe web -f prod.yaml --set tag=2.0.0
kubectl rollout status deployment/cafe-web
helm upgrade cafe web -f prod.yaml --set tag=2.0.9
sleep 20
kubectl get pods
helm history cafe
helm rollback cafe 2
sleep 20
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'Which of these wins in Helm?', options: ['<code>values.yaml</code> in the chart', 'A file with <code>-f prod.yaml</code>', '<code>--set replicas=5</code> on the command line', 'The one with the most lines'], answer: 2, explain: 'From weak to strong: <code>values.yaml</code>, <code>-f</code> files in their order, <code>--set</code>.' },
    { q: 'You type <code>helm rollback cafe 1</code>, and the history has three numbers. What happens?', options: ['Numbers 2 and 3 are deleted', 'A number 4 is created with the content of 1', 'The release is number 1 again', 'Nothing without <code>--force</code>'], answer: 1, explain: 'The history only grows. So you can also turn back the turning back.' },
    { q: 'What is the difference between <code>version</code> and <code>appVersion</code> in <code>Chart.yaml</code>?', options: ['There is none', '<code>version</code> counts the package, <code>appVersion</code> the program inside', '<code>version</code> is for Helm 3, <code>appVersion</code> for Helm 4', '<code>appVersion</code> is the version of Kubernetes'], answer: 1, explain: 'If only the templates change, only <code>version</code> goes up.' }
  ],
  project:
  {
    id: 'first-chart-p',
    title: 'A chart for the API',
    instructions: `<p>Turn the finished manifest <code>api.yaml</code> into a chart <code>api/</code>. The release will be called <code>cafe</code>:</p>
<ol><li>Create <code>api/Chart.yaml</code> (name <code>api</code>, version <code>0.1.0</code>, appVersion <code>"1.5.0"</code>), <code>api/values.yaml</code> and <code>api/templates/api.yaml</code>.</li><li>These things should be values: <code>replicas</code> (default 1), <code>tag</code> (default empty, then the appVersion), <code>databaseUrl</code>, and <code>memory</code> (default <code>128Mi</code>).</li><li>The name in the cluster is <code>cafe-api</code>, made of the release name.</li><li>Install it as <code>cafe</code> with <code>replicas=2</code> and <code>memory=256Mi</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: cafe-api
spec:
  replicas: 1
  selector:
    matchLabels: {app: cafe-api}
  template:
    metadata:
      labels: {app: cafe-api}
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          resources:
            limits: {memory: 128Mi}
`,
    'api/values.yaml': `replicas: 1
`,
    'api/templates/api.yaml': `
`,
    'api/Chart.yaml': `
`
  },
    open: ["api/templates/api.yaml","api/values.yaml","api/Chart.yaml","api.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db], settle: 15}; },
    goals: [
    { t: 'The chart can be rendered with another name', f: function (w, h) { return (/name: xy-api/.test(h.sh('helm template xy api').out)); } },
    { t: 'The default values are right', f: function (w, h) { return ((function (t) { return /replicas: 1\b/.test(t) && /api:1\.5\.0/.test(t) && /memory: "?128Mi/.test(t); })(h.sh('helm template xy api').out)); } },
    { t: 'The version can be chosen', f: function (w, h) { return (/api:2\.0\.0/.test(h.sh('helm template xy api --set tag=2.0.0').out)); } },
    { t: 'The release is running, with two copies and 256Mi', f: function (w, h) { return (h.ready('cafe-api') && h.obj('Deployment', 'cafe-api').spec.replicas === 2 && h.box('cafe-api').resources.limits.memory === '256Mi' && /cafe/.test(h.sh('helm list').out)); } }
  ],
    solution: { files: {
    'api/Chart.yaml': `apiVersion: v2
name: api
description: The order service of Harbour Café
version: 0.1.0
appVersion: "1.5.0"
`,
    'api/values.yaml': `replicas: 1
# empty: take appVersion from Chart.yaml
tag: ""
databaseUrl: postgres://postgres:sesame@db/postgres
memory: 128Mi
`,
    'api/templates/api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-api
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels: {app: {{ .Release.Name }}-api}
  template:
    metadata:
      labels: {app: {{ .Release.Name }}-api}
    spec:
      containers:
        - name: api
          image: "ghcr.io/harbour/api:{{ .Values.tag | default .Chart.AppVersion }}"
          env:
            - name: DATABASE_URL
              value: {{ .Values.databaseUrl | quote }}
          resources:
            limits: {memory: {{ .Values.memory }}}
`
  }, run: `helm lint api
helm template cafe api
helm install cafe api --set replicas=2 --set memory=256Mi --wait
helm list` }
  }
});
