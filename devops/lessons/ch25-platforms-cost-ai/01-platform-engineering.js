window.LESSONS.push({
  id: 'platform-engineering',
  title: 'Platform engineering',
  summary: 'When every team builds its own pipeline, everybody does everything a bit wrong. A small team can pave a road for all the others.',
  sections: [
    {
      heading: 'The problem with "You build it, you run it"',
      html: `
<p>It is a good idea. But suddenly each team has to know Kubernetes, Helm, Terraform, Prometheus, network policies … Those who are supposed to bake cakes spend half the week on YAML. This is called <b>cognitive load</b>.</p>
<p><b>Platform engineering</b> turns it round: a team builds an internal product, the <b>platform</b>. Its customers are the other teams. Its goal: from an idea to a running service with sensible defaults in an hour, without asking anybody.</p>
`
    },
    {
      heading: 'The paved road',
      html: `
<p>A <b>paved road</b> (or golden path) is a well-kept way for the usual case:</p>
<ul><li>a <b>template</b> that creates a new repository with a pipeline, tests and a dashboard;</li><li><b>sensible defaults</b>: probes, limits, no root, two copies, alarms;</li><li><b>self-service</b>: a pull request or a form instead of a ticket and three days of waiting.</li></ul>
<p>It is an <b>offer</b>, not a fence. Whoever needs something special may leave the road, but then looks after it themselves. If many people leave it, the road is wrong, not the people.</p>
`
    },
    {
      heading: 'A portal',
      html: `
<p>In a <b>developer portal</b> such as <b>Backstage</b>, you find: which services exist, who do they belong to, where are the documentation and dashboard, how do I create a new one? For this, a small file lies in each repository:</p>
<p>You need no portal to begin with. A good README, a template and one list of all services with an owner are already half the value.</p>
`,
      examples: [
        { caption: 'catalog-info.yaml', noRun: true, lang: 'yaml', code: `apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: cakes
  description: Recommends cakes
  annotations:
    github.com/project-slug: harbour/cakes
spec:
  type: service
  lifecycle: production
  owner: team-bakery
  dependsOn: [component:api]` }
      ],
      tip: 'Ask your colleagues how long the first deployment takes for somebody new. If the answer is "two weeks", you have found the first task for your platform.'
    }
  ],
  exercises: [
    {
      id: 'platform-engineering-1',
      title: 'Pave a road',
      instructions: `<p>The team "bakery" should only have to write three lines (<code>teams/cakes.yaml</code>). Everything else comes from your chart <code>platform</code>.</p>
<ol><li>Look: <code>helm template cakes platform -f teams/cakes.yaml</code>. What comes out is much too bare.</li><li>Extend <code>platform/templates/app.yaml</code> with your good defaults:</li></ol>
<p>   - <code>replicas</code>: value <code>replicas</code>, default 2    - a <code>readinessProbe</code> with <code>httpGet</code> on <code>/readyz</code> and the port from the values    - <code>resources</code> with <code>requests</code> for cpu and memory, and a <code>limits.memory</code>    - <code>securityContext.runAsNonRoot: true</code> at the container</p>
<ol><li>A team that forgets the image should get a sentence it understands: <code>{{ required "Please name an image" .Values.image }}</code>.</li><li>The team may set <code>replicas: 5</code>, but need not.</li></ol>`,
      kind: 'ops',
      files: {
      'teams/cakes.yaml': `image: ghcr.io/harbour/cakes:1.0.0
port: 8080
`,
      'platform/Chart.yaml': `apiVersion: v2
name: platform
description: The paved road of the harbour
version: 0.1.0
`,
      'platform/values.yaml': `port: 8080
replicas: 2
`,
      'platform/templates/app.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: 1
  selector:
    matchLabels: { app: {{ .Release.Name }} }
  template:
    metadata:
      labels: { app: {{ .Release.Name }} }
    spec:
      containers:
        - name: app
          image: {{ .Values.image }}
          ports:
            - containerPort: {{ .Values.port }}
`
    },
      open: ["platform/templates/app.yaml","teams/cakes.yaml","platform/values.yaml"],
      boards: [],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'Two copies by default, five if somebody wants them', f: function (w, h) { return ((R => R('')[0].spec.replicas === 2 && R('--set replicas=5')[0].spec.replicas === 5)(x => OPS.yamlAll(h.sh('helm template cakes platform -f teams/cakes.yaml ' + x).out).filter(Boolean))); } },
      { t: 'The probe is included', f: function (w, h) { return ((p => p.httpGet.path === '/readyz' && +p.httpGet.port === 8080)(OPS.yamlAll(h.sh('helm template cakes platform -f teams/cakes.yaml').out).filter(Boolean)[0].spec.template.spec.containers[0].readinessProbe)); } },
      { t: 'Limits, and no root', f: function (w, h) { return ((c => c.resources.requests.cpu && c.resources.requests.memory && c.resources.limits.memory && c.securityContext.runAsNonRoot === true)(OPS.yamlAll(h.sh('helm template cakes platform -f teams/cakes.yaml').out).filter(Boolean)[0].spec.template.spec.containers[0])); } },
      { t: 'Without an image, there is a sentence that helps', f: function (w, h) { return ((r => r.code > 0 && /Please name an image/.test(r.out))(h.sh('helm template cakes platform'))); } },
      { t: 'The team still writes only a few lines', f: function (w, h) { return (/required/.test(h.file('platform/templates/app.yaml')) && h.file('teams/cakes.yaml').trim().split('\n').length <= 3); } }
    ],
      solution: { files: {
      'platform/templates/app.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels: { app: {{ .Release.Name }} }
  template:
    metadata:
      labels: { app: {{ .Release.Name }} }
    spec:
      containers:
        - name: app
          image: {{ required "Please name an image" .Values.image }}
          ports:
            - containerPort: {{ .Values.port }}
          readinessProbe:
            httpGet: { path: /readyz, port: {{ .Values.port }} }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          securityContext:
            runAsNonRoot: true
`
    }, run: `helm template cakes platform -f teams/cakes.yaml
helm template cakes platform -f teams/cakes.yaml --set replicas=5 | grep replicas
helm template cakes platform` }
    }
  ],
  quiz: [
    { q: 'Who are the customers of a platform team?', options: ['The guests of the café', 'The other development teams', 'The cloud provider', 'The management'], answer: 1, explain: 'That is why the platform is treated like a product: ask, observe, improve.' },
    { q: 'What is a paved road?', options: ['A rule that nobody may break', 'A well-kept, comfortable way for the usual case; you may leave it', 'A direct connection between two clusters', 'A list of forbidden tools'], answer: 1, explain: 'If it is comfortable, nobody has to be forced.' },
    { q: 'How do you notice that your platform is good?', options: ['It has many functions', 'It uses the newest tools', 'Teams use it voluntarily, and get into operation faster with it', 'Nobody asks questions'], answer: 2, explain: 'Measure, for example, the time until the first deployment.' }
  ],
  project:
  {
    id: 'platform-engineering-p',
    title: 'Your first paved road',
    instructions: `<p>You are the first person responsible for the platform at Harbour Café. Four teams, one of you. What do you build first?</p>`,
    kind: 'decision',
    prompts: [{ label: 'What costs the teams the most time today?', placeholder: 'How did you find out?', rows: 4 }, { label: 'The first paved road', placeholder: 'What does a team type, what does it get?', rows: 4 }, { label: 'What do you deliberately not build? |', placeholder: '', rows: 4 }, { label: 'How do you measure whether it helps? |', placeholder: '', rows: 4 }],
    checklist: ['It begins with asking, not with a tool', 'There is a way for special cases'],
    model: `<p><b>What costs time:</b> I spent an hour watching each of the four teams. Three of them copy an old pipeline and then repair it for two days. All of them wait for me when they need a database.</p>
<p><b>First road:</b> <code>gh repo create --template harbour/service-template</code>. You get: pipeline with tests, scan and signature, the chart with good defaults, a dashboard, an entry in the catalogue. Two questions: name and team.</p>
<p><b>Not:</b> no portal of my own (a list in the README is enough for four teams), no abstraction for everything. The AI team needs graphics cards, it may leave the road, and we write down who looks after it.</p>
<p><b>Measure:</b> days from the new repository to the first guest (today: 9), and how many of the new services use the template voluntarily. Every three months: three questions to all teams.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
