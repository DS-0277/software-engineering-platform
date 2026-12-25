window.LESSONS.push({
  id: 'chart-templates',
  title: 'Templates in depth',
  summary: 'Conditions, loops, helpers, and why most mistakes with Helm are spaces.',
  sections: [
    {
      heading: 'Only if',
      html: `
<p></p>
`,
      examples: [
        { caption: 'A Service only when it is wanted', noRun: true, lang: 'yaml', code: `{{- if .Values.service.enabled }}
apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}
{{- end }}` }
      ]
    },
    {
      heading: 'For each',
      html: `
<p><code>quote</code> matters: without the quotation marks, YAML turns <code>"yes"</code> or <code>"8080"</code> into something that is not text, and Kubernetes refuses it.</p>
`,
      examples: [
        { caption: 'One line per setting', noRun: true, lang: 'yaml', code: `env:
  {{- range $name, $value := .Values.env }}
  - name: {{ $name }}
    value: {{ $value | quote }}
  {{- end }}` }
      ]
    },
    {
      heading: 'The dash',
      html: `
<p>Every line with only <code>{{ if … }}</code> in it would leave an empty line behind. The dash eats the white space on its side: <code>{{-</code> everything <b>before</b> it, <code>-}}</code> everything <b>after</b> it, including the line break.</p>
`
    },
    {
      heading: 'Whole blocks: toYaml and nindent',
      html: `
<p>For resources, labels or tolerations, you do not want to list every field. Take over the block from the values as it is. The number says how many <b>spaces</b> it is moved to the right:</p>
<p>Why <code>nindent</code> (with an n)? It first starts a <b>n</b>ew line, and then indents every line equally. With <code>indent</code>, the first line would be pushed in twice.</p>
`,
      examples: [
        { caption: 'The most frequent line in all charts', noRun: true, lang: 'yaml', code: `          resources:
            {{- toYaml .Values.resources | nindent 12 }}` }
      ]
    },
    {
      heading: 'Helpers',
      html: `
<p>What you need several times, such as names and labels, goes into <code>_helpers.tpl</code>:</p>
<p>The dot at the end hands over everything the helper needs to see.</p>
`,
      examples: [
        { caption: 'Defined once, used everywhere', noRun: true, lang: 'yaml', code: `{{- define "cafe.labels" -}}
app: {{ .Release.Name }}
chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end }}

metadata:
  labels:
    {{- include "cafe.labels" . | nindent 4 }}` }
      ],
      tip: '<code>helm template . --debug</code> shows the result even when it is not valid YAML. Then you see the crooked line at once. And leave it be: a template with five nested conditions can be read by nobody, including you in three months.'
    }
  ],
  exercises: [
    {
      id: 'chart-templates-1',
      title: 'Restart when the settings change',
      instructions: `<p>You know the problem from Chapter 14: the ConfigMap changes, but the pods do not notice. In charts there is a common trick: a checksum of the ConfigMap as an <b>annotation</b> in the pod template. If the content changes, the template changes, and new pods come.</p>
<p>Add three things to the chart <code>menu/</code>:</p>
<ol><li>In <code>templates/deployment.yaml</code>, at the pod template: the annotation <code>checksum/config</code> with the value <code>{{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}</code>.</li><li>All entries of <code>.Values.env</code> as environment variables, with <code>range</code> and <code>quote</code>.</li><li><code>.Values.resources</code> as a block, with <code>toYaml</code> and <code>nindent</code>.</li></ol>
<p>Install it as <code>cafe</code>. Then change <code>coffee</code> to <code>4</code> with <code>--set menu.coffee=4</code>: new pods must appear.</p>`,
      kind: 'ops',
      files: {
      'menu/Chart.yaml': `apiVersion: v2
name: menu
version: 0.1.0
appVersion: "2.0.0"
`,
      'menu/values.yaml': `menu:
  coffee: 3
  tea: 2
env:
  OPEN: "yes"
  PORT: "8080"
resources:
  requests:
    cpu: 50m
    memory: 32Mi
  limits:
    memory: 64Mi
`,
      'menu/templates/configmap.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-menu
data:
  {{- range $dish, $price := .Values.menu }}
  {{ $dish }}: {{ $price | quote }}
  {{- end }}
`,
      'menu/templates/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-menu
spec:
  selector:
    matchLabels:
      app: {{ .Release.Name }}-menu
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-menu
    spec:
      containers:
        - name: menu
          image: ghcr.io/harbour/web:{{ .Chart.AppVersion }}
          envFrom:
            - configMapRef:
                name: {{ .Release.Name }}-menu
`
    },
      open: ["menu/templates/deployment.yaml","menu/values.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'The settings arrive as text', f: function (w, h) { return (h.box('cafe-menu').env.some(e => e.name === 'PORT' && e.value === '8080') && h.box('cafe-menu').env.some(e => e.name === 'OPEN' && e.value === 'yes')); } },
      { t: 'The resources too', f: function (w, h) { return (h.box('cafe-menu').resources.requests.memory === '32Mi' && h.box('cafe-menu').resources.limits.memory === '64Mi'); } },
      { t: 'A new price brings new pods', f: function (w, h) { return (h.obj('ConfigMap', 'cafe-menu').data.coffee === '4' && w.k8s.children('ReplicaSet', h.obj('Deployment', 'cafe-menu')).length >= 2 && !!h.obj('Deployment', 'cafe-menu').spec.template.metadata.annotations['checksum/config']); } },
      { t: 'And everything is running', f: function (w, h) { return (h.ready('cafe-menu') && !!h.box('cafe-menu').env); } }
    ],
      solution: { files: {
      'menu/templates/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-menu
spec:
  selector:
    matchLabels:
      app: {{ .Release.Name }}-menu
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-menu
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      containers:
        - name: menu
          image: ghcr.io/harbour/web:{{ .Chart.AppVersion }}
          envFrom:
            - configMapRef:
                name: {{ .Release.Name }}-menu
          env:
            {{- range $name, $value := .Values.env }}
            - name: {{ $name }}
              value: {{ $value | quote }}
            {{- end }}
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
`
    }, run: `helm template cafe menu
helm install cafe menu --wait
helm upgrade cafe menu --set menu.coffee=4 --wait
kubectl get rs,pods` }
    }
  ],
  quiz: [
    { q: 'What does the dash in <code>{{- if … }}</code> do?', options: ['It makes the condition negative', 'It removes the white space before it, including the line break', 'It marks a comment', 'It indents the line'], answer: 1, explain: 'Without it, there would be empty lines in the result.' },
    { q: 'Why does one write <code>nindent 12</code> instead of <code>indent 12</code>?', options: ['It is faster', '<code>indent</code> no longer exists', 'It starts a new line first, so all lines are indented equally', '<code>nindent</code> checks the YAML'], answer: 2, explain: 'With <code>indent</code>, the first line stands behind the spaces that are already there.' },
    { q: 'A value <code>PORT: 8080</code> arrives as a number, and Kubernetes refuses it. What helps in the template?', options: ['<code>| int</code>', '<code>| quote</code>', '<code>| nindent 4</code>', '<code>| default 8080</code>'], answer: 1, explain: 'Environment variables must be text.' }
  ],
  project:
  {
    id: 'chart-templates-p',
    title: 'Three wishes for the chart',
    instructions: `<p>The chart <code>web/</code> should be able to do more. Extend it, without changing what comes out with the <b>default values</b>:</p>
<ol><li><code>ingress.enabled</code> (default <code>false</code>): only if it is <code>true</code>, there is an <b>HTTPRoute</b> for the address <code>ingress.host</code>, leading to the service, attached to the Gateway <code>harbour</code>.</li><li><code>extraLabels</code> (default <code>{}</code>): additional labels for the Deployment (at <code>metadata.labels</code>).</li><li>A sensible message when somebody sets <code>ingress.enabled=true</code> but forgets the host: the function <code>required "message" .Values.ingress.host</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'web/Chart.yaml': `apiVersion: v2
name: web
version: 0.2.0
appVersion: "2.0.0"
`,
    'web/values.yaml': `replicas: 1
ingress:
  enabled: false
  host: ""
extraLabels: {}
`,
    'web/templates/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
  labels:
    app: {{ .Release.Name }}-web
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
          image: ghcr.io/harbour/web:{{ .Chart.AppVersion }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}-web
spec:
  selector:
    app: {{ .Release.Name }}-web
  ports:
    - port: 80
      targetPort: 8080
`,
    'web/templates/route.yaml': `
`
  },
    open: ["web/templates/route.yaml","web/templates/web.yaml","web/values.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'By default, there is no route', f: function (w, h) { return (!/HTTPRoute/.test(h.sh('helm template x web').out) && /HTTPRoute/.test(h.file('web/templates/route.yaml'))); } },
    { t: 'If wanted, it is there', f: function (w, h) { return ((function (t) { return /kind: HTTPRoute/.test(t) && /menu\.example/.test(t) && /name: x-web/.test(t.split('HTTPRoute')[1]); })(h.sh('helm template x web --set ingress.enabled=true --set ingress.host=menu.example').out)); } },
    { t: 'Without a host, there is a clear message', f: function (w, h) { return ((function (r) { return r.code !== 0 && /host/i.test(r.out); })(h.sh('helm template x web --set ingress.enabled=true'))); } },
    { t: 'Extra labels arrive', f: function (w, h) { return (/team: pastry/.test(h.sh('helm template x web --set extraLabels.team=pastry').out) && h.sh('helm template x web').code === 0); } }
  ],
    hint: 'For the labels: <code>{{- with .Values.extraLabels }}</code>, then <code>{{- toYaml . | nindent 4 }}</code>, then <code>{{- end }}</code>. If the block is empty, <code>with</code> writes nothing.',
    solution: { files: {
    'web/templates/route.yaml': `{{- if .Values.ingress.enabled }}
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: {{ .Release.Name }}-web
spec:
  parentRefs:
    - name: harbour
  hostnames:
    - {{ required "Please set ingress.host when ingress.enabled is true" .Values.ingress.host | quote }}
  rules:
    - backendRefs:
        - name: {{ .Release.Name }}-web
          port: 80
{{- end }}
`,
    'web/templates/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
  labels:
    app: {{ .Release.Name }}-web
    {{- with .Values.extraLabels }}
    {{- toYaml . | nindent 4 }}
    {{- end }}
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
          image: ghcr.io/harbour/web:{{ .Chart.AppVersion }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}-web
spec:
  selector:
    app: {{ .Release.Name }}-web
  ports:
    - port: 80
      targetPort: 8080
`
  }, run: `helm template x web --set extraLabels.team=pastry
helm template x web --set ingress.enabled=true
helm template x web --set ingress.enabled=true --set ingress.host=menu.example` }
  }
});
