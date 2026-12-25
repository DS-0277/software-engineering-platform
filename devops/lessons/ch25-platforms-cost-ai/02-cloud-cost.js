window.LESSONS.push({
  id: 'cloud-cost',
  title: 'Cloud and cluster cost',
  summary: 'Nobody decided to spend so much. It simply happened, one forgotten thing at a time.',
  sections: [
    {
      heading: 'Where the money goes',
      html: `
<p>The bill rarely explodes. It grows, quietly:</p>
<ul><li><b>Forgotten things</b>: test servers, old disks, load balancers without a destination.</li><li><b>Too large "to be on the safe side"</b>: a server that never uses more than 8 %.</li><li><b>Always on</b>: the test environment is also running at night and on Sundays. That is 128 of 168 hours for nobody.</li><li><b>Data that travels</b>: between zones and regions, and out into the internet.</li><li><b>Logs and metrics</b>: sometimes more expensive than what they watch over.</li></ul>
<p><b>FinOps</b> is the name for dealing with this together: those who build see what it costs, and decide with that knowledge.</p>
`
    },
    {
      heading: 'Three steps, in this order',
      html: `
<ol><li><b>See.</b> Each thing carries labels: <code>team</code>, <code>service</code>, <code>environment</code>. What carries none appears in the list as "unknown", and somebody asks.</li><li><b>Tidy up.</b> First delete, then make smaller, then switch off at night. That is without risk, and usually brings 20 to 40 %.</li><li><b>Commit.</b> Only now: discounts for what really runs all year (Savings Plans, Committed Use), and Spot for what may be interrupted.</li></ol>
<p>Whoever begins with step 3 gets a discount on waste.</p>
`
    },
    {
      heading: 'In the cluster',
      html: `
<p>There you pay for <b>nodes</b>, not for pods. A pod with <code>requests</code> that are too large reserves space that nobody else may have. So:</p>
<ul><li>Set the <code>requests</code> by measured values (lesson 15.4). Empty nodes then disappear by themselves.</li><li><b>OpenCost</b> divides the node bill by namespaces and labels: so each team sees its share.</li><li>Also count: public addresses, load balancers per service (one gateway is enough), old disks.</li></ul>
<p>And the <b>pipeline</b>: on GitHub, macOS runners cost about ten times as much as Linux. Caches, tests only for what was changed, and cancelling outdated runs (lesson 6.4) save time <b>and</b> money.</p>
`
    }
  ],
  exercises: [
    {
      id: 'cloud-cost-1',
      title: 'Who spends what?',
      instructions: `<p><code>bill.csv</code> is the bill for November: thing, team, cost. Not everything carries a label.</p>
<ol><li>Write <code>teams.sh</code>: it prints one line per team, <code>TOTAL TEAM</code>, the most expensive first. (Lines without a team count as <code>unknown</code>.)</li><li>Write into <code>answer.txt</code>: <code>top:</code> the most expensive team, <code>unknown:</code> how many percent of the bill belong to nobody (a whole number).</li></ol>`,
      kind: 'ops',
      files: {
      'bill.csv': `thing,team,cost
srv-web,shop,72
srv-api,shop,72
db-orders,shop,148
srv-report,finance,72
bucket-archive,finance,12
gpu-01,cakes,380
gpu-02,cakes,380
bucket-photos,cakes,22
disk-0a9f,,64
disk-77be,,91
ip-unused,,4
lb-main,shop,21
logs,platform,154
`,
      'teams.sh': `#!/usr/bin/env bash

`,
      'answer.txt': `top:
unknown:
`
    },
      open: ["teams.sh","bill.csv","answer.txt"],
      boards: [],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'One line per team, the most expensive first', f: function (w, h) { return ((L => L.length === 5 && /^\s*782\s+cakes/.test(L[0]) && /^\s*313\s+shop/.test(L[1]) && L.some(l => /^\s*159\s+unknown/.test(l)) && L.some(l => /^\s*154\s+platform/.test(l)) && L.some(l => /^\s*84\s+finance/.test(l)))(h.sh('bash teams.sh').out.trim().split('\n'))); } },
      { t: 'The answers', f: function (w, h) { return (/top:\s*cakes/.test(h.file('answer.txt')) && /unknown:\s*1[01]\b/.test(h.file('answer.txt'))); } }
    ],
      hint: '<code>awk -F, \'NR&gt;1 { t = $2 == "" ? "unknown" : $2; s[t] += $3 } END { for (t in s) print s[t], t }\'</code>',
      solution: { files: {
      'teams.sh': `#!/usr/bin/env bash

awk -F, 'NR>1 { t = $2 == "" ? "unknown" : $2; s[t] += $3 } END { for (t in s) print s[t], t }' bill.csv | sort -rn
`
    }, run: `bash teams.sh
printf 'top: cakes\\nunknown: 11\\n' > answer.txt` }
    }
  ],
  quiz: [
    { q: 'In which order do you save?', options: ['First discounts, then tidying up', 'First see, then tidy up and make smaller, then discounts', 'First switch everything off', 'First change the provider'], answer: 1, explain: 'A discount on a server that nobody needs is still wasted money.' },
    { q: 'A server has an average load of 9 % and a peak of 65 % every day at noon. Make it half as large?', options: ['Yes, 9 % is very little', 'No: the peak would be at 130 %', 'Yes, guests can wait', 'That cannot be known'], answer: 1, explain: 'The peak counts. Perhaps scaling helps: large at noon, small at night.' },
    { q: 'What reserves money in a cluster without being visible on any graph of load?', options: ['Labels', 'ConfigMaps', '<code>requests</code> that are far too large', 'Namespaces'], answer: 2, explain: 'The space is reserved, whether the pod uses it or not.' }
  ],
  project:
  {
    id: 'cloud-cost-p',
    title: 'A letter without blame',
    instructions: `<p>The team "cakes" pays 60 % of the bill, for two graphics cards. Write them a short message that leads to a solution, not to a quarrel.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you see?', placeholder: 'Facts, without a verdict', rows: 4 }, { label: 'Which question do you ask?', placeholder: 'You do not know their reasons', rows: 4 }, { label: 'Two suggestions with numbers |', placeholder: '', rows: 4 }],
    checklist: ['It contains no accusation', 'At least one suggestion costs the team no work'],
    model: `<p>Hello cakes team, your recommendations have brought the café 9 % more orders, thank you! While looking through the bill, I saw that <code>gpu-01</code> and <code>gpu-02</code> cost 760 dollars a month together. In the last 30 days, both were at under 5 % between 20:00 and 8:00.</p>
<p><b>My question:</b> Do you need them at night, for example for training? Then all is well, and I'll write that down.</p>
<p><b>If not, two suggestions:</b> 1. I switch them off automatically at night and on Sundays. You need to do nothing, and we save about 400 dollars. 2. Training on Spot machines: another 100 less, but your job must be able to continue after an interruption. I can help you with that on Thursday.</p>
<p>Do you have ten minutes this week?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
