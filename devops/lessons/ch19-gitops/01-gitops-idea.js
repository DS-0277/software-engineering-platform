window.LESSONS.push({
  id: 'gitops-idea',
  title: 'The GitOps idea',
  summary: 'One ledger in which everything stands. Nobody carries things into the cluster any more; it fetches them itself.',
  sections: [
    {
      heading: 'Who actually changed that?',
      html: `
<p>On Monday, five copies of the API are running. The file in Git says three. Somebody typed <code>kubectl scale</code> on Friday, during the rush. Was that good? Should it stay? Nobody knows. The cluster and the description have moved apart: that is called <b>drift</b>.</p>
`
    },
    {
      heading: 'Four rules',
      html: `
<p>GitOps is a way of working with four rules:</p>
<ol><li><b>Described</b>: The complete desired state stands in files.</li><li><b>Kept with a history</b>: The files are in Git. Every change has a who, a when and a why.</li><li><b>Fetched</b>: A program <b>in the cluster</b> gets the state itself.</li><li><b>Always compared</b>: It keeps checking and brings the cluster back to what is written.</li></ol>
<p>You already know the fourth rule: it is the control loop of Kubernetes, with Git as the desired state.</p>
`
    },
    {
      heading: 'Pushing or fetching',
      html: `
<div class="tbl"><table><tr><th></th><th>Pipeline pushes (Ch. 7)</th><th>Cluster fetches</th></tr><tr><td>Who has the key to the cluster?</td><td>The pipeline, so outside</td><td>Nobody outside</td></tr><tr><td>Somebody changes something by hand</td><td>It stays until the next release</td><td>It is noticed, and undone</td></tr><tr><td>A new cluster</td><td>Run all pipelines again</td><td>Point it to Git, wait</td></tr><tr><td>Going back</td><td>Run an old pipeline</td><td><code>git revert</code></td></tr><tr><td>Seeing what is running</td><td>Look into the cluster</td><td>Look into Git</td></tr></table></div>
<p>The pipeline does not disappear. It still tests and builds the image. Only the last step is different: instead of <code>kubectl apply</code>, it writes the <b>new version number into Git</b>.</p>
`,
      tip: 'A pipeline with the master key to the cluster is a popular target. With fetching, there is no such key. That alone is a good reason.'
    }
  ],
  exercises: [
    {
      id: 'gitops-idea-1',
      title: 'Find the drift',
      instructions: `<p>Somebody has worked by hand in this cluster. In the folder <code>k8s/</code>, you find what should be there.</p>
<ol><li><code>kubectl diff -f k8s/</code> shows the differences. There are <b>two</b>.</li><li>Write into <code>drift.txt</code> what is different (two lines).</li><li>Bring the cluster back to what is written.</li></ol>`,
      kind: 'ops',
      files: {
      'drift.txt': `
`
    },
      open: ["drift.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'k8s/web.yaml': 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n        - name: web\n          image: ghcr.io/harbour/web:1.5.0\n', 'k8s/settings.yaml': 'apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: settings\ndata:\n  greeting: Welcome\n' }), hub: {}, cluster: { nodes: 3 }}; },
      run: `kubectl apply -f k8s/
kubectl scale deployment web --replicas=5
kubectl patch configmap settings --type=merge -p '{"data":{"greeting":"Hi"}}'
sleep 10`,
      goals: [
      { t: 'You compared with Git', f: function (w, h) { return (h.tried(/kubectl diff/)); } },
      { t: 'Both differences are written down', f: function (w, h) { return (/repl|cop|5/i.test(h.file('drift.txt')) && /greeting|settings/i.test(h.file('drift.txt'))); } },
      { t: 'The cluster matches the files again', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 3 && h.obj('ConfigMap', 'settings').data.greeting === 'Welcome'); } }
    ],
      solution: { run: `kubectl diff -f k8s/
printf 'replicas of web: 5 instead of 3\\ngreeting in settings: Hi instead of Welcome\\n' > drift.txt
kubectl apply -f k8s/
kubectl diff -f k8s/` }
    },
    {
      id: 'gitops-idea-2',
      title: 'Pushing or fetching?',
      instructions: `<p>To which way does each statement belong?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Pushing', 'Fetching', 'Both'],
      items: [
      { text: 'The pipeline needs access data for the cluster', bucket: 'Pushing', why: 'Whoever breaks into the pipeline gets the cluster too.' },
      { text: 'A change by hand stays unnoticed until the next release', bucket: 'Pushing', why: 'Nobody compares in between.' },
      { text: 'A deleted Service is back after a minute', bucket: 'Fetching', why: 'The controller compares all the time.' },
      { text: 'Going back means git revert', bucket: 'Fetching', why: 'The state follows Git.' },
      { text: 'Tests run before the merge', bucket: 'Both', why: 'The pipeline still tests and builds.' },
      { text: 'The image is built once', bucket: 'Both', why: 'That has nothing to do with how it gets into the cluster.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is drift?', options: ['A slow network', 'The cluster and its description in Git have moved apart', 'A failed rollout', 'An outdated image'], answer: 1, explain: 'Usually because of a quick change by hand.' },
    { q: 'What does a pipeline do last when a team works with GitOps?', options: ['<code>kubectl apply</code> in production', 'It writes the new image version into the Git repository', 'It restarts the cluster', 'Nothing, there is no pipeline any more'], answer: 1, explain: 'The rest is done by the controller in the cluster.' },
    { q: 'How do you turn back a bad release with GitOps?', options: ['With <code>kubectl rollout undo</code>', 'With a new image', 'With <code>git revert</code> in the repository', 'By deleting the pods'], answer: 2, explain: 'An undo in the cluster would be drift, and would be corrected again.' }
  ],
  project:
  {
    id: 'gitops-idea-p',
    title: 'What changes for us?',
    instructions: `<p>Your team releases with a pipeline that has a master key. Write a proposal of one page for the change to GitOps.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What annoys us today?', placeholder: 'Two or three real examples', rows: 4 }, { label: 'What changes for a developer?', placeholder: 'From the merge to the running version', rows: 4 }, { label: 'What happens in an emergency at night?', placeholder: 'May one still use kubectl?', rows: 4 }, { label: 'First step', placeholder: 'Small, and reversible', rows: 4 }],
    checklist: ['It says who may merge into the repository of the cluster', 'The way of emergencies is allowed, and leads back into Git'],
    model: `<p><b>What annoys us:</b> Last week, five copies were running instead of three, and nobody knew why. The pipeline has cluster-admin, and 14 people can change the pipeline. Setting up the test cluster again took two days.</p>
<p><b>For a developer:</b> Merge as before. The pipeline tests, builds the image, and opens a pull request in the repository <code>cafe-deploy</code> with the new version number. For the test environment, it is merged automatically, for production by a second person. Two minutes later it is running.</p>
<p><b>At night:</b> <code>kubectl</code> remains allowed for people on call. Self-healing can be switched off for one application. The next morning, the change must be in Git, otherwise it is undone.</p>
<p><b>First step:</b> Only the website, only the test environment, for two weeks. If we do not like it, we switch off the controller, and everything keeps running as it is.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
