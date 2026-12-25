window.LESSONS.push({
  id: 'tofu-modules',
  title: 'Modules',
  summary: 'A folder with inputs and outputs that you can use several times. And why the third copy is a better moment than the first.',
  sections: [
    {
      heading: 'A folder is already a module',
      html: `
<p>A <b>module</b> is simply a folder with <code>.tf</code> files. The folder in which you call <code>tofu</code> is the root module. It can call others:</p>
<p>Inside, variables are the inputs, and outputs are the only thing one can see from outside. Everything else is internal.</p>
`,
      examples: [
        { caption: 'Using a module twice', noRun: true, lang: 'hcl', code: `module "orders" {
  source = "./modules/service"
  name   = "orders"
  size   = "medium"
}

module "menu" {
  source = "./modules/service"
  name   = "menu"
}

output "orders_address" {
  value = module.orders.address
}` }
      ]
    },
    {
      heading: 'Versions',
      html: `
<p>A module can also lie elsewhere: in Git (<code>source = "git::https://…//service?ref=v1.4.0"</code>) or in a registry. Then <b>always give a version</b>. Otherwise tomorrow's change in the module is suddenly your change too.</p>
`
    },
    {
      heading: 'When a module is too much',
      html: `
<p>A good module brings <b>decisions</b> with it: "Servers here always have a firewall, a name tag and a backup." A bad one just passes on every field of the resource:</p>
<div class="tbl"><table><tr><th>Good sign</th><th>Bad sign</th></tr><tr><td>The same group appears for the third time</td><td>It surrounds one single resource</td></tr><tr><td>Three to eight inputs</td><td>Forty inputs, all of them optional</td></tr><tr><td>The name says what it is for: <code>service</code>, <code>database</code></td><td>The name says what it is made of: <code>server-wrapper</code></td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'tofu-modules-1',
      title: 'Is it worth a module?',
      instructions: `<p>A colleague has written the module <code>bucket-wrapper</code>. It contains one single resource and passes on all fourteen of its fields as variables. It is used once. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Put it into its own repository', why: 'Now a change would need two pull requests, for nothing.' },
      { text: 'Good, modules are always better', why: 'A module costs something: one more place to look, one more version to look after.' },
      { text: 'Leave it out for now', why: 'It decides nothing and hides nothing. Use the resource directly, until the same group appears for the third time.' },
      { text: 'Good, but it needs more variables', why: 'Then it would be even less than what is inside.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What can the calling code see of a module?', options: ['All its resources', 'Everything in the state', 'Only its outputs', 'Its variables, but not its outputs'], answer: 2, explain: 'So the inside can be changed without disturbing anybody.' },
    { q: 'Why do you give a version for a module from another repository?', options: ['So that it loads faster', 'So that somebody else\'s change reaches you only when you want it', 'It is required for local modules too', 'To save costs'], answer: 1, explain: 'You update on purpose, with a plan you have read.' },
    { q: 'After moving a server into a module, the plan wants to delete and recreate it. What is missing?', options: ['<code>tofu init</code>', 'A new state', 'A <code>moved</code> block that says: this is the same one', '<code>prevent_destroy</code>'], answer: 2, explain: 'Names in the code are addresses in the state.' }
  ],
  project:
  {
    id: 'tofu-modules-p',
    title: 'Your own module: database with good habits',
    instructions: `<p>Write the module <code>modules/database</code>. It should bring decisions with it:</p>
<ol><li>Inputs: <code>name</code> and <code>size</code> (default <code>small</code>, only <code>small</code>, <code>medium</code>, <code>large</code> allowed).</li><li>Inside: PostgreSQL 18, <b>always</b> <code>backup_days = 30</code>, always the tag <code>managed-by = "tofu"</code>, and <code>prevent_destroy</code>.</li><li>Output: <code>endpoint</code>.</li><li>Use it with <code>for_each</code> in <code>main.tf</code> for <code>orders</code> (medium) and <code>menu</code> (small), and apply it.</li></ol>`,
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
    'main.tf': `# module "database" {
#   source   = "./modules/database"
#   for_each = { ... }
# }
`,
    'modules/database/main.tf': `terraform {
  required_providers {
    harbour = {
      source = "harbour-cloud/harbour"
    }
  }
}
`
  },
    open: ["main.tf","modules/database/main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
    { t: 'Two databases from one call', f: function (w, h) { return (['orders', 'menu'].every(n => OPS.tofuState(w).resources.some(r => r.Addr.indexOf('module.database["' + n + '"]') === 0))); } },
    { t: 'The sizes are right', f: function (w, h) { return (h.cloud('harbour_database').some(d => d.name === 'orders' && d.size === 'medium') && h.cloud('harbour_database').some(d => d.name === 'menu' && d.size === 'small')); } },
    { t: 'The good habits come along', f: function (w, h) { return (h.cloud('harbour_database').length === 2 && h.cloud('harbour_database').every(d => d.backup_days === 30 && d.tags['managed-by'] === 'tofu') && /prevent_destroy\s*=\s*true/.test(h.file('modules/database/main.tf'))); } },
    { t: 'One gets the address, and only three sizes are allowed', f: function (w, h) { return (/output "endpoint"/.test(h.file('modules/database/main.tf')) && /validation/.test(h.file('modules/database/main.tf'))); } }
  ],
    solution: { files: {
    'main.tf': `module "database" {
  source = "./modules/database"

  for_each = {
    orders = "medium"
    menu   = "small"
  }

  name = each.key
  size = each.value
}

output "endpoints" {
  value = { for name, db in module.database : name => db.endpoint }
}
`,
    'modules/database/main.tf': `terraform {
  required_providers {
    harbour = {
      source = "harbour-cloud/harbour"
    }
  }
}

variable "name" {
  type = string
}

variable "size" {
  type    = string
  default = "small"

  validation {
    condition     = contains(["small", "medium", "large"], var.size)
    error_message = "size must be small, medium or large."
  }
}

resource "harbour_database" "this" {
  name        = var.name
  engine      = "postgres"
  version     = "18"
  size        = var.size
  backup_days = 30
  tags        = { "managed-by" = "tofu" }

  lifecycle {
    prevent_destroy = true
  }
}

output "endpoint" {
  value = harbour_database.this.endpoint
}
`
  }, run: `tofu init
tofu plan
tofu apply -auto-approve` }
  }
});
