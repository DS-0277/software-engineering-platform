window.LESSONS.push({
  id: 'rolling-back',
  title: 'Rolling back and rolling forward',
  summary: 'When going back is safe, when it is not, and why you should practise it.',
  sections: [
    {
      heading: 'Ten minutes after the release',
      html: `
<p>The numbers look bad. There are two ways:</p>
<ul><li><b>Roll back:</b> put the last good version back. You know it works, because it worked an hour ago.</li><li><b>Roll forward:</b> repair the mistake quickly and release a new version.</li></ul>
<p>The first reaction should be: <b>back</b>. First help the guests, then look for the reason. A repair under pressure is written in a hurry, tested in a hurry, and often makes things worse.</p>
`
    },
    {
      heading: 'When going back is dangerous',
      html: `
<div class="tbl"><table><tr><th>Situation</th><th>Why</th></tr><tr><td>The new version changed the database so that the old one cannot read it</td><td>The old code fails</td></tr><tr><td>It has written data in a new form</td><td>The old code does not understand it</td></tr><tr><td>It has sent messages or emails</td><td>They cannot be called back</td></tr><tr><td>It repaired a security hole that is being used</td><td>Going back opens it again</td></tr></table></div>
<p>With expand and contract, the first two do not happen. In the other cases you roll <b>forward</b>, or switch only the broken part off with a flag.</p>
`
    },
    {
      heading: 'What makes going back easy',
      html: `
<ol><li>The old artifact is still there (lesson 7.1).</li><li>Going back is <b>the same pipeline</b> with an older version, not a secret art.</li><li>Everybody on call may do it, without asking.</li><li>It was practised.</li></ol>
`,
      tip: 'Measure how long your way back takes, from the decision to the last request with an error. If it is over five minutes, that is worth a week of work.'
    }
  ],
  exercises: [
    {
      id: 'rolling-back-1',
      title: 'Back to yesterday',
      instructions: `<p>Version <code>v1.5.0</code> went live and shows wrong prices. The workflow <code>deploy</code> starts by hand and takes the input <code>version</code>.</p>
<ol><li>Look at the releases and find the last good one.</li><li>Bring it back through the pipeline.</li><li>Then take the faulty change back in <code>main</code> as well (<code>git revert</code>), so that the next release does not bring it again.</li></ol>`,
      kind: 'ops',
      open: ["price.txt",".github/workflows/deploy.yml"],
      boards: ["hub","git"],
      world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Start', Object.assign({ 'price.txt': 'bun 3.20\n' }, CAFE.wf('name: deploy\non:\n  workflow_dispatch:\n    inputs:\n      version:\n        type: string\n        required: true\npermissions:\n  contents: read\njobs:\n  production:\n    runs-on: ubuntu-latest\n    environment: production\n    steps:\n      - uses: actions/checkout@v6\n        with:\n          ref: ${{ inputs.version }}\n      - run: |\n          echo "live: $(head -1 price.txt)"\n', 'deploy.yml'))], ['Add soup', { 'price.txt': 'bun 3.20\nsoup 7.50\n' }], ['Change the currency format', { 'price.txt': 'bun 320.00\nsoup 750.00\n' }]], tags: { 'v1.3.0': 0, 'v1.4.0': 1, 'v1.5.0': 2 } }, hub: { envs: { production: {} } }}; },
      run: `gh release create v1.3.0 --notes "First menu"
gh release create v1.4.0 --notes "Soup"
gh release create v1.5.0 --notes "New currency format"
gh workflow run deploy.yml -f version=v1.5.0`,
      goals: [
      { t: 'v1.4.0 is live again, through the pipeline', f: function (w, h) { return ((function () { var r = h.run(/^deploy$/); return r.conclusion === 'success' && (r.ev.inputs || {}).version === 'v1.4.0' && /live: bun 3\.20/.test(r.jobs.map(function (j) { return j.steps.map(function (s) { return s.log; }).join(''); }).join('')); })()); } },
      { t: 'main no longer has the wrong prices', f: function (w, h) { return (/bun 3\.20/.test(w.hub.repo.commits[w.hub.repo.refs.main].tree['price.txt']) && w.hub.repo.chain(w.hub.repo.refs.main).some(function (c) { return /^Revert/.test(c.msg); })); } },
      { t: 'The old tags were not moved', f: function (w, h) { return (w.hub.repo.commits[w.hub.repo.tags['v1.5.0'].id].msg === 'Change the currency format' && w.hub.runs.length > 1); } }
    ],
      hint: '<code>gh workflow run deploy.yml -f version=v1.4.0</code>, then <code>git revert --no-edit HEAD</code> and <code>git push</code>.',
      solution: { run: `gh release list
gh run view --log
gh workflow run deploy.yml -f version=v1.4.0
gh run view --log
git log --oneline
git revert --no-edit HEAD
git push` }
    }
  ],
  quiz: [
    { q: 'The new version shows mistakes, and the reason is not clear. What do you do first?', options: ['Search for the mistake until it is found', 'Go back to the last good version', 'Restart all servers', 'Wait for more complaints'], answer: 1, explain: 'The search is much more pleasant when no guest is waiting.' },
    { q: 'When should you <b>not</b> simply go back?', options: ['When it is late', 'When the release was large', 'When the new version closed a security hole that is being attacked', 'When the author is on holiday'], answer: 2, explain: 'Then repair forward, or switch the affected part off.' },
    { q: 'After a rollback, the next release brings the same mistake again. What was forgotten?', options: ['To restart the servers', 'To take the change back in main as well', 'To delete the old tag', 'To inform the guests'], answer: 1, explain: 'Production and <code>main</code> must tell the same story.' }
  ],
  project:
  {
    id: 'rolling-back-p',
    title: 'A fire drill',
    instructions: `<p>Plan an exercise: on a quiet morning, the café's team rolls production back to the previous version and forward again.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What has to be checked beforehand?', placeholder: 'Artifact, database, announcement', rows: 4 }, { label: 'The steps, with the person who does each', placeholder: 'At most seven', rows: 4 }, { label: 'What do you measure?', placeholder: 'Times, and what the guests noticed', rows: 4 }, { label: 'When do you stop the exercise?', placeholder: 'A clear sign', rows: 4 }],
    checklist: ['Someone does it who has not done it before', 'The time from the decision to the end is measured', 'There is a moment to write down what was difficult'],
    model: `<p><b>Beforehand:</b> the image of the previous version is still in the registry, the last database change fits both versions, and the team knows the date.</p>
<p><b>Steps:</b> 1. Kim says "go", the clock starts. 2. Lee, for the first time, starts the workflow with the older version. 3. Sam watches errors and orders. 4. Lee confirms the version on the website. 5. Clock stops. 6. The same way forward again. 7. Fifteen minutes of notes.</p>
<p><b>Measured:</b> time to the decision, time until the old version was everywhere, failed requests.</p>
<p><b>We stop</b> when more than 1 percent of the requests fail for longer than a minute, or when anyone says "stop".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
