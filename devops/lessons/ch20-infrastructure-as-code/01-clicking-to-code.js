window.LESSONS.push({
  id: 'clicking-to-code',
  title: 'From clicking to code',
  summary: 'Why two servers that were set up by hand are never the same, and what a plan has to do with it.',
  sections: [
    {
      heading: '"How did we set this up again?"',
      html: `
<p>The café's server was clicked together two years ago. Somebody opened a port in the summer and changed the size in autumn. Now a second one is needed for testing. It behaves differently, and nobody knows why.</p>
<p>Such a server is called a <b>snowflake</b>: beautiful, unique, impossible to reproduce. The more of them you have, the more afraid everybody is of touching anything.</p>
`
    },
    {
      heading: 'Say what should exist',
      html: `
<p>With <b>infrastructure as code</b> (IaC), the wish stands in a file:</p>
<p>You do not write the steps, but the <b>goal</b>. The tool compares the goal with reality and works out the steps itself. You already know this way of thinking from Kubernetes. There are three gains:</p>
<ul><li><b>Repeatable</b>: The test environment is built from the same file as production.</li><li><b>Reviewable</b>: A change is a pull request. Before it happens, everybody sees the plan.</li><li><b>Explainable</b>: Git knows who changed what, and why.</li></ul>
`,
      examples: [
        { caption: '"There should be a server"', noRun: true, lang: 'hcl', code: `resource "harbour_server" "api" {
  name  = "api"
  size  = "medium"
  image = "img-ubuntu-2604"
}` }
      ]
    },
    {
      heading: 'Our tool, and our cloud',
      html: `
<p>We use <b>OpenTofu</b>, the open successor of an older version of Terraform. The files and commands are almost identical (<code>tofu</code> instead of <code>terraform</code>), so you learn both at once.</p>
<p>Real clouds cost money, so our console contains an invented one, the <b>Harbour Cloud</b>. It has networks, servers, databases and load balancers, like the big ones. OpenTofu's language is read by the real parser. Only the cloud behind it is pretend.</p>
`
    }
  ],
  exercises: [
    {
      id: 'clicking-to-code-1',
      title: 'Two snowflakes',
      instructions: `<p>Two servers, <code>api</code> and <code>api-test</code>, were set up by hand, and "should actually be the same".</p>
<ol><li>Look at both: <code>harbour server show api</code>, <code>harbour server show api-test</code>.</li><li>Write into <code>differences.txt</code> in what they differ (three things).</li><li>Then create a third by hand, <code>api-new</code>, exactly like <code>api</code>. Notice how easily you forget something.</li></ol>`,
      kind: 'ops',
      files: {
      'differences.txt': `
`
    },
      open: ["differences.txt"],
      boards: ["cloud"],
      world: function () { return {cwd: 'infra', cloud: [{ type: 'harbour_server', id: 'srv-a1', attrs: { name: 'api', size: 'medium', image: 'img-ubuntu-2604', public: false, tags: { team: 'orders' } } }, { type: 'harbour_server', id: 'srv-b2', attrs: { name: 'api-test', size: 'small', image: 'img-ubuntu-2404', public: true, tags: { team: 'orders' } } }]}; },
      goals: [
      { t: 'All three differences are written down', f: function (w, h) { return (/size|small/i.test(h.file('differences.txt')) && /image|2404/i.test(h.file('differences.txt')) && /public/i.test(h.file('differences.txt'))); } },
      { t: 'The third is like the first', f: function (w, h) { return (h.cloud('harbour_server').some(s => s.name === 'api-new' && s.size === 'medium' && s.image === 'img-ubuntu-2604' && !s.public)); } }
    ],
      hint: '<code>harbour server create --name … --size … --image …</code>',
      solution: { run: `harbour server show api
harbour server show api-test
printf 'size: medium / small\\nimage: 2604 / 2404\\npublic: no / yes\\n' > differences.txt
harbour server create --name api-new --size medium --image img-ubuntu-2604
harbour server list` }
    },
    {
      id: 'clicking-to-code-2',
      title: 'Goal or steps?',
      instructions: `<p>What is a description of a goal, and what is a list of steps?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Goal', 'Steps'],
      items: [
      { text: 'replicas: 3', bucket: 'Goal', why: 'You say how many there should be, not how to get there.' },
      { text: 'resource "harbour_server" "api" { size = "medium" }', bucket: 'Goal', why: 'Running it again changes nothing.' },
      { text: '"Port 443 is open."', bucket: 'Goal', why: 'A state.' },
      { text: 'harbour server create --name api', bucket: 'Steps', why: 'Run it twice, and you get two servers.' },
      { text: '"Click on New, choose medium, confirm"', bucket: 'Steps', why: 'If one step has already been done, the list no longer fits.' },
      { text: 'echo "port 443" >> firewall.conf', bucket: 'Steps', why: 'Each run adds one more line.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a snowflake server?', options: ['A server in a cold data centre', 'A server that was changed by hand so often that nobody can build it again', 'A very small server', 'A server without a name'], answer: 1, explain: 'It works, until it breaks.' },
    { q: 'Why does it not matter if you run a described goal twice?', options: ['The tool forbids it', 'The tool compares first; if everything is already there, there is nothing to do', 'The second run is ignored', 'Because it runs at night'], answer: 1, explain: 'This property is called idempotence.' },
    { q: 'What is the relation between OpenTofu and Terraform?', options: ['They have nothing to do with each other', 'OpenTofu only works with Kubernetes', 'OpenTofu grew out of Terraform and is almost the same to use', 'Terraform is the open version'], answer: 2, explain: 'More about it in lesson 20.9.' }
  ],
  project:
  {
    id: 'clicking-to-code-p',
    title: 'Inventory',
    instructions: `<p>Before you write anything down as code, you must know what exists. Choose something you know (your own computer, a website, the café) and make an inventory.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What exists?', placeholder: 'Servers, networks, databases, addresses, access rights', rows: 4 }, { label: 'Who set it up, and is it written down? |', placeholder: '', rows: 4 }, { label: 'What would you rebuild first if everything were gone?', placeholder: 'And how long would it take?', rows: 4 }, { label: 'What should be described as code first?', placeholder: 'Something small, not the database', rows: 4 }],
    checklist: ['At least five things, each with its purpose', 'There is an honest estimate of the time'],
    model: `<p><b>What exists:</b> one server (website and API), one database, one storage for pictures, the name <code>cafe.example</code>, a mailbox, two people with full rights.</p>
<p><b>Written down:</b> the name and the mailbox, yes. The server: no. Jan set it up, and Jan no longer works here.</p>
<p><b>Rebuild first:</b> database from the backup (one hour, if the backup is all right, which nobody has tried), then the server (one to two days, because nobody knows which packages are needed).</p>
<p><b>First as code:</b> the storage for pictures. It is small, has few settings, and if something goes wrong, only pictures are missing. The database comes last.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
