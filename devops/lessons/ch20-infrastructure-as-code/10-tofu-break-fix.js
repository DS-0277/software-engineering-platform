window.LESSONS.push({
  id: 'tofu-break-fix',
  title: 'Break-fix: five broken states and plans',
  summary: 'Locked, moved up, lost, halfway, and enlarged by hand.',
  sections: [
    {
      heading: 'First look, then act',
      html: `
<p>With infrastructure, haste is expensive. In all five cases, the order is the same:</p>
<ol><li><b>Read</b> the whole message. OpenTofu's messages are good.</li><li><b>Save</b>: <code>tofu state pull &gt; backup.json</code></li><li><b>Compare</b> the three: code (<code>*.tf</code>), state (<code>tofu state list</code>), reality (<code>harbour … list</code>). Which of them is wrong?</li><li>Repair the one that is wrong. <b>Then <code>plan</code>, and only apply when no line surprises you.</b></li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'tofu-break-fix-1',
      title: 'Ticket 2: "Only one name, and three servers are affected"',
      instructions: `<p>"The till <code>north</code> has been closed, so I deleted it from the list. The plan wants to change the other two tills, and destroy one of them! They are open!"</p>
<p>The servers come from a list with <code>count</code>. Rebuild this with <code>for_each</code>, so that each till keeps its name. With <code>moved</code> blocks (from <code>harbour_server.till[1]</code> to <code>harbour_server.till["east"]</code>), the existing servers stay. In the end, only <code>till-north</code> should be gone.</p>`,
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
      'main.tf': `variable "tills" {
  type    = list(string)
  default = ["north", "east", "south"]
}

resource "harbour_server" "till" {
  count = length(var.tills)
  name  = "till-\${var.tills[count.index]}"
  image = "img-ubuntu-2604"
}
`
    },
      open: ["main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: []}; },
      run: `tofu init
tofu apply -auto-approve
sed -i 's/"north", //' main.tf`,
      goals: [
      { t: 'Only north is gone', f: function (w, h) { return (h.cloud('harbour_server').map(s => s.name).sort().join() === 'till-east,till-south'); } },
      { t: 'Each till has its own name in the register', f: function (w, h) { return (['east', 'south'].every(n => OPS.tofuState(w).resources.some(r => r.Addr === 'harbour_server.till["' + n + '"]'))); } },
      { t: 'The other two were not rebuilt', f: function (w, h) { return (!w.log.some(l => /till(-|\[[12"][^\]]*\]: Destr|\["(east|south)"\]: Creat)/.test(l.out) && /till(\[[12]\]: Destruction|\["(east|south)"\]: Creation)/.test(l.out))); }, keep: true }
    ],
      solution: { files: {
      'main.tf': `variable "tills" {
  type    = set(string)
  default = ["east", "south"]
}

resource "harbour_server" "till" {
  for_each = var.tills
  name     = "till-\${each.key}"
  image    = "img-ubuntu-2604"
}

moved {
  from = harbour_server.till[1]
  to   = harbour_server.till["east"]
}

moved {
  from = harbour_server.till[2]
  to   = harbour_server.till["south"]
}
`
    }, run: `tofu plan
tofu apply -auto-approve
harbour server list` }
    },
    {
      id: 'tofu-break-fix-2',
      title: 'Ticket 3: "It wants to create the database a second time"',
      instructions: `<p>"Somebody cleaned up the state. Now the plan wants to create <code>orders</code>, but it already exists, with all the orders!"</p>
<p>Find the real ID, and bring the database back into the register, without a single change to it.</p>`,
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
      'main.tf': `resource "harbour_database" "orders" {
  name        = "orders"
  engine      = "postgres"
  version     = "18"
  size        = "medium"
  backup_days = 30
}
`
    },
      open: ["main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: []}; },
      run: `tofu init
tofu apply -auto-approve
tofu state rm harbour_database.orders`,
      goals: [
      { t: 'The register knows it again', f: function (w, h) { return (OPS.tofuState(w).resources.some(r => r.Addr === 'harbour_database.orders') && h.ran(/tofu (import|apply)/)); } },
      { t: 'The plan is quiet', f: function (w, h) { return (h.ran(/tofu (import|apply)/) && /No changes/.test(h.sh('tofu plan').out)); } },
      { t: 'There is still only one database', f: function (w, h) { return (h.cloud('harbour_database').length === 1); }, keep: true }
    ],
      hint: '<code>harbour database list</code> shows the ID. Then an <code>import</code> block, or <code>tofu import harbour_database.orders ID</code>.',
      solution: { run: `tofu plan
harbour database list
tofu import harbour_database.orders $(harbour database list | grep orders | awk '{print $1}')
tofu plan` }
    },
    {
      id: 'tofu-break-fix-3',
      title: 'Ticket 4: "Stopped halfway"',
      instructions: `<p>"The <code>apply</code> ended with an error. Now I do not know what exists and what does not. Should I delete everything and start again?"</p>
<p>No. Read the error, look at the register, repair the cause, and simply apply it again. OpenTofu only does what is missing.</p>`,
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
      'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_subnet" "servers" {
  name       = "servers"
  network_id = harbour_network.main.id
  cidr       = "10.21.1.0/24"
}

resource "harbour_server" "api" {
  name      = "api"
  image     = "img-ubuntu-2604"
  subnet_id = harbour_subnet.servers.id
}
`
    },
      open: ["main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_bucket', id: 'bkt-x', attrs: { name: 'other-things', versioning: true } }]}; },
      run: `tofu init
tofu apply -auto-approve || true`,
      goals: [
      { t: 'The server is running in its subnet', f: function (w, h) { return (h.ran(/tofu apply/) && h.cloud('harbour_server').some(s => s.name === 'api' && s.subnet_id === (h.cloud('harbour_subnet')[0] || {}).id)); } },
      { t: 'The subnet lies inside the network', f: function (w, h) { return ((h.cloud('harbour_subnet')[0] || { cidr: '' }).cidr.indexOf('10.20.') === 0); } },
      { t: 'The network was not built a second time', f: function (w, h) { return (h.cloud('harbour_network').length === 1 && !h.saw(/harbour_network.main: Destr/)); }, keep: true }
    ],
      solution: { run: `tofu apply -auto-approve
tofu state list
sed -i 's/10.21.1.0/10.20.1.0/' main.tf
tofu apply -auto-approve
tofu state list` }
    },
    {
      id: 'tofu-break-fix-4',
      title: 'Ticket 5: "Who is right?"',
      instructions: `<p>"Last night, during an emergency, somebody made two changes by hand: the database is <b>larger</b> (it had to be), and the firewall is <b>open</b> to the whole world (it was only meant for ten minutes)."</p>
<p>Decide for each of the two who is right: the code or reality. Then bring both together.</p>`,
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
      'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_bucket" "invoices" {
  name       = "cafe-invoices"
  versioning = true
  public     = false
}

resource "harbour_database" "orders" {
  name    = "orders"
  engine  = "postgres"
  version = "18"
  size    = "small"
}
`
    },
      open: ["main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: []}; },
      run: `tofu init
tofu apply -auto-approve
harbour database update orders --size large
harbour bucket update cafe-invoices --public true`,
      goals: [
      { t: 'The database stays large, also in the code', f: function (w, h) { return (h.cloud('harbour_database')[0].size === 'large' && /size\s*=\s*"large"/.test(h.file('main.tf'))); } },
      { t: 'The open door is closed', f: function (w, h) { return (h.cloud('harbour_bucket')[0].public === false && /public\s*=\s*false/.test(h.file('main.tf'))); } },
      { t: 'The plan is quiet', f: function (w, h) { return (h.ran(/apply/) && /No changes/.test(h.sh('tofu plan').out)); } }
    ],
      solution: { run: `tofu plan
sed -i 's/"small"/"large"/' main.tf
tofu plan
tofu apply -auto-approve
tofu plan` }
    }
  ],
  quiz: [
    { q: 'What is the first step before you repair a state?', options: ['<code>tofu destroy</code>', 'Save a copy: <code>tofu state pull &gt; backup.json</code>', '<code>tofu force-unlock</code>', 'Delete the lock file'], answer: 1, explain: 'Every rescue can go wrong.' },
    { q: 'After a stopped <code>apply</code>, half of the things exist. What do you do?', options: ['Delete everything by hand', 'Create a new state', 'Remove the cause, and apply again', 'Comment out the finished half'], answer: 2, explain: 'The register knows what is already there.' },
    { q: 'When may you use <code>force-unlock</code>?', options: ['Whenever a lock is in the way', 'When you are sure that the owner of the lock is no longer working', 'Never', 'Only on Mondays'], answer: 1, explain: 'Ask first. The message says who it was.' }
  ],
  project:
  {
    id: 'tofu-break-fix-p',
    title: 'Rules for our infrastructure',
    instructions: `<p>From the five tickets, derive rules that would have prevented them.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who may apply, and from where? |', placeholder: '', rows: 4 }, { label: 'What do we do after an emergency change by hand? |', placeholder: '', rows: 4 }, { label: 'What must be protected by `prevent_destroy`? |', placeholder: '', rows: 4 }, { label: 'How do we notice drift? |', placeholder: '', rows: 4 }],
    checklist: ['Every ticket is covered by at least one rule', 'There is a way for emergencies'],
    model: `<ol><li><b>Apply only from the pipeline on <code>main</code>.</b> From laptops, only <code>plan</code>. An <code>apply</code> that is running must not be cancelled (<code>cancel-in-progress: false</code>). (Ticket 1)</li><li><b>Things with names get <code>for_each</code>.</b> <code>count</code> only for "none or one". Every plan with "destroy" needs a second pair of eyes. (Ticket 2)</li><li><b>No <code>state rm</code> without a second person and a copy.</b> Better a <code>removed</code> block in a pull request. (Ticket 3)</li><li><b>An <code>apply</code> that failed is applied again</b>, not cleaned up by hand. (Ticket 4)</li><li><b>By hand only in an emergency.</b> Whoever does it writes it into the channel, and by the next noon it is either in the code or undone. Each night, <code>plan -detailed-exitcode</code> runs and reports drift. (Ticket 5)</li><li><code>prevent_destroy</code> for: databases, buckets with invoices, the DNS zone.</li></ol>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
