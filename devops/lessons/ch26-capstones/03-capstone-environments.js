window.LESSONS.push({
  id: 'capstone-environments',
  title: 'Three environments from code',
  summary: 'Test, staging and production: equal where they should be equal, and different only in four lines.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p>At the moment, there is one environment, clicked together by hand. The team wants three, and wants to be able to build a fourth in ten minutes.</p>
<p><b>It is finished when:</b></p>
<ol><li>a module <code>cafe</code> describes a complete environment: network, server, database;</li><li><code>test</code>, <code>staging</code> and <code>prod</code> differ only in a small file each;</li><li>each environment has its <b>own</b> state, in the bucket with a lock;</li><li>production is protected against deleting the database;</li><li>a pull request shows the plan, and the merge applies it.</li></ol>
`
    },
    {
      heading: 'Decisions you make',
      html: `
<ul><li><b>Folders instead of workspaces</b>: <code>envs/test</code>, <code>envs/staging</code>, <code>envs/prod</code>, each with its own backend. You see at once where you are, and a mistake in one does not reach the others.</li><li><b>What is a variable?</b> Only what really differs: name, size, number of servers, days of backups. Everything else is fixed in the module. A module with 40 variables is not a module, but a detour.</li><li><b>What is common?</b> The bucket for the state. It is created once, before everything else.</li></ul>
<div class="home-box"><b>In a real cloud</b><p>With a free account and a <b>budget alarm set beforehand</b>, the same structure works with the provider of your choice. Delete everything the same evening. $ tofu -chdir=envs/test apply $ tofu -chdir=envs/test destroy</p></div>
`,
      tip: 'Build production last, but design for it first. What is protected there (<code>prevent_destroy</code>, backups) belongs in the module from the beginning, not in a note.'
    }
  ],
  exercises: [
    {
      id: 'capstone-environments-1',
      title: 'Milestone 1: the module and the test environment',
      instructions: `<p>Write <code>modules/cafe/main.tf</code> and use it in <code>envs/test</code>.</p>
<ol><li>Inputs: <code>env</code> (string), <code>servers</code> (number, default 1), <code>size</code> (default <code>small</code>), <code>backup_days</code> (default 1).</li><li>Contents: a network <code>cafe-ENV</code> with <code>10.0.0.0/16</code>; a subnet; <code>servers</code> servers <code>web-ENV-0</code>, <code>web-ENV-1</code> … (<code>img-ubuntu-2604</code>); a database <code>orders-ENV</code> (postgres 18) with <code>backup_days</code>.</li><li>All of them carry the tag <code>env</code>. An output <code>servers</code> lists the names.</li><li><code>envs/test/main.tf</code> calls it. State: bucket <code>cafe-state</code>, key <code>test.tfstate</code>. Apply it: <code>cd envs/test</code>, or <code>tofu -chdir=envs/test …</code></li></ol>`,
      kind: 'ops',
      files: {
      'modules/cafe/main.tf': `terraform {
  required_providers {
    harbour = {
      source = "harbour-cloud/harbour"
    }
  }
}

`,
      'envs/test/main.tf': `terraform {
  backend "s3" {
    bucket       = "cafe-state"
    key          = "test.tfstate"
    region       = "north-1"
    use_lockfile = true
  }

  required_providers {
    harbour = {
      source  = "harbour-cloud/harbour"
      version = "~> 2.4"
    }
  }
}

`
    },
      open: ["modules/cafe/main.tf","envs/test/main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_bucket', id: 'bkt-state', attrs: { name: 'cafe-state', versioning: true } }]}; },
      goals: [
      { t: 'Network, server and database are there', f: function (w, h) { return (h.cloud('harbour_network').some(n => n.name === 'cafe-test') && h.cloud('harbour_server').some(s => s.name === 'web-test-0') && h.cloud('harbour_database').some(d => d.name === 'orders-test' && d.backup_days === 1)); } },
      { t: 'The server stands in the subnet, and everything carries its tag', f: function (w, h) { return ((s => s.subnet_id && s.tags.env === 'test')(h.cloud('harbour_server')[0]) && h.cloud('harbour_database')[0].tags.env === 'test'); } },
      { t: 'It is a real module: with inputs, defaults and an output', f: function (w, h) { return ((t => ['env', 'servers', 'size', 'backup_days'].every(v => t.includes('variable "' + v + '"')) && /output "servers"/.test(t))(h.file('modules/cafe/main.tf')) && /source\s*=\s*"\.\.\/\.\.\/modules\/cafe"/.test(h.file('envs/test/main.tf'))); } },
      { t: 'The code is tidy', f: function (w, h) { return (h.sh('tofu fmt -check -recursive').code === 0 && h.cloud('harbour_server').length > 0); } }
    ],
      solution: { files: {
      'modules/cafe/main.tf': `terraform {
  required_providers {
    harbour = {
      source = "harbour-cloud/harbour"
    }
  }
}

variable "env" {
  type = string
}

variable "servers" {
  type    = number
  default = 1
}

variable "size" {
  type    = string
  default = "small"
}

variable "backup_days" {
  type    = number
  default = 1
}

locals {
  tags = { env = var.env }
}

resource "harbour_network" "main" {
  name = "cafe-\${var.env}"
  cidr = "10.0.0.0/16"
  tags = local.tags
}

resource "harbour_subnet" "main" {
  name       = "cafe-\${var.env}"
  network_id = harbour_network.main.id
  cidr       = "10.0.1.0/24"
  tags       = local.tags
}

resource "harbour_server" "web" {
  count     = var.servers
  name      = "web-\${var.env}-\${count.index}"
  size      = var.size
  image     = "img-ubuntu-2604"
  subnet_id = harbour_subnet.main.id
  tags      = local.tags
}

resource "harbour_database" "orders" {
  name        = "orders-\${var.env}"
  engine      = "postgres"
  version     = "18"
  size        = var.size
  backup_days = var.backup_days
  subnet_id   = harbour_subnet.main.id
  tags        = local.tags

  lifecycle {
    prevent_destroy = true
  }
}

output "servers" {
  value = harbour_server.web[*].name
}
`,
      'envs/test/main.tf': `terraform {
  backend "s3" {
    bucket       = "cafe-state"
    key          = "test.tfstate"
    region       = "north-1"
    use_lockfile = true
  }

  required_providers {
    harbour = {
      source  = "harbour-cloud/harbour"
      version = "~> 2.4"
    }
  }
}

module "cafe" {
  source = "../../modules/cafe"
  env    = "test"
}
`
    }, run: `tofu fmt -recursive
tofu -chdir=envs/test init
tofu -chdir=envs/test plan
tofu -chdir=envs/test apply -auto-approve
harbour server list` }
    }
  ],
  quiz: [
    { q: 'Why does each environment have its own state?', options: ['States have a size limit', 'A mistake in test cannot touch production', 'The bucket requires it', 'So plans are more colourful'], answer: 1, explain: 'And two teams do not wait for the same lock.' },
    { q: 'Which of these should be a variable of the module?', options: ['The version of PostgreSQL, different in each environment', 'The number of servers', 'The name of the module', 'Whether there are backups at all'], answer: 1, explain: 'Versions should be equal everywhere, otherwise test proves nothing. And "no backups" should not even be possible.' },
    { q: 'What is <code>prevent_destroy</code> good for?', options: ['It makes backups', 'A plan that would delete this resource stops with an error', 'It hides the resource', 'It prevents changes to the size'], answer: 1, explain: 'It protects against your own mistakes, not against somebody with the console. So backups in addition.' }
  ],
  project:
  {
    id: 'capstone-environments-p',
    title: 'Three environments, one pipeline',
    instructions: `<p><code>modules/cafe</code> and <code>envs/test</code> are finished (and in Git). Go on:</p>
<ol><li><code>envs/staging</code>: 1 server <code>small</code>, backups 7 days. <code>envs/prod</code>: 3 servers <code>medium</code>, backups 30 days. Each with its own state (<code>staging.tfstate</code>, <code>prod.tfstate</code>).</li><li><code>.github/workflows/infra.yml</code>: for <code>pull_request</code> and pushes to <code>main</code>, with a <b>matrix</b> over <code>test</code>, <code>staging</code>, <code>prod</code>: <code>tofu -chdir=envs/\${{ matrix.env }} init</code>, <code>validate</code>, <code>plan -out=tfplan</code>. Only for <code>push</code>: <code>apply tfplan</code>.</li><li>Bring it in through a pull request. During the pull request, nothing may be built!</li><li>After the merge, all three environments are there.</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/infra.yml': `
`
  },
    open: [".github/workflows/infra.yml","envs/test/main.tf","modules/cafe/main.tf"],
    boards: ["hub","cloud"],
    world: function () { return {cwd: 'cafe', cloud: [{ type: 'harbour_bucket', id: 'bkt-state', attrs: { name: 'cafe-state', versioning: true } }], hub: {}, git: { user: 'maya', log: [['The module, and the test environment', (function () { var H = 'terraform {\n  required_providers {\n    harbour = {\n      source = "harbour-cloud/harbour"\n    }\n  }\n}\n\n', v = function (n, t, d) { return 'variable "' + n + '" {\n' + (d === undefined ? '  type = ' + t : '  type    = ' + t + '\n  default = ' + d) + '\n}\n\n'; }; return { '.gitignore': '.terraform/\n*.tfstate*\ntfplan\n', 'envs/test/main.tf': 'terraform {\n  backend "s3" {\n    bucket       = "cafe-state"\n    key          = "test.tfstate"\n    region       = "north-1"\n    use_lockfile = true\n  }\n\n  required_providers {\n    harbour = {\n      source  = "harbour-cloud/harbour"\n      version = "~> 2.4"\n    }\n  }\n}\n\nmodule "cafe" {\n  source = "../../modules/cafe"\n  env    = "test"\n}\n', 'modules/cafe/main.tf': H + v('env', 'string') + v('servers', 'number', 1) + v('size', 'string', '"small"') + v('backup_days', 'number', 1) + 'locals {\n  tags = { env = var.env }\n}\n\nresource "harbour_network" "main" {\n  name = "cafe-${var.env}"\n  cidr = "10.0.0.0/16"\n  tags = local.tags\n}\n\nresource "harbour_subnet" "main" {\n  name       = "cafe-${var.env}"\n  network_id = harbour_network.main.id\n  cidr       = "10.0.1.0/24"\n  tags       = local.tags\n}\n\nresource "harbour_server" "web" {\n  count     = var.servers\n  name      = "web-${var.env}-${count.index}"\n  size      = var.size\n  image     = "img-ubuntu-2604"\n  subnet_id = harbour_subnet.main.id\n  tags      = local.tags\n}\n\nresource "harbour_database" "orders" {\n  name        = "orders-${var.env}"\n  engine      = "postgres"\n  version     = "18"\n  size        = var.size\n  backup_days = var.backup_days\n  subnet_id   = harbour_subnet.main.id\n  tags        = local.tags\n\n  lifecycle {\n    prevent_destroy = true\n  }\n}\n\noutput "servers" {\n  value = harbour_server.web[*].name\n}\n' }; })()]] }}; },
    goals: [
    { t: 'The pull request was only planned, for all three', f: function (w, h) { return ((r => r && r.conclusion === 'success' && r.jobs.length >= 3 && r.jobs.every(j => !/Apply complete/.test(j.steps.map(s => s.log).join(''))))(w.hub.runs.filter(r => r.event === 'pull_request')[0])); } },
    { t: 'After the merge, all three environments are there', f: function (w, h) { return (['test', 'staging', 'prod'].every(e => h.cloud('harbour_network').some(n => n.name === 'cafe-' + e))); } },
    { t: 'Production: three medium servers, backups for 30 days', f: function (w, h) { return (h.cloud('harbour_server').filter(s => /^web-prod/.test(s.name) && s.size === 'medium').length === 3 && h.cloud('harbour_database').some(d => d.name === 'orders-prod' && d.backup_days === 30)); } },
    { t: 'Staging is small, with 7 days', f: function (w, h) { return (h.cloud('harbour_server').filter(s => /^web-staging/.test(s.name)).length === 1 && h.cloud('harbour_database').some(d => d.name === 'orders-staging' && d.backup_days === 7)); } },
    { t: 'Three states of their own', f: function (w, h) { return (['staging', 'prod'].every(e => h.file('envs/' + e + '/main.tf').includes(e + '.tfstate')) && /matrix/.test(h.file('.github/workflows/infra.yml'))); } }
  ],
    solution: { files: {
    '.github/workflows/infra.yml': `name: infra
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  tofu:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        env: [test, staging, prod]
    concurrency: infra-\${{ matrix.env }}
    steps:
      - uses: actions/checkout@v6
      - uses: opentofu/setup-opentofu@v2
      - run: tofu -chdir=envs/\${{ matrix.env }} init
      - run: tofu -chdir=envs/\${{ matrix.env }} validate
      - run: tofu -chdir=envs/\${{ matrix.env }} plan -out=tfplan
      - if: github.event_name == 'push'
        run: tofu -chdir=envs/\${{ matrix.env }} apply tfplan
`
  }, run: `git switch -c environments
mkdir -p envs/staging envs/prod
sed 's/test.tfstate/staging.tfstate/; s/env    = "test"/env    = "staging"\\n  backup_days = 7/' envs/test/main.tf > envs/staging/main.tf
sed 's/test.tfstate/prod.tfstate/; s/env    = "test"/env    = "prod"\\n  servers = 3\\n  size = "medium"\\n  backup_days = 30/' envs/test/main.tf > envs/prod/main.tf
tofu fmt -recursive
git add -A
git commit -m "Staging and production"
git push -u origin environments
gh pr create --title "Three environments" --body "The plans are in the checks"
gh pr checks
harbour server list
gh pr merge 1 --squash
gh run list
harbour server list` }
  }
});
