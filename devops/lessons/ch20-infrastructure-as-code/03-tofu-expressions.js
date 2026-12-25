window.LESSONS.push({
  id: 'tofu-expressions',
  title: 'Variables, outputs and expressions',
  summary: 'The same description for test and production, without copying a line.',
  sections: [
    {
      heading: 'What goes in, what comes out',
      html: `
<p>Values come from <code>-var env=prod</code>, from a file (<code>-var-file=prod.tfvars</code>), from <code>TF_VAR_env</code> in the environment, or from <code>default</code>. An <b>output</b> is the way back: <code>output "address" { value = harbour_server.api.private_ip }</code>.</p>
<p><b>Locals</b> are names for intermediate results, so that a calculation stands in only one place:</p>
`,
      examples: [
        { caption: 'An input with a check', noRun: true, lang: 'hcl', code: `variable "env" {
  type        = string
  description = "test or prod"

  validation {
    condition     = contains(["test", "prod"], var.env)
    error_message = "env must be test or prod."
  }
}` },
        { caption: 'One place decides', noRun: true, lang: 'hcl', code: `locals {
  size = var.env == "prod" ? "large" : "small"
  tags = { env = var.env, team = "orders" }
}` }
      ]
    },
    {
      heading: 'Several of the same kind',
      html: `
<div class="tbl"><table><tr><th></th><th><code>count = 3</code></th><th><code>for_each = {…}</code></th></tr><tr><td>Address</td><td><code>server.api[0]</code>, <code>[1]</code>, <code>[2]</code></td><td><code>server.api["blue"]</code></td></tr><tr><td>If one in the middle disappears</td><td>all those behind it <b>move up</b></td><td>only this one goes</td></tr><tr><td>Good for</td><td>"none or one", identical things</td><td>things with names</td></tr></table></div>
<p>The second line is the most important one. With <code>count</code>, <code>["ann", "ben", "cleo"]</code> means: 0, 1, 2. If you delete "ben", cleo becomes number 1, and OpenTofu changes or replaces cleo's things. With <code>for_each</code>, each keeps their own name.</p>
`,
      examples: [
        { caption: 'A subnet for each zone', noRun: true, lang: 'hcl', code: `variable "zones" {
  type    = map(string)
  default = { a = "10.20.1.0/24", b = "10.20.2.0/24" }
}

resource "harbour_subnet" "each" {
  for_each   = var.zones
  name       = "servers-\${each.key}"
  zone       = each.key
  cidr       = each.value
  network_id = harbour_network.main.id
}` }
      ],
      tip: 'Expressions can do a lot. If a line needs a comment to be understood, a few plain lines are usually better.'
    }
  ],
  exercises: [
    {
      id: 'tofu-expressions-1',
      title: 'count or for_each?',
      instructions: `<p>Which one fits better?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['count', 'for_each'],
      items: [
      { text: 'A backup server only if var.with_backup is true', bucket: 'count', why: '"None or one": <code>var.with_backup ? 1 : 0</code>.' },
      { text: 'Four identical workers without names of their own', bucket: 'count', why: 'If one goes, it does not matter which.' },
      { text: 'A mailbox for each employee', bucket: 'for_each', why: 'If Ben leaves, Cleo must not get Ben\'s mailbox.' },
      { text: 'One subnet per zone, a, b and c', bucket: 'for_each', why: 'Each has its own name and range.' },
      { text: 'DNS entries from a map: name and address', bucket: 'for_each', why: 'A map is made for it.' }
    ]
    }
  ],
  quiz: [
    { q: 'You have a list of three servers with <code>count</code>, and remove the <b>first</b> name. What happens?', options: ['Only the first server is deleted', 'All of them move up: OpenTofu changes the first two and deletes the last', 'Nothing', 'An error message'], answer: 1, explain: 'With <code>for_each</code>, really only this one would go.' },
    { q: 'When is <code>count</code> a good choice?', options: ['For servers with names', 'For "none or one": <code>count = var.with_backup ? 1 : 0</code>', 'Never', 'Only for databases'], answer: 1, explain: 'OpenTofu also knows <code>enabled</code> inside <code>lifecycle</code> for this since version 1.11.' },
    { q: 'What are outputs for?', options: ['For error messages', 'To print the plan', 'To hand on results, to people or to other configurations', 'To save passwords'], answer: 2, explain: 'Such as the address of a new load balancer.' }
  ],
  project:
  {
    id: 'tofu-expressions-p',
    title: 'One description, two environments',
    instructions: `<p>Rebuild <code>main.tf</code> so that it is right for both environments:</p>
<ol><li>Variable <code>env</code>, only <code>test</code> or <code>prod</code> allowed. No default value: you must decide.</li><li>Server <code>api</code>: in production two copies in size <code>large</code>, in test one in size <code>small</code> (<code>count</code>). Name: <code>api-prod-1</code>, <code>api-prod-2</code>, or <code>api-test-1</code>.</li><li>Output <code>addresses</code> with all private addresses.</li><li>Two files, <code>test.tfvars</code> and <code>prod.tfvars</code>. Apply it <b>for production</b>: <code>tofu apply -var-file=prod.tfvars -auto-approve</code>.</li></ol>`,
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
  size  = "small"
  image = "img-ubuntu-2604"
}
`
  },
    open: ["main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
    { t: 'Two large servers with the right names', f: function (w, h) { return (['api-prod-1', 'api-prod-2'].every(n => h.cloud('harbour_server').some(s => s.name === n && s.size === 'large')) && h.cloud('harbour_server').length === 2); } },
    { t: 'A wrong environment is refused', f: function (w, h) { return (h.sh('tofu plan -var env=holiday').code !== 0 && /Invalid value for variable/.test(h.sh('tofu plan -var env=holiday').out)); } },
    { t: 'The test environment gets one small server', f: function (w, h) { return (/api-test-1/.test(h.sh('tofu plan -var-file=test.tfvars').out) && !/api-test-2/.test(h.sh('tofu plan -var-file=test.tfvars').out)); } },
    { t: 'The addresses come out', f: function (w, h) { return (/\d+\.\d+\.\d+\.\d+/.test(h.sh('tofu output addresses').out)); } }
  ],
    solution: { files: {
    'main.tf': `variable "env" {
  type        = string
  description = "test or prod"

  validation {
    condition     = contains(["test", "prod"], var.env)
    error_message = "env must be test or prod."
  }
}

locals {
  prod = var.env == "prod"
}

resource "harbour_server" "api" {
  count = local.prod ? 2 : 1
  name  = "api-\${var.env}-\${count.index + 1}"
  size  = local.prod ? "large" : "small"
  image = "img-ubuntu-2604"
}

output "addresses" {
  value = harbour_server.api[*].private_ip
}
`
  }, run: `echo 'env = "test"' > test.tfvars
echo 'env = "prod"' > prod.tfvars
tofu init
tofu plan -var-file=test.tfvars
tofu apply -var-file=prod.tfvars -auto-approve` }
  }
});
