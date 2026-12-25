window.LESSONS.push({
  id: 'json-yaml',
  title: 'JSON and YAML at the command line',
  summary: 'Read and change structured data with jq and yq, and avoid the classic YAML traps.',
  sections: [
    {
      heading: 'Two formats you will read every day',
      html: `
<p>Machines answer in <b>JSON</b>: almost every API and almost every tool has a switch for it, such as <code>-o json</code>. People write settings in <b>YAML</b>: pipelines, Kubernetes files, Ansible playbooks. Both describe the same three things: values, lists, and pairs of name and value.</p>
`,
      examples: [
        { caption: 'The same menu in YAML', noRun: true, lang: 'yaml', code: `cafe: Harbour
open: true
items:
  - name: bun
    price: 3.20
  - name: tea
    price: 2.90` }
      ]
    },
    {
      heading: 'jq in five minutes',
      html: `
<p>Do not search JSON with <code>grep</code>. A small change in the layout breaks it. Use <b>jq</b>:</p>
<div class="tbl"><table><tr><th>Command</th><th>Result</th></tr><tr><td><code>jq .</code></td><td>The same data, nicely laid out</td></tr><tr><td><code>jq .cafe</code></td><td>One value, with quotes</td></tr><tr><td><code>jq -r .cafe</code></td><td>The same, raw, without quotes. Right for scripts</td></tr><tr><td><code>jq '.items[].name'</code></td><td>The name of every item</td></tr><tr><td><code>jq '.items[] &#124; select(.price > 3)'</code></td><td>Only the items above 3</td></tr><tr><td><code>jq ".items &#124; length"</code></td><td>How many there are</td></tr><tr><td><code>jq -e .open</code></td><td>Also sets the exit code: 0 only for a true value</td></tr></table></div>
<p><b>yq</b> does the same for YAML files: <code>yq '.items[0].name' menu.yaml</code>, and <code>yq -i '.open = false' menu.yaml</code> changes the file.</p>
`
    },
    {
      heading: 'The traps of YAML',
      html: `
<p>YAML looks friendly, but it guesses the type of every value. That is where the famous accidents come from.</p>
<div class="tbl"><table><tr><th>You write</th><th>Some tools read</th><th>Write instead</th></tr><tr><td><code>country: no</code></td><td>false (Norway!)</td><td><code>country: "no"</code></td></tr><tr><td><code>version: 1.10</code></td><td>the number 1.1</td><td><code>version: "1.10"</code></td></tr><tr><td><code>time: 12:30</code></td><td>750 in old YAML</td><td><code>time: "12:30"</code></td></tr><tr><td><code>mode: 0644</code></td><td>420 or 644</td><td><code>mode: "0644"</code></td></tr><tr><td><code>key:value</code></td><td>a text, not a pair</td><td><code>key: value</code> with a space</td></tr></table></div>
<p>Indentation is meaning: two spaces per level, and <b>never</b> tabs. A line that slipped two spaces to the left belongs to something else, and the file is still valid.</p>
`
    },
    {
      heading: 'Check before you run',
      html: `
<p>Three habits prevent most accidents: put quotes around versions, times and anything that looks like yes or no. Let the editor show spaces. And let a program read the file before you use it: <code>yq . file.yaml</code>, <code>kubectl apply --dry-run=server</code>, <code>docker compose config</code> or <code>actionlint</code>. You will use all of them later.</p>
`,
      tip: 'When a YAML file behaves strangely, turn it into JSON: <code>yq -o json . file.yaml</code>. JSON shows every type and every level exactly.'
    }
  ],
  exercises: [
    {
      id: 'json-yaml-1',
      title: 'Ask the JSON',
      instructions: `<p><code>/srv/cafe/orders.json</code> holds today's orders. Use <code>jq</code> to answer:</p>
<ol><li>The <b>ids</b> of all orders that are not paid, one per line, in <code>~/unpaid</code>.</li><li>The <b>total</b> of all paid orders in <code>~/total</code>.</li></ol>`,
      kind: 'linux',
      setup: `mkdir -p /srv/cafe; cat > /srv/cafe/orders.json <<'X'
{"day":"2026-12-25","orders":[{"id":"a1","item":"bun","price":3,"paid":true},{"id":"a2","item":"soup","price":8,"paid":false},{"id":"a3","item":"tea","price":3,"paid":true},{"id":"a4","item":"cake","price":5,"paid":false},{"id":"a5","item":"soup","price":8,"paid":true}]}
X`,
      goals: [
      { t: '~/unpaid lists a2 and a4', sh: '[ "$(tr -d \'"\' < /home/learner/unpaid | tr \'\\n\' \' \')" = "a2 a4 " ]' },
      { t: '~/total is 14', sh: 'grep -qx 14 /home/learner/total' }
    ],
      hint: '<code>select(.paid == false)</code> or <code>select(.paid | not)</code> filters. <code>jq \'[.orders[] | select(.paid) | .price] | add\'</code> adds up.',
      solution: { run: `jq . /srv/cafe/orders.json | head -8
jq -r '.orders[] | select(.paid | not) | .id' /srv/cafe/orders.json > unpaid
jq '[.orders[] | select(.paid) | .price] | add' /srv/cafe/orders.json > total
cat unpaid total` }
    },
    {
      id: 'json-yaml-2',
      title: 'Repair the settings file',
      instructions: `<p>The café's settings in <code>settings.yaml</code> are valid YAML, but wrong in five places. Correct the file so that</p>
<ul><li><code>version</code> is the text <code>1.10</code>,</li><li><code>country</code> is the text <code>no</code> (Norway),</li><li><code>opens</code> is the text <code>07:30</code>,</li><li><code>items</code> is a list with the two names bun and tea,</li><li><code>port</code> stands <b>inside</b> <code>server</code>, next to <code>host</code>.</li></ul>`,
      kind: 'ops',
      files: {
      'settings.yaml': `version: 1.10
country: no
opens: 07:30
items: bun, tea
server:
  host: 0.0.0.0
port: 3000
`
    },
      boards: [],
      world: function () { return {cwd: 'cafe', lite: true}; },
      goals: [
      { t: 'version is the text 1.10', f: function (w, h) { return (h.yml('settings.yaml')[0].version === '1.10' && /version:\s*["']1\.10["']/.test(h.file('settings.yaml'))); } },
      { t: 'country is the text no', f: function (w, h) { return (/country:\s*["']no["']/.test(h.file('settings.yaml'))); } },
      { t: 'opens is the text 07:30', f: function (w, h) { return (/opens:\s*["']07:30["']/.test(h.file('settings.yaml'))); } },
      { t: 'items is a list of two names', f: function (w, h) { return (JSON.stringify(h.yml('settings.yaml')[0].items) === '["bun","tea"]'); } },
      { t: 'port belongs to server', f: function (w, h) { return (h.yml('settings.yaml')[0].server.port === 3000); } }
    ],
      hint: 'Quotes make a text. A list has one line per item: two spaces, a dash, a space, the value.',
      solution: { files: {
      'settings.yaml': `version: "1.10"
country: "no"
opens: "07:30"
items:
  - bun
  - tea
server:
  host: 0.0.0.0
  port: 3000
`
    }, run: `` }
    }
  ],
  quiz: [
    { q: 'Why does <code>node-version: 3.10</code> cause trouble in some tools?', options: ['Dots are not allowed in YAML', 'YAML reads it as the number 3.1', 'Versions must start with a v', 'It is read as a list'], answer: 1, explain: 'Numbers lose their final zero. Quote every version.' },
    { q: 'Which command prints only the text <code>Harbour</code>, without quotes?', options: ['<code>jq .cafe</code>', '<code>jq -r .cafe</code>', '<code>jq \'.cafe[]\'</code>', '<code>grep cafe</code>'], answer: 1, explain: '<code>-r</code> means raw. Scripts almost always want it.' },
    { q: 'A line in a YAML file moved two spaces to the left by accident. What happens?', options: ['YAML repairs it', 'The file is always invalid', 'It may still be valid, but the value now belongs to another level', 'Only the comment changes'], answer: 2, explain: 'That is the nasty case: no error, just a setting that is silently ignored.' }
  ],
  project:
  {
    id: 'json-yaml-p',
    title: 'A price list from JSON',
    instructions: `<p>Write <code>~/prices.sh</code>. It reads the file given as first argument and prints one line per item, the <b>cheapest first</b>, in the form <code>tea 2.9</code>. Items that are sold out are left out. If the file is not valid JSON, the script prints <code>broken file</code> to the error output and ends with code 1.</p>
<p>Try it with <code>/srv/cafe/menu.json</code> and <code>/srv/cafe/broken.json</code>.</p>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe; echo '{"items":[{"name":"soup","price":7.5,"soldOut":false},{"name":"cake","price":4.1,"soldOut":true},{"name":"tea","price":2.9,"soldOut":false},{"name":"bun","price":3.2,"soldOut":false}]}' > /srv/cafe/menu.json; echo '{"items":[}' > /srv/cafe/broken.json
echo '{"items":[{"name":"z","price":9,"soldOut":false},{"name":"y","price":1,"soldOut":false}]}' > /srv/cafe/other.json`,
    goals: [
    { t: 'The menu is printed, cheapest first', sh: '[ "$(bash /home/learner/prices.sh /srv/cafe/menu.json | tr \'\\n\' \';\')" = "tea 2.9;bun 3.2;soup 7.5;" ]' },
    { t: 'It works for another file', sh: '[ "$(bash /home/learner/prices.sh /srv/cafe/other.json | tr \'\\n\' \';\')" = "y 1;z 9;" ]' },
    { t: 'A broken file gives a message and code 1', sh: 'o=$(bash /home/learner/prices.sh /srv/cafe/broken.json 2>&1 >/dev/null); bash /home/learner/prices.sh /srv/cafe/broken.json >/dev/null 2>&1; [ $? = 1 ] && echo "$o" | grep -q \'broken file\'' }
  ],
    hint: '<code>jq -r \'.items | sort_by(.price)[] | select(.soldOut | not) | "\\(.name) \\(.price)"\'</code>. Test the file first with <code>jq empty "$1" 2&gt;/dev/null</code>.',
    solution: { run: `cat > prices.sh <<'EOF'
#!/bin/bash
if ! jq empty "$1" 2>/dev/null; then
  echo "broken file: $1" >&2
  exit 1
fi
jq -r '.items | sort_by(.price)[] | select(.soldOut | not) | "\\(.name) \\(.price)"' "$1"
EOF
bash prices.sh /srv/cafe/menu.json
bash prices.sh /srv/cafe/broken.json; echo "code $?"` }
  }
});
