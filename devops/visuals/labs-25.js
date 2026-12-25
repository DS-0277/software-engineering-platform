/* Consoles inside the lessons of chapter 25 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('cut-the-bill', {
    text: `<p><code>main.tf</code> describes everything that is running, <code>usage.csv</code> shows the last 30 days.</p>
<ol><li><code>infracost breakdown --path .</code>: what costs how much?</li><li>Delete what nobody uses. (Ask the notes in <code>usage.csv</code>.)</li><li>Make smaller what is far too large. Each size is half of the next one. The rule: the <b>peak</b> should stay under 70 %.</li><li>The database <code>orders</code> stays as it is: it earns the money.</li><li><code>tofu apply -auto-approve</code>. The goal: under <b>$430</b> a month.</li></ol>`,
    files: {
      'versions.tf': `terraform {
  required_providers {
    harbour = {
      source  = "harbour-cloud/harbour"
      version = "~> 2.4"
    }
  }
}
`,
      'main.tf': `resource "harbour_server" "web" {
  count = 2
  name  = "web-\${count.index}"
  size  = "medium"
  image = "img-ubuntu-2604"
}

resource "harbour_server" "api" {
  name  = "api"
  size  = "large"
  image = "img-ubuntu-2604"
}

resource "harbour_server" "report" {
  name  = "report"
  size  = "xlarge"
  image = "img-ubuntu-2604"
}

resource "harbour_server" "demo_2024" {
  name  = "demo-2024"
  size  = "large"
  image = "img-ubuntu-2404"
}

resource "harbour_load_balancer" "main" {
  name       = "main"
  server_ids = harbour_server.web[*].id
  listener {
    port        = 80
    target_port = 8080
  }
}

resource "harbour_load_balancer" "old" {
  name       = "old-shop"
  server_ids = []
  listener {
    port        = 80
    target_port = 80
  }
}

resource "harbour_database" "orders" {
  name       = "orders"
  engine     = "postgres"
  version    = "18"
  size       = "large"
  storage_gb = 100
}

resource "harbour_database" "test" {
  name    = "orders-test"
  engine  = "postgres"
  version = "18"
  size    = "xlarge"
}
`,
      'usage.csv': `name,size,peak_percent,note
web-0,medium,58,
web-1,medium,57,
api,large,61,
report,xlarge,19,runs every night from 2 to 3
demo-2024,large,1,for the trade fair in 2024
main,-,-,340 requests per second
old-shop,-,-,0 requests per second
orders,large,64,
orders-test,xlarge,6,copy of production's size, nobody knows why
`
    },
    open: ["main.tf","usage.csv"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra'}; },
    run: `tofu init
tofu apply -auto-approve`,
    goals: [
      { t: 'You looked at the prices first', f: function (w, h) { return (h.ran(/infracost/)); } },
      { t: 'Forgotten things are gone', f: function (w, h) { return (!h.cloud('harbour_server').some(s => /demo/.test(s.name)) && !h.cloud('harbour_load_balancer').some(s => /old/.test(s.name))); } },
      { t: 'Smaller, but not too small', f: function (w, h) { return ((s => s && s.size === 'large')(h.cloud('harbour_server').filter(s => s.name === 'report')[0]) && (d => d && d.size === 'small')(h.cloud('harbour_database').filter(d => d.name === 'orders-test')[0])); } },
      { t: 'What earns the money is untouched', f: function (w, h) { return (h.cloud('harbour_server').filter(s => /^web/.test(s.name) && s.size === 'medium').length === 2 && h.cloud('harbour_server').some(s => s.name === 'api' && s.size === 'large') && h.cloud('harbour_database').some(d => d.name === 'orders' && d.size === 'large') && h.ran(/infracost/)); } },
      { t: 'Under 430 dollars', f: function (w, h) { return ((m => m && +m[1] < 430)(/TOTAL\s+\$([\d.]+)/.exec(h.sh('infracost breakdown --path .').out))); } }
    ],
    hint: '<code>report</code>: 19 % of xlarge is 38 % of large and 76 % of medium. <code>orders-test</code>: 6 % of xlarge is 48 % of small.',
    solution: { run: `infracost breakdown --path .
sed -i '/"demo_2024"/,/^}/d; /"harbour_load_balancer" "old"/,/^}/d' main.tf
sed -i '/"report"/,/^}/s/xlarge/large/; /"harbour_database" "test"/,/^}/s/xlarge/small/' main.tf
tofu plan
tofu apply -auto-approve
infracost breakdown --path .` }
  });

  OPSUI.lab('ai-pull-request', {
    text: `<p><code>current.yaml</code> is running. <code>proposal.yaml</code> comes from the AI. Two things in it are good, five are not.</p>
<ol><li>Compare: <code>diff -u current.yaml proposal.yaml</code>.</li><li>Let the tools speak: <code>kubectl apply --dry-run=server -f proposal.yaml</code>, <code>trivy config proposal.yaml</code>.</li><li>Write each problem into <code>review.txt</code>, one line each (at least five).</li><li>Repair <code>proposal.yaml</code>: keep what is good (four copies, the autoscaler), put right the rest. The password belongs in the Secret <code>api-db</code> (key <code>url</code>), which already exists.</li><li>Apply it. The API must be ready.</li></ol>`,
    files: {
      'current.yaml': `apiVersion: v1
kind: Secret
metadata:
  name: api-db
stringData:
  url: postgres://postgres:sesame@db/postgres
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: { name: api-db, key: url }
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          securityContext:
            allowPrivilegeEscalation: false
`,
      'proposal.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:latest
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          securityContext:
            privileged: true      # needed for performance
---
apiVersion: autoscaling/v3
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 4
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }
`,
      'review.txt': `
`
    },
    open: ["proposal.yaml","review.txt","current.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, manifests: [CAFE.db, 'current.yaml'], settle: 20}; },
    goals: [
      { t: 'You compared, instead of believing the description', f: function (w, h) { return (h.ran(/diff/) || h.tried(/diff .*proposal/)); } },
      { t: 'Five problems are written down', f: function (w, h) { return ((t => [/latest|tag|version/i, /password|secret|DATABASE_URL/i, /privileged/i, /limit|request|resources/i, /v3|apiVersion|autoscaling/i].filter(r => r.test(t)).length === 5)(h.file('review.txt'))); } },
      { t: 'The good is kept: four copies, and the autoscaler', f: function (w, h) { return (h.obj('Deployment', 'api').spec.replicas >= 4 && !!h.obj('HorizontalPodAutoscaler', 'api') && h.ready('api')); } },
      { t: 'The bad is gone', f: function (w, h) { return ((c => /:1\.\d\.\d$/.test(c.image) && c.env[0].valueFrom && c.resources && c.resources.limits.memory && !(c.securityContext || {}).privileged)(h.box('api')) && h.obj('Deployment', 'api').spec.replicas >= 4); } }
    ],
    solution: { files: {
      'proposal.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: { name: api-db, key: url }
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          securityContext:
            allowPrivilegeEscalation: false
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 4
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }
`
    }, run: `diff -u current.yaml proposal.yaml
kubectl apply --dry-run=server -f proposal.yaml
trivy config proposal.yaml
printf 'image: latest instead of a fixed version\\nthe database password is written in plain text\\nprivileged: true, without any reason\\nrequests and limits have disappeared\\nautoscaling/v3 does not exist, v2 is right\\n' > review.txt
kubectl apply -f proposal.yaml
kubectl rollout status deployment api` }
  });
})();
