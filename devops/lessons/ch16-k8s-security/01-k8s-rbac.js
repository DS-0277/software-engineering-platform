window.LESSONS.push({
  id: 'k8s-rbac',
  title: 'Who can do what',
  summary: 'Users, service accounts, roles and bindings: everybody gets just enough, and nobody gets everything.',
  sections: [
    {
      heading: 'Two questions at the door',
      html: `
<p>Every request to the API server passes two checks. <b>Who are you?</b> (authentication) and <b>May you do this?</b> (authorisation). There are two sorts of visitors:</p>
<ul><li><b>People</b>: Kubernetes keeps no list of them. Their names come from outside, from a certificate or from the company's login (OIDC).</li><li><b>Programs</b>: They get a <b>ServiceAccount</b>, a real object in a namespace. A pipeline, a controller or a pod uses it to identify itself.</li></ul>
`
    },
    {
      heading: 'Four objects, one sentence',
      html: `
<p>The system is called <b>RBAC</b>: rights are given to <b>roles</b>, not to people. The sentence is always the same: <b>"This one (subject) may do that (verbs) with these things (resources)."</b></p>
<div class="tbl"><table><tr><th></th><th>In one namespace</th><th>In the whole cluster</th></tr><tr><td>What may be done</td><td><b>Role</b></td><td><b>ClusterRole</b></td></tr><tr><td>Who gets it</td><td><b>RoleBinding</b></td><td><b>ClusterRoleBinding</b></td></tr></table></div>
<p>There is no "forbidden" in RBAC. Everything not allowed is forbidden, and several bindings add up.</p>
`,
      examples: [
        { caption: '"The pipeline may exchange Deployments in the namespace café"', noRun: true, lang: 'yaml', code: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: {name: deployer, namespace: cafe}
rules:
  - apiGroups: [apps]
    resources: [deployments]
    verbs: [get, list, patch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: {name: ci-deploys, namespace: cafe}
subjects:
  - {kind: ServiceAccount, name: ci, namespace: cafe}
roleRef: {apiGroup: rbac.authorization.k8s.io, kind: Role, name: deployer}` }
      ],
      tip: 'A RoleBinding may also point to a <b>ClusterRole</b>. Then its rights hold only in this one namespace. That is how you use the ready-made roles <code>view</code>, <code>edit</code> and <code>admin</code> for a team.'
    },
    {
      heading: 'Rights that are bigger than they look',
      html: `
<p>Some rights secretly contain others:</p>
<ul><li><b><code>create pods</code></b>: Whoever may create pods may mount any Secret of the namespace into one and read it.</li><li><b><code>list secrets</code></b>: <code>list</code> also delivers the contents, not just the names.</li><li><b><code>create rolebindings</code></b> or the verbs <b><code>escalate</code></b> and <b><code>bind</code></b>: the way to more rights.</li><li><b><code>*</code></b>: also everything that will be invented later.</li></ul>
`
    },
    {
      heading: 'A token in every pod',
      html: `
<p>Without any action of yours, every pod gets the token of the service account <code>default</code> as a file. It may do almost nothing, and most programs never need it. So switch it off:</p>
<p>And give every program that really talks to the API its <b>own</b> service account. Never give rights to <code>default</code>: every pod in the namespace would get them.</p>
`,
      examples: [
        { caption: 'No ticket for those who never travel', noRun: true, lang: 'yaml', code: `spec:
  automountServiceAccountToken: false` }
      ]
    }
  ],
  exercises: [
    {
      id: 'k8s-rbac-1',
      title: 'Just enough for the pipeline',
      instructions: `<p>The pipeline should be able to publish new versions in the namespace <code>cafe</code>, nothing else. Write <code>ci.yaml</code>:</p>
<ol><li>A ServiceAccount <code>ci</code>.</li><li>A Role <code>deployer</code>: Deployments (<code>apps</code>), verbs <code>get</code>, <code>list</code>, <code>patch</code>.</li><li>A RoleBinding <code>ci-deploys</code> that connects the two.</li><li>Try it out in the name of the pipeline: <code>--as=system:serviceaccount:cafe:ci</code>. Change the image to <code>ghcr.io/harbour/web:2.0.0</code>. Then try to delete the Deployment. That must fail.</li></ol>`,
      kind: 'ops',
      files: {
      'ci.yaml': `apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: cafe
`
    },
      open: ["ci.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2, ns: 'cafe' })], settle: 15}; },
      goals: [
      { t: 'The pipeline may exchange Deployments', f: function (w, h) { return (OPS.can(w.k8s, 'system:serviceaccount:cafe:ci', 'patch', 'deployments', 'cafe')); } },
      { t: 'But delete nothing and read no Secrets', f: function (w, h) { return (!!h.obj('ServiceAccount', 'ci', 'cafe') && !OPS.can(w.k8s, 'system:serviceaccount:cafe:ci', 'delete', 'deployments', 'cafe') && !OPS.can(w.k8s, 'system:serviceaccount:cafe:ci', 'get', 'secrets', 'cafe')); } },
      { t: 'It has published version 2.0.0', f: function (w, h) { return (h.box('web', 'cafe').image === 'ghcr.io/harbour/web:2.0.0' && h.ran(/set image.*--as/)); } },
      { t: 'Deleting was refused', f: function (w, h) { return (h.saw(/cannot delete resource "deployments"/)); } }
    ],
      hint: 'The group for Deployments is <code>apps</code>. In <code>roleRef</code>, the <code>apiGroup</code> is <code>rbac.authorization.k8s.io</code>.',
      solution: { files: {
      'ci.yaml': `apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: cafe
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: cafe
rules:
  - apiGroups: [apps]
    resources: [deployments]
    verbs: [get, list, patch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deploys
  namespace: cafe
subjects:
  - kind: ServiceAccount
    name: ci
    namespace: cafe
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
`
    }, run: `kubectl apply -f ci.yaml
kubectl set image deployment/web web=ghcr.io/harbour/web:2.0.0 -n cafe --as=system:serviceaccount:cafe:ci
kubectl delete deployment web -n cafe --as=system:serviceaccount:cafe:ci
kubectl auth can-i --list -n cafe --as=system:serviceaccount:cafe:ci` }
    }
  ],
  quiz: [
    { q: 'A RoleBinding in the namespace <code>cafe</code> points to the ClusterRole <code>edit</code>. Where do the rights hold?', options: ['In the whole cluster', 'Only in the namespace cafe', 'Nowhere, that is an error', 'In all namespaces except kube-system'], answer: 1, explain: 'The binding decides about the reach, not the role.' },
    { q: 'Mia may create pods, but not read Secrets. Are the Secrets safe from Mia?', options: ['Yes, RBAC forbids it', 'No, a pod can mount them, and Mia can start one', 'Yes, because they are encoded in base64', 'Only if they are encrypted in etcd'], answer: 1, explain: 'That is why "may create pods" is a powerful right.' },
    { q: 'How do you find out quickly what a service account may do?', options: ['Read all YAML files', 'With <code>kubectl auth can-i --list --as=…</code>', 'With <code>kubectl top</code>', 'By trying it out in production'], answer: 1, explain: 'You may only impersonate others if you have the right to. Administrators have it.' }
  ],
  project:
  {
    id: 'k8s-rbac-p',
    title: 'A team for the summer',
    instructions: `<p>Two people are helping at the café during the summer. Set up their rights, with commands or files:</p>
<ol><li><b>Eva</b> (User <code>eva</code>) may see everything in <code>cafe</code>, change nothing. Use the ready-made ClusterRole <code>view</code>, binding <code>eva-looks</code>.</li><li><b>Jon</b> (User <code>jon</code>) looks after the opening hours: may <code>get</code> and <code>update</code> exactly the ConfigMap <code>opening-hours</code>, no other. Role <code>hours</code>, binding <code>jon-hours</code>. The key is <code>resourceNames</code>.</li><li>Check with <code>kubectl auth can-i</code> at least three things that must be <b>forbidden</b>.</li></ol>`,
    kind: 'ops',
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['cafe'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { ns: 'cafe' }), { apiVersion: 'v1', kind: 'ConfigMap', metadata: { name: 'opening-hours', namespace: 'cafe' }, data: { sunday: '9 to 17' } }, { apiVersion: 'v1', kind: 'ConfigMap', metadata: { name: 'prices', namespace: 'cafe' }, data: { coffee: '3' } }], settle: 10}; },
    goals: [
    { t: 'Eva looks, and changes nothing', f: function (w, h) { return (OPS.can(w.k8s, 'eva', 'list', 'pods', 'cafe') && !OPS.can(w.k8s, 'eva', 'delete', 'pods', 'cafe') && !OPS.can(w.k8s, 'eva', 'list', 'pods', 'default')); } },
    { t: 'Jon may change the opening hours', f: function (w, h) { return (OPS.can(w.k8s, 'jon', 'update', 'configmaps', 'cafe', 'opening-hours')); } },
    { t: 'But not the prices', f: function (w, h) { return (!!h.obj('Role', 'hours', 'cafe') && !OPS.can(w.k8s, 'jon', 'update', 'configmaps', 'cafe', 'prices') && !OPS.can(w.k8s, 'jon', 'list', 'secrets', 'cafe')); } },
    { t: 'Three times "no"', f: function (w, h) { return (w.log.filter(l => /can-i/.test(l.line) && /^no/m.test(l.out)).length >= 3); } }
  ],
    hint: '<code>kubectl create role hours --verb=get,update --resource=configmaps --resource-name=opening-hours -n cafe</code>',
    solution: { run: `kubectl create rolebinding eva-looks --clusterrole=view --user=eva -n cafe
kubectl create role hours --verb=get,update --resource=configmaps --resource-name=opening-hours -n cafe
kubectl create rolebinding jon-hours --role=hours --user=jon -n cafe
kubectl auth can-i delete pods --as=eva -n cafe
kubectl auth can-i update configmap/prices --as=jon -n cafe
kubectl auth can-i list secrets --as=jon -n cafe
kubectl auth can-i update configmap/opening-hours --as=jon -n cafe` }
  }
});
