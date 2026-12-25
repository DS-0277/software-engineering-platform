window.LESSONS.push({
  id: 'first-configuration',
  title: 'Your first configuration',
  summary: 'Four commands: init, plan, apply, destroy. The most important one changes nothing at all.',
  sections: [
    {
      heading: 'What the file consists of',
      html: `
<ul><li>A <b>provider</b> is the plugin for one cloud or one service. There are thousands: AWS, Google, GitHub, Cloudflare.</li><li>A <b>resource</b> is one thing that should exist. <code>harbour_server.api</code> is its address in the code.</li><li>A <b>reference</b> connects two of them. From the references, OpenTofu knows the order: first the network, then what is in it. The order in the file does not matter.</li><li>A <b>data source</b> (<code>data "…"</code>) only reads something that already exists.</li></ul>
<p>All files <code>*.tf</code> in a folder belong together. How you divide them is up to you; <code>main.tf</code>, <code>variables.tf</code> and <code>outputs.tf</code> are usual.</p>
`,
      examples: [
        { caption: 'main.tf', noRun: true, lang: 'hcl', code: `terraform {
  required_providers {                       # which plugins?
    harbour = {
      source  = "harbour-cloud/harbour"
      version = "~> 2.4"
    }
  }
}

resource "harbour_network" "main" {          # kind and local name
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_server" "api" {
  name      = "api"
  image     = "img-ubuntu-2604"
  subnet_id = harbour_subnet.main.id         # a reference
}` }
      ]
    },
    {
      heading: 'The four commands',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>What it does</th></tr><tr><td><code>tofu init</code></td><td>downloads the providers, prepares the folder</td></tr><tr><td><code>tofu plan</code></td><td>compares, and <b>shows</b> what it would do</td></tr><tr><td><code>tofu apply</code></td><td>shows the plan again, asks, does it</td></tr><tr><td><code>tofu destroy</code></td><td>removes everything that stands in the code</td></tr></table></div>
<p>Signs in the plan: <code>+</code> create, <code>~</code> change, <code>-</code> destroy, <code>-/+</code> replace (destroy <b>and</b> create).</p>
`
    },
    {
      heading: 'The lock file',
      html: `
<p><code>init</code> creates <code>.terraform.lock.hcl</code> with the exact versions of the providers. It belongs <b>in Git</b>, like <code>package-lock.json</code>. The folder <code>.terraform/</code> does not.</p>
`,
      tip: 'In a team, save the plan and apply exactly this one: <code>tofu plan -out=tfplan</code>, <code>tofu apply tfplan</code>. Then nothing can slip in between looking and doing.'
    }
  ],
  exercises: [
    {
      id: 'first-configuration-1',
      title: 'From an empty folder to a running server',
      instructions: `<p>Put the steps of a first evening with OpenTofu in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write main.tf with the provider and one resource', 'tofu init: the provider is downloaded', 'tofu plan: read what would happen', 'tofu apply: approve it, and the server comes into being', 'Commit the code and .terraform.lock.hcl', 'tofu destroy, because it was only a test']
    }
  ],
  quiz: [
    { q: 'What does <code>tofu plan</code> change in the cloud?', options: ['Nothing', 'It creates everything as a test, and deletes it again', 'Only small things', 'It locks the resources'], answer: 0, explain: 'That is why you can, and should, run it as often as you like.' },
    { q: 'How does OpenTofu know that the network has to be created before the server?', options: ['From the order in the file', 'From the names, in alphabetical order', 'From the references between them', 'You must number them'], answer: 2, explain: 'Without references, things are created at the same time.' },
    { q: 'What does <code>-/+</code> mean in a plan?', options: ['A change without interruption', 'Destroy it and create it again', 'An error', 'Two resources'], answer: 1, explain: 'For a database, this is the sign at which you stop breathing.' }
  ],
  project:
  {
    id: 'first-configuration-p',
    title: 'Everything the website needs',
    instructions: `<p>Describe in <code>main.tf</code>: a <b>firewall</b> <code>web</code> for the network that lets ports 80 and 443 in from everywhere (<code>0.0.0.0/0</code>), a server <code>web</code> with this firewall, and a load balancer <code>front</code>, listener port 80 to target port 8080, with the server behind it.</p>
<p>Then <code>tofu destroy</code>: everything gone, without a leftover. Think about how long this would take by clicking.</p>`,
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

resource "harbour_subnet" "main" {
  name       = "servers"
  network_id = harbour_network.main.id
  cidr       = "10.20.1.0/24"
}

# firewall: harbour_firewall with name, network_id and one block per rule:
#   rule {
#     port   = 80
#     source = "0.0.0.0/0"
#   }
#
# server: firewall_ids = [ ... ]
#
# load balancer: harbour_load_balancer with name, subnet_id, server_ids and
#   listener {
#     port        = 80
#     target_port = 8080
#   }
`
  },
    open: ["main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
    { t: 'Everything was built, with references', f: function (w, h) { return (w.log.some(l => /apply/.test(l.line) && /harbour_load_balancer\.\w+: Creation complete/.test(l.out)) && /firewall_ids\s*=\s*\[\s*harbour_firewall\./.test(h.file('main.tf')) && /server_ids\s*=\s*\[\s*harbour_server\./.test(h.file('main.tf'))); } },
    { t: 'Both ports are described', f: function (w, h) { return (/=\s*80\b/.test(h.file('main.tf')) && /=\s*443\b/.test(h.file('main.tf'))); } },
    { t: 'And everything is gone again', f: function (w, h) { return (h.ran(/tofu (destroy|apply -destroy)/) && Object.keys(w.cloud.objs).length === 0); } }
  ],
    solution: { files: {
    'main.tf': `resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_subnet" "main" {
  name       = "servers"
  network_id = harbour_network.main.id
  cidr       = "10.20.1.0/24"
}

resource "harbour_firewall" "web" {
  name       = "web"
  network_id = harbour_network.main.id

  rule {
    port   = 80
    source = "0.0.0.0/0"
  }
  rule {
    port   = 443
    source = "0.0.0.0/0"
  }
}

resource "harbour_server" "web" {
  name         = "web"
  image        = "img-ubuntu-2604"
  subnet_id    = harbour_subnet.main.id
  firewall_ids = [harbour_firewall.web.id]
}

resource "harbour_load_balancer" "front" {
  name       = "front"
  subnet_id  = harbour_subnet.main.id
  server_ids = [harbour_server.web.id]

  listener {
    port        = 80
    target_port = 8080
  }
}
`
  }, run: `tofu init
tofu plan
tofu apply -auto-approve
harbour load-balancer list
tofu destroy -auto-approve` }
  }
});
