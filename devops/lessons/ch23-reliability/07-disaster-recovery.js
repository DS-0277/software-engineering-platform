window.LESSONS.push({
  id: 'disaster-recovery',
  title: 'Backups and disaster recovery',
  summary: 'How much may be lost, how long may it take, and have you ever tried it?',
  sections: [
    {
      heading: 'Two numbers from the kitchen',
      html: `
<p>You already know them (lesson 14.4). They are not technical decisions; the business decides:</p>
<ul><li><b>RPO</b>: how much data may be lost? "The last 15 minutes of orders."</li><li><b>RTO</b>: how long until we are open again? "Two hours."</li></ul>
<p>"Nothing, and at once" is possible, but costs double everything.</p>
`
    },
    {
      heading: 'Four ways to recover',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>What stands ready elsewhere?</th><th>RTO</th><th>Costs</th></tr><tr><td><b>Backup and restore</b></td><td>only the data</td><td>hours to a day</td><td>little</td></tr><tr><td><b>Pilot light</b></td><td>data running along, everything else switched off</td><td>under an hour or so</td><td>a bit more</td></tr><tr><td><b>Warm standby</b></td><td>a small copy, running</td><td>minutes</td><td>half as much again</td></tr><tr><td><b>Active-active</b></td><td>everything, twice</td><td>nearly none</td><td>double, and difficult</td></tr></table></div>
<p>With everything as code (chapters 19 and 20), the first way has become much better: a new cluster from OpenTofu and Argo CD is ready in an hour. What is left are the <b>data</b> and the <b>names</b> (DNS).</p>
`
    },
    {
      heading: 'Different disasters need different answers',
      html: `
<ul><li><b>Somebody deletes a table.</b> The copy in the other region obediently deletes it too! Only a backup with "go back to 10:14" helps (point-in-time recovery).</li><li><b>A disk or server dies.</b> A second copy takes over.</li><li><b>The region is gone.</b> Data and plans must lie somewhere else.</li><li><b>Blackmailers encrypt everything</b>, including the backups that they can reach. So: a copy that <b>nobody</b> can delete for 30 days (object lock), in another account.</li></ul>
`,
      tip: 'Replication is not a backup. It copies mistakes faster than you can say "Stop!".'
    }
  ],
  exercises: [
    {
      id: 'disaster-recovery-1',
      title: 'Which backup is any good?',
      instructions: `<p>Somebody has deleted all orders. In <code>backups/</code>, there are four files. The newest is not always the best.</p>
<ol><li>Look at them: <code>ls -l backups</code>, <code>tail -2 backups/*.sql</code>. A complete dump ends with <code>PostgreSQL database dump complete</code>.</li><li>Choose the newest <b>usable</b> one, and play it into the test database first: <code>kubectl exec -i deploy/db-test -- psql -U postgres &lt; backups/…</code>. Count: <code>SELECT count(*) FROM orders</code>.</li><li>Only then into the real one, <code>deploy/db</code>. (The empty table is still there: first <code>DROP TABLE orders</code>.)</li><li><code>check.sh</code> should report for each file <code>ok</code> or <code>BROKEN</code>, and end with 1 if the newest one is broken. That is what should run every night.</li></ol>`,
      kind: 'ops',
      files: {
      'check.sh': `#!/usr/bin/env bash
# prints "ok" or "BROKEN" for each file in backups/

`
    },
      open: ["check.sh"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.k('db-test', 'postgres:18', { env: { POSTGRES_PASSWORD: 'sesame' } })], settle: 20, files: (function () { function d(n, whole) { var t = '-- PostgreSQL database dump\n\nCREATE TABLE orders (id serial, item text);\n', I = ['Cinnamon bun', 'Flat white', 'Harbour soup', 'Plum cake', 'Rye bread', 'Cocoa', 'Almond tart']; for (var i = 0; i < n; i++) t += "INSERT INTO orders (id, item) VALUES (" + (i + 1) + ", '" + I[i] + "');\n"; return whole ? t + '\n-- PostgreSQL database dump complete\n' : t.slice(0, -14); } return { 'backups/2026-12-24.sql': d(3, true), 'backups/2026-12-25.sql': d(5, true), 'backups/2026-12-26.sql': d(7, false), 'backups/2026-12-27.sql': '' }; })()}; },
      run: `kubectl exec deploy/db -- psql -U postgres -c "CREATE TABLE orders (id serial, item text)"`,
      goals: [
      { t: 'First tried out in the test database', f: function (w, h) { return (/5/.test(h.sh('kubectl exec deploy/db-test -- psql -U postgres -c "SELECT count(*) FROM orders"').out)); } },
      { t: 'The real database has the five orders again', f: function (w, h) { return (/\n\s*5\s*\n/.test(h.sh('kubectl exec deploy/db -- psql -U postgres -c "SELECT count(*) FROM orders"').out)); } },
      { t: 'The script judges all four files correctly, and gives the alarm', f: function (w, h) { return ((r => r.code === 1 && /12-24.*ok|ok.*12-24/.test(r.out) && /12-25.*ok|ok.*12-25/.test(r.out) && /12-26.*BROKEN|BROKEN.*12-26/.test(r.out) && /12-27.*BROKEN|BROKEN.*12-27/.test(r.out))(h.sh('bash check.sh'))); } }
    ],
      solution: { files: {
      'check.sh': `#!/usr/bin/env bash
# prints "ok" or "BROKEN" for each file in backups/

last=0
for f in backups/*.sql; do
  if grep -q 'database dump complete' "$f"; then
    echo "$f ok"
    last=0
  else
    echo "$f BROKEN"
    last=1
  fi
done
exit $last
`
    }, run: `ls -l backups
tail -2 backups/2026-12-26.sql
tail -2 backups/2026-12-25.sql
kubectl exec -i deploy/db-test -- psql -U postgres < backups/2026-12-25.sql
kubectl exec deploy/db-test -- psql -U postgres -c "SELECT count(*) FROM orders"
kubectl exec deploy/db -- psql -U postgres -c "DROP TABLE orders"
kubectl exec -i deploy/db -- psql -U postgres < backups/2026-12-25.sql
kubectl exec deploy/db -- psql -U postgres -c "SELECT count(*) FROM orders"
bash check.sh` }
    }
  ],
  quiz: [
    { q: 'Every change is copied at once to a second region. Do you still need backups?', options: ['No, that is the best backup', 'Yes: a deleted table is deleted there too, a second later', 'Only for photos', 'Only if the law demands it'], answer: 1, explain: 'Replication protects against broken machines, not against wrong commands.' },
    { q: 'Who decides on RPO and RTO?', options: ['The database administrator', 'The cloud provider', 'The business, once it knows what each step costs', 'The newest member of the team'], answer: 2, explain: 'You offer: "15 minutes costs this much, 1 minute costs this much."' },
    { q: 'How do you know that a backup is good?', options: ['The program reported "success"', 'The file is large', 'You restored from it and counted', 'It has today\'s date'], answer: 2, explain: 'Everything else is hope.' }
  ],
  project:
  {
    id: 'disaster-recovery-p',
    title: 'The recovery plan of the café',
    instructions: `<p>Write the plan for "The region is gone".</p>`,
    kind: 'decision',
    prompts: [{ label: 'RPO and RTO, with a reason', placeholder: 'Which way of recovery?', rows: 4 }, { label: 'The steps, in the right order', placeholder: 'Who, with which command or tool?', rows: 4 }, { label: 'What must lie outside the region?', placeholder: 'Not only the data!', rows: 4 }, { label: 'When is it practised? |', placeholder: '', rows: 4 }],
    checklist: ['DNS appears in the steps', 'Access data and the state of OpenTofu are mentioned'],
    model: `<p><b>RPO 15 minutes, RTO 3 hours.</b> The kitchen can take orders on paper for three hours. Way: backup and restore, with the database's log copied to the second region every 5 minutes.</p>
<p><b>Steps:</b></p>
<ol><li>Ann decides that we move (not before 30 minutes of outage).</li><li><code>tofu apply</code> with <code>region = south-1</code>: network, cluster, database. 40 minutes.</li><li>Restore the database to the last point in time. 30 minutes, and count.</li><li>Install Argo CD, it fetches everything else from Git. 15 minutes.</li><li>Test with our own order, then switch over the DNS (its TTL is 5 minutes).</li></ol>
<p><b>Outside:</b> the backups, the state of OpenTofu, the images (a copy of the registry), the encrypted secrets and their key, this plan (printed out, too), and the telephone numbers.</p>
<p><b>Practised:</b> each spring, for real, with a stopwatch, by somebody who has not done it before.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
