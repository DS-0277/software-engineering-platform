window.LESSONS.push({
  id: 'operators-crds',
  title: 'Extending Kubernetes',
  summary: 'Teach the cluster a new word, and write the small loop that makes it true.',
  sections: [
    {
      heading: 'Kubernetes can learn new words',
      html: `
<p>"Deployment" and "Service" are words the API server knows. With a <b>CustomResourceDefinition</b> (CRD) you teach it new ones: <code>Certificate</code>, <code>PostgresCluster</code>, or, for our harbour, <code>CoffeeBar</code>. From then on, <code>kubectl get coffeebars</code> works, with RBAC, events and everything else.</p>
<p>You have already used some: Gateways, ScaledObjects, VolumeSnapshots. All of them came as CRDs.</p>
`,
      examples: [
        { caption: 'A new word: CoffeeBar', noRun: true, lang: 'yaml', code: `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: coffeebars.harbour.example      # plural.group
spec:
  group: harbour.example
  scope: Namespaced
  names: {plural: coffeebars, singular: coffeebar, kind: CoffeeBar, shortNames: [cb]}
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:                # what is allowed
          type: object
          properties:
            spec:
              type: object
              required: [cups]
              properties:
                cups: {type: integer, minimum: 1, maximum: 5}` }
      ]
    },
    {
      heading: 'But a word alone does nothing',
      html: `
<p>After <code>kubectl apply</code> of a CoffeeBar, there is a new entry in the notebook, and nothing else happens. Somebody has to <b>read</b> it and <b>act</b>: a <b>controller</b>. It does the same as all the controllers you know:</p>
<ol><li><b>Look</b>: What should be? What is?</li><li><b>Compare</b>: Is there a difference?</li><li><b>Act</b>: One step in the right direction. Then from the beginning.</li></ol>
<p>CRD plus controller plus the knowledge of an expert, for example how to back up a PostgreSQL: that is called an <b>operator</b>.</p>
`
    },
    {
      heading: 'What makes a good loop',
      html: `
<ul><li><b>It looks at the state, not at the event.</b> Not "somebody has created a bar", but "there is a bar without a Deployment". Then it does not matter whether it slept in between.</li><li><b>Doing it twice does no harm</b> (idempotent). If everything is right, it does nothing.</li><li><b>It cleans up.</b> With an <code>ownerReference</code>, Kubernetes deletes the children together with the parent.</li></ul>
`
    },
    {
      heading: 'In real life',
      html: `
<p>Nobody runs a script every five seconds. Real controllers are usually written in <b>Go</b>, with the frameworks <b>Kubebuilder</b> or <b>Operator SDK</b>. They are told about changes at once (a "watch"), and run as a Deployment inside the cluster, with a service account of their own. But the inside is the same loop.</p>
`,
      tip: 'Before you write an operator: is there already one? For databases, certificates and messages there are good ones. And is it needed at all? If a Helm chart is enough (Chapter 18), take that.'
    }
  ],
  exercises: [
    {
      id: 'operators-crds-1',
      title: 'Teach the cluster a word',
      instructions: `<p>Write the CRD for opening hours yourself, in <code>hours-crd.yaml</code>:</p>
<ol><li>Group <code>harbour.example</code>, kind <code>OpeningHours</code>, plural <code>openinghours</code>, version <code>v1</code>, for one namespace each.</li><li><code>spec</code> has the fields <code>opens</code> and <code>closes</code>, both <code>integer</code> from 0 to 24, both required.</li><li>Apply it, then <code>sunday.yaml</code>. Then try <code>broken.yaml</code>: it must be refused.</li></ol>`,
      kind: 'ops',
      files: {
      'hours-crd.yaml': `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name:
spec:
`,
      'sunday.yaml': `apiVersion: harbour.example/v1
kind: OpeningHours
metadata: {name: sunday}
spec: {opens: 9, closes: 17}
`,
      'broken.yaml': `apiVersion: harbour.example/v1
kind: OpeningHours
metadata: {name: party}
spec: {opens: 20, closes: 27}
`
    },
      open: ["hours-crd.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'The cluster knows the new word', f: function (w, h) { return (!!w.k8s.kinds.OpeningHours); } },
      { t: 'Sunday is entered', f: function (w, h) { return (h.obj('OpeningHours', 'sunday').spec.opens === 9); } },
      { t: '27 o\'clock does not exist', f: function (w, h) { return (w.log.some(l => /broken\.yaml/.test(l.line) && /less than or equal to 24/.test(l.out)) && !h.obj('OpeningHours', 'party')); } }
    ],
      solution: { files: {
      'hours-crd.yaml': `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: openinghours.harbour.example
spec:
  group: harbour.example
  scope: Namespaced
  names:
    plural: openinghours
    singular: openinghours
    kind: OpeningHours
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [opens, closes]
              properties:
                opens: {type: integer, minimum: 0, maximum: 24}
                closes: {type: integer, minimum: 0, maximum: 24}
`
    }, run: `kubectl apply -f hours-crd.yaml
kubectl apply -f sunday.yaml
kubectl apply -f broken.yaml
kubectl get openinghours` }
    }
  ],
  quiz: [
    { q: 'You have installed a CRD and created an object of the new kind. Nothing happens. Why?', options: ['The object is wrong', 'There is no controller that reads it and acts', 'CRDs only work in the cloud', 'The cluster must be restarted'], answer: 1, explain: 'A CRD is only a new form. Somebody has to work with it.' },
    { q: 'A controller was switched off for ten minutes. In this time, somebody deleted a Deployment. What does a good controller do after the start?', options: ['Nothing, it missed the event', 'It sees that something is missing, and creates it', 'It reports an error', 'It deletes the parent object'], answer: 1, explain: 'It compares states. Missed events do no harm.' },
    { q: 'When is an operator of your own <b>not</b> worth it?', options: ['When a database must be backed up and restored automatically', 'When a few manifests with different values are enough', 'When the same expert steps come up again and again', 'When a new kind of object makes life easier for many teams'], answer: 1, explain: 'For that, Helm or Kustomize is simpler.' }
  ],
  project:
  {
    id: 'operators-crds-p',
    title: 'A loop that also cleans up',
    instructions: `<p>Extend the controller in <code>loop.sh</code>. Besides creating, it should:</p>
<ol><li>use the <b>version</b> from the CoffeeBar (<code>spec.version</code>) as the image <code>ghcr.io/harbour/web:VERSION</code>, and exchange it when it changes (<code>kubectl set image</code>). The container in the Deployment is called <code>web</code>.</li><li><b>clean up</b>: Deployments with the label <code>made-by=coffeebar</code> whose CoffeeBar no longer exists are deleted.</li></ol>
<p>Test with the commands: set <code>pier</code> to version <code>2.0.0</code>, delete <code>cb lighthouse</code>. The Deployment <code>till</code> has nothing to do with it, and must stay.</p>`,
    kind: 'ops',
    files: {
    'loop.sh': `for bar in $(kubectl get coffeebars -o jsonpath='{.items[*].metadata.name}'); do
  version=$(kubectl get coffeebar $bar -o jsonpath='{.spec.version}')
  if ! kubectl get deployment bar-$bar >/dev/null 2>&1; then
    kubectl create deployment bar-$bar --image=ghcr.io/harbour/web:$version
    kubectl label deployment bar-$bar made-by=coffeebar
  fi
  # 1. exchange the version
done
# 2. clean up
`,
    'bars.yaml': `apiVersion: harbour.example/v1
kind: CoffeeBar
metadata: {name: pier}
spec: {version: 1.5.0}
---
apiVersion: harbour.example/v1
kind: CoffeeBar
metadata: {name: lighthouse}
spec: {version: 1.5.0}
`,
    'coffeebar-crd.yaml': `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: {name: coffeebars.harbour.example}
spec:
  group: harbour.example
  scope: Namespaced
  names: {plural: coffeebars, singular: coffeebar, kind: CoffeeBar, shortNames: [cb]}
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                version: {type: string}
      additionalPrinterColumns:
        - {name: Version, type: string, jsonPath: .spec.version}
`
  },
    open: ["loop.sh"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['coffeebar-crd.yaml', 'bars.yaml', CAFE.k('till', 'ghcr.io/harbour/web:2.0.0')], settle: 5}; },
    goals: [
    { t: 'The pier has version 2.0.0, set by the loop', f: function (w, h) { return (!!w.ctl && h.obj('CoffeeBar', 'pier').spec.version === '2.0.0' && h.box('bar-pier').image === 'ghcr.io/harbour/web:2.0.0' && !h.ran(/^kubectl set image/)); } },
    { t: 'The lighthouse is gone, and its Deployment too', f: function (w, h) { return (!h.obj('CoffeeBar', 'lighthouse') && !h.obj('Deployment', 'bar-lighthouse') && !!w.ctl && !h.ran(/^kubectl delete deploy/)); } },
    { t: 'The till stays', f: function (w, h) { return (!!h.obj('Deployment', 'till')); }, keep: true }
  ],
    hint: '<code>for d in $(kubectl get deployments -l made-by=coffeebar -o jsonpath=\'{.items[*].metadata.name}\'); do</code>, and the name of the bar is <code>${d#bar-}</code>.',
    solution: { files: {
    'loop.sh': `for bar in $(kubectl get coffeebars -o jsonpath='{.items[*].metadata.name}'); do
  version=$(kubectl get coffeebar $bar -o jsonpath='{.spec.version}')
  if ! kubectl get deployment bar-$bar >/dev/null 2>&1; then
    kubectl create deployment bar-$bar --image=ghcr.io/harbour/web:$version
    kubectl label deployment bar-$bar made-by=coffeebar
  fi
  is=$(kubectl get deployment bar-$bar -o jsonpath='{.spec.template.spec.containers[0].image}')
  if [ "$is" != "ghcr.io/harbour/web:$version" ]; then
    kubectl set image deployment/bar-$bar web=ghcr.io/harbour/web:$version
  fi
done
for d in $(kubectl get deployments -l made-by=coffeebar -o jsonpath='{.items[*].metadata.name}'); do
  if ! kubectl get coffeebar \${d#bar-} >/dev/null 2>&1; then
    kubectl delete deployment $d
  fi
done
`
  }, run: `controller run loop.sh
sleep 12
kubectl patch cb pier --type=merge -p '{"spec":{"version":"2.0.0"}}'
kubectl delete cb lighthouse
sleep 12
controller logs
kubectl get deployments` }
  }
});
