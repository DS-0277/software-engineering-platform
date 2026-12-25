window.LESSONS.push({
  id: 'policy-as-code',
  title: 'Policy as code',
  summary: 'Rules of the house that the cluster checks itself, on every change, for everybody.',
  sections: [
    {
      heading: 'The last check before the notebook',
      html: `
<p>You know the way of a request: Who are you? May you do this? Then comes a third station, <b>admission control</b>: "Is what you are bringing in order?" Here objects can be <b>changed</b> (mutating) and <b>refused</b> (validating) before they are written down.</p>
<p>Pod Security is one such check, built in. But every company has its own rules:</p>
<ul><li>Images only from our own registry, never <code>latest</code></li><li>Every Deployment names a team and requests for memory</li><li>No LoadBalancer in the test namespace, because each one costs money</li></ul>
`
    },
    {
      heading: 'Built in: ValidatingAdmissionPolicy',
      html: `
<p>For most rules, you do not need an extra program any more. The condition is one line in the language <b>CEL</b>. It is either true (go ahead) or false (refused):</p>
<p>A policy alone does nothing. The <b>binding</b> says where it holds, and what happens: <code>Deny</code>, <code>Warn</code> or <code>Audit</code>.</p>
<p>Useful words in CEL: <code>all(c, …)</code> (for every one), <code>exists(c, …)</code> (for at least one), <code>has(object.x)</code> (does the field exist at all?), <code>startsWith</code>, <code>endsWith</code>, <code>contains</code>, <code>&amp;&amp;</code>, <code>||</code>, <code>!</code>.</p>
`,
      examples: [
        { caption: '"No container image without a fixed version"', noRun: true, lang: 'yaml', code: `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: fixed-versions
spec:
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: "object.spec.template.spec.containers.all(c, c.image.contains(':') && !c.image.endsWith(':latest'))"
      message: "Images need a fixed version, not latest."` },
        { caption: 'Switched on for one namespace', noRun: true, lang: 'yaml', code: `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: fixed-versions-cafe
spec:
  policyName: fixed-versions
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: cafe` }
      ]
    },
    {
      heading: 'When you need more',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>Language</th><th>Can also</th></tr><tr><td><b>Built in</b> (CEL)</td><td>one-line conditions</td><td>Since 1.36, it can also change objects (<code>MutatingAdmissionPolicy</code>)</td></tr><tr><td><b>Kyverno</b></td><td>YAML and CEL</td><td>create objects, check signatures of images, reports</td></tr><tr><td><b>OPA Gatekeeper</b></td><td>Rego, a language of its own</td><td>the same rules outside Kubernetes too</td></tr></table></div>
<p>Kyverno and Gatekeeper run as programs <b>in</b> the cluster and are asked over the network. If they fail, somebody must decide: let everything through, or stop everything? The built-in rules do not have this problem.</p>
`,
      tip: 'Bring in every new rule in three steps: <code>Audit</code> (just write it down), <code>Warn</code> (tell people), <code>Deny</code>. Otherwise the first thing you stop is an urgent repair at night.'
    }
  ],
  exercises: [
    {
      id: 'policy-as-code-1',
      title: 'No more "latest"',
      instructions: `<p>Yesterday, somebody rolled out <code>web:latest</code>, and nobody could say later which version that was. Write the rule into <code>policy.yaml</code>:</p>
<ol><li>A ValidatingAdmissionPolicy <code>fixed-versions</code> for Deployments, as shown above.</li><li>A binding <code>fixed-versions-cafe</code> with <code>Deny</code> for the namespace <code>cafe</code>.</li><li>Test it: <code>kubectl create deployment test --image=nginx:latest -n cafe</code> must be refused, <code>nginx:1.31</code> allowed.</li><li>What about an image with no version at all, <code>--image=nginx</code>? It must be refused too.</li></ol>`,
      kind: 'ops',
      files: {
      'policy.yaml': `
`
    },
      open: ["policy.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { ns: 'cafe' })], settle: 10}; },
      goals: [
      { t: 'latest is refused', f: function (w, h) { return (w.log.some(l => /nginx:latest/.test(l.line) && /denied request/.test(l.out))); } },
      { t: 'No version is refused too', f: function (w, h) { return (w.log.some(l => /image[= ]nginx(\s|$)/.test(l.line) && /denied request/.test(l.out))); } },
      { t: 'A fixed version gets in', f: function (w, h) { return (w.k8s.all('Deployment', 'cafe').some(d => d.spec.template.spec.containers[0].image === 'nginx:1.31') && !!h.obj('ValidatingAdmissionPolicyBinding', 'fixed-versions-cafe', '')); } }
    ],
      solution: { files: {
      'policy.yaml': `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: fixed-versions
spec:
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: "object.spec.template.spec.containers.all(c, c.image.contains(':') && !c.image.endsWith(':latest'))"
      message: "Images need a fixed version, not latest."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: fixed-versions-cafe
spec:
  policyName: fixed-versions
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: cafe
`
    }, run: `kubectl apply -f policy.yaml
kubectl create deployment test --image=nginx:latest -n cafe
kubectl create deployment test --image=nginx -n cafe
kubectl create deployment test --image=nginx:1.31 -n cafe` }
    }
  ],
  quiz: [
    { q: 'What is the difference between RBAC and admission control?', options: ['There is none', 'RBAC asks who may do something, admission asks what exactly is in it', 'RBAC is for people, admission for programs', 'Admission comes before the login'], answer: 1, explain: '"Mia may create Deployments" is RBAC. "But only with a fixed version" is admission.' },
    { q: 'You wrote a ValidatingAdmissionPolicy, but nothing is refused. What is probably missing?', options: ['A restart of the cluster', 'The binding', 'Kyverno', 'A ClusterRole'], answer: 1, explain: 'Only the binding says where the policy holds and what happens.' },
    { q: 'A new rule is to hold for 60 running applications. How do you begin?', options: ['With Deny, in production', 'With Audit or Warn, to see who would be affected', 'With an email to everybody', 'By deleting whatever does not match'], answer: 1, explain: 'Then repair, then Deny.' }
  ],
  project:
  {
    id: 'policy-as-code-p',
    title: 'Rules of the house',
    instructions: `<p>Two more rules for the namespace <code>cafe</code>. Write them into <code>house.yaml</code>, as <b>one</b> policy <code>house-rules</code> with two conditions, plus the binding <code>house-rules-cafe</code>:</p>
<ol><li>Images may only come from <code>ghcr.io/harbour/</code>.</li><li>Every Deployment has the label <code>team</code>.</li></ol>
<p>Give each one a message that tells people what to do. Test: <code>bad.yaml</code> breaks both rules, <code>good.yaml</code> keeps them.</p>`,
    kind: 'ops',
    files: {
    'house.yaml': `
`,
    'bad.yaml': `apiVersion: apps/v1
kind: Deployment
metadata: {name: bad, namespace: cafe}
spec:
  selector:
    matchLabels: {app: bad}
  template:
    metadata:
      labels: {app: bad}
    spec:
      containers:
        - {name: web, image: "nginx:1.31"}
`,
    'good.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: good
  namespace: cafe
  labels: {team: website}
spec:
  selector:
    matchLabels: {app: good}
  template:
    metadata:
      labels: {app: good}
    spec:
      containers:
        - {name: web, image: "ghcr.io/harbour/web:2.0.0"}
`
  },
    open: ["house.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['cafe'] }}; },
    goals: [
    { t: 'One policy with two conditions', f: function (w, h) { return (h.obj('ValidatingAdmissionPolicy', 'house-rules', '').spec.validations.length === 2 && h.obj('ValidatingAdmissionPolicy', 'house-rules', '').spec.validations.every(v => String(v.message || '').length > 10)); } },
    { t: 'bad.yaml is refused', f: function (w, h) { return (!h.obj('Deployment', 'bad', 'cafe') && w.log.some(l => /bad\.yaml/.test(l.line) && /denied request/.test(l.out))); } },
    { t: 'good.yaml is running', f: function (w, h) { return (h.ready('good', 'cafe')); } },
    { t: 'The label is really checked', f: function (w, h) { return ((h.sh('kubectl create deployment nolabel --image=ghcr.io/harbour/web:2.0.0 -n cafe --dry-run=server').out + '').indexOf('denied') >= 0); } }
  ],
    hint: 'Labels may be missing entirely. First ask <code>has(object.metadata.labels)</code>, then <code>\'team\' in object.metadata.labels</code>.',
    solution: { files: {
    'house.yaml': `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: house-rules
spec:
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: "object.spec.template.spec.containers.all(c, c.image.startsWith('ghcr.io/harbour/'))"
      message: "Please use an image from ghcr.io/harbour/. Ask the platform team to copy others there."
    - expression: "has(object.metadata.labels) && 'team' in object.metadata.labels"
      message: "Please add the label team, so that we know whom to ask."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: house-rules-cafe
spec:
  policyName: house-rules
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: cafe
`
  }, run: `kubectl apply -f house.yaml
kubectl apply -f bad.yaml
kubectl apply -f good.yaml
kubectl rollout status deployment/good -n cafe` }
  }
});
