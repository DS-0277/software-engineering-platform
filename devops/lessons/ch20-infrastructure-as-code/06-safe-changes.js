window.LESSONS.push({
  id: 'safe-changes',
  title: 'Changing things safely',
  summary: 'Three plans look almost the same. One of them deletes the database.',
  sections: [
    {
      heading: 'Reading a plan, from the bottom to the top',
      html: `
<p>Read the <b>last line first</b>: <code>Plan: 1 to add, 2 to change, 1 to destroy.</code> If a number behind "destroy" surprises you, stop. Then look for these words:</p>
<ul><li><code>must be replaced</code>: this thing will be destroyed and built again</li><li><code># forces replacement</code>: this field is the reason</li><li><code>will be destroyed … (because … is not in configuration)</code>: somebody deleted or renamed a block</li></ul>
<p>Some fields can be changed while a thing is running (size), others only by building it again (image, network, name of a database). The documentation of the provider says which.</p>
`
    },
    {
      heading: 'Four belts',
      html: `
<div class="tbl"><table><tr><th>Belt</th><th>What it does</th></tr><tr><td><code>prevent_destroy = true</code></td><td>refuses any plan that would destroy this</td></tr><tr><td><code>create_before_destroy = true</code></td><td>first the new one, then remove the old one</td></tr><tr><td><code>ignore_changes = [size]</code></td><td>somebody else looks after this field</td></tr><tr><td><code>moved { }</code></td><td>a new name for the same thing</td></tr></table></div>
`
    },
    {
      heading: 'Taking over existing things',
      html: `
<p>Something was clicked together by hand, and is now to be described? With an <code>import</code> block:</p>
<p>Then write the matching <code>resource</code>, and run <code>tofu plan</code> until it shows <b>only</b> the import and no change. In this way, you bring your description to reality, and not the other way round.</p>
`,
      examples: [
        { caption: '"This block here is that one there"', noRun: true, lang: 'hcl', code: `import {
  to = harbour_database.orders
  id = "db-77aa01"
}` }
      ],
      tip: 'Do large changes in several small ones. A plan with three lines is read. A plan with three hundred is nodded through.'
    }
  ],
  exercises: [
    {
      id: 'safe-changes-1',
      title: 'The server that somebody clicked',
      instructions: `<p>In the cloud, there is a database <code>orders</code>, made by hand, with the guests' orders. Take it over, <b>without changing it</b>.</p>
<ol><li><code>harbour database list</code>, <code>harbour database show orders</code></li><li>In <code>main.tf</code>, write an <code>import</code> block and a fitting <code>resource</code>.</li><li><code>tofu plan</code> until it says: <code>1 to import, 0 to add, 0 to change, 0 to destroy</code>. Then apply it.</li><li>Protect it with <code>prevent_destroy</code>.</li></ol>`,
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
      'main.tf': `
`
    },
      open: ["main.tf"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_database', id: 'db-77aa01', attrs: { name: 'orders', engine: 'postgres', version: '17', size: 'large', storage_gb: 80, backup_days: 14, endpoint: 'orders.db.harbour.example', port: 5432 } }]}; },
      goals: [
      { t: 'The register knows the database', f: function (w, h) { return (OPS.tofuState(w).resources.some(r => r.Attrs.id === 'db-77aa01')); } },
      { t: 'Nothing in it has changed', f: function (w, h) { return ((d => d && d.size === 'large' && d.storage_gb === 80 && d.backup_days === 14 && d.version === '17')(h.cloud('harbour_database')[0])); }, keep: true },
      { t: 'The plan is quiet, and it is protected', f: function (w, h) { return (h.ran(/apply/) && /prevent_destroy\s*=\s*true/.test(h.file('main.tf')) && /No changes/.test(h.sh('tofu plan').out)); } }
    ],
      solution: { files: {
      'main.tf': `import {
  to = harbour_database.orders
  id = "db-77aa01"
}

resource "harbour_database" "orders" {
  name        = "orders"
  engine      = "postgres"
  version     = "17"
  size        = "large"
  storage_gb  = 80
  backup_days = 14

  lifecycle {
    prevent_destroy = true
  }
}
`
    }, run: `harbour database show orders
tofu init
tofu plan
tofu apply -auto-approve
tofu plan` }
    }
  ],
  quiz: [
    { q: 'What do you read first in a plan?', options: ['The first resource', 'The last line, with the number behind "destroy"', 'The outputs', 'The version of the provider'], answer: 1, explain: 'After that, search for "replaced".' },
    { q: 'You rename <code>harbour_database.db</code> to <code>harbour_database.orders</code> in the code. What does the plan show without a <code>moved</code> block?', options: ['No change, it is only a name', 'Destroy one, create one', 'An error', 'A warning'], answer: 1, explain: 'To OpenTofu, one block has disappeared, and an unknown one has been added.' },
    { q: 'A colleague\'s autoscaler keeps changing <code>node_count</code>, and your plan always wants to set it back. What fits?', options: ['<code>prevent_destroy</code>', 'Delete the autoscaler', '<code>ignore_changes = [node_count]</code>', '<code>count</code>'], answer: 2, explain: 'Each field should have exactly one owner.' }
  ],
  project:
  {
    id: 'safe-changes-p',
    title: 'Without a gap',
    instructions: `<p>The website runs on one server with an old image, <code>img-ubuntu-2404</code>. It is to get <code>img-ubuntu-2604</code>. That forces a replacement. Normally the old one would be destroyed <b>first</b>, and the website would be gone for almost a minute.</p>
<ol><li>Look at the plan with the new image: in which order?</li><li>Add <code>create_before_destroy</code>. The sign changes from <code>-/+</code> to <code>+/-</code>. Apply it.</li><li>Look at the messages: when was the old one removed?</li></ol>`,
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
    'main.tf': `resource "harbour_server" "web" {
  name  = "web"
  image = "img-ubuntu-2404"
}

resource "harbour_load_balancer" "front" {
  name       = "front"
  server_ids = [harbour_server.web.id]
  listener {
    port        = 80
    target_port = 8080
  }
}
`
  },
    open: ["main.tf"],
    boards: ["cloud"],
    world: function () { return {cwd: 'infra', cloud: []}; },
    run: `tofu init
tofu apply -auto-approve`,
    goals: [
    { t: 'The new image is running', f: function (w, h) { return (h.cloud('harbour_server').length === 1 && h.cloud('harbour_server')[0].image === 'img-ubuntu-2604'); } },
    { t: 'First the new one, then the old one gone', f: function (w, h) { return (w.log.some(l => /apply/.test(l.line) && l.out.indexOf('harbour_server.web: Creation complete') >= 0 && l.out.indexOf('Destroying...') > l.out.indexOf('harbour_server.web: Creation complete'))); } },
    { t: 'The load balancer points to the new one', f: function (w, h) { return (h.cloud('harbour_load_balancer')[0].server_ids[0] === h.cloud('harbour_server')[0].id && h.cloud('harbour_server')[0].image === 'img-ubuntu-2604'); } }
  ],
    solution: { files: {
    'main.tf': `resource "harbour_server" "web" {
  name  = "web"
  image = "img-ubuntu-2604"

  lifecycle {
    create_before_destroy = true
  }
}

resource "harbour_load_balancer" "front" {
  name       = "front"
  server_ids = [harbour_server.web.id]
  listener {
    port        = 80
    target_port = 8080
  }
}
`
  }, run: `tofu plan
tofu apply -auto-approve` }
  }
});
