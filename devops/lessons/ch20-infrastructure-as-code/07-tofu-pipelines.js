window.LESSONS.push({
  id: 'tofu-pipelines',
  title: 'Environments and pipelines',
  summary: 'Three harbours, one blueprint, and nobody applies anything from their own laptop.',
  sections: [
    {
      heading: 'Separate, so that a mistake stays small',
      html: `
<p>Test and production should share the <b>description</b>, but not the <b>state</b>. If a plan for test goes wrong, production must not even be in reach.</p>
<p>Each folder has its own backend key, and ideally its own account in the cloud. <b>Workspaces</b> (<code>tofu workspace new test</code>) also separate the state, but not the rights or the code. One forgets too easily in which one one is. For production and test, folders are the safer choice.</p>
`,
      examples: [
        { caption: 'One folder per environment', noRun: true, lang: 'text', code: `modules/cafe/            everything the café needs
envs/test/main.tf        module "cafe" { source = "../../modules/cafe", size = "small" }
envs/prod/main.tf        module "cafe" { source = "../../modules/cafe", size = "large" }` }
      ]
    },
    {
      heading: 'The way through the pipeline',
      html: `
<ol><li><b>Pull request</b>: format, validate, <code>plan</code>. The plan is written as a comment.</li><li><b>Review</b>: people read the code <b>and</b> the plan.</li><li><b>Merge</b>: exactly this plan is applied.</li><li><b>At night</b>: <code>tofu plan -detailed-exitcode</code>. Code 0 means nothing, <b>2 means drift</b>: somebody has changed something by hand.</li></ol>
<p>The pipeline gets its rights by OIDC (lesson 6.7): for pull requests only for reading, for <code>apply</code> only from <code>main</code>.</p>
`,
      tip: 'Watch out for plans on pull requests from strangers: a plan already runs code (providers, data sources). So let people from outside your team wait for an approval.'
    }
  ],
  exercises: [
    {
      id: 'tofu-pipelines-1',
      title: 'A plan on each pull request',
      instructions: `<p>The workflow <code>.github/workflows/infra.yml</code> already applies on <code>main</code>. Add the first half:</p>
<ol><li>A second trigger: <code>pull_request</code>.</li><li>Checks: <code>tofu fmt -check</code> and <code>tofu validate</code> after <code>init</code>.</li><li><code>tofu apply</code> only if <code>github.event_name == 'push'</code>.</li><li>For a pull request: write the plan into a comment with <code>gh pr comment</code>. The number is <code>\${{ github.event.pull_request.number }}</code>. It needs <code>pull-requests: write</code> and <code>GH_TOKEN</code>.</li></ol>
<p>Then change the size of the server to <code>medium</code> on a branch, open a pull request, read the comment (<code>gh pr view 1 --comments</code>), merge it.</p>`,
      kind: 'ops',
      open: [".github/workflows/infra.yml","main.tf"],
      boards: ["hub","cloud"],
      world: function () { return {cwd: 'cafe', cloud: [{ type: 'harbour_bucket', id: 'bkt-state', attrs: { name: 'cafe-state', versioning: true } }], hub: {}, git: { user: 'maya', log: [['Describe the server', { 'versions.tf': 'terraform {\n  backend "s3" {\n    bucket       = "cafe-state"\n    key          = "prod.tfstate"\n    region       = "north-1"\n    use_lockfile = true\n  }\n\n  required_providers {\n    harbour = {\n      source  = "harbour-cloud/harbour"\n      version = "~> 2.4"\n    }\n  }\n}\n', 'main.tf': 'resource "harbour_server" "api" {\n  name  = "api"\n  size  = "small"\n  image = "img-ubuntu-2604"\n}\n', '.gitignore': '.terraform/\n*.tfstate*\ntfplan\n', '.github/workflows/infra.yml': 'name: infra\non:\n  push:\n    branches: [main]\npermissions:\n  contents: read\njobs:\n  tofu:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: opentofu/setup-opentofu@v2\n      - run: tofu init\n      - run: tofu plan -out=tfplan\n      - run: tofu apply tfplan\n' }]] }}; },
      goals: [
      { t: 'The pull request was checked, and nothing was applied', f: function (w, h) { return ((r => r && r.conclusion === 'success' && r.sha !== w.hub.repo.refs.main && w.hub.runs.length > 1)(w.hub.runs.filter(r => r.event === 'pull_request')[0])); } },
      { t: 'The plan stands in the pull request', f: function (w, h) { return (w.hub.prs[0].comments.some(c => /harbour_server/.test(c.text))); } },
      { t: 'After the merge, the server has the new size', f: function (w, h) { return (h.cloud('harbour_server').some(s => s.name === 'api' && s.size === 'medium')); } }
    ],
      solution: { files: {
      '.github/workflows/infra.yml': `name: infra
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
  pull-requests: write
jobs:
  tofu:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: opentofu/setup-opentofu@v2
      - run: tofu init
      - run: tofu fmt -check
      - run: tofu validate
      - run: tofu plan -out=tfplan
      - if: github.event_name == 'pull_request'
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          tofu show tfplan > plan.txt
          gh pr comment \${{ github.event.pull_request.number }} --body-file plan.txt
      - if: github.event_name == 'push'
        run: tofu apply tfplan
`
    }, run: `git switch -c bigger-server
sed -i 's/"small"/"medium"/' main.tf
git add -A
git commit -m "Plan on pull requests, bigger server"
git push -u origin bigger-server
gh pr create --title "Bigger server" --body "Lunch is too slow"
sleep 60
gh pr view 1 --comments
gh pr merge 1 --squash
sleep 60
harbour server list` }
    }
  ],
  quiz: [
    { q: 'Why should test and production have separate states?', options: ['So the files are smaller', 'So a mistake in test cannot reach production at all', 'OpenTofu allows only ten resources per state', 'For different colours in the plan'], answer: 1, explain: 'Separate accounts in the cloud separate them even better.' },
    { q: 'What does the exit code 2 of <code>tofu plan -detailed-exitcode</code> mean?', options: ['An error', 'Everything is the same', 'There are differences', 'No permission'], answer: 2, explain: 'If the code has not changed, that is drift.' },
    { q: 'Which plan should be applied after the merge?', options: ['A new one that nobody has seen', 'The one that was saved and reviewed, or the pipeline stops if it is out of date', 'None, <code>apply</code> is enough', 'That of the test environment'], answer: 1, explain: 'OpenTofu refuses a saved plan if the state has changed since then.' }
  ],
  project:
  {
    id: 'tofu-pipelines-p',
    title: 'The night watch',
    instructions: `<p>Somebody has "just quickly" changed something by hand in production. Write <code>night.sh</code>, which notices this:</p>
<ol><li><code>tofu plan -detailed-exitcode &gt; plan.txt</code>, and look at the exit code.</li><li>Code 0: prints <code>all quiet</code>. Code 2: prints <code>DRIFT</code>, and the lines of the plan with <code>~</code>. Then the script itself ends with 1, so that the pipeline turns red.</li><li>Try it out. Then decide: the size <code>large</code> was a good idea because of the many guests. Take it into the <b>code</b>. Then the script must be quiet.</li></ol>`,
    kind: 'ops',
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
    'main.tf': `resource "harbour_server" "api" {
  name  = "api"
  size  = "medium"
  image = "img-ubuntu-2604"
}
`,
    'night.sh': `#!/bin/bash
tofu plan -detailed-exitcode > plan.txt
code=$?
`
  },
    open: ["night.sh","main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    run: `tofu init
tofu apply -auto-approve
harbour server update api --size large`,
    goals: [
    { t: 'The script noticed the drift', f: function (w, h) { return (w.log.some(l => /night\.sh/.test(l.line) && /DRIFT/.test(l.out) && l.code === 1)); } },
    { t: 'The good idea is in the code', f: function (w, h) { return (/size\s*=\s*"large"/.test(h.file('main.tf')) && h.cloud('harbour_server')[0].size === 'large'); } },
    { t: 'Now all is quiet', f: function (w, h) { return (/all quiet/.test(h.sh('bash night.sh').out) && h.sh('bash night.sh').code === 0); } }
  ],
    solution: { files: {
    'night.sh': `#!/bin/bash
tofu plan -detailed-exitcode > plan.txt
code=$?
if [ $code -eq 2 ]; then
  echo "DRIFT"
  grep '~' plan.txt
  exit 1
fi
echo "all quiet"
`
  }, run: `bash night.sh
sed -i 's/"medium"/"large"/' main.tf
tofu apply -auto-approve
bash night.sh` }
  }
});
