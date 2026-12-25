/* Consoles inside the lessons of chapter 20 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('plan-and-apply-bench', {
    text: `<p>In <code>main.tf</code>, there is a network with a subnet. On the right, you see your cloud account, still empty.</p>
<ol><li><code>tofu init</code>, <code>tofu plan</code>. Read it: how many things would come into being?</li><li><code>tofu apply -auto-approve</code> (the console cannot answer "yes" for you).</li><li>Run the same command again. What happens?</li><li>Add a server <code>api</code> (size <code>small</code>, image <code>img-ubuntu-2604</code>) in this subnet. Plan and apply it.</li><li>Change the size to <code>medium</code>. Which sign does the plan show now?</li></ol>
<p>\`\`<code> resource "harbour_server" "api" {   name      = "api"   size      = "small"   image     = "img-ubuntu-2604"   subnet_id = harbour_subnet.main.id } </code>\`\`</p>`,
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
      'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_subnet" "main" {
  name       = "servers"
  network_id = harbour_network.main.id
  cidr       = "10.20.1.0/24"
}
`
    },
    open: ["main.tf","versions.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
      { t: 'Network and subnet exist', f: function (w, h) { return (h.cloud('harbour_network').length === 1 && h.cloud('harbour_subnet').length === 1); } },
      { t: 'The second run changed nothing', f: function (w, h) { return (h.saw(/No changes\./)); } },
      { t: 'The server is in the subnet', f: function (w, h) { return (h.cloud('harbour_server').some(s => s.name === 'api' && s.subnet_id === h.cloud('harbour_subnet')[0].id)); } },
      { t: 'It was enlarged, not replaced', f: function (w, h) { return (h.cloud('harbour_server').some(s => s.name === 'api' && s.size === 'medium') && h.saw(/update in-place/)); } }
    ],
    solution: { run: `tofu init
tofu plan
tofu apply -auto-approve
tofu apply -auto-approve
cat >> main.tf <<'X'

resource "harbour_server" "api" {
  name      = "api"
  size      = "small"
  image     = "img-ubuntu-2604"
  subnet_id = harbour_subnet.main.id
}
X
tofu apply -auto-approve
sed -i 's/"small"/"medium"/' main.tf
tofu plan
tofu apply -auto-approve` }
  });

  OPSUI.lab('expression-bench', {
    text: `<p><code>tofu console</code> calculates expressions. In this console, it works through a pipe: <code>echo 'EXPRESSION' | tofu console</code>. (Run <code>tofu init</code> first.)</p>
<p>Find expressions for these four things. <code>var.orders</code>, <code>var.env</code> and <code>local.ports</code> stand in the files.</p>
<ol><li>The size for production: ask for <code>local.size</code> with <code>-var env=prod</code>.</li><li>The names of all pastries in capital letters: <code>[for o in var.orders : upper(o.name)]</code></li><li>Only those of which more than ten were ordered: the same with <code>if o.count &gt; 10</code>.</li><li>The third small network out of the large one: <code>cidrsubnet("10.20.0.0/16", 8, 3)</code></li></ol>`,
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
      'main.tf': `variable "env" {
  type    = string
  default = "test"

  validation {
    condition     = contains(["test", "prod"], var.env)
    error_message = "env must be test or prod."
  }
}

variable "orders" {
  type = list(object({ name = string, count = number }))
  default = [
    { name = "bun", count = 24 },
    { name = "cake", count = 3 },
    { name = "roll", count = 40 },
  ]
}

locals {
  size  = var.env == "prod" ? "large" : "small"
  ports = [80, 443]
}
`
    },
    open: ["main.tf"],
    boards: [],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
      { t: 'The size for production', f: function (w, h) { return (w.log.some(l => /tofu console/.test(l.line) && /^"large"/m.test(l.out))); } },
      { t: 'All names in capital letters', f: function (w, h) { return (w.log.some(l => /tofu console/.test(l.line) && /"BUN"[\s\S]*"CAKE"[\s\S]*"ROLL"/.test(l.out))); } },
      { t: 'Only the large orders', f: function (w, h) { return (w.log.some(l => /tofu console/.test(l.line) && /bun[\s\S]*roll/i.test(l.out) && !/cake/i.test(l.out))); } },
      { t: 'The third network', f: function (w, h) { return (h.saw(/"10\.20\.3\.0\/24"/)); } }
    ],
    solution: { run: `tofu init
echo 'local.size' | tofu console -var env=prod
echo '[for o in var.orders : upper(o.name)]' | tofu console
echo '[for o in var.orders : o.name if o.count > 10]' | tofu console
echo 'cidrsubnet("10.20.0.0/16", 8, 3)' | tofu console` }
  });

  OPSUI.lab('extract-a-module', {
    text: `<p>Two services are already running: <code>menu</code> and <code>orders</code>. In <code>main.tf</code>, each has a server and a firewall, copied and pasted. The folder <code>modules/service</code> has already been prepared, but nobody uses it.</p>
<ol><li>Replace the four blocks in <code>main.tf</code> with two calls: <code>module "menu"</code> and <code>module "orders"</code> (<code>source</code>, <code>name</code>, <code>port</code>, <code>network_id</code>).</li><li><code>tofu init</code>, <code>tofu plan</code>. Oh dear: destroy 4, create 4! OpenTofu thinks these are new things.</li><li>Add the four <code>moved</code> blocks to <code>moved.tf</code>, following the example. Now the plan must say <b>0 to add, 0 to change, 0 to destroy</b>. Only then apply it.</li></ol>`,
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
      'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_firewall" "menu" {
  name       = "menu"
  network_id = harbour_network.main.id
  rule {
    port   = 8080
    source = "10.20.0.0/16"
  }
}

resource "harbour_server" "menu" {
  name         = "menu"
  image        = "img-ubuntu-2604"
  firewall_ids = [harbour_firewall.menu.id]
}

resource "harbour_firewall" "orders" {
  name       = "orders"
  network_id = harbour_network.main.id
  rule {
    port   = 3000
    source = "10.20.0.0/16"
  }
}

resource "harbour_server" "orders" {
  name         = "orders"
  image        = "img-ubuntu-2604"
  firewall_ids = [harbour_firewall.orders.id]
}
`,
      'modules/service/main.tf': `variable "name" {
  type = string
}

variable "port" {
  type = number
}

variable "network_id" {
  type = string
}

terraform {
  required_providers {
    harbour = {
      source = "harbour-cloud/harbour"
    }
  }
}

resource "harbour_firewall" "this" {
  name       = var.name
  network_id = var.network_id
  rule {
    port   = var.port
    source = "10.20.0.0/16"
  }
}

resource "harbour_server" "this" {
  name         = var.name
  image        = "img-ubuntu-2604"
  firewall_ids = [harbour_firewall.this.id]
}
`,
      'moved.tf': `# moved {
#   from = harbour_server.menu
#   to   = module.menu.harbour_server.this
# }
`
    },
    open: ["main.tf","modules/service/main.tf","moved.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    run: `tofu init
tofu apply -auto-approve`,
    goals: [
      { t: 'Two calls instead of four blocks', f: function (w, h) { return (/module "menu"/.test(h.file('main.tf')) && /module "orders"/.test(h.file('main.tf')) && !/harbour_server/.test(h.file('main.tf'))); } },
      { t: 'The register has the new addresses', f: function (w, h) { return (['menu', 'orders'].every(n => OPS.tofuState(w).resources.some(r => r.Addr === 'module.' + n + '.harbour_server.this') && OPS.tofuState(w).resources.some(r => r.Addr === 'module.' + n + '.harbour_firewall.this'))); } },
      { t: 'No server was destroyed', f: function (w, h) { return (!h.saw(/harbour_server\.\w+: Destruction complete/)); }, keep: true }
    ],
    solution: { files: {
      'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

module "menu" {
  source     = "./modules/service"
  name       = "menu"
  port       = 8080
  network_id = harbour_network.main.id
}

module "orders" {
  source     = "./modules/service"
  name       = "orders"
  port       = 3000
  network_id = harbour_network.main.id
}
`,
      'moved.tf': `moved {
  from = harbour_server.menu
  to   = module.menu.harbour_server.this
}

moved {
  from = harbour_firewall.menu
  to   = module.menu.harbour_firewall.this
}

moved {
  from = harbour_server.orders
  to   = module.orders.harbour_server.this
}

moved {
  from = harbour_firewall.orders
  to   = module.orders.harbour_firewall.this
}
`
    }, run: `tofu init
tofu plan
tofu apply -auto-approve
tofu state list` }
  });

  OPSUI.lab('write-the-test', {
    text: `<p>The table in <code>promises.md</code> says what this configuration should do. Two of the four promises are broken.</p>
<ol><li>The first test in <code>tests/cafe.tftest.hcl</code> is finished. <code>tofu init</code>, <code>tofu test</code>.</li><li>Write three more runs for the other promises. Two of them turn red.</li><li>Repair <code>main.tf</code> until everything is green. (Do not change the tests to fit!)</li></ol>`,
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
      'promises.md': `# What this configuration promises

1. Test gets one server.
2. Production gets two servers.
3. Production has backups for at least 30 days.
4. An environment other than test or prod is refused.
`,
      'main.tf': `variable "env" {
  type = string
}

resource "harbour_server" "api" {
  count = var.env == "production" ? 2 : 1
  name  = "api-\${count.index + 1}"
  image = "img-ubuntu-2604"
}

resource "harbour_database" "orders" {
  name        = "orders"
  engine      = "postgres"
  version     = "18"
  backup_days = var.env == "prod" ? 30 : 3
}
`,
      'tests/cafe.tftest.hcl': `run "test_gets_one" {
  command = plan

  variables {
    env = "test"
  }

  assert {
    condition     = length(harbour_server.api) == 1
    error_message = "Test needs exactly one server."
  }
}
`
    },
    open: ["tests/cafe.tftest.hcl","main.tf","promises.md"],
    boards: [],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
      { t: 'Four runs', f: function (w, h) { return ((h.file('tests/cafe.tftest.hcl').match(/^\s*run\s+"/gm) || []).length >= 4); } },
      { t: 'Your tests found something', f: function (w, h) { return (w.log.some(l => /tofu test/.test(l.line) && l.code && /[12] failed/.test(l.out) && (l.out.match(/\brun "/g) || []).length >= 4)); } },
      { t: 'Everything is green, and the promises are kept', f: function (w, h) { return (/Success/.test(h.sh('tofu test').out) && (h.file('tests/cafe.tftest.hcl').match(/^\s*run\s+"/gm) || []).length >= 4 && /api-2/.test(h.sh('tofu plan -var env=prod').out) && h.sh('tofu plan -var env=holiday').code !== 0); } }
    ],
    solution: { files: {
      'tests/cafe.tftest.hcl': `run "test_gets_one" {
  command = plan

  variables {
    env = "test"
  }

  assert {
    condition     = length(harbour_server.api) == 1
    error_message = "Test needs exactly one server."
  }
}

run "production_gets_two" {
  command = plan

  variables {
    env = "prod"
  }

  assert {
    condition     = length(harbour_server.api) == 2
    error_message = "Production needs two servers."
  }
}

run "production_has_backups" {
  command = plan

  variables {
    env = "prod"
  }

  assert {
    condition     = harbour_database.orders.backup_days >= 30
    error_message = "Production needs 30 days."
  }
}

run "unknown_environment_is_refused" {
  command = plan

  variables {
    env = "holiday"
  }

  expect_failures = [var.env]
}
`
    }, run: `tofu init
tofu test
sed -i 's/"production"/"prod"/' main.tf
sed -i 's/  type = string/  type = string\\n\\n  validation {\\n    condition     = contains(["test", "prod"], var.env)\\n    error_message = "env must be test or prod."\\n  }/' main.tf
tofu test` }
  });

  OPSUI.lab('five-tickets', {
    text: `<p>"Every <code>tofu plan</code> says that the state is locked. Nobody is working on it." In the file <code>chat.txt</code>, you see what the team knows.</p>
<ol><li>Who holds the lock, since when? Is that person or pipeline really no longer working? (Read the chat.)</li><li>Release it with the right ID.</li><li>Make sure that the plan is quiet again.</li></ol>`,
    files: {
      'versions.tf': `terraform {
  backend "s3" {
    bucket       = "cafe-state"
    key          = "prod.tfstate"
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
`,
      'main.tf': `resource "harbour_server" "api" {
  name  = "api"
  image = "img-ubuntu-2604"
}
`,
      'chat.txt': `ann    Is anybody working on prod right now?
ben    Not me.
cleo   Me neither. Our pipeline run 812 was cancelled yesterday evening,
       the runner was switched off in the middle of "apply".
ann    Who is runner@pipeline-812?
cleo   That was exactly this one. It no longer exists.
`
    },
    open: ["chat.txt","main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_bucket', id: 'bkt-state', attrs: { name: 'cafe-state', versioning: true } }], crash: { 'cafe-state/prod.tfstate': { id: '5f1c0a7e-812b-4c1e-9d02-77aa01c3e9b4', who: 'runner@pipeline-812', op: 'OperationTypeApply' } }}; },
    run: `tofu init
tofu apply -auto-approve`,
    goals: [
      { t: 'The state is free again', f: function (w, h) { return (Object.keys(w.locks).length === 0 && h.ran(/force-unlock/)); } },
      { t: 'The plan runs, and is quiet', f: function (w, h) { return (w.log.some((l, i) => /tofu plan/.test(l.line) && /No changes/.test(l.out))); } }
    ],
    hint: 'The ID stands in the error message. <code>tofu force-unlock ID</code>',
    solution: { run: `tofu plan
cat chat.txt
tofu force-unlock 5f1c0a7e-812b-4c1e-9d02-77aa01c3e9b4
tofu plan` }
  });
})();
