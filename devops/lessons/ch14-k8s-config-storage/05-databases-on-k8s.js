window.LESSONS.push({
  id: 'databases-on-k8s',
  title: 'Databases on Kubernetes?',
  summary: 'What an operator does for you, what a managed database does, and how to decide.',
  sections: [
    {
      heading: 'It works. But do you want it?',
      html: `
<p>"Never run databases on Kubernetes" was good advice in 2017. Today it works well, with the right tool. The question is no longer whether it is possible, but <b>who gets up at night</b>.</p>
<p>A database wants more than a pod and a disk: copies on several machines, a new leader within seconds, backups at any point in time, updates of the main version, tuning.</p>
`
    },
    {
      heading: 'The operator: a colleague made of code',
      html: `
<p>An <b>operator</b> is a controller (lesson 11.2) that knows one particular program. You describe what you want, and it does what an experienced administrator would do:</p>
<p>If the leader fails, the operator makes a copy the new leader and turns the Service <code>orders-rw</code> towards it. For PostgreSQL there are <b>CloudNativePG</b> and others, for MySQL, Kafka or Redis there are operators too.</p>
`,
      examples: [
        { caption: 'Three copies with a backup, thanks to CloudNativePG', noRun: true, lang: 'yaml', code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: orders
spec:
  instances: 3                      # one leader, two that copy
  storage:
    size: 20Gi` }
      ]
    },
    {
      heading: 'A simple rule',
      html: `
<ul><li><b>Test environments:</b> in the cluster, as simple as possible. The data does not matter.</li><li><b>Production with a small team:</b> rent it (RDS, Cloud SQL, Azure Database). It costs more per month and much less sleep.</li><li><b>Production in the cluster:</b> if you already run many databases, have people who know both worlds, or may not use a cloud. With an operator, and with practised restores.</li></ul>
`,
      tip: 'If you run a database in the cluster, give it nodes of its own (lesson 15.2), a <code>PodDisruptionBudget</code> (lesson 15.6) and disks with <code>Retain</code>.'
    }
  ],
  exercises: [
    {
      id: 'databases-on-k8s-1',
      title: 'Where does it belong?',
      instructions: `<p>Assign each case to the better solution for a team of four people.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the cluster, simple', 'Rented', 'With an operator'],
      items: [
      { text: 'A fresh database for every pull request, deleted after an hour', bucket: 'In the cluster, simple', why: 'It has to be quick and cheap, nobody misses it.' },
      { text: 'A cache that can be refilled at any time', bucket: 'In the cluster, simple', why: 'If it is lost, it is only slower for a moment.' },
      { text: 'The orders and payments of the shop', bucket: 'Rented', why: 'Backups, updates and failover are done by others.' },
      { text: 'The only database, and nobody on the team knows PostgreSQL well', bucket: 'Rented', why: 'Then the first real problem must not be yours alone.' },
      { text: '40 databases for 40 customers in your own data centre', bucket: 'With an operator', why: 'Too many for hand work, and there is nothing to rent.' }
    ]
    },
    {
      id: 'databases-on-k8s-2',
      title: 'The new colleague\'s suggestion',
      instructions: `<p>"We save 180 euros a month if we move the managed production database into our cluster. I can write the StatefulSet this afternoon." You are three developers, nobody has restored a PostgreSQL before. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Good idea, let us do it', why: 'A StatefulSet alone has no backup, no failover and no updates.' },
      { text: 'Not for production. If at all, first with an operator in staging, with a practised restore, and then we compare the costs including working time', why: 'One night with an outage costs more than a year of savings.' },
      { text: 'Databases never belong in a cluster', why: 'Too general. It works with an operator and experience.' },
      { text: 'Yes, but with five copies', why: 'Five copies without a backup lose the data just as thoroughly.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does an operator know that a StatefulSet does not?', options: ['How pods are started', 'How this one program is operated: copying, choosing a new leader, backing up, updating', 'How to save electricity', 'The password of the root user'], answer: 1, explain: 'A StatefulSet gives names and disks. The operator brings the expertise.' },
    { q: 'What does a managed database usually not take off your hands?', options: ['Backups', 'Security updates of the operating system', 'A bad query, or a wrongly deployed migration', 'Failover to a second machine'], answer: 2, explain: 'The data model and the queries stay your job.' },
    { q: 'For which data is a simple database in the cluster without a backup all right?', options: ['Orders', 'Customer accounts', 'Test data that can be created again at any time', 'Invoices'], answer: 2, explain: 'The question is always: what happens if it is gone?' }
  ],
  project:
  {
    id: 'databases-on-k8s-p',
    title: 'Run it or rent it?',
    instructions: `<p>The café's database has 40 GB and about 200 queries per second at noon. At present it is rented for 260 euros a month. A cluster with free capacity already exists. Work out a comparison, and recommend something.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Costs of both ways per year', placeholder: 'Including hours of work, with an hourly rate', rows: 4 }, { label: 'Risks of both ways |', placeholder: '', rows: 4 }, { label: 'Recommendation, and when you would look at it again |', placeholder: '', rows: 4 }],
    checklist: ['The hours of work are counted, for setting up and for operating', 'Backup and restore appear in both ways', 'The recommendation names a condition for the opposite'],
    model: `<p><b>Rented:</b> 260 euros x 12 = 3120 euros. Work: about 1 hour a month, at 70 euros that is 840 euros. Together about <b>4000 euros</b>.</p>
<p><b>In the cluster with CloudNativePG:</b> disks and backup space about 40 euros a month, 480 euros. Setting up and practising: 5 days, 2800 euros once. Operating: 3 hours a month, 2520 euros. Together about <b>5800 euros in the first year, 3000 euros after that</b>.</p>
<p><b>Risks:</b> rented, we depend on one provider and its price. In the cluster, we depend on two people who know their way around. If one is on holiday and the other ill, nobody restores the database.</p>
<p><b>Recommendation:</b> keep renting. The savings from the second year on are about 1000 euros, and are not worth the risk. We look at it again when we have more than five databases, or when a third person knows PostgreSQL well.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
