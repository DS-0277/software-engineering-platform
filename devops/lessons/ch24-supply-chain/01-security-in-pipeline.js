window.LESSONS.push({
  id: 'security-in-pipeline',
  title: 'Security inside the pipeline',
  summary: 'Think first, then check: at each stage a different kind of mistake, and repair in the right order.',
  sections: [
    {
      heading: 'Four questions first',
      html: `
<p>Before you install tools, ask four questions about a new feature, with a pen and the drawing of the system. This is called <b>threat modelling</b>, and it takes half an hour:</p>
<ol><li>What are we building? (Draw it, with arrows for the data.)</li><li>What can go wrong? (Who could want what, and where do they get in?)</li><li>What do we do about it?</li><li>Was that good enough?</li></ol>
<p>For "Guests can upload a photo of their cake": what if the photo is 4 GB? What if it is not a photo at all? What if the file name is <code>../../etc/passwd</code>? No scanner asks this.</p>
`
    },
    {
      heading: 'The usual checks',
      html: `
<div class="tbl"><table><tr><th>Name</th><th>Looks at</th><th>Example of a tool</th><th>Finds</th></tr><tr><td><b>Secret scan</b></td><td>the changes</td><td>Gitleaks</td><td>passwords, keys</td></tr><tr><td><b>SAST</b></td><td>your code</td><td>Semgrep, CodeQL</td><td>SQL built from text, missing checks</td></tr><tr><td><b>SCA</b></td><td>your dependencies</td><td>Dependabot, Trivy, OSV-Scanner</td><td>known holes in libraries</td></tr><tr><td><b>IaC scan</b></td><td>tofu, Kubernetes, Dockerfiles</td><td>Trivy, Checkov</td><td>open buckets, containers as root</td></tr><tr><td><b>Image scan</b></td><td>the finished image</td><td>Trivy, Grype</td><td>holes in the operating system</td></tr><tr><td><b>DAST</b></td><td>the running program, from outside</td><td>ZAP</td><td>missing headers, open pages</td></tr></table></div>
`
    },
    {
      heading: 'Not everything at once',
      html: `
<p>The first scan of an old project finds 900 things. If the pipeline blocks all of them, it will be switched off by Friday. So:</p>
<ol><li><b>Block only what is new.</b> The old findings go into a list with a date.</li><li><b>Block only what is severe and repairable.</b></li><li><b>Repair by risk</b>, not by number: Is it reachable from the internet? Is it already being exploited? What would be the damage?</li></ol>
`,
      tip: 'A finding is best shown where the code is being changed: as a comment in the pull request, within minutes. A PDF once a quarter changes nothing.'
    }
  ],
  exercises: [
    {
      id: 'security-in-pipeline-1',
      title: 'Your own rule',
      instructions: `<p>Somebody builds SQL by gluing texts together. That is a door for attackers. Write a rule that finds this <b>everywhere</b>, then repair it.</p>
<ol><li>Look at <code>orders.js</code>. Two places are dangerous.</li><li>Complete <code>rules.yaml</code>: the pattern <code>db.query("..." + $X)</code>. <code>$X</code> stands for any value, <code>...</code> for any text. Run <code>semgrep scan --config rules.yaml</code>.</li><li>Repair both places with a parameter: <code>db.query("… WHERE id = $1", [id])</code>.</li><li><code>semgrep scan --config rules.yaml --error</code> must end with 0. The rule stays, for next time.</li></ol>`,
      kind: 'ops',
      files: {
      'orders.js': `import { db } from './db.js';

export async function orderById(id) {
  return db.query("SELECT * FROM orders WHERE id = " + id);
}

export async function ordersOf(guest) {
  return db.query("SELECT * FROM orders WHERE guest = " + guest);
}

export async function allOrders() {
  return db.query("SELECT * FROM orders ORDER BY id");
}
`,
      'rules.yaml': `rules:
  - id: sql-from-text
    languages: [javascript]
    severity: ERROR
    message: SQL is glued together from text. Use a parameter ($1).
    pattern:
`
    },
      open: ["rules.yaml","orders.js"],
      boards: [],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'The rule has found both places', f: function (w, h) { return (h.saw(/sql-from-text[\s\S]*sql-from-text/)); } },
      { t: 'No SQL is glued together any more', f: function (w, h) { return (!/"\s*\+/.test(h.file('orders.js')) && (h.file('orders.js').match(/\$1/g) || []).length === 2 && /\[\s*id\s*\]/.test(h.file('orders.js')) && /\[\s*guest\s*\]/.test(h.file('orders.js'))); } },
      { t: 'The scan is clean, and the rule still works', f: function (w, h) { return (h.sh('semgrep scan --config rules.yaml --error').code === 0 && /pattern:\s*\S/.test(h.file('rules.yaml')) && h.saw(/2 findings/)); } }
    ],
      hint: 'YAML wants quotation marks around it: <code>pattern: \'db.query("..." + $X)\'</code>',
      solution: { files: {
      'rules.yaml': `rules:
  - id: sql-from-text
    languages: [javascript]
    severity: ERROR
    message: SQL is glued together from text. Use a parameter ($1).
    pattern: 'db.query("..." + $X)'
`
    }, run: `semgrep scan --config rules.yaml
sed -i 's/id = " + id)/id = $1", [id])/; s/guest = " + guest)/guest = $1", [guest])/' orders.js
cat orders.js
semgrep scan --config rules.yaml --error` }
    },
    {
      id: 'security-in-pipeline-2',
      title: 'What first?',
      instructions: `<p>Five findings, one afternoon. Put them in the order in which you would repair them.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['A database password in the public repository', 'A hole in the web framework, already being exploited, reachable by every guest', 'SQL built from text on the login page', 'A container that runs as root, inside the cluster', 'A slow regular expression in a test tool']
    }
  ],
  quiz: [
    { q: 'What does threat modelling do that no scanner can?', options: ['It finds outdated libraries', 'It asks what somebody could want to do with exactly this feature', 'It runs faster', 'It replaces tests'], answer: 1, explain: 'Scanners know known mistakes. They do not know your café.' },
    { q: 'The first scan finds 900 things. What do you do?', options: ['Block every merge until all are repaired', 'Switch the scanner off', 'Block new severe findings, and work off the old ones by risk', 'Repair the 900 in alphabetical order'], answer: 2, explain: 'Otherwise the scanner disappears before it has helped once.' },
    { q: 'Which kind of scan finds a known hole in a library that you use?', options: ['SAST', 'DAST', 'SCA', 'Secret scan'], answer: 2, explain: 'Software composition analysis: it compares your lockfile with a list of known holes.' }
  ],
  project:
  {
    id: 'security-in-pipeline-p',
    title: 'Half an hour of threat modelling',
    instructions: `<p>The café plans: "Guests can share their order as a link with friends." Answer the four questions.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What are we building?', placeholder: 'Data, and who sees it', rows: 4 }, { label: 'What can go wrong?', placeholder: 'At least four things', rows: 4 }, { label: 'What do we do about it? |', placeholder: '', rows: 4 }, { label: 'What do we accept? |', placeholder: '', rows: 4 }],
    checklist: ['One danger concerns personal data', 'One danger comes from guessing addresses'],
    model: `<p><b>What:</b> <code>cafe.example/o/4711</code> shows the order: products, name, collection time.</p>
<p><b>What can go wrong:</b> 1. Somebody tries 4710, 4709 … and reads all orders. 2. The name and time tell a stranger when somebody is not at home. 3. The link stays valid for ever and turns up in a search engine. 4. The note on the order contains code that runs in the friend's browser.</p>
<p><b>What we do:</b> 1. A long random value instead of the number. 2. Show only the products, no name. 3. The link expires after a day, and the page is marked <code>noindex</code>. 4. Treat the note as text, never as HTML, and test exactly that.</p>
<p><b>We accept:</b> Whoever has the link sees the order. That is the point of sharing.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
