window.LESSONS.push({
  id: 'machine-images',
  title: 'Machine images and immutable servers',
  summary: 'Bake the server once, test it, and start it ten times. Whoever wants to change something bakes a new one.',
  sections: [
    {
      heading: 'Mend it, or replace it?',
      html: `
<p>With Ansible, you <b>mend</b>: the server lives on for years and is brought up to date again and again. Even so, after two years there are differences: an old library, a forgotten file, a run that stopped halfway.</p>
<p>The other way is called <b>immutable</b>: a server is never changed after it has started. For each change, a new <b>image</b> is baked, tested, and the servers are exchanged. You know this from containers. It works for whole machines too.</p>
`
    },
    {
      heading: 'Packer bakes images',
      html: `
<p><b>Packer</b> starts a temporary server, sets it up (with a script or with Ansible!), saves it as an image, and deletes the server:</p>
<p>(Packer belongs to HashiCorp and has the same licence as Terraform. For your own images, that does not matter.)</p>
`,
      examples: [
        { caption: 'web.pkr.hcl', noRun: true, lang: 'hcl', code: `source "harbour" "web" {
  source_image = "img-ubuntu-2604"
  image_name   = "web-\${var.version}"
}

build {
  sources = ["source.harbour.web"]

  provisioner "ansible" {
    playbook_file = "web.yaml"
  }
}` }
      ]
    },
    {
      heading: 'cloud-init: the last bit at the first start',
      html: `
<p>Not everything belongs in the image. What is different for each server (name, environment, address of the database) it is told at its <b>first start</b>, as <code>user_data</code>. Almost all Linux images in the cloud understand <b>cloud-init</b>:</p>
<p>The first line is not a comment, but the sign of recognition. Without it, the file is ignored, silently.</p>
<div class="tbl"><table><tr><th></th><th>Bake it into the image</th><th>At the first start</th></tr><tr><td>Good for</td><td>packages, programs, security settings</td><td>names, addresses, environment</td></tr><tr><td>Start time</td><td>seconds</td><td>minutes, if much is installed</td></tr><tr><td>Can it go wrong at the start?</td><td>hardly</td><td>yes, if a package server is down</td></tr></table></div>
`,
      examples: [
        { caption: 'cloud.yaml', noRun: true, lang: 'yaml', code: `#cloud-config
write_files:
  - path: /etc/cafe.env
    content: |
      STAGE=prod
runcmd:
  - systemctl restart nginx` }
      ],
      tip: 'Secrets never belong in an image and never in <code>user_data</code>: both can be read by many people. Let the server fetch them from the vault when it starts.'
    }
  ],
  exercises: [
    {
      id: 'machine-images-1',
      title: 'Bake, start, exchange',
      instructions: `<p>The website is to run on two servers behind a load balancer, from your own image.</p>
<ol><li><code>packer init .</code>, <code>packer validate .</code>, then <code>packer build -var version=1 .</code></li><li><code>tofu init</code>, <code>tofu apply -auto-approve</code>. Test: <code>curl http://front</code></li><li>A new version: change the text in <code>web.yaml</code> to <code>Fresh rolls</code>. Bake version <b>2</b>.</li><li>Exchange the servers: <code>tofu apply -auto-approve -var image=img-web-2</code>. Read the order: first new, then old gone.</li><li>The new version is bad? Then <code>-var image=img-web-1</code> again. That is the whole rollback.</li></ol>`,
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
      'web.pkr.hcl': `packer {
  required_plugins {
    harbour = {
      source  = "github.com/harbour-cloud/harbour"
      version = ">= 1.3.0"
    }
  }
}

variable "version" {
  type    = string
  default = "0"
}

source "harbour" "web" {
  source_image = "img-ubuntu-2604"
  image_name   = "web-\${var.version}"
}

build {
  sources = ["source.harbour.web"]

  provisioner "ansible" {
    playbook_file = "web.yaml"
  }
}
`,
      'web.yaml': `- name: The image of the web server
  hosts: all
  become: true
  tasks:
    - name: nginx is installed
      ansible.builtin.apt:
        name: nginx
        update_cache: true

    - name: The page is there
      ansible.builtin.copy:
        content: "<h1>Fresh buns</h1>\\n"
        dest: /var/www/html/index.html
`,
      'main.tf': `variable "image" {
  type    = string
  default = "img-web-1"
}

resource "harbour_server" "web" {
  count = 2
  name  = "web-\${count.index + 1}"
  image = var.image

  lifecycle {
    create_before_destroy = true
  }
}

resource "harbour_load_balancer" "front" {
  name       = "front"
  server_ids = harbour_server.web[*].id
  listener {
    port        = 80
    target_port = 80
  }
}
`
    },
      open: ["web.yaml","main.tf","web.pkr.hcl"],
      boards: ["cloud","servers"],
      world: function () { return {cwd: 'infra', cloud: []}; },
      goals: [
      { t: 'Two images were baked', f: function (w, h) { return (!!w.cloud.images['img-web-1'] && !!w.cloud.images['img-web-2']); } },
      { t: 'The first version was visible', f: function (w, h) { return (w.log.some(l => /curl/.test(l.line) && /Fresh buns/.test(l.out))); } },
      { t: 'Now both servers come from the second image', f: function (w, h) { return (h.cloud('harbour_server').length === 2 && h.cloud('harbour_server').every(s => s.image === 'img-web-2') && /rolls/i.test(h.http('http://front/').body)); } },
      { t: 'No server was changed by hand', f: function (w, h) { return (!h.ran(/^ssh .*(echo|apt|sed)/)); }, keep: true }
    ],
      solution: { run: `packer init .
packer validate .
packer build -var version=1 .
tofu init
tofu apply -auto-approve
curl http://front
sed -i 's/Fresh buns/Fresh rolls/' web.yaml
packer build -var version=2 .
tofu apply -auto-approve -var image=img-web-2
curl http://front` }
    }
  ],
  quiz: [
    { q: 'Why are there fewer surprises with immutable servers?', options: ['They are faster', 'All of them come from the same, tested image, and nobody changes them afterwards', 'They need no operating system', 'They cannot crash'], answer: 1, explain: 'There is no "after two years, slightly different".' },
    { q: 'What does NOT belong in a machine image?', options: ['nginx', 'Security settings', 'The password of the database', 'Monitoring programs'], answer: 2, explain: 'Everybody who may start the image can read it.' },
    { q: 'A <code>user_data</code> file begins with <code>packages:</code> and nothing happens. Why?', options: ['Packages are not allowed there', 'The first line <code>#cloud-config</code> is missing', 'The server is too small', 'It has to be called <code>cloud.yml</code>'], answer: 1, explain: 'Without this sign, cloud-init does not recognise the format.' }
  ],
  project:
  {
    id: 'machine-images-p',
    title: 'The last bit at the first start',
    instructions: `<p>The image <code>img-web-1</code> exists already. Two servers should come from it, but each should know which one it is.</p>
<ol><li>Write <code>cloud.yaml.tftpl</code> as a cloud-config: a file <code>/etc/cafe.env</code> with <code>STAGE=\${stage}</code> and <code>NAME=\${name}</code>, and a file <code>/var/www/html/index.html</code> with <code>Hello from \${name}</code>.</li><li>In <code>main.tf</code>, use <code>user_data = templatefile("\${path.module}/cloud.yaml.tftpl", { … })</code> for <code>web-1</code> and <code>web-2</code> (<code>for_each</code>), stage <code>prod</code>.</li><li>Apply it. Check with <code>ssh web-1 cat /etc/cafe.env</code>, and with <code>curl http://web-2</code>.</li></ol>`,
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
  name  = "web-1"
  image = "img-web-1"
}
`,
    'cloud.yaml.tftpl': `#cloud-config
`
  },
    open: ["main.tf","cloud.yaml.tftpl"],
    boards: ["cloud","servers"],
    world: function () { return {cwd: 'infra', cloud: [], images: { 'img-web-1': { pkgs: ['nginx'], files: { '/var/www/html/index.html': '<h1>From the image</h1>\n' } } }}; },
    goals: [
    { t: 'Each server says its own name', f: function (w, h) { return (['web-1', 'web-2'].every(n => (h.http('http://' + n + '/').body || '').indexOf('Hello from ' + n) >= 0)); } },
    { t: 'Each knows its stage and name', f: function (w, h) { return (['web-1', 'web-2'].every(n => /STAGE=prod/.test(h.srv(n).files['/etc/cafe.env']) && h.srv(n).files['/etc/cafe.env'].indexOf('NAME=' + n) >= 0)); } },
    { t: 'It is one resource with for_each', f: function (w, h) { return (/for_each/.test(h.file('main.tf')) && (h.file('main.tf').match(/resource "harbour_server"/g) || []).length === 1); } }
  ],
    solution: { files: {
    'main.tf': `resource "harbour_server" "web" {
  for_each = toset(["web-1", "web-2"])

  name  = each.key
  image = "img-web-1"

  user_data = templatefile("\${path.module}/cloud.yaml.tftpl", {
    stage = "prod"
    name  = each.key
  })
}
`,
    'cloud.yaml.tftpl': `#cloud-config
write_files:
  - path: /etc/cafe.env
    content: |
      STAGE=\${stage}
      NAME=\${name}
  - path: /var/www/html/index.html
    content: |
      <h1>Hello from \${name}</h1>
`
  }, run: `tofu init
tofu apply -auto-approve
ssh web-1 cat /etc/cafe.env
curl http://web-2` }
  }
});
