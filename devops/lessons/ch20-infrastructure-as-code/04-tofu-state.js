window.LESSONS.push({
  id: 'tofu-state',
  title: 'State',
  summary: 'The register that connects your code with real things. Powerful, sensitive, and the most frequent cause of trouble.',
  sections: [
    {
      heading: 'Why there is a register',
      html: `
<p>In the code it says <code>harbour_server.api</code>. In the cloud there is a server <code>srv-61d494</code>. Who knows that these are the same? The <b>state</b>: a file that notes, for each resource, its real ID and all its values. For each plan, three things are compared: <b>code</b>, <b>state</b> and <b>reality</b>.</p>
`
    },
    {
      heading: 'One register for all',
      html: `
<p>At first, the state lies as a file <code>terraform.tfstate</code> beside the code. For a team, this does not work: each would have their own. So it belongs in a <b>remote backend</b>, with a lock:</p>
<p>The bucket itself needs <b>versions</b> (so you can go back), encryption, and very few people who may read it.</p>
`,
      examples: [
        { caption: 'In a bucket, with a lock', noRun: true, lang: 'hcl', code: `terraform {
  backend "s3" {
    bucket       = "cafe-state"
    key          = "prod/network.tfstate"
    region       = "north-1"
    use_lockfile = true        # only one person at a time
  }
}` }
      ]
    },
    {
      heading: 'Passwords are readable inside',
      html: `
<p>In the plan, it says <code>(sensitive value)</code>. In the state, the password stands <b>in plain text</b>. Therefore:</p>
<ul><li>The state never belongs in Git.</li><li>Restrict reading it, as with a vault.</li><li>OpenTofu can <b>encrypt</b> the state (<code>encryption</code> block, since 1.7). Terraform cannot.</li><li>Best of all, let secrets not get in there at all: ephemeral values and write-only fields (since 1.11), or a password that the cloud creates itself.</li></ul>
`
    },
    {
      heading: 'Moving things in the register',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>What for</th></tr><tr><td><code>tofu state list</code>, <code>tofu state show X</code></td><td>look</td></tr><tr><td><code>tofu state mv A B</code></td><td>give another name (better: <code>moved</code> in the code)</td></tr><tr><td><code>tofu state rm X</code></td><td>forget it, without deleting it</td></tr><tr><td><code>tofu force-unlock ID</code></td><td>remove a lock that was left behind</td></tr></table></div>
`,
      tip: 'Never edit the state by hand in an editor. And before every rescue operation: <code>tofu state pull &gt; backup.json</code>.'
    }
  ],
  exercises: [
    {
      id: 'tofu-state-1',
      title: 'Into the common register',
      instructions: `<p>Until now, the state has been lying beside the code. A colleague is to work here too.</p>
<ol><li>Look for the password: <code>grep password terraform.tfstate</code>. Unpleasant?</li><li>Add the backend to <code>versions.tf</code>: <code>s3</code>, bucket <code>cafe-state</code>, key <code>prod.tfstate</code>, region <code>north-1</code>, with <code>use_lockfile = true</code>.</li><li><code>tofu init</code> complains. Read why, and use <code>tofu init -migrate-state</code>.</li><li>Check with <code>tofu plan</code>: no changes. Then delete the local files <code>terraform.tfstate</code> and <code>terraform.tfstate.backup</code>.</li></ol>`,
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
      'main.tf': `variable "db_password" {
  type      = string
  sensitive = true
  default   = "cinnamon-42"
}

resource "harbour_database" "orders" {
  name     = "orders"
  engine   = "postgres"
  version  = "18"
  password = var.db_password
}
`
    },
      open: ["versions.tf","main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_bucket', id: 'bkt-state', attrs: { name: 'cafe-state', versioning: true, public: false } }]}; },
      run: `tofu init
tofu apply -auto-approve`,
      goals: [
      { t: 'You saw the password in the state', f: function (w, h) { return (w.log.some(l => /tfstate/.test(l.line) && /cinnamon-42/.test(l.out))); } },
      { t: 'The state lies in the bucket', f: function (w, h) { return (!!w.states['cafe-state/prod.tfstate'] && /harbour_database/.test(w.states['cafe-state/prod.tfstate'])); } },
      { t: 'Two people cannot write at the same time', f: function (w, h) { return (/use_lockfile\s*=\s*true/.test(h.file('versions.tf'))); } },
      { t: 'No copy is lying around, and nothing has changed', f: function (w, h) { return (h.file('terraform.tfstate') === '' && h.sh('ls').out.indexOf('tfstate') < 0 && /No changes/.test(h.sh('tofu plan').out)); } }
    ],
      solution: { files: {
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
`
    }, run: `grep password terraform.tfstate
tofu init
tofu init -migrate-state
tofu plan
rm terraform.tfstate terraform.tfstate.backup
ls` }
    }
  ],
  quiz: [
    { q: 'What does OpenTofu compare for a plan?', options: ['Only code and cloud', 'Code, state and reality', 'Two states', 'Only two versions in Git'], answer: 1, explain: 'Without the state, it would not know which real thing belongs to which block.' },
    { q: 'Is it enough to mark a variable with <code>sensitive = true</code>?', options: ['Yes, then it is encrypted', 'No, it is only hidden in the output; in the state it is readable', 'Yes, it is not saved at all', 'No, the plan would fail'], answer: 1, explain: 'So protect the state like a password.' },
    { q: 'Two pipelines start <code>apply</code> at the same time. What helps?', options: ['A faster cloud', 'A lock on the state', 'Two states for the same things', '<code>-auto-approve</code>'], answer: 1, explain: 'The second one waits or stops, instead of mixing up the register.' }
  ],
  project:
  {
    id: 'tofu-state-p',
    title: 'Forget it, but do not delete it',
    instructions: `<p>The pictures of the café (bucket <code>cafe-photos</code>) are to be looked after by another team from now on, with their own code. In your state and code, they should disappear, <b>but the bucket must keep existing</b>.</p>
<ol><li>First make a copy: <code>tofu state pull &gt; backup.json</code></li><li>Remove the block from <code>main.tf</code>, and add a <code>removed</code> block:</li></ol>
<p>\`\`<code> removed {   from = harbour_bucket.photos   lifecycle {     destroy = false   } } </code>\`\`</p>
<ol><li>The plan must say: "will no longer be managed", and nothing destroyed. Apply it.</li></ol>`,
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
    'main.tf': `resource "harbour_bucket" "photos" {
  name       = "cafe-photos"
  versioning = true
}

resource "harbour_bucket" "invoices" {
  name       = "cafe-invoices"
  versioning = true
}
`
  },
    open: ["main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    run: `tofu init
tofu apply -auto-approve`,
    goals: [
    { t: 'There is a copy of the state', f: function (w, h) { return (/"resources"/.test(h.file('backup.json'))); } },
    { t: 'The register no longer knows the pictures', f: function (w, h) { return (!/photos/.test(h.sh('tofu state list').out) && /invoices/.test(h.sh('tofu state list').out)); } },
    { t: 'The bucket still exists', f: function (w, h) { return (h.cloud('harbour_bucket').some(b => b.name === 'cafe-photos')); }, keep: true },
    { t: 'The plan is quiet', f: function (w, h) { return (h.ran(/apply/) && !/resource "harbour_bucket" "photos"/.test(h.file('main.tf')) && /No changes/.test(h.sh('tofu plan').out)); } }
  ],
    solution: { files: {
    'main.tf': `removed {
  from = harbour_bucket.photos
  lifecycle {
    destroy = false
  }
}

resource "harbour_bucket" "invoices" {
  name       = "cafe-invoices"
  versioning = true
}
`
  }, run: `tofu state pull > backup.json
tofu plan
tofu apply -auto-approve
tofu state list
harbour bucket list` }
  }
});
