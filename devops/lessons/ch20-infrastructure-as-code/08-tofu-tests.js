window.LESSONS.push({
  id: 'tofu-tests',
  title: 'Testing infrastructure code',
  summary: 'Checks from cheap to expensive, and a test that runs in two seconds without building anything.',
  sections: [
    {
      heading: 'Four stages',
      html: `
<div class="tbl"><table><tr><th>Stage</th><th>Finds</th><th>Duration</th></tr><tr><td><code>tofu fmt -check</code>, <code>tofu validate</code></td><td>typing errors, unknown fields</td><td>seconds</td></tr><tr><td>Rules (<code>trivy config</code>, OPA, Checkov)</td><td>open buckets, passwords in the text</td><td>seconds</td></tr><tr><td><code>tofu test</code> with <code>command = plan</code></td><td>wrong logic: "production gets two servers"</td><td>seconds</td></tr><tr><td><code>tofu test</code> with <code>command = apply</code></td><td>whether it really works, in a test account</td><td>minutes, and costs money</td></tr></table></div>
`
    },
    {
      heading: 'A test',
      html: `
<p>Files <code>tests/*.tftest.hcl</code> contain runs with conditions:</p>
<p>With <code>mock_provider "harbour" {}</code>, everything runs without an account at the cloud: the provider only pretends.</p>
`,
      examples: [
        { caption: 'tests/size.tftest.hcl', noRun: true, lang: 'hcl', code: `run "production_gets_two" {
  command = plan

  variables {
    env = "prod"
  }

  assert {
    condition     = length(harbour_server.api) == 2
    error_message = "Production needs two servers."
  }
}

run "unknown_environment_is_refused" {
  command = plan

  variables {
    env = "holiday"
  }

  expect_failures = [var.env]
}` }
      ]
    },
    {
      heading: 'Not just before, but always',
      html: `
<p>A <code>precondition</code> in a resource stops a plan that makes no sense. A <code>check</code> block only warns, but at each plan: "The certificate runs out in ten days."</p>
`,
      tip: 'Do not test that the cloud works ("the server is called api, because I wrote api"). Test your <b>decisions</b>: conditions, loops, limits.'
    }
  ],
  exercises: [
    {
      id: 'tofu-tests-1',
      title: 'At which stage is it noticed?',
      instructions: `<p>The earlier an error is found, the cheaper it is. Which is the first stage that notices these?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['validate', 'Rules', 'tofu test'],
      items: [
      { text: 'siez = "large"', bucket: 'validate', why: 'An unknown field.' },
      { text: 'A reference to a resource that does not exist', bucket: 'validate', why: 'Without any account at the cloud.' },
      { text: 'Port 22 is open for the whole world', bucket: 'Rules', why: 'The code is right, but not wise.' },
      { text: 'A password stands in the text', bucket: 'Rules', why: 'Rule checkers look for exactly this.' },
      { text: 'Production gets only one server because of a typo in a condition', bucket: 'tofu test', why: 'It is a decision of yours, and only you know what is right.' },
      { text: 'An unknown environment is not refused', bucket: 'tofu test', why: '<code>expect_failures</code> checks this.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>command = plan</code> in a test do?', options: ['It builds everything and deletes it again', 'It only calculates the plan and checks conditions, without building anything', 'It checks the formatting', 'It deletes the state'], answer: 1, explain: 'This is why such tests are fast and free.' },
    { q: 'Which tool finds a bucket that is open to everyone, before it exists?', options: ['<code>tofu fmt</code>', 'A rule checker such as <code>trivy config</code>', '<code>tofu output</code>', '<code>tofu state list</code>'], answer: 1, explain: 'The code is correct, but not wise. For this you need rules.' },
    { q: 'What makes a good test for infrastructure?', options: ['It repeats every line of the code', 'It checks a decision, for example "production gets two servers"', 'It runs for as long as possible', 'It needs a real account'], answer: 1, explain: 'Copies of the code never find an error.' }
  ],
  project:
  {
    id: 'tofu-tests-p',
    title: 'Pass the security check',
    instructions: `<p>Before the merge, the pipeline runs <code>trivy config --exit-code 1 .</code>. The configuration below fails.</p>
<ol><li>Run it, and read each finding.</li><li>Repair all of them: no open bucket, old versions kept, no password in the text (make a variable with <code>sensitive = true</code> out of it), and the remote access (port 22) not open to the whole world, but only to <code>10.20.0.0/16</code>.</li><li>Then write a test <code>tests/safe.tftest.hcl</code> that makes sure that the bucket stays closed.</li></ol>`,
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

resource "harbour_firewall" "servers" {
  name       = "servers"
  network_id = harbour_network.main.id
  rule {
    port   = 22
    source = "0.0.0.0/0"
  }
}

resource "harbour_bucket" "invoices" {
  name   = "cafe-invoices"
  public = true
}

resource "harbour_database" "orders" {
  name     = "orders"
  engine   = "postgres"
  version  = "18"
  password = "cinnamon-42"
}
`
  },
    open: ["main.tf"],
    boards: [],
    world: function () { return {cwd: 'infra', cloud: []}; },
    goals: [
    { t: 'You looked at the findings', f: function (w, h) { return (h.tried(/trivy config/)); } },
    { t: 'No finding is left', f: function (w, h) { return (h.sh('trivy config --exit-code 1 .').code === 0 && /harbour_database/.test(h.file('main.tf')) && /harbour_bucket/.test(h.file('main.tf')) && /port\s*=\s*22/.test(h.file('main.tf'))); } },
    { t: 'The password is a hidden variable', f: function (w, h) { return (/sensitive\s*=\s*true/.test(h.file('main.tf')) && /password\s*=\s*var\./.test(h.file('main.tf'))); } },
    { t: 'A test keeps the bucket closed', f: function (w, h) { return (/harbour_bucket\.invoices\.public/.test(h.file('tests/safe.tftest.hcl')) && h.ran(/tofu test/)); } }
  ],
    solution: { files: {
    'main.tf': `variable "db_password" {
  type      = string
  sensitive = true
}

resource "harbour_network" "main" {
  name = "cafe"
  cidr = "10.20.0.0/16"
}

resource "harbour_firewall" "servers" {
  name       = "servers"
  network_id = harbour_network.main.id
  rule {
    port   = 22
    source = "10.20.0.0/16"
  }
}

resource "harbour_bucket" "invoices" {
  name       = "cafe-invoices"
  public     = false
  versioning = true
}

resource "harbour_database" "orders" {
  name     = "orders"
  engine   = "postgres"
  version  = "18"
  password = var.db_password
}
`,
    'tests/safe.tftest.hcl': `variables {
  db_password = "only-for-the-test"
}

run "invoices_stay_closed" {
  command = plan

  assert {
    condition     = harbour_bucket.invoices.public == false
    error_message = "Invoices must never be public."
  }
}
`
  }, run: `trivy config --exit-code 1 .
tofu init
tofu test` }
  }
});
