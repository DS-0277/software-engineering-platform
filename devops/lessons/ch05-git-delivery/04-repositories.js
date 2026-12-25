window.LESSONS.push({
  id: 'repositories',
  title: 'One repository or many',
  summary: 'What a monorepo and many small repositories each do to builds, ownership and releases.',
  sections: [
    {
      heading: 'The question',
      html: `
<p>Harbour Café has a website, an API, a worker and its infrastructure code. Should they live in <b>one</b> repository (a <b>monorepo</b>) or in four (<b>polyrepo</b>)? Both work. Each one makes some things easy and other things hard, so you choose which problems you would rather have.</p>
`
    },
    {
      heading: 'What a monorepo makes easy, and what it needs',
      html: `
<p>A change that touches the API <b>and</b> the website is one pull request, reviewed and released together. Everybody sees all the code, and shared tools are updated once.</p>
<p>In return, the pipeline must become clever. It should test only what a change <b>touches</b>, otherwise a new comma on the website runs the tests of everything. GitHub Actions can start a workflow only for certain paths, and tools such as Nx, Turborepo or Bazel know which parts depend on which. Ownership also needs care, which is what CODEOWNERS is for.</p>
`
    },
    {
      heading: 'What many repositories make easy, and what they need',
      html: `
<p>Every team has its own small world: its own pipeline, rules and rhythm. A build is quick, because there is little to build.</p>
<p>In return, a change across three services becomes three pull requests, merged in the right order. Shared code must be published as a package with versions. And the same pipeline file is copied twenty times, until you build shared workflows (lesson 6.5).</p>
`
    },
    {
      heading: 'How to decide',
      html: `
<ul><li>Do the parts change <b>together</b> most of the time? One repository.</li><li>Are they owned by different teams with different rhythms? Several.</li><li>Is the team small? One repository. Do not pay for a separation you do not need.</li><li>A frequent mix: one repository for the app, and a separate one for the <b>deployed state</b>. You will see why in Chapter 19.</li></ul>
`,
      tip: 'Count, in the last twenty changes, how many needed pull requests in more than one repository. If it is more than a quarter, those repositories belong together.'
    }
  ],
  exercises: [
    {
      id: 'repositories-1',
      title: 'Which one makes it easy?',
      instructions: `<p>Put each situation under the arrangement that suits it better.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One repository', 'Many repositories'],
      items: [
      { text: 'One change renames a field in the API and in the website', bucket: 'One repository', why: 'One pull request, one review, never half done.' },
      { text: 'Four developers build one small product', bucket: 'One repository', why: 'Separation would only cost time.' },
      { text: 'Everybody should use the same version of a shared library', bucket: 'One repository', why: 'It is updated once, for all.' },
      { text: 'Forty teams release at very different times', bucket: 'Many repositories', why: 'Each team has its own pipeline and rhythm.' },
      { text: 'One part must be open source, the rest is private', bucket: 'Many repositories', why: 'Access is usually managed per repository.' },
      { text: 'An outside company works on one service only', bucket: 'Many repositories', why: 'It gets access to exactly that.' }
    ]
    },
    {
      id: 'repositories-2',
      title: 'Test only what changed',
      instructions: `<p>The café uses one repository. The API's tests start for <b>every</b> change, even for a typing mistake on the website. Change <code>.github/workflows/api.yml</code> so that the workflow runs only when something in <code>api/</code> or the workflow file itself changes. Then commit the ready change of the website and push both.</p>`,
      kind: 'ops',
      open: [".github/workflows/api.yml","web/index.html"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Start', { 'api/server.js': '// api\n', 'web/index.html': '<h1>Harbour Cafe</h1>\n', '.github/workflows/api.yml': 'name: api\non:\n  push:\n    branches: [main]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - run: test -f api/server.js\n' }]] }, hub: {}}; },
      goals: [
      { t: 'The workflow names the paths', f: function (w, h) { return ((function () { var p = ((h.yml('.github/workflows/api.yml')[0].on || {}).push || {}).paths || []; return p.some(function (x) { return /^api\/\*\*?$/.test(x); }) && p.some(function (x) { return /workflows/.test(x); }); })()); } },
      { t: 'A push that changes only the website starts no run', f: function (w, h) { return ((function () { var R = w.hub.repo, L = R.chain(R.refs.main); return L.some(function (c, i) { var b = L[i + 1]; if (!b) return false; var k = Object.keys(c.tree).filter(function (f) { return c.tree[f] !== b.tree[f]; }); return k.length && k.every(function (f) { return /^web\//.test(f); }) && !w.hub.runs.some(function (r) { return r.sha === c.id; }); }) && /paths/.test(R.commits[R.refs.main].tree['.github/workflows/api.yml']); })()); } }
    ],
      hint: '<code>paths:</code> stands beside <code>branches:</code> below <code>push:</code>, with a list such as <code>- "api/**"</code>. Push the workflow first, then change <code>web/index.html</code>, commit and push again.',
      solution: { files: {
      '.github/workflows/api.yml': `name: api
on:
  push:
    branches: [main]
    paths:
      - "api/**"
      - ".github/workflows/api.yml"
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: test -f api/server.js
`
    }, run: `git commit -am "Run the API tests only for API changes"
git push
echo "<p>Open from 7</p>" >> web/index.html
git commit -am "Show the opening hours"
git push
gh run list` }
    }
  ],
  quiz: [
    { q: 'What does a monorepo need more than anything else?', options: ['A faster internet connection', 'A pipeline that builds and tests only what a change touches', 'A second GitHub account', 'More branches'], answer: 1, explain: 'Without it, every small change waits for everything.' },
    { q: 'A change needs three pull requests in three repositories, every week. What does that suggest?', options: ['The team should write longer commit messages', 'These repositories belong together', 'The reviews are too strict', 'One repository should be deleted'], answer: 1, explain: 'Things that change together should live together.' },
    { q: 'Which is a real advantage of many repositories?', options: ['Shared code needs no versions', 'Changes across services are one step', 'Teams can release and set their rules independently', 'Everybody sees all the code'], answer: 2, explain: 'Independence is what you pay for with extra coordination.' }
  ],
  project:
  {
    id: 'repositories-p',
    title: 'Decide for the café',
    instructions: `<p>Harbour Café grows. There will be three teams: Shop (website and API), Kitchen (worker and a tablet app) and Platform (infrastructure and pipelines). Write a short decision, half a page at most.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The decision', placeholder: 'How many repositories, and what is in each?', rows: 4 }, { label: 'Two reasons', placeholder: 'Think of who changes what together', rows: 4 }, { label: 'One disadvantage you accept, and how you soften it', placeholder: 'Every choice has one', rows: 4 }, { label: 'When you would look at it again', placeholder: 'A sign, not a date', rows: 4 }],
    checklist: ['Each repository has one owner team', 'I named a disadvantage of my own choice', 'The sign to reconsider can be observed'],
    model: `<p><b>Decision:</b> three repositories. <code>shop</code> holds the website and the API, <code>kitchen</code> the worker and the tablet app, <code>platform</code> the infrastructure, shared workflows and the deployed state.</p>
<p><b>Reasons:</b> website and API change together almost every time, so they share one repository. Kitchen releases its tablet app only once a month and should not wait for Shop, or the other way round.</p>
<p><b>Disadvantage:</b> the format of an order is used by both Shop and Kitchen. We publish it as a small versioned package, and a contract test in both pipelines notices when they no longer fit.</p>
<p><b>Reconsider when</b> more than a quarter of the changes in a month need pull requests in both <code>shop</code> and <code>kitchen</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
